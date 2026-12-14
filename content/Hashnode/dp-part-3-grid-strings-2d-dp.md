---
title: 'DP Part 3: Grid + Strings (2D DP)'
date: '2026-12-09T08:35:28.312Z'
slug: dp-part-3-grid-strings-2d-dp
coverImage: >-
  https://cdn.hashnode.com/uploads/covers/6ad23a93c0d3083fbb6f37d3/cced847f-e48e-4f29-ac7c-27bf88cdde6f.jpg
---
# 2D DP kab lagana hai? (3 guiding questions)

1. **Input kya hai: do sequences (strings/arrays) ya ek grid?** Do sequences → `(i, j)` = dono ke pointers. Grid → `(r, c)` = position.
2. `(i, j)` **ka matlab ek line me likh sakta hoon?** Jaise "`a[i..]` aur `b[j..]` ka answer". Agar ye line nahi likh paaye, state ready nahi hai.
3. **Answer kahan milta hai:** `(0, 0)` **pe, ya saare cells me max/min?** Subsequence/path me aksar `(0, 0)`. Substring/square jaisi problems me **saare cells pe max**.

> **Core idea:** 2D DP = **do pointers jo saath-saath chalte hain.** Har step pe choice ye hoti hai: `i` badhao, `j` badhao, ya dono. Part 1 ka `fun(i)` ab `fun(i, j)` ban gaya, baaki recipe wahi.

---

# DP Map me Part 3 kahan fit hota hai

| Structure | Family | State | Part |
| --- | --- | --- | --- |
| Ek sequence, local constraint | Take/Skip, jump loops | `i` | 1 |
| Items + budget | Knapsack | `(i, remaining)` | 2 |
| **Do strings / do sequences** | **LCS-type** | `(i, j)` | **3** |
| **Grid, right/down moves** | **Path DP** | `(r, c)` | **3** |
| Subsequence / range `[l, r]` | LIS, Interval DP | `(i, prev)`, `(l, r)` | 4 |
| Buy/sell states, bitmask | State machine, mask | `(i, state)`, `mask` | 5 |

**Do** `(i, j)` **states ka farak (confuse mat hona):**

|  | Knapsack (Part 2) | LCS-type (Part 3) |
| --- | --- | --- |
| `i` | Kaunsa item | String A ka pointer |
| doosra | **Budget** (kitna bacha) | String B ka pointer |
| Har step | Take/Skip | Match ho toh dono badhao, warna ek badhao |

---

# Hidden 2D DP kaise pehchanein

Ye problems naam me LCS nahi bolti par hain wahi:

| Problem | Asli structure |
| --- | --- |
| Longest Palindromic Subsequence | `LCS(s, reverse(s))` |
| Delete Operation for Two Strings | `n + m - 2·LCS` |
| Shortest Common Supersequence (length) | `n + m - LCS` |
| Min Insertions to Make Palindrome | `n - LPS` |
| Dungeon Game | Grid DP, par **reverse (suffix) soch** zaroori |
| Maximal Square | Grid DP, answer **saare cells pe max** |
| Interleaving String | `(i, j)`, teesra index `k = i + j` derive hota hai |

**Signals:**

1. **Do strings** diye hain aur "common", "convert", "match", "interleave", "subsequence of one in other"
2. **Grid** + sirf right/down (ya fixed directions) moves + min/max/count
3. Constraints `n, m <= 1000-2000` (state `n × m` banta hai)

---

# Subsequence vs Substring (sabse common confusion)

|  | **Subsequence** (non-contiguous) | **Substring / Subarray** (contiguous) |
| --- | --- | --- |
| Mismatch pe | Dono me se ek skip karo (`max`) | **Chain tut gayi,** `0` **pe reset** |
| Match pe | `1 + fun(i+1, j+1)` | `1 + fun(i+1, j+1)` |
| Answer kahan | `fun(0, 0)` | **Saare** `(i, j)` **pe max** |
| Example | LCS | Longest Common Substring, Max Length of Repeated Subarray |

