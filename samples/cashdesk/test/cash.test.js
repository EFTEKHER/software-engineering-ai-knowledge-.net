import assert from "node:assert/strict";
import { test } from "node:test";
import { bill, change, dayOf, empty, report } from "../cash.js";
import { createStore } from "../store.js";

const add = (state, ...ids) => ids.reduce((s, id) => change(s, { type: "add", id }), state);
const pay = (state, given, at = Date.parse("2026-12-24T10:00:00Z")) => change(state, { type: "pay", id: "x", at, given });
const pocket = (start = {}) => ({ data: { ...start }, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } });

test("adds and takes away", () => {
  let s = add(empty, "rice", "rice", "tea");
  assert.equal(bill(s).total, 280);
  s = change(s, { type: "less", id: "tea" });
  assert.deepEqual(s.lines, { rice: 2 });
  assert.equal(change(s, { type: "add", id: "gold" }), s);
});

test("5 percent from 1000 taka, not one taka before", () => {
  const five = add(empty, "oil", "oil", "oil", "oil", "oil");
  assert.equal(bill(five).discount, 0);
  assert.equal(bill(add(five, "soap")).discount, 50);
});

test("the old state is never changed", () => {
  const before = Object.freeze({ lines: Object.freeze({ tea: 1 }), sales: Object.freeze([]) });
  assert.equal(add(before, "tea").lines.tea, 2);
  assert.equal(before.lines.tea, 1);
});

test("no sale without goods or with too little money", () => {
  assert.equal(pay(empty, 100), empty);
  const s = add(empty, "tea");
  assert.equal(pay(s, 119), s);
  assert.equal(pay(s, NaN), s);
  assert.equal(pay(s, 500).sales[0].total, 120);
});

test("the day ends at midnight in Dhaka, not in London", () => {
  const late = Date.parse("2026-12-24T18:30:00Z");
  assert.equal(dayOf(late), "2026-12-25");
  const s = pay(add(empty, "egg", "egg", "tea"), 1000, late);
  assert.deepEqual(report(s, "2026-12-25"), { count: 1, taka: 420, best: "egg" });
  assert.equal(report(s, "2026-12-24").count, 0);
});

test("remembers everything, survives damaged storage", () => {
  const p = pocket(), a = createStore(p);
  a.do({ type: "add", id: "tea" });
  assert.equal(createStore(p).get().lines.tea, 1);
  for (const bad of ["{oops", "null", "[]", '{"lines":5}']) assert.deepEqual(createStore(pocket({ cashdesk: bad })).get(), empty);
});

test("listeners hear real changes only", () => {
  const s = createStore(pocket()), heard = [];
  const stop = s.listen((x) => heard.push(Object.keys(x.lines).length));
  s.do({ type: "add", id: "tea" });
  s.do({ type: "add", id: "nonsense" });
  stop();
  s.do({ type: "add", id: "egg" });
  assert.deepEqual(heard, [0, 1]);
});
