---
title: BFS Revision.
subtitle: just read.
date: '2026-12-03T11:38:21.714Z'
slug: bfs-revision
coverImage: >-
  https://cdn.hashnode.com/uploads/covers/6ad23a93c0d3083fbb6f37d3/da218a31-85d8-4c64-96e7-696898c8845a.jpg
---
# BFS kab lagana hai? (3 guiding questions)

Koi bhi problem dekho, pehle ye 3 sawaal poocho:

1. **Kya har move/edge ka cost equal hai?**\
   (unweighted ya 1 hi cost) → BFS.\
   Cost 0/1 hai → 0-1 BFS.\
   Alag-alag weights → Dijkstra.
2. **Node = kya hai? Sirf position, ya (position + extra info)?** Grid cell, string, `(node, mask)`, `(node, stops)`.
3. **Start kahan se hai, aur answer kab milta hai?** Single source ya multi-source? Answer "first time target reach hua" ya "kitne levels lage"?

> **Core idea:** BFS nodes ko **distance ke order** me process karta hai (pehle dist 0, phir 1, phir 2...). Isliye unweighted graph me **jab node pehli baar discover hota hai, wahi uski shortest distance hai.**

---

# Correct order

1. `src` ko queue me daalo, `dist[src] = 0` (ya `visited[src] = true`)
2. `while (!q.empty())`
3. `q` se front pop karo (`node`)
   - `node` ke neighbours iterate karo
   - agar neighbour **unvisited** hai → **abhi usi waqt** visited mark karo, `dist` set karo, queue me daalo

> **Dijkstra se sabse bada difference:**
>
> - Dijkstra: node **pop hone par** finalize hota hai
> - BFS: node **push karte waqt** visited mark karo, kyunki pehli baar discover hona hi shortest hai

---

# Template 1: Standard BFS (shortest distance)

```cpp
#include <bits/stdc++.h>
using namespace std;

// adj[u] = {v1, v2, ...}
vector<int> bfs(int n, int src, vector<vector<int>>& adj) {
    vector<int> dist(n, -1);   // -1 = unvisited (visited[] ki zarurat nahi)
    queue<int> q;

    dist[src] = 0;
    q.push(src);

    while (!q.empty()) {
        int node = q.front();
        q.pop();

        for (int nbr : adj[node]) {
            if (dist[nbr] != -1) continue;   // already discovered

            dist[nbr] = dist[node] + 1;      // mark at PUSH time
            q.push(nbr);
        }
    }
    return dist;
}
```

---

# Template 2: Level-by-level BFS

Jab problem me **"minimum steps / minutes / levels / rounds"** aaye, ya har level pe kuch karna ho:

```cpp
int level = 0;
q.push(src);
visited[src] = true;

while (!q.empty()) {
    int sz = q.size();          // IMPORTANT: size pehle snapshot lo

    while (sz--) {
        int node = q.front();
        q.pop();

        // if (node == target) return level;

        for (int nbr : adj[node]) {
            if (visited[nbr]) continue;
            visited[nbr] = true;
            q.push(nbr);
        }
    }
    level++;                    // ek poora level khatam
}
```

Visualization :

```Mermaid
graph LR
    A --- B
    A --- C
    C --- D
    B --- D
    D --- F
    E --- F
    C --- E
```

```mermaid
flowchart LR
    L0["LEVEL 0<br/><b>Queue: [A]</b><br/>Process: A<br/>Discover: B, C"]

    L1["LEVEL 1<br/><b>Queue: [B, C]</b><br/>Process: B, C<br/>Discover: D, E"]

    L2["LEVEL 2<br/><b>Queue: [D, E]</b><br/>Process: D, E<br/>Discover: F"]

    L3["LEVEL 3<br/><b>Queue: [F]</b><br/>Process: F<br/>Discover: none"]

    END(["Queue empty<br/>BFS complete"])

    L0 -->|"level++"| L1
    L1 -->|"level++"| L2
    L2 -->|"level++"| L3
    L3 --> END

    classDef level fill:#172033,stroke:#60a5fa,color:#ffffff,stroke-width:2px;
    classDef finish fill:#14532d,stroke:#4ade80,color:#ffffff,stroke-width:2px;

    class L0,L1,L2,L3 level;
    class END finish;
```

> `q.size()` ko loop condition me directly mat likho (`for i < q.size()`), kyunki loop ke andar queue badhti rehti hai.

---

# Template 3: Grid BFS (implicit graph)

Grid me edges explicitly nahi hote, 4 directions hi neighbours hain.

```cpp
int dr[] = {-1, 1, 0, 0};
int dc[] = {0, 0, -1, 1};

int bfsGrid(vector<vector<int>>& grid, int sr, int sc, int tr, int tc) {
    int R = grid.size(), C = grid[0].size();
    vector<vector<int>> dist(R, vector<int>(C, -1));
    queue<pair<int,int>> q;

    dist[sr][sc] = 0;
    q.push({sr, sc});

    while (!q.empty()) {
        auto [r, c] = q.front();
        q.pop();

        if (r == tr && c == tc) return dist[r][c];

        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];

            if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;  // bounds
            if (grid[nr][nc] == 1) continue;                       // wall
            if (dist[nr][nc] != -1) continue;                      // visited

            dist[nr][nc] = dist[r][c] + 1;
            q.push({nr, nc});
        }
    }
    return -1;
}
```

