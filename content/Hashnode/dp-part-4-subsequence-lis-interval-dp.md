---
title: 'DP Part 4: Subsequence (LIS) + Interval DP'
date: '2026-12-11T06:49:00.740Z'
slug: dp-part-4-subsequence-lis-interval-dp
coverImage: >-
  https://cdn.hashnode.com/uploads/covers/6ad23a93c0d3083fbb6f37d3/8da17cae-29f8-462b-97c3-b8e3feb4f564.jpg
---
# Kab lagana hai? (3 guiding questions)

1. **Kya answer ek *subsequence* hai jisme har element ka pichle se koi relation hai?** (bada, divisible, nested, chain) → **LIS family**. State `i` (aur kabhi-kabhi `prev`).
2. **Kya problem ek *range*** `[l, r]` **ke upar hai jise todna / merge / khatam karna hai?** Answer chhoti ranges se banta hai → **Interval DP**. State `(l, r)`.
3. **Interval me, main kya soch raha hoon: ends se ek-ek hataana, ya "sabse *aakhri* kaam kaunsa"?** Ends se hataana → *peel*. Aakhri operation chunke range ko do independent hisson me todna → *split*.

> **Core idea:** LIS family = Part 1 ka Take/Skip + "pichle chune element se relation". Interval DP = Part 3 ka `(i, j)` jahan dono pointers **ek hi sequence ke do ends** hain.

---

# DP Map me Part 4

| Structure | Family | State | Part |
| --- | --- | --- | --- |
| Ek sequence, local constraint | Take/Skip, jump | `i` | 1 |
| Items + budget | Knapsack | `(i, remaining)` | 2 |
| Do sequences / grid | LCS-type, Path | `(i, j)`, `(r, c)` | 3 |
| **Subsequence with relation** | **LIS family** | `i` **ya** `(i, prev)` | **4** |
| **Range** `[l, r]` **todna/merge** | **Interval DP** | `(l, r)` | **4** |
| Game, k parts | Partition / minimax | `(l, r)`, `(i, k)` | 4 |
| Buy/sell states, bitmask, tree DP | State machine, mask | `(i, state)`, `mask` | 5 |

---

# Hidden pehchaan

| Problem | Asli structure |
| --- | --- |
| Min deletions to make array sorted | `n - LIS` (non-decreasing ho toh `n - LNDS`) |
| Russian Doll Envelopes | **Sort + LIS** (2D ko 1D me badlo) |
| Largest Divisible Subset | Sort karke **LIS**, relation `a[j] % a[i] == 0` |
| Longest String Chain | Length se sort + LIS, relation "ek char add karke" |
| Min Removals to Make Mountain Array | `n - max(LIS ending at i + LDS starting at i - 1)` |
| Predict the Winner / Stone Game | **Interval DP**, minimax score difference |
| Burst Balloons, Cut a Stick, MCM | Interval DP, **last operation** soch |
| Palindrome Partitioning II | **Interval DP (isPal) + Part 1 cut loop** |
| Split Array Largest Sum | **k-partition DP** (ya BS on answer) |

**Constraint signals:** `n <= 2500` → LIS `O(n²)`. `n <= 1e5` → LIS `O(n log n)` (BS). `n <= 300-500` → interval DP `O(n³)`.

---

# Part A: LIS Family

# Template 1: LIS (do tareeke, dono jaano)

**Tareeka 1: "**`i` **se shuru hone wali LIS"** (Part 3 wala "yahin se shuru" state):

```cpp
int fun(int i) {                              // a[i] se SHURU hone wali LIS ki length
    if (memo[i] != -1) return memo[i];
    int best = 1;                             // sirf a[i] khud
    for (int j = i + 1; j < n; j++)
        if (a[j] > a[i]) best = max(best, 1 + fun(j));
    return memo[i] = best;
}

int ans = 0;
for (int i = 0; i < n; i++) ans = max(ans, fun(i));   // saare starts pe max, fun(0) nahi
```

**Tareeka 2: Take/Skip +** `prev` (Part 1 ka seedha extension):

```cpp
int fun(int i, int prev) {                    // prev = pichle chune ka index, -1 = koi nahi
    if (i == n) return 0;
    if (memo[i][prev + 1] != -1) return memo[i][prev + 1];   // +1 offset
    int skip = fun(i + 1, prev);
    int take = 0;
    if (prev == -1 || a[i] > a[prev]) take = 1 + fun(i + 1, i);
    return memo[i][prev + 1] = max(skip, take);
}
```

`O(n log n)` **(BS notes ka Template 12):**

