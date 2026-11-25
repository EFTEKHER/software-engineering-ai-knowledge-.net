import { cs, recorder, ptr, A, Grid, Map_, Chips, Graph, lc } from "./kit.js";
// Deep Dive level, part 2: weighted graphs and DP. Every text is [English, বাংলা].

// ------------------------------------------------------------ 36 Dijkstra
const DJ_NODES = [
  { id: 1, x: 0, y: 1 },
  { id: 2, x: 1.6, y: 0 },
  { id: 3, x: 1.6, y: 2 },
  { id: 4, x: 3.2, y: 1 },
  { id: 5, x: 4.6, y: 1 },
];
const DJ_EDGES = [
  [1, 2, 4],
  [1, 3, 1],
  [3, 2, 2],
  [2, 4, 1],
  [3, 4, 5],
  [4, 5, 3],
];
const dijkstra = {
  id: 36,
  slug: "dijkstra",
  name: "Dijkstra's Algorithm",
  level: 3,
  problem: lc(743, "Network Delay Time", "Medium"),
  input:
    "times = [[1,2,4],[1,3,1],[3,2,2],[2,4,1],[3,4,5],[4,5,3]], n = 5, k = 1",
  expected: "7",
  idea: [
    "Dijkstra finds the shortest time from one start to every node when roads have weights (no negatives). Keep a PriorityQueue ordered by time. Always pop the node with the SMALLEST time — that time is final. Then push its neighbors with time + road weight.",
    "Edge-এ ওজন থাকলে (ঋণাত্মক নয়) Dijkstra এক শুরু থেকে প্রতিটি node-এর সবচেয়ে কম সময় বের করে। সময় অনুযায়ী সাজানো PriorityQueue রাখুন। সবসময় সবচেয়ে কম সময়ের node বের করুন — সেই সময় চূড়ান্ত। তারপর প্রতিবেশীদের time + রাস্তার ওজন দিয়ে push করুন।",
  ],
  analogy: [
    "Google Maps from home: it settles the closest places first, and keeps extending the cheapest known route outward.",
    "বাসা থেকে Google Maps: আগে কাছের জায়গাগুলো চূড়ান্ত করে, তারপর সবচেয়ে সস্তা জানা পথ ধরে বাইরে বাড়তে থাকে।",
  ],
  signals: [
    [
      "Shortest path / minimum cost with WEIGHTED edges",
      "ওজনসহ edge-এ সবচেয়ে ছোট পথ / সর্বনিম্ন খরচ",
    ],
    [
      "All weights ≥ 0 (negative → Bellman-Ford)",
      "সব ওজন ≥ 0 (ঋণাত্মক হলে → Bellman-Ford)",
    ],
    [
      "\"How long until the signal reaches everyone?\"",
      "\"সবার কাছে সংকেত পৌঁছাতে কত সময়?\"",
    ],
  ],
  code: cs(`
public int NetworkDelayTime(int[][] times, int n, int k)
{
    var graph = new Dictionary<int, List<(int to, int w)>>();
    foreach (var t in times)
    {
        if (!graph.ContainsKey(t[0])) graph[t[0]] = new();
        graph[t[0]].Add((t[1], t[2]));
    }
    var dist = new Dictionary<int, int>();  // FINAL shortest times
    var pq = new PriorityQueue<int, int>(); // node, priority = time
    pq.Enqueue(k, 0); //@start
    while (pq.TryDequeue(out int node, out int time)) //@pop
    {
        if (dist.ContainsKey(node)) continue; // already final: old, longer entry //@skip
        dist[node] = time; //@final
        if (!graph.ContainsKey(node)) continue;
        foreach (var (to, w) in graph[node])
            if (!dist.ContainsKey(to)) pq.Enqueue(to, time + w); //@push
    }
    return dist.Count == n ? dist.Values.Max() : -1; //@ret
}`),
  trace() {
    const n = 5,
      k = 1;
    const graph = {};
    for (const [a, b, w] of DJ_EDGES) (graph[a] ||= []).push([b, w]);
    const dist = {};
    let pq = [];
    let seq = 0;
    const r = recorder();
    const tree = {}; // edge used to finalize a node
    const best = {}; // node -> edge that gave its best pushed time
    const P = (cur, edge, cls = "active") => {
      const hi = {};
      for (const k2 in dist) hi[k2] = "good";
      if (cur != null) hi[cur] = cls === "bad" ? "dim" : "active";
      const ehi = {};
      for (const k2 in tree) ehi[tree[k2]] = "good";
      if (edge) ehi[edge] = cls;
      return [
        Graph(
          DJ_NODES.map((x) => ({
            ...x,
            note: dist[x.id] != null ? "d=" + dist[x.id] : "∞",
          })),
          DJ_EDGES,
          {
            label: "network  (green = final shortest time)",
            directed: true,
            hi,
            ehi,
          },
        ),
        Chips(
          [...pq]
            .sort((a, b) => a[1] - b[1] || a[2] - b[2])
            .map(([v, t]) => `${v} @ t=${t}`),
          { label: "priority queue (smallest time first)", hi: { 0: "active" } },
        ),
        Map_(
          Object.entries(dist).map(([a, b]) => [a, b]),
          { label: "dist (final)" },
        ),
      ];
    };
    pq.push([k, 0, seq++, null]);
    r.step(
      "start",
      [
        `Start at node ${k} with time 0. Everything else is ∞ (unknown).`,
        `Node ${k} থেকে সময় 0 দিয়ে শুরু। বাকি সব ∞ (অজানা)।`,
      ],
      P(k),
      { "dist.Count": 0 },
    );
    while (pq.length) {
      pq.sort((a, b) => a[1] - b[1] || a[2] - b[2]);
      const [node, time, , via] = pq.shift();
      if (dist[node] != null) {
        r.step(
          "skip",
          [
            `Pop ${node} @ t=${time}, but ${node} is already final with t=${dist[node]} → this older, longer entry is ignored.`,
            `${node} @ t=${time} বের হলো, কিন্তু ${node} আগেই t=${dist[node]}-এ চূড়ান্ত → এই পুরনো, লম্বা entry বাদ।`,
          ],
          P(node, via, "bad"),
          { "dist.Count": Object.keys(dist).length },
        );
        continue;
      }
      r.step(
        "pop",
        [
          `Pop the smallest: node ${node} @ t=${time}.`,
          `সবচেয়ে ছোটটা বের করি: node ${node} @ t=${time}।`,
        ],
        P(node, via),
        { "dist.Count": Object.keys(dist).length },
      );
      dist[node] = time;
      if (via) tree[node] = via;
      r.step(
        "final",
        [
          `No other route can be faster (all others are already ≥ ${time}) → dist[${node}] = ${time} is FINAL.`,
          `অন্য কোনো পথ দ্রুত হতে পারে না (বাকি সব ≥ ${time}) → dist[${node}] = ${time} চূড়ান্ত।`,
        ],
        P(node),
        { "dist.Count": Object.keys(dist).length },
      );
      for (const [to, w] of graph[node] || []) {
        if (dist[to] != null) continue;
        const key = node + "-" + to;
        pq.push([to, time + w, seq++, key]);
        best[to] = key;
        r.step(
          "push",
          [
            `Road ${node} → ${to} costs ${w}: push ${to} @ t=${time} + ${w} = ${time + w}.`,
            `রাস্তা ${node} → ${to}-এর খরচ ${w}: ${to} @ t=${time} + ${w} = ${time + w} push।`,
          ],
          P(to, key),
          { "dist.Count": Object.keys(dist).length },
        );
      }
    }
    const vals = Object.values(dist);
    const ans = vals.length === n ? Math.max(...vals) : -1;
    r.step(
      "ret",
      [
        `All ${n} nodes reached. The LAST one to hear the signal takes max(dist) = ${ans}.`,
        `সব ${n}টি node-এ পৌঁছেছে। শেষজন সংকেত পায় max(dist) = ${ans} সময়ে।`,
      ],
      P(),
      { "dist.Count": vals.length },
      String(ans),
    );
    return { frames: r.frames, result: ans };
  },
  check: (x) => x === 7,
  complexity: {
    time: "O(E log E)",
    space: "O(V + E)",
  },
  mistakes: [
    [
      "Not skipping nodes that are already final → their stale, longer entries overwrite the right answer.",
      "আগেই চূড়ান্ত node বাদ না দেওয়া → পুরনো লম্বা entry সঠিক উত্তর মুছে দেয়।",
    ],
    [
      "Using Dijkstra with negative weights → wrong answers. Use Bellman-Ford instead.",
      "ঋণাত্মক ওজনে Dijkstra → ভুল উত্তর। Bellman-Ford ব্যবহার করুন।",
    ],
    [
      "Using a plain Queue (that's BFS) — the priority queue is what makes it correct for weights.",
      "সাধারণ Queue ব্যবহার (ওটা BFS) — ওজনের জন্য priority queue-ই একে সঠিক করে।",
    ],
  ],
  followups: [
    [
      ["PriorityQueue in C#?", "C#-এ PriorityQueue?"],
      [
        "PriorityQueue<TElement, TPriority> (since .NET 6) is a min-heap: Enqueue(item, priority), TryDequeue gives the smallest priority.",
        "PriorityQueue<TElement, TPriority> (.NET 6 থেকে) একটি min-heap: Enqueue(item, priority), TryDequeue সবচেয়ে ছোট priority দেয়।",
      ],
    ],
    [
      ["Need the actual path?", "আসল পথটাও লাগবে?"],
      [
        "Store prev[to] = node whenever you push a better time; walk prev back from the target.",
        "ভালো সময় push করার সময় prev[to] = node রাখুন; target থেকে prev ধরে পিছনে হাঁটুন।",
      ],
    ],
  ],
  practice: [
    lc(743, "Network Delay Time", "Medium"),
    lc(1514, "Path with Maximum Probability", "Medium"),
    lc(1631, "Path With Minimum Effort", "Medium"),
    lc(787, "Cheapest Flights Within K Stops", "Medium"),
    lc(778, "Swim in Rising Water", "Hard"),
  ],
};

