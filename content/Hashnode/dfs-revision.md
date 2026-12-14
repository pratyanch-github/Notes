---
title: DFS Revision
date: '2026-12-03T18:59:14.430Z'
slug: dfs-revision
coverImage: >-
  https://cdn.hashnode.com/uploads/covers/6ad23a93c0d3083fbb6f37d3/c21024c9-e516-4dfb-92a1-54edf6be1fa9.jpg
---
# DFS kab lagana hai? (3 guiding questions)

Koi bhi problem dekho, pehle ye 3 sawaal poocho:

1. **Mujhe kya chahiye: sirf "reachable / connected hai ya nahi", ya saare possible paths / combinations?** Reachability, components, cycle → normal DFS (visited permanent). Saare paths / choices → backtracking (visited **undo** hota hai).
2. **Answer kahan banta hai: subtree/component ke aggregate me, ya path ke upar chalte-chalte?** Aggregate (height, sum, diameter) → **return value** DFS (bottom-up). Path ki state (current sum, max so far) → **parameter passing** DFS (top-down).
3. **State kya hai, aur visited kis type ka hai?** Permanent (`vis[]`), path-specific (undo on return), ya 3-state (unvisited / in-stack / done) cycle detection ke liye.

> **Core idea:** DFS ek branch ko **end tak** explore karta hai, phir wapas aata hai. Isliye ye "structure" nikalne me best hai: components, cycles, topological order, ancestors, subtree info. **Shortest path ke liye DFS nahi, BFS/Dijkstra.**

---

# Correct order

1. Node pe **enter** karte hi `visited[node] = true`
2. (Pre-order kaam: yahan node ka apna kaam, ya path me add karna)
3. `node` ke neighbours iterate karo → unvisited ho toh `dfs(nbr)`
4. (Post-order kaam: children ke results combine karo, return karo)

> **BFS se difference:**
>
> - BFS: **push karte waqt** visited mark (kyunki pehli baar discover = shortest)
> - Recursive DFS: **function ke start me** mark
> - Iterative DFS (stack): **pop karte waqt** mark

---

# Template 1: Standard DFS (reachability)

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> adj;
vector<bool> vis;

void dfs(int node) {
    vis[node] = true;

    for (int nbr : adj[node]) {
        if (vis[nbr]) continue;
        dfs(nbr);
    }
}
```

**Path find karna (src → target):** bool return karo aur path vector rakho.

```cpp
bool dfs(int node, int target, vector<int>& path) {
    vis[node] = true;
    path.push_back(node);

    if (node == target) return true;

    for (int nbr : adj[node]) {
        if (vis[nbr]) continue;
        if (dfs(nbr, target, path)) return true;   // mil gaya, upar propagate
    }

    path.pop_back();                               // is branch me nahi mila
    return false;
}
```

**Disconnected graph:** har unvisited node se DFS chalao.

```cpp
for (int i = 0; i < n; i++)
    if (!vis[i]) { dfs(i); components++; }
```

---

# Template 2: Grid DFS (components / area / flood fill)

```cpp
int dr[] = {-1, 1, 0, 0};
int dc[] = {0, 0, -1, 1};

int R, C;
vector<vector<int>> grid;
vector<vector<bool>> vis;

int dfs(int r, int c) {
    if (r < 0 || r >= R || c < 0 || c >= C) return 0;   // bounds PEHLE
    if (grid[r][c] == 0 || vis[r][c]) return 0;         // water / visited

    vis[r][c] = true;
    int area = 1;
    for (int d = 0; d < 4; d++)
        area += dfs(r + dr[d], c + dc[d]);
    return area;
}

// main: Number of Islands + Max Area of Island
int islands = 0, best = 0;
for (int i = 0; i < R; i++)
    for (int j = 0; j < C; j++)
        if (grid[i][j] == 1 && !vis[i][j]) {
            islands++;
            best = max(best, dfs(i, j));
        }
