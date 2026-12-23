import React from "react";
import { ArrowRight, Search } from "lucide-react";
import {
  dataSections,
  goals,
  softwareSections,
  toolSections,
} from "../content/data/sections";
import { Pair, T, tr } from "./Lang";
import { readDone, readLast } from "./progress";

export function Cards({ items, lang, done }) {
  return (
    <div className="pick-grid">
      {items.map((s) => {
        const n = s.id
          ? done.filter((x) => x.startsWith(s.id + "-")).length
          : 0;
        return (
          <a className="pick-card" href={s.hash} key={s.hash}>
            <span className="pick-icon" aria-hidden="true">
              {s.icon}
            </span>
            <span className="pick-text">
              <strong>{s.name}</strong>
              <Pair en={s.en} bn={s.bn} lang={lang} />
              {s.count && (
                <small>
                  {n ? `${n} / ${s.count}` : s.count}{" "}
                  <T>{n ? "done · শেষ" : "lessons · টি পাঠ"}</T>
                </small>
              )}
            </span>
          </a>
        );
      })}
    </div>
  );
}
export function Group({ title, items, lang, done, level = 2 }) {
  const H = "h" + level;
  return (
    <section className="pick-group">
      <H>
        <T>{title}</T>
      </H>
      <Cards items={items} lang={lang} done={done} />
    </section>
  );
}
export default function Home({ lang, onSearch }) {
  const done = readDone(),
    last = readLast();
  return (
    <div className="pick">
      <h1>
        <T>What do you want to learn? · কী শিখতে চান?</T>
      </h1>
      <button className="pick-search" onClick={onSearch}>
        <Search size={18} />
        <T>Search all lessons · সব পাঠে খুঁজুন</T>
      </button>
      {last && (
        <a className="pick-continue" href={last.hash}>
          <span>
            <small>
              <T>Continue · এগিয়ে যান</T>
            </small>
            <strong>{tr(last.title, lang)}</strong>
            <span>{last.section}</span>
          </span>
          <ArrowRight size={20} />
        </a>
      )}
      <Group
        title="Data & AI · ডেটা ও AI"
        items={dataSections}
        lang={lang}
        done={done}
      />
      <Group
        title="Software · সফটওয়্যার"
        items={softwareSections}
        lang={lang}
        done={done}
      />
      <Group title="Tools · টুলস" items={toolSections} lang={lang} done={done} />
      <Goals lang={lang} />
    </div>
  );
}
export function Goals({ lang }) {
  return (
    <section className="pick-group">
      <h2>
        <T>Not sure? Follow a job path · বুঝতে পারছেন না? চাকরি ধরে এগোন</T>
      </h2>
      <div className="goal-list">
        {goals.map((g) => (
          <div className="goal" key={g.name}>
            <h3>
              {lang === "বাংলা"
                ? g.name.split(" · ")[1]
                : g.name.split(" · ")[0]}
            </h3>
            <ol>
              {g.steps.map((s) => (
                <li key={s.hash}>
                  <a href={s.hash}>{s.name}</a>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
