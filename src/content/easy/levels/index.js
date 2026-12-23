// Adds the Intermediate and Advanced pages of modules 17 to 21.
import outputs from "./outputs.json";
import csharp from "./csharp";
import backend from "./backend";
const levels = { ...csharp, ...backend };
const example = (id, k, x, page, title) => {
  const code = x[k];
  const web = /WebApplication|Host\.Create/.test(code);
  const ef = /EntityFrameworkCore|Data\.Sqlite/.test(code);
  return {
    title,
    page,
    language: x.sh ? "bash" : "csharp",
    kind: "Example",
    code,
    expectedOutput: outputs[`${id}:${k}`]?.out,
    setupEn: x.sh ? undefined : "Make a project, then put this in Program.cs and run it.",
    setupBn: x.sh ? undefined : "একটি project বানিয়ে code-টি Program.cs-এ দিন, তারপর চালান।",
    commands: `dotnet new ${web ? "web" : "console"} -n Try && cd Try${ef ? "\ndotnet add package Microsoft.EntityFrameworkCore.Sqlite" : ""}\ndotnet run`,
  };
};
export function addLevels(lesson, chapter) {
  const x = levels[lesson.id];
  if (!x) return chapter;
  const mid = x.m || [chapter.en, chapter.bn];
  const sections = (chapter.extraSections || []).filter((s) => s.id !== "interview");
  sections.push(
    { id: "mid", title: "How it works · কীভাবে কাজ করে", en: mid[0], bn: mid[1] },
    { id: "advanced", title: "What seniors know · Senior-রা যা জানেন", en: x.a[0], bn: x.a[1] },
    {
      id: "interview",
      title: "Interview question · ইন্টারভিউ প্রশ্ন",
      en: `Q: ${x.q[0]} A: ${x.q[1]}`,
      bn: `প্রশ্ন: ${x.q[2]} উত্তর: ${x.q[3]}`,
    },
  );
  const examples = chapter.examples.map((e, i) => (i ? { ...e, page: 1 } : e));
  if (x.mc) examples.push(example(lesson.id, "mc", x, 1, "Practice example · অনুশীলনের উদাহরণ"));
  if (x.ac) examples.push(example(lesson.id, "ac", x, 2, "Real problem · বাস্তব সমস্যা"));
  return { ...chapter, extraSections: sections, examples };
}
