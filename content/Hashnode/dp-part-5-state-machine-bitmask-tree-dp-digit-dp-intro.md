---
title: 'DP Part 5: State Machine + Bitmask + Tree DP (+ Digit DP Intro)'
date: '2026-12-16T00:25:52.055+05:30'
slug: dp-part-5-state-machine-bitmask-tree-dp-digit-dp-intro
---
# DP Part 5: State Machine + Bitmask + Tree DP (+ Digit DP Intro)

# Kab lagana hai? (3 guiding questions)

1. **Kya har step pe main kisi "mode" me hoon (holding/not holding, late streak, camera hai/nahi)?** Aur transitions allowed moves hain? → **State Machine DP**. State `(i, mode)`.
2. **Kya `n <= 20` hai aur "kaunse items use ho chuke" yaad rakhna hai?** → **Bitmask DP**. State `mask`.
3. **Kya input ek tree hai, aur har node ke liye "ek se zyada tarah ka answer" chahiye?** (lo/skip, camera/no camera) → **Tree DP**. Har node ek **tuple/state** return karta hai.

> **Core idea:** Ab tak state me position/budget tha. Yahan state me **chhoti si extra info** aati hai: ek mode (state machine), ek subset (bitmask), ya node ka status (tree DP). Recipe wahi: state ek line me, choices, base, memo.

---

# DP ka Poora Naksha (Part 1 se 5, ek jagah)

Koi bhi DP problem me **pehle structure pehchano**, state usi se nikalta hai:

| Structure | Family | State | Part |
| --- | --- | --- | --- |
| Ek sequence, local constraint | Take/Skip, jump loop | `i` | 1 |
| Items + budget (sum, weight) | Knapsack | `(i, remaining)` | 2 |
| Do sequences | LCS, Edit Distance | `(i, j)` | 3 |
| Grid, monotone moves | Path DP | `(r, c)` | 3 |
| Subsequence + relation | LIS family | `i` / `(i, prev)` | 4 |
| Range `[l, r]` todna/merge | Interval DP | `(l, r)` | 4 |
| k parts, game | Partition, minimax | `(i, k)`, `(l, r)` | 4 |
| **Modes badalte rehte hain** | **State machine** | **`(i, mode)`** | **5** |
| **`n <= 20`, subset of items** | **Bitmask** | **`mask`** | **5** |
| **Tree** | **Tree DP** | **node ka tuple** | **5** |
| **Numbers `<= N`, digits ka property** | **Digit DP** | **`(pos, tight, ...)`** | **5** |

**Koi bhi problem dekhte hi 6 sawaal:**

1. **Ek number chahiye** (count/min/max/bool)? Haan → DP candidate. Saari list chahiye → backtracking.
2. **Structure kya hai?** (upar ki table)
3. **State = minimum info**, ek line me meaning likho
4. **Choices aur base cases** (count `1/0`, min `INF`, max `-INF`)
5. **Constraint se complexity:** `states × transition` chalega?
6. **Koi simpler hai?** Greedy, BS on answer, graph (cycles ho toh DP nahi)

---

# Part A: State Machine DP

# Template 1: Stocks (holding + transactions)

Har din tum do modes me se ek me ho: **holding (1)** ya **not holding (0)**. Transactions ek **budget** hain (Part 2 ka link).

```cpp
int fun(int i, int holding, int k) {          // din i se aage, k transactions bachi
    if (i == n || k == 0) return 0;
    if (memo[i][holding][k] != -1) return memo[i][holding][k];

    int skip = fun(i + 1, holding, k);        // aaj kuch nahi
    int act;
    if (holding) act = prices[i] + fun(i + 1, 0, k - 1);   // bech do, ek transaction poori
    else         act = -prices[i] + fun(i + 1, 1, k);      // kharid lo
    return memo[i][holding][k] = max(skip, act);
}
// answer: fun(0, 0, K)
```

> **Convention:** Transaction = buy + sell, **`k` sell pe ghatao.** Buy pe aur sell pe dono me ghatane se confusion hota hai.

**Ek template, saare stock problems:**