```cpp
vector<int> tails;
for (int x : a) {
    auto it = lower_bound(tails.begin(), tails.end(), x);   // non-decreasing ke liye upper_bound
    if (it == tails.end()) tails.push_back(x);
    else *it = x;
}
return tails.size();                          // sirf LENGTH, tails khud LIS nahi hai
```

> **Kab kaunsa:** `n <= 2500` ya chahiye count/actual sequence → DP. `n` bada aur sirf length → `tails`.

---

# Template 2: Count of LIS (pair return)

Jab "kitni LIS" chahiye, har state `{length, count}` return kare.

```cpp
pair<int,int> fun(int i) {                    // a[i] se shuru: {LIS length, kitni aisi LIS}
    if (memo[i].first != -1) return memo[i];  // memo ko {-1, 0} se init karo
    int len = 1, cnt = 1;
    for (int j = i + 1; j < n; j++) {
        if (a[j] <= a[i]) continue;
        auto [l, c] = fun(j);
        if (l + 1 > len)       { len = l + 1; cnt = c; }   // behtar length mili, count reset
        else if (l + 1 == len) cnt += c;                   // barabar length, count jodo
    }
    return memo[i] = {len, cnt};
}
// maxLen = saare i pe max length; answer = un i ka cnt jinki len == maxLen, unka sum
```

---

# Template 3: Custom relation + Sort + Reconstruct (Largest Divisible Subset)

**Hidden insight:** Divisibility **transitive** hai (`a | b` aur `b | c` ⇒ `a | c`), aur sort ke baad chain sirf aage badhti hai. Isliye ye LIS ban jaata hai, bas `>` ki jagah `%`.

```cpp
sort(a.begin(), a.end());

int fun(int i) {                              // a[i] sabse chhota ho, chain ki max length
    if (memo[i] != -1) return memo[i];
    int best = 1;
    for (int j = i + 1; j < n; j++)
        if (a[j] % a[i] == 0) best = max(best, 1 + fun(j));
    return memo[i] = best;
}

// actual subset: best start i chuno, phir chain follow karo
int i = /* argmax fun(i) */;
vector<int> res;
while (true) {
    res.push_back(a[i]);
    int nxt = -1;
    for (int j = i + 1; j < n; j++)
        if (a[j] % a[i] == 0 && fun(j) == fun(i) - 1) { nxt = j; break; }
    if (nxt == -1) break;
    i = nxt;
}
```

Same recipe: Longest String Chain (words ko length se sort, relation = "ek char delete karke ban jaaye"), Max Sum Increasing Subsequence (length ki jagah sum).

---

# Template 4: 2D ko 1D (Russian Doll: Sort + LIS + BS)

Envelope `(w, h)` tabhi nest hota hai jab **dono strictly bade** hon. Trick: **width ascending sort, height descending sort (ties pe)**, phir sirf heights pe LIS.

```cpp
sort(env.begin(), env.end(), [](auto& x, auto& y) {
    return x[0] != y[0] ? x[0] < y[0] : x[1] > y[1];    // width asc, height DESC
});

vector<int> tails;
for (auto& e : env) {
    auto it = lower_bound(tails.begin(), tails.end(), e[1]);
    if (it == tails.end()) tails.push_back(e[1]);
    else *it = e[1];
}
return tails.size();
```

> **Height descending kyun?** Same width wale envelopes ek doosre me nest nahi ho sakte. Descending order me unki heights increasing sequence bana hi nahi sakti, toh LIS unhe kabhi saath nahi chunega.

> **Ye teen topics ek problem me hai:** Sorting + LIS DP + Binary Search. Isi pattern pe Maximum Height by Stacking Cuboids, Box Stacking.

---

# Template 5: Bitonic (LIS dono taraf se)

**Minimum Removals to Make Mountain Array:** peak `i` pe, left se increasing aur right se decreasing chahiye. Dono ko alag compute karo, peak pe jodo.

```cpp
int endInc(int i) {                           // i pe KHATAM hone wali increasing subsequence
    if (e[i] != -1) return e[i];
    int best = 1;
    for (int j = 0; j < i; j++)
        if (a[j] < a[i]) best = max(best, 1 + endInc(j));
    return e[i] = best;
}
int startDec(int i) {                         // i se SHURU hone wali decreasing subsequence
    if (s[i] != -1) return s[i];
    int best = 1;
    for (int j = i + 1; j < n; j++)
        if (a[j] < a[i]) best = max(best, 1 + startDec(j));
    return s[i] = best;
}

int mountain = 0;
for (int i = 1; i < n - 1; i++)
    if (endInc(i) >= 2 && startDec(i) >= 2)   // dono taraf kam se kam ek element
        mountain = max(mountain, endInc(i) + startDec(i) - 1);   // peak do baar gina, -1
return n - mountain;
```

