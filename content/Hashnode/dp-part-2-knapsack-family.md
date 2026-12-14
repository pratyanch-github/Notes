---
title: 'DP Part 2: Knapsack Family'
date: '2026-12-07T17:39:04.823Z'
slug: dp-part-2-knapsack-family
coverImage: >-
  https://cdn.hashnode.com/uploads/covers/6ad23a93c0d3083fbb6f37d3/952a2d85-f17a-4f72-8689-00efa6414131.jpg
---
# Knapsack kab lagana hai? (3 guiding questions)

1. **Mere paas items/choices ki list hai, aur har ek ko lena ya na lena decide karna hai?**
2. **Koi budget hai jo lene se khatam hota hai?** (weight, target sum, paisa, time, count). Ye budget **state ki doosri dimension** banta hai.
3. **Teen cheezein tay karo:**
   - Item **reuse** ho sakta hai? (0/1 ya unbounded)
   - **Goal** kya hai? (max / min / count / possible)
   - **Order matter** karta hai? (combinations ya permutations)

> **Core idea:** Knapsack = Part 1 ka **Take/Skip** + ek **budget**. Robber me constraint "adjacent mat lo" thi, isliye `i + 2` pe jump kiya. Yahan constraint "budget" hai, isliye `cap` state me aata hai. **Skeleton wahi hai, constraint alag jagah encode hota hai.**

---

# DP ka Map (kab kaunsa, poore 5 parts ka)

Koi bhi DP problem dekho, pehle **structure** pehchano. State usi se nikalta hai:

| Problem ka structure | Family | Typical state | Part |
| --- | --- | --- | --- |
| Ek sequence, local constraint (adjacent, jump) | Take/Skip, jump loops | `i` | 1 |
| Items + **budget** (sum, weight, count) | **Knapsack** | `(i, remaining)` | **2** |
| Do strings / do sequences | LCS-type | `(i, j)` | 3 |
| Grid | Path DP | `(r, c)` | 3 |
| Subsequence (increasing, palindromic) | LIS-type | `(i, prev)` ya `(i, j)` | 4 |
| Range `[l, r]` ko todna/merge karna | Interval DP | `(l, r)` | 4 |
| Buy/sell, "state" badalti rehti hai | State machine | `(i, state)` | 5 |
| `n <= 20`, subset of items use ho chuka | Bitmask | `(mask)` | 5 |

Part 1 ke topics yahin fit hote hain: Robber = sequence + local constraint, Word Break = sequence + cut loop. Part 2 me **budget** aata hai.

---

# Hidden Knapsack kaise pehchanein

Ye problems naam me knapsack nahi bolti, par hain wahi:

| Problem | Asli structure |
| --- | --- |
| Partition Equal Subset Sum | Subset sum = `total/2` ban sakta hai? (0/1, boolean) |
| Target Sum (`+`/`-` lagao) | Algebra se **count subsets** me badal jaata hai |
| Last Stone Weight II | Do groups ka min difference = subset sum |
| Perfect Squares | **Coin Change**, coins = perfect squares |
| Combination Sum IV, Climbing Stairs | Unbounded, **order matters** |
| Ones and Zeroes | 0/1 knapsack, **do budgets** (zeros, ones) |
| Number of Dice Rolls With Target | Har dice ek group, ek face chuno, sum = budget |

**Signals:**

1. "**Subset**", "**sum equals**", "**target**", "**coins**", "**partition**", "**at most m of X and n of Y**"
2. Items ki list + koi total jo exceed nahi karna / hit karna hai
3. `n <= 200`, sum/target `<= 1e4` jaisa constraint (state `n × W` ban sake)

---

# Do binary cheezein jo sab alag karti hain

| Twist | `fun(i + 1, ...)` (0/1) | `fun(i, ...)` (unbounded) |
| --- | --- | --- |
| Item reuse | Nahi, ek baar | Haan, jitni baar |