| Problem | Kya badlega |
| --- | --- |
| Stock II (unlimited) | `k` hata do, state `(i, holding)` |
| Stock III | `K = 2` |
| Stock IV | General `K` (agar `K >= n/2`, toh unlimited samjho) |
| **With Cooldown** | Sell ke baad `fun(i + 2, 0)` (agla din skip) |
| **With Transaction Fee** | Sell pe `prices[i] - fee` |
| Stock I (ek hi transaction) | `K = 1`, ya greedy: min price track karo |

> **Greedy bhi hai:** Stock II me "har positive difference jodo" `O(n)` me ho jaata hai. DP general framework hai, greedy shortcut. Interview me DP pehle likho, phir shortcut batao.

---

# Template 2: Multi-mode counting (Student Attendance Record II)

**Modes:** `absent` (0 ya 1) aur `late` streak (0, 1, 2). Naya character aane pe modes **update** hote hain.

```cpp
int fun(int i, int absent, int late) {        // i position, absent <= 1, consecutive late <= 2
    if (i == n) return 1;
    if (memo[i][absent][late] != -1) return memo[i][absent][late];

    long long ways = 0;
    ways += fun(i + 1, absent, 0);                        // 'P': late streak reset
    if (absent == 0) ways += fun(i + 1, 1, 0);            // 'A': sirf ek baar, streak reset
    if (late < 2)    ways += fun(i + 1, absent, late + 1);// 'L': streak badhao
    return memo[i][absent][late] = ways % MOD;
}
```

> **Pehchaan:** "Count strings/sequences jisme koi rule ho (consecutive limit, ek baar se zyada nahi)." Rule jitna yaad rakhna hai wahi mode banta hai. Isi family me Knight Dialer (mode = abhi kis key pe), Paint House (mode = last color), Part 1 ka House Robber Design B (mode = pichla liya tha).

---

# Part B: Bitmask DP

**Pehchaan:**

1. **`n <= 20`** (kabhi `n <= 15`, kabhi `24` tak)
2. "Saare items visit/assign/use karne hain", "kaunse use ho chuke" yaad rakhna zaroori
3. Order matter karta hai par `n!` bahut bada hai, subsets `2^n` chal jaate hain

**Bit tricks (yaad kar lo):**

```cpp
(mask >> i) & 1         // i-th item use hua?
mask | (1 << i)         // i set karo
mask & ~(1 << i)        // i clear karo
__builtin_popcount(mask)// kitne items use hue
(1 << n) - 1            // sab set (full mask)
```

---

# Template 3: Assignment / Permutation (derived index)

**State minimize karna (Part 3 ka derived-index idea):** `mask` me kitne bit set hain wahi batata hai ki **kaunsa position** ab fill karna hai. Position ko state me mat rakho.

```cpp
// Beautiful Arrangement: 1..n ke kitne permutations jahan perm[pos] % pos == 0 ya pos % perm[pos] == 0
int fun(int mask) {                           // mask = kaunse numbers use ho chuke
    int pos = __builtin_popcount(mask) + 1;   // agla position, mask se derive
    if (pos == n + 1) return 1;
    if (memo[mask] != -1) return memo[mask];

    int ways = 0;
    for (int x = 1; x <= n; x++) {
        if ((mask >> (x - 1)) & 1) continue;  // x pehle use ho chuka
        if (x % pos == 0 || pos % x == 0)
            ways += fun(mask | (1 << (x - 1)));
    }
    return memo[mask] = ways;
}
```

**Partition to K Equal Sum Subsets** (sum bhi derive hota hai):

```cpp
// pehle check: total % k == 0 aur max(a) <= target;  target = total / k
bool fun(int mask, int sum) {                 // sum = mask ke elements ka total (derived)
    if (mask == (1 << n) - 1) return true;
    if (memo[mask] != -1) return memo[mask];

    int cur = sum % target;                   // abhi wale bucket me kitna bhar chuka
    for (int i = 0; i < n; i++) {
        if ((mask >> i) & 1) continue;
        if (cur + a[i] > target) continue;    // is bucket me nahi aata
        if (fun(mask | (1 << i), sum + a[i])) return memo[mask] = 1;
    }
    return memo[mask] = 0;
}
```

---

# Template 4: Visit All (TSP style: `mask + last`)

Jab **abhi kahan ho** bhi yaad rakhna ho (distance `last` pe depend karti hai):

