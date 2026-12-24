import { PRODUCTS, bill, dayOf, report } from "./cash.js";
import { createStore } from "./store.js";

const $ = (s) => document.querySelector(s);
const store = createStore(localStorage);
const lang = () => document.documentElement.lang;
const words = {
  en: { pay: "Pay", given: "Money given", back: "Give back", empty: "Tap a product", today: "Today", sales: "sales", discount: "Discount", short: "Not enough money" },
  bn: { pay: "টাকা নিন", given: "কত দিলেন", back: "ফেরত দিন", empty: "একটা জিনিস চাপুন", today: "আজ", sales: "বিক্রি", discount: "ছাড়", short: "টাকা কম" },
};
const t = (k) => words[lang()][k];
const num = (n) => new Intl.NumberFormat(lang() === "bn" ? "bn-BD" : "en-BD", { maximumFractionDigits: 0 }).format(n);
const taka = (n) => num(n) + " ৳";
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

function draw(state) {
  const b = bill(state);
  $("#products").replaceChildren(...PRODUCTS.map((p) => {
    const n = state.lines[p.id];
    const e = el("button", { className: "product" }, el("b", { textContent: lang() === "bn" ? p.bn : p.name }), el("span", { textContent: taka(p.taka) }));
    e.dataset.add = p.id;
    if (n) e.append(el("i", { textContent: num(n) }));
    return e;
  }));
  $("#lines").replaceChildren(...(b.items.length ? b.items.map((i) => {
    const less = el("button", { textContent: "−", ariaLabel: `One ${i.name} less` });
    less.dataset.less = i.id;
    return el("li", {}, el("span", { textContent: `${num(i.count)} × ${lang() === "bn" ? i.bn : i.name}` }), el("span", { textContent: taka(i.sum) }), less);
  }) : [el("li", { textContent: t("empty") })]));
  $("#discount").textContent = b.discount ? `${t("discount")} ${taka(-b.discount)}` : "";
  $("#total").textContent = taka(b.total);
  $("#pay").disabled = !b.items.length;
  $("#pay").textContent = t("pay");
  $("#given").placeholder = t("given");
  const r = report(state, dayOf(Date.now()));
  $("#today").textContent = `${t("today")}: ${num(r.count)} ${t("sales")}, ${taka(r.taka)}`;
}

document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]"), less = e.target.closest("[data-less]");
  if (add) { $("#message").textContent = ""; store.do({ type: "add", id: add.dataset.add }); }
  if (less) store.do({ type: "less", id: less.dataset.less });
});
$("#till").addEventListener("submit", (e) => {
  e.preventDefault();
  const total = bill(store.get()).total, given = Number($("#given").value || total);
  const ok = store.do({ type: "pay", id: crypto.randomUUID(), at: Date.now(), given });
  $("#message").textContent = ok ? `${t("back")}: ${taka(given - total)}` : t("short");
  if (ok) $("#given").value = "";
});
$("#lang").addEventListener("click", () => {
  document.documentElement.lang = lang() === "en" ? "bn" : "en";
  draw(store.get());
});
window.addEventListener("storage", () => store.refresh()); // a second tab has sold something
store.listen(draw);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
