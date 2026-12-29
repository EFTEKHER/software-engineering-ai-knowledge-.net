// The real project of every section: [section, lesson number from 0, title].
// Checked by scripts/check-data.mjs.
export const projectMap = {
  "#start": ["projects", 0, "Shop bill maker · দোকানের bill"],
  "#topic/csharp": ["projects", 1, "Expense tracker · খরচের হিসাব"],
  "#topic/git": [
    "projects",
    2,
    "Work in a team with Git · Git দিয়ে team-এ কাজ",
  ],
  "#topic/linux": [
    "projects",
    3,
    "Night helper for a server · Server-এর রাতের কাজ",
  ],
  "#topic/sql": [
    "projects",
    4,
    "Shop database and owner reports · দোকানের database ও report",
  ],
  "#learn/statistics": [
    "projects",
    5,
    "Did the new button sell more? · নতুন button-এ কি বিক্রি বাড়ল?",
  ],
  "#topic/clean-design": [
    "projects",
    6,
    "Delivery price that is easy to change · সহজে বদলানো যায় এমন delivery price",
  ],
  "#topic/web-api": ["projects", 7, "Order API"],
  "#topic/dsa": ["projects", 8, "Bus route finder · বাসের পথ খোঁজা"],
  "#dsa": [
    "projects",
    9,
    "Cache and rate limiter from zero · শূন্য থেকে cache ও rate limiter",
  ],
  "#topic/networks": [
    "projects",
    10,
    "Is it up? A network checker · চালু আছে তো? Network checker",
  ],
  "#learn/genai": [
    "projects",
    11,
    "Read a bank notice with AI · AI দিয়ে bank-এর notice পড়া",
  ],
  "#topic/aspnet": [
    "projects",
    12,
    "Notes app with login · Login-সহ notes app",
  ],
  "#topic/docker": [
    "projects",
    13,
    "Pack and run a full site with Docker · Docker দিয়ে পুরো site চালানো",
  ],
  "#topic/security": [
    "projects",
    14,
    "Break and fix a weak login · দুর্বল login ভাঙুন ও ঠিক করুন",
  ],
  "#sql-server": [
    "projects",
    15,
    "Bank ledger in SQL Server · SQL Server-এ bank-এর খাতা",
  ],
  "#sql-optimization": [
    "projects",
    16,
    "Make a slow report fast · ধীর report দ্রুত করুন",
  ],
  "#topic/problem-solving": [
    "projects",
    17,
    "Find why the page is slow · পাতা কেন ধীর, খুঁজুন",
  ],
  "#topic/system-design": [
    "projects",
    18,
    "Short link service · ছোট link-এর service",
  ],
  "#topic/design-practice": [
    "projects",
    19,
    "Bus seat booking, no double seat · বাসের seat booking, এক seat দুবার নয়",
  ],
  "#topic/kubernetes": [
    "projects",
    20,
    "Full release on Kubernetes · Kubernetes-এ পুরো release",
  ],
  "#topic/aws": [
    "projects",
    21,
    "Receipt pipeline on AWS · AWS-এ receipt pipeline",
  ],
  "#topic/devops": [
    "projects",
    22,
    "From push to live by itself · Push থেকে live, নিজে নিজে",
  ],
  "#learn/hosting": [
    "projects",
    23,
    "Put a site live on your own server · নিজের server-এ site live করা",
  ],
  "#topic/microservices": ["delivery", 0, "What we build · আমরা কী বানাব"],
  "#learn/claude": [
    "claude",
    32,
    "Project 1: a support desk that cannot break the rules · Project 1: নিয়ম ভাঙতে পারে না এমন support desk",
  ],
  "#learn/cloudcert": [
    "cloudcert",
    24,
    "Project: Claude plus cloud, a complaint desk · Project: Claude আর cloud একসাথে, complaint desk",
  ],
  "#learn/classtypes": [
    "classtypes",
    15,
    "Project: a salary system with every class type · Project: সব class type দিয়ে বেতন system",
  ],
  "#learn/scaffold": [
    "scaffold",
    13,
    "Project: one API over an old SQL Server and an old Oracle · Project: পুরোনো SQL Server ও পুরোনো Oracle-এর উপর এক API",
  ],
  "#learn/dotnetfull": [
    "dotnetfull",
    32,
    "Project 1: plan the coaching center app · Project ১: coaching center app-এর পরিকল্পনা",
  ],
  "#learn/mvc": [
    "mvc",
    13,
    "Project: product admin panel · Project: product-এর admin panel",
  ],
  "#learn/webapi": [
    "webapi",
    31,
    "Project: Employee Management API · Project: কর্মী ব্যবস্থাপনার API",
  ],
  "#learn/delivery": [
    "delivery",
    2,
    "Run it on your computer first · আগে নিজের computer-এ চালান",
  ],
  "#learn/rabbitmq": [
    "rabbitmq",
    24,
    "Project: bank SMS alert service · Project: ব্যাংকের SMS alert service",
  ],
  "#learn/signalr": [
    "signalr",
    19,
    "Project: live customer support chat · Project: customer-এর সঙ্গে live chat",
  ],
  "#topic/production": [
    "projects",
    25,
    "Payment API ready for production · Production-এর জন্য তৈরি payment API",
  ],
  "#topic/linux-dotnet": [
    "projects",
    26,
    "Safe deploy script with rollback · Rollback-সহ নিরাপদ deploy script",
  ],
  "#topic/ai-agents": [
    "projects",
    27,
    "Agent that checks invoices · Invoice যাচাই করে এমন agent",
  ],
  "#bank": [
    "projects",
    28,
    "End of day check for a bank · Bank-এর দিনশেষের হিসাব",
  ],
  "#learn/python": ["python", 22, "Mini project: sales report · ছোট project"],
  "#learn/excel": ["excel", 16, "A full dashboard workflow · পুরো dashboard"],
  "#learn/analyst": [
    "analyst",
    17,
    "Full project from start to end · পুরো project",
  ],
  "#learn/ml": ["ml", 33, "Full project: who will leave? · পুরো project"],
  "#learn/dl": [
    "dl",
    25,
    "The question: why does a model suddenly understand? · প্রশ্ন: model হঠাৎ কেন বুঝে ফেলে?",
  ],
  "#learn/cv": ["cv", 23, "Full project: count the coins · পুরো project"],
  "#learn/mlops": [
    "mlops",
    17,
    "The whole path in one project · পুরো পথ এক project-এ",
  ],
  "#learn/powerbi": [
    "powerbi",
    22,
    "Full project: shop dashboard · পুরো project: দোকানের dashboard",
  ],
  "#learn/banking": [
    "banking",
    25,
    "Full project: a small bank · পুরো project: ছোট bank",
  ],
  "#learn/frontend": [
    "frontend",
    29,
    "Full project: expense tracker · পুরো project: খরচের হিসাব",
  ],
  "#learn/llm": [
    "llm",
    20,
    "Project: your own LLM as a web service · Project: নিজের LLM, web service হিসেবে",
  ],
  "#learn/mcp": [
    "mcp",
    17,
    "Project: a safe bank desk server · Project: নিরাপদ bank desk server",
  ],
  "#learn/agents": [
    "agents",
    21,
    "Full project: bank help desk · পুরো project: bank help desk",
  ],
  "#learn/langgraph": [
    "langgraph",
    24,
    "Full project: card support graph · পুরো project: card support graph",
  ],
  "#learn/middleware": [
    "middleware",
    17,
    "Full project: a bank API row · পুরো project: bank API-র সারি",
  ],
  "#learn/angular": [
    "angular",
    21,
    "Full project: send money · পুরো project: টাকা পাঠানো",
  ],
  "#learn/testing": [
    "testing",
    34,
    "Project 1: money transfer with unit tests · Project ১: unit test-সহ টাকা পাঠানো",
  ],
  "#learn/java": [
    "java",
    24,
    "Bank project 1: the heart · Bank project ১: মূল অংশ",
  ],
  "#learn/spring": ["bus", 0, "The task and the plan · কাজ ও plan"],
  "#learn/bus": ["bus", 0, "The task and the plan · কাজ ও plan"],
  "#learn/node": ["parcel", 0, "The task and the plan · কাজ ও plan"],
  "#learn/n8n": [
    "n8n",
    21,
    "Project: the online shop, order by order · Project: online দোকান, order ধরে ধরে",
  ],
  "#learn/php": [
    "php",
    13,
    "Project: a library, the rules · Project: library, নিয়মগুলো",
  ],
  "#learn/laravel": [
    "laravel",
    15,
    "Project: a help desk, the rules · Project: help desk, নিয়ম",
  ],
  "#learn/cyber": [
    "cyber",
    17,
    "Project: audit a small shop · Project: ছোট দোকানের audit",
  ],
  "#learn/attacks": [
    "attacks",
    15,
    "Project: Watchtower finds the attack · Project: Watchtower attack ধরে",
  ],
  "#learn/chain": ["chain", 15, "Project: Clear Aid, the contract"],
  "#learn/quantum": [
    "quantum",
    13,
    "Project: two rooms without quarrels · Project: ঝগড়াহীন দুই ঘর",
  ],
  "#learn/javascript": [
    "javascript",
    15,
    "Project: a cash desk, the rules · Project: ক্যাশ কাউন্টার, নিয়ম",
  ],
  "#learn/e2e": [
    "e2e",
    14,
    "Project: the test suite of the cash desk · Project: cash desk-এর test suite",
  ],
  "#learn/devops": [
    "devops",
    14,
    "Project: release under load · Project: চাপের মধ্যে release",
  ],
  "#learn/django": [
    "django",
    12,
    "Project: an online shop · Project: online দোকান",
  ],
  "#learn/flask": [
    "flask",
    14,
    "Project: a doctor's calendar · Project: ডাক্তারের সময়সূচি",
  ],
  "#learn/pyplus": [
    "pyplus",
    15,
    "Project: a price watcher · Project: দামের পাহারাদার",
  ],
  "#learn/parcel": ["parcel", 0, "The task and the plan · কাজ ও plan"],
  "#learn/flutter": ["parcelapp", 0, "The task and the plan · কাজ ও plan"],
  "#learn/parcelapp": ["parcelapp", 0, "The task and the plan · কাজ ও plan"],
  "#learn/dart": [
    "dart",
    18,
    "Project: a money book in the terminal · Project: terminal-এ টাকার খাতা",
  ],
  "#learn/mlnet": [
    "mlnet",
    16,
    "Loan project 1: the trainer · Loan project ১: trainer",
  ],
  "#learn/architecture": [
    "architecture",
    26,
    "Project: order system with a clean core · Project: পরিষ্কার core-সহ order system",
  ],
  "#learn/fde": [
    "fde",
    19,
    "Project, part 1: the help desk tool · Project ১: help desk-এর tool",
  ],
  "#topic/ai-dotnet": ["lesson/16", 19, "Capstone: AI Support Assistant"],
};
