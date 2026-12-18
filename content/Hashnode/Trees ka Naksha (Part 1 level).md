Haan, **har part me link hoga.** Har part me ek "Pehle ke topics se link" aur ek "Aage ke topics se link" section aayega. Aur jab saare topics ho jaayenge, ek **Master Chooser** banega (ek page: problem ka signal dekho → kaunsa topic/combination). Wahi tumhare "sahi option chunna aur concepts combine karna" ka final tool hoga.

# Mera suggestion: poora roadmap

**Ho chuka:** Dijkstra, BFS, DFS, Binary Search, DP (5 parts), Two Pointers + Sliding Window.

**Tumhari list me baaki:** Trees (4 parts), Monotonic Stack/Queue, Linked List, Intervals.

**Goal ke hisaab se jodna chahiye** ("saare mediums + non-bizarre hards" ke liye):

| Tier | Topic | Kyun |
| --- | --- | --- |
| **Must** | **Heap / Priority Queue** (Top-K, two heaps, merge k lists) | Bahut common, Intervals aur Dijkstra bhi isi pe |
| **Must** | **Union-Find** | Graph ke connectivity wale mediums, Kruskal |
| **Must** | **Greedy** | "DP ya greedy?" ka decision yahin sikhta hai |
| **Must** | **Backtracking** (deep) | DFS notes me ek template tha, ek poora part chahiye |
| **Must** | **Arrays/Hashing patterns** (prefix sum, difference array, hashmap tricks) | OA ke zyada-tar easy/mediums |
| Should | **Trie** + **Design problems** (LRU Cache, Min Stack, LFU) | Interview me pooche jaate hain |
| Should | **Bit Manipulation + Math** (gcd, modpow, primes) | Chhota, OA me aata hai |
| Optional | Segment Tree/BIT, KMP/rolling hash, Floyd/Bellman-Ford | Sirf kuch hards ke liye, last me |

**Order (dependency + variety ke hisaab se):**

Trees (4 parts) → Monotonic Stack/Queue → Linked List → Heap → Intervals → Union-Find → Greedy → Backtracking → Arrays/Hashing → Trie + Design → Bits/Math → **Master Chooser + mixed practice**

Ye lamba lagta hai, par har topic DP jaise 5 parts ka nahi hai. Zyada-tar 1 part me ho jaate hain. Chalo, ab **Trees Part 1.**

---

# Trees Part 1: Foundations + Traversals + DFS ke 2 Styles + BFS Levels

# Kab kaunsa? (3 guiding questions)

1. **Information kis direction me behti hai?**
   - **Parent → child** (root se aate hue state: depth, running sum, max so far) → **top-down**
   - **Child → parent** (subtree ka aggregate: height, sum, count) → **bottom-up**
   - **Level-wise** (nearest, right view, level order) → **BFS**
2. **Answer root pe milta hai ya kisi bhi node pe?** Height root pe milti hai. Diameter jaisi problems me path **kisi bhi node pe "mud"** sakta hai, tab **global answer + one-sided return**.
3. **Return kya karna hai?** Value (`int`), yes/no (`bool`), node (`TreeNode*`), ya do cheezein (`pair`). Ye pehle tay karo, code baad me.

> **Core idea:** Tree ek recursive structure hai: `answer(node) = combine(answer(left), answer(right), node)`. Har tree problem teen cheezein hai: **base case (null)**, **left/right se kya maangu**, **combine kaise karu**.

---

# Tree ka Naksha (Part 1 level)

| Info flow / structure | Technique | Examples |
| --- | --- | --- |
| Parent → child | **Top-down DFS** (params) | Good Nodes, Path Sum, Sum Root to Leaf |
| Child → parent | **Bottom-up DFS** (return) | Height, Balanced, Diameter, Subtree Sum |
| Level by level | **BFS** (queue + size snapshot) | Level Order, Right Side View, Zigzag, Min Depth |
| Do trees compare | **Do-node DFS** | Same Tree, Symmetric, Subtree |
| Sorted order | Inorder, BST | Part 3 |
| Build / serialize | Construction recursion | Part 4 |

---

# Hidden kaise pehchanein

| Problem | Asli structure |
| --- | --- |
| Balanced Binary Tree | **Bottom-up**, height ke saath `-1` sentinel |
| Diameter / Longest Path | **Bottom-up + global answer** |
| Count Good Nodes | **Top-down** (root se running max) |
| Minimum Depth | **BFS early exit** (DFS me one-child ka jhanjhat) |
| Subtree of Another Tree | Har node pe **Same Tree** |
| Symmetric Tree | Do-node DFS, **left ↔ right cross** |
| Right Side View | **BFS**, har level ka last node |

