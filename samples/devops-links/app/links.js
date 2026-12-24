// The rules: make a short link, find it again. The store is handed in, so tests need no Redis.
import { randomInt } from "node:crypto";

const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789"; // without l, i, o, 0, 1: easy to read aloud
export const makeCode = (n = 6) => Array.from({ length: n }, () => LETTERS[randomInt(LETTERS.length)]).join("");

export function goodAddress(text) {
  if (!URL.canParse(text) || text.length > 2000) return false;
  return ["http:", "https:"].includes(new URL(text).protocol);
}
export function createLinks(store, code = makeCode) {
  return {
    async make(address) {
      if (!goodAddress(address)) return null;
      for (let i = 0; i < 5; i++) {
        const c = code();
        if (await store.addIfNew(c, new URL(address).href)) return c;
      }
      throw new Error("no free code found");
    },
    find: (c) => store.get(c),
  };
}
export function memoryStore() {
  const m = new Map();
  return { addIfNew: async (k, v) => !m.has(k) && !!m.set(k, v), get: async (k) => m.get(k) ?? null, ready: async () => true, close: async () => {} };
}