```cpp
int fun(int mask, int last) {                 // mask = visit ho chuke, last = abhi yahan
    if (mask == (1 << n) - 1) return dist[last][0];   // wapas start pe (path chahiye toh 0 return)
    if (memo[mask][last] != -1) return memo[mask][last];

    int best = INF;
    for (int nxt = 0; nxt < n; nxt++) {
        if ((mask >> nxt) & 1) continue;
        best = min(best, dist[last][nxt] + fun(mask | (1 << nxt), nxt));
    }
    return memo[mask][last] = best;
}
// shuru: fun(1 << 0, 0)    complexity: 2^n * n * n
```

> **BFS se connect (BFS notes ka Template 6):** Shortest Path Visiting All Nodes me bhi state `(mask, node)` hai. **Unweighted** → BFS. **Weighted** (TSP, distances alag) → ye DP (ya Dijkstra `(mask, node)` pe). State same, algorithm edge weights decide karte hain.

---

# Template 5: Submask enumeration (subset ke andar subset)

Jab **ek group poori ki poori ek saath** nikalni ho: "Minimum Number of Work Sessions": tasks ko sessions me baanto, har session ka total `<= T`.

```cpp
// sum[m] = mask m ke tasks ka total, pehle precompute:
// sum[m] = sum[m & (m - 1)] + a[__builtin_ctz(m)]

int fun(int mask) {                           // mask ke tasks ke liye min sessions
    if (mask == 0) return 0;
    if (memo[mask] != -1) return memo[mask];
    int best = INF;
    for (int sub = mask; sub; sub = (sub - 1) & mask)    // mask ke saare non-empty submasks
        if (sum[sub] <= T)
            best = min(best, 1 + fun(mask ^ sub));       // sub ek session me, baaki alag
    return memo[mask] = best;
}
```

> Complexity `O(3^n)`, isliye `n <= 14-15`. Submask loop me `sub = 0` kabhi process nahi hota (`sub` pe loop ruk jaata hai). Wahi bug `for (sub = mask; sub >= 0; ...)` infinite loop banata hai.

---

# Part C: Tree DP

**Tumhare DFS notes ka Template 4 (bottom-up + return value) hi hai.** Farak ye ki ab har node **ek se zyada values** (tuple) return karta hai, kyunki parent ko "mere liye ye karo, ya wo" dono chahiye. Tree me har node ek hi baar aata hai, isliye memo ki zarurat nahi.

# Template 6: Lo / Skip tuple (House Robber III)

```cpp
pair<int,int> dfs(TreeNode* node) {           // {node ko LO toh best, node ko SKIP karo toh best}
    if (!node) return {0, 0};
    auto [lRob, lSkip] = dfs(node->left);
    auto [rRob, rSkip] = dfs(node->right);

    int rob  = node->val + lSkip + rSkip;                  // lo toh dono children skip
    int skip = max(lRob, lSkip) + max(rRob, rSkip);        // skip toh children free
    return {rob, skip};
}
// answer: auto [a, b] = dfs(root); return max(a, b);
```

> **Part 1 ka link:** House Robber ki "take/skip" yahan tree pe hai. Constraint "adjacent mat lo" ab "parent-child mat lo" ban gaya.

---

# Template 7: 3-state (Binary Tree Cameras)

Har node teen me se ek state report karta hai: `0` = cover nahi hua, `1` = cover hai (camera nahi), `2` = camera hai.

```cpp
int cameras = 0;

int dfs(TreeNode* node) {
    if (!node) return 1;                      // null ko covered maano, camera nahi chahiye
    int l = dfs(node->left), r = dfs(node->right);

    if (l == 0 || r == 0) { cameras++; return 2; }   // koi child uncovered, yahan camera lagao
    if (l == 2 || r == 2) return 1;                  // child ke camera se main covered
    return 0;                                         // dono covered par camera nahi, main uncovered
}
// root pe: if (dfs(root) == 0) cameras++;
```

> **Kyun kaam karta hai:** Child uncovered ho toh uske **parent** pe camera lagana hi sabse sasta hai (parent ek saath child, khud, aur apne parent ko cover karta hai). Greedy + state ka mix.

---

# Part D: Digit DP (intro, hards me aata hai)