**Signals:**

1. "Har node ke liye property check karo" → bottom-up
2. "Root se leaf tak" / "root se aate hue condition" → top-down
3. "Level", "nearest", "first leaf", "right-most" → BFS
4. "Do trees ko compare" → ek saath dono me utro

---

# Template 1: Teen traversals (kab kaunsa)

```cpp
void dfs(TreeNode* node) {
    if (!node) return;
    // PRE-order:  node ka kaam yahan (parent pehle)  -> top-down info
    dfs(node->left);
    // IN-order:   yahan (BST me sorted order milta hai)
    dfs(node->right);
    // POST-order: yahan (children ke baad)           -> bottom-up info
}
```

| Order | Kab |
| --- | --- |
| Preorder | Copy/serialize tree, top-down state |
| Inorder | **BST me sorted** (Part 3) |
| Postorder | Subtree ka result chahiye (delete tree, height, sum) |

---

# Template 2: Iterative traversals (stack)

Interview me aksar pooche jaate hain. Recursion depth ka bhi bachaav hai.

```cpp
// Inorder
vector<int> res;
stack<TreeNode*> st;
TreeNode* cur = root;
while (cur || !st.empty()) {
    while (cur) { st.push(cur); cur = cur->left; }   // jitna left jaa sako
    cur = st.top(); st.pop();
    res.push_back(cur->val);                         // visit
    cur = cur->right;
}
```

```cpp
// Preorder
stack<TreeNode*> st;
if (root) st.push(root);
while (!st.empty()) {
    auto n = st.top(); st.pop();
    res.push_back(n->val);
    if (n->right) st.push(n->right);                 // right PEHLE push, left pehle nikle
    if (n->left)  st.push(n->left);
}
```

```cpp
// Postorder = (root, right, left) ka reverse
stack<TreeNode*> st;
if (root) st.push(root);
while (!st.empty()) {
    auto n = st.top(); st.pop();
    res.push_back(n->val);
    if (n->left)  st.push(n->left);                  // yahan left pehle, right baad me
    if (n->right) st.push(n->right);
}
reverse(res.begin(), res.end());
```

---

# Template 3: Bottom-up (return value)

```cpp
int height(TreeNode* node) {
    if (!node) return 0;
    return 1 + max(height(node->left), height(node->right));
}
```

**Balanced Binary Tree** (har node pe check, par height do baar compute nahi karni):

```cpp
int check(TreeNode* node) {                    // -1 = unbalanced, warna height
    if (!node) return 0;
    int l = check(node->left);   if (l == -1) return -1;
    int r = check(node->right);  if (r == -1) return -1;
    if (abs(l - r) > 1) return -1;
    return 1 + max(l, r);
}
// isBalanced = (check(root) != -1)
```

> **Sentinel trick:** Ek return value me do baatein (height **aur** "galat hai"). Yahi pattern aage bohot aayega: ek value hi "invalid" ka signal bhi ban jaati hai.

**Invert Binary Tree:**

```cpp
TreeNode* invert(TreeNode* node) {
    if (!node) return nullptr;
    swap(node->left, node->right);
    invert(node->left);
    invert(node->right);
    return node;
}
```

---

# Template 4: Global answer + one-sided return (Diameter)

```cpp
int ans = 0;

int dfs(TreeNode* node) {                      // return: node se neeche ka sabse lamba EK taraf ka path (edges)
    if (!node) return 0;
    int l = dfs(node->left), r = dfs(node->right);
    ans = max(ans, l + r);                     // yahan "mudta" path, dono taraf
    return 1 + max(l, r);                      // parent ko sirf ek taraf
}
// diameter = ans (edges me)
```

> **Golden rule (DFS notes T4 se):** Return = **ek taraf** (parent ke saath extend ho sake). Global answer = **dono taraf** (is node pe path khatam). Part 2 me Max Path Sum isi pe banega.

---

# Template 5: Top-down (parameters)

```cpp
// Count Good Nodes: node good hai agar root se uske raaste me koi usse bada na ho
int dfs(TreeNode* node, int maxSoFar) {
    if (!node) return 0;
    int good = (node->val >= maxSoFar);
    maxSoFar = max(maxSoFar, node->val);
    return good + dfs(node->left, maxSoFar) + dfs(node->right, maxSoFar);
}
// dfs(root, INT_MIN)
```

```cpp
// Path Sum: root-to-leaf sum == target?
bool hasPathSum(TreeNode* node, int remaining) {
    if (!node) return false;
    remaining -= node->val;
    if (!node->left && !node->right)           // LEAF pe check, null pe nahi
        return remaining == 0;
    return hasPathSum(node->left, remaining) || hasPathSum(node->right, remaining);
}
```

