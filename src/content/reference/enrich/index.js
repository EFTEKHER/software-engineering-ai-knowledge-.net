// Adds beginner-friendly sections and extra runnable examples to every module.
// Each module file exports { [topic]: entry } where entry =
// { s: [storyEn, storyBn], t: [theoryEn, theoryBn], p: [[en, bn] x4],
//   m: [mistakesEn, mistakesBn], q?: [interviewEn, interviewBn],
//   f?: [futureTipEn, futureTipBn], x: [examples] }
const loaders = {
  0: () => import("./m00"),
  1: () => import("./m01"),
  2: () => import("./m02"),
  3: () => import("./m03"),
  4: () => import("./m04"),
  6: () => import("./m06"),
  8: () => import("./m08"),
  9: () => import("./m09"),
  10: () => import("./m10"),
  11: () => import("./m11"),
  12: () => import("./m12"),
  13: () => import("./m13"),
  14: () => import("./m14"),
  15: () => import("./m15"),
  16: () => import("./m16"),
};

// One more runnable example per topic, kept in ./more so each module loads it on demand.
const moreLoaders = {
  0: () => import("./more/m00"),
  1: () => import("./more/m01"),
  2: () => import("./more/m02"),
  3: () => import("./more/m03"),
  4: () => import("./more/m04"),
  6: () => import("./more/m06"),
  8: () => import("./more/m08"),
  9: () => import("./more/m09"),
  10: () => import("./more/m10"),
  11: () => import("./more/m11"),
  12: () => import("./more/m12"),
  13: () => import("./more/m13"),
  14: () => import("./more/m14"),
  15: () => import("./more/m15"),
};

const titles = {
  story: "Simple story first · আগে একটি সহজ গল্প",
  theory: "Theory in plain words · সহজ ভাষায় তত্ত্ব",
  steps: "Do it step by step · ধাপে ধাপে করুন",
  mistakes: "Common mistakes and fixes · সাধারণ ভুল ও সমাধান",
  future: "2028-ready engineer tip · ২০২৮-এর জন্য প্রস্তুত টিপস",
  interview: "Interview practice · ইন্টারভিউ অনুশীলন",
};

const repeats = new Set([
  "10-0",
  "10-1",
  "10-10",
  "10-11",
  "10-12",
  "10-13",
  "10-14",
  "10-15",
  "10-16",
  "10-17",
  "10-18",
  "10-19",
  "10-2",
  "10-3",
  "10-4",
  "10-5",
  "10-6",
  "10-7",
  "10-8",
  "10-9",
  "13-13",
  "13-14",
  "13-8",
  "14-13",
  "14-18",
  "14-19",
  "14-7",
  "14-9",
  "6-8",
  "7-13",
  "7-14",
  "7-15",
  "7-16",
  "7-3",
  "7-4",
  "9-0",
  "9-1",
  "9-10",
  "9-11",
  "9-12",
  "9-13",
  "9-14",
  "9-15",
  "9-16",
  "9-17",
  "9-18",
  "9-2",
  "9-3",
  "9-4",
  "9-5",
  "9-6",
  "9-7",
  "9-8",
  "9-9",
]);

export async function enrichModule(lesson, chapter) {
  const load = loaders[lesson.module.id];
  if (!load) return chapter;
  let data;
  try {
    data = (await load()).default;
  } catch {
    return chapter;
  }
  const x = data[lesson.topic];
  if (!x) return chapter;
  let more = [];
  try {
    if (moreLoaders[lesson.module.id])
      more =
        (await moreLoaders[lesson.module.id]()).default[lesson.topic] || [];
  } catch {}
  const sections = [
    {
      id: "easy-story",
      toc: "Easy story",
      title: titles.story,
      en: x.s[0],
      bn: x.s[1],
    },
    {
      id: "simple-theory",
      toc: "Plain theory",
      title: titles.theory,
      en: x.t[0],
      bn: x.t[1],
    },
    {
      id: "do-steps",
      toc: "Steps",
      title: titles.steps,
      en: "",
      bn: "",
      steps: x.p.map(([en, bn]) => ({ en, bn })),
    },
    {
      id: "common-mistakes",
      toc: "Mistakes",
      title: titles.mistakes,
      en: x.m[0],
      bn: x.m[1],
    },
  ];
  if (x.q)
    sections.push({
      id: "interview-practice",
      toc: "Interview",
      title: titles.interview,
      en: x.q[0],
      bn: x.q[1],
    });
  if (x.f)
    sections.push({
      id: "future-ready",
      toc: "2028 tip",
      title: titles.future,
      en: x.f[0],
      bn: x.f[1],
    });
  return {
    ...chapter,
    extraSections: [...(chapter.extraSections || []), ...sections],
    // A topic that is also taught in another module keeps only its own examples here.
    examples: [
      ...(x.x || []),
      ...more,
      ...(repeats.has(lesson.id)
        ? chapter.examples.filter((e) => e.kind === "Diagnostic reference")
        : chapter.examples),
    ],
  };
}
