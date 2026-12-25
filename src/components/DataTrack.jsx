import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Lightbulb,
  Play,
} from "lucide-react";
import { levels, loadSection } from "../content/data";
import { dataSections } from "../content/data/sections";
import { Siblings, UpLink } from "./Home";
import { Pair, T, tr } from "./Lang";
import { readDone, saveDone, saveLast } from "./progress";
import { sendToSandbox } from "./sandboxBridge";
import "./learning.css";

export function readLearnRoute(hash) {
  const m = hash.match(/^#learn\/([a-z0-9]+)(?:\/(\d+))?$/);
  const section = m && dataSections.find((s) => s.id === m[1]);
  return section
    ? { section, index: m[2] === undefined ? null : +m[2] - 1 }
    : null;
}
export default function DataTrack({ hash, lang }) {
  const route = readLearnRoute(hash);
  const { section, index } = route;
  const [lessons, setLessons] = useState(null),
    [error, setError] = useState(false),
    [done, setDone] = useState(readDone);
  useEffect(() => {
    let active = true;
    setLessons(null);
    setError(false);
    loadSection(section.id)
      .then((x) => active && setLessons(x))
      .catch(() => active && setError(true));
    return () => {
      active = false;
    };
  }, [section.id]);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [hash]);
  const mark = (id, value) => {
    const next = value
      ? [...new Set([...readDone(), id])]
      : readDone().filter((x) => x !== id);
    saveDone(next);
    setDone(next);
  };
  const lesson = index === null ? null : lessons?.find((l) => l.n === index);
  if (error)
    return (
      <p role="alert">
        <T>
          This page did not load. Check your internet and refresh. · Page আসেনি।
          Internet দেখে আবার refresh করুন।
        </T>
      </p>
    );
  if (lessons && lesson)
    return (
      <Lesson
        key={lesson.id}
        {...{ section, lesson, lessons, lang, mark }}
        done={done.includes(lesson.id)}
      />
    );
  const finished = done.filter((x) => x.startsWith(section.id + "-")).length;
  const next = lessons?.find((l) => !done.includes(l.id));
  return (
    <div className="track-page">
      <UpLink hash={section.hash} />
      <h1>
        <span aria-hidden="true">{section.icon}</span> {section.name}
      </h1>
      <Pair en={section.en} bn={section.bn} lang={lang} />
      <div className="track-progress">
        <progress max={section.count} value={finished} aria-label="Progress" />
        <span>
          {finished} / {section.count}
        </span>
        {next && (
          <a className="primary" href={`${section.hash}/${next.n + 1}`}>
            <T>{finished ? "Continue · এগিয়ে যান" : "Start · শুরু করুন"}</T>
            <ArrowRight size={16} />
          </a>
        )}
      </div>
      {!lessons && (
        <p>
          <T>Loading… · আসছে…</T>
        </p>
      )}
      {lessons &&
        levels
          .filter(([level]) => lessons.some((l) => l.level === level))
          .map(([level, name], i) => (
            <section className={"level-block level-" + level} key={level}>
              <h2>
                <span className="level-number">{i + 1}</span>
                <T>{name}</T>
              </h2>
              <ol>
                {lessons
                  .filter((l) => l.level === level)
                  .map((l) => (
                    <li key={l.id}>
                      <a href={`${section.hash}/${l.n + 1}`}>
                        <span
                          className={done.includes(l.id) ? "tick on" : "tick"}
                        >
                          {done.includes(l.id) ? (
                            <Check size={14} aria-label="Done" />
                          ) : (
                            l.index + 1
                          )}
                        </span>
                        {tr(l.title, lang)}
                      </a>
                    </li>
                  ))}
              </ol>
            </section>
          ))}
      <Siblings hash={section.hash} />
    </div>
  );
}
const langNames = {
  python: "Python",
  javascript: "JavaScript",
  typescript: "TypeScript",
  tsx: "React (TSX)",
  angular: "Angular (TypeScript)",
  html: "HTML",
  csharp: "C#",
  java: "Java",
  dart: "Dart",
  dax: "DAX",
  powerquery: "Power Query (M)",
  text: "Notes",
  nginx: "Nginx",
  ini: "Service file",
  powershell: "PowerShell",
  xml: "XML",
  bash: "Terminal",
  yaml: "YAML",
  files: "Project files",
};
/* The lesson's own page or React app, running in a closed frame. */
function LivePreview({ lesson: l }) {
  const frame = useRef(null),
    [height, setHeight] = useState(l.height);
  useEffect(() => {
    const fit = (e) => {
      if (e.source === frame.current?.contentWindow && e.data > 0)
        setHeight(Math.min(Math.max(+e.data, l.height), 900));
    };
    window.addEventListener("message", fit);
    return () => window.removeEventListener("message", fit);
  }, [l.height]);
  // The observer sleeps while the frame is off screen, so measure once after loading too.
  const tellHeight =
    "<script>{const tell=()=>parent.postMessage(document.documentElement.offsetHeight,'*');new ResizeObserver(tell).observe(document.documentElement);addEventListener('load',()=>[60,500,1500,3000].forEach(t=>setTimeout(tell,t)))}</script>";
  const style =
    "<style>body{font:16px/1.5 system-ui,sans-serif;margin:14px;color:#14202b;background:#fff}button,input{font:inherit;padding:7px 12px}input{max-width:100%;box-sizing:border-box}.card{padding:12px;margin:0 0 10px;border:1px solid #cbd6dd;border-radius:8px}</style>";
  // A closed frame has no localStorage, so the lesson gets a small one in memory.
  const memory =
    "<script>try{localStorage.length}catch{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>void m.set(k,String(v)),removeItem:k=>void m.delete(k)}})}</script>";
  const app = `<div id="root"></div><script src="${window.location.origin}/data/react-live.js"></script><script>const module={exports:{}},exports=module.exports,require=()=>React;${l.compiled}
createRoot(document.getElementById("root")).render(React.createElement(module.exports.default));</script>`;
  const angular = `<app-root></app-root><script src="${window.location.origin}/data/angular-live.js"></script><script>startAngular((module,exports,require)=>{${l.compiled}
})</script>`;
  const doc =
    "<!doctype html>" +
    style +
    memory +
    tellHeight +
    (l.live === "react" ? app : l.live === "angular" ? angular : l.code);
  return (
    <iframe
      ref={frame}
      className="live-preview"
      title={"Result: " + l.title.split(" · ")[0]}
      sandbox="allow-scripts allow-forms"
      srcDoc={doc}
      style={{ height }}
    />
  );
}
function Sheet({ grid, formulas }) {
  const at = Object.fromEntries(formulas.map((f) => [f.cell, f]));
  const letters = "ABCDEFGHIJ".split("");
  const place = (cell) => [letters.indexOf(cell[0]), +cell.slice(1)];
  const wide = Math.max(
    ...grid.map((r) => r.length),
    ...formulas.map((f) => place(f.cell)[0] + 1),
  );
  const tall = Math.max(grid.length, ...formulas.map((f) => place(f.cell)[1]));
  const show = (v) => (typeof v === "boolean" ? String(v).toUpperCase() : v);
  return (
    <div className="sheet-wrap" tabIndex={0} role="region" aria-label="Sheet">
      <table className="sheet">
        <thead>
          <tr>
            <th aria-label="Row" />
            {letters.slice(0, wide).map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: tall }, (_, y) => (
            <tr key={y}>
              <th>{y + 1}</th>
              {letters.slice(0, wide).map((c, x) => {
                const f = at[c + (y + 1)];
                return (
                  <td key={c} className={f ? "formula-cell" : ""}>
                    {show(f ? f.value : grid[y]?.[x])}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Extra({ extra: x, lang }) {
  return (
    <section className="more-part">
      <h2>
        <T>More · আরও</T>: {tr(x.title, lang)}
      </h2>
      <Pair en={x.en} bn={x.bn} lang={lang} />
      <div className="code-card">
        <div className="code-card-bar">
          <span>{langNames[x.lang] || x.lang}</span>
          <button onClick={() => navigator.clipboard?.writeText(x.code)}>
            <Copy size={14} />
            <T>Copy · কপি</T>
          </button>
        </div>
        <pre tabIndex={0}>
          <code>{x.code}</code>
        </pre>
        {x.output && (
          <>
            <div className="code-card-bar result">
              <span>
                <T>Result · ফল</T>
              </span>
            </div>
            <pre tabIndex={0} className="code-output">
              {x.output}
            </pre>
          </>
        )}
      </div>
      <div className="explain-card">
        <ol>
          {x.steps.map(([code, en, bn], i) => (
            <li key={i}>
              <pre tabIndex={0}>
                <code>{code}</code>
              </pre>
              <Pair en={en} bn={bn} lang={lang} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
function Lesson({ section, lesson: l, lessons, lang, mark, done }) {
  const [copied, setCopied] = useState(false);
  const back = lessons[l.index - 1],
    next = lessons[l.index + 1];
  const link = (x) => `${section.hash}/${x.n + 1}`;
  useEffect(() => {
    saveLast(link(l), l.title, section.name);
  }, [l.id]);
  const copy = () =>
    navigator.clipboard
      ?.writeText(l.code)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {});
  const steps = lang === "বাংলা" ? l.stepsBn : l.steps;
  // PyTorch does not run in the browser, so those lessons have no Run button.
  // Server code needs Node, so it has no Run button either.
  const canTry =
    (l.lang === "javascript" && !l.check) ||
    (l.canRun && !l.noTry && !/import torch|openpyxl/.test(l.code));
  return (
    <article className="data-lesson">
      <a className="back-link" href={section.hash}>
        <ArrowLeft size={15} /> {section.name}
      </a>
      <p className="lesson-place">
        <T>{levels.find(([x]) => x === l.level)[1]}</T> · {l.index + 1} /{" "}
        {lessons.length}
      </p>
      <h1>{tr(l.title, lang)}</h1>
      <div className="intuition-box">
        <Lightbulb size={20} />
        <div>
          <Pair en={l.en} bn={l.bn} lang={lang} />
        </div>
      </div>
      <div className="analogy-box">
        <span aria-hidden="true">☕</span>
        <div>
          <h2>
            <T>Easy story · সহজ গল্প</T>
          </h2>
          <Pair en={l.storyEn} bn={l.storyBn} lang={lang} />
        </div>
      </div>
      {l.topic?.length > 0 && (
        <section className="topic-card">
          <h2>
            <T>Understand the topic · বিষয়টা বুঝুন</T>
          </h2>
          {l.topic.map((s, i) => (
            <div key={i}>
              <Pair en={s.en} bn={s.bn} lang={lang} />
            </div>
          ))}
        </section>
      )}
      {l.grid && <Sheet grid={l.grid} formulas={l.formulas} />}
      {l.formulas.length > 0 && (
        <ul className="formula-list">
          {l.formulas.map((f) => (
            <li key={f.cell}>
              <b>{f.cell}</b>
              <code>{f.formula}</code>
              <span>
                {typeof f.value === "boolean"
                  ? String(f.value).toUpperCase()
                  : f.value}
              </span>
            </li>
          ))}
        </ul>
      )}
      {steps && (
        <section>
          <h2>
            <T>Do it step by step · ধাপে ধাপে করুন</T>
          </h2>
          <ol className="do-steps">
            {steps.map((s, i) => (
              <li key={i}>
                {s}
                {lang === "বাংলা + EN" && (
                  <span lang="bn" className="bn-text">
                    {l.stepsBn[i]}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
      {(l.code || l.output || l.image) && (
        <section className="code-card">
          {l.code && (
            <>
              <div className="code-card-bar">
                <span>{langNames[l.lang] || l.lang}</span>
                <button onClick={copy}>
                  <Copy size={14} />
                  <T>{copied ? "Copied · কপি হয়েছে" : "Copy · কপি"}</T>
                </button>
                {canTry && (
                  <button
                    className="primary"
                    onClick={() => sendToSandbox(l.lang, l.code)}
                  >
                    <Play size={14} />
                    <T>Run it · চালান</T>
                  </button>
                )}
              </div>
              <pre tabIndex={0}>
                <code>{l.code}</code>
              </pre>
            </>
          )}
          {(l.output || l.image || l.live) && (
            <div className="code-card-bar result">
              <span>
                <T>Result · ফল</T>
              </span>
            </div>
          )}
          {l.live && <LivePreview lesson={l} />}
          {l.output && (
            <pre tabIndex={0} className="code-output">
              {l.output}
            </pre>
          )}
          {l.image && (
            <div
              className={
                /^(flutter|parcelapp|n8n)-/.test(l.id) ? "phones" : undefined
              }
              tabIndex={/^(flutter|parcelapp|n8n)-/.test(l.id) ? 0 : undefined}
            >
              <img
                src={l.image}
                alt={"Chart: " + l.title.split(" · ")[0]}
                loading="lazy"
              />
            </div>
          )}
        </section>
      )}
      {l.explain?.length > 0 && (
        <section className="explain-card">
          <h2>
            <T>
              {l.code ? "Code explained · কোড বুঝে নিন" : "Explained · বুঝে নিন"}
            </T>
          </h2>
          <ol>
            {l.explain.map((s, i) => (
              <li key={i}>
                <pre tabIndex={0}>
                  <code>{s.code}</code>
                </pre>
                <Pair en={s.en} bn={s.bn} lang={lang} />
              </li>
            ))}
          </ol>
        </section>
      )}
      {l.extra && <Extra extra={l.extra} lang={lang} />}
      {l.note && (
        <div className="lesson-note">
          <Pair en={l.note[0]} bn={l.note[1]} lang={lang} />
        </div>
      )}
      <section className="mistake-card">
        <h2>
          <T>Common mistake · সাধারণ ভুল</T>
        </h2>
        <Pair en={l.mistakeEn} bn={l.mistakeBn} lang={lang} />
      </section>
      <section className="ask-card">
        <h2>
          <T>Check yourself · নিজেকে যাচাই করুন</T>
        </h2>
        <Pair en={l.askEn} bn={l.askBn} lang={lang} />
        <details>
          <summary>
            <T>Show answer · উত্তর দেখুন</T>
          </summary>
          <Pair
            en={l.answerEn}
            bn={l.answerBn === l.answerEn ? null : l.answerBn}
            lang={lang}
          />
        </details>
      </section>
      <nav className="lesson-steps" aria-label="Lessons">
        {back ? (
          <a href={link(back)}>
            <ArrowLeft size={15} />
            <T>Back · আগেরটি</T>
          </a>
        ) : (
          <span />
        )}
        <button aria-pressed={done} onClick={() => mark(l.id, !done)}>
          <Check size={15} />
          <T>{done ? "Done · শেষ" : "Mark done · শেষ করেছি"}</T>
        </button>
        <a
          className="primary"
          href={next ? link(next) : section.hash}
          onClick={() => mark(l.id, true)}
        >
          <T>{next ? "Next · পরেরটি" : "Finish · শেষ"}</T>
          <ArrowRight size={15} />
        </a>
      </nav>
    </article>
  );
}
