import {
  cs,
  recorder,
  A,
  Grid,
  Queue,
  Stack,
  Chips,
  Graph,
  lc,
} from "./kit.js";
// Deep Dive level: the patterns from the "27 DSA patterns" list that were
// only covered inside a bigger lesson. Every text is [English, বাংলা].

// ------------------------------------------------------------ 31 Backtracking
const backtracking = {
  id: 31,
  slug: "backtracking",
  name: "Backtracking",
  level: 3,
  problem: lc(46, "Permutations", "Medium"),
  input: "nums = [1, 2, 3]",
  expected: "[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]",
  idea: [
    "Backtracking = try a choice, go deeper, then UNDO the choice and try the next one. It is just recursion with three steps: choose → explore → un-choose. When the path is complete, save a copy.",
    "Backtracking = একটি পছন্দ নিন, গভীরে যান, তারপর পছন্দটা ফিরিয়ে নিয়ে (UNDO) পরেরটা চেষ্টা করুন। এটা শুধু তিন ধাপের রিকার্শন: বাছাই → খোঁজ → বাছাই বাতিল। পথ সম্পূর্ণ হলে একটি কপি সংরক্ষণ করুন।",
  ],
  analogy: [
    "Trying keys on a lock: put a key in, if it doesn't open take it OUT and try the next key. You never leave a wrong key stuck in the lock.",
    "তালায় চাবি পরীক্ষা: একটা চাবি ঢোকান, না খুললে বের করে পরেরটা দিন। ভুল চাবি কখনো তালায় আটকে রাখেন না।",
  ],
  signals: [
    [
      "\"Return ALL combinations / permutations / subsets\"",
      "\"সব combination / permutation / subset ফেরত দিন\"",
    ],
    [
      "Puzzles: N-Queens, Sudoku, word search in a grid",
      "ধাঁধা: N-Queens, Sudoku, গ্রিডে শব্দ খোঁজা",
    ],
    [
      "Small input (n ≤ 15–20) — exponential is allowed",
      "ছোট ইনপুট (n ≤ ১৫–২০) — exponential চলবে",
    ],
  ],
  code: cs(`
public IList<IList<int>> Permute(int[] nums)
{
    var result = new List<IList<int>>();
    var path = new List<int>();
    var used = new bool[nums.Length];
    Backtrack();
    return result; //@ret

    void Backtrack()
    {
        if (path.Count == nums.Length)
        {
            result.Add(new List<int>(path)); // save a COPY //@save
            return;
        }
        for (int i = 0; i < nums.Length; i++)
        {
            if (used[i]) continue; //@skip
            used[i] = true; path.Add(nums[i]); // choose //@choose
            Backtrack();                         // explore
            used[i] = false; path.RemoveAt(path.Count - 1); // un-choose //@undo
        }
    }
}`),
  trace() {
    const nums = [1, 2, 3];
    const r = recorder();
    const used = [false, false, false];
    const path = [];
    const result = [];
    const P = (active) => [
      A(nums, {
        label: "nums  (dim = already used in path)",
        hi: Object.fromEntries(
          nums.map((_, i) => [
            i,
            i === active ? "active" : used[i] ? "dim" : undefined,
          ]),
        ),
      }),
      Chips(path.length ? path : [], {
        label: "path (current choice)",
        hi: path.length ? { [path.length - 1]: "active" } : {},
      }),
      Chips(
        result.map((x) => "[" + x.join(",") + "]"),
        {
          label: "result",
          hi: result.length ? { [result.length - 1]: "good" } : {},
        },
      ),
    ];
    const V = () => ({ path: "[" + path.join(",") + "]", found: result.length });
    r.step(
      "choose",
      [
        "Start with an empty path. At each level we pick one unused number.",
        "খালি path দিয়ে শুরু। প্রতিটি ধাপে একটি অব্যবহৃত সংখ্যা বাছি।",
      ],
      P(),
      V(),
    );
    let skipShown = 0;
    const bt = () => {
      if (path.length === nums.length) {
        result.push([...path]);
        r.step(
          "save",
          [
            `Path is full → save a copy [${path.join(",")}]. That's answer #${result.length}.`,
            `Path পূর্ণ → [${path.join(",")}]-এর কপি সংরক্ষণ। এটা উত্তর #${result.length}।`,
          ],
          P(),
          V(),
        );
        return;
      }
      for (let i = 0; i < nums.length; i++) {
        if (used[i]) {
          if (skipShown < 2) {
            skipShown++;
            r.step(
              "skip",
              [
                `${nums[i]} is already in the path → skip it.`,
                `${nums[i]} আগেই path-এ আছে → বাদ।`,
              ],
              P(i),
              V(),
            );
          }
          continue;
        }
        used[i] = true;
        path.push(nums[i]);
        r.step(
          "choose",
          [
            `Choose ${nums[i]} → path = [${path.join(",")}]. Go deeper.`,
            `${nums[i]} বাছাই → path = [${path.join(",")}]। আরও গভীরে যাই।`,
          ],
          P(i),
          V(),
        );
        bt();
        used[i] = false;
        path.pop();
        r.step(
          "undo",
          [
            `Back from that branch: UNDO ${nums[i]} → path = [${path.join(",")}]. Try the next number.`,
            `ওই শাখা থেকে ফিরলাম: ${nums[i]} বাতিল → path = [${path.join(",")}]। পরের সংখ্যা চেষ্টা।`,
          ],
          P(i),
          V(),
        );
      }
    };
    bt();
    r.step(
      "ret",
      [
        `All branches tried. ${result.length} permutations (3! = 6).`,
        `সব শাখা দেখা শেষ। ${result.length}টি permutation (3! = 6)।`,
      ],
      P(),
      V(),
      JSON.stringify(result),
    );
    return { frames: r.frames, result };
  },
  check: (x) =>
    x.length === 6 && new Set(x.map((p) => p.join(","))).size === 6,
  complexity: {
    time: "O(n · n!)",
    space: "O(n) recursion + path",
  },
  mistakes: [
    [
      "result.Add(path) without copying → every answer points to the same (finally empty) list.",
      "কপি না করে result.Add(path) → সব উত্তর একই (শেষে খালি) list দেখায়।",
    ],
    [
      "Forgetting to UNDO (used[i] = false / RemoveAt) → later branches see stale choices.",
      "UNDO ভুলে যাওয়া (used[i] = false / RemoveAt) → পরের শাখা পুরনো পছন্দ দেখে।",
    ],
    [
      "With duplicates (LC 47), not sorting + skipping equal neighbors → duplicate answers.",
      "ডুপ্লিকেট থাকলে (LC 47) sort করে সমান প্রতিবেশী বাদ না দিলে → একই উত্তর বারবার।",
    ],
  ],
  followups: [
    [
      ["Subsets vs permutations?", "Subset বনাম permutation?"],
      [
        "Subsets/combinations pass a start index (only look forward). Permutations loop from 0 and use a used[] array.",
        "Subset/combination-এ start index পাঠান (শুধু সামনে দেখা)। Permutation-এ 0 থেকে loop আর used[] array।",
      ],
    ],
    [
      ["How to make it faster?", "কীভাবে দ্রুত করবেন?"],
      [
        "Prune early: stop a branch as soon as it can't lead to a valid answer (e.g. sum already too big in Combination Sum).",
        "আগেই ছাঁটাই: শাখা বৈধ উত্তরে না গেলে সাথে সাথে থামুন (যেমন Combination Sum-এ যোগফল বড় হয়ে গেলে)।",
      ],
    ],
  ],
  practice: [
    lc(46, "Permutations", "Medium"),
    lc(78, "Subsets", "Medium"),
    lc(39, "Combination Sum", "Medium"),
    lc(17, "Letter Combinations of a Phone Number", "Medium"),
    lc(79, "Word Search", "Medium"),
    lc(51, "N-Queens", "Hard"),
  ],
};

