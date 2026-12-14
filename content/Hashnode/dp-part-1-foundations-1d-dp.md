---
title: 'DP Part 1: Foundations + 1D DP'
date: '2026-12-07T17:35:47.792Z'
slug: dp-part-1-foundations-1d-dp
coverImage: >-
  https://cdn.hashnode.com/uploads/covers/6ad23a93c0d3083fbb6f37d3/5b5ba890-ae34-4f38-be25-79ee6f26cc0d.jpg
---
# DP kab lagana hai? (3 guiding questions)

Koi bhi problem dekho, pehle ye 3 sawaal poocho:

1. **Har step pe choices hain, aur mujhe ek number chahiye?** (minimum / maximum / kitne tareeke / possible hai ya nahi). Agar **saare actual combinations list karne** hain, toh DP nahi, backtracking hai.
2. **Kya same subproblem baar-baar aa raha hai?** Brute force recursion tree draw karo. Kya wahi parameters dobara dikhte hain?
3. **State kya hai?** Future ke decisions ke liye mujhe past ka **kam se kam kitna** pata hona chahiye? (`i` = kahan tak pahunche, aur kuch extra?)

> **Core idea:** DP = **Recursion + Memoization**. Pehle brute force recursion likho, phir dekho kaunse parameters answer decide karte hain, wahi memo ka index banta hai. Tumhare DFS notes ka Template 8 yahi tha, bas ab state design seekhna hai.

---

# Hidden DP kaise pehchanein

1. **"Number of ways"** ya **"minimum/maximum ... possible"** + har step pe choices → DP ka sabse bada signal
2. Constraints: `n <= 20` bitmask, `n <= 1000-5000` `O(n²)` DP, `n <= 1e5` `O(n)` DP ya greedy. `1e9` ho toh DP nahi
3. Obvious brute force recursion hai par exponential hai
4. **"Return a number, not the combinations"** → DP. **"Return all combinations"** → backtracking
5. Greedy try karke ek counter-example mil jaaye → DP

> **Sirf ek local choice hamesha optimal ho** aur uska aage ke options pe asar na ho toh greedy. Choice aage ke options badalti ho (Robber me ek ghar lene se padosi band) toh DP.

---

# Correct order (5-step recipe, har DP pe yahi)

1. **Brute force recursion likho (suffix style):** `fun(i)` = "`i` se `n-1` tak ka best answer"
2. **Choices likho:** is step pe kya-kya kar sakte ho?
3. **Base case:** `i == n` (ya `i >= n`) pe kya return hoga?
4. **Overlap check:** kya same `i` alag-alag raaston se aa raha hai?
5. **Memo lagao:** `memo[i]`, **entry pe check, return pe store**

**Overlap ka picture** (Climbing Stairs, `fun(i) = fun(i+1) + fun(i+2)`):

```text
              fun(0)
            /        \
        fun(1)       fun(2)
        /    \       /    \
    fun(2) fun(3) fun(3) fun(4)     <- fun(2), fun(3) baar-baar
```

Memo ke baad har `i` sirf **ek baar** compute hota hai, isliye `O(2^n)` se `O(n)`.

---

# State design (sabse important skill)

> **State = wo minimum info jo future decide kare. Test:** do alag raaste ek hi state pe pahunchein toh unka **future bilkul same** hona chahiye. Agar nahi, toh state me kuch missing hai.

House Robber ke **do equivalent state designs**, dono sahi hain:

```cpp
// Design A: fun(i)  -> i se aage ka best. "Lo toh i+2 pe jao" se constraint handle hota hai
// Design B: fun(i, prevTaken) -> pichla ghar liya tha ya nahi, constraint state me hai
```

Jab constraint ko **jump me** handle kar sako (Design A), state chhota rehta hai. Jab nahi kar sakte, **extra info state me daalo** (Design B). Aage ke parts me yehi dimension badhta jaayega.

---

# Template 1: Take / Skip (House Robber)

```cpp
vector<int> memo;

int fun(int i, vector<int>& a) {
    if (i >= a.size()) return 0;               // base PEHLE, memo se pehle
    if (memo[i] != -1) return memo[i];

    int take = a[i] + fun(i + 2, a);           // lo, toh adjacent skip
    int skip = fun(i + 1, a);                  // chhodo
    return memo[i] = max(take, skip);          // STORE karke return
}

// main
memo.assign(n, -1);
return fun(0, a);
```

**Actual choice nikalna (path reconstruct):** memo bharne ke baad har state pe dekho kaunsa choice optimal tha.

```cpp
vector<int> chosen;
int i = 0;
while (i < n) {
    if (a[i] + fun(i + 2, a) >= fun(i + 1, a)) { chosen.push_back(i); i += 2; }
    else i++;
}
```

**Variants jo isi se nikalte hain:**

