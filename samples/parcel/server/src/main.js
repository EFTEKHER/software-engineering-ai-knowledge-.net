import { makeApp } from "./app.js";
import { readConfig } from "./config.js";
import { openDb } from "./db.js";
import { startWorker } from "./jobs.js";
import { liveNews } from "./live.js";
import { parcelService } from "./parcels.js";
import { login } from "./users.js";

const config = readConfig();
const { client, db } = await openDb(config);
const auth = login(config), parcels = parcelService({ client, db }, config), live = liveNews(db), stop = new AbortController();

const kinds = {
  findRider: ({ id }) => parcels.findRider(id),
  sms: async ({ to, text }) => { console.log(`SMS to ${to}: ${text}`); return "sent"; },        // real life: call the SMS company
};
const workers = [1, 2].map(() => startWorker(db, kinds, { signal: stop.signal }));
const clock = setInterval(() => parcels.takeBackUnanswered().catch((e) => console.error(e)), 1000);

const app = await makeApp({ db, auth, parcels, news: live.news, config });
const server = app.listen(config.PORT, () => console.log("ready on", config.PORT));

for (const signal of ["SIGTERM", "SIGINT"]) process.once(signal, async () => {
  console.log(signal + ": no new guests");
  setTimeout(() => process.exit(1), 9_000).unref();
  clearInterval(clock); stop.abort();
  const closed = new Promise((r) => server.close(r));
  setTimeout(() => server.closeAllConnections(), 2_000).unref();         // open live pages connect again elsewhere
  await Promise.all([...workers, closed]);
  await live.stop(); await client.close();
  console.log("good bye");
});
