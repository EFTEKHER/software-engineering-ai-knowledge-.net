import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Code2,
  Copy,
  Check,
  Download,
  ArrowUpRight,
  Search,
  Printer,
  Play,
} from "lucide-react";
import { sendToSandbox, sandboxLanguages } from "./sandboxBridge";
import { loadChapter } from "../content/reference";
import modules from "../curriculum.json";
import CodeLab from "./CodeLab";
import { Pair, T, tr } from "./Lang";
import "./reference.css";
function download(name, text) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Example({ example, index, number, lesson, lang }) {
  const [copied, setCopied] = useState(false),
    [error, setError] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(example.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      setError("Clipboard unavailable; use Download to save this example.");
    }
  };
  const ext =
    {
      csharp: "cs",
      sql: "sql",
      "sql-reference": "sql",
      bash: "sh",
      javascript: "js",
      python: "py",
      markdown: "md",
      yaml: "yml",
      json: "json",
      hcl: "tf",
      dockerfile: "Dockerfile",
    }[example.language] || "txt";
  const safe = lesson.topic.replace(/[^a-z0-9]/gi, "-");
  const sqlLesson = useMemo(
    () => ({
      id: lesson.id + "-reference-" + index,
      topic: example.title,
      lang: "sql",
      module: { id: 2 },
      code: example.code,
      lines: example.code
        .split("\n")
        .filter(Boolean)
        .map((text) => ({
          text,
          en: sqlExplanation(text),
          bn: sqlBangla(text),
        })),
    }),
    [lesson.id, index, example],
  );
  return (
    <section
      className="reference-example"
      aria-label={`Additional example ${index + 1}`}
    >
      <div className="reference-example-heading">
        <div>
          <h3>
            {number}. {tr(example.title.replace(/^\d+\.\s*/, ""), lang)}
          </h3>
          <small>{example.language.toUpperCase()}</small>
        </div>
        <div>
          {sandboxLanguages[example.language] &&
            !(example.language === "sql" && lesson.module.id === 2) && (
              <button
                className="reference-try"
                onClick={() => sendToSandbox(example.language, example.code)}
                aria-label={`Open example ${index + 1} in the sandbox`}
                title="Open in Sandbox · স্যান্ডবক্সে খুলুন"
              >
                <Play size={15} /> Try
              </button>
            )}
          <button
            onClick={copy}
            aria-label={`Copy additional example ${index + 1}`}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>
          <button
            onClick={() =>
              download(`${safe}-example-${index + 2}.${ext}`, example.code)
            }
            aria-label={`Download additional example ${index + 1}`}
          >
            <Download size={15} />
          </button>
        </div>
      </div>
      {example.setupEn && !example.setupSeen && (
        <div className="backend-example-setup">
          <Pair en={example.setupEn} bn={example.setupBn} lang={lang} />
          <pre>{example.commands}</pre>
        </div>
      )}
      {example.sameAsLesson ? (
        <p className="same-code">
          <T>
            This is the code from the walkthrough above. · উপরে ব্যাখ্যা করা
            code-টিই।
          </T>
        </p>
      ) : example.language === "sql" && lesson.module.id === 2 ? (
        <CodeLab lesson={sqlLesson} lang={lang} />
      ) : (
        <div className="reference-code-scroll">
          <pre>
            <code>
              {example.code.split("\n").map((line, i) => (
                <span className="reference-code-line" key={i}>
                  <span>{i + 1}</span>
                  <span>{line || " "}</span>
                </span>
              ))}
            </code>
          </pre>
        </div>
      )}
      {example.tryRequest && (
        <p className="same-code">
          <strong>
            <T>Try · পরীক্ষা</T>:
          </strong>{" "}
          {example.tryRequest}
        </p>
      )}
      {example.expectedOutput && (
        <details className="backend-expected-output">
          <summary>
            <T>Expected result · কী ফল পাবেন</T>
          </summary>
          <pre>{example.expectedOutput}</pre>
        </details>
      )}
      {error && <p role="status">{error}</p>}
    </section>
  );
}
function sqlExplanation(text) {
  const s = text.trim().toUpperCase();
  if (s.startsWith("--")) return text.replace(/^\s*--\s*/, "");
  if (s.startsWith("SELECT"))
    return "Choose result columns or expressions. This does not rename or rewrite stored data.";
  if (s.startsWith("FROM"))
    return "Choose the input table and aliases used by this result.";
  if (s.includes("JOIN"))
    return "Combine matching rows under the specified relationship; check the resulting row grain.";
  if (s.startsWith("WHERE"))
    return "Filter individual input rows before grouping or output projection.";
  if (s.startsWith("GROUP")) return "Form one group per distinct grouping key.";
  if (s.startsWith("HAVING"))
    return "Filter groups after their aggregate values have been calculated.";
  if (s.startsWith("ORDER"))
    return "Specify a deterministic output order and suitable tie breakers.";
  if (s.startsWith("LIMIT"))
    return "Bound the result size; ordering determines which rows are included.";
  if (s.startsWith("EXPLAIN"))
    return "Ask the database for a plan rather than assuming which access path is used.";
  if (s.startsWith("CREATE INDEX"))
    return "Create an auxiliary index; consider write and storage costs as well as read benefits.";
  return "Continue the expression or clause above; check aliases, parentheses, and the provider-specific syntax.";
}
function sqlBangla(text) {
  const s = text.trim().toUpperCase();
  if (s.startsWith("SELECT")) return "কোন column বা হিসাব ফলে দেখাবেন তা বাছুন।";
  if (s.startsWith("FROM")) return "মূল table ও alias ঠিক করুন।";
  if (s.includes("JOIN"))
    return "শর্ত মেনে দুই দিকের row মিলান; কত pair হচ্ছে দেখুন।";
  if (s.startsWith("WHERE"))
    return "Group করার আগে আলাদা row-এর শর্ত পরীক্ষা করুন।";
  if (s.startsWith("GROUP")) return "একই key-এর row নিয়ে দল তৈরি করুন।";
  if (s.startsWith("HAVING")) return "হিসাব হয়ে যাওয়া দল শর্ত মেনে রাখুন।";
  if (s.startsWith("ORDER")) return "ফলের ক্রম ও সমান মানের tie breaker দিন।";
  if (s.startsWith("LIMIT")) return "ফলের সর্বোচ্চ row সংখ্যা বাঁধুন।";
  return "আগের clause-এর বাকি expression, alias ও বন্ধনী মিলিয়ে পড়ুন।";
}
export function useChapter(lesson) {
  const [chapter, setChapter] = useState(null),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setChapter(null);
    setError("");
    loadChapter(lesson)
      .then((c) => {
        if (active) setChapter(c);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [lesson.id, retry]);
  return { chapter, error, retry: () => setRetry((x) => x + 1) };
}
// Shown in their own places on the lesson page.
const elsewhere = ["story", "theory", "mistakes", "interview"];
// Which page of the lesson shows a section: 1 Intermediate, 2 Advanced.
const pageOf = (id) =>
  ["mechanism", "steps", "task", "mid"].includes(id) ? 1 : 2;
export default function DeepReference({ lesson, lang, depth, source }) {
  const { chapter, error, retry } = source;
  const [query, setQuery] = useState("");
  const jump = (id) =>
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  if (error)
    return (
      <section id="reference" className="deep-reference">
        <h2>Reference chapter unavailable</h2>
        <p role="alert">{error}</p>
        <button className="secondary" onClick={() => retry()}>
          Retry loading
        </button>
      </section>
    );
  if (!chapter)
    return (
      <section id="reference" className="deep-reference" aria-busy="true">
        <p>
          <T>Loading… · আসছে…</T>
        </p>
      </section>
    );
  const q = query.trim().toLowerCase();
  const sections = chapter.sections.filter((s) => !elsewhere.includes(s.id));
  if (
    !lesson.study &&
    lesson.deep !== lesson.caution &&
    !sections.some((s) => s.en.includes(lesson.deep))
  )
    sections.push({
      id: "deep",
      title: "Go deeper · আরও গভীরে",
      en: lesson.deep,
      level: 2,
    });
  const visible = sections.filter((s) =>
    q
      ? `${s.title} ${s.en} ${s.bn} ${(s.steps || []).map((step) => step.en + " " + step.bn).join(" ")}`
          .toLowerCase()
          .includes(q)
      : pageOf(s.id) === depth,
  );
  // The first examples practise the basics, the later ones are harder.
  const all = chapter.examples
    .map((e, i) => ({ e, i }))
    .filter(({ e }) => !e.sameAsLesson);
  const cut = Math.ceil(all.length / 2);
  const examples = q
    ? all.filter(({ e }) => `${e.title} ${e.code}`.toLowerCase().includes(q))
    : all.filter(({ e }, n) =>
        e.page ? e.page === depth : depth === (n < cut ? 1 : 2),
      );
  const related = modules
    .flatMap((m) => m.topics.map((topic, t) => ({ m: m.id, t, topic })))
    .filter(
      (x) =>
        (x.topic === chapter.canonicalKey ||
          x.topic === lesson.related ||
          (x.m === lesson.module.id && Math.abs(x.t - lesson.index) <= 2)) &&
        !(x.m === lesson.module.id && x.t === lesson.index),
    )
    .slice(0, 6);
  const exportChapter = () => {
    let text = `# ${lesson.topic}\n\n`;
    for (const s of chapter.sections) {
      text += `## ${s.title}\n\n`;
      if (s.en) text += `${s.en}\n\n`;
      if (s.bn) text += `${s.bn}\n\n`;
      for (const [index, step] of (s.steps || []).entries())
        text += `${index + 1}. ${step.en} / ${step.bn}\n`;
    }
    for (const e of chapter.examples) {
      text += `## ${e.title}\n\n`;
      if (e.setupEn && !e.setupSeen)
        text +=
          `${e.setupEn}\n\n${e.setupBn}\n\n` +
          "```bash\n" +
          e.commands +
          "\n```\n\n";
      text += "```" + e.language + "\n" + e.code + "\n```\n\n";
      if (e.tryRequest) text += `Try: ${e.tryRequest}\n\n`;
      if (e.expectedOutput) text += `Expected result: ${e.expectedOutput}\n\n`;
    }
    text += `## Official reference\n\n${lesson.docs[1]}\n`;
    download(lesson.topic.replace(/[^a-z0-9]/gi, "-") + "-reference.md", text);
  };
  return (
    <section
      id="reference"
      className="deep-reference"
      aria-label="Expanded topic reference"
    >
      <div className="reference-banner">
        <span className="reference-mark">
          <BookOpen size={24} />
        </span>
        <div>
          <h2>
            <T>
              {depth === 1
                ? "How it works, and practice · কীভাবে চলে ও অনুশীলন"
                : "Go deeper · আরও গভীরে"}
            </T>
          </h2>
        </div>
        <div className="reference-actions">
          <button
            onClick={exportChapter}
            aria-label="Download reference chapter"
          >
            <Download size={16} />
          </button>
          <button onClick={() => window.print()} aria-label="Print lesson">
            <Printer size={16} />
          </button>
        </div>
      </div>
      <div className="reference-toc">
        {[
          ...visible.map((s) => [s.id, tr(s.title, lang)]),
          ["examples", tr("Examples · উদাহরণ", lang)],
        ].map(([id, label]) => (
          <button key={id} onClick={() => jump("ref-" + id)}>
            {label}
          </button>
        ))}
      </div>
      <label className="reference-find">
        <Search size={15} />
        <input
          aria-label="Find within reference"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tr("Search this lesson… / এই পাঠে খুঁজুন", lang)}
        />
        {query && <button onClick={() => setQuery("")}>Clear</button>}
      </label>
      {visible.map((section) => (
        <section
          className="reference-prose"
          id={"ref-" + section.id}
          key={section.id}
        >
          <h3>{tr(section.title, lang)}</h3>
          <Pair en={section.en} bn={section.bn} lang={lang} />
          {section.steps && (
            <ol className="backend-reading-steps">
              {section.steps.map((step, index) => (
                <li key={index}>
                  <Pair en={step.en} bn={step.bn} lang={lang} />
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
      <div id="ref-examples" className="reference-examples">
        {examples.map(({ e, i }, n) => (
          <Example
            key={lesson.id + "-" + i}
            example={e}
            index={i}
            number={n + 1}
            lesson={lesson}
            lang={lang}
          />
        ))}
      </div>
      {q && visible.length === 0 && examples.length === 0 && (
        <p role="status">
          <T>Nothing found. · কিছু পাওয়া যায়নি।</T>
        </p>
      )}
      <section id="ref-connections" className="reference-connections">
        <h3>
          <T>Related lessons · সম্পর্কিত পাঠ</T>
        </h3>
        <div>
          {related.map((x) => (
            <a href={`#lesson/${x.m}/${x.t}`} key={x.m + "-" + x.t}>
              {x.topic}
              <ArrowUpRight size={14} />
            </a>
          ))}
        </div>
      </section>
    </section>
  );
}
