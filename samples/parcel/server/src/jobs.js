import { setTimeout as sleep } from "node:timers/promises";

export const addJob = (db, key, kind, data, waitMs = 0, session) =>
  db.collection("jobs").updateOne({ key }, { $setOnInsert: { kind, data, state: "waiting", tries: 0, runAt: new Date(Date.now() + waitMs) } }, { upsert: true, session });

/** Works through the jobs until it is stopped. Several servers may run it side by side. */
export async function startWorker(db, kinds, { signal, maxTries = 8, wait = (tries) => 250 * 2 ** tries, log = console.log }) {
  const jobs = db.collection("jobs");
  while (!signal.aborted) {
    const job = await jobs.findOneAndUpdate(
      { $or: [{ state: "waiting", runAt: { $lte: new Date() } }, { state: "working", until: { $lt: new Date() } }] },
      { $set: { state: "working", until: new Date(Date.now() + 30_000) }, $inc: { tries: 1 } },
      { sort: { runAt: 1 }, returnDocument: "after" });
    if (!job) { await sleep(100); continue; }
    try {
      const result = await kinds[job.kind](job.data);
      await jobs.updateOne({ _id: job._id }, { $set: { state: "done", result } });
      log(`job ${job.kind} ${job.data.id ?? job.data.to}: ${result}`);
    } catch (e) {
      const dead = job.tries >= maxTries;
      await jobs.updateOne({ _id: job._id }, { $set: { state: dead ? "dead" : "waiting", error: e.message, runAt: new Date(Date.now() + wait(job.tries)) } });
      if (dead) log(`job ${job.kind} ${job.key} is dead: ${e.message}`);
    }
  }
}