```

> **Reverse soch (border se DFS):** "Kaun si cells border se connect NAHI hain?" (Surrounded Regions) ya "kaun si cells dono oceans tak pahunch sakti hain?" (Pacific Atlantic) → har cell se DFS mat chalao. **Border cells se DFS chalao**, jo reach hue wo special hain, baaki sab answer.

---

# Template 3: Iterative DFS (explicit stack)

Jab recursion depth bahut zyada ho (chain graph, 1e5+ nodes), recursion stack overflow kar sakta hai.

```cpp
void dfsIter(int src, vector<vector<int>>& adj, vector<bool>& vis) {
    stack<int> st;
    st.push(src);

    while (!st.empty()) {
        int node = st.top();
        st.pop();

        if (vis[node]) continue;     // POP pe mark (BFS ke ulta)
        vis[node] = true;

        for (int nbr : adj[node])
            if (!vis[nbr]) st.push(nbr);
    }
}
```

> Recursive wale order se bilkul same order chahiye toh neighbours ko **reverse order** me push karo.

---

# Template 4: Tree / Subtree DFS (top-down vs bottom-up)

Do style hain, dono pehchano:

| Style | Info kidhar jaati hai | Example |
| --- | --- | --- |
| **Top-down** | Parameter se neeche | Good Nodes (`maxSoFar`), Path Sum (`remaining`) |
| **Bottom-up** | Return value se upar | Height, Subtree Sum, Diameter |

**Bottom-up + global answer (Diameter / Max Path Sum type):**

```cpp
int ans = 0;

int dfs(int u, int parent) {
    int best1 = 0, best2 = 0;           // do sabse badi child heights

    for (int v : adj[u]) {
        if (v == parent) continue;
        int h = dfs(v, u) + 1;
        if (h > best1)      { best2 = best1; best1 = h; }
        else if (h > best2) best2 = h;
    }

    ans = max(ans, best1 + best2);      // path jo u se "mud" sakta hai (dono taraf)
    return best1;                       // parent ko sirf EK taraf ka path de sakte ho
}
```

> **Golden rule:** Return value = **ek taraf** ka best (parent ke saath extend ho sake). Global answer = **dono taraf** ka best (u pe path khatam). Max Path Sum me bhi yehi, bas negative child ko `max(0, child)` se ignore karo.

---

# Template 5: Cycle Detection

**Undirected (parent track karo):**

```cpp
bool dfs(int u, int p) {
    vis[u] = true;
    for (int v : adj[u]) {
        if (v == p) continue;            // jis edge se aaye, usse wapas mat jao
        if (vis[v]) return true;         // koi aur visited node mila = cycle
        if (dfs(v, u)) return true;
    }
    return false;
}
```

**Directed (3 state):** `0 = unvisited, 1 = abhi recursion stack me, 2 = done`

```cpp
vector<int> state(n, 0);

bool dfs(int u) {
    state[u] = 1;
    for (int v : adj[u]) {
        if (state[v] == 1) return true;           // back edge = cycle
        if (state[v] == 0 && dfs(v)) return true;
    }
    state[u] = 2;
    return false;
}
```

> Directed me sirf `vis[]` kaafi nahi. Diamond shape (A→B, A→C, B→D, C→D) me D do baar visited milega par cycle nahi hai. **"Abhi stack me hai" vs "pehle nipta chuka"** ka farak 3 state se aata hai.

---

# Template 6: Topological Sort (DFS post-order)

```cpp
vector<int> state(n, 0), order;
bool hasCycle = false;

void dfs(int u) {
    state[u] = 1;
    for (int v : adj[u]) {
        if (state[v] == 1) { hasCycle = true; return; }
        if (state[v] == 0) dfs(v);
    }
    state[u] = 2;
    order.push_back(u);                 // POST-order: sab children nipta ke
}

for (int i = 0; i < n; i++)
    if (state[i] == 0) dfs(i);

reverse(order.begin(), order.end());    // ye topological order hai
// hasCycle == true to valid order exist nahi karta
```

Examples: Course Schedule I/II, Alien Dictionary. (BFS wala Kahn's alternate hai, dono aane chahiye.)

---

# Template 7: Backtracking (choose → explore → un-choose)

Jab **saare possibilities** generate karni hon. Yahan visited/path **undo** hota hai.

```cpp
vector<vector<int>> ans;
vector<int> path;