> **Poora 0/1 vs unbounded ka farak ek token hai:** take ke baad `i + 1` pe jao (0/1) ya `i` pe hi raho (unbounded).

|  | Combinations | Permutations |
| --- | --- | --- |
| Example | Coin Change II | Combination Sum IV |
| State | `(i, amt)` | `(amt)` (i hata do) |
| Structure | Items fixed order me, take/skip | **Har step pe saare items me se loop** |
| Kyun | Fixed order se `[1,2]` aur `[2,1]` ek hi count hote hain | Har position pe koi bhi item, toh order alag gina jaata hai |

---

# Correct order (Part 1 ka recipe + budget step)

1. `fun(i, budget)` = "items `i..n-1` se, `budget` bacha hai, best answer"
2. Choices: take / skip (reuse ho toh `i` same rehta hai)
3. **Take tabhi, jab item budget me fit ho** (`wt[i] <= cap`)
4. Base: `i == n` (aur target problems me `budget == 0`)
5. Memo: `memo[i][budget]`

---

# Template 1: 0/1 Knapsack (max value)

```cpp
int fun(int i, int cap) {                      // items i..n-1, cap bacha hai
    if (i == n) return 0;
    if (memo[i][cap] != -1) return memo[i][cap];

    int skip = fun(i + 1, cap);
    int take = 0;
    if (wt[i] <= cap)                          // fit hota hai tabhi lo
        take = val[i] + fun(i + 1, cap - wt[i]);
    return memo[i][cap] = max(skip, take);
}
// memo: (n) x (W + 1), -1 se fill
```

---

# Template 2: Subset Sum (boolean), Partition Equal Subset Sum

```cpp
bool fun(int i, int t) {                       // i.. se t sum ban sakta hai?
    if (t == 0) return true;
    if (i == n) return false;
    if (memo[i][t] != -1) return memo[i][t];

    bool res = fun(i + 1, t);                  // skip
    if (a[i] <= t) res = res || fun(i + 1, t - a[i]);   // take
    return memo[i][t] = res;
}

// Partition Equal Subset Sum
int total = accumulate(a.begin(), a.end(), 0);
if (total % 2) return false;                   // odd sum ka equal partition nahi
return fun(0, total / 2);
```

> **Hidden step:** "Do equal halves" ko "ek subset ka sum `total/2`" me badalna. Ek half mil gaya toh doosra apne aap ban gaya.

---

# Template 3: Count Subsets + Target Sum (algebra transform)

```cpp
int fun(int i, int t) {                        // i.. se t sum banane ke tareeke
    if (i == n) return t == 0;                 // t == 0 pe ruk mat, aage zeros ho sakte hain
    if (memo[i][t] != -1) return memo[i][t];

    int ways = fun(i + 1, t);                  // skip
    if (a[i] <= t) ways += fun(i + 1, t - a[i]);   // take
    return memo[i][t] = ways;
}
```

**Target Sum** (har number ke aage `+` ya `-`, total `target` chahiye):

```text
P = jinke aage +,  N = jinke aage -
P - N = target
P + N = total
=> 2P = total + target  =>  P = (total + target) / 2
```

```cpp
if ((total + target) < 0 || (total + target) % 2) return 0;   // invalid
return fun(0, (total + target) / 2);           // P sum wale subsets kitne
```

> **Zero wali gotcha:** `t == 0` pe `return 1` kar diya toh `[0, 0, 1]` jaise arrays me zeros ko lene/na lene ke tareeke miss ho jaate hain. Isliye count version me `i == n` **pe** `t == 0` **check karo**.

Seedha bhi ho sakta hai (`fun(i, cur)` me `+`/`-` dono try karo, memo me `cur + total` offset), par transform wala chhota aur `O(n × sum)` rehta hai.

---

# Template 4: Unbounded (Coin Change min, Coin Change II count)

**Min coins** (reuse allowed, bas take ke baad `i` same):