---

# Correct order (recipe, 2D version)

1. `fun(i, j)` ka meaning **ek line me** likho (suffix: `a[i..]`, `b[j..]`)
2. Choices: match hone pe kya, mismatch pe kya (skip `i`, skip `j`, ya dono)
3. **Base cases:** koi ek string/grid ka end. Har problem me alag hota hai, dhyaan se
4. Memo: `memo[n+1][m+1]` (kyunki `i == n` valid state hai)
5. Answer `(0, 0)` pe ya saare cells pe

---

# Template 1: Grid Paths (count)

```cpp
// Unique Paths II: obstacles ke saath (0,0) se (R-1,C-1) tak ke tareeke
int fun(int r, int c) {                        // (r,c) se end tak ke tareeke
    if (r >= R || c >= C || grid[r][c] == 1) return 0;   // bahar ya obstacle
    if (r == R - 1 && c == C - 1) return 1;
    if (memo[r][c] != -1) return memo[r][c];
    return memo[r][c] = fun(r + 1, c) + fun(r, c + 1);
}
```

> **Order dhyaan se:** Obstacle check **target check se pehle**. Agar end cell hi obstacle hai toh answer `0` hona chahiye.

---

# Template 2: Grid Min/Max + "Max over all cells"

**Min Path Sum:**

```cpp
int fun(int r, int c) {
    if (r == R - 1 && c == C - 1) return grid[r][c];
    if (r >= R || c >= C) return INF;
    if (memo[r][c] != -1) return memo[r][c];
    return memo[r][c] = grid[r][c] + min(fun(r + 1, c), fun(r, c + 1));
}
```

**Maximal Square** (answer saare cells pe max, Part 1 ke Kadane jaisa "yahin se shuru"):

```cpp
int fun(int r, int c) {                        // (r,c) top-left wale sabse bade square ki side
    if (r >= R || c >= C || mat[r][c] == '0') return 0;
    if (memo[r][c] != -1) return memo[r][c];
    return memo[r][c] = 1 + min({fun(r + 1, c), fun(r, c + 1), fun(r + 1, c + 1)});
}

int best = 0;
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        best = max(best, fun(r, c));
return best * best;                            // area
```

> **Kyun** `min` **of teen?** Square tabhi bada ban sakta hai jab right, down aur diagonal teeno taraf square ban sake. Sabse chhota wala limit karta hai.

**Reverse (suffix) soch ka example, Dungeon Game:** Forward chalte hue do cheezein track karni padti (abhi ki health, aur ab tak ki minimum health). Isliye **end se socho:**

```cpp
int fun(int r, int c) {                        // (r,c) pe pahunchne ke liye minimum health chahiye
    if (r >= R || c >= C) return INF;
    if (r == R - 1 && c == C - 1) return max(1, 1 - dungeon[r][c]);
    if (memo[r][c] != -1) return memo[r][c];
    int need = min(fun(r + 1, c), fun(r, c + 1)) - dungeon[r][c];
    return memo[r][c] = max(1, need);          // health kabhi 1 se neeche nahi
}
```

> **Rule:** Jab forward state me ek se zyada cheezein track karni pad rahi hon, **ulta (suffix) socho.** Tumhara suffix-style top-down yahan naturally kaam aata hai.

Isi family me: Triangle, Minimum Falling Path Sum, Cherry Pickup (do walkers, state `(step, r1, r2)`).

---

# Template 3: LCS (subsequence, do strings)

```cpp
int fun(int i, int j) {                        // a[i..] aur b[j..] ka LCS length
    if (i == n || j == m) return 0;
    if (memo[i][j] != -1) return memo[i][j];

    if (a[i] == b[j])
        return memo[i][j] = 1 + fun(i + 1, j + 1);        // match, dono badhao
    return memo[i][j] = max(fun(i + 1, j), fun(i, j + 1)); // ek skip karo
}
```