| Problem | Twist | Kaise |
| --- | --- | --- |
| **House Robber II** (circular) | Pehla aur aakhri adjacent | Do baar chalao: `[0..n-2]` aur `[1..n-1]`, max lo |
| **Delete and Earn** | Value `x` lo toh `x-1`, `x+1` band | `points[x] = x * count(x)` bucket banao, phir **seedha House Robber** |
| "k-adjacent allowed nahi" | `i+2` ki jagah | `i + k + 1` pe jump |

> **Delete and Earn hidden DP ka best example hai:** problem me "house" ya "adjacent" shabd hai hi nahi, par value ke buckets banate hi wahi structure ban jaata hai.

---

# Template 2: Fixed moves (Climbing Stairs, Min Cost, Count)

**Count ways** (valid end = 1, invalid = 0):

```cpp
const int MOD = 1e9 + 7;

long long fun(int i) {                         // step i se top (n) tak ke tareeke
    if (i == n) return 1;                      // ek valid tareeka mil gaya
    if (i > n) return 0;                       // overshoot, invalid
    if (memo[i] != -1) return memo[i];
    return memo[i] = (fun(i + 1) + fun(i + 2)) % MOD;
}
```

**Min cost** (Min Cost Climbing Stairs):

```cpp
int fun(int i) {                               // i se shuru karke top tak ka min cost
    if (i >= n) return 0;                      // top pe pahunch gaye
    if (memo[i] != -1) return memo[i];
    return memo[i] = cost[i] + min(fun(i + 1), fun(i + 2));
}
// answer = min(fun(0), fun(1))                // 0 ya 1 se shuru kar sakte ho
```

> **Base case ka rule:**
>
> - **Count** → valid end = `1`, invalid = `0`
> - **Min** → valid end = `0`, invalid = `INF`
> - **Max** → valid end = `0`, invalid = `-INF`
> - **Boolean** → valid end = `true`, invalid = `false`

---

# Template 3: Loop over choices (Jump Game)

Jab choices ek fixed 2-3 nahi, **ek range me** hon (`1..a[i]` tak jump kar sakte ho):

```cpp
// Jump Game II: minimum jumps
const int INF = 1e9;

int fun(int i) {
    if (i >= n - 1) return 0;                  // last index pe ya usse aage
    if (memo[i] != -1) return memo[i];

    int best = INF;
    for (int j = 1; j <= a[i]; j++)
        best = min(best, 1 + fun(i + j));
    return memo[i] = best;
}
```

```cpp
// Jump Game I: reach ho sakta hai? (boolean)
bool fun(int i) {
    if (i >= n - 1) return true;
    if (memo[i] != -1) return memo[i];
    for (int j = 1; j <= a[i]; j++)
        if (fun(i + j)) return memo[i] = 1;
    return memo[i] = 0;
}
```

Ye `O(n²)` hai. Jump Game ka **greedy** `O(n)` bhi hota hai (farthest reach track karo). Interview me jab greedy turant na dikhe, pehle DP likh do, phir optimize karo.

---

# Template 4: String 1D (conditional choices + cut loop)

**Decode Ways** (conditions ke saath count):

```cpp
int fun(int i) {                               // s[i..] decode karne ke tareeke
    if (i == n) return 1;
    if (s[i] == '0') return 0;                 // leading zero ka mapping nahi
    if (memo[i] != -1) return memo[i];

    int ways = fun(i + 1);                     // single digit
    if (i + 1 < n && (s[i] == '1' || (s[i] == '2' && s[i + 1] <= '6')))
        ways += fun(i + 2);                    // double digit 10..26
    return memo[i] = ways;
}
```

**Word Break** (cut loop: `i` se kaun-kaun si length ka piece kaato):

```cpp
bool fun(int i) {                              // s[i..] segment ho sakta hai?
    if (i == n) return true;
    if (memo[i] != -1) return memo[i];

    for (int j = i + 1; j <= n; j++)
        if (dict.count(s.substr(i, j - i)) && fun(j))
            return memo[i] = 1;
    return memo[i] = 0;
}
```

> **Cut loop pattern** (`for j in i+1..n`: piece `s[i..j)` lo, baaki `fun(j)`) aage Palindrome Partitioning, Partition Array for Max Sum jaisi problems me bhi aayega.

---

# Template 5: "Yahin se shuru / yahin pe khatam" (Kadane)

Subarray problems me state hota hai: **"subarray** `i` **pe shuru hota hai"**.

```cpp
// Maximum Subarray: fun(i) = i se shuru hone wale subarray ka best sum
int fun(int i) {
    if (i == n - 1) return a[i];
    if (memo[i] != INT_MIN) return memo[i];
    return memo[i] = a[i] + max(0, fun(i + 1));    // aage badhao sirf tab jab fayda ho
}

int ans = INT_MIN;
for (int i = 0; i < n; i++) ans = max(ans, fun(i));    // har start pe try
```

> Yahan memo sentinel `INT_MIN` hai kyunki answer negative ho sakta hai (`-1` sentinel yahan galat hota). **Answer ki range dekhkar sentinel chuno.**