```cpp
const int INF = 1e9;

int fun(int i, int amt) {
    if (amt == 0) return 0;
    if (i == n) return INF;                    // coins khatam, amt bacha hai
    if (memo[i][amt] != -1) return memo[i][amt];

    int skip = fun(i + 1, amt);
    int take = INF;
    if (coins[i] <= amt)
        take = 1 + fun(i, amt - coins[i]);     // i NAHI badhta, dobara le sakte hain
    return memo[i][amt] = min(skip, take);
}
// ans = fun(0, amount) >= INF ? -1 : fun(0, amount)
```

**Count combinations** (Coin Change II): `min` ki jagah `+`, base `amt == 0 → 1`, `i == n → 0`:

```cpp
int fun(int i, int amt) {
    if (amt == 0) return 1;
    if (i == n) return 0;
    if (memo[i][amt] != -1) return memo[i][amt];
    int ways = fun(i + 1, amt);
    if (coins[i] <= amt) ways += fun(i, amt - coins[i]);
    return memo[i][amt] = ways;
}
```

> **Perfect Squares:** coins = `{1, 4, 9, 16, ...}` jo `<= n` hon, phir seedha Coin Change min. Hidden knapsack ka best example.

---

# Template 5: Permutations (order matters), Combination Sum IV

`i` hata do, **har step pe saare items me se loop**:

```cpp
long long fun(int t) {                         // t sum banane ke ordered tareeke
    if (t == 0) return 1;
    if (memo[t] != -1) return memo[t];
    long long ways = 0;
    for (int x : nums)
        if (x <= t) ways += fun(t - x);        // koi bhi item pehle aa sakta hai
    return memo[t] = ways;                     // problem ke hisaab se % MOD
}
```

> **Connect:** Ye Part 1 ka **Template 3 (loop over choices)** + target budget hai. Climbing Stairs bhi yahi hai (`nums = {1, 2}`). Isliye Part 1 ka sab kuch Part 2 me ghul-mil jaata hai.

---

# Template 6: Multiple budgets (Ones and Zeroes)

**Jitne alag budgets, utni state dimensions.**

```cpp
// kam se kam kitne strings chun sakte ho ki total zeros <= m, ones <= n
int fun(int i, int z, int o) {                 // z zeros aur o ones bache hain
    if (i == n) return 0;
    if (memo[i][z][o] != -1) return memo[i][z][o];

    int skip = fun(i + 1, z, o);
    int take = 0;
    if (zeros[i] <= z && ones[i] <= o)
        take = 1 + fun(i + 1, z - zeros[i], o - ones[i]);
    return memo[i][z][o] = max(skip, take);
}
```

Isi family me: Profitable Schemes (`(i, peopleLeft, profitSoFar capped)`).

---

# Template 7: State = "ab tak ka sum" (Last Stone Weight II, min difference)

Budget ko "bacha hua" ki jagah **"ab tak jama hua"** ke roop me bhi rakh sakte ho. Jab final answer us jama hue sum ka function ho, tab ye natural hai.

```cpp
// Stones ko do groups me baanto, |sum1 - sum2| minimum
int fun(int i, int cur) {                      // cur = group 1 ka ab tak ka sum
    if (i == n) return abs(total - 2 * cur);   // group2 = total - cur
    if (memo[i][cur] != -1) return memo[i][cur];
    return memo[i][cur] = min(fun(i + 1, cur + a[i]),   // group 1 me
                              fun(i + 1, cur));          // group 2 me
}
```

> **Hidden step:** "Stones todna" ko "do groups ka min difference" me badalna, phir wo subset sum hai.

---

# Template 8: Grouped choice (Number of Dice Rolls With Target Sum)

Har dice **ek group** hai, usme se **ek face** chuno. Ye Part 1 ka loop-over-choices + target budget hai.

```cpp
int fun(int d, int t) {                        // d dice bache, t sum chahiye
    if (d == 0) return t == 0;
    if (t <= 0) return 0;                      // har dice >= 1, toh t <= 0 impossible
    if (memo[d][t] != -1) return memo[d][t];

    long long ways = 0;
    for (int f = 1; f <= k && f <= t; f++)
        ways += fun(d - 1, t - f);
    return memo[d][t] = ways % MOD;
}
```

