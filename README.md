# .NET Mastery — bilingual engineering classroom

A client-side React JavaScript learning project for beginners studying in Bangla and English. Built with React 19, Vite, Lucide, self-hosted fonts, and SQLite compiled to WebAssembly.

## Start locally

Requires Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. For a production build:

```sh
npm run build
```

`dist/` is a static site. No server, database service, API key, or cloud credentials are needed for the learning application.

## What is included

- One map for the whole site (`src/content/catalog.js`): every section and its group. Home, the side menu, group pages and search all read it.
- **Data & AI** (`#learn/<section>/<lesson>`): over 1200 short English + Bangla lessons in 55 sections (from Python and .NET to Java, PHP, Node.js, Flutter, cyber security, blockchain, quantum computing, browser tests and DevOps; also Angular, Generative AI, agents and RAG, LangChain and LangGraph, .NET middleware, Power BI, Nginx and IIS, Banking Systems and Frontend, where pages and React apps run inside the lesson), each ordered From scratch → Intermediate → Advanced → Job ready. Results and charts come from really running the code: `npm run lessons:run`. `npm run test:data` checks every lesson.
- 16 modules and all 320 topic entries from the supplied curriculum.
- Expanded reference chapters for every topic: 720 additional code examples and roughly 5,650 added code lines across the curriculum, with topic-specific mechanics, decisions, edge cases, and bilingual explanations.
- Chapter contents navigation, within-chapter text/code search, connected-topic links, copy/download controls, and Markdown chapter export.
- Additional SQL examples run in the browser; C# LINQ companions include complete in-memory fixtures.
- **DSA Patterns** page (`#dsa/<pattern>`): 39 patterns from Noob to Deep Dive (incl. dedicated Backtracking, BFS, DFS, Topological Sort, Disjoint Set Union, Dijkstra, Minimum Spanning Tree, 1D DP and 2D DP lessons), each with a YouTube-style animated step-by-step walkthrough (play/pause, scrub, speed, captions, optional read-aloud), C# code that highlights the running line, Bangla + English explanations, recognition signals, complexity, common mistakes, interview follow-up questions, and the most-asked LeetCode problems with solved-tracking. `npm run test:dsa` runs every walkthrough and checks its answer.
- **SQL Server Mastery** page (`#sql-server/<module>/<episode>`): a zero-to-pro SQL Server course organised like a YouTube playlist — a "Start Here" module (install SQL Server + SSMS, create BankDB, first query) plus all 25 chapters of _SQL for Software Developers & Backend Engineers_, grouped into 5 tracks (Beginner → Intermediate → Advanced → Optimization → Design & Interviews). 128 short episodes play in a video-style player (story → explanation → code walkthrough that highlights each line with an English + Bangla caption → traps/tips → recap) with play/pause, seek, speed, captions, optional read-aloud and autoplay to the next episode. Each module ends with a quiz; progress and quiz scores are saved in the browser. SQL Server (T-SQL) only; `npm run test:sql-server` rejects syntax or mentions of other database engines and checks every episode, walkthrough and quiz.
- An absolute-beginner C# guide explaining syntax, variables, types, conditions, loops, methods, objects, and async/cancellation.
- Backend Engineering adds 60 complete C# examples across its 20 topics: console starters, ASP.NET Core/EF Core programs, and exercises with expected results. Each includes setup commands and beginner English/Bangla reading steps. These additions are isolated to module 7.
- Topic-specific English and Bangla intuitions, module foundations, analogies, prerequisites, glossary, code-line explanations, limitations, exercises, model answers, and official references.
- Beginner/intermediate/advanced reading depth. Advanced technical notes include English reference material alongside Bangla learning guidance.
- Step-controlled diagrams with play/pause, previous/next, speed, and direct node selection.
- Editable array inputs and real JavaScript traces for several C# algorithm examples; conceptual lifecycle graphs for architecture topics.
- Capacity/failure teaching models, security-boundary demonstrations, and Kubernetes replica visualization.
- Twenty executable SQL examples in a real SQLite browser database, a sample employee schema, editable queries, and database reset. SQL runs in a disposable Web Worker with a five-second timeout and a 200-row display cap.
- C# and infrastructure code reference walkthroughs, copy, download, and reset.
- Safe fixed-command output demonstrations for Git/Linux/Docker/Kubernetes. They never execute shell commands or change a real system.
- Topic notes, bookmarks, completion tracking, notebook JSON import/export, Bangla/English search, deep links, and responsive mobile navigation.
- Downloadable source ZIP generated at build time.

