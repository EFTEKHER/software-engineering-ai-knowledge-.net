// Small per-browser memory for the Data & AI track.
export function readDone() {
  try {
    const v = JSON.parse(localStorage.getItem("data-progress") || "[]");
    return Array.isArray(v) ? v.filter((x) => /^[a-z0-9]+-\d+$/.test(x)) : [];
  } catch {
    return [];
  }
}
export function saveDone(list) {
  try {
    localStorage.setItem("data-progress", JSON.stringify(list));
  } catch {}
}
export function readLast() {
  try {
    const v = JSON.parse(localStorage.getItem("last-lesson"));
    return v && /^#(learn|lesson)\/[\w/]+$/.test(v.hash) && v.title ? v : null;
  } catch {
    return null;
  }
}
export function saveLast(hash, title, section) {
  try {
    localStorage.setItem("last-lesson", JSON.stringify({ hash, title, section }));
  } catch {}
}
