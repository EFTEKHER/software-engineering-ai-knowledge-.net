import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  Check,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  ArrowRight,
  ExternalLink,
  Lightbulb,
  AlertTriangle,
  HelpCircle,
  ArrowUp,
} from "lucide-react";
import { getLesson } from "../content/lessons";
import { projectOf, topicHash } from "../content/catalog";
import ThemeToggle from "./ThemeToggle";
import Diagram from "./Diagram";
import DeepReference, { useChapter } from "./DeepReference";
import { Pair, T, tr } from "./Lang";
import CodeLab from "./CodeLab";
import { TopicNotes, useSaved } from "./Notebook";
import "./learning.css";
const levelNames = ["Beginner", "Intermediate", "Advanced"];
export default function LessonReader({
  lesson: selection,
  close,
  lang,
  onLanguageChange,
  completed,
  mark,
  next,
  selectTopic,
}) {
  const l = useMemo(
    () => getLesson(selection.m, selection.t),
    [selection.m.id, selection.t],
  );
  const [level, setLevel] = useState("Beginner"),
    [saved, setSaved] = useSaved("mastery-bookmarks", []),
    [answer, setAnswer] = useState(null),
    [reading, setReading] = useState(false);
  const top = useRef(null);
  const source = useChapter(l);
  const project = projectOf(topicHash(l.module.id));
  const part = (id) => source.chapter?.sections.find((s) => s.id === id);
  const story = part("story"),
    theory = part("theory"),
    mistakes = part("mistakes"),
    interview = part("interview");
  useEffect(() => {
    top.current?.scrollTo(0, 0);
    setAnswer(null);
    setLevel("Beginner"); // every lesson starts easy
  }, [l.id]);
  // Each level is its own page: nothing is shown twice.
  const depth = levelNames.indexOf(level);
  const changeLevel = (t) => {
    setLevel(t);
    requestAnimationFrame(() =>
      top.current
        ?.querySelector(".lesson-tabs")
        ?.scrollIntoView({ block: "start" }),
    );
  };
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    top.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);
  let isSaved = saved.includes(l.id),
    bn = lang !== "English";
  // Wrong answers are the meanings of other lessons in the same module.
  const options = useMemo(() => {
    const first = (text) => text.split(/(?<=[.!?।])\s+/)[0];
    const wrong = [];
    const total = l.module.topics.length;
    for (let i = 1; i < total && wrong.length < 2; i++) {
      const other = getLesson(l.module, (l.index + i * 3 + 1) % total);
      if (
        other.id !== l.id &&
        other.en !== l.en &&
        !wrong.some((w) => w.id === other.id || w.full === other.en)
      )
        wrong.push({
          id: other.id,
          full: other.en,
          topic: other.topic,
          text: first(other.en),
          bn: first(other.bn),
        });
    }
    const all = [
      { text: first(l.en), bn: first(l.bn), correct: true },
      ...wrong,
    ];
    const n = l.index % all.length;
    return [...all.slice(n), ...all.slice(0, n)];
  }, [l.id]);
  const jump = (id) =>
    top.current?.querySelector("#" + id)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  return (
    <div
      className="lesson-overlay rich-reader"
      ref={top}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-title"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
        if (e.key === "Tab") {
          const items = [
            ...e.currentTarget.querySelectorAll(
              "button:not(:disabled),a[href],input,textarea,select,summary",
            ),
          ].filter((x) => x.getClientRects().length);
          const first = items[0],
            last = items.at(-1);
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last?.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first?.focus();
          }
        }
      }}
    >
      <div className="lesson-header">
        <button onClick={close}>
          <X size={18} />
          Learning path
        </button>
        <span>
          {l.module.title}
          <ChevronRight size={14} />
          {l.index + 1} / {l.module.topics.length}
        </span>
        <div>
          <ThemeToggle />
          <select
            aria-label="Lesson language"
            value={lang}
            onChange={(e) => onLanguageChange(e.target.value)}
          >
            {["বাংলা + EN", "English", "বাংলা"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <button
            className={isSaved ? "bookmarked" : ""}
            aria-label={isSaved ? "Remove bookmark" : "Bookmark topic"}
            onClick={() =>
              setSaved(
                isSaved ? saved.filter((x) => x !== l.id) : [...saved, l.id],
              )
            }
          >
            <Bookmark size={17} fill={isSaved ? "currentColor" : "none"} />
          </button>
          <button className="primary" onClick={mark}>
            {completed ? <CheckCircle2 size={15} /> : <Check size={15} />}{" "}
            {completed
              ? "Completed"
              : bn
                ? "বুঝেছি · Mark complete"
                : "Mark complete"}
          </button>
        </div>
      </div>
      <div className="lesson-layout">
        <nav className="lesson-nav" aria-label="Module lessons">
          <div className="nav-label">{l.module.title}</div>
          {l.module.topics.map((t, i) => (
            <button
              className={i === l.index ? "active" : ""}
              key={t}
              onClick={() => selectTopic(i)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              <span>{t}</span>
              {i === l.index && <ChevronRight size={13} />}
            </button>
          ))}
        </nav>
        <article className="lesson-content">
          <div className="eyebrow">
            STAGE {l.module.stage + 1} · MODULE{" "}
            {String(l.module.id + 1).padStart(2, "0")} · CONCEPT {l.index + 1}
          </div>
          <select
            className="mobile-topic-selector"
            aria-label="Choose topic"
            value={l.index}
            onChange={(e) => selectTopic(+e.target.value)}
          >
            {l.module.topics.map((t, i) => (
              <option value={i} key={t}>
                {i + 1}. {t}
              </option>
            ))}
          </select>
          <h1 id="lesson-title">{l.topic}</h1>
          <div className="reader-jumps">
            {[
              [
                ["start", "Start · শুরু"],
                ["visual", "Picture · চিত্র"],
                ["code", "Code · কোড"],
                ["mistakes", "Mistakes · ভুল"],
                ["practice", "Quiz · কুইজ"],
              ],
              [
                ["reference", "How it works · কীভাবে চলে"],
                ["ref-examples", "Examples · উদাহরণ"],
                ["mistakes", "Mistakes · ভুল"],
              ],
              [
                ["reference", "Go deeper · গভীরে"],
                ["ref-examples", "Examples · উদাহরণ"],
                ["interview", "Interview · ইন্টারভিউ"],
              ],
            ][depth]
              .concat([["notes", "Notes · নোট"]])
              .filter(
                ([id]) =>
                  (id !== "visual" || !l.noDiagram) &&
                  (id !== "interview" || interview) &&
                  (id !== "mistakes" || depth === 0 || mistakes),
              )
              .map(([id, name]) => (
                <button key={id} onClick={() => jump(id)}>
                  <T>{name}</T>
                </button>
              ))}
          </div>
          <div className="lesson-tabs" aria-label="Learning depth">
            {levelNames.map((t) => (
              <button
                className={level === t ? "selected" : ""}
                onClick={() => changeLevel(t)}
                key={t}
              >
                {t}
                <small>
                  <T>
                    {t === "Beginner"
                      ? "Understand it · বুঝুন"
                      : t === "Intermediate"
                        ? "Use it · ব্যবহার করুন"
                        : "Decide and explain · সিদ্ধান্ত নিন"}
                  </T>
                </small>
              </button>
            ))}
          </div>
          {depth === 0 && (
            <section id="start" className="reader-section">
              <h2>
                <T>In simple words · সহজ কথায়</T>
              </h2>
              <div className="intuition-box">
                <Lightbulb size={20} />
                <div>
                  <Pair en={l.en} bn={l.bn} lang={lang} />
                </div>
              </div>
              {story && (
                <div className="analogy-box">
                  <span aria-hidden="true">☕</span>
                  <div>
                    <h3>
                      <T>{story.title}</T>
                    </h3>
                    <Pair en={story.en} bn={story.bn} lang={lang} />
                  </div>
                </div>
              )}
              {theory && (
                <div className="easy-theory">
                  <h3>
                    <T>{theory.title}</T>
                  </h3>
                  <Pair en={theory.en} bn={theory.bn} lang={lang} />
                </div>
              )}
              {l.index === 0 && (
                <div className="prerequisite">
                  <strong>
                    <T>Before this module · এই module-এর আগে</T>
                  </strong>
                  <Pair
                    en={"You should know: " + l.context.need[0]}
                    bn={"আগে জানা দরকার: " + l.context.need[1]}
                    lang={lang}
                  />
                  <Pair
                    en={l.context.why[0]}
                    bn={l.context.why[1]}
                    lang={lang}
                  />
                </div>
              )}
              <details className="glossary" open={reading}>
                <summary
                  onClick={(e) => {
                    e.preventDefault();
                    setReading((x) => !x);
                  }}
                >
                  <T>New words · নতুন শব্দ</T>
                </summary>
                <dl>
                  {l.context.terms.map(([term, en, bn]) => (
                    <div key={term}>
                      <dt>{term}</dt>
                      <dd>
                        <Pair en={en} bn={bn} lang={lang} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
            </section>
          )}
          {depth === 0 && !l.noDiagram && (
            <section id="visual" className="reader-section">
              <h2>
                <T>Watch it happen · চোখে দেখুন</T>
              </h2>
              <Diagram key={l.id} lesson={l} lang={lang} />
            </section>
          )}
          {depth === 0 && (
            <section id="code" className="reader-section">
              <h2>
                <T>Code, line by line · লাইন ধরে কোড</T>
              </h2>
              <CodeLab key={l.id} lesson={l} lang={lang} />
            </section>
          )}
          {depth > 0 && (
            <DeepReference
              key={l.id + level}
              lesson={l}
              lang={lang}
              depth={depth}
              source={source}
            />
          )}
          {(depth === 0 || (depth === 1 && mistakes)) && (
            <section id="mistakes" className="reader-section mistakes-section">
              <h2>
                <AlertTriangle size={20} />
                <T>
                  {depth === 0
                    ? "Common mistake · সাধারণ ভুল"
                    : "More mistakes and how to fix them · আরও ভুল ও সমাধান"}
                </T>
              </h2>
              {depth === 0 ? (
                <>
                  <Pair en={l.caution} bn={l.warningBn} lang={lang} />
                  {l.incident && (
                    <div className="incident-fix">
                      <h3>{l.incident.solution}</h3>
                      <p>{l.incident.implementation}</p>
                    </div>
                  )}
                </>
              ) : (
                <Pair en={mistakes.en} bn={mistakes.bn} lang={lang} />
              )}
            </section>
          )}
          {depth === 0 && (
            <section id="practice" className="reader-section practice-section">
              <h2>
                <HelpCircle size={21} />
                <T>{`What is ${l.topic}? · কোনটি ঠিক?`}</T>
              </h2>
              <div className="quiz-options">
                {options.map((o, i) => (
                  <button
                    key={i}
                    className={
                      answer === i ? (o.correct ? "correct" : "incorrect") : ""
                    }
                    onClick={() => setAnswer(i)}
                  >
                    <span>{String.fromCharCode(65 + i)}</span>
                    <div>
                      <Pair en={o.text} bn={o.bn} lang={lang} />
                    </div>
                    {answer === i &&
                      (o.correct ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        <X size={18} />
                      ))}
                  </button>
                ))}
              </div>
              {answer !== null && (
                <div
                  className={
                    "quiz-feedback " +
                    (options[answer].correct ? "correct" : "incorrect")
                  }
                  role="status"
                >
                  <strong>
                    <T>
                      {options[answer].correct
                        ? "Correct · ঠিক হয়েছে"
                        : "Not this one · এটি নয়"}
                    </T>
                  </strong>
                  {!options[answer].correct && (
                    <Pair
                      en={`That is ${options[answer].topic}. Try again.`}
                      bn={`এটি ${options[answer].topic}। আবার চেষ্টা করুন।`}
                      lang={lang}
                    />
                  )}
                </div>
              )}
            </section>
          )}
          {depth === 2 && interview && (
            <section id="interview" className="reader-section">
              <Interview section={interview} lang={lang} />
            </section>
          )}
          {depth === 2 && project && (
            <a className="project-link" href={project.hash}>
              <span>
                <small>
                  <T>Use it in a real project · আসল project-এ লাগান</T>
                </small>
                <strong>{tr(project.title, lang)}</strong>
              </span>
              <ArrowRight size={20} />
            </a>
          )}
          {depth < 2 && (
            <button
              className="level-next"
              onClick={() => changeLevel(levelNames[depth + 1])}
            >
              <span>
                <small>
                  <T>Ready for more? · আরও শিখবেন?</T>
                </small>
                {depth === 0 ? "Intermediate" : "Advanced"}
              </span>
              <ArrowRight size={18} />
            </button>
          )}
          {depth === 2 && (
            <section className="reader-section references">
              <h2>
                <T>Official guide · মূল নির্দেশিকা</T>
              </h2>
              <a href={l.docs[1]} target="_blank" rel="noreferrer">
                {l.docs[0]}
                <ExternalLink size={14} />
              </a>
            </section>
          )}
          <div id="notes">
            <TopicNotes key={l.id} lesson={l} lang={lang} />
          </div>
          <div className="lesson-end">
            <button
              className="secondary"
              disabled={l.index === 0}
              onClick={() => selectTopic(l.index - 1)}
            >
              <ChevronLeft size={16} />
              <T>Previous · আগেরটি</T>
            </button>
            <button
              className="secondary"
              onClick={() =>
                top.current?.scrollTo({ top: 0, behavior: "smooth" })
              }
            >
              <ArrowUp size={15} />
              <T>Top · উপরে</T>
            </button>
            <button
              className="primary"
              onClick={l.index === l.module.topics.length - 1 ? close : next}
            >
              {l.index === l.module.topics.length - 1
                ? "Back to roadmap"
                : "Next concept"}
              <ArrowRight size={16} />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
function Interview({ section, lang }) {
  const split = (text, q, a) => {
    const m = text?.match(
      new RegExp(`^${q}:\\s*([\\s\\S]*?)\\s*${a}:\\s*([\\s\\S]*)$`),
    );
    return m ? [m[1], m[2]] : null;
  };
  const en = split(section.en, "Q", "A"),
    bn = split(section.bn, "প্রশ্ন", "উত্তর");
  return (
    <div className="interview-box">
      <h3>
        <T>{section.title}</T>
      </h3>
      {en && bn ? (
        <>
          <Pair en={en[0]} bn={bn[0]} lang={lang} />
          <details>
            <summary>
              <T>Show answer · উত্তর দেখুন</T>
            </summary>
            <Pair en={en[1]} bn={bn[1]} lang={lang} />
          </details>
        </>
      ) : (
        <Pair en={section.en} bn={section.bn} lang={lang} />
      )}
    </div>
  );
}