// ------------------------------------------------------------------- 32 BFS
const bfs = {
  id: 32,
  slug: "bfs",
  name: "BFS (Breadth-First Search)",
  level: 3,
  problem: lc(994, "Rotting Oranges", "Medium"),
  input: "grid = [[2,1,1],[1,1,0],[0,1,1]]",
  expected: "4",
  idea: [
    "BFS explores in rings: first everything 1 step away, then 2 steps, then 3… It uses a QUEUE. Process the queue one whole level at a time and you know the distance (here: minutes). Start with ALL rotten oranges in the queue at once (multi-source BFS).",
    "BFS ঢেউয়ের মতো খোঁজে: আগে ১ ধাপ দূরের সব, তারপর ২ ধাপ, তারপর ৩… এটা QUEUE ব্যবহার করে। একবারে পুরো একটি স্তর (level) প্রসেস করলে দূরত্ব (এখানে মিনিট) জানা যায়। শুরুতেই সব পচা কমলা queue-তে রাখুন (multi-source BFS)।",
  ],
  analogy: [
    "A stone dropped in a pond: the ripple reaches the nearest water first, then the next ring, then the next.",
    "পুকুরে ঢিল ফেললে ঢেউ আগে কাছের পানিতে পৌঁছায়, তারপর পরের বৃত্তে, তারপর তার পরেরটায়।",
  ],
  signals: [
    [
      "\"Shortest path / minimum steps\" in an UNWEIGHTED graph or grid",
      "ওজনহীন graph বা গ্রিডে \"সবচেয়ে ছোট পথ / সর্বনিম্ন ধাপ\"",
    ],
    [
      "Something spreads every minute (fire, rot, infection)",
      "প্রতি মিনিটে কিছু ছড়ায় (আগুন, পচন, সংক্রমণ)",
    ],
    [
      "Level-order traversal of a tree",
      "Tree-র level-order traversal",
    ],
  ],
  code: cs(`
public int OrangesRotting(int[][] grid)
{
    int rows = grid.Length, cols = grid[0].Length, fresh = 0, minutes = 0;
    var queue = new Queue<(int r, int c)>();
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
        {
            if (grid[r][c] == 2) queue.Enqueue((r, c)); // every rotten one starts //@seed
            else if (grid[r][c] == 1) fresh++;
        }
    int[][] dirs = { new[] { 1, 0 }, new[] { -1, 0 }, new[] { 0, 1 }, new[] { 0, -1 } };
    while (queue.Count > 0 && fresh > 0)
    {
        minutes++; // one level = one minute //@level
        for (int size = queue.Count; size > 0; size--)
        {
            var (r, c) = queue.Dequeue(); //@pop
            foreach (var d in dirs)
            {
                int nr = r + d[0], nc = c + d[1];
                if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] != 1) continue;
                grid[nr][nc] = 2; fresh--; //@rot
                queue.Enqueue((nr, nc));
            }
        }
    }
    return fresh == 0 ? minutes : -1; //@ret
}`),
  trace() {
    const g = [
      [2, 1, 1],
      [1, 1, 0],
      [0, 1, 1],
    ];
    const rows = 3,
      cols = 3;
    const when = {}; // cell -> minute it rotted
    const r = recorder();
    let fresh = 0,
      minutes = 0;
    const q = [];
    const view = () =>
      g.map((row) => row.map((x) => (x === 2 ? "🟤" : x === 1 ? "🟠" : "·")));
    const P = (cur, extra = {}) => {
      const hi = {};
      for (const k in when) hi[k] = ["c0", "c1", "c2", "done", "good"][when[k] % 5];
      if (cur) hi[cur] = "active";
      return [
        Grid(view(), {
          label: "grid  (🟠 fresh, 🟤 rotten, · empty)",
          hi: { ...hi, ...extra },
        }),
        Queue(
          q.map(([a, b]) => `(${a},${b})`),
          { label: "BFS queue" },
        ),
      ];
    };
    for (let rr = 0; rr < rows; rr++)
      for (let c = 0; c < cols; c++) {
        if (g[rr][c] === 2) {
          q.push([rr, c]);
          when[rr + "," + c] = 0;
        } else if (g[rr][c] === 1) fresh++;
      }
    r.step(
      "seed",
      [
        `Put every rotten orange in the queue. Fresh oranges to rot: ${fresh}.`,
        `সব পচা কমলা queue-তে রাখি। পচতে বাকি তাজা কমলা: ${fresh}টি।`,
      ],
      P(),
      { minutes, fresh },
    );
    while (q.length && fresh > 0) {
      minutes++;
      r.step(
        "level",
        [
          `Minute ${minutes}: process the ${q.length} orange(s) now in the queue — that whole ring spreads together.`,
          `মিনিট ${minutes}: এখন queue-তে থাকা ${q.length}টি কমলা প্রসেস করি — পুরো স্তর একসাথে ছড়ায়।`,
        ],
        P(),
        { minutes, fresh },
      );
      for (let size = q.length; size > 0; size--) {
        const [cr, cc] = q.shift();
        r.step(
          "pop",
          [
            `Take (${cr},${cc}) from the front. Look up, down, left, right.`,
            `সামনে থেকে (${cr},${cc}) নিই। উপরে, নিচে, বামে, ডানে দেখি।`,
          ],
          P(cr + "," + cc),
          { minutes, fresh },
        );
        for (const [dr, dc] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nr = cr + dr,
            nc = cc + dc;
          if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || g[nr][nc] !== 1)
            continue;
          g[nr][nc] = 2;
          fresh--;
          when[nr + "," + nc] = minutes;
          q.push([nr, nc]);
          r.step(
            "rot",
            [
              `(${nr},${nc}) was fresh → it rots at minute ${minutes}. Add it to the BACK of the queue. Fresh left: ${fresh}.`,
              `(${nr},${nc}) তাজা ছিল → মিনিট ${minutes}-এ পচল। queue-র পেছনে যোগ। বাকি তাজা: ${fresh}।`,
            ],
            P(nr + "," + nc),
            { minutes, fresh },
          );
        }
      }
    }
    const ans = fresh === 0 ? minutes : -1;
    r.step(
      "ret",
      [
        `No fresh oranges left → answer = ${ans} minutes.`,
        `আর কোনো তাজা কমলা নেই → উত্তর = ${ans} মিনিট।`,
      ],
      P(),
      { minutes, fresh },
      String(ans),
    );
    return { frames: r.frames, result: ans };
  },
  check: (x) => x === 4,
  complexity: {
    time: "O(rows × cols)",
    space: "O(rows × cols) queue",
  },
  mistakes: [
    [
      "Counting minutes per orange instead of per LEVEL → answer too big. Freeze queue.Count before the inner loop.",
      "স্তর নয়, প্রতিটি কমলায় মিনিট গোনা → উত্তর বড় হয়। ভেতরের loop-এর আগে queue.Count আটকে রাখুন।",
    ],
    [
      "Marking a cell when it is DEQUEUED instead of when ENQUEUED → the same cell enters the queue many times.",
      "Enqueue-র সময় না করে Dequeue-র সময় চিহ্ন দেওয়া → একই ঘর বহুবার queue-তে।",
    ],
    [
      "Forgetting the −1 case (a fresh orange no rot can reach).",
      "−1 কেস ভুলে যাওয়া (যে তাজা কমলায় পচন পৌঁছাতে পারে না)।",
    ],
  ],
  followups: [
    [
      ["Why not DFS here?", "এখানে DFS কেন নয়?"],
      [
        "DFS goes deep along one path, so it doesn't visit cells in order of distance. BFS guarantees the first time you reach a cell is the shortest way.",
        "DFS একটি পথ ধরে গভীরে যায়, তাই দূরত্বের ক্রমে ঘর দেখে না। BFS নিশ্চিত করে কোনো ঘরে প্রথমবার পৌঁছানোই সবচেয়ে ছোট পথ।",
      ],
    ],
    [
      ["What if edges have weights?", "Edge-এ ওজন থাকলে?"],
      [
        "Plain BFS breaks. Use Dijkstra (pattern 36), or 0-1 BFS with a deque when weights are only 0 or 1.",
        "সাধারণ BFS কাজ করে না। Dijkstra (প্যাটার্ন ৩৬) ব্যবহার করুন, বা ওজন শুধু 0/1 হলে deque দিয়ে 0-1 BFS।",
      ],
    ],
  ],
  practice: [
    lc(994, "Rotting Oranges", "Medium"),
    lc(102, "Binary Tree Level Order Traversal", "Medium"),
    lc(542, "01 Matrix", "Medium"),
    lc(1091, "Shortest Path in Binary Matrix", "Medium"),
    lc(752, "Open the Lock", "Medium"),
    lc(127, "Word Ladder", "Hard"),
  ],
};