// -------------------------------------------------- 37 Minimum Spanning Tree
const MST_NODES = [
  { id: 1, x: 0, y: 0 },
  { id: 2, x: 1.6, y: 0 },
  { id: 3, x: 0.8, y: 1.5 },
  { id: 4, x: 2.6, y: 1.2 },
  { id: 5, x: 2.0, y: 2.5 },
];
const MST_EDGES = [
  [1, 2, 2],
  [1, 3, 3],
  [2, 3, 1],
  [2, 4, 4],
  [3, 4, 5],
  [3, 5, 6],
  [4, 5, 2],
];
const mst = {
  id: 37,
  slug: "minimum-spanning-tree",
  name: "Minimum Spanning Tree",
  level: 3,
  problem: lc(1135, "Connecting Cities With Minimum Cost", "Medium"),
  input:
    "n = 5, connections = [[1,2,2],[1,3,3],[2,3,1],[2,4,4],[3,4,5],[3,5,6],[4,5,2]]",
  expected: "9",
  idea: [
    "A Minimum Spanning Tree connects ALL nodes with the cheapest total cost and no cycles (exactly n − 1 edges). Kruskal's way: sort roads from cheapest to most expensive, take each road unless both ends are already connected (check with Disjoint Set Union).",
    "Minimum Spanning Tree সব node-কে সবচেয়ে কম মোট খরচে, কোনো চক্র ছাড়া যুক্ত করে (ঠিক n − 1টি edge)। Kruskal-এর পদ্ধতি: রাস্তাগুলো সস্তা থেকে দামি ক্রমে সাজান, প্রতিটি রাস্তা নিন — যদি না দুই প্রান্ত আগেই যুক্ত থাকে (Disjoint Set Union দিয়ে যাচাই)।",
  ],
  analogy: [
    "Laying internet cable between villages on a budget: always lay the cheapest cable that reaches someone NEW; never pay for a cable between two villages already linked.",
    "সীমিত বাজেটে গ্রামগুলোর মধ্যে ইন্টারনেট তার বসানো: সবসময় সবচেয়ে সস্তা তার বসান যা নতুন কাউকে যুক্ত করে; আগেই যুক্ত দুই গ্রামের মধ্যে কখনো টাকা খরচ করবেন না।",
  ],
  signals: [
    [
      "\"Connect all points / cities with minimum total cost\"",
      "\"সব বিন্দু / শহর সর্বনিম্ন মোট খরচে যুক্ত করুন\"",
    ],
    [
      "Undirected, weighted graph; you choose which edges to keep",
      "Undirected, ওজনসহ graph; কোন edge রাখবেন তা আপনি বাছেন",
    ],
    [
      "Network design: cables, roads, pipelines, clustering",
      "Network নকশা: তার, রাস্তা, পাইপলাইন, clustering",
    ],
  ],
  code: cs(`
public int MinimumCost(int n, int[][] connections)
{
    Array.Sort(connections, (x, y) => x[2] - y[2]); // cheapest roads first //@sort
    var parent = Enumerable.Range(0, n + 1).ToArray();
    int Find(int x) => parent[x] == x ? x : parent[x] = Find(parent[x]);
    int cost = 0, used = 0;
    foreach (var c in connections)
    {
        int a = Find(c[0]), b = Find(c[1]); //@try
        if (a == b) continue; // already connected → would make a cycle //@skip
        parent[a] = b; cost += c[2]; used++; //@take
        if (used == n - 1) break;
    }
    return used == n - 1 ? cost : -1; //@ret
}`),
  trace() {
    const n = 5;
    const edges = [...MST_EDGES].sort((a, b) => a[2] - b[2]);
    const parent = Array.from({ length: n + 1 }, (_, i) => i);
    const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    const r = recorder();
    const ehi = {};
    const lhi = {};
    let cost = 0,
      used = 0;
    const P = (cur, nodes = {}) => [
      Graph(MST_NODES, MST_EDGES, {
        label: "cities & road costs  (green = in the tree, red = skipped)",
        hi: nodes,
        ehi: cur ? { ...ehi, [cur]: "active" } : ehi,
      }),
      Chips(
        edges.map(([a, b, w]) => `${a}–${b}: ${w}`),
        {
          label: "roads sorted by cost",
          hi: cur
            ? { ...lhi, [edges.findIndex(([a, b]) => a + "-" + b === cur)]: "active" }
            : lhi,
        },
      ),
    ];
    r.step(
      "sort",
      [
        "Sort all roads from cheapest to most expensive.",
        "সব রাস্তা সস্তা থেকে দামি ক্রমে সাজাই।",
      ],
      P(),
      { cost, used },
    );
    for (let i = 0; i < edges.length; i++) {
      const [u, v, w] = edges[i];
      const key = u + "-" + v;
      const a = find(u),
        b = find(v);
      r.step(
        "try",
        [
          `Next cheapest: road ${u}–${v} (cost ${w}). Are ${u} and ${v} already connected?`,
          `পরের সস্তা: রাস্তা ${u}–${v} (খরচ ${w})। ${u} আর ${v} কি আগেই যুক্ত?`,
        ],
        P(key, { [u]: "active", [v]: "active" }),
        { cost, used },
      );
      if (a === b) {
        ehi[key] = "bad";
        lhi[i] = "bad";
        r.step(
          "skip",
          [
            `Yes (same group) → this road would make a loop. Skip it.`,
            `হ্যাঁ (একই দল) → এই রাস্তা লুপ বানাবে। বাদ।`,
          ],
          P(null, { [u]: "bad", [v]: "bad" }),
          { cost, used },
        );
        continue;
      }
      parent[a] = b;
      cost += w;
      used++;
      ehi[key] = "good";
      lhi[i] = "good";
      r.step(
        "take",
        [
          `No → take it! cost = ${cost}, roads used = ${used}/${n - 1}.`,
          `না → নিই! খরচ = ${cost}, ব্যবহৃত রাস্তা = ${used}/${n - 1}।`,
        ],
        P(null, { [u]: "good", [v]: "good" }),
        { cost, used },
      );
      if (used === n - 1) break;
    }
    const ans = used === n - 1 ? cost : -1;
    r.step(
      "ret",
      [
        `${n - 1} roads connect all ${n} cities → minimum total cost = ${ans}.`,
        `${n - 1}টি রাস্তা সব ${n}টি শহর যুক্ত করেছে → সর্বনিম্ন মোট খরচ = ${ans}।`,
      ],
      P(),
      { cost, used },
      String(ans),
    );
    return { frames: r.frames, result: ans };
  },
  check: (x) => x === 9,
  complexity: {
    time: "O(E log E) — sorting dominates",
    space: "O(V)",
  },
  mistakes: [
    [
      "Forgetting to sort edges by weight first — Kruskal only works cheapest-first.",
      "আগে ওজন অনুযায়ী sort ভুলে যাওয়া — Kruskal শুধু সস্তা-আগে ক্রমেই কাজ করে।",
    ],
    [
      "Not checking used == n − 1 at the end → returning a cost when the graph is disconnected.",
      "শেষে used == n − 1 যাচাই না করা → graph বিচ্ছিন্ন থাকলেও খরচ ফেরত।",
    ],
    [
      "Confusing MST with shortest path: MST minimizes TOTAL cable, not the distance from one start.",
      "MST আর shortest path গুলিয়ে ফেলা: MST মোট তার কমায়, এক শুরু থেকে দূরত্ব নয়।",
    ],
  ],
  followups: [
    [
      ["Prim's algorithm?", "Prim's algorithm?"],
      [
        "Grow the tree from one node: a PriorityQueue holds edges leaving the tree; always add the cheapest edge to a NEW node. Better for dense graphs (LC 1584).",
        "এক node থেকে গাছ বাড়ান: PriorityQueue-তে গাছের বাইরে যাওয়া edge; সবসময় নতুন node-এ যাওয়া সবচেয়ে সস্তা edge যোগ। ঘন graph-এ ভালো (LC 1584)।",
      ],
    ],
    [
      ["Why is greedy correct here?", "এখানে greedy কেন সঠিক?"],
      [
        "Cut property: the cheapest edge crossing any split of the nodes is always safe to include in some MST.",
        "Cut property: node-গুলোর যেকোনো ভাগ পার হওয়া সবচেয়ে সস্তা edge সবসময় কোনো MST-তে নিরাপদে রাখা যায়।",
      ],
    ],
  ],
  practice: [
    lc(1584, "Min Cost to Connect All Points", "Medium"),
    lc(1135, "Connecting Cities With Minimum Cost", "Medium"),
    lc(1168, "Optimize Water Distribution in a Village", "Hard"),
    lc(1489, "Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree", "Hard"),
  ],
};