Isi family: Maximum Product Subarray (`max` aur `min` dono track karo, kyunki negative flip karta hai).

---

# Modification Cheat Sheet (problem badle toh kya badlega)

| Twist | Kya karna hai |
| --- | --- |
| Count ki jagah max/min | `+` ki jagah `max/min`, base `0` / `INF` |
| Circular array | Do linear runs (pehla ya aakhri exclude) |
| Actual choices / path print | Memo ke baad har state pe dekho kaunsa choice optimal tha |
| "At most k times" jaisa limit | State me extra dimension: `fun(i, k)` |
| Adjacent ki jagah k-gap | Jump `i + k + 1` |
| Answer bahut bada | `% MOD`, `long long` |
| Values bucket ho sakte hain (houses nahi dikhte) | Pehle structure badlo (Delete and Earn) |
| Greedy bhi ho sakta hai | DP pehle likho, phir greedy se optimize |

---

# Trigger Table

| Problem me ye dikhe | Kya lagana hai |
| --- | --- |
| "Adjacent mat lo", "no two adjacent" | Take/Skip, `i + 2` (T1) |
| "Number of ways to reach / climb" | Fixed moves count (T2) |
| "Minimum cost to reach end" | Fixed moves min (T2) |
| "Har step pe 1 se `a[i]` tak jump" | Loop over choices (T3) |
| "String decode / kitne tareeke se parse" | String conditional (T4) |
| "String ko valid pieces me todo" | Cut loop (T4) |
| "Best subarray ending/starting here" | Kadane-style (T5) |
| "Circular" | Do linear runs (T1) |
| "Value `x` lene se `x±1` band" | Bucket + Robber (T1) |
| "Saare combinations print karo" | **DP nahi, backtracking** |
| `n` bahut bada (`1e9`) | **DP nahi, math / BS** |

---

# Common Mistakes

1. `memo[i] = ...` **store karna bhool jaana** (sirf `return ...`). Code sahi chalega par exponential, TLE. Sabse common.
2. **Base case memo se baad likhna.** `fun(i+2)` me `i` out of bounds ho sakta hai, pehle base case check karo.
3. **Memo sentinel galat.** `-1` tab galat jab answer `-1` ya `0` valid ho. Negative answers me `INT_MIN`, ya alag `visited[]`.
4. **Base case ki value galat.** Count me valid `1` / invalid `0`, min me invalid `INF`, max me invalid `-INF`.
5. `INF + 1` **overflow.** `INF = 1e9` rakho, ya `long long` lo.
6. **State incomplete.** Memo sirf `i` pe hai par answer kisi aur cheez pe bhi depend karta hai. Kuch tests pass honge, kuch fail. Test: "do raaste same state pe aaye, future same hai?"
7. **State me bekaar parameter.** Wo cheez jo answer ko affect nahi karti state me mat daalo, memo bada ho jaata hai.
8. **Test cases ke beech memo reset na karna.** Har call se pehle `assign`.
9. **Decode Ways me** `'0'` **aur** `i + 1 < n` **ka check bhoolna.**
10. **Mod arithmetic.** Subtraction me `((x % MOD) + MOD) % MOD`.
11. **Deep recursion.** `n = 1e5` pe stack overflow ho sakta hai, tab bottom-up me convert karna padta hai (same recurrence, loop ulta likhte hain).
12. **Failing case ko patch karke submit karna.** Jab wrong answer aaye, pehle chhote input pe **memo array print karke haath se verify karo**. Wahi state ka bug pakdega, patch nahi.

---

# Complete DP Part 1 Checklist

Agar tumhe ye sab aata hai, toh DP Part 1 locked hai:

1. 5-step recipe: brute force → choices → base → overlap → memo
2. State design test ("do raaste, same future?")
3. Take/Skip aur uske variants (circular, bucket, k-gap)
4. Count / min / max / boolean ke sahi base cases
5. Loop-over-choices DP (Jump Game)
6. String 1D: conditional (Decode Ways) aur cut loop (Word Break)
7. Kadane-style "yahin se shuru" state
8. Path reconstruct memo se
9. Pehchanna ki kab DP nahi (greedy, backtracking, math)

---

# Practice Order (Part 1, curated)

**Core 6:**

1. Climbing Stairs (T2 warm-up)
2. House Robber (T1)
3. Delete and Earn (T1 + hidden structure)
4. Decode Ways (T4)
5. Jump Game II (T3)
6. Word Break (T4)

**Bonus (time ho toh):** House Robber II, Maximum Subarray, Min Cost Climbing Stairs.

Har problem me **code likhne se pehle** ye likho: `fun(i)` ka matlab ek line me, choices, base case, memo ka size. Fir code.

Part 1 ke core problems solve karke jahan atko code paste karna. Ya agar sab smooth gaya toh Part 2 (Knapsack family) shuru kar dein?
