// Data & AI track: section list, loading, and lesson shape.
import { dataSections } from "./sections.js";
export const levels = [
  ["basic", "From scratch · একদম শুরু"],
  ["mid", "Intermediate · মাঝারি"],
  ["adv", "Advanced · উন্নত"],
  ["job", "Job ready · চাকরির জন্য তৈরি"],
  // Only some sections have this one.
  ["phd", "Research project, PhD level · গবেষণা project, PhD মান"],
];
const load = {
  scaffold: () => import("./scaffold.js"),
  classtypes: () => import("./classtypes.js"),
  cloudcert: () => import("./cloudcert.js"),
  claude: () => import("./claude.js"),
  dotnetfull: () => import("./dotnetfull.js"),
  devops: () => import("./devops.js"),
  e2e: () => import("./e2e.js"),
  javascript: () => import("./javascript.js"),
  quantum: () => import("./quantum.js"),
  chain: () => import("./chain.js"),
  attacks: () => import("./attacks.js"),
  cyber: () => import("./cyber.js"),
  laravel: () => import("./laravel.js"),
  php: () => import("./php.js"),
  django: () => import("./django.js"),
  flask: () => import("./flask.js"),
  pyplus: () => import("./pyplus.js"),
  n8n: () => import("./n8n.js"),
  parcelapp: () => import("./parcelapp.js"),
  flutter: () => import("./flutter.js"),
  dart: () => import("./dart.js"),
  parcel: () => import("./parcel.js"),
  node: () => import("./node.js"),
  mlnet: () => import("./mlnet.js"),
  bus: () => import("./bus.js"),
  spring: () => import("./spring.js"),
  java: () => import("./java.js"),
  python: () => import("./python.js"),
  statistics: () => import("./statistics.js"),
  excel: () => import("./excel.js"),
  analyst: () => import("./analyst.js"),
  ml: () => import("./ml.js"),
  dl: () => import("./dl.js"),
  cv: () => import("./cv.js"),
  mlops: () => import("./mlops.js"),
  powerbi: () => import("./powerbi.js"),
  banking: () => import("./banking.js"),
  frontend: () => import("./frontend.js"),
  hosting: () => import("./hosting.js"),
  genai: () => import("./genai.js"),
  agents: () => import("./agents.js"),
  langgraph: () => import("./langgraph.js"),
  middleware: () => import("./middleware.js"),
  angular: () => import("./angular.js"),
  testing: () => import("./testing.js"),
  mcp: () => import("./mcp.js"),
  mvc: () => import("./mvc.js"),
  webapi: () => import("./webapi.js"),
  rabbitmq: () => import("./rabbitmq.js"),
  signalr: () => import("./signalr.js"),
  delivery: () => import("./delivery.js"),
  llm: () => import("./llm.js"),
  architecture: () => import("./architecture.js"),
  fde: () => import("./fde.js"),
  projects: () => import("./projects.js"),
};
export const isSection = (id) => Object.hasOwn(load, id);
export function shapeSection(id, raw, outputs) {
  // index = the place in the list. n = the number that never changes: links, saved progress and results use it.
  // A lesson added later has its own { n } (counted from 1), so the old ones keep theirs.
  let old = 0;
  return levels
    .flatMap(([level]) => (raw[level] || []).map((x) => ({ level, x })))
    .map(({ level, x }, index) => {
      const o = x[12] || {};
      const n = o.n ? o.n - 1 : old++;
      const result = outputs[`${id}-${n}`] || {};
      return {
        id: `${id}-${n}`,
        n,
        index,
        level,
        // "List · List" would say the same word twice.
        title: /[ঀ-৿]/.test(x[0]) ? x[0] : x[0].split(" · ")[0],
        en: x[1],
        bn: x[2],
        storyEn: x[3],
        storyBn: x[4],
        code: x[5],
        mistakeEn: x[6],
        mistakeBn: x[7],
        askEn: x[8],
        askBn: x[9],
        answerEn: x[10],
        answerBn: x[11],
        lang: o.lang || "python",
        canRun: !o.lang && !o.norun && Boolean(x[5]),
        canRunJs: ["javascript", "typescript"].includes(o.lang) && !o.norun,
        noTry: o.noTry,
        // DAX and M cannot run here, so the same sum in Python makes the result.
        check: o.check,
        // Lessons of one project share a folder. "file" saves the code for the next lessons.
        project: o.project,
        file: o.file,
        // "html" is shown as a page, "react" is compiled and shown as an app.
        live: o.live,
        height: o.h,
        compiled: result.js,
        grid: o.grid,
        formulas: (o.f || []).map(([cell, formula, fixed]) => ({
          cell,
          formula,
          value: fixed ?? result.cells?.[cell],
        })),
        steps: o.steps,
        stepsBn: o.stepsBn,
        note: o.note,
        output: result.out,
        // A second example under the first one (extra/<section>.js).
        extra: raw.extra?.[n + 1] && {
          ...raw.extra[n + 1],
          output: outputs[`${id}-${n}-more`]?.out,
        },
        image: result.img,
      };
    });
}
/* Puts later lessons into a section. { n, after }: n is the new permanent number, after is the number it follows
   (without it, the lesson goes to the end of its level). */