---

# Part B: Interval DP

**Pehchaan ke 3 signals:**

1. Operation **ek range** pe hota hai jo shrink / merge hoti hai
2. Answer `[l, r]` ka answer `[l, k]` aur `[k+1, r]` jaisi **chhoti ranges** se banta hai
3. `n <= 300-500` (state `n²`, transition `n` = `O(n³)`)

**Do flavours:**

|  | **Peel** (ends se hatao) | **Split** (aakhri operation `k` chuno) |
| --- | --- | --- |
| Transition | `(l+1, r)`, `(l, r-1)`, `(l+1, r-1)` | Loop `k`, `fun(l,k) + fun(k,r) + cost` |
| Cost | `O(n²)` | `O(n³)` |
| Examples | Palindromes, Stone Game, LPS | Burst Balloons, MCM, Cut Stick |

> Top-down me **bottom-up wali "length ke order me fill karo" ki tension nahi** hai, recursion apne aap chhoti ranges pehle solve kar leta hai.

---

# Template 6: Peel (Palindromes)

```cpp
// Longest Palindromic Subsequence
int fun(int l, int r) {                       // s[l..r] ki LPS
    if (l > r) return 0;
    if (l == r) return 1;
    if (memo[l][r] != -1) return memo[l][r];
    if (s[l] == s[r]) return memo[l][r] = 2 + fun(l + 1, r - 1);
    return memo[l][r] = max(fun(l + 1, r), fun(l, r - 1));
}
```

`isPal(l, r)` **table** (substring palindrome, aage bohot kaam aayega):

```cpp
bool isPal(int l, int r) {                    // s[l..r] palindrome hai?
    if (l >= r) return true;
    if (pm[l][r] != -1) return pm[l][r];
    return pm[l][r] = (s[l] == s[r]) && isPal(l + 1, r - 1);
}
```

Isse: Longest Palindromic Substring (saare `(l, r)` pe check, max length), Count Palindromic Substrings (count).

> **Part 3 se link:** `LPS = LCS(s, reverse(s))`. Dono sahi hain, interval wala seedha hai.

---

# Template 7: Game DP (minimax as difference)

**Predict the Winner / Stone Game:** dono players optimal khelte hain. Trick: state ki value = **"abhi khelne wale ki lead (apna - doosre ka)"**. Doosre ki turn me uska best apni lead se **ghatao**.

```cpp
int fun(int l, int r) {                       // is range me current player ki max lead
    if (l > r) return 0;
    if (memo[l][r] != INT_MIN) return memo[l][r];   // lead negative ho sakti hai, INT_MIN sentinel
    return memo[l][r] = max(a[l] - fun(l + 1, r),   // left uthao, phir doosre ki lead ghatao
                            a[r] - fun(l, r - 1));  // right uthao
}
// Predict the Winner: fun(0, n - 1) >= 0
```

> **Hidden:** "Dono optimal khelte hain" dekhte hi **minimax = difference** yaad karo. Do alag `myScore`/`opponentScore` track karne se ye ek number me simple ho jaata hai.

---

# Template 8: Split, "sabse aakhri kaam" (Burst Balloons)

**Pehle balloon phodne ki soch galat hai:** phootne ke baad neighbours badal jaate hain, subproblems dependent ho jaate hain. **Aakhri balloon** `k` socho: jab `k` last phoot-ta hai, `l` aur `r` abhi maujood hain, aur `(l, k)` aur `(k, r)` **independent** hain.

```cpp
// nums = [1, ...original..., 1] (dono ends pe 1 pad karo)
// fun(l, r) = (l, r) ke BEECH ke saare balloons phodne ka max coins (l, r exclusive)
int fun(int l, int r) {
    if (l + 1 == r) return 0;                 // beech me koi balloon nahi
    if (memo[l][r] != -1) return memo[l][r];
    int best = 0;
    for (int k = l + 1; k < r; k++)           // k = sabse AAKHRI phootne wala
        best = max(best, nums[l] * nums[k] * nums[r] + fun(l, k) + fun(k, r));
    return memo[l][r] = best;
}
// answer: fun(0, n + 1)
```

**Isi shape ki baaki problems:**