**Pehchaan:** "`[1, N]` me kitne numbers jinke digits pe koi property ho" (`N` up to `1e9` ya `1e18`). Number ko digit-by-digit banao, **`tight`** flag batata hai ki abhi tak `N` ke prefix pe ho (agle digit pe limit lagegi).

```cpp
// Numbers With Repeated Digits: [1, N] me kitne numbers jinme koi digit repeat ho
// pehle unique digits wale count karo, phir N - count
string s = to_string(N);
int len = s.size();

int fun(int pos, int mask, bool tight) {      // mask = ab tak ke digits (0 matlab number shuru nahi hua)
    if (pos == len) return mask != 0;         // number ban gaya (0 gina nahi jaata)
    if (!tight && memo[pos][mask] != -1) return memo[pos][mask];

    int limit = tight ? s[pos] - '0' : 9;
    int cnt = 0;
    for (int d = 0; d <= limit; d++) {
        bool started = (mask != 0) || d != 0;           // leading zeros abhi number nahi
        if (started && ((mask >> d) & 1)) continue;     // digit repeat
        int nmask = started ? (mask | (1 << d)) : 0;
        cnt += fun(pos + 1, nmask, tight && d == limit);
    }
    if (!tight) memo[pos][mask] = cnt;        // tight wali states reuse nahi hoti
    return cnt;
}
// answer: N - fun(0, 0, true)
```

**Range `[L, R]`:** `f(R) - f(L - 1)`. Memo har call se pehle `-1` se reset karo (kyunki `s` badalta hai).

---

# Combine: Part 5 ko dusre topics ke saath

| Situation | Kya lagana hai |
| --- | --- |
| Stocks + "k transactions" | State machine + **budget** (Part 2 ka idea) |
| Stocks, unlimited, koi constraint nahi | **Greedy** (positive diffs) bhi chalta hai |
| `(mask, node)`, edges unweighted | **BFS** (BFS notes T6) |
| `(mask, node)`, weighted | **Bitmask DP** ya Dijkstra on `(mask, node)` |
| Subset partition, `n <= 16` | **Bitmask memo** ya **backtracking + pruning** (DFS notes T7) |
| Tree + lo/skip ya modes | **Tree DP** (DFS notes ka T4 + tuple) |
| Tree me `n` bada aur path/diameter | Tree DP, global answer (DFS notes T4) |
| Numbers `<= 1e18` ka property | **Digit DP**, ya **math** agar formula nikal jaaye |
| Game + subsets (Can I Win) | **Bitmask + minimax**, `mask` se total derive |

> **Chooser:** `n <= 20` aur subset yaad rakhna → bitmask. State me modes chhote aur fixed → state machine. Tree → tuple return. `N` bahut bada aur digit property → digit DP.

---

# Modification Cheat Sheet

| Twist | Kya karna hai |
| --- | --- |
| Stock: cooldown | Sell ke baad `i + 2` |
| Stock: fee | Sell pe `- fee` |
| Stock: k bada | `k >= n/2` ho toh unlimited treat karo (memo chhota) |
| Counting me limit badhi (late `<= 3`) | Mode ki range badhao |
| Mask me kuch derive ho sakta hai (position, sum) | State me mat rakho, `mask` se nikalo |
| TSP: round trip vs path | Base me `dist[last][0]` vs `0` |
| `n` 20+ | `2^n * n` check karo, memo size, ya rethink |
| Tree: 3 modes | Tuple/state size badhao |
| General tree (adjacency list) | `dfs(node, parent)`, children me `parent` skip |
| Digit DP: `[L, R]` | `f(R) - f(L - 1)` |
| Digit DP: leading zeros ka farak | `started` ya `mask != 0` trick |
| Path print karna | Memo ke baad har state pe optimal choice follow karo |

---

# Trigger Table

| Problem me ye dikhe | Kya lagana hai |
| --- | --- |
| "Buy/sell, transactions, cooldown, fee" | Stock state machine (T1) |
| "Count strings jisme consecutive/limit rule" | Multi-mode counting (T2) |
| "`n <= 15`, saare permutations/assignments" | Bitmask derived index (T3) |
| "Partition into k equal subsets" | Bitmask + derived sum (T3) |
| "Visit all nodes/cities, min cost" | `(mask, last)` (T4) |
| "Tasks ko groups me baanto, `n <= 14`" | Submask DP (T5) |
| "Tree, ye node lo toh parent/children nahi" | Tree DP tuple (T6) |
| "Tree par cameras/guards/cover" | Tree 3-state (T7) |
| "`[1, N]` me kitne numbers jinke digits..." | Digit DP |
| Cycles hain, state wapas aati hai | **DP nahi, graph** |

