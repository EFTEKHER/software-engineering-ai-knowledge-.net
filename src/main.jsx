import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  Code2,
  BrainCircuit,
  Search,
  ChevronRight,
  X,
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
import Home, { GroupPage, ProjectLink, TopicPage } from "./components/Home";
import { dataSections } from "./content/data/sections";
import { allSections, groups, sectionOf, topicHash } from "./content/catalog";
import { saveLast } from "./components/progress";
import "./components/data.css";
import { allLessons } from "./content/lessons";
// These pages have their own design, so the project link is added here.
const ownPages = [
  "#start",
  "#bank",
  "#sql-server",
  "#sql-optimization",
  "#dsa",
];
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
    sync(); // the address may have changed while the page was starting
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
const groupTitles = {
  "Data & AI": "Data & AI · ডেটা ও AI",
  "Learning path": "Software · সফটওয়্যার",
  Tools: "Tools · টুলস",
};
const isDataHash = (hash) =>
  dataSections.some((s) => hash === s.hash || hash.startsWith(s.hash + "/"));
// Every page has its own address, so Back and refresh always work.
function pageFromHash(hash) {
  if (hash === "" || hash === "#") return "Home";
  if (isDataHash(hash)) return "Data lesson";
  if (allSections.some((s) => s.module && s.hash === hash)) return "Topic";
  if (hash.startsWith("#bank")) return "Banking .NET";
  if (hash.startsWith("#dsa")) return "DSA Patterns";
  if (hash === sqlmHash || hash.startsWith(sqlmHash + "/")) return sqlmPage;
  return Object.keys(pageHash).find((p) => pageHash[p] === hash) || null;
}
function App() {
  // A lesson opened from a shared link has its own section behind it.
  const startHash = () => {
    const direct = readRoute();
    return direct ? topicHash(direct.m.id) : window.location.hash;
  };
  const [page, setPage] = useState(() => pageFromHash(startHash()) || "Home"),
    [hash, setHash] = useState(startHash),
    [dataTitles, setDataTitles] = useState([]),
    [lang, setLang] = useState(() => {
      try {
        return localStorage.getItem("mastery-language") || "বাংলা + EN";
      } catch {
        return "বাংলা + EN";
      }
    }),
    [query, setQuery] = useState(""),
    [search, setSearch] = useState(false),
    homeHash = useRef(""),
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
      // Lessons open on top of a page, so that page stays as it is.
      if (!next) return;
      setHash(window.location.hash);
      setPage(next);
    };
    window.addEventListener("hashchange", syncWorkspaceRoute);
    if (!readRoute()) syncWorkspaceRoute();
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
  const here = sectionOf(page, hash);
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
            {groups.map((g) => (
              <NavGroup key={g.id} group={g} here={here} go={go} lang={lang} />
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
                    {here?.name ||
                      (page === "Learning path" ? "Software" : page)}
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
                  page === p || here?.group.page === p ? "selected" : ""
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
              <Home lang={lang} done={done} onSearch={() => setSearch(true)} />
            ) : page === "Data lesson" ? (
              <DataTrack hash={hash} lang={lang} />
            ) : page === "Topic" ? (
              <TopicPage hash={hash} lang={lang} done={done} />
            ) : groupTitles[page] ? (
              <GroupPage
                page={page}
                title={groupTitles[page]}
                lang={lang}
                done={done}
              />
            ) : page === hrmsPage ? (
              <HrmsOptimization lang={lang} />
            ) : page === sqlmPage ? (
              <SqlServerMastery lang={lang} />
            ) : (
              <>
                <h1 className="visually-hidden">{here?.name || page}</h1>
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
                ) : (
                  <Notebook onOpen={open} />
                )}
              </>
            )}
            {ownPages.includes(here?.hash) && <ProjectLink hash={here.hash} />}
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
                {allSections
                  .filter(
                    (s) =>
                      query &&
                      s.name.toLowerCase().includes(query.toLowerCase()),
                  )
                  .map((s) => (
                    <button
                      key={s.hash}
                      onClick={() => {
                        setSearch(false);
                        go(s.hash);
                      }}
                    >
                      <span aria-hidden="true">{s.icon}</span>
                      <span>
                        {s.name}
                        <small>
                          <T>Section · বিষয়</T>
                        </small>
                      </span>
                      <ArrowUpRight size={15} />
                    </button>
                  ))}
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
/* The side menu shows every group. The group you are in is open. */
function NavGroup({ group, here, go, lang }) {
  // Tools are used from everywhere, so they stay visible.
  const inside = here?.group.id === group.id || group.id === "tools";
  const [open, setOpen] = useState(inside);
  useEffect(() => {
    if (here) setOpen(inside);
  }, [inside, here?.hash]);
  return (
    <div className="nav-group">
      <button
        className="nav-group-title"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {group.name.split(" · ")[lang === "বাংলা" ? 1 : 0]}
        <ChevronRight size={14} />
      </button>
      {open &&
        group.items.map((s) => (
          <button
            key={s.hash}
            className={here?.hash === s.hash ? "active" : ""}
            onClick={() => go(s.hash)}
          >
            <span className="nav-emoji" aria-hidden="true">
              {s.icon}
            </span>
            {s.name}
          </button>
        ))}
    </div>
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
