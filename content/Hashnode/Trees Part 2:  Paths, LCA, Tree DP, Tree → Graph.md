# Trees Part 2: Paths, LCA, Tree DP, Tree → Graph

# Kab kaunsa? (3 guiding questions)

1. **Path kaisa hai?** Root → leaf, root se kisi bhi node tak, ya **any → any (beech me mud sakta hai)**? Har shape ka alag technique hai.
2. **Do nodes ke beech ka relation hai?** (ancestor, distance, kisi node se failna) → **LCA** (node return karo) ya **tree ko graph bana do** (parent map) aur BFS.
3. **Har node pe ek se zyada tarah ka answer chahiye?** (lo/skip, camera hai/nahi, direction) → **Tree DP**, tuple return.

> **Core idea:** Part 1 me info ek direction me behti thi. Part 2 me **do directions ya do nodes ka relation** aata hai. Isliye ya toh bottom-up me **global answer** rakhte hain, ya **parent ka rasta** bhi khol dete hain (graph), ya path ko **undo** karte hue chalte hain.

---

# Tree ka Naksha (Part 2 level)

| Sawaal | Technique | Examples |
| --- | --- | --- |
| Root → leaf saare paths | Top-down + **backtracking** (push/pop) | Path Sum II, Binary Tree Paths |
| Downward path, **kisi bhi node se shuru** | **Prefix sum + hashmap** (DFS me undo) | Path Sum III |
| **Any → any** path ka max/longest | Bottom-up + **global** | Max Path Sum, Longest Univalue Path |
| Ancestor / common ancestor | Bottom-up, **node return** | LCA, LCA of Deepest Leaves |
| Ek node se distance / spread | **Tree → graph** + BFS | Distance K, Amount of Time to Infect |
| Per-node choices | **Tree DP tuple** | House Robber III, Cameras, Longest ZigZag |
| Subtree ki pehchaan | Serialize + hashmap | Find Duplicate Subtrees |

---

# Hidden kaise pehchanein

| Problem | Asli structure |
| --- | --- |
| **Path Sum III** | **Subarray Sum Equals K** ka tree version (prefix sum + hashmap) |
| **Max Path Sum** | Diameter + **Kadane** (`max(0, child)`) |
| Longest Univalue Path | Diameter + equal-value condition |
| **Amount of Time to Infect** | **BFS levels** on tree-as-graph |
| All Nodes Distance K | Graph conversion (parent edge chahiye) |
| LCA of Deepest Leaves | Bottom-up `{depth, node}` return |
| Longest ZigZag Path | Tree DP, **direction state** |
| Find Duplicate Subtrees | Subtree ko **string signature** banao |

**Signals:**

1. "**Kisi bhi node se shuru**, neeche ki taraf path, sum = K" → prefix + hashmap
2. "**Maximum/longest path**" (turn allowed) → bottom-up + global
3. "**Ancestor**", "common", "lowest" → LCA recursion
4. "**Target node se K door**", "kitne time me sab tak pahunchega" → graph + BFS
5. "Har node ke liye do-teen options" → tuple

---

# Template 1: Root → leaf saare paths (backtracking)

```cpp
vector<vector<int>> res;
vector<int> path;

void dfs(TreeNode* node, int remaining) {
    if (!node) return;
    path.push_back(node->val);                       // choose
    remaining -= node->val;

    if (!node->left && !node->right && remaining == 0)
        res.push_back(path);                         // push_back copy bana leta hai

    dfs(node->left, remaining);
    dfs(node->right, remaining);
    path.pop_back();                                 // un-choose (har raaste se yahin aayega)
}
```

> **DFS notes ka T7 (choose-explore-unchoose) yahi hai**, bas "choices" left/right hain. `return` beech me mat likhna, warna `pop_back` skip ho jaayega.

---

# Template 2: Path Sum III (prefix sum + hashmap + undo)

Path **kisi bhi node se shuru**, neeche ki taraf, sum `target`. Root se current node tak ka rasta ek **array** hai. Us array me "subarray sum = target" dhundna hai.

```cpp
unordered_map<long long, int> freq;                  // root se current tak ke prefix sums ka count
int cnt = 0;

void dfs(TreeNode* node, long long cur, int target) {
    if (!node) return;
    cur += node->val;
    cnt += freq[cur - target];                       // kitne ancestors ka prefix = cur - target
    freq[cur]++;                                     // is node ko path me add karo

    dfs(node->left, cur, target);
    dfs(node->right, cur, target);

    freq[cur]--;                                     // BACKTRACK: bahar nikalte waqt hata do
}
// shuru: freq[0] = 1;  dfs(root, 0, target);
```

