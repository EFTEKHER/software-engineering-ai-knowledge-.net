// Small example builders used by the per-module enrichment files.
export { consoleEx as cs, webEx as web } from "../aspnetHelpers";

const shellSetupEn =
  "Practise in a safe folder. Lines starting with # are notes.";
const shellSetupBn =
  "নিরাপদ folder-এ অনুশীলন করুন। # দিয়ে শুরু লাইন হলো নোট।";

// Short snippets get a heading comment (and padding) so every example has context.
function withHeader(code, title, comment = "#") {
  const lines = [`${comment} ${title.split(" · ")[0]}`, ...code.split("\n")];
  while (lines.length < 4) lines.splice(1, 0, `${comment} Run the lines below one at a time and compare with the expected output.`);
  return lines.join("\n");
}

/** Shell walkthrough with the output a learner should see. */
export function sh(title, code, expectedOutput) {
  return {
    title,
    kind: "Hands-on terminal practice",
    language: "bash",
    setupEn: shellSetupEn,
    setupBn: shellSetupBn,
    commands: "# Practice folder\nmkdir -p ~/practice && cd ~/practice",
    code: code.split("\n").length < 4 ? withHeader(code, title) : code,
    expectedOutput,
  };
}

/** Any other file type (yaml, dockerfile, hcl, sql, json, javascript...). */
export function file(language, title, code, expectedOutput, kind = "Ready-to-use file") {
  return { title, kind, language, code, expectedOutput };
}

/** SQL that runs in the in-browser SQLite lab (Departments/Employees schema). */
export function sql(title, code, expectedOutput) {
  return { title, kind: "Executable SQLite example", language: "sql", code, expectedOutput };
}

/** Plain-Python example (standard library only) that runs in the in-site Sandbox. */
export function py(title, code, expectedOutput) {
  return {
    title,
    kind: "Python example (runs in Sandbox)",
    language: "python",
    setupEn: "Press Try, then Run.",
    setupBn: "Try চাপুন, তারপর Run চাপুন।",
    commands: "python3 example.py",
    code,
    expectedOutput,
  };
}
