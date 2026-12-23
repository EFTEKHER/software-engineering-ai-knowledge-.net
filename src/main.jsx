import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  GitBranch,
  Terminal,
  Database,
  Network,
  Boxes,
  Shield,
  Cloud,
  Workflow,
  BrainCircuit,
  Search,
  ChevronRight,
  X,
  LayoutDashboard,
  Map,
  Sparkles,
  Target,
  Layers,
  Server,
} from "lucide-react";
import ThemeToggle, { ThemeProvider } from "./components/ThemeToggle";
import modules from "./curriculum.json";
import { LangContext, T, tr } from "./components/Lang";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/noto-sans-bengali/bengali-400.css";
import "@fontsource/noto-sans-bengali/bengali-500.css";
import "./style.css";
import Home, { Cards } from "./components/Home";
import {
  dataSections,
  softwareSections,
  toolSections,
} from "./content/data/sections";
import { readDone, saveLast } from "./components/progress";
import "./components/data.css";
import { allLessons } from "./content/lessons";
const DataTrack = lazy(() => import("./components/DataTrack"));
const LessonReader = lazy(() => import("./components/LessonReader"));
const Notebook = lazy(() => import("./components/Notebook"));
const PracticeLab = lazy(() => import("./components/PracticeLab"));
const HrmsOptimization = lazy(() => import("./components/HrmsOptimization"));
const SqlServerMastery = lazy(() => import("./components/SqlServerMastery"));
const BankingGuide = lazy(() => import("./components/BankingGuide"));
const BeginnerGuide = lazy(() => import("./components/BeginnerGuide"));
const Sandbox = lazy(() => import("./components/Sandbox"));
const DsaPatterns = lazy(() => import("./components/dsa/DsaPatterns"));
const icons = [
  GitBranch,
  Terminal,
  Database,
  Network,
  Boxes,
  Code2,
  Shield,
  Layers,
  Network,
  Map,
  Target,
  Boxes,
  Workflow,
  Cloud,
  Workflow,
  BrainCircuit,
  Sparkles,
  Code2,
  Server,
  Network,
  Boxes,
  Terminal,
];
const stages = [
  "Foundations",
  "Software Engineering",
  "Systems, Cloud & DevOps",
  "AI Engineering",
];
const levels = ["All levels", "Beginner", "Intermediate", "Advanced"];
function readRoute() {
  const match = window.location.hash.match(/^#lesson\/(\d+)\/(\d+)$/);
  if (!match) return null;
  const m = modules[+match[1]],
    t = +match[2];
  return m && t >= 0 && t < m.topics.length ? { m, t } : null;
}
function useLessonRoute(homeHash) {
  const [value, setValue] = useState(readRoute);
  useEffect(() => {
    const sync = () => setValue(readRoute());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const update = (v) => {
    setValue(v);
    const hash = v ? "#lesson/" + v.m.id + "/" + v.t : homeHash.current;
    // Closing a lesson only clears lesson hashes, so Escape on other pages keeps their route.
    if (
      v
        ? window.location.hash !== hash
        : window.location.hash.startsWith("#lesson/")
    )
      window.location.hash = hash;
  };
  return [value, update];
}
const hrmsPage = "SQL Optimization";
const hrmsHash = "#sql-optimization";
const sqlmPage = "SQL Server Mastery";
const sqlmHash = "#sql-server";
const pageHash = {
  Home: "",
  "Data & AI": "#data",
  "Learning path": "#software",
  Tools: "#tools",
  "Beginner guide": "#start",
  "Banking .NET": "#bank",
  "DSA Patterns": "#dsa",
  [hrmsPage]: hrmsHash,
  [sqlmPage]: sqlmHash,
  Playground: "#lab",
  Sandbox: "#sandbox",
  "My notebook": "#notes",
};
const isDataHash = (hash) =>
  dataSections.some((s) => hash === s.hash || hash.startsWith(s.hash + "/"));
// Every page has its own address, so Back and refresh always work.
function pageFromHash(hash) {
  if (hash === "" || hash === "#") return "Home";
  if (isDataHash(hash)) return "Data lesson";
  if (hash.startsWith("#bank")) return "Banking .NET";
  if (hash.startsWith("#dsa")) return "DSA Patterns";
  if (hash === sqlmHash || hash.startsWith(sqlmHash + "/")) return sqlmPage;
  return Object.keys(pageHash).find((p) => pageHash[p] === hash) || null;
}
function App() {
  const [page, setPage] = useState(
      () => pageFromHash(window.location.hash) || "Learning path",
    ),
    [hash, setHash] = useState(() => window.location.hash),
    [dataTitles, setDataTitles] = useState([]),
    [stage, setStage] = useState(-1),
    [level, setLevel] = useState("All levels"),
    [lang, setLang] = useState(() => {
      try {
        return localStorage.getItem("mastery-language") || "বাংলা + EN";
      } catch {
        return "বাংলা + EN";
      }
    }),
    [query, setQuery] = useState(""),
    [search, setSearch] = useState(false),
    homeHash = useRef("#software"),
    [lesson, setLesson] = useLessonRoute(homeHash),
    [done, setDone] = useState(() => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("mastery-progress") || "[]",
        );
        return Array.isArray(saved)
          ? [
              ...new Set(
                saved.filter(
                  (x) => typeof x === "string" && /^\d+-\d+$/.test(x),
                ),
              ),
            ]
          : [];
      } catch {
        return [];
      }
    }),
    [view, setView] = useState("grid"),
    [sandboxKey, setSandboxKey] = useState(0);
  useEffect(() => {
    const go = () => {
      setLesson(null);
      window.location.hash = pageHash.Sandbox;
      setPage("Sandbox");
      setSandboxKey((k) => k + 1);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("open-sandbox", go);
    return () => window.removeEventListener("open-sandbox", go);
  }, []);
  useEffect(() => {
    const syncWorkspaceRoute = () => {
      const next = pageFromHash(window.location.hash);
      setHash(window.location.hash);
      if (!next) return;
      setPage(next);
      setStage(-1);
    };
    window.addEventListener("hashchange", syncWorkspaceRoute);
    return () => window.removeEventListener("hashchange", syncWorkspaceRoute);
  }, []);
  // Closing a lesson returns to the page behind it.
  homeHash.current = pageHash[page] ?? hash;
  useEffect(() => {
    if (lesson)
      saveLast(
        `#lesson/${lesson.m.id}/${lesson.t}`,
        lesson.m.topics[lesson.t],
        lesson.m.title,
      );
  }, [lesson]);
  useEffect(() => {
    if (!search || dataTitles.length) return;
    import("./content/data")
      .then((x) => x.loadTitles())
      .then(setDataTitles)
      .catch(() => {});
  }, [search]);
  useEffect(() => {
    try {
      localStorage.setItem("mastery-progress", JSON.stringify(done));
    } catch {}
  }, [done]);
  useEffect(() => {
    let f = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearch((v) => !v);
      }
      if (e.key === "Escape") {
        setSearch(false);
        setLesson(null);
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("mastery-language", lang);
    } catch {}
  }, [lang]);
  const go = (target) => {
    if (window.location.hash !== target) window.location.hash = target;
    window.scrollTo({ top: 0 });
    setQuery("");
  };
  const searchCount =
    allLessons.length + dataSections.reduce((n, s) => n + s.count, 0);
  const open = (m, t = 0) => setLesson({ m, t });
  const mark = () => {
    let k = `${lesson.m.id}-${lesson.t}`;
    setDone((d) => (d.includes(k) ? d.filter((x) => x !== k) : [...d, k]));
  };
  let shown = modules.filter(
    (m) =>
      (stage < 0 || m.stage === stage) &&
      (!query ||
        `${m.title} ${m.topics.join(" ")}`
          .toLowerCase()
          .includes(query.toLowerCase())),
  );
  let pct = Math.round((done.length / allLessons.length) * 100);
  const nextLesson =
    allLessons.find((l) => !done.includes(`${l.module.id}-${l.index}`)) ||
    allLessons[0];
  return (
    <LangContext.Provider value={lang}>
      <div className="app">
        <aside inert={!!lesson || search}>
          <a className="brand" href="#">
            <span className="brandmark">⌘</span>
            <span>
              .NET<span className="light">mastery</span>
            </span>
          </a>
          <nav aria-label="Main">
            <button
              className={page === "Home" ? "active" : ""}
              onClick={() => go("")}
            >
              <span className="nav-emoji">🏠</span>Home
            </button>
            {[
              ["DATA & AI", dataSections],
              ["SOFTWARE", softwareSections],
              ["TOOLS", toolSections],
            ].map(([label, items]) => (
              <React.Fragment key={label}>
                <div className="nav-label">{label}</div>
                {items.map((s) => (
                  <button
                    key={s.hash}
                    className={
                      (
                        s.page
                          ? page === s.page
                          : hash === s.hash || hash.startsWith(s.hash + "/")
                      )
                        ? "active"
                        : ""
                    }
                    onClick={() => go(s.hash)}
                  >
                    <span className="nav-emoji" aria-hidden="true">
                      {s.icon}
                    </span>
                    {s.name}
                  </button>
                ))}
              </React.Fragment>
            ))}
          </nav>
        </aside>
        <div
          className={
            page === hrmsPage
              ? "shell hrms-shell"
              : page === sqlmPage
                ? "shell sqlm-shell"
                : "shell"
          }
          inert={!!lesson || search}
        >
          <header>
            <div className="breadcrumb">
              <a href="#">Home</a>
              {page !== "Home" && (
                <>
                  <ChevronRight size={13} />
                  <strong>
                    {dataSections.find((s) => hash.startsWith(s.hash))?.name ||
                      [...softwareSections, ...toolSections].find(
                        (s) => s.page === page,
                      )?.name ||
                      page}
                  </strong>
                </>
              )}
            </div>
            <div className="header-actions">
              <ThemeToggle />
              <button
                className="search-trigger"
                onClick={() => setSearch(true)}
              >
                <Search size={15} />
                <span>Search anything...</span>
                <kbd>⌘ K</kbd>
              </button>
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
              >
                {["বাংলা + EN", "English", "বাংলা"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>
          </header>
          <nav className="mobile-navigation" aria-label="Mobile workspace">
            {[
              ["Home", "🏠", "Home", "হোম"],
              ["Data & AI", "📊", "Data & AI", "ডেটা ও AI"],
              ["Learning path", "💻", "Software", "সফটওয়্যার"],
              ["Tools", "🧰", "Tools", "টুলস"],
            ].map(([p, icon, en, bn]) => (
              <button
                key={p}
                className={
                  page === p ||
                  (p === "Data & AI" && page === "Data lesson") ||
                  (p === "Tools" &&
                    toolSections.some((s) => s.page === page)) ||
                  (p === "Learning path" &&
                    softwareSections.some((s) => s.page === page))
                    ? "selected"
                    : ""
                }
                onClick={() => go(pageHash[p])}
              >
                <span aria-hidden="true">{icon}</span>
                {lang === "বাংলা" ? bn : en}
              </button>
            ))}
          </nav>
          <main>
            {page === "Home" ? (
              <Home lang={lang} onSearch={() => setSearch(true)} />
            ) : page === "Data lesson" ? (
              <DataTrack hash={hash} lang={lang} />
            ) : page === "Data & AI" || page === "Tools" ? (
              <div className="pick">
                <h1>
                  <T>
                    {page === "Tools" ? "Tools · টুলস" : "Data & AI · ডেটা ও AI"}
                  </T>
                </h1>
                <section className="pick-group">
                  <Cards
                    items={page === "Tools" ? toolSections : dataSections}
                    lang={lang}
                    done={readDone()}
                  />
                </section>
              </div>
            ) : page === hrmsPage ? (
              <HrmsOptimization lang={lang} />
            ) : page === sqlmPage ? (
              <SqlServerMastery lang={lang} />
            ) : (
              <>
                {page === "Learning path" ? (
                  <>
                    <div className="pick">
                      <h1>
                        <T>Software engineering · সফটওয়্যার ইঞ্জিনিয়ারিং</T>
                      </h1>
                      <section className="pick-group">
                        <Cards
                          items={softwareSections.filter(
                            (s) => s.hash !== "#software",
                          )}
                          lang={lang}
                          done={[]}
                        />
                      </section>
                    </div>
                    <section className="continue" aria-label="Next lesson">
                      <div className="continue-icon">
                        <BookOpen size={27} />
                      </div>
                      <div>
                        <h3>{nextLesson.topic}</h3>
                        <p>{nextLesson.module.title}</p>
                      </div>
                      <div className="continue-right">
                        <button
                          className="primary"
                          onClick={() =>
                            open(nextLesson.module, nextLesson.index)
                          }
                        >
                          <T>
                            {done.length
                              ? "Continue learning · এগিয়ে যান"
                              : "Start learning · শুরু করুন"}
                          </T>
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </section>
                  </>
                ) : (
                  <h1 className="visually-hidden">{page}</h1>
                )}
                {page === "DSA Patterns" ? (
                  <DsaPatterns lang={lang} />
                ) : page === "Banking .NET" ? (
                  <BankingGuide lang={lang} />
                ) : page === "Beginner guide" ? (
                  <BeginnerGuide lang={lang} />
                ) : page === "Playground" ? (
                  <PracticeLab lang={lang} />
                ) : page === "Sandbox" ? (
                  <Sandbox key={sandboxKey} lang={lang} />
                ) : page === "My notebook" ? (
                  <Notebook onOpen={open} />
                ) : (
                  <>
                    <section
                      className="study-spotlight"
                      aria-label="C# study module"
                    >
                      <div className="study-monogram" aria-hidden="true">
                        C#
                      </div>
                      <div className="study-copy">
                        <h2>C# Complete Study</h2>
                        <p>
                          <T>
                            39 focused lessons, from the first line to LINQ and
                            files. · প্রথম লাইন থেকে LINQ ও file পর্যন্ত ৩৯টি পাঠ।
                          </T>
                        </p>
                        <div className="study-tags">
                          <span>01–10 Foundations</span>
                          <span>11–18 Methods &amp; objects</span>
                          <span>19–29 LINQ &amp; I/O</span>
                          <span>30–39 Backend C#</span>
                        </div>
                      </div>
                      <button
                        className="primary"
                        onClick={() => open(modules[17], 0)}
                      >
                        Start C# <ArrowRight size={16} />
                      </button>
                    </section>
                    <section className="path-heading">
                      <div>
                        <h2>
                          <T>All 22 modules · সব ২২টি module</T>
                        </h2>
                      </div>
                      <div className="overall">
                        <span>
                          <T>Progress · অগ্রগতি</T> <b>{pct}%</b>
                        </span>
                        <div className="track">
                          <i style={{ width: `${pct}%` }} />
                        </div>
                        <small>
                          {done.length} / {allLessons.length}
                        </small>
                      </div>
                    </section>
                    <div className="filters">
                      <div className="stage-tabs">
                        <button
                          className={stage === -1 ? "selected" : ""}
                          onClick={() => setStage(-1)}
                        >
                          All stages <span>{modules.length}</span>
                        </button>
                        {stages.map((s, i) => (
                          <button
                            key={s}
                            className={stage === i ? "selected" : ""}
                            onClick={() => setStage(i)}
                          >
                            <span className={"stage-dot c" + i} />
                            {
                              [
                                "Foundations",
                                "Engineering",
                                "System Design & Cloud",
                                "Agentic AI",
                              ][i]
                            }
                          </button>
                        ))}
                      </div>
                      <div className="filter-tools">
                        <select
                          aria-label="Skill level"
                          value={level}
                          onChange={(e) => setLevel(e.target.value)}
                        >
                          {levels.map((x) => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                        <button
                          aria-label="Toggle list view"
                          onClick={() =>
                            setView((v) => (v === "grid" ? "list" : "grid"))
                          }
                        >
                          <LayoutDashboard size={17} />
                        </button>
                      </div>
                    </div>
                    {stage < 0 ? (
                      <>
                        {stages.map((s, i) => (
                          <ModuleSection
                            key={s}
                            title={s}
                            index={i}
                            items={shown.filter((m) => m.stage === i)}
                            done={done}
                            open={open}
                            level={level}
                            view={view}
                            lang={lang}
                          />
                        ))}
                      </>
                    ) : (
                      <ModuleSection
                        title={stages[stage]}
                        index={stage}
                        items={shown}
                        done={done}
                        open={open}
                        level={level}
                        view={view}
                        lang={lang}
                      />
                    )}
                  </>
                )}
              </>
            )}
            <footer>
              <span className="brand-footer">⌘ .NETmastery</span>
              <div className="footer-credit">
                <span>Created by</span>
                <strong>Eftekher Ali Efte</strong>
                <span className="footer-credit-meta">
                  CSE, RUET · Software Engineer at National Bank PLC · Ex-Notre
                  Damian
                </span>
              </div>
            </footer>
          </main>
        </div>
        {search && (
          <div className="modal-shade" onClick={() => setSearch(false)}>
            <div
              className="command-modal"
              role="dialog"
              aria-label="Search curriculum"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="command-input">
                <Search size={21} />
                <input
                  autoFocus
                  placeholder={`Search ${searchCount} concepts, commands, and modules...`}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button onClick={() => setSearch(false)}>
                  <X size={19} />
                </button>
              </div>
              <div className="search-results">
                {query &&
                  dataTitles
                    .filter((x) => x.text.includes(query.toLowerCase()))
                    .slice(0, 15)
                    .map((x) => (
                      <button
                        key={x.key}
                        onClick={() => {
                          setSearch(false);
                          go(x.hash);
                        }}
                      >
                        <BrainCircuit size={17} />
                        <span>
                          {tr(x.title, lang)}
                          <small>{x.section}</small>
                        </span>
                        <ArrowUpRight size={15} />
                      </button>
                    ))}
                {allLessons
                  .map((l) => ({
                    m: l.module,
                    t: l.topic,
                    i: l.index,
                    searchText: l.en + " " + l.bn,
                  }))
                  .filter((x) =>
                    `${x.m.title} ${x.t} ${x.searchText}`
                      .toLowerCase()
                      .includes(query.toLowerCase()),
                  )
                  .slice(0, 30)
                  .map((x) => (
                    <button
                      key={`${x.m.id}-${x.i}`}
                      onClick={() => {
                        open(x.m, x.i);
                        setSearch(false);
                        setQuery("");
                      }}
                    >
                      <Code2 size={17} />
                      <span>
                        {x.t}
                        <small>{x.m.title}</small>
                      </span>
                      <ArrowUpRight size={15} />
                    </button>
                  ))}
              </div>
              <div className="search-foot">
                Search the complete curriculum <kbd>ESC to close</kbd>
              </div>
            </div>
          </div>
        )}
        {lesson && (
          <LessonReader
            lesson={lesson}
            close={() => setLesson(null)}
            lang={lang}
            onLanguageChange={setLang}
            initialLevel={level}
            completed={done.includes(`${lesson.m.id}-${lesson.t}`)}
            mark={mark}
            selectTopic={(i) => setLesson({ ...lesson, t: i })}
            next={() =>
              setLesson({
                ...lesson,
                t: (lesson.t + 1) % lesson.m.topics.length,
              })
            }
          />
        )}
      </div>
    </LangContext.Provider>
  );
}
function ModuleSection({ title, index, items, done, open, level, view, lang }) {
  if (!items.length) return null;
  return (
    <section className="module-section">
      <div className="stage-heading">
        <span className={"stage-number c" + index}>0{index + 1}</span>
        <div>
          <h3>{title}</h3>
        </div>
        <span className={"tier tier" + index}>
          {["BEGINNER", "INTERMEDIATE", "ADVANCED", "NEXT GENERATION"][index]}
        </span>
        <span className="stage-line" />
        <span className="module-count">{items.length} modules</span>
      </div>
      <div className={"modules " + view}>
        {items.map((m) => {
          let I = icons[m.id] || Code2,
            n = done.filter((x) => x.startsWith(m.id + "-")).length;
          return (
            <article className={"module-card accent" + m.stage} key={m.id}>
              <div className="card-top">
                <span className={"module-icon c" + m.stage}>
                  <I size={25} />
                </span>
                <span className="module-id">
                  MODULE {String(m.id + 1).padStart(2, "0")}
                </span>
                <ArrowUpRight size={17} className="card-arrow" />
              </div>
              <h3>{m.title}</h3>
              {lang !== "বাংলা" && <p>{m.description}</p>}
              {lang !== "English" && <p lang="bn">{m.descriptionBn}</p>}
              <div className="topic-chips">
                {m.topics.slice(0, 3).map((t) => (
                  <span key={t}>{t.split(" — ")[0]}</span>
                ))}
                <span>+{m.topics.length - 3}</span>
              </div>
              {level !== "All levels" && (
                <div className="card-meta">
                  <span>
                    <Layers size={13} />
                    {level}
                  </span>
                </div>
              )}
              <div className="track">
                <i style={{ width: `${(n / m.topics.length) * 100}%` }} />
              </div>
              <div className="card-bottom">
                <span>
                  {n}/{m.topics.length} <T>done · শেষ</T>
                </span>
                <button onClick={() => open(m)}>
                  <T>{n ? "Continue · এগিয়ে যান" : "Open · খুলুন"}</T>
                  <ArrowRight size={14} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
createRoot(document.getElementById("root")).render(
  <Suspense
    fallback={
      <div className="loading-screen">
        Loading your learning workspace… / শেখার ঘর প্রস্তুত হচ্ছে…
      </div>
    }
  >
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </Suspense>,
);