> **Do pehle ke topics ek saath:** Two Pointers notes ka **T8 (prefix sum + hashmap)** aur DFS ka **undo (backtracking)**. Undo isliye zaroori hai ki ek branch ke prefix sums doosri branch me nahi aane chahiye. Negatives ke saath bhi chalta hai, jahan sliding window fail hota.

---

# Template 3: Any → any path (Max Path Sum, Longest Univalue)

```cpp
// Binary Tree Maximum Path Sum
int best = INT_MIN;                                  // sab negative ho sakte hain, 0 nahi

int dfs(TreeNode* node) {                            // node se neeche EK taraf ka max path sum (node include)
    if (!node) return 0;
    int l = max(0, dfs(node->left));                 // negative gain ko ignore
    int r = max(0, dfs(node->right));
    best = max(best, node->val + l + r);             // yahan mudta path
    return node->val + max(l, r);                    // parent ko sirf ek taraf
}
```

> **`max(0, child)` = Kadane ka idea** (DP Part 1, T5): "aage badhao sirf tab jab fayda ho."

```cpp
// Longest Univalue Path: same value ka sabse lamba path (edges)
int ans = 0;

int dfs(TreeNode* node) {                            // node se neeche same-value ka ek taraf ka path
    if (!node) return 0;
    int l = dfs(node->left), r = dfs(node->right);
    int ll = (node->left  && node->left->val  == node->val) ? l + 1 : 0;
    int rr = (node->right && node->right->val == node->val) ? r + 1 : 0;
    ans = max(ans, ll + rr);
    return max(ll, rr);
}
```

**Diameter family, ek template:**

| Problem | Return (ek taraf) | Global (dono taraf) |
| --- | --- | --- |
| Diameter | `1 + max(l, r)` | `l + r` |
| Max Path Sum | `val + max(l, r)` (clamped `>= 0`) | `val + l + r` |
| Longest Univalue | `max(ll, rr)` (sirf equal child) | `ll + rr` |

---

# Template 4: LCA (node return karna)

```cpp
TreeNode* lca(TreeNode* node, TreeNode* p, TreeNode* q) {
    if (!node || node == p || node == q) return node;
    TreeNode* l = lca(node->left, p, q);
    TreeNode* r = lca(node->right, p, q);
    if (l && r) return node;                         // p aur q alag-alag taraf, yahi LCA
    return l ? l : r;                                // dono ek hi taraf (ya ek hi mila)
}
```

**LCA of Deepest Leaves** (`{depth, node}` return):

```cpp
pair<int, TreeNode*> dfs(TreeNode* node) {           // {sabse gehre leaf ki depth, unka LCA}
    if (!node) return {0, nullptr};
    auto [ld, ln] = dfs(node->left);
    auto [rd, rn] = dfs(node->right);
    if (ld > rd) return {ld + 1, ln};
    if (rd > ld) return {rd + 1, rn};
    return {ld + 1, node};                           // dono taraf barabar gehre, yahi LCA
}
```

> **Do nodes ke beech distance:** `depth(p) + depth(q) - 2 * depth(lca)`.

---

# Template 5: Tree → Graph (parent map + BFS)

Tree me neeche jaana aasaan hai, **upar** (parent) nahi. Jab "target se **saari directions me**" chahiye, parent ka edge bhi jodo. Ab ye **undirected graph** hai, isliye **visited zaroori** hai (Part 1 me tree ko visited nahi chahiye tha).

```cpp
unordered_map<TreeNode*, TreeNode*> parent;

void mark(TreeNode* node, TreeNode* par) {
    if (!node) return;
    parent[node] = par;
    mark(node->left, node);
    mark(node->right, node);
}

// All Nodes Distance K from target
vector<int> distanceK(TreeNode* root, TreeNode* target, int k) {
    mark(root, nullptr);
    queue<TreeNode*> q;
    unordered_set<TreeNode*> vis;
    q.push(target); vis.insert(target);

    int dist = 0;
    while (!q.empty() && dist < k) {                 // k levels tak BFS
        int sz = q.size();
        while (sz--) {
            auto n = q.front(); q.pop();
            for (TreeNode* nb : {n->left, n->right, parent[n]})
                if (nb && !vis.count(nb)) { vis.insert(nb); q.push(nb); }
        }
        dist++;
    }
    vector<int> res;
    while (!q.empty()) { res.push_back(q.front()->val); q.pop(); }   // exactly k door wale
    return res;
}
```

**Amount of Time to Infect** (start value se failna): same idea, `val` ke basis pe adjacency list:

