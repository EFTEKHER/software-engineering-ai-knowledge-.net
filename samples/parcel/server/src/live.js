import { EventEmitter } from "node:events";

/** One change stream for the whole server. Each open page listens to its own parcel. */
export function liveNews(db, log = console.error) {
  const news = new EventEmitter().setMaxListeners(0);
  let stream, stopped = false, after;
  (async () => {
    while (!stopped) {
      try {
        stream = db.watch([{ $match: { operationType: { $in: ["update", "insert"] }, "ns.coll": { $in: ["parcels", "riders"] } } }], { fullDocument: "updateLookup", resumeAfter: after });
        for await (const c of stream) {
          after = c._id;
          if (c.fullDocument) news.emit(`${c.ns.coll}:${c.documentKey._id}`, c.fullDocument);
        }
      } catch (e) {
        if (stopped) return;
        log("live: connection lost, I listen again", e.message);
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
  })();
  return { news, stop: async () => { stopped = true; await stream?.close(); } };
}

export async function livePage(req, res, news, parcel, db) {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "X-Accel-Buffering": "no" });
  const send = (kind, data) => res.write(`event: ${kind}\ndata: ${JSON.stringify(data)}\n\n`);
  let rider = null;
  const onRider = (r) => r.place && send("rider", { name: r.name, at: r.place.coordinates });
  const follow = async (id) => {
    if (id === rider) return;
    if (rider) news.off("riders:" + rider, onRider);
    rider = id;
    if (!id) return;
    news.on("riders:" + id, onRider);
    onRider(await db.collection("riders").findOne({ _id: id }) ?? {});
  };
  const onParcel = (p) => {
    send("state", { state: p.state, rider: p.riderName ?? null, history: p.history });
    follow(["assigned", "picked"].includes(p.state) ? p.rider : null);        // the way to work is private
  };
  news.on("parcels:" + parcel._id, onParcel);
  onParcel(await db.collection("parcels").findOne({ _id: parcel._id }));       // first listen, then read
  const beat = setInterval(() => res.write(": still here\n\n"), 20_000);
  res.on("close", () => { clearInterval(beat); news.off("parcels:" + parcel._id, onParcel); if (rider) news.off("riders:" + rider, onRider); });
}