// ------------------------------------------------------------------ 38 1D DP
const dp1 = {
  id: 38,
  slug: "1d-dp",
  name: "1D Dynamic Programming",
  level: 3,
  problem: lc(198, "House Robber", "Medium"),
  input: "nums = [2, 7, 9, 3, 1]",
  expected: "12",
  idea: [
    "1D DP = one array where dp[i] answers the question for the first i items. Find the RULE that builds dp[i] from earlier answers. Here, at house i you either SKIP it (keep dp[i−1]) or ROB it (dp[i−2] + nums[i], because neighbors can't both be robbed). Take the bigger one.",
    "1D DP = একটি array যেখানে dp[i] প্রথম i-টি জিনিসের উত্তর দেয়। আগের উত্তর থেকে dp[i] বানানোর নিয়ম খুঁজুন। এখানে বাড়ি i-তে হয় বাদ দিন (dp[i−1] রাখুন) নয়তো চুরি করুন (dp[i−2] + nums[i], কারণ পাশাপাশি দুটো চুরি করা যায় না)। বড়টা নিন।",
  ],
  analogy: [
    "Climbing stairs while writing the best score on each step: you never recalculate a step, you just look back one or two steps.",
    "সিঁড়ি বেয়ে উঠতে উঠতে প্রতিটি ধাপে সেরা স্কোর লিখে রাখা: কোনো ধাপ আবার হিসাব করেন না, শুধু এক বা দুই ধাপ পেছনে তাকান।",
  ],
  signals: [
    [
      "\"Max / min / number of ways\" over a sequence",
      "একটি ক্রমের উপর \"সর্বোচ্চ / সর্বনিম্ন / কত উপায়ে\"",
    ],
    [
      "Choice at each step depends on the previous 1–2 steps",
      "প্রতিটি ধাপের পছন্দ আগের ১–২ ধাপের উপর নির্ভর করে",
    ],
    [
      "Plain recursion repeats the same sub-problems",
      "সাধারণ রিকার্শন একই উপ-সমস্যা বারবার করে",
    ],
  ],
  code: cs(`
public int Rob(int[] nums)
{
    if (nums.Length == 1) return nums[0];
    var dp = new int[nums.Length]; // dp[i] = most money from houses 0..i
    dp[0] = nums[0]; //@base0
    dp[1] = Math.Max(nums[0], nums[1]); //@base1
    for (int i = 2; i < nums.Length; i++)
        dp[i] = Math.Max(dp[i - 1], dp[i - 2] + nums[i]); // skip OR rob //@fill
    return dp[^1]; //@ret
}`),
  trace() {
    const nums = [2, 7, 9, 3, 1];
    const dp = nums.map(() => "");
    const r = recorder();
    const P = (i, from = {}) => [
      A(nums, {
        label: "nums (money in each house 🏠)",
        hi: i != null ? { [i]: "active" } : {},
      }),
      A(dp, {
        label: "dp[i] = best money using houses 0..i",
        hi: { ...from, ...(i != null ? { [i]: "good" } : {}) },
        ptr: i != null ? ptr([[i, "i"]]) : {},
      }),
    ];
    r.step(
      "base0",
      [
        "Rule: never rob two neighbors. dp[i] = best total using houses 0..i.",
        "নিয়ম: পাশাপাশি দুটো বাড়ি চুরি নয়। dp[i] = বাড়ি 0..i থেকে সেরা মোট।",
      ],
      P(),
      {},
    );
    dp[0] = nums[0];
    r.step(
      "base0",
      [
        `Only house 0 → rob it: dp[0] = ${dp[0]}.`,
        `শুধু বাড়ি 0 → চুরি: dp[0] = ${dp[0]}।`,
      ],
      P(0),
      {},
    );
    dp[1] = Math.max(nums[0], nums[1]);
    r.step(
      "base1",
      [
        `Houses 0–1: pick the richer one → dp[1] = max(${nums[0]}, ${nums[1]}) = ${dp[1]}.`,
        `বাড়ি 0–1: ধনীটা বাছি → dp[1] = max(${nums[0]}, ${nums[1]}) = ${dp[1]}।`,
      ],
      P(1, { 0: "dim" }),
      {},
    );
    for (let i = 2; i < nums.length; i++) {
      const skip = dp[i - 1],
        rob = dp[i - 2] + nums[i];
      dp[i] = Math.max(skip, rob);
      r.step(
        "fill",
        [
          `House ${i}: SKIP → dp[${i - 1}] = ${skip}, or ROB → dp[${i - 2}] + ${nums[i]} = ${rob}. Best = ${dp[i]}.`,
          `বাড়ি ${i}: বাদ → dp[${i - 1}] = ${skip}, অথবা চুরি → dp[${i - 2}] + ${nums[i]} = ${rob}। সেরা = ${dp[i]}।`,
        ],
        P(i, { [i - 1]: "c0", [i - 2]: "c1" }),
        { skip, rob },
      );
    }
    const ans = dp[dp.length - 1];
    r.step(
      "ret",
      [
        `The last cell holds the answer: ${ans} (rob houses 0, 2, 4 → 2 + 9 + 1).`,
        `শেষ ঘরে উত্তর: ${ans} (বাড়ি 0, 2, 4 চুরি → 2 + 9 + 1)।`,
      ],
      P(dp.length - 1),
      {},
      String(ans),
    );
    return { frames: r.frames, result: ans };
  },
  check: (x) => x === 12,
  complexity: {
    time: "O(n)",
    space: "O(n) — or O(1) keeping only the last two values",
  },
  mistakes: [
    [
      "Starting the loop before the base cases are set (dp[0], dp[1]) → index out of range.",
      "Base case (dp[0], dp[1]) বসানোর আগে loop শুরু → index out of range।",
    ],
    [
      "Greedy 'take every other house' fails: [2,1,1,2] → best is 4 (houses 0 and 3).",
      "Greedy 'একটা বাদ দিয়ে নেওয়া' ব্যর্থ: [2,1,1,2] → সেরা 4 (বাড়ি 0 ও 3)।",
    ],
    [
      "Not handling length 1 (dp[1] doesn't exist).",
      "দৈর্ঘ্য 1 সামলানো হয়নি (dp[1] নেই)।",
    ],
  ],
  followups: [
    [
      ["O(1) space?", "O(1) জায়গায়?"],
      [
        "Keep two variables: prev2 and prev1. cur = Math.Max(prev1, prev2 + x); then shift them.",
        "দুটি variable রাখুন: prev2 আর prev1। cur = Math.Max(prev1, prev2 + x); তারপর সরিয়ে দিন।",
      ],
    ],
    [
      ["Top-down vs bottom-up?", "Top-down বনাম bottom-up?"],
      [
        "Top-down = recursion + memo dictionary (easy to write). Bottom-up = fill the array in a loop (no stack overflow, usually faster).",
        "Top-down = রিকার্শন + memo dictionary (লেখা সহজ)। Bottom-up = loop-এ array পূরণ (stack overflow নেই, সাধারণত দ্রুত)।",
      ],
    ],
  ],
  practice: [
    lc(70, "Climbing Stairs", "Easy"),
    lc(746, "Min Cost Climbing Stairs", "Easy"),
    lc(198, "House Robber", "Medium"),
    lc(213, "House Robber II", "Medium"),
    lc(91, "Decode Ways", "Medium"),
    lc(139, "Word Break", "Medium"),
  ],
};