void backtrack(int start, vector<int>& nums) {
    ans.push_back(path);                       // Subsets: har node ek valid answer

    for (int i = start; i < nums.size(); i++) {
        if (i > start && nums[i] == nums[i - 1]) continue;  // duplicates skip (sorted array)

        path.push_back(nums[i]);               // choose
        backtrack(i + 1, nums);                // explore
        path.pop_back();                       // un-choose
    }
}
```

**Grid backtracking (Word Search):**

```cpp
bool dfs(int r, int c, int i) {
    if (i == word.size()) return true;
    if (r < 0 || r >= R || c < 0 || c >= C || board[r][c] != word[i]) return false;

    char tmp = board[r][c];
    board[r][c] = '#';                         // mark (choose)

    bool found = dfs(r+1,c,i+1) || dfs(r-1,c,i+1) || dfs(r,c+1,i+1) || dfs(r,c-1,i+1);

    board[r][c] = tmp;                         // restore (un-choose)
    return found;
}
```

Variants me bas ye badalta hai:

| Problem | Next call | Extra |
| --- | --- | --- |
| Subsets / Combinations | `i + 1` | koi nahi |
| Combination Sum (reuse allowed) | `i` | remaining target |
| Permutations | `0` se loop | `used[]` array, undo karna |
| N-Queens | next row | col / diag sets |
| Generate Parentheses | open, close count | `open < n`, `close < open` pruning |

> **Pruning = speed.** Invalid branch ko jitna jaldi kaato utna better.

---

# Template 8: DFS + Memoization

Jab DFS me **same state baar-baar aa rahi ho** aur graph me cycle na ho (DAG ya strictly increasing type).

```cpp
// Longest Increasing Path in Matrix
vector<vector<int>> memo;   // 0 = not computed

int dfs(int r, int c) {
    if (memo[r][c] != 0) return memo[r][c];

    int best = 1;
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
        if (matrix[nr][nc] <= matrix[r][c]) continue;   // strictly increasing = no cycle
        best = max(best, 1 + dfs(nr, nc));
    }
    return memo[r][c] = best;
}
```

> Ye wahi top-down DP hai jo tum kar rahe ho, bas state `(r, c)` hai. **Cycle ho sakti ho toh memo galat/infinite** ho jaata hai.

---

# Template 9: Entry/Low time (Bridges, Articulation Points)

```cpp
int timer = 0;
vector<int> tin, low;                    // tin = 0 matlab unvisited
vector<vector<int>> bridges;

void dfs(int u, int p) {
    tin[u] = low[u] = ++timer;

    for (int v : adj[u]) {
        if (v == p) continue;
        if (tin[v]) {                    // back edge
            low[u] = min(low[u], tin[v]);
        } else {
            dfs(v, u);
            low[u] = min(low[u], low[v]);
            if (low[v] > tin[u])         // v ke subtree se u ke upar jaane ka koi raasta nahi
                bridges.push_back({u, v});
        }
    }
}
```

Example: Critical Connections in a Network. Articulation point me condition `low[v] >= tin[u]` hoti hai (root ke liye alag handle).

---

# Template 10: SCC (Kosaraju)

```cpp
vector<int> order, comp(n, -1);

void dfs1(int u) {                       // original graph, finish order nikalo
    vis[u] = true;
    for (int v : adj[u]) if (!vis[v]) dfs1(v);
    order.push_back(u);
}

void dfs2(int u, int id) {               // REVERSED graph
    comp[u] = id;
    for (int v : radj[u]) if (comp[v] == -1) dfs2(v, id);
}

for (int i = 0; i < n; i++) if (!vis[i]) dfs1(i);
reverse(order.begin(), order.end());

int cnt = 0;
for (int u : order)
    if (comp[u] == -1) dfs2(u, cnt++);