// ------------------------------------------------------------------- 33 DFS
const DFS_NODES = [
  { id: 0, x: 1, y: 0 },
  { id: 1, x: 0, y: 1 },
  { id: 2, x: 2, y: 1 },
  { id: 3, x: 0, y: 2 },
  { id: 4, x: 3.3, y: 0.3 },
  { id: 5, x: 3.3, y: 1.7 },
  { id: 6, x: 4.5, y: 1 },
];
const DFS_EDGES = [
  [0, 1],
  [0, 2],
  [1, 3],
  [4, 5],
];
const dfs = {
  id: 33,
  slug: "dfs",
  name: "DFS (Depth-First Search)",
  level: 3,
  problem: lc(547, "Number of Provinces", "Medium"),
  input: "7 cities, roads: 0–1, 0–2, 1–3, 4–5",
  expected: "3",
  idea: [
    "DFS goes as DEEP as possible along one road, and only comes back when it hits a dead end. Recursion (or a Stack) remembers where to return. Start DFS from every unvisited city: each new start = one new province (connected group).",
    "DFS একটি রাস্তা ধরে যত গভীরে সম্ভব যায়, কানাগলিতে পৌঁছালে তবেই ফেরে। রিকার্শন (বা Stack) মনে রাখে কোথায় ফিরতে হবে। প্রতিটি না-দেখা শহর থেকে DFS শুরু করুন: প্রতিটি নতুন শুরু = একটি নতুন province (যুক্ত দল)।",
  ],
  analogy: [
    "Exploring a maze with one hand on the wall: walk until you're stuck, step back to the last junction, try the next corridor.",
    "দেয়ালে এক হাত রেখে গোলকধাঁধা ঘোরা: আটকে না যাওয়া পর্যন্ত হাঁটুন, শেষ মোড়ে ফিরে পরের পথ ধরুন।",
  ],
  signals: [
    [
      "Count connected components / islands / groups",
      "যুক্ত অংশ / দ্বীপ / দল গোনা",
    ],
    [
      "Detect a cycle, check if a path exists",
      "চক্র খোঁজা, পথ আছে কিনা দেখা",
    ],
    [
      "Explore ALL paths, tree traversals (pre/in/post-order)",
      "সব পথ খোঁজা, tree traversal (pre/in/post-order)",
    ],
  ],
  code: cs(`
public int FindCircleNum(int[][] isConnected)
{
    int n = isConnected.Length, provinces = 0;
    var visited = new bool[n];
    for (int i = 0; i < n; i++)
    {
        if (visited[i]) continue; //@outer
        provinces++; // unvisited city = new group //@new
        Dfs(i);
    }
    return provinces; //@ret

    void Dfs(int city)
    {
        visited[city] = true; //@visit
        for (int next = 0; next < n; next++)
            if (isConnected[city][next] == 1 && !visited[next])
                Dfs(next); // go deeper //@deep
    }
}`),
  trace() {
    const n = 7;
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b] of DFS_EDGES) {
      adj[a].push(b);
      adj[b].push(a);
    }
    for (const a of adj) a.sort((x, y) => x - y);
    const group = {};
    const used = {};
    const stack = [];
    const r = recorder();
    let provinces = 0;
    const colors = ["c0", "c1", "c2"];
    const P = (cur, edge) => {
      const hi = {};
      for (const k in group) hi[k] = colors[(group[k] - 1) % 3];
      if (cur != null) hi[cur] = "active";
      const ehi = { ...used };
      if (edge) ehi[edge] = "active";
      return [
        Graph(DFS_NODES, DFS_EDGES, {
          label: "cities & roads  (color = province)",
          hi,
          ehi,
        }),
        Stack(
          stack.map((c) => "Dfs(" + c + ")"),
          { label: "call stack", hi: stack.length ? "top" : undefined },
        ),
      ];
    };
    r.step(
      "outer",
      [
        "7 cities. Walk through them 0 → 6. Each unvisited one starts a new DFS.",
        "৭টি শহর। 0 → 6 পর্যন্ত দেখি। প্রতিটি না-দেখা শহর থেকে নতুন DFS।",
      ],
      P(),
      { provinces },
    );
    const go = (c) => {
      group[c] = provinces;
      stack.push(c);
      r.step(
        "visit",
        [
          `Visit city ${c} → mark it as province #${provinces}.`,
          `শহর ${c}-এ গেলাম → province #${provinces} চিহ্ন।`,
        ],
        P(c),
        { provinces },
      );
      for (const nx of adj[c]) {
        if (group[nx] != null) continue;
        const key = c + "-" + nx;
        used[key] = colors[(provinces - 1) % 3] === "c0" ? "done" : "good";
        r.step(
          "deep",
          [
            `Road ${c}–${nx}: city ${nx} not visited → go DEEPER into it.`,
            `রাস্তা ${c}–${nx}: শহর ${nx} দেখা হয়নি → আরও গভীরে যাই।`,
          ],
          P(c, key),
          { provinces },
        );
        go(nx);
      }
      stack.pop();
      if (stack.length)
        r.step(
          "visit",
          [
            `City ${c} has no new neighbors → dead end, return to ${stack[stack.length - 1]}.`,
            `শহর ${c}-এর নতুন প্রতিবেশী নেই → কানাগলি, ${stack[stack.length - 1]}-এ ফিরি।`,
          ],
          P(stack[stack.length - 1]),
          { provinces },
        );
    };
    for (let i = 0; i < n; i++) {
      if (group[i] != null) {
        r.step(
          "outer",
          [
            `City ${i} already belongs to province #${group[i]} → skip.`,
            `শহর ${i} আগেই province #${group[i]}-এর → বাদ।`,
          ],
          P(i),
          { provinces },
        );
        continue;
      }
      provinces++;
      r.step(
        "new",
        [
          `City ${i} is unvisited → new province #${provinces}! Start DFS.`,
          `শহর ${i} দেখা হয়নি → নতুন province #${provinces}! DFS শুরু।`,
        ],
        P(i),
        { provinces },
      );
      go(i);
    }
    r.step(
      "ret",
      [
        `Every city visited. Provinces = ${provinces}.`,
        `সব শহর দেখা শেষ। Province = ${provinces}টি।`,
      ],
      P(),
      { provinces },
      String(provinces),
    );
    return { frames: r.frames, result: provinces };
  },
  check: (x) => x === 3,
  complexity: {
    time: "O(n²) with a matrix (O(V + E) with adjacency lists)",
    space: "O(n) visited + recursion",
  },
  mistakes: [
    [
      "Forgetting the visited[] array → infinite recursion on any cycle (0–1–0–1…).",
      "visited[] ভুলে যাওয়া → যেকোনো চক্রে অসীম রিকার্শন (0–1–0–1…)।",
    ],
    [
      "Deep recursion on 10⁵+ nodes → StackOverflowException in C#. Switch to an explicit Stack<int>.",
      "10⁵+ node-এ গভীর রিকার্শন → C#-এ StackOverflowException। নিজস্ব Stack<int> ব্যবহার করুন।",
    ],
    [
      "In directed graphs, 'visited' is not enough for cycle detection — you need an 'in current path' state too.",
      "Directed graph-এ চক্র খুঁজতে শুধু 'visited' যথেষ্ট নয় — 'বর্তমান পথে আছে' অবস্থাও লাগে।",
    ],
  ],
  followups: [
    [
      ["Iterative DFS?", "Iterative DFS?"],
      [
        "Push the start on a Stack<int>; loop: pop, skip if visited, mark, push all unvisited neighbors.",
        "শুরুর node Stack<int>-এ push; loop: pop, দেখা হলে বাদ, চিহ্ন দিন, সব না-দেখা প্রতিবেশী push।",
      ],
    ],
    [
      ["Another way to count groups?", "দল গোনার আরেক উপায়?"],
      [
        "Disjoint Set Union (pattern 35): union every edge, then count distinct roots.",
        "Disjoint Set Union (প্যাটার্ন ৩৫): প্রতিটি edge union করে আলাদা root গুনুন।",
      ],
    ],
  ],
  practice: [
    lc(547, "Number of Provinces", "Medium"),
    lc(200, "Number of Islands", "Medium"),
    lc(695, "Max Area of Island", "Medium"),
    lc(1971, "Find if Path Exists in Graph", "Easy"),
    lc(797, "All Paths From Source to Target", "Medium"),
    lc(417, "Pacific Atlantic Water Flow", "Medium"),
  ],
};