- **Interview roadmap gap modules** (modules 19–21, 39 lessons) that fill topics the rest of the site did not cover, each explained the easy way with an everyday analogy, Bangla + English text, line-by-line annotated C#, and SQL Server (T-SQL) or Linux command examples where they matter:
  - **Computer Networks for .NET** — OSI, TCP/IP, IP addressing, subnetting & CIDR, MAC & ARP, DNS, DHCP, TCP vs UDP, 3-way handshake, ports & sockets, NAT, routing, switches vs routers, firewalls, proxies & VPN, latency, bandwidth & throughput.
  - **APIs & Microservices Deep Dive** — request/response & headers, query & path parameters, API keys, service boundaries (DDD), sync vs async, REST vs gRPC, service discovery, database per service, CQRS, event sourcing, distributed transactions (2PC vs saga), service mesh, distributed tracing.
  - **Linux for .NET Developers** — file system hierarchy, head/tail/less, users & groups, pipes & redirection, package managers, environment variables, cron jobs, ping/ss/netstat, systemd services.
    Content lives in `src/content/gapNetworks.js`, `gapMicroservices.js` and `gapLinux.js` and is rendered through the study pipeline (`src/content/study.js`).

## Educational boundaries

The project is a growing guided engineering reference, not an exhaustive textbook or production-ready implementation of each of the 320 systems. Related curriculum entries intentionally share foundational examples. Framework/provider examples are labeled reference fragments; the lesson identifies surrounding dependencies and omitted production concerns. Advanced notes and some UI/reference text remain in English.

C# is not compiled or executed in the browser. Use a supported .NET SDK and a correctly configured project to run C# examples. The algorithm traces execute an equivalent JavaScript teaching model. Cloud examples do not contact AWS, and the deployment does not provide authenticated accounts or server-synced learning data.

Progress and notes belong to this browser/origin. Export the notebook before switching device or host. Import merges notes/bookmarks and retains current course progress. Source downloads contain no student notes or credentials.

## Project layout

```text
src/
  main.jsx                  App navigation, curriculum cards, search, progress
  curriculum.json           Ordered 16 × 20 curriculum
  content/
    lessons.js              Lesson resolver and integrity contract
    concepts.js             Topic theory, annotated examples, flow nodes, limits
    cli.js                  80 command reference lessons
    sql.js                  20 SQL lessons and sample schema
    context.js              Bilingual prerequisites, module primers, glossaries
    bangla.js               Beginner notes about errors and edge cases
    incidents.json          20 production case-study summaries
    reference/              Expanded canonical chapters, examples, and lazy loader
  components/
    LessonReader.jsx        Guided bilingual topic reader
    Diagram.jsx             Algorithm and system visualizations
    CodeLab.jsx             Syntax view, annotation pane, editable SQL/commands
    sql.worker.js           Isolated SQLite runner
    Notebook.jsx            Notes, bookmarks, import/export
    PracticeLab.jsx         Standalone interactive lab
    BeginnerGuide.jsx       C# from absolute zero
    learning.css            Reader, lab, and notebook layout
  style.css                 Workspace design system
scripts/
  check-content.mjs         Completeness and bilingual-content checks
 tests/
  learning.spec.js          End-to-end learning-flow tests
```

## Check the project

```sh
npm run test:content
npm run test:sql
# Optional: compile self-contained C# examples with your installed .NET SDK
npm run test:csharp
npx playwright install chromium  # only when no browser is available
npm test
npm run build
```

Tests use `/usr/bin/chromium` when present, otherwise Playwright's Chromium. The suite checks every lesson route, all SQL examples, diagram behavior, bilingual line explanations, notes/progress persistence, search, quizzes, mobile layout, and capacity/failure controls. To test a separately served deployment, set `TEST_BASE_URL`.

`npm run test:csharp` compiles deduplicated self-contained console examples and checks selected algorithm outputs. It requires a .NET 8+ SDK (`DOTNET_BIN` can select its executable). Framework/provider integration fragments are not included in this compile-only category.

`npm run format` formats the source with Prettier.

## Vercel

The tracked `vercel.json` selects Vite, `npm run build`, and `dist/`. Import this folder into Vercel or deploy using the Vercel CLI from an authorized linked project. There are no environment variables for this static app. Existing team deployment protection settings are preserved.

## Extend the course

