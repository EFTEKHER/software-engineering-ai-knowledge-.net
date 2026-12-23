import { MongoClient } from "mongodb";

export async function openDb(config) {
  const client = await new MongoClient(config.MONGO_URL, { maxPoolSize: 30 }).connect();
  const db = client.db(config.DB);
  await Promise.all([
    db.collection("users").createIndex({ phone: 1 }, { unique: true }),
    db.collection("riders").createIndex({ place: "2dsphere", online: 1, carrying: 1 }),        // "who is near?"
    db.collection("parcels").createIndex({ customer: 1, _id: -1 }),
    db.collection("parcels").createIndex({ rider: 1, state: 1 }),
    db.collection("parcels").createIndex({ state: 1, askedUntil: 1 }),
    db.collection("ledger").createIndex({ parcel: 1, account: 1 }, { unique: true }),          // money moves once
    db.collection("jobs").createIndex({ state: 1, runAt: 1 }),
    db.collection("jobs").createIndex({ key: 1 }, { unique: true }),
  ]);
  return { client, db };
}