```cpp
void build(TreeNode* node, TreeNode* par, unordered_map<int, vector<int>>& adj) {
    if (!node) return;
    if (par) { adj[node->val].push_back(par->val); adj[par->val].push_back(node->val); }
    build(node->left, node, adj);
    build(node->right, node, adj);
}
// phir adj pe BFS levels (BFS notes T2) from start; time = total levels - 1
```

> **BFS notes ka direct use:** "Rotting Oranges" me oranges fail rahe the, yahan infection fail raha hai. Same level-by-level BFS.

---

# Template 6: Tree DP (direction/state ka tuple)

House Robber III aur Binary Tree Cameras ka code **DP Part 5 (T6, T7)** me hai, wahi pehle revise karo. Yahan ek aur tuple example, jisme **state = direction:**

```cpp
// Longest ZigZag Path (left, right, left, ... alternate)
int best = 0;

pair<int,int> dfs(TreeNode* node) {                  // {pehla move LEFT ho toh lamba zigzag, pehla move RIGHT ho toh}
    if (!node) return {-1, -1};                      // -1 isliye ki +1 ke baad 0 edges bane
    auto [ll, lr] = dfs(node->left);
    auto [rl, rr] = dfs(node->right);
    int goLeft  = lr + 1;                            // left jao, phir wahan se RIGHT
    int goRight = rl + 1;                            // right jao, phir wahan se LEFT
    best = max({best, goLeft, goRight});
    return {goLeft, goRight};
}
```

> **Tree DP ka recipe (DP Part 5 se):** state ek line me likho ("node se neeche, pehla move left ho toh..."), base case (`null` ka kya), aur combine. Memo ki zarurat nahi, har node ek hi baar aata hai.

---

# Template 7: Subtree ki pehchaan (Find Duplicate Subtrees)

```cpp
unordered_map<string, int> cnt;
vector<TreeNode*> res;

string dfs(TreeNode* node) {
    if (!node) return "#";                           // null marker zaroori hai
    string s = to_string(node->val) + "," + dfs(node->left) + "," + dfs(node->right);
    if (++cnt[s] == 2) res.push_back(node);          // dusri baar dikha, ek hi baar add
    return s;
}
```

> **Postorder me subtree ka signature banao**, same signature = same subtree. Serialization ka idea Part 4 me poora aayega.

---

# Pehle ke topics se link

| Tree me | Pehle ka topic | Link |
| --- | --- | --- |
| Path Sum III | **Two Pointers T8**, **DFS T7** | Prefix + hashmap, aur undo (backtracking) |
| Max Path Sum | **DP Part 1 T5 (Kadane)** | `max(0, child)` |
| Path Sum II | **DFS T7** | Choose / explore / unchoose |
| Distance K, Infect | **BFS T2**, graph visited | Level-wise BFS, tree ko graph banakar |
| Tree DP (ZigZag, Robber III, Cameras) | **DP Part 5** | Bottom-up tuple |
| Diameter family | **Part 1 T4**, **DFS T4** | Return ek taraf, global dono taraf |

# Aage ke topics se link

- **Part 3 (BST):** LCA ka BST version `O(h)` me, property se
- **Part 4:** Serialization (Duplicate Subtrees ka asli roop), build from traversals
- **Heap topic:** "Kth largest path/level" jaisi problems
- **Union-Find topic:** Parent array bhi ek forest/tree hi hai
- **Rerooting (agla level):** "Har node ke liye saare nodes se distance ka sum" (Sum of Distances in Tree) me **do-pass DFS**. Abhi sirf pehchaan lo, interview me kam aata hai.

---

# Combine: Path problems me chunav

| Path shape | Kya lagana hai |
| --- | --- |
| Root → leaf, saare paths list karo | **Backtracking** (T1) |
| Downward, kahin se bhi shuru, sum = K | **Prefix + hashmap + undo** (T2) |
| Any → any (turn ke saath), max/longest | **Bottom-up + global** (T3) |
| Do specific nodes ka ancestor/distance | **LCA** (+ depths) (T4) |
| Ek node se saari directions me | **Tree → graph + BFS** (T5) |
| Node pe options (lo/skip, direction) | **Tree DP tuple** (T6) |
| Subtree compare / duplicate | **Serialize + map** (T7) |

---

# Modification Cheat Sheet

