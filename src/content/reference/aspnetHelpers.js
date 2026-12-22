// Shared builders for ASP.NET Core track examples.
const consoleSetupEn =
  "Make a console project, paste this into Program.cs, and run it.";
const consoleSetupBn =
  "Console project বানান, code-টি Program.cs-এ বসান, চালান।";

export function consoleEx(title, code, expectedOutput, packages = []) {
  return {
    title,
    kind: "Console example",
    language: "csharp",
    setupEn: consoleSetupEn,
    setupBn: consoleSetupBn,
    commands: [
      "dotnet new console -n LearnBackend",
      ...packages.map((p) => `dotnet add LearnBackend package ${p}`),
      "# Replace LearnBackend/Program.cs with the example.",
      "dotnet run --project LearnBackend",
    ].join("\n"),
    code,
    expectedOutput,
  };
}

export function webEx(title, code, tryRequest, packages = []) {
  return {
    title,
    kind: "ASP.NET Core program",
    language: "csharp",
    setupEn:
      "Make a web project, paste this into Program.cs, and run it. Open the address it prints.",
    setupBn:
      "Web project বানান, code-টি Program.cs-এ বসান, চালান। যে ঠিকানা দেখায় সেটি খুলুন।",
    commands: [
      "dotnet new web -n LearnApi",
      ...packages.map((p) => `dotnet add LearnApi package ${p}`),
      "# Replace LearnApi/Program.cs with the example.",
      "dotnet run --project LearnApi",
    ].join("\n"),
    code,
    tryRequest,
  };
}

export function refEx(title, code, en, bn, language = "csharp") {
  return {
    title,
    kind: "Project file (reference)",
    language,
    setupEn: en,
    setupBn: bn,
    code,
  };
}