```

Interview me rare hai, par "mutually reachable groups" dikhe toh yaad aana chahiye.

---

# Trigger Table

| Problem me ye dikhe | Kya lagana hai |
| --- | --- |
| "path exists?", "reachable?", "connected?" | Standard DFS (T1) |
| "number of islands / provinces / components", "max area" | Components + Grid DFS (T1/T2) |
| "border se connected nahi", "dono oceans tak" | Border se reverse DFS (T2) |
| Bahut deep chain, stack overflow ka dar | Iterative DFS (T3) |
| "height / diameter / subtree sum / max path sum" | Bottom-up tree DFS (T4) |
| "root-to-leaf path sum", "good nodes" | Top-down tree DFS (T4) |
| "cycle detect" (undirected) | Parent track (T5) |
| "cycle detect" (directed), "Course Schedule" | 3-state DFS (T5) |
| "order of tasks / prerequisites" | Post-order topo sort (T6) |
| "saare subsets / permutations / combinations / arrangements" | Backtracking (T7) |
| "Word Search", "N-Queens", "Sudoku", "generate parentheses" | Backtracking + pruning (T7) |
| "longest path in DAG/matrix", "count paths", overlapping states | DFS + memo (T8) |
| "critical connections / bridges / articulation points" | tin/low (T9) |
| "mutually reachable groups" | SCC (T10) |
| "minimum steps", unweighted shortest path | **DFS nahi, BFS** |
| Weighted shortest path | **DFS nahi, Dijkstra** |

---

# Common Mistakes

1. **Graph me visited mark nahi kiya.** Cycle hui toh infinite recursion.
2. **Backtracking me undo bhool gaye** (`pop_back()` / cell restore). Next branch me purani state leak hoti hai.
3. **Graph traversal me visited undo kar diya.** Har node baar-baar explore hoga, exponential TLE. **Permanent vs path-specific** ka farak yaad rakho.
4. **Undirected cycle me parent skip bhoolna.** Har edge cycle lagegi.
5. **Directed cycle me sirf** `vis[]` **use karna.** Diamond pe false positive. 3-state lagao.
6. **Grid me bounds check baad me.** Pehle bounds, phir `grid[r][c]` access.
7. **Return vs global answer confuse karna.** Diameter / Max Path Sum me return ek taraf ka, update dono taraf ka.
8. **Duplicates handle na karna.** Pehle `sort`, phir `i > start && a[i] == a[i-1]` skip.
9. **Cyclic graph pe memoization.** Memo sirf tab jab dependency DAG ho.
10. **Shortest path ke liye DFS.** Pehli baar mila path shortest nahi hota. BFS use karo.
11. **Disconnected graph.** Har unvisited node se DFS chalao.
12. **Path ko by value pass karna.** `vector<int>& path` reference lo, `ans.push_back(path)` khud copy bana leta hai.

---

# DFS vs BFS

|  | DFS | BFS |
| --- | --- | --- |
| Data structure | Recursion / `stack` | `queue` |
| Shortest path (unweighted) | Guarantee nahi | Guarantee hai |
| Space | O(depth) | O(width) |
| Visited mark | Entry pe (recursive) | Push pe |
| Best for | Components, cycles, topo order, all paths, subtree info | Min steps, levels, nearest |
| Complexity | O(V + E) | O(V + E) |

> Ek line me: **"Kitne kam steps me?" → BFS. "Kya-kya possible hai / kaisa structure hai?" → DFS.**

---

# Complete DFS Interview Checklist

Agar tumhe ye sab aata hai, toh DFS 100% locked hai:

1. Standard recursive DFS + visited + path find (T1)
2. Grid DFS: components, area, border se reverse DFS (T2)
3. Iterative DFS (stack, pop pe mark) (T3)
4. Tree DFS: top-down vs bottom-up, return vs global answer (T4)
5. Cycle detection: undirected (parent) + directed (3-state) (T5)
6. Topological sort via post-order (T6)
7. Backtracking: choose-explore-unchoose, duplicates skip, pruning (T7)
8. DFS + memoization (T8)
9. Bridges with `tin/low` (T9)
10. SCC with Kosaraju (T10)

---

# Practice Order (LeetCode)

1. Number of Islands, Max Area of Island (T2)
2. Flood Fill, Surrounded Regions, Pacific Atlantic Water Flow (T2 reverse DFS)
3. Find if Path Exists in Graph, Number of Provinces (T1)
4. Clone Graph (T1 + map)
5. Maximum Depth, Diameter of Binary Tree, Binary Tree Maximum Path Sum (T4)
6. Count Good Nodes, Path Sum II (T4 top-down + path)
7. Course Schedule (T5 directed), Graph Valid Tree (T5 undirected)
8. Course Schedule II, Alien Dictionary (T6)
9. Subsets, Subsets II, Permutations, Combination Sum (T7)
10. Word Search, N-Queens, Generate Parentheses (T7 + pruning)
11. Longest Increasing Path in a Matrix (T8)
12. Critical Connections in a Network (T9)

Pehle 1-10 tak pakka karo, 11-12 baad me. T9 aur T10 interview me kam aate hain, par 15-20 LPA ke liye T9 ek baar dekh lena.

Chahiye toh isko Doc me bana du taaki save/share kar sako, ya T7 (backtracking) pe 2-3 solved problems ke saath deep dive kar dun? Backtracking me sabse zyada log atakte hain.