> **Match pe skip try karne ki zarurat nahi.** Match mil gaya toh use lena hamesha safe hai.

**LCS ke dost (hidden uses), sab LCS length se nikalte hain:**

| Problem | Formula |
| --- | --- |
| Longest Palindromic Subsequence | `LCS(s, reverse(s))` |
| Delete Operation for Two Strings | `n + m - 2·LCS` |
| Min insertions + deletions `A → B` | `(n - LCS) + (m - LCS)` |
| Shortest Common Supersequence length | `n + m - LCS` |
| Min Insertions to Make Palindrome | `n - LPS` |

---

# Template 4: Edit Distance (3 choices)

```cpp
int fun(int i, int j) {                        // a[i..] ko b[j..] banane ke min operations
    if (i == n) return m - j;                  // a khatam, b ke bache chars INSERT
    if (j == m) return n - i;                  // b khatam, a ke bache chars DELETE
    if (memo[i][j] != -1) return memo[i][j];

    if (a[i] == b[j])
        return memo[i][j] = fun(i + 1, j + 1);          // free match

    int ins = 1 + fun(i, j + 1);               // b[j] insert kiya, b aage badha
    int del = 1 + fun(i + 1, j);               // a[i] delete kiya, a aage badha
    int rep = 1 + fun(i + 1, j + 1);           // replace, dono aage
    return memo[i][j] = min({ins, del, rep});
}
```

> **Base case LCS se alag hai:** LCS me ek string khatam = `0`, Edit Distance me bache hue chars ka **cost** dena padta hai. Isi tarah har problem ka base case **us problem ke matlab** se nikalta hai, copy-paste se nahi.

---

# Template 5: Subsequence matching (Distinct Subsequences, Wildcard)

**Distinct Subsequences** (`t` ko `s` me subsequence ke roop me kitni baar paaya ja sakta hai):

```cpp
long long fun(int i, int j) {                  // s[i..] me t[j..] kitni baar
    if (j == m) return 1;                      // t poora ban gaya
    if (i == n) return 0;
    if (memo[i][j] != -1) return memo[i][j];

    long long ways = fun(i + 1, j);            // s[i] skip
    if (s[i] == t[j]) ways += fun(i + 1, j + 1);   // s[i] use karke match
    return memo[i][j] = ways;
}
```

**Wildcard Matching** (`?` ek char, `*` koi bhi sequence):

```cpp
bool fun(int i, int j) {                       // s[i..] aur p[j..] match karte hain?
    if (j == m) return i == n;
    if (memo[i][j] != -1) return memo[i][j];

    bool res;
    if (p[j] == '*')
        res = fun(i, j + 1) || (i < n && fun(i + 1, j));   // '*' khali, ya ek char kha lo
    else
        res = (i < n) && (p[j] == '?' || p[j] == s[i]) && fun(i + 1, j + 1);
    return memo[i][j] = res;
}
```

> **Distinct Subsequences me count aur Part 2 ke "Count Subsets" ka relation:** dono me "lo ya skip" hai. Farak ye ki yahan lene ki **condition match hai**, budget nahi.

Regex Matching (`.` aur `x*` = zero ya zyada `x`) isi ka bhai hai: `*` pe do choices (zero baar le ya ek baar le aur `i` aage badhao, `j` wahi).

---

# Template 6: Substring variant (reset to 0)

```cpp
// Maximum Length of Repeated Subarray / Longest Common Substring
int fun(int i, int j) {                        // a[i..], b[j..] ka common PREFIX length
    if (i == n || j == m) return 0;
    if (memo[i][j] != -1) return memo[i][j];
    if (a[i] != b[j]) return memo[i][j] = 0;   // chain tuti, reset
    return memo[i][j] = 1 + fun(i + 1, j + 1);
}

int best = 0;
for (int i = 0; i < n; i++)
    for (int j = 0; j < m; j++)
        best = max(best, fun(i, j));           // saare starting pairs pe max
```