```cpp
// Sum Root to Leaf Numbers: path se number banta hai
int dfs(TreeNode* node, int cur) {
    if (!node) return 0;
    cur = cur * 10 + node->val;
    if (!node->left && !node->right) return cur;
    return dfs(node->left, cur) + dfs(node->right, cur);
}
```

> **Top-down kab:** Jab state **root se aate hue** banta hai (running max, remaining sum, number). Isse bottom-up me karna mushkil/galat hota hai.

---

# Template 6: Do trees ek saath (Same, Symmetric, Subtree)

```cpp
bool same(TreeNode* a, TreeNode* b) {
    if (!a && !b) return true;                 // dono khatam
    if (!a || !b) return false;                // ek hi khatam
    return a->val == b->val && same(a->left, b->left) && same(a->right, b->right);
}

bool mirror(TreeNode* a, TreeNode* b) {        // Symmetric: a ka left <-> b ka right
    if (!a && !b) return true;
    if (!a || !b) return false;
    return a->val == b->val && mirror(a->left, b->right) && mirror(a->right, b->left);
}
// isSymmetric = mirror(root->left, root->right)

bool isSubtree(TreeNode* root, TreeNode* sub) {
    if (!root) return false;
    return same(root, sub) || isSubtree(root->left, sub) || isSubtree(root->right, sub);
}
```

> **Base case ka order yaad rakho:** pehle `!a && !b`, phir `!a || !b`. Ulta likha toh logic toot jaata hai.

---

# Template 7: BFS Level Order (aur uska poora parivar)

```cpp
vector<vector<int>> res;
queue<TreeNode*> q;
if (root) q.push(root);
while (!q.empty()) {
    int sz = q.size();                         // SNAPSHOT, level ka size
    vector<int> level;
    while (sz--) {
        auto n = q.front(); q.pop();
        level.push_back(n->val);
        if (n->left)  q.push(n->left);         // null push mat karo
        if (n->right) q.push(n->right);
    }
    res.push_back(level);
}
```

**Ek template, saari problems (BFS notes ka T2 yahi tha):**

| Problem | Kya badlega |
| --- | --- |
| Right Side View | Har level ka **aakhri** node |
| Left View | Har level ka **pehla** node |
| Zigzag Level Order | Ek flag, alternate levels `reverse` |
| Average of Levels | `sum / size` |
| Largest Value in Each Row | Level ka max |
| Level Order Bottom-up | `res` ko `reverse` |
| **Minimum Depth** | Pehla leaf mile toh `level` return (**early exit**) |
| Is Complete Binary Tree | Pehla null aane ke baad koi non-null nahi |
| Deepest Leaves Sum | Aakhri level ka sum |

---

# Pehle ke topics se link

| Tree me | Pehle ka topic | Link |
| --- | --- | --- |
| Level order | **BFS** (T2) | Wahi `sz = q.size()` snapshot, bas `visited` nahi chahiye (tree me cycle nahi) |
| Top-down/bottom-up, diameter | **DFS** (T4) | Wahi template |
| Bottom-up return, lo/skip tuple | **DP Part 5** (Tree DP) | Tree DP = bottom-up DFS + tuple |
| Path ko `vector` me rakhna, push/pop | **Backtracking** (DFS T7) | Part 2 me root-to-leaf all paths |
| Iterative traversal | **Stack** | Stack wale topic me bhi aayega |

# Aage ke topics se link (sneak peek)

- **Part 3 (BST):** Inorder = sorted, aur **BS + Two Pointers** se connect hoga
- **Part 2:** Path Sum III me **prefix sum + hashmap** (Two Pointers notes ka T8), Distance K me **tree → graph → BFS**
- **Linked List topic:** "Flatten Binary Tree to Linked List" (Part 4)
- **Heap topic:** "Level order + priority" jaisi problems aage

---

# DFS vs BFS on trees (chooser)

| Zarurat | Kya lagana hai |
| --- | --- |
| Subtree ka aggregate / har node check | **DFS bottom-up** |
| Root se aate hue state | **DFS top-down** |
| Level-wise, nearest, first leaf | **BFS** |
| Tree bahut deep (skewed, `1e5`) | **Iterative DFS ya BFS** (recursion overflow) |
| Do trees compare | **Do-node DFS** |
| Kisi bhi node se distance | **Graph me convert** (Part 2) |

---

# Modification Cheat Sheet

