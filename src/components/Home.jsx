import React from "react";
import { ArrowLeft, ArrowRight, Check, Search } from "lucide-react";
import { allSections, goals, groups, projectOf } from "../content/catalog";
import { Pair, T, tr } from "./Lang";
import { readDone, readLast } from "./progress";

const pageLink = {
  "Data & AI": "#data",
  "Learning path": "#software",
  Tools: "#tools",
};
const countDone = (s, done) => {
  const id = s.module ? s.module.id : s.id;
  const list = s.module ? done : s.id ? readDone() : [];
  return list.filter((x) => x.startsWith(id + "-")).length;
};
function Count({ s, done }) {
  if (!s.count) return null;
  const n = countDone(s, done);
  return (
    <small>
      {n ? `${n} / ${s.count}` : s.count}{" "}
      <T>{n ? "done · শেষ" : "lessons · টি পাঠ"}</T>
    </small>
  );
}
function Tiles({ items, done }) {
  return (
    <div className="tile-grid">
      {items.map((s) => (
        <a className="tile" href={s.hash} key={s.hash}>
          <span className="tile-icon" aria-hidden="true">
            {s.icon}
          </span>
          <span>
            <strong>{s.name}</strong>
            <Count s={s} done={done} />
          </span>
        </a>
      ))}
    </div>
  );
}
function Cards({ items, lang, done }) {
  return (
    <div className="pick-grid">
      {items.map((s) => (
        <a className="pick-card" href={s.hash} key={s.hash}>
          <span className="pick-icon" aria-hidden="true">
            {s.icon}
          </span>
          <span className="pick-text">
            <strong>{s.name}</strong>
            <Pair en={s.en} bn={s.bn} lang={lang} />
            <Count s={s} done={done} />
          </span>
        </a>
      ))}
    </div>
  );
}
export default function Home({ lang, done, onSearch }) {
  const last = readLast();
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
      {groups.map((g) => (
        <section className="pick-group" key={g.id}>
          <h2>
            <T>{g.name}</T>
          </h2>
          <Tiles items={g.items} done={done} />
        </section>
      ))}
      <section className="pick-group">
        <h2>
          <T>Not sure? Follow a job path · বুঝতে পারছেন না? চাকরি ধরে এগোন</T>
        </h2>
        <div className="goal-list">
          {goals.map((g) => (
            <div className="goal" key={g.name}>
              <h3>{g.name.split(" · ")[lang === "বাংলা" ? 1 : 0]}</h3>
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
    </div>
  );
}
/* Data & AI, Software and Tools: the same groups, with a short description. */
export function GroupPage({ page, title, lang, done }) {
  const mine = groups.filter((g) => g.page === page);
  return (
    <div className="pick">
      <h1>
        <T>{title}</T>
      </h1>
      {mine.map((g) => (
        <section className="pick-group" key={g.id}>
          {mine.length > 1 && (
            <h2>
              <T>{g.name}</T>
            </h2>
          )}
          <Cards items={g.items} lang={lang} done={done} />
        </section>
      ))}
    </div>
  );
}
/* Link up to the group, shown on top of every section page. */
export function UpLink({ hash }) {
  const s = allSections.find((x) => x.hash === hash);
  return (
    <a className="back-link" href={pageLink[s.group.page]}>
      <ArrowLeft size={15} /> <T>{s.group.name}</T>
    </a>
  );
}
/* Every section ends with one real project. */
export function ProjectLink({ hash }) {
  const p = projectOf(hash);
  return p ? (
    <a className="project-link" href={p.hash}>
      <span>
        <small>
          <T>Real project · আসল project</T>
        </small>
        <T>{p.title}</T>
      </span>
      <ArrowRight size={18} />
    </a>
  ) : null;
}
/* Jump to the other sections of the same group. */
export function Siblings({ hash }) {
  const s = allSections.find((x) => x.hash === hash);
  return (
    <>
      <ProjectLink hash={hash} />
      <nav className="siblings" aria-label="More sections">
        <h2>
          <T>More in this group · এই দলের আরও বিষয়</T>
        </h2>
        <div>
          {s.group.items
            .filter((x) => x.hash !== hash)
            .map((x) => (
              <a href={x.hash} key={x.hash}>
                <span aria-hidden="true">{x.icon}</span> {x.name}
              </a>
            ))}
        </div>
      </nav>
    </>
  );
}
/* One software section: its lessons in small parts. */
export function TopicPage({ hash, lang, done }) {
  const s = allSections.find((x) => x.hash === hash);
  const { topics, id } = s.module;
  const isDone = (t) => done.includes(`${id}-${t}`);
  const finished = countDone(s, done);
  const next = topics.findIndex((_, t) => !isDone(t));
  return (
    <div className="track-page">
      <UpLink hash={hash} />
      <h1>
        <span aria-hidden="true">{s.icon}</span> {s.name}
      </h1>
      <Pair en={s.en} bn={s.bn} lang={lang} />
      <div className="track-progress">
        <progress max={s.count} value={finished} aria-label="Progress" />
        <span>
          {finished} / {s.count}
        </span>
        {next >= 0 && (
          <a className="primary" href={`#lesson/${id}/${next}`}>
            <T>{finished ? "Continue · এগিয়ে যান" : "Start · শুরু করুন"}</T>
            <ArrowRight size={16} />
          </a>
        )}
      </div>
      {s.parts.map((p, i) => (
        <section className="level-block" key={p.from}>
          <h2>
            <span className="level-number">{i + 1}</span>
            <T>{p.title}</T>
          </h2>
          <ol>
            {topics.slice(p.from, p.to).map((name, k) => {
              const t = p.from + k;
              return (
                <li key={t}>
                  <a href={`#lesson/${id}/${t}`}>
                    <span className={isDone(t) ? "tick on" : "tick"}>
                      {isDone(t) ? (
                        <Check size={14} aria-label="Done" />
                      ) : (
                        t + 1
                      )}
                    </span>
                    {name}
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      <Siblings hash={hash} />
    </div>
  );
}