---

# Template 9: DP + Binary Search (concepts combine)

**Maximum Profit in Job Scheduling:** jobs ke `[start, end, profit]`, overlapping nahi chun sakte. Structure Take/Skip hai, par "take karne ke baad **kahan jaana hai**" ke liye **BS** chahiye.

```cpp
// jobs ko start ke hisaab se sort karo; starts[] = sorted start times
int fun(int i) {                               // jobs i..n-1 se max profit
    if (i == n) return 0;
    if (memo[i] != -1) return memo[i];

    int skip = fun(i + 1);
    int nxt = lower_bound(starts.begin(), starts.end(), jobs[i].end) - starts.begin();
    int take = jobs[i].profit + fun(nxt);      // pehla job jo end ke baad shuru ho
    return memo[i] = max(skip, take);
}
```

> **Ye combination pehchanna seekho:** DP ka **take** step kisi jagah jump karta hai, aur wo jagah **sorted data pe BS** se milti hai. Same pattern: Maximum Earnings From Taxi, Non-overlapping Intervals (weighted). Sorting + DP + BS = teen topics ek problem me.

---

# DP vs BS vs Greedy: sahi option kaise chunein

| Problem ka signal | Kya lagana hai |
| --- | --- |
| Choices ka asar aage ke options pe, `n <= 1e3`, count/min/max | **DP** |
| "Minimize the maximum", feasibility check monotonic, range bahut bada | **BS on answer** |
| Local choice provably optimal (exchange argument), sorted order matters | **Greedy** |
| "Saare combinations list karo" | **Backtracking** |
| Graph shortest path | **BFS / Dijkstra** |
| Ek hi problem ke do solution | Dono dekho: Split Array Largest Sum me DP bhi hai (`n² m`) aur BS on answer bhi (`n log S`), BS tez hai |

**Coin Change me greedy kab chalta hai?** Sirf jab coins "canonical" hon (jaise `1, 5, 10, 25`). General coins (`1, 3, 4` aur amount 6) pe greedy fail hota hai, isliye LeetCode me DP.

---

# Modification Cheat Sheet

| Twist | Kya karna hai |
| --- | --- |
| Reuse allowed ho gaya | `fun(i + 1, ...)` → `fun(i, ...)` |
| Har item max `c` baar | Loop `k = 0..min(c, cap / w)`: `fun(i + 1, cap - k*w)` |
| Min ki jagah count | `min` → `+`, base `0/INF` → `1/0` |
| Order matter karta hai | `i` hata do, loop over all items |
| Do budgets (zeros + ones, weight + volume) | State me dono dimension |
| "At least X profit" jaisi condition | State me `profit so far`, `min(profit, X)` se cap karo |
| Actual items print karo | Memo ke baad har state pe dekho take optimal tha ya skip |
| Weight `1e9`, values chhote | **State flip:** `dp[i][value] = min weight` (value pe state banao) |
| Sum negative ho sakta hai | Memo index me offset (`+ total`) |
| Items **exactly** `k` lene hain | State me `count`, ya `(i, k, budget)` |

---

# Trigger Table

| Problem me ye dikhe | Kya lagana hai |
| --- | --- |
| "Weights/values, capacity" | 0/1 Knapsack (T1) |
| "Subset sum", "equal partition" | Subset Sum boolean (T2) |
| "Kitne tareeke se `+`/`-` lagayein", "count subsets with sum" | Count subsets + transform (T3) |
| "Coins unlimited, minimum coins" | Unbounded min (T4) |
| "Kitni combinations se amount banta hai" | Unbounded count, `i` fixed (T4) |
| "Kitne ordered tareeke / sequences" | Permutations, `i` hata do (T5) |
| "At most m zeros aur n ones" | Multi-budget (T6) |
| "Do groups me baanto, min difference" | State = sum so far (T7) |
| "Har dice/group me se ek chuno, target sum" | Grouped choice (T8) |
| "Non-overlapping jobs, max profit" | Take/Skip + BS (T9) |
| "Perfect squares se sum" | Coin Change (T4) |
| Sum/capacity `1e9` | **State flip** ya **DP nahi** |

