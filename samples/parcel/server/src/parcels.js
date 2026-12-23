import { randomBytes, randomInt } from "node:crypto";
import { notFound, Problem, refused } from "./errors.js";
import { point, price } from "./geo.js";
import { addJob } from "./jobs.js";

/** Who may move a parcel from where to where. Everything that is not here is forbidden. */
export const moves = {
  accept: { from: "asked", to: "assigned", role: "rider" },
  reject: { from: "asked", to: "placed", role: "rider" },
  pick: { from: "assigned", to: "picked", role: "rider" },
  deliver: { from: "picked", to: "delivered", role: "rider" },
  cancel: { from: ["placed", "asked", "assigned"], to: "cancelled", role: "customer" },
};

export function parcelService({ client, db }, config, now = () => new Date()) {
  const parcels = db.collection("parcels"), riders = db.collection("riders"), ledger = db.collection("ledger");
  const step = (state, by) => ({ state, by, at: now() });
  const mine = (user) => (user.role === "customer" ? { customer: user.id } : user.role === "rider" ? { rider: user.id } : {});

  const service = {
    async place(user, { from, to, kg, collect }) {
      const parcel = {
        _id: (Date.now().toString(36) + randomBytes(2).toString("hex")).toUpperCase(),      // sorts by time
        customer: user.id, customerName: user.name,
        from: { text: from.text, place: point(from.at) }, to: { text: to.text, place: point(to.at), phone: to.phone },
        kg, collect, price: price(from.at, to.at, kg),
        code: String(randomInt(1000, 10_000)),                 // the receiver tells it to the rider
        state: "placed", rider: null, no: [], history: [step("placed", user.name)],
      };
      await parcels.insertOne(parcel);
      await addJob(db, `find:${parcel._id}:0`, "findRider", { id: parcel._id });
      return parcel;
    },

    async get(user, id) {
      const p = await parcels.findOne({ _id: id, ...mine(user) });
      if (!p) throw notFound("Parcel");
      return p;
    },
    list: (user, before) => parcels.find({ ...mine(user), ...(before && { _id: { $lt: before } }) }).sort({ _id: -1 }).limit(20).toArray(),

    /** Asks the nearest free rider within 5 km. Two servers can do this at once without a mix-up. */
    async findRider(id) {
      const p = await parcels.findOne({ _id: id, state: "placed" });
      if (!p) return "nothing to do";
      const near = await riders.aggregate([
        { $geoNear: { near: p.from.place, key: "place", distanceField: "meters", maxDistance: 5000, query: { online: true, carrying: { $lt: 3 }, _id: { $nin: p.no } } } },
        { $limit: 5 },
      ]).toArray();
      for (const r of near) {
        const reserved = await riders.updateOne({ _id: r._id, online: true, carrying: { $lt: 3 } }, { $inc: { carrying: 1 } });
        if (!reserved.modifiedCount) continue;                 // somebody else was quicker: the next one
        const asked = await parcels.updateOne({ _id: id, state: "placed" },
          { $set: { state: "asked", rider: r._id, riderName: r.name, askedUntil: new Date(now().getTime() + config.ACCEPT_SECONDS * 1000) }, $push: { history: step("asked", r.name) } });
        if (!asked.modifiedCount) { await riders.updateOne({ _id: r._id }, { $inc: { carrying: -1 } }); return "nothing to do"; }
        return `asked ${r.name}, ${Math.round(r.meters)} m away`;
      }
      throw new Error("no rider near");                        // the job comes again later
    },

    /** accept, reject, pick, cancel */
    async move(user, id, name) {
      const m = moves[name];
      if (!m || user.role !== m.role) throw new Problem(403, "Not for you");
      const gone = name === "reject" || name === "cancel";
      const before = await parcels.findOneAndUpdate(
        { _id: id, ...mine(user), state: { $in: [m.from].flat() } },
        { $set: { state: m.to, ...(name === "reject" && { rider: null, riderName: null }) }, $push: { history: step(m.to, user.name), ...(name === "reject" && { no: user.id }) } },
        { returnDocument: "before" });
      if (!before) { const p = await service.get(user, id); throw refused(`The parcel is ${p.state}`); }
      if (gone && before.rider) await riders.updateOne({ _id: before.rider }, { $inc: { carrying: -1 } });
      if (name === "reject") await addJob(db, `find:${id}:${before.no.length + 1}`, "findRider", { id });
      return service.get(name === "reject" ? { role: "admin" } : user, id);
    },

    /** Delivered: parcel, rider and money change together, or not at all. */
    async deliver(user, id, code) {
      await client.withSession((session) => session.withTransaction(async () => {
        const p = await parcels.findOne({ _id: id, rider: user.id }, { session });
        if (!p) throw notFound("Parcel");
        if (p.state !== "picked") throw refused(`The parcel is ${p.state}`);
        if ((p.wrongCodes ?? 0) >= 5) throw refused("Too many wrong codes, call the office");
        if (p.code !== code) throw Object.assign(refused("Wrong code"), { wrongCode: true });
        await parcels.updateOne({ _id: id, state: "picked" }, { $set: { state: "delivered" }, $push: { history: step("delivered", user.name) } }, { session });
        await riders.updateOne({ _id: user.id }, { $inc: { carrying: -1, cash: p.collect } }, { session });
        const earned = Math.round(p.price * 0.7);              // the rider keeps 70% of the price
        await ledger.insertMany([
          { parcel: id, account: "rider:" + user.id, taka: earned - p.collect, at: now() },      // he holds the cash, so he owes it
          { parcel: id, account: "customer:" + p.customer, taka: p.collect - p.price, at: now() },
          { parcel: id, account: "company", taka: p.price - earned, at: now() },
        ], { session });
        await addJob(db, `sms:${id}:delivered`, "sms", { to: p.to.phone, text: `Parcel ${id} is delivered` }, 0, session);
      })).catch(async (e) => {
        if (e.wrongCode) await parcels.updateOne({ _id: id }, { $inc: { wrongCodes: 1 } });       // outside: this must stay
        throw e;
      });
      return service.get(user, id);
    },

    /** The clock job: whoever has not answered in time loses the parcel to the next one. */
    async takeBackUnanswered() {
      let n = 0;
      for (;;) {
        const p = await parcels.findOneAndUpdate({ state: "asked", askedUntil: { $lt: now() } },
          [{ $set: { state: "placed", no: { $concatArrays: ["$no", ["$rider"]] }, rider: null, riderName: null, history: { $concatArrays: ["$history", [step("placed", "no answer")]] } } }],
          { returnDocument: "before" });
        if (!p) return n;
        await riders.updateOne({ _id: p.rider }, { $inc: { carrying: -1 } });
        await addJob(db, `find:${p._id}:${p.no.length + 1}`, "findRider", { id: p._id });
        n++;
      }
    },

    async here(user, at) {
      await riders.updateOne({ _id: user.id }, { $set: { place: point(at), seen: now(), online: true } });
    },
    offline: (user) => riders.updateOne({ _id: user.id }, { $set: { online: false } }),
  };
  return service;
}

/** What each person may see. Only the customer sees the code for the receiver. */
export function view(p, user) {
  const { _id, customer, no, wrongCodes, askedUntil, code, ...rest } = p;
  return { id: _id, ...rest, from: { text: p.from.text, at: p.from.place.coordinates }, to: { text: p.to.text, at: p.to.place.coordinates, phone: p.to.phone }, ...(user.role === "customer" && { code }) };
}