| Problem | `k` kya hai | Cost |
| --- | --- | --- |
| Burst Balloons | Aakhri balloon | `nums[l]*nums[k]*nums[r]` |
| Min Cost to Cut a Stick | Aakhri cut (`cuts` sorted, `0` aur `n` add) | `cuts[r] - cuts[l]` |
| Matrix Chain Multiplication | Aakhri multiplication ka split | `p[l-1]*p[k]*p[r]` |
| Min Score Triangulation | Edge `(l, r)` ka teesra vertex | `v[l]*v[k]*v[r]` |
| Guess Number Higher or Lower II | Pehla guess `k` (minimax: `k + max(left, right)`) | `k` |

> **Rule:** Jab "pehla" kaam lene se subproblems aapas me ulajh jaayein, **aakhri kaam** socho. Wahi range ko saaf do hisson me todta hai.

---

# Template 9: Interval + Cut Loop (Palindrome Partitioning II)

**Combine:** `isPal` interval table (Template 6) + Part 1 ka cut loop.

```cpp
int fun(int i) {                              // s[i..] ko palindromes me todne ke min cuts
    if (i == n) return -1;                    // trick: pieces - 1 = cuts, isliye -1
    if (memo[i] != -1) return memo[i];
    int best = INF;
    for (int j = i; j < n; j++)
        if (isPal(i, j)) best = min(best, 1 + fun(j + 1));
    return memo[i] = best;
}
// answer: fun(0)
```

Check: `"ab"` → `fun(0)`: piece `"a"` = `1 + fun(1)`, `fun(1)` = `1 + fun(2)` = `1 + (-1)` = `0`, toh `fun(0) = 1` cut. Sahi.

Aur **Palindrome Partitioning I** (saari partitions print karo): wahi `isPal` table + **backtracking** (DFS notes ka Template 7). DP table prune karta hai, backtracking list banata hai.

---

# Template 10: k-Partition DP (Split Array Largest Sum)

```cpp
// prefix[i] = a[0..i-1] ka sum
int fun(int i, int k) {                       // a[i..] ko k parts me todne ka min "largest sum"
    if (k == 1) return prefix[n] - prefix[i];
    if (memo[i][k] != -1) return memo[i][k];
    int best = INF;
    for (int j = i; j <= n - k; j++) {        // pehla part a[i..j]; baaki k-1 parts ko k-1 elements chahiye
        int first = prefix[j + 1] - prefix[i];
        best = min(best, max(first, fun(j + 1, k - 1)));
    }
    return memo[i][k] = best;
}
```

> **Yahan do solutions hain (BS notes ka Template 4):**
>
> - **DP:** `O(n² k)`, chhote `n`, `k` pe
> - **BS on answer:** `O(n log S)`, bade `n` pe. **Generally BS tez hai**, par DP me actual partitions bhi nikal sakte ho.

---

# Combine: Part 4 ko dusre topics ke saath

| Situation | Kya lagana hai |
| --- | --- |
| LIS + `n` bada | DP ki jagah **BS (**`tails`**)** |
| 2D relation (w, h) | **Sort** se ek dimension hatao, phir LIS (+ BS) |
| Relation transitive (divisible, nested) | Sort + LIS |
| Palindrome + "saari partitions" | **Interval table + Backtracking** |
| Palindrome + "min cuts" | **Interval table + 1D cut loop** |
| k parts me baanto, minimize max | **DP** ya **BS on answer** (BS usually) |
| Game, dono optimal | **Interval DP** (minimax as difference) |
| Range ko merge karna, cost neighbours pe | **Last operation** soch + split |
| LIS = LCS ka special case | `LIS(a) = LCS(a, sorted unique a)` |

> **Chooser:** `n <= 500` + range pe operation → interval. Subsequence + relation → LIS. "Parts me baanto" → DP ya BS. Aur constraint dekhna mat bhoolna.

---

# Modification Cheat Sheet

| Twist | Kya karna hai |
| --- | --- |
| Strictly ki jagah non-decreasing | `>` → `>=`, `tails` me `lower_bound` → `upper_bound` |
| LIS count | Pair `{len, cnt}` (T2) |
| LIS print karna | Memo ke baad `fun(j) == fun(i) - 1` follow karo (T3) |
| Min deletions to make sorted | `n - LIS` ya `n - LNDS` |
| Relation custom (divisible, chain) | Sort + `>` ki jagah relation |
| 2D (pairs, boxes) | Ek dimension sort, doosre pe LIS (ties ka order dhyaan se) |
| Interval: pehla ya aakhri | Subproblems ulajh rahe ho toh **aakhri** |
| Interval: costs neighbours pe | Dono ends pe sentinel pad (`1`) |
| Game ka score | `fun` = lead, doosre ki turn me **minus** |
| k parts | State me `k` (T10), ya BS on answer |
| Circular range | Array ko double karo ya cut karke dono cases |

---

# Trigger Table