---

# Template 7: Teesra index derive hota hai (Interleaving String)

`s3` ka index `k = i + j` hamesha hota hai, isliye state me alag se `k` nahi chahiye.

```cpp
// pehle check: n + m == s3.size(), warna seedha false
bool fun(int i, int j) {                       // s1[i..], s2[j..] se s3[i+j..] ban sakta hai?
    if (i == n && j == m) return true;
    if (memo[i][j] != -1) return memo[i][j];

    int k = i + j;
    bool res = false;
    if (i < n && s1[i] == s3[k]) res = fun(i + 1, j);
    if (!res && j < m && s2[j] == s3[k]) res = fun(i, j + 1);
    return memo[i][j] = res;
}
```

> **State minimize karna:** Agar koi index baaki do se nikal sakta hai, usse state me mat rakho. Cherry Pickup me bhi yehi hai (`c = step - r`).

---

# Combine: 2D DP ko dusre topics ke saath

| Situation | Kya lagana hai |
| --- | --- |
| Grid me sirf **right/down** (monotone moves) | DP (DAG hai, cycle nahi) |
| Grid me **4 directions**, shortest path | **BFS / Dijkstra** (cycle hai, DP nahi chalega) |
| 4 directions par **strictly increasing values** (no cycle) | **DFS + memo** (Longest Increasing Path in Matrix) |
| Grid + "minimum initial value chahiye" (Dungeon Game) | Reverse DP, ya **BS on answer** + simulate |
| Binary matrix me rectangle/square | DP (Maximal Square) ya **prefix sum 2D** |
| Strings me word dictionary | DP + **hash set / Trie** (Word Break, Part 1) |
| LIS (Part 4 me aayega) | `LIS(a) = LCS(a, sorted unique a)`, ye link yaad rakhna |
| Do strings ka count of ways | Part 2 jaisa count + `(i, j)` state (Distinct Subsequences) |

> **Chooser:** Moves **monotone** hain (state kabhi wapas nahi aati) → DP. Wapas aa sakti hai → graph algorithm. Ye ek sawaal bohot saari galat DP attempts bachata hai.

---

# Modification Cheat Sheet

| Twist | Kya karna hai |
| --- | --- |
| Obstacles / blocked cells | `return 0` (count) ya `INF` (min). Start/end blocked ho toh pehle hi check |
| Diagonal moves bhi allowed | Ek aur `fun(r+1, c+1)` call |
| Path print karna | Memo ke baad `(0,0)` se chalo, jis choice ki value match kare wo lo |
| LCS string print karna | `(0,0)` se: match pe char lo, warna jo max wala raasta ho |
| Subsequence → Substring | Mismatch pe `0`, answer saare cells pe max |
| Length → Count | `max` → `+`, base `1/0` |
| Operations ke alag costs | `1 +` ki jagah apni cost (Weighted Edit Distance) |
| "At most k obstacles eliminate" | State me `k`: `(r, c, k)` (aur ye usually BFS hai) |
| Do walkers (Cherry Pickup) | `(step, r1, r2)`, `c = step - r` |
| `n, m` 5000 ke aas-paas | `n × m` memo bada, bottom-up + rolling array chahiye |

---

# Trigger Table

| Problem me ye dikhe | Kya lagana hai |
| --- | --- |
| "Grid, sirf right/down, tareeke" | Grid paths count (T1) |
| "Grid, min/max sum path" | Grid path sum (T2) |
| "Largest square/rectangle of 1s" | Max over all cells (T2) |
| "Minimum initial health/value" | Reverse DP (T2, Dungeon Game) |
| "Longest common subsequence" | LCS (T3) |
| "Longest palindromic subsequence", "min deletions to make equal/palindrome" | LCS ka hidden form (T3) |
| "Convert A to B with insert/delete/replace" | Edit Distance (T4) |
| "`t` kitni baar `s` ka subsequence hai" | Distinct Subsequences (T5) |
| "Pattern matching, `?`, `*`, `.`" | Wildcard/Regex (T5) |
| "Longest common **substring/subarray**" | Substring variant (T6) |
| "s3 ko s1, s2 se interleave karke banao" | Derived index (T7) |
| Grid me 4 directions, shortest path | **DP nahi, BFS** |