8 directions chahiye toh `dr`/`dc` me 8 entries daal do. Baaki code same.

---

# Template 4: Multi-Source BFS

Ek se zyada starting points **ek saath** time 0 pe. Trick: **saare sources pehle queue me daal do**, phir normal BFS.

```cpp
queue<pair<int,int>> q;
vector<vector<int>> dist(R, vector<int>(C, -1));

for (int i = 0; i < R; i++)
    for (int j = 0; j < C; j++)
        if (grid[i][j] == SOURCE) {
            dist[i][j] = 0;
            q.push({i, j});
        }

// ab Template 3 wala BFS loop as it is
```

Examples: Rotting Oranges, 01 Matrix, Walls and Gates, Map of Highest Peak.

> **Soch:** "Har cell ke liye nearest X kitna door hai?" → **reverse soch**: har cell se X dhundhne ki jagah, saare X se ek saath BFS chalao.

---

# Template 5: 0-1 BFS (edge weight 0 ya 1)

Dijkstra ki zarurat nahi, `deque` kaafi hai: weight 0 → **front**, weight 1 → **back**.

```cpp
vector<int> dist(n, INT_MAX);
deque<int> dq;

dist[src] = 0;
dq.push_front(src);

while (!dq.empty()) {
    int u = dq.front();
    dq.pop_front();

    for (auto [v, w] : adj[u]) {          // w is 0 or 1
        if (dist[u] + w < dist[v]) {
            dist[v] = dist[u] + w;
            if (w == 0) dq.push_front(v);
            else        dq.push_back(v);
        }
    }
}
```

Example: grid me "same direction me jao = free, direction badlo = cost 1" (Minimum Obstacle Removal, Min Cost to Make Valid Path).

---

# Template 6: State Expansion BFS

Jab sirf position se kaam nahi chalta, **state me extra info add karo**. `visited` bhi us state ke hisaab se banega.

```cpp
// state = (node, mask)  -> Shortest Path Visiting All Nodes
vector<vector<bool>> vis(n, vector<bool>(1 << n, false));
queue<tuple<int,int,int>> q;   // node, mask, steps

for (int i = 0; i < n; i++) {
    vis[i][1 << i] = true;
    q.push({i, 1 << i, 0});
}

while (!q.empty()) {
    auto [node, mask, steps] = q.front();
    q.pop();

    if (mask == (1 << n) - 1) return steps;

    for (int nbr : adj[node]) {
        int nmask = mask | (1 << nbr);
        if (vis[nbr][nmask]) continue;
        vis[nbr][nmask] = true;
        q.push({nbr, nmask, steps + 1});
    }
}
```

Common states: `(node, mask)`, `(node, keys)`, `(r, c, obstacles_removed)`, `(node, stops)`, `(r, c, direction)`.

> **Rule:** Agar do alag situations me same node pe pahunchne ka matlab alag hai, toh wo extra info **state ka hissa** hai.

---

# Template 7: Implicit Graph (strings / numbers as nodes)

Graph diya nahi hota, **neighbours khud generate karne hote hain**.

```cpp
// Word Ladder style
unordered_set<string> dict(words.begin(), words.end());
queue<pair<string,int>> q;
q.push({beginWord, 1});
dict.erase(beginWord);                    // erase = visited mark

while (!q.empty()) {
    auto [word, steps] = q.front();
    q.pop();
    if (word == endWord) return steps;

    for (int i = 0; i < word.size(); i++) {
        char orig = word[i];
        for (char ch = 'a'; ch <= 'z'; ch++) {
            word[i] = ch;
            if (dict.count(word)) {
                dict.erase(word);         // mark visited at push time
                q.push({word, steps + 1});
            }
        }
        word[i] = orig;                   // restore
    }
}
```

Examples: Word Ladder, Open the Lock, Minimum Genetic Mutation, Sliding Puzzle, Perfect Squares, Jump Game IV.

---

# Template 8: Parent Tracking (path reconstruct)

```cpp
vector<int> parent(n, -1);
// BFS me: jab nbr discover ho
parent[nbr] = node;

// Path nikalna
vector<int> path;
for (int cur = target; cur != -1; cur = parent[cur])
    path.push_back(cur);
reverse(path.begin(), path.end());
// agar dist[target] == -1 to path exist hi nahi karta
```

---

# Template 9: Topological Sort (Kahn's BFS)

```cpp
vector<int> indeg(n, 0);
for (int u = 0; u < n; u++)
    for (int v : adj[u]) indeg[v]++;

queue<int> q;
for (int i = 0; i < n; i++)
    if (indeg[i] == 0) q.push(i);

vector<int> order;
while (!q.empty()) {
    int u = q.front();
    q.pop();
    order.push_back(u);

    for (int v : adj[u])
        if (--indeg[v] == 0) q.push(v);
}

if ((int)order.size() != n) { /* cycle hai, valid ordering nahi */ }
```

