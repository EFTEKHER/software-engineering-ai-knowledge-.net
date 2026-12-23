import { Router } from "express";

export function adminRoutes(db, auth) {
  const routes = Router().use(auth.needs("admin"));
  routes.get("/report", async (req, res) => {
    const when = (state) => ({ $getField: { field: "at", input: { $first: { $filter: { input: "$history", cond: { $eq: ["$$this.state", state] } } } } } });
    const [r] = await db.collection("parcels").aggregate([{ $facet: {
      states: [{ $sortByCount: "$state" }],
      days: [
        { $match: { state: "delivered" } },
        { $group: {
          _id: { $dateToString: { date: when("delivered"), format: "%Y-%m-%d", timezone: "Asia/Dhaka" } },
          parcels: { $sum: 1 }, taka: { $sum: "$price" },
          minutes: { $median: { input: { $dateDiff: { startDate: when("placed"), endDate: when("delivered"), unit: "minute" } }, method: "approximate" } },
        } },
        { $sort: { _id: -1 } }, { $limit: 7 },
      ],
      riders: [{ $match: { state: "delivered" } }, { $group: { _id: "$rider", name: { $first: "$riderName" }, parcels: { $sum: 1 } } }, { $sort: { parcels: -1, name: 1 } }, { $limit: 5 }, { $unset: "_id" }],
    } }]).toArray();
    const [money] = await db.collection("ledger").aggregate([{ $group: { _id: null, all: { $sum: "$taka" }, company: { $sum: { $cond: [{ $eq: ["$account", "company"] }, "$taka", 0] } } } }]).toArray();
    res.json({ ...r, money: { company: money?.company ?? 0, booksAreRight: (money?.all ?? 0) === 0 } });
  });
  routes.get("/dead-jobs", async (req, res) => res.json(await db.collection("jobs").find({ state: "dead" }).limit(50).toArray()));
  return routes;
}