// -------------------------------------------------------- 34 Topological Sort
const TOPO_NODES = [
  { id: 0, x: 0, y: 1 },
  { id: 1, x: 1.3, y: 0 },
  { id: 2, x: 1.3, y: 2 },
  { id: 3, x: 2.6, y: 1 },
  { id: 4, x: 3.9, y: 1 },
];
const TOPO_EDGES = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [3, 4],
];
const topo = {
  id: 34,
  slug: "topological-sort",
  name: "Topological Sort",
  level: 3,
  problem: lc(210, "Course Schedule II", "Medium"),
  input: "numCourses = 5, prerequisites = [[1,0],[2,0],[3,1],[3,2],[4,3]]",
  expected: "[0,1,2,3,4]",
  idea: [
    "Topological sort puts tasks in an order where every task comes AFTER the tasks it depends on. Kahn's algorithm: count incoming arrows (in-degree) for each node. Nodes with 0 are ready → put them in a queue. Take one, 'finish' it, and remove its arrows; any node that drops to 0 becomes ready.",
    "Topological sort কাজগুলোকে এমন ক্রমে সাজায় যেখানে প্রতিটি কাজ তার নির্ভরশীল কাজগুলোর পরে আসে। Kahn's algorithm: প্রতিটি node-এ ঢোকা তীর (in-degree) গুনুন। যাদের 0, তারা প্রস্তুত → queue-তে রাখুন। একটি নিন, 'শেষ' করুন, তার তীরগুলো মুছুন; যে node 0-তে নামে সে প্রস্তুত।",
  ],
  analogy: [
    "Getting dressed: socks before shoes, shirt before tie. You can only put on something once everything it needs is already on.",
    "পোশাক পরা: জুতার আগে মোজা, টাইয়ের আগে শার্ট। যা লাগবে সব পরা হলে তবেই পরের জিনিস পরা যায়।",
  ],
  signals: [
    [
      "\"Prerequisites\", \"depends on\", \"must happen before\"",
      "\"পূর্বশর্ত\", \"নির্ভর করে\", \"আগে হতেই হবে\"",
    ],
    [
      "Build order, task scheduling, package install order",
      "Build ক্রম, কাজের সময়সূচি, package install ক্রম",
    ],
    [
      "Directed graph + \"is it possible?\" → cycle check",
      "Directed graph + \"সম্ভব কি?\" → চক্র যাচাই",
    ],
  ],
  code: cs(`
public int[] FindOrder(int numCourses, int[][] prerequisites)
{
    var graph = new List<int>[numCourses];
    var indegree = new int[numCourses];
    for (int i = 0; i < numCourses; i++) graph[i] = new List<int>();
    foreach (var p in prerequisites)
    {
        graph[p[1]].Add(p[0]); // p[1] must come before p[0]
        indegree[p[0]]++; //@build
    }
    var queue = new Queue<int>();
    for (int i = 0; i < numCourses; i++)
        if (indegree[i] == 0) queue.Enqueue(i); // no prerequisites = ready //@seed
    var order = new List<int>();
    while (queue.Count > 0)
    {
        int course = queue.Dequeue(); //@take
        order.Add(course);
        foreach (int next in graph[course])
            if (--indegree[next] == 0) queue.Enqueue(next); //@unlock
    }
    return order.Count == numCourses ? order.ToArray() : new int[0]; //@ret
}`),
  trace() {
    const n = 5;
    const pre = [
      [1, 0],
      [2, 0],
      [3, 1],
      [3, 2],
      [4, 3],
    ];
    const graph = Array.from({ length: n }, () => []);
    const indeg = new Array(n).fill(0);
    const r = recorder();
    const order = [];
    const q = [];
    const doneE = {};
    const P = (cur, extra = {}) => {
      const hi = {};
      order.forEach((c) => (hi[c] = "good"));
      q.forEach((c) => (hi[c] = "c0"));
      if (cur != null) hi[cur] = "active";
      return [
        Graph(
          TOPO_NODES.map((x) => ({ ...x, note: "in:" + indeg[x.id] })),
          TOPO_EDGES,
          {
            label: "courses  (arrow a → b: take a before b)",
            directed: true,
            hi,
            ehi: { ...doneE, ...extra },
          },
        ),
        A(indeg, { label: "indegree[course]", hi: cur != null ? { [cur]: "active" } : {} }),
        Queue(q, { label: "ready queue" }),
        Chips(order, { label: "order" }),
      ];
    };
    for (const [a, b] of pre) {
      graph[b].push(a);
      indeg[a]++;
    }
    r.step(
      "build",
      [
        "Build the graph: arrow b → a means 'b before a'. Count arrows coming INTO each course (in-degree).",
        "Graph বানাই: তীর b → a মানে 'a-র আগে b'। প্রতিটি কোর্সে ঢোকা তীর (in-degree) গুনি।",
      ],
      P(),
      { taken: 0 },
    );
    for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);
    r.step(
      "seed",
      [
        `Courses with in-degree 0 have no prerequisites → ready: [${q.join(", ")}].`,
        `যাদের in-degree 0, তাদের কোনো পূর্বশর্ত নেই → প্রস্তুত: [${q.join(", ")}]।`,
      ],
      P(),
      { taken: 0 },
    );
    while (q.length) {
      const c = q.shift();
      order.push(c);
      r.step(
        "take",
        [
          `Take course ${c} and add it to the order.`,
          `কোর্স ${c} নিই, order-এ যোগ করি।`,
        ],
        P(c),
        { taken: order.length },
      );
      for (const nx of graph[c]) {
        indeg[nx]--;
        const key = c + "-" + nx;
        doneE[key] = "dim";
        if (indeg[nx] === 0) q.push(nx);
        r.step(
          "unlock",
          [
            indeg[nx] === 0
              ? `Remove arrow ${c} → ${nx}. Course ${nx} now has 0 prerequisites left → it's ready!`
              : `Remove arrow ${c} → ${nx}. Course ${nx} still waits for ${indeg[nx]} more.`,
            indeg[nx] === 0
              ? `তীর ${c} → ${nx} মুছি। কোর্স ${nx}-এর আর কোনো পূর্বশর্ত নেই → প্রস্তুত!`
              : `তীর ${c} → ${nx} মুছি। কোর্স ${nx} আরও ${indeg[nx]}টির অপেক্ষায়।`,
          ],
          P(nx, { [key]: "active" }),
          { taken: order.length },
        );
      }
    }
    const ok = order.length === n;
    r.step(
      "ret",
      [
        ok
          ? `All ${n} courses ordered: [${order.join(", ")}]. (If some were left, there'd be a cycle → return [].)`
          : "Some courses never reached 0 → cycle → return [].",
        ok
          ? `সব ${n}টি কোর্স সাজানো: [${order.join(", ")}]। (কিছু বাকি থাকলে চক্র আছে → [] ফেরত।)`
          : "কিছু কোর্স কখনো 0-তে নামেনি → চক্র → [] ফেরত।",
      ],
      P(),
      { taken: order.length },
      JSON.stringify(ok ? order : []),
    );
    return { frames: r.frames, result: ok ? order : [] };
  },
  check: (x) => {
    if (x.length !== 5) return false;
    const at = {};
    x.forEach((c, i) => (at[c] = i));
    return TOPO_EDGES.every(([a, b]) => at[a] < at[b]);
  },
  complexity: {
    time: "O(V + E)",
    space: "O(V + E)",
  },
  mistakes: [
    [
      "Drawing the arrow the wrong way: [a, b] means b BEFORE a, so the edge is b → a.",
      "তীর উল্টো আঁকা: [a, b] মানে a-র আগে b, তাই edge হবে b → a।",
    ],
    [
      "Not checking order.Count == numCourses → returning a partial order when there is a cycle.",
      "order.Count == numCourses যাচাই না করা → চক্র থাকলেও অসম্পূর্ণ ক্রম ফেরত।",
    ],
    [
      "Expecting one unique answer — many valid orders can exist (here [0,2,1,3,4] is also fine).",
      "একটাই উত্তর আশা করা — অনেক বৈধ ক্রম থাকতে পারে (এখানে [0,2,1,3,4]-ও ঠিক)।",
    ],
  ],
  followups: [
    [
      ["DFS version?", "DFS সংস্করণ?"],
      [
        "Run DFS; when a node FINISHES, push it on a stack. Reverse of finish order = topological order. A node met again while 'in progress' means a cycle.",
        "DFS চালান; node শেষ হলে stack-এ push। শেষ হওয়ার উল্টো ক্রম = topological ক্রম। 'চলমান' অবস্থায় node আবার দেখা গেলে চক্র।",
      ],
    ],
    [
      ["Real .NET example?", "বাস্তব .NET উদাহরণ?"],
      [
        "MSBuild building projects in dependency order; DI containers resolving services that depend on other services.",
        "MSBuild নির্ভরতার ক্রমে project build করে; DI container অন্য service-এর উপর নির্ভরশীল service resolve করে।",
      ],
    ],
  ],
  practice: [
    lc(207, "Course Schedule", "Medium"),
    lc(210, "Course Schedule II", "Medium"),
    lc(1462, "Course Schedule IV", "Medium"),
    lc(310, "Minimum Height Trees", "Medium"),
    lc(269, "Alien Dictionary", "Hard"),
  ],
};