| Problem me ye dikhe | Kya lagana hai |
| --- | --- |
| "Longest increasing / chain / nested subsequence" | LIS (T1) |
| "Kitni longest increasing subsequences" | Count LIS (T2) |
| "Divisible subset / string chain" | Sort + LIS, custom relation (T3) |
| "Envelopes / boxes nest hote hain" | Sort + LIS + BS (T4) |
| "Mountain / bitonic" | Dono taraf se LIS (T5) |
| "Palindromic subsequence/substring" | Peel interval (T6) |
| "Do players optimally array ke ends se uthate hain" | Game DP (T7) |
| "Range me aakhri kaam / burst / cut / merge" | Split interval (T8) |
| "Palindromes me todo, min cuts" | isPal + cut loop (T9) |
| "Array ko k parts me baanto" | k-Partition DP (T10) ya BS |
| "Saari partitions print karo" | Backtracking + isPal |
| `n <= 1e5`, LIS length | `tails` BS, DP nahi |

---

# Common Mistakes

1. **LIS ka answer** `fun(0)` **lena.** "Yahin se shuru" state me answer **saare** `i` **pe max**.
2. **Strict vs non-strict.** `lower_bound`/`upper_bound` aur `>` / `>=` ek saath badlo.
3. **Russian Doll me height ascending sort karna.** Same width ke envelopes chain ho jaate hain.
4. **Count LIS me equal length pe count jodna bhoolna** ya longer mile toh reset na karna.
5. `prev = -1` **ko memo index banana.** `prev + 1` offset lagao.
6. **Interval bounds confuse** (inclusive vs exclusive). Fun ke upar comment likho: `// (l, r) exclusive`, aur base case usi se nikalo.
7. **Burst Balloons me "pehla balloon" socha.** Subproblems dependent ho jaate hain. **Aakhri** socho.
8. **Game DP me sign galat.** Doosre ki lead ko **minus** karna hai. Aur sentinel `-1` nahi, `INT_MIN` (lead negative ho sakti hai).
9. `n = 1e3` **pe** `O(n³)` **interval DP.** TLE. Constraint dekho, interval ke liye `n <= 500`.
10. **Divisible Subset me sort bhoolna.** Bina sort relation ka direction hi nahi banta.
11. **Overflow:** Burst Balloons / MCM me products, `long long` lo agar values bade hon.
12. **Palindrome Partitioning II me** `-1` **trick bhoolna.** Cuts = pieces − 1.
13. **Failing case pe patch maarna.** Chhote array (n = 4) pe `memo` print karo aur haath se verify karo. Interval DP me ye table banake dekhna sabse tez debug hai.

---

# Complete DP Part 4 Checklist

Agar tumhe ye sab aata hai, toh Part 4 locked hai:

1. LIS ke teeno forms: `i` se shuru, `(i, prev)` take/skip, `O(n log n)` tails
2. Count LIS, print LIS, strict vs non-strict
3. Custom relation + sort (divisible, string chain) aur kab ye LIS ban jaata hai
4. 2D ko 1D (Russian Doll) aur tie-breaking ka reason
5. Bitonic: dono taraf se LIS
6. Interval DP: peel vs split ka farak
7. "Aakhri operation" soch (Burst Balloons, Cut a Stick, MCM)
8. Game DP: minimax as difference
9. `isPal` table + cut loop / backtracking
10. k-Partition DP vs BS on answer ka chunav
11. Constraint se pehchanna: `n` kitna hai toh kaunsa

---

# Practice Order (Part 4, curated)

**Core 6:**

1. Longest Increasing Subsequence (T1, teeno forms)
2. Number of Longest Increasing Subsequence (T2)
3. Largest Divisible Subset (T3, hidden LIS + reconstruct)
4. Russian Doll Envelopes (T4, sort + LIS + BS)
5. Burst Balloons (T8, last operation)
6. Palindrome Partitioning II (T9, interval + cut loop)

**Bonus (time ho toh):** Predict the Winner (T7), Longest Palindromic Subsequence (T6), Minimum Cost to Cut a Stick (T8), Minimum Removals to Make Mountain Array (T5), Longest String Chain (T3), Split Array Largest Sum (T10, DP aur BS dono se), Guess Number Higher or Lower II.

**Ek habit:** Burst Balloons karne ke baad **Minimum Cost to Cut a Stick** bina naya DP likhe, sirf template badal ke solve karo. Wahi "same shape pehchanna" ki practice hai.

Core 6 karke jahan atko code paste karna. Sab smooth gaya toh Part 5 (State machine, Bitmask, DP on Trees) shuru karein?