| Twist | Kya karna hai |
| --- | --- |
| Depth edges me vs nodes me | Base `0` vs `-1`, ya `+1/-1` adjust |
| Node return karna (value ki jagah) | Return type `TreeNode*` |
| N-ary tree | `for (child : node->children)` |
| Actual path chahiye | `vector path` + `push_back` / `pop_back` (backtracking) |
| "Any node se any node" path | **Bottom-up + global** |
| "Root se kisi bhi node" | **Top-down** |
| Sum nahi, count | `+1` per node/leaf |
| Skewed deep tree | Iterative / BFS |
| Parent chahiye | `unordered_map<child, parent>` (Part 2) |

---

# Trigger Table

| Problem me ye dikhe | Kya lagana hai |
| --- | --- |
| "Height / depth" | Bottom-up (T3) |
| "Balanced" | Bottom-up + `-1` sentinel (T3) |
| "Diameter / longest path" | Bottom-up + global (T4) |
| "Good nodes / root se running max" | Top-down (T5) |
| "Root-to-leaf sum / path exists" | Top-down + **leaf** check (T5) |
| "Same / mirror / subtree" | Do-node DFS (T6) |
| "Invert / flip" | Swap + recurse (T3) |
| "Level order / right view / zigzag / average" | BFS levels (T7) |
| "Minimum depth" | **BFS early exit** (T7) |
| "Iterative inorder/pre/post" | Stack templates (T2) |

---

# Common Mistakes

1. **Null aur leaf ka farak.** Path Sum me `!node->left && !node->right` (leaf) pe check, null pe nahi.
2. **Min Depth me one-child ka bug.** `1 + min(l, r)` galat hai jab ek child null ho (null ka depth `0` min ban jaata hai). Ya BFS lagao, ya DFS me:

```cpp
int minDepth(TreeNode* node) {
    if (!node) return 0;
    if (!node->left)  return 1 + minDepth(node->right);
    if (!node->right) return 1 + minDepth(node->left);
    return 1 + min(minDepth(node->left), minDepth(node->right));
}
```

3. **Diameter me return aur global ko mix karna.** Return ek taraf, global dono taraf. Edges vs nodes bhi dhyaan se.
4. **BFS me `q.size()` snapshot na lena**, ya `null` nodes queue me push karna.
5. **Two-tree base case ka order** (`!a && !b` pehle).
6. **Top-down state ko bottom-up me karne ki koshish** (Good Nodes).
7. **Preorder iterative me left pehle push karna.** Right pehle push karo.
8. **Skewed tree pe deep recursion** (`n = 1e5`) = stack overflow. Iterative ya BFS.
9. **Global `ans` reset na karna** multiple test cases me.
10. **Failing case pe patch maarna.** Hamesha **4 test trees** pe dry run karo: **null tree, single node, skewed (sirf left ya sirf right), perfect tree.** Zyada-tar tree bugs inhi me pakde jaate hain.

---

# Complete Trees Part 1 Checklist

Agar tumhe ye sab aata hai, toh Part 1 locked hai:

1. Pehle 3 sawaal: info flow, answer kahan, return type
2. Teeno traversals aur kab kaunsa
3. Iterative inorder/pre/post
4. Bottom-up return + sentinel trick (Balanced)
5. Global answer + one-sided return (Diameter)
6. Top-down params (Good Nodes, Path Sum) + **leaf check**
7. Do-node DFS (Same, Symmetric, Subtree)
8. BFS level order aur uske 8-10 variants
9. DFS vs BFS chunna (Min Depth, deep tree)
10. Pehle ke topics se link (BFS T2, DFS T4, DP Part 5)

---

# Practice Order (Part 1)

**Core 6:**

1. Maximum Depth of Binary Tree (T3 warm-up)
2. Diameter of Binary Tree (T4)
3. Balanced Binary Tree (T3, sentinel)
4. Same Tree + Subtree of Another Tree (T6)
5. Binary Tree Level Order Traversal + Right Side View (T7)
6. Count Good Nodes in Binary Tree (T5)

**Bonus (time ho toh):** Invert Binary Tree, Symmetric Tree, Zigzag Level Order, Minimum Depth, Path Sum, Sum Root to Leaf Numbers, Inorder/Preorder/Postorder iterative, Cousins in Binary Tree, Maximum Width of Binary Tree.

**Tumne inme se kaafi pehle kiye hain**, toh dobara **timed revision** karo: har problem pe 10 min, bina dekhe. Jo atke, usi pe notes ka relevant template dekho. Ek habit: **Right Side View ke baad Left View, Average of Levels, Largest Value in Row** bina naya code likhe sirf ek line badal ke karo.

Core 6 karke jahan atko code paste karna. Sab smooth gaya toh **Part 2** (Paths, LCA, Tree DP, Tree → Graph) shuru karein?
