import topicsBn from "../content/easy/hrmsTopicsBn";
import { Pair, T } from "./Lang";
import { challengeBn, chapterBn } from "../content/easy/hrmsBn";
import React, { useEffect, useRef, useState } from "react";
import { Database, Play } from "lucide-react";
import { challenges, hrmsSchema } from "../content/hrmsOptimization";
import curriculum from "../content/hrmsSqlCurriculum.json";
import "./hrmsOptimization.css";

export default function HrmsOptimization({ lang }) {
  const [selected, setSelected] = useState(challenges[0].id);
  const challenge = challenges.find(({ id }) => id === selected);

  function openCurriculum(event) {
    event.preventDefault();
    const heading = document.getElementById("hrms-curriculum");
    heading.focus({ preventScroll: true });
    heading.scrollIntoView();
  }

  return (
    <section className="hrms-module" aria-labelledby="hrms-title">
      <header className="hrms-hero">
        <Database size={25} aria-hidden="true" />
        <h1 id="hrms-title">SQL Query Optimization</h1>
        <Pair
          en="Make slow HR queries fast. Pick a challenge, write SQL, and look at the plan."
          bn="ধীর HR query দ্রুত করুন। একটি challenge বাছুন, SQL লিখুন, plan দেখুন।"
          lang={lang}
        />
        <a href="#hrms-curriculum" onClick={openCurriculum}>
          Browse the full SQL curriculum
        </a>
      </header>
      <div className="hrms-layout">
        <nav className="hrms-panel hrms-nav" aria-label="HRMS challenges">
          <h2 id="hrms-challenge-label">Practice challenges</h2>
          <select
            className="hrms-challenge-select"
            aria-labelledby="hrms-challenge-label"
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
          >
            {challenges.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
          {challenges.map(({ id, title, topic }) => (
            <button
              key={id}
              type="button"
              className="hrms-challenge-button"
              aria-current={id === selected ? "true" : undefined}
              onClick={() => setSelected(id)}
            >
              <strong>{title}</strong>
              <span>{lang === "English" ? topic : challengeBn[id].title}</span>
            </button>
          ))}
        </nav>
        <Challenge key={challenge.id} challenge={challenge} lang={lang} />
      </div>
      <SqlCurriculum lang={lang} />
    </section>
  );
}

function SqlCurriculum({ lang }) {
  return (
    <section
      className="hrms-panel hrms-reference"
      aria-labelledby="hrms-curriculum"
    >
      <h2 id="hrms-curriculum" tabIndex={-1}>
        Full SQL curriculum
      </h2>
      <Pair
        en="25 short chapters. The editor above uses SQLite; some topics here are only for SQL Server."
        bn="২৫টি ছোট অধ্যায়। উপরের editor SQLite চালায়; এখানকার কিছু বিষয় শুধু SQL Server-এর।"
        lang={lang}
      />
      <div className="hrms-curriculum">
        {curriculum.map(({ title, chapters }) => (
          <section key={title}>
            <h3>{title}</h3>
            {chapters.map(({ number, title, topics }) => (
              <details key={number}>
                <summary>
                  {number}. {title}
                </summary>
                {lang !== "English" && <p lang="bn">{chapterBn[number]}</p>}
                <dl>
                  {topics.map(({ number, title, detail }) => (
                    <React.Fragment key={number}>
                      <dt>
                        {number} {title}
                      </dt>
                      <dd>
                        <Pair en={detail} bn={topicsBn[number]} lang={lang} />
                      </dd>
                    </React.Fragment>
                  ))}
                </dl>
              </details>
            ))}
          </section>
        ))}
      </div>
    </section>
  );
}

function Challenge({ challenge, lang }) {
  const bn = challengeBn[challenge.id];
  const [query, setQuery] = useState(challenge.starter);
  const [indexed, setIndexed] = useState(false);
  const [response, setResponse] = useState(null);
  const [busy, setBusy] = useState(false);
  const worker = useRef(null);
  const timer = useRef(null);

  useEffect(
    () => () => {
      worker.current?.terminate();
      clearTimeout(timer.current);
    },
    [],
  );

  function run(plan) {
    setBusy(true);
    setResponse(null);
    const session = new Worker(
      new URL("./hrmsOptimization.worker.js", import.meta.url),
      {
        type: "module",
      },
    );
    worker.current = session;
    function finish(data) {
      clearTimeout(timer.current);
      session.terminate();
      worker.current = null;
      setResponse({ ...data, plan });
      setBusy(false);
    }
    session.onmessage = ({ data }) => finish(data);
    session.onerror = () =>
      finish({ error: "The SQL engine could not start. Try again." });
    timer.current = setTimeout(
      () =>
        finish({
          error: "The query took too long. Narrow the input and try again.",
        }),
      10000,
    );
    session.postMessage({ query, plan, index: indexed ? challenge.index : "" });
  }

  return (
    <article className="hrms-panel hrms-exercise">
      <header>
        <h2>{challenge.title}</h2>
        <Pair en={challenge.prompt} bn={bn.prompt} lang={lang} />
      </header>
      <details>
        <summary>Sample database schema and data</summary>
        <pre>{hrmsSchema.trim()}</pre>
      </details>
      <label htmlFor="hrms-query">Your query (SQLite)</label>
      <textarea
        id="hrms-query"
        spellCheck="false"
        autoCapitalize="off"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="hrms-actions">
        <button
          type="button"
          className="hrms-run"
          onClick={() => run(false)}
          disabled={busy || !query.trim()}
        >
          <Play size={14} aria-hidden="true" /> Run query
        </button>
        <button
          type="button"
          onClick={() => run(true)}
          disabled={busy || !query.trim()}
        >
          Explain plan
        </button>
        <button type="button" onClick={() => setQuery(challenge.starter)}>
          Reset query
        </button>
        {challenge.index && (
          <label>
            <input
              type="checkbox"
              checked={indexed}
              onChange={(event) => setIndexed(event.target.checked)}
            />
            Apply suggested indexes
          </label>
        )}
      </div>
      <div aria-live="polite" aria-busy={busy} className="hrms-results">
        {busy && <p>Running SQL…</p>}
        {response && <QueryResults response={response} />}
      </div>
      <details>
        <summary>Step-by-step solution</summary>
        <ol>
          {challenge.steps.map((step, i) => (
            <li key={step}>
              <Pair en={step} bn={bn.steps[i]} lang={lang} />
            </li>
          ))}
        </ol>
        <h3>Solution query</h3>
        <pre>{challenge.solution}</pre>
        <button type="button" onClick={() => setQuery(challenge.solution)}>
          Load solution
        </button>
        {challenge.index && (
          <>
            <h3>Suggested indexes</h3>
            <pre>{challenge.index}</pre>
            <p>
              <T>
                Look at the plan before and after the index. · Index দেওয়ার আগে
                ও পরে plan দেখুন।
              </T>
            </p>
          </>
        )}
      </details>
    </article>
  );
}

function QueryResults({ response }) {
  if (response.error) return <p role="alert">{response.error}</p>;
  if (!response.results.length) return <p>No rows returned.</p>;

  return response.results.map(({ columns, values, total }, resultIndex) => (
    <div
      className="hrms-result-scroll"
      key={resultIndex}
      tabIndex={0}
      aria-label="SQL output"
    >
      <table>
        <caption>
          {response.plan ? "SQLite query plan" : "Query results"} · {total}{" "}
          {total === 1 ? "row" : "rows"}
          {total > values.length && ` (showing ${values.length})`}
        </caption>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {values.map((row, index) => (
            <tr key={index}>
              {row.map((value, cell) => (
                <td key={cell}>{value === null ? "NULL" : String(value)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ));
}