For quick guides, add or improve a record in `content/concepts.js`, retaining the `~~ English / বাংলা` code annotation format. Expanded chapters live in `content/reference/` by subject. Each chapter supplies bilingual mechanism/decision text and at least two additional code examples with explicit languages and execution/integration labels. Run `node scripts/reference-manifest.mjs` after adding a canonical chapter. Update a module's context, references, or practice as needed. Run the content integrity check and relevant browser tests after edits. New true execution runtimes should be implemented as an explicit separate feature rather than presented as if a teaching simulation were a compiler.

Font packages include their upstream open-font license files; dependencies retain their respective licenses.

## ASP.NET Core backend track

The Backend Engineering module (module 08) includes 18 hands-on ASP.NET Core lessons
(lessons 21–38): Web API setup, EF Core, controllers, DI, DTOs, a generic response model,
password hashing, CRUD, JWT, role-based and policy authorization, MVC with Razor,
JWT-in-cookie and built-in cookie authentication, CSRF, global error handling and
refresh tokens. Content lives in `src/content/aspnetConcepts.js` and
`src/content/reference/aspnet*.js`.

Pushing to `main` deploys to https://dotnet-mastery.vercel.app automatically.

## SQL Server (T-SQL) track

The SQL & Databases module (module 03) adds 27 SQL Server lessons (lessons 21–47) that
follow a basics-to-advanced course outline: SQL languages (DDL/DML/DQL/DCL/TCL),
databases, data types, variables, CAST/CONVERT/TRY_CAST, constraints, keys, CRUD,
table variables, temp tables, CTEs, NULL handling, aggregates, UNION, joins, string
and date functions, ranking (Nth highest salary), clustered/non-clustered indexes,
scalar and table-valued functions, transactions with TRY...CATCH, ACID, stored
procedures, triggers with audit tables, Profiler/execution plans and FOR XML PATH + STUFF.

Each lesson has English and Bangla theory, line-by-line annotated T-SQL, an easy story,
full theory, steps, common mistakes, interview practice, a SQL Server script with its
expected result, and a practice query that runs in the in-browser SQLite database.
Content lives in `src/content/sqlServerConcepts.js` and `src/content/reference/sqlServer.js`.

### C# Complete Study and backend production essentials

The dedicated C# module (`#lesson/17/0`) contains the 29 topics from
`CSharp_Clean_Complete_Study_Edition_Under_25MB.pdf`, plus 10 C# language topics
for backend engineering. The PDF describes its code as corrected teaching
reconstructions, not verified transcriptions of original screenshots. Original
lecture page ranges are preserved as orientation aids. Website explanations are
new English and Bangla teaching text; overload and class examples are adapted
into valid standalone Program.cs layouts.

The separate Backend Production Essentials module (`#lesson/18/0`) covers
cancellation, optimistic concurrency, idempotency, transactional outbox/inbox,
health checks, configuration, integration tests and keyset pagination. Reference
fragments and architectural checklists are labeled separately from complete
console and ASP.NET Core examples. File/input examples run locally and need the
specified fixtures or interactive input.

### .NET Full Course, Web API and MVC

`#learn/dotnetfull` follows a full ASP.NET Core syllabus in order (40 lessons). Its first lesson maps every syllabus part to a lesson. The real project is in `samples/coaching-center`, and lessons 33 to 37 show its files.

Lessons are written as plain text and turned into JavaScript by `scripts/add-lessons.py`. Lessons added later to an old section live in `<section>More.js` and have a permanent number `n`, so old links, saved progress and results stay right. Every C# lesson runs on the .NET 10 SDK (`scripts/dotnet_lab.py`); lesson 18 also needs SQL Server in Docker and lesson 29 builds a real Angular app.

The first 49 Web API and MVC lessons also have a second example, "More", in `src/content/data/extra/` (made by `scripts/add-extra.py`). Its result is saved as `<lesson>-more`.

`#learn/claude` (37 lessons) and `#learn/cloudcert` (30 lessons) prepare for the Claude exams and for six AWS, Azure and Google Cloud exams. No account or key is needed to run them. `scripts/claude_lab.py` plays the Claude API on your computer, so the real SDK and the real Claude Code get replies that we wrote. `scripts/cloud_lab.py` uses moto for AWS and Azurite for Azure Storage, and checks every `az`, `gcloud` and `aws` command with the real tools. Needs: `pip install anthropic[aws,bedrock,vertex] claude-agent-sdk moto[server] boto3 azure-storage-blob`, `npm i -g @anthropic-ai/claude-code azurite`, and the Bicep, Azure, AWS and Google command line tools.

`#learn/scaffold` (16 lessons) runs on a real SQL Server and a real Oracle Database Free. `scripts/scaffold_lab.py` shows how to start both containers.