---

# Common Mistakes

1. **Stock me `k` buy aur sell dono pe ghatana.** Convention ek rakho: sell pe.
2. **Cooldown ko buy ke baad lagana.** Cooldown sirf **sell ke baad** hota hai.
3. **`k == 0` base bhoolna** aur holding me `k` ka reset.
4. **Bit operations me precedence.** `(mask >> i) & 1` hamesha bracket ke saath.
5. **Off-by-one:** `1 << x` vs `1 << (x - 1)`. 0-indexed items use karo.
6. **`int` mask jab `n >= 31`.** `long long` aur `1LL << i`. Waise `n <= 20` hi hota hai.
7. **Memo size.** `2^n × n` jab `n = 20` bahut bada (`~20M`), derive karke ek dimension hatao.
8. **Derived cheez ko state me rakhna.** Position/sum jo `mask` se nikal sakti hai, use state me mat rakho.
9. **Submask loop me `sub = 0` handle.** Loop `for (sub = mask; sub; sub = (sub - 1) & mask)` hi likho.
10. **Tree DP me null base case** bhoolna, ya ek value return karna jab do states chahiye.
11. **Digit DP me `tight` wali state cache karna.** Wo reusable nahi hoti. Aur memo ko har query pe reset karna.
12. **Digit DP me leading zeros** ko digit samajhna ya `0` ko number gina.
13. **Deep recursion** (`n = 1e5`, Attendance Record) pe stack overflow, tab bottom-up.
14. **Failing case pe patch maarna.** Chhote input pe states (mask ko binary me) print karo, haath se verify karo.

---

# Complete DP Part 5 Checklist

Agar tumhe ye sab aata hai, toh Part 5 locked hai:

1. State machine: modes ko state banana, transitions likhna
2. Stocks ke saare variants ek template se (cooldown, fee, `k`)
3. Multi-mode counting (rule ko mode banake)
4. Bitmask basics + bit tricks
5. Derived index (position, sum ko `mask` se nikalna)
6. `(mask, last)` TSP-style aur BFS se uska connection
7. Submask enumeration aur `3^n` ka sense
8. Tree DP: tuple return, lo/skip, 3-state
9. Digit DP: `tight`, leading zeros, `f(R) - f(L-1)`
10. **Master chooser:** 6 sawaal se koi bhi DP ka structure pehchanna

---

# Practice Order (Part 5, curated)

**Core 6:**

1. Best Time to Buy and Sell Stock with Cooldown (T1)
2. Best Time to Buy and Sell Stock IV (T1, `k`)
3. Student Attendance Record II (T2)
4. Beautiful Arrangement (T3)
5. House Robber III (T6)
6. Binary Tree Cameras (T7)

**Bonus (time ho toh):** Partition to K Equal Sum Subsets (T3), Minimum Number of Work Sessions (T5), Stock with Transaction Fee, Can I Win (bitmask + game), Shortest Path Visiting All Nodes (BFS aur DP dono se, compare karo), Numbers With Repeated Digits (digit DP), Knight Dialer.

**Ek habit:** Stock Cooldown ke baad **Stock with Transaction Fee** bina naya DP likhe sirf ek line badalke solve karo. Wahi "ek template, saare variants" ki practice hai.

---

# DP complete: ab revision kaise karein

DP ke 5 parts ho gaye, ~30 curated problems. Ab sabse kaam ki cheez **mixed practice** hai:

- Hafte me 2 baar **random DP problems**, bina topic ke label ke. Code se pehle likho: **structure kya hai (naksha wali table), state ek line me, kaunsa Part**
- Jo atke, uska **3-line note** likho (pattern, trigger, galti) aur **3 din baad** bina dekhe dobara solve karo

Core 6 karke jahan atko code paste karna. Ab DP khatam, toh agla topic **Two Pointers + Sliding Window** (chhote aur high-frequency, DP ke baad dimaag ko halka kaam bhi milega) shuru karein?