export function addLessons(lessons, more, extra) {
  const all = {};
  let old = 0;
  for (const [level] of levels)
    if (lessons[level]) all[level] = lessons[level].map((x) => [++old, x]);
  for (const [level, list] of Object.entries(more))
    for (const x of list) {
      const { n, after } = x[12];
      const at = after
        ? all[level].findIndex(([k]) => k === after) + 1
        : all[level].length;
      if (after && !at) throw new Error(`lesson ${after} is not in ${level}`);
      all[level].splice(at, 0, [n, x]);
    }
  const list = Object.entries(all).map(([level, x]) => [
    level,
    x.map(([, lesson]) => lesson),
  ]);
  return { ...Object.fromEntries(list), extra };
}
/* explain/<section>.txt: "# 3" starts lesson 3 (counted from 1). First come pairs of lines (English, Bangla)
   about the topic. Then "@ code" is a piece of its code, and the next two lines explain it. */
export function readExplain(text) {
  const all = {};
  let topic = null,
    steps = null;
  for (const line of text.split("\n")) {
    if (/^# \d+$/.test(line)) {
      topic = [];
      steps = [];
      all[+line.slice(2) - 1] = { topic, steps };
    } else if (line.startsWith("@ ")) {
      const last = steps.at(-1);
      if (last && !last.en) last.code += "\n" + line.slice(2);
      else steps.push({ code: line.slice(2), en: "", bn: "" });
    } else if (line.trim()) {
      if (!steps.length && topic.at(-1)?.bn !== "")
        topic.push({ en: line.trim(), bn: "" });
      else {
        const last = steps.at(-1) || topic.at(-1);
        last[last.en ? "bn" : "en"] = line.trim();
      }
    }
  }
  return all;
}
export async function loadSection(id) {
  const explain = import.meta.glob("./explain/*.txt", {
    query: "?raw",
    import: "default",
  })[`./explain/${id}.txt`];
  const [raw, outputs, text] = await Promise.all([
    load[id](),
    import("./outputs.json"),
    explain ? explain() : "",
  ]);
  const steps = readExplain(text);
  return shapeSection(id, raw.default, outputs.default).map((l) => ({
    ...l,
    topic: steps[l.n]?.topic,
    explain: steps[l.n]?.steps,
  }));
}
export async function loadTitles() {
  const all = await Promise.all(dataSections.map((s) => loadSection(s.id)));
  return all.flatMap((lessons, i) =>
    lessons.map((l) => ({
      key: l.id,
      title: l.title,
      section: dataSections[i].name,
      hash: `${dataSections[i].hash}/${l.n + 1}`,
      text: `${dataSections[i].name} ${l.title} ${l.en} ${l.bn}`.toLowerCase(),
    })),
  );
}