---

# Common Mistakes

1. **Subsequence aur substring ka formula mix.** Substring me mismatch pe `0` aur global max, subsequence me `max` of skips.
2. **Base case copy-paste.** LCS ka `0` Edit Distance me galat hai, wahan bache chars ka cost aata hai.
3. **Answer** `(0, 0)` **pe dhundna jab saare cells pe max chahiye** (Maximal Square, Common Substring).
4. **Grid me obstacle/end cell ka order.** Obstacle check target check se pehle.
5. **Bounds check bhoolna** (`r >= R`, `c >= C`) memo access se pehle.
6. **Memo size** `[n][m]` **rakhna.** `i == n` valid state hai, `[n+1][m+1]` chahiye, ya base case memo se pehle check karo.
7. **Forward soch jab reverse chahiye** (Dungeon Game). Do cheezein track karni pad rahi hon toh ulta socho.
8. **4-direction grid pe DP lagana.** State wapas aati hai, cycle hai. BFS/Dijkstra ya monotone condition ke saath DFS+memo.
9. **Wildcard me** `s[i]` **access bina** `i < n` **check ke.**
10. **Distinct Subsequences me** `int` **overflow.** `long long` lo.
11. **Interleaving me lengths ka check bhoolna** (`n + m != s3.size()`).
12. **Match pe bhi skip try karna LCS me.** Galat nahi, par bekaar kaam aur confusing.
13. **Failing case pe patch maarna.** Chhote input (2-3 chars) pe `memo` ko 2D table ki tarah print karo, haath se bharo aur compare karo. 2D me ye sabse tez debug hai.

---

# Complete DP Part 3 Checklist

Agar tumhe ye sab aata hai, toh 2D DP (grid + strings) locked hai:

1. Pehchanna: do sequences ya grid = `(i, j)`, aur `(i, j)` ka matlab ek line me
2. Subsequence vs substring (skip vs reset, `(0,0)` vs global max)
3. Grid: count, min/max, obstacles, "max over all cells"
4. Reverse (suffix) soch jab forward state bhaari ho (Dungeon Game)
5. LCS aur uske hidden forms (LPS, delete operations, supersequence)
6. Edit Distance ke teen choices aur sahi base cases
7. Pattern matching: Wildcard, Regex, Distinct Subsequences
8. Derived index se state chhota karna (Interleaving)
9. Kab DP, kab BFS/DFS+memo (monotone moves ka sawaal)
10. Hidden form pehchanna: problem naam se LCS nahi lagti, par formula wahi hai

---

# Practice Order (Part 3, curated)

**Core 6:**

1. Minimum Path Sum (T2)
2. Maximal Square (T2, max over all cells)
3. Longest Common Subsequence (T3)
4. Edit Distance (T4)
5. Distinct Subsequences (T5)
6. Maximum Length of Repeated Subarray (T6, substring variant)

**Bonus (time ho toh):** Unique Paths II (T1), Dungeon Game (reverse thinking), Delete Operation for Two Strings (hidden LCS), Longest Palindromic Subsequence (hidden LCS), Wildcard Matching, Interleaving String.

Ek habit banao: Core 3 (LCS) karne ke baad **Delete Operation for Two Strings** turant solve karo bina naya DP likhe, sirf LCS ka formula lagake. Wahi "hidden pehchanna" ki practice hai.

Core 6 karke jahan atko code paste karna. Sab smooth gaya toh Part 4 (Subsequence + Interval DP: LIS, Burst Balloons, MCM, Palindrome Partitioning) shuru kar dein?
