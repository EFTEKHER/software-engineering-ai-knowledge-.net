// The rules of the till. No page, no browser: easy to test, easy to read.
export const PRODUCTS = [
  { id: "rice", name: "Rice 1 kg", bn: "চাল ১ কেজি", taka: 80 },
  { id: "oil", name: "Oil 1 l", bn: "তেল ১ লিটার", taka: 190 },
  { id: "tea", name: "Tea", bn: "চা", taka: 120 },
  { id: "egg", name: "Eggs, 12", bn: "ডিম ১২টা", taka: 150 },
  { id: "soap", name: "Soap", bn: "সাবান", taka: 55 },
  { id: "milk", name: "Milk 1 l", bn: "দুধ ১ লিটার", taka: 95 },
];

export const empty = { lines: {}, sales: [] };

export function change(state, action) {
  switch (action.type) {
    case "add": {
      if (!PRODUCTS.some((p) => p.id === action.id)) return state;
      return { ...state, lines: { ...state.lines, [action.id]: (state.lines[action.id] ?? 0) + 1 } };
    }
    case "less": {
      const { [action.id]: n = 0, ...rest } = state.lines;
      return { ...state, lines: n > 1 ? { ...rest, [action.id]: n - 1 } : rest };
    }
    case "pay": {
      const { total, items } = bill(state);
      if (!items.length || !(action.given >= total)) return state;
      const sale = { id: action.id, at: action.at, items: items.map(({ id, count, taka }) => ({ id, count, taka })), total, given: action.given };
      return { lines: {}, sales: [...state.sales, sale] };
    }
    default:
      return state;
  }
}

export function bill(state) {
  const items = PRODUCTS.filter((p) => state.lines[p.id]).map((p) => ({ ...p, count: state.lines[p.id], sum: p.taka * state.lines[p.id] }));
  const sum = items.reduce((s, i) => s + i.sum, 0);
  const discount = sum >= 1000 ? Math.floor(sum * 0.05) : 0; // 5 percent from 1000 taka
  return { items, sum, discount, total: sum - discount };
}

export const dayOf = (at, zone = "Asia/Dhaka") => new Date(at).toLocaleDateString("en-CA", { timeZone: zone });

export function report(state, day) {
  const sales = state.sales.filter((s) => dayOf(s.at) === day);
  const pieces = {};
  for (const s of sales) for (const i of s.items) pieces[i.id] = (pieces[i.id] ?? 0) + i.count;
  return { count: sales.length, taka: sales.reduce((s, x) => s + x.total, 0), best: Object.entries(pieces).toSorted((a, b) => b[1] - a[1])[0]?.[0] ?? null };
}