// ------------------------------------------------------------------ 39 2D DP
const dp2 = {
  id: 39,
  slug: "2d-dp",
  name: "2D Dynamic Programming",
  level: 3,
  problem: lc(62, "Unique Paths", "Medium"),
  input: "m = 3 rows, n = 4 columns (move only right or down)",
  expected: "10",
  idea: [
    "2D DP = a table where dp[r, c] answers the question for a cell (or for two prefixes, like two strings). The robot can only come from the TOP or from the LEFT, so: ways(r, c) = ways(r−1, c) + ways(r, c−1). The first row and first column have exactly 1 way.",
    "2D DP = একটি টেবিল যেখানে dp[r, c] একটি ঘরের (বা দুই string-এর মতো দুই prefix-এর) উত্তর দেয়। রোবট শুধু উপর বা বাম থেকে আসতে পারে, তাই: ways(r, c) = ways(r−1, c) + ways(r, c−1)। প্রথম সারি আর প্রথম কলামে ঠিক 1 উপায়।",
  ],
  analogy: [
    "Counting routes on a city grid to the office: the number of ways to reach a corner = ways to the corner above it + ways to the corner on its left.",
    "শহরের গ্রিডে অফিসে যাওয়ার পথ গোনা: একটি মোড়ে পৌঁছানোর উপায় = উপরের মোড়ের উপায় + বামের মোড়ের উপায়।",
  ],
  signals: [
    [
      "Grid paths moving only right/down",
      "শুধু ডানে/নিচে চলা গ্রিড পথ",
    ],
    [
      "Two strings compared: LCS, edit distance",
      "দুই string তুলনা: LCS, edit distance",
    ],
    [
      "State needs two numbers (index + capacity → knapsack)",
      "অবস্থা বোঝাতে দুটি সংখ্যা লাগে (index + ধারণক্ষমতা → knapsack)",
    ],
  ],
  code: cs(`
public int UniquePaths(int m, int n)
{
    var dp = new int[m, n]; // dp[r, c] = ways to reach cell (r, c)
    for (int r = 0; r < m; r++) dp[r, 0] = 1; // only straight down //@col
    for (int c = 0; c < n; c++) dp[0, c] = 1; // only straight right //@row
    for (int r = 1; r < m; r++)
        for (int c = 1; c < n; c++)
            dp[r, c] = dp[r - 1, c] + dp[r, c - 1]; // from top + from left //@fill
    return dp[m - 1, n - 1]; //@ret
}`),
  trace() {
    const m = 3,
      n = 4;
    const dp = Array.from({ length: m }, () => new Array(n).fill(""));
    const r = recorder();
    const P = (hi = {}) => [
      Grid(
        dp.map((row) => row.map((x) => x)),
        {
          label: "dp[r, c] = number of ways to reach this cell  (🤖 start top-left, 🏁 goal bottom-right)",
          rowLabels: ["r0", "r1", "r2"],
          colLabels: ["c0", "c1", "c2", "c3"],
          hi,
        },
      ),
    ];
    r.step(
      "col",
      [
        "The robot starts at (0,0) and can only move RIGHT or DOWN. How many ways to reach (2,3)?",
        "রোবট (0,0) থেকে শুরু, শুধু ডানে বা নিচে যেতে পারে। (2,3)-এ পৌঁছানোর কত উপায়?",
      ],
      P({ "0,0": "active", "2,3": "warn" }),
      {},
    );
    const colHi = {};
    for (let rr = 0; rr < m; rr++) {
      dp[rr][0] = 1;
      colHi[rr + ",0"] = "done";
    }
    r.step(
      "col",
      [
        "First column: only one way — keep going straight down. Fill with 1.",
        "প্রথম কলাম: একটাই উপায় — সোজা নিচে। 1 দিয়ে পূরণ।",
      ],
      P(colHi),
      {},
    );
    const baseHi = { ...colHi };
    for (let c = 0; c < n; c++) {
      dp[0][c] = 1;
      baseHi["0," + c] = "done";
    }
    r.step(
      "row",
      [
        "First row: only one way — keep going straight right. Fill with 1.",
        "প্রথম সারি: একটাই উপায় — সোজা ডানে। 1 দিয়ে পূরণ।",
      ],
      P(baseHi),
      {},
    );
    for (let rr = 1; rr < m; rr++)
      for (let c = 1; c < n; c++) {
        const top = dp[rr - 1][c],
          left = dp[rr][c - 1];
        dp[rr][c] = top + left;
        r.step(
          "fill",
          [
            `(${rr},${c}) = from top ${top} + from left ${left} = ${dp[rr][c]}.`,
            `(${rr},${c}) = উপর থেকে ${top} + বাম থেকে ${left} = ${dp[rr][c]}।`,
          ],
          P({
            [rr - 1 + "," + c]: "c0",
            [rr + "," + (c - 1)]: "c1",
            [rr + "," + c]: "active",
          }),
          { top, left },
        );
      }
    const ans = dp[m - 1][n - 1];
    r.step(
      "ret",
      [
        `Bottom-right cell = ${ans} different paths.`,
        `নিচে-ডানের ঘর = ${ans}টি ভিন্ন পথ।`,
      ],
      P({ [m - 1 + "," + (n - 1)]: "good" }),
      {},
      String(ans),
    );
    return { frames: r.frames, result: ans };
  },
  check: (x) => x === 10,
  complexity: {
    time: "O(m × n)",
    space: "O(m × n) — or O(n) with a single row",
  },
  mistakes: [
    [
      "Forgetting to set the first row/column to 1 → everything stays 0.",
      "প্রথম সারি/কলাম 1 না বসানো → সব 0 থেকে যায়।",
    ],
    [
      "Looping r and c from 0 in the fill step → reading dp[-1, c].",
      "পূরণের ধাপে r আর c 0 থেকে শুরু → dp[-1, c] পড়া।",
    ],
    [
      "Mixing up int[m, n] (rectangular, dp[r, c]) and int[m][n] (jagged, dp[r][c]) syntax in C#.",
      "C#-এ int[m, n] (আয়তাকার, dp[r, c]) আর int[m][n] (jagged, dp[r][c]) সিনট্যাক্স গুলিয়ে ফেলা।",
    ],
  ],
  followups: [
    [
      ["With obstacles?", "বাধা থাকলে?"],
      [
        "Unique Paths II (LC 63): a blocked cell gets dp = 0; everything else uses the same top + left rule.",
        "Unique Paths II (LC 63): বাধার ঘরে dp = 0; বাকি সব একই উপর + বাম নিয়ম।",
      ],
    ],
    [
      ["Two strings (LCS)?", "দুই string (LCS)?"],
      [
        "dp[i, j] = LCS of a[..i] and b[..j]. Equal chars → dp[i−1, j−1] + 1, else max(dp[i−1, j], dp[i, j−1]).",
        "dp[i, j] = a[..i] আর b[..j]-এর LCS। অক্ষর সমান → dp[i−1, j−1] + 1, নইলে max(dp[i−1, j], dp[i, j−1])।",
      ],
    ],
  ],
  practice: [
    lc(62, "Unique Paths", "Medium"),
    lc(63, "Unique Paths II", "Medium"),
    lc(64, "Minimum Path Sum", "Medium"),
    lc(1143, "Longest Common Subsequence", "Medium"),
    lc(221, "Maximal Square", "Medium"),
    lc(72, "Edit Distance", "Medium"),
  ],
};

export default [dijkstra, mst, dp1, dp2];