| Twist | Kya karna hai |
| --- | --- |
| Path sum me negatives | Prefix + hashmap chalta hai (sliding window nahi) |
| Value ki jagah length/count | Return/global me `val` ki jagah `1` |
| Actual max path chahiye | Best node track karo, phir reconstruct (ya path vector ke saath) |
| LCA jab p/q tree me na bhi ho | Dono ka `found` flag count karo, verify |
| Do nodes ka distance | `depth(p) + depth(q) - 2·depth(lca)` |
| N-ary tree | Children pe loop, **top-2 child gains** rakho |
| Infect/spread ka time | Graph BFS, answer = `levels - 1` |
| Tree DP me 3 states | Tuple/array of 3 |
| Parent baar-baar chahiye | `parent` map ek baar bana lo |
| Subtree me sum aur count dono | `pair{sum, count}` return (Count Nodes Equal to Average of Subtree) |

---

# Trigger Table

| Problem me ye dikhe | Kya lagana hai |
| --- | --- |
| "Saare root-to-leaf paths" | Backtracking (T1) |
| "Path sum = K, kisi bhi node se neeche" | Prefix + hashmap (T2) |
| "Maximum path sum / longest path" (turn ok) | Bottom-up + global (T3) |
| "Lowest common ancestor" | LCA (T4) |
| "Deepest leaves ka ancestor" | `{depth, node}` return (T4) |
| "Target se K door nodes", "kitne time me sab" | Tree → graph + BFS (T5) |
| "Rob / cameras / zigzag" | Tree DP tuple (T6) |
| "Duplicate subtrees" | Serialize + hashmap (T7) |

---

# Common Mistakes

1. **Path Sum III me `freq[0] = 1` bhoolna** (jab path root se hi shuru ho).
2. **Path Sum III me undo bhoolna** (`freq[cur]--`). Doosri branch galat count karegi.
3. **`int` overflow** prefix sums me. `long long`.
4. **Max Path Sum me negatives clamp na karna**, ya `best = 0` se shuru karna (sab negative ho toh galat). `INT_MIN`.
5. **Parent ko do-taraf ka path return karna.** Return ek taraf, global dono taraf.
6. **LCA me p/q ke existence ki assumption.** Problem me guarantee hai ya nahi, check karo.
7. **Tree → graph BFS me `visited` na lagana.** Parent edge se wapas aa jaata hai.
8. **Distance K me off-by-one.** `dist < k` loop, aur `k = 0` pe seedha target.
9. **Path Sum II me `pop_back` ke pehle `return`.** Path kharab ho jaata hai.
10. **Longest Univalue me `child->val == node->val` ki jagah `l` ki value compare karna.**
11. **Duplicate Subtrees me null marker ya delimiter bhoolna.** `"1,2"` ambiguity.
12. **Edges vs nodes** (Diameter, Univalue edges me; Max Path Sum values me).
13. **Failing case pe patch maarna.** 4 test trees (null, single node, skewed, perfect) **plus ek negative values wali tree** pe dry run karo.

---

# Complete Trees Part 2 Checklist

Agar tumhe ye sab aata hai, toh Part 2 locked hai:

1. Path ka shape pehchanna aur uska technique chunna
2. Root-to-leaf paths: backtracking, `pop_back` ki jagah
3. Path Sum III: prefix + hashmap + undo, aur ye Subarray Sum = K ka tree version hai
4. Diameter family: return ek taraf, global dono taraf (Diameter, Max Path Sum, Univalue)
5. `max(0, child)` ka Kadane se link
6. LCA, aur `{depth, node}` jaisa tuple return
7. Tree → graph (parent map), aur visited ki zarurat kyun
8. Tree DP tuple (Robber III, Cameras, ZigZag)
9. Subtree signature (serialize + map)
10. Pehle ke topics (BFS, DFS, DP, Two Pointers) se link

---

# Practice Order (Part 2)

**Core 6:**

1. Path Sum II (T1)
2. Path Sum III (T2)
3. Binary Tree Maximum Path Sum (T3)
4. Lowest Common Ancestor of a Binary Tree (T4)
5. All Nodes Distance K in Binary Tree (T5)
6. House Robber III (T6, DP Part 5 se revise)

**Bonus (time ho toh):** Amount of Time for Binary Tree to Be Infected (T5), Longest Univalue Path (T3), LCA of Deepest Leaves (T4), Longest ZigZag Path (T6), Find Duplicate Subtrees (T7), Binary Tree Cameras (DP revise), Binary Tree Paths.

**Do habits:**

- **Diameter → Max Path Sum → Longest Univalue Path** ek ke baad ek, sirf return/global ki lines badal ke. Wahi "same shape pehchanna" ki practice hai.
- **Distance K ke baad Amount of Time to Infect** bina naya logic likhe, sirf BFS ka answer badal ke.

Core 6 karke jahan atko code paste karna. Sab smooth gaya toh **Part 3 (BST)** shuru karein?