---

# Common Mistakes

1. **0/1 me** `fun(i, ...)` **ya unbounded me** `fun(i + 1, ...)` **likhna.** Ek token ka farak, poora answer galat.
2. **Count + zeros wale arrays me** `t == 0` **pe early return.** `i == n` pe `t == 0` check karo.
3. **Combinations aur permutations ko mix karna.** Combinations → `(i, amt)`, permutations → `(amt)` aur loop.
4. **Fit check bhoolna.** `if (wt[i] <= cap)` ke bina negative index crash/galat answer.
5. **Target Sum me parity/negative check bhoolna.** `(total + target)` odd ya negative ho toh answer `0`.
6. `INF + 1` **overflow** aur unreachable amount ko `-1` me convert na karna (Coin Change).
7. **Memo size galat.** `memo[n][W + 1]`, aur budget dimension bahut bada ho toh (`n × W > 1e7`) sochna padega ki state sahi hai ya nahi.
8. **Multi-budget me ek dimension bhoolna.** `(i, z)` se kaam nahi chalega jab `o` bhi limit hai.
9. **Memo me store bhoolna** (Part 1 ki wahi galti).
10. **Combinations me bhi loop over all items likh dena.** `[1,2]` aur `[2,1]` dono ginne lagega.
11. **DP lagana jab greedy ya BS tez hai.** Upar ka chooser table dekho.
12. **Failing case pe patch maarna.** Chhote input (`n = 3`) pe `memo` print karo aur haath se verify karo.

---

# Complete DP Part 2 Checklist

Agar tumhe ye sab aata hai, toh Knapsack locked hai:

1. Pehchanna: items + budget = knapsack, aur hidden forms (Partition, Target Sum, Perfect Squares)
2. 0/1 vs unbounded: ek token ka farak
3. Combinations vs permutations: `(i, amt)` vs `(amt)`
4. Goal ke hisaab se base case: max `0`, min `INF`, count `1/0`, boolean
5. Algebra transform (Target Sum) aur "equal halves" → subset sum
6. Multi-budget: jitne budgets, utni dimensions
7. State = remaining vs state = sum so far
8. State flip jab weights bade par values chhote hon
9. DP + BS combine karna (Job Scheduling)
10. DP, BS, Greedy me se sahi option chunna

---

# Practice Order (Part 2, curated)

**Core 6:**

1. Partition Equal Subset Sum (T2, hidden 0/1)
2. Coin Change (T4 min)
3. Coin Change II (T4 count, combinations)
4. Target Sum (T3, algebra transform)
5. Combination Sum IV (T5, permutations)
6. Ones and Zeroes (T6, two budgets)

**Bonus (time ho toh):** Perfect Squares (hidden Coin Change), Last Stone Weight II (T7), Maximum Profit in Job Scheduling (T9, DP + BS), Number of Dice Rolls With Target Sum (T8).

Coin Change II aur Combination Sum IV **ek ke baad ek** karna, dono ka farak khud feel hoga. Aur har problem me code se pehle ye likho: **budget kya hai? Reuse hai? Order matter? Goal kya?** Ye chaar jawab mil gaye toh template apne aap chunna jaata hai.

**MORE PROBLEMS:**
1049 Last Stone Weight II
↓
474 Ones and Zeroes
↓
2218 Maximum Value of K Coins
↓
879 Profitable Schemes
↓
956 Tallest Billboard (State Compression)
↓
1449 Form Largest Integer
↓
2742 Painting the Walls
↓
2585 Number of Ways to Earn Points
↓
3180 Maximum Total Reward I
↓
3181 Maximum Total Reward II