Examples: Course Schedule I/II, Alien Dictionary, Parallel Courses, Find All Possible Recipes.

---

# Template 10: Bipartite Check (BFS coloring)

```cpp
vector<int> color(n, -1);
for (int s = 0; s < n; s++) {          // disconnected graph handle
    if (color[s] != -1) continue;
    queue<int> q;
    q.push(s);
    color[s] = 0;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (color[v] == -1) {
                color[v] = 1 - color[u];
                q.push(v);
            } else if (color[v] == color[u]) {
                return false;          // odd cycle
            }
        }
    }
}
return true;
```

---

# Template 11: Bidirectional BFS (optimization)

Source aur target dono se ek saath BFS, **chhoti frontier ko expand karo**, jab dono meet karein toh answer. Word Ladder jaise bade search space me kaam aata hai. Tree me BFS (level order, right-side view, zigzag) alag topic hai, wahan Template 2 hi use hota hai.

---

# Trigger Table

| Problem me ye dikhe | Kya lagana hai |
| --- | --- |
| "minimum steps / moves / jumps", unweighted | Standard BFS (T1) |
| "minimum time / minutes / rounds" jahan sab ek saath spread hote hain | Multi-source + level BFS (T2 + T4) |
| "nearest X from every cell" | Multi-source BFS (T4) |
| Grid + shortest path | Grid BFS (T3) |
| Edge cost sirf 0 ya 1 | 0-1 BFS (T5) |
| "with at most K stops / keys / removals / coupons" | State expansion (T6) |
| Word/string/number transform, "ek step me ek change" | Implicit graph BFS (T7) |
| "actual path print karo" | Parent array (T8) |
| "order of tasks", "prerequisites", "cycle in directed graph" | Kahn's (T9) |
| "2 groups me divide ho sakta hai?" | Bipartite BFS (T10) |
| Bahut bada search space, source + target dono known | Bidirectional BFS (T11) |
| Weights alag-alag (2, 5, 7...) | **BFS nahi, Dijkstra** |
| Negative weights | **Bellman-Ford** |

---

# Common Mistakes

1. **Visited pop pe mark karna.** Ek hi node queue me kai baar chala jaata hai, TLE/MLE. BFS me hamesha **push pe** mark karo.
2. **Source ko visited mark karna bhool jaana.** Source wapas queue me aa jaata hai.
3. **Level BFS me** `q.size()` **snapshot na lena.** Levels mix ho jaate hain.
4. **Weighted graph pe BFS.** Fewest edges ≠ least weight.
5. **Grid bounds check order.** Pehle bounds check, phir `grid[nr][nc]` access. Ulta kiya toh out-of-bounds.
6. **State me dimension miss karna.** `visited[node]` kaafi nahi hota jab `(node, mask)` chahiye.
7. **Disconnected graph.** Components ya bipartite jaise problems me har unvisited node se BFS chalao.
8. **Multi-source me sources ek-ek karke BFS chalana.** Saare sources pehle queue me daalo, ek hi BFS.
9. **Shortest path ke liye DFS.** DFS shortest path guarantee nahi deta, BFS deta hai.
10. **Early exit miss karna.** Target mil gaya toh turant return karo.

---

# BFS vs Dijkstra

|  | BFS | Dijkstra |
| --- | --- | --- |
| Data structure | `queue` | `priority_queue` |
| Weights | Unweighted / equal | Non-negative, any |
| Visited mark | **Push** time | **Pop** time (finalize) |
| Complexity | O(V + E) | O((V + E) log V) |

> BFS = Dijkstra jab sab weights 1 ho. Queue khud hi sorted order maintain karta hai, isliye heap ki zarurat nahi.

---

# Complete BFS Interview Checklist

Agar tumhe ye sab aata hai, toh BFS 100% locked hai:

1. Standard Template (`dist = -1`, mark at push time)
2. Level-by-level (`sz = q.size()` snapshot)
3. Grid BFS (4/8 directions, bounds, walls)
4. Multi-Source BFS (saare sources pehle push)
5. 0-1 BFS (`deque`)
6. State Expansion (`(node, mask)`, `(node, stops)`, `(r, c, removals)`)
7. Implicit Graph (Word Ladder, Open the Lock)
8. Parent Tracking (path reconstruct)
9. Kahn's Topological Sort + cycle detection
10. Bipartite Coloring
11. Bidirectional BFS

---

# Practice Order (LeetCode)

1. Binary Tree Level Order Traversal (T2 warm-up)
2. Number of Islands, Flood Fill (T3)
3. Rotting Oranges, 01 Matrix (T4)
4. Shortest Path in Binary Matrix (T3 + 8 directions)
5. Word Ladder, Open the Lock (T7)
6. Course Schedule I/II (T9)
7. Is Graph Bipartite? (T10)
8. Minimum Obstacle Removal (T5)
9. Shortest Path Visiting All Nodes (T6)
10. Shortest Path in Grid with Obstacles Elimination (T6)
