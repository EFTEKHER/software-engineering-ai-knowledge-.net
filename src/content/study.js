import csharp from "./csharpStudyData.json";
import backend from "./backendEssentialsData.json";
import { gapRows } from "./gapTopics";
// Lines may carry their own "~~ English / বাংলা" explanation; strip it for copyable code.
const stripNotes = (code) =>
  code
    .split("\n")
    .map((line) => line.split(" ~~ ")[0])
    .join("\n");
function explainLine(line, row) {
  const code = line.trim();
  const rules = [
    [
      /^Console\.WriteLine/,
      "Print this, then go to the next line.",
      "এটি পর্দায় লিখে পরের লাইনে যান।",
    ],
    [
      /^Console\.Write/,
      "Print this and stay on the same line.",
      "এটি লিখে একই লাইনে থাকুন।",
    ],
    [
      /Console\.ReadLine/,
      "Wait for the user to type a line.",
      "User একটি লাইন লেখা পর্যন্ত অপেক্ষা করুন।",
    ],
    [/^return\b/, "Give this answer back.", "এই উত্তরটি ফেরত দিন।"],
    [
      /^if\b|^else/,
      "Run this only if the condition is right.",
      "শর্ত মিললে তবেই এটি চলে।",
    ],
    [/^for\b|^foreach\b|^while\b/, "Repeat this work.", "কাজটি বারবার করুন।"],
    [
      /^class |^static class |^record /,
      "Make a new type for this example.",
      "এই উদাহরণের জন্য নতুন type বানান।",
    ],
    [/^catch/, "If it failed, do this.", "ভুল হলে এটি করুন।"],
    [
      /^try/,
      "Try this work. If it fails, catch will run.",
      "কাজটি চেষ্টা করুন। ভুল হলে catch চলবে।",
    ],
    [
      /^\{|^\}/,
      "This brace starts or ends a block.",
      "এই বন্ধনী দিয়ে block শুরু বা শেষ হয়।",
    ],
    [
      /^\/\//,
      "This is a note for you. The computer skips it.",
      "এটি আপনার জন্য নোট। Computer এটি পড়ে না।",
    ],
    [/^throw/, "Stop here and report an error.", "এখানে থেমে error জানান।"],
    [
      /^using [\w.]+;/,
      "Bring in a library this code needs.",
      "এই code-এর দরকারি library আনুন।",
    ],
    [/^#nullable/, "Turn on null warnings.", "Null-এর সতর্কতা চালু করুন।"],
    [
      /^\/\*|\*\/$/,
      "This is a comment. The computer skips it.",
      "এটি comment। Computer এটি পড়ে না।",
    ],
    [/CreateBuilder/, "Prepare the web app.", "Web app-এর প্রস্তুতি নিন।"],
    [/builder\.Build\(/, "Build the web app.", "Web app তৈরি করুন।"],
    [/^app\.Run/, "Start the web app.", "Web app চালু করুন।"],
    [
      /^app\.Map/,
      "Answer requests that come to this address.",
      "এই ঠিকানায় request এলে উত্তর দিন।",
    ],
    [
      /^builder\.Services/,
      "Add a service the app will use.",
      "App-এর দরকারি service যোগ করুন।",
    ],
    [/Configuration\[/, "Read a setting.", "একটি setting পড়ুন।"],
    [/^Assert/, "Check that the answer is right.", "উত্তর ঠিক কি না দেখুন।"],
    [/Factory/, "Start the app inside the test.", "Test-এর ভেতরে app চালু করুন।"],
    [
      /CreateClient/,
      "Make a client that can send requests.",
      "Request পাঠানোর client বানান।",
    ],
    [
      /^using .*=/,
      "Open this, and close it automatically at the end.",
      "এটি খুলুন, শেষে নিজে থেকেই বন্ধ হবে।",
    ],
    [
      /int\.Parse/,
      "Try to turn this text into a number.",
      "এই লেখাকে সংখ্যায় বদলানোর চেষ্টা করুন।",
    ],
    [
      /\.Where\(/,
      "Keep only the items that match the rule.",
      "নিয়মে মেলা জিনিসগুলোই রাখুন।",
    ],
    [
      /\.Select\(/,
      "Turn each item into something new.",
      "প্রতিটি জিনিস থেকে নতুন কিছু বানান।",
    ],
    [/\.OrderBy/, "Sort the items.", "জিনিসগুলো সাজান।"],
    [
      /FirstOrDefault/,
      "Take the first match, or null if there is none.",
      "প্রথম মিলটি নিন, না থাকলে null।",
    ],
    [
      /\.ToList\(/,
      "Run it now and save the result in a list.",
      "এখনই চালান, ফল list-এ রাখুন।",
    ],
    [
      /AsSpan/,
      "Look at one part of the array without copying it.",
      "কপি না করে array-র একটি অংশ দেখুন।",
    ],
    [/WriteAllText/, "Write this text to the file.", "File-এ এই লেখা লিখুন।"],
    [
      /Serialize\(/,
      "Turn the object into JSON text.",
      "Object-কে JSON লেখায় বদলান।",
    ],
    [
      /Deserialize</,
      "Turn the JSON text back into an object.",
      "JSON লেখা থেকে আবার object বানান।",
    ],
    [
      /\bwith \{/,
      "Make a copy and change only this value.",
      "একটি কপি বানান, শুধু এই মানটি বদলান।",
    ],
    [
      /=>.*=>|^Func</,
      "Save a small method in a variable.",
      "ছোট একটি method variable-এ রাখুন।",
    ],
    [
      /SaveChangesAsync/,
      "Save the changes to the database.",
      "পরিবর্তন database-এ save করুন।",
    ],
    [
      /^await |= await /,
      "Wait for this slow work to finish.",
      "এই ধীর কাজ শেষ হওয়া পর্যন্ত অপেক্ষা করুন।",
    ],
    [
      /\{ get; set; \}/,
      "This is a property. It holds a value in the object.",
      "এটি property। Object-এর ভেতরে একটি মান রাখে।",
    ],
    [
      /switch$/,
      "Look at the value and choose one answer below.",
      "মানটি দেখে নিচের একটি উত্তর বাছুন।",
    ],
    [/^_ =>/, "Use this for everything else.", "বাকি সবকিছুর জন্য এটি।"],
    [
      /^[\w>=< ]+ =>/,
      "If the value matches, give this answer.",
      "মান মিললে এই উত্তর দিন।",
    ],
    [
      /^(public |static |async |void |int [A-Z]).*\(/,
      "Make a method with these inputs.",
      "এই input নিয়ে একটি method বানান।",
    ],
    [
      /new Dictionary|new HashSet|List<|\[\]/,
      "Make a collection with these items.",
      "এই জিনিসগুলো নিয়ে একটি collection বানান।",
    ],
    [/= new |new\(/, "Make a new object.", "নতুন object বানান।"],
    [/\.Add\(/, "Add an item.", "একটি জিনিস যোগ করুন।"],
    [
      /^[\w<>?]+ \w+ = |^int \w+ = /,
      "Make a variable and put a value in it.",
      "একটি variable বানিয়ে মান রাখুন।",
    ],
    [/^[\w.]+(\[.*\])? = /, "Change the value.", "মানটি বদলান।"],
    [/^[\w.]+\(.*\);$/, "Call this method.", "এই method-টি ডাকুন।"],
  ];
  const match = rules.find(([pattern]) => pattern.test(code));
  return match ? [match[1], match[2]] : [row.en, row.bn];
}
export const studyRows = [...csharp, ...backend, ...gapRows];
export const studyConcepts = Object.fromEntries(
  studyRows.map((r) => [
    r.topic,
    {
      ...r,
      study: true,
      noDiagram: !r.flow,
      code: r.code
        .split("\n")
        .map((line) => {
          if (line.includes(" ~~ ")) return line;
          const [en, bn] = explainLine(line, r);
          return `${line} ~~ ${en} / ${bn}`;
        })
        .join("\n"),
      flow: r.flow || [
        "Read the contract",
        "Prepare input",
        "Execute the example",
        "Inspect the result",
        "Change an edge case",
      ],
      caution:
        r.caution ||
        "These are corrected teaching examples from the study edition, not verified transcriptions of the original lecture screenshots. File examples require a local sample.txt; console input examples require interactive input.",
      deep: r.en,
    },
  ]),
);
export function buildStudyChapter(lesson) {
  const r = studyRows.find((r) => r.topic === lesson.topic);
  const web = r.kind === "ASP.NET Core program";
  const reference = r.kind === "Reference example";
  const gap = Boolean(r.analogy);
  const extraSections = [];
  if (r.analogy)
    extraSections.push({
      id: "easy-story",
      title: "Easy story · সহজ গল্প",
      en: r.analogy[0],
      bn: r.analogy[1],
    });
  if (r.interview)
    extraSections.push({
      id: "interview",
      title: "Interview question · ইন্টারভিউ প্রশ্ন",
      en: r.interview[0],
      bn: r.interview[1],
    });
  if (r.exercise)
    extraSections.push({
      id: "task",
      title: "Your turn · নিজে করুন",
      en: r.exercise,
      bn: r.exerciseBn,
    });
  return {
    group: "study",
    canonicalKey: r.topic,
    en: r.en,
    bn: r.bn,
    decisionEn: lesson.caution + " " + lesson.deep,
    decisionBn: r.cautionBn || r.bn,
    extraSections,
    examples: [
      {
        title: r.topic,
        kind: r.kind || "Console example",
        language: "csharp",
        code: stripNotes(r.code),
        expectedOutput: r.output,
        setupEn:
          r.setup && gap
            ? r.setup
            : gap && !reference && !web
              ? "Make a console project, paste this into Program.cs, and run it."
              : (reference
                  ? "Reference fragment: follow the prerequisites in the limitations section; this is not a standalone program."
                  : web
                    ? "Make a web project, paste this into Program.cs, and run it. Open the address it prints."
                    : r.setup) ||
                "Make a console project, paste this into Program.cs, and run it. If the code reads sample.txt, create that file first.",
        setupBn: gap
          ? r.setupBn
            ? r.setupBn
            : web
              ? "খালি ASP.NET Core project (dotnet new web) বানিয়ে Program.cs বদলান, তারপর curl বা browser দিয়ে পরীক্ষা করুন।"
              : reference
                ? "এটি reference অংশ: উপরের setup অনুযায়ী project-এ যুক্ত করুন।"
                : "Console project বানান, code-টি Program.cs-এ বসান, চালান।"
          : "Console project বানান, code-টি Program.cs-এ বসান, চালান। Code-এ sample.txt থাকলে আগে file-টি বানান।",
        commands: reference
          ? "# Reference fragment: integrate into the project described above."
          : `dotnet new ${web ? "web" : "console"} -n Study\n# Replace Study/Program.cs\ndotnet run --project Study`,
      },
      ...(r.sql
        ? [
            {
              title: "SQL Server side · SQL Server-এ একই ধারণা",
              kind: "T-SQL reference",
              language: "sql-reference",
              code: r.sql,
            },
          ]
        : []),
      ...(r.bash
        ? [
            {
              title: "Commands to try · চালিয়ে দেখার command",
              kind: "Command workflow",
              language: "bash",
              code: r.bash,
            },
          ]
        : []),
    ],
  };
}
