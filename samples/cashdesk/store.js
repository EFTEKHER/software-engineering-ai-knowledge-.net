// Holds the state, tells everybody about changes and keeps it in the browser.
import { change, empty } from "./cash.js";

export function createStore(storage, key = "cashdesk") {
  const heard = new Set();
  let state = read();

  function read() {
    try {
      const old = JSON.parse(storage.getItem(key));
      return old && Array.isArray(old.sales) && typeof old.lines === "object" ? old : empty;
    } catch {
      return empty; // damaged or forbidden storage must not stop the shop
    }
  }
  return {
    get: () => state,
    do(action) {
      const next = change(state, action);
      if (next === state) return false;
      state = next;
      try { storage.setItem(key, JSON.stringify(state)); } catch { /* full: go on selling */ }
      heard.forEach((f) => f(state));
      return true;
    },
    listen(f) { heard.add(f); f(state); return () => heard.delete(f); },
    refresh() { state = read(); heard.forEach((f) => f(state)); },
  };
}
