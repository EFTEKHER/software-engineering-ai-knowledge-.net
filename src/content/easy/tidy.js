// Turns a raw chapter into one short, ordered page with no repeated text.
import stories from "./stories";
const names = {
  "easy-story": ["story", "Easy story · সহজ গল্প"],
  "simple-theory": ["theory", "Easy explanation · সহজ ব্যাখ্যা"],
  "full-theory": ["theory", "Easy explanation · সহজ ব্যাখ্যা"],
  "do-steps": ["steps", "Try it, step by step · ধাপে ধাপে করুন"],
  "dotnet-steps": ["steps", "Try it, step by step · ধাপে ধাপে করুন"],
  "step-by-step": ["steps", "Try it, step by step · ধাপে ধাপে করুন"],
  "common-mistakes": ["mistakes", "Common mistakes · সাধারণ ভুল"],
  mistakes: ["mistakes", "Common mistakes · সাধারণ ভুল"],
  "interview-practice": ["interview", "Interview question · ইন্টারভিউ প্রশ্ন"],
  interview: ["interview", "Interview question · ইন্টারভিউ প্রশ্ন"],
  "future-ready": ["tip", "Useful tip · কাজের টিপস"],
};
const order = ["story", "theory", "mechanism", "mid", "steps", "decisions"];
const rank = (id) => (order.includes(id) ? order.indexOf(id) : order.length);

export function tidySections(lesson, chapter) {
  const list = (chapter.extraSections || []).map((s) => {
    const [id, title] = names[s.id] || [s.id, s.title];
    return { ...s, id, title, level: 0 };
  });
  const story = stories[lesson.id]?.s;
  if (story && !list.some((s) => s.id === "story"))
    list.push({
      id: "story",
      title: names["easy-story"][1],
      en: story[0],
      bn: story[1],
      level: 0,
    });
  // Study lessons repeat their definition here, so only real extra theory is kept.
  if (!lesson.study) {
    // The harder text waits for Intermediate when an easy explanation exists.
    const hasEasy = list.some((s) => s.id === "theory");
    list.push({
      id: "mechanism",
      title: "How it works inside · ভেতরে কীভাবে কাজ করে",
      en: chapter.en,
      bn: chapter.bn,
      level: hasEasy ? 1 : 0,
    });
    list.push({
      id: "decisions",
      title: "When to use it, and its limits · কখন ব্যবহার, কী সীমা",
      en: chapter.decisionEn,
      bn: chapter.decisionBn,
      level: 1,
    });
  }
  list.sort((a, b) => rank(a.id) - rank(b.id));
  // Each sentence appears once per lesson.
  const seen = new Set();
  const once = (text = "") =>
    text
      .split(/(?<=[.!?।])\s+/)
      .filter((x) => {
        const key = x.trim();
        if (key.length <= 25) return true;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .join(" ");
  once(lesson.en);
  once(lesson.bn);
  once(lesson.caution);
  once(lesson.warningBn);
  return list
    .map((s) => ({ ...s, en: once(s.en), bn: once(s.bn) }))
    .filter((s) => s.en || s.bn || s.steps?.length);
}

// Setup notes are shown only the first time they are needed.
export function tidyExamples(lesson, examples) {
  const seen = new Set();
  return examples.map((e) => {
    const key = e.setupEn + "\n" + e.commands;
    const setupSeen = Boolean(e.setupEn) && seen.has(key);
    seen.add(key);
    return {
      ...e,
      setupSeen,
      sameAsLesson: e.code.trim() === lesson.code.trim(),
    };
  });
}