// ------------------------------------------------------ 35 Disjoint Set Union
const DSU_NODES = [
  { id: 1, x: 0, y: 0 },
  { id: 2, x: 1.5, y: 0 },
  { id: 3, x: 1.5, y: 1.5 },
  { id: 4, x: 0, y: 1.5 },
  { id: 5, x: 2.9, y: 0.75 },
];
const DSU_EDGES = [
  [1, 2],
  [2, 3],
  [3, 4],
  [1, 4],
  [1, 5],
];
const dsu = {
  id: 35,
  slug: "disjoint-set-union",
  name: "Disjoint Set Union",
  level: 3,
  problem: lc(684, "Redundant Connection", "Medium"),
  input: "edges = [[1,2],[2,3],[3,4],[1,4],[1,5]]",
  expected: "[1,4]",
  idea: [
    "Disjoint Set Union (Union-Find) keeps track of groups. Every node points to a parent; the top of the chain is the group's 'boss' (root). Find(x) = walk up to the boss. Union(a, b) = make one boss report to the other. If two nodes already have the SAME boss, connecting them makes a cycle.",
    "Disjoint Set Union (Union-Find) দলের হিসাব রাখে। প্রতিটি node একজন parent দেখায়; চেইনের শীর্ষে দলের 'বস' (root)। Find(x) = উপরে উঠে বস খোঁজা। Union(a, b) = এক বসকে অন্য বসের অধীনে দেওয়া। দুই node-এর বস আগেই একই হলে, তাদের যুক্ত করলে চক্র হয়।",
  ],
  analogy: [
    "Companies merging: each employee knows their manager. To check if two people work for the same company, follow managers up to the CEO and compare.",
    "কোম্পানি একীভূত হওয়া: প্রত্যেক কর্মী তার ম্যানেজারকে চেনে। দুজন একই কোম্পানির কিনা জানতে ম্যানেজার ধরে CEO পর্যন্ত উঠে তুলনা করুন।",
  ],
  signals: [
    [
      "\"Are these two connected?\" asked many times while edges are added",
      "edge যোগ হতে হতে বারবার \"এ দুটো কি যুক্ত?\" প্রশ্ন",
    ],
    [
      "Find the edge that creates a cycle, count groups",
      "যে edge চক্র তৈরি করে তা খোঁজা, দল গোনা",
    ],
    [
      "Kruskal's minimum spanning tree (pattern 37)",
      "Kruskal-এর minimum spanning tree (প্যাটার্ন ৩৭)",
    ],
  ],
  code: cs(`
public int[] FindRedundantConnection(int[][] edges)
{
    int n = edges.Length;
    var parent = new int[n + 1];
    for (int i = 0; i <= n; i++) parent[i] = i; // everyone is their own boss //@init

    int Find(int x)
    {
        while (parent[x] != x)
        {
            parent[x] = parent[parent[x]]; // path compression
            x = parent[x];
        }
        return x;
    }

    foreach (var e in edges)
    {
        int a = Find(e[0]), b = Find(e[1]); //@edge
        if (a == b) return e; // same boss already = cycle //@cycle
        parent[a] = b; // union: a's boss now reports to b //@union
    }
    return new int[0];
}`),
  trace() {
    const edges = DSU_EDGES;
    const n = edges.length;
    const parent = Array.from({ length: n + 1 }, (_, i) => i);
    const find = (x) => {
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
      }
      return x;
    };
    const r = recorder();
    const ehi = {};
    let answer = null;
    const P = (hiNodes = {}, extraE = {}) => {
      const hi = { ...hiNodes };
      const shown = edges.filter(([a, b]) => ehi[a + "-" + b] || extraE[a + "-" + b]);
      return [
        Graph(DSU_NODES, shown, {
          label: "edges added so far",
          hi,
          ehi: { ...ehi, ...extraE },
        }),
        A(parent.slice(1), {
          label: "parent[node]  (node → its boss)",
          idx: 1,
          hi: Object.fromEntries(
            parent
              .slice(1)
              .map((p, i) => [i, p === i + 1 ? "good" : undefined])
              .filter(([, v]) => v),
          ),
        }),
      ];
    };
    r.step(
      "init",
      [
        "At first every node is its own boss: parent[i] = i (green = a root).",
        "শুরুতে প্রত্যেকে নিজের বস: parent[i] = i (সবুজ = root)।",
      ],
      P(),
      {},
    );
    for (const [u, v] of edges) {
      const key = u + "-" + v;
      const a = find(u),
        b = find(v);
      r.step(
        "edge",
        [
          `Edge ${u}–${v}: Find(${u}) = ${a}, Find(${v}) = ${b}.`,
          `Edge ${u}–${v}: Find(${u}) = ${a}, Find(${v}) = ${b}।`,
        ],
        P({ [u]: "active", [v]: "active" }, { [key]: "active" }),
        { "Find(u)": a, "Find(v)": b },
      );
      if (a === b) {
        ehi[key] = "bad";
        answer = [u, v];
        r.step(
          "cycle",
          [
            `Both have boss ${a} → they're ALREADY connected. This edge closes a cycle → answer [${u},${v}].`,
            `দুজনেরই বস ${a} → আগেই যুক্ত। এই edge চক্র বানায় → উত্তর [${u},${v}]।`,
          ],
          P({ [u]: "bad", [v]: "bad" }),
          { "Find(u)": a, "Find(v)": b },
          JSON.stringify(answer),
        );
        break;
      }
      parent[a] = b;
      ehi[key] = "good";
      r.step(
        "union",
        [
          `Different bosses → union: parent[${a}] = ${b}. Groups merge.`,
          `ভিন্ন বস → union: parent[${a}] = ${b}। দুই দল এক হলো।`,
        ],
        P({ [a]: "c1", [b]: "good" }),
        { "Find(u)": a, "Find(v)": b },
      );
    }
    return { frames: r.frames, result: answer };
  },
  check: (x) => JSON.stringify(x) === "[1,4]",
  complexity: {
    time: "O(E · α(n)) ≈ O(E) — α is almost constant",
    space: "O(n)",
  },
  mistakes: [
    [
      "Union of the NODES (parent[u] = v) instead of their ROOTS (parent[Find(u)] = Find(v)) → groups break apart.",
      "Root নয়, node-এর union (parent[u] = v) → দল ভেঙে যায়।",
    ],
    [
      "No path compression / union by rank → chains get long and Find becomes O(n).",
      "Path compression / union by rank না থাকলে → চেইন লম্বা, Find হয় O(n)।",
    ],
    [
      "Off-by-one: nodes are 1..n here, so the array needs size n + 1.",
      "Off-by-one: এখানে node 1..n, তাই array-র আকার n + 1।",
    ],
  ],
  followups: [
    [
      ["Union by rank?", "Union by rank কী?"],
      [
        "Keep a rank (tree height) per root and attach the SHORTER tree under the taller one. With path compression, operations become nearly O(1).",
        "প্রতিটি root-এর rank (উচ্চতা) রাখুন, ছোট গাছকে বড় গাছের নিচে জুড়ুন। Path compression সহ প্রায় O(1)।",
      ],
    ],
    [
      ["DSU vs BFS/DFS for components?", "Component-এর জন্য DSU বনাম BFS/DFS?"],
      [
        "If the graph is fixed, BFS/DFS is fine. If edges keep ARRIVING and you're asked 'connected?' after each, DSU wins.",
        "Graph স্থির হলে BFS/DFS চলে। Edge একে একে আসতে থাকলে আর প্রতিবার 'যুক্ত?' জিজ্ঞাসা হলে DSU সেরা।",
      ],
    ],
  ],
  practice: [
    lc(684, "Redundant Connection", "Medium"),
    lc(547, "Number of Provinces", "Medium"),
    lc(990, "Satisfiability of Equality Equations", "Medium"),
    lc(721, "Accounts Merge", "Medium"),
    lc(1319, "Number of Operations to Make Network Connected", "Medium"),
  ],
};

export default [backtracking, bfs, dfs, topo, dsu];
