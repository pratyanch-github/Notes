---
title: Binary Search Revision
date: '2026-12-06T07:26:52.483Z'
slug: binary-search-revision
coverImage: >-
  https://cdn.hashnode.com/uploads/covers/6ad23a93c0d3083fbb6f37d3/6cf17687-b03a-4faa-8ea2-4df74a43fcb5.jpg
---
Tumhara style (`lo <= hi` + `ans`) actually zyada safe hai: infinite loop ka darr nahi, not-found automatic handle hota hai, aur first True aur last True dono me symmetrical hai. Isliye poore notes ab isi style me hain. Doosra style (`lo < hi`) sirf ek baar Template 1 ke neeche explain kiya hai.

# Binary Search Revision

# BS kab lagana hai? (3 guiding questions)

Koi bhi problem dekho, pehle ye 3 sawaal poocho:

1. **Kya main ek yes/no question bana sakta hoon jiska answer ek point ke baad hamesha same rehta hai?** `F F F F T T T T` jaisa pattern (monotonic). Sorted array sirf ek example hai, BS ka asli trigger **monotonic predicate** hai.
2. **Search space kya hai?** Array ka index, ya **answer ki value ka range** `[lo, hi]` (speed, capacity, days, distance)?
3. **Boundary ka kaunsa side chahiye?** Pehla `True` (minimum feasible) ya aakhri `True` (maximum feasible)?

> **Core idea:** Binary search "sorted array me dhundna" nahi hai. Ye **boundary dhundna** hai: jahan predicate `False` se `True` me badalta hai. Har step me ek half pakka eliminate hota hai, isliye `O(log(range) × cost of check)`.

---

# Hidden BS kaise pehchanein

**5 signals:**

1. "**Minimize the maximum**" ya "**maximize the minimum**" → BS on answer
2. "**Minimum X such that...**" / "**largest X such that...**" → BS on answer
3. Constraints bade hain (`1e9`, `1e18`) aur answer ek number hai → linear loop chalega nahi, log chahiye
4. Direct answer nikalna mushkil hai, par **"kya X kaam karega?" check karna aasaan hai** (greedy / count / BFS)
5. Ye sentence bolke dekho: **"Agar X kaam karta hai, toh X+1 bhi karega"** (ya X-1). Sach hai toh monotonic hai.

**Kisi bhi problem pe 5-step approach:**

1. **Brute force kya hai?** Har possible answer `x` ko `lo..hi` me try karna.
2. Chhote `x` values manually try karo. Kya result `F F F T T T` (ya ulta) dikhta hai?
3. `ok(x)` likho. Zyada-tar `O(n)` greedy/count hota hai.
4. `lo` aur `hi` decide karo (answer guaranteed inside).
5. Template 1 (first True) ya Template 2 (last True) lagao.

> Agar brute force me answer pe linear loop chal raha hai aur `ok(x)` monotonic hai, toh wahi loop binary search me badal jaata hai.

---

# Sab ek hi template hai: Predicate Translation Table

Har classic problem ko `P(x)` me translate karo, phir boundary dhundo:

| Problem | `P(x)` | Chahiye |
| --- | --- | --- |
| `lower_bound(t)` | `a[x] >= t` | first True |
| `upper_bound(t)` | `a[x] > t` | first True |
| Rotated array ka min | `a[x] <= a[n-1]` | first True |
| Peak (mountain) | `a[x] > a[x+1]` | first True |
| Single element in pairs | `a[2x] != a[2x+1]` | first True |
| Koko / Ship Packages | `hours(x) <= h` / `days(x) <= D` | first True |
| Split Array Largest Sum | `partitions(x) <= m` | first True |
| Kth smallest (matrix, pair distance) | `count(<= x) >= k` | first True |
| Aggressive Cows | `cows(x) >= k` | last True |
| `sqrt(n)` floor | `x*x <= n` | last True |
| Path With Minimum Effort | `BFS se reach hota hai using edges <= x` | first True |

> Jab bhi naya/hidden problem mile, ek hi kaam karo: `P(x)` **kya hai?** Ye mil gaya toh baaki sab mechanical hai.

---

# Invariant (modify karne ke liye ratta nahi, samjho)

Tumhare style me do cheezein hamesha sach hoti hain:

- `[lo, hi]` **\= abhi tak jo explore nahi hua** (answer isi me ya `ans` me hai)
- `ans` **\= ab tak ka best valid answer**

Har step: `mid` dekho. **Valid mila** → `ans = mid` me save karo aur aur behtar dhundo. **Valid nahi** → `mid` aur uske ek taraf ka sab phenko. Loop tab rukta hai jab explore karne ko kuch bacha nahi (`lo > hi`).

---

# Template 1: First True (sabse important, ye pakka karo)

```cpp
// Predicate: F F F T T T  -> pehla T dhundo
int lo = L, hi = R, ans = -1;          // ans = -1 matlab "koi True mila hi nahi"
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;      // overflow safe
    if (ok(mid)) {
        ans = mid;                     // mid valid hai, save karo
        hi = mid - 1;                  // aur chhota valid dhundo (left)
    } else {
        lo = mid + 1;                  // mid galat, answer right me
    }
}
return ans;
```

**Dry run** (`P = F F T T`, index 0..3): `mid=1` F → `lo=2` | `mid=2` T → `ans=2, hi=1` | `lo > hi`, stop. Answer 2.

`ans` **ki initial value** = "koi True nahi mila" ka matlab. Index search me `-1`. `lower_bound` me `n` (insert at end).

## Doosra style (`lo < hi`), bas ek baar jaan lo

Kai solutions aur editorials ye likhte hain, isliye pehchaan lena:

```cpp
int lo = L, hi = R;                    // hi = guaranteed True ya sentinel (n)
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (ok(mid)) hi = mid;             // mid ko phenka nahi, kyunki wahi answer ho sakta hai
    else         lo = mid + 1;
}
return lo;                             // yahan lo == hi == first True
```

|  | **Tumhara** (`lo <= hi` + `ans`) | **Doosra** (`lo < hi`) |
| --- | --- | --- |
| Loop kab rukta hai | `lo > hi` (`lo = hi + 1`) | `lo == hi` |
| Answer kahan | `ans` variable | `lo` |
| Not found | `ans = -1` khud mil gaya | sentinel `hi = n` + end me check |
| Infinite loop ka risk | **Nahi** (hamesha `±1`) | Hai (last True me upper mid chahiye: `(lo+hi+1)/2`) |
| Last True | `ans = mid; lo = mid + 1` (bas ulta) | Alag template chahiye |
| Code | Thoda lamba | Chhota |

> **Rule:** Ek problem me ek hi style. `lo <= hi` ke saath `hi = mid` (bina `-1`) mix kiya toh infinite loop. Default tumhara style rakho, doosra tab jab duplicates wale rotated min jaisi problem me chhota code chahiye (Template 6 me dikhaya hai).

---

# Template 2: Last True (maximum feasible)

```cpp
// Predicate: T T T F F F  -> aakhri T dhundo
int lo = L, hi = R, ans = -1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (ok(mid)) {
        ans = mid;                     // valid hai, save karo
        lo = mid + 1;                  // aur bada valid dhundo (right)
    } else {
        hi = mid - 1;
    }
}
return ans;
```

Template 1 se sirf **do lines ulti** hain: valid pe `lo = mid + 1`, invalid pe `hi = mid - 1`. Upper-mid wala jhanjhat tumhare style me hai hi nahi.

Example, `sqrt(x)` floor:

```cpp
long long lo = 0, hi = x, ans = 0;
while (lo <= hi) {
    long long mid = lo + (hi - lo) / 2;
    if (mid * mid <= x) { ans = mid; lo = mid + 1; }   // long long, warna overflow
    else hi = mid - 1;
}
return ans;
```

> **Yaad rakhne ki rule:** Valid mila toh `ans = mid`. Phir **first True** chahiye toh `hi = mid - 1` (left jao), **last True** chahiye toh `lo = mid + 1` (right jao).

---

# Template 3: Sorted array classics (`lower_bound` / `upper_bound`)

```cpp
// lower_bound: pehla index jahan a[i] >= x
int lo = 0, hi = n - 1, ans = n;       // ans = n matlab "x se bada/barabar koi nahi"
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] >= x) { ans = mid; hi = mid - 1; }   // upper_bound ke liye sirf  >  kar do
    else lo = mid + 1;
}
return ans;
```

STL me: `lower_bound(a.begin(), a.end(), x) - a.begin()`.

**Isi se sab nikalta hai:**

| Chahiye | Kaise |
| --- | --- |
| Insert position | `lb(x)` |
| First occurrence | `lb(x)`, check `lb < n && a[lb] == x` |
| Last occurrence | `ub(x) - 1`, check `ub > 0 && a[ub-1] == x` |
| Count of x | `ub(x) - lb(x)` |
| Floor (largest `<= x`) | `ub(x) - 1` |
| Ceil (smallest `>= x`) | `lb(x)` |
| Kitne elements `< x` / `<= x` | `lb(x)` / `ub(x)` |

---

# Template 4: BS on Answer, "Minimize the maximum" (first True)

```cpp
// Capacity To Ship Packages Within D Days
bool ok(int cap) {                     // kya is capacity se D din me ho jaayega?
    int days = 1, cur = 0;
    for (int w : weights) {
        if (cur + w > cap) { days++; cur = 0; }
        cur += w;
    }
    return days <= D;
}

int lo = *max_element(weights.begin(), weights.end());   // har package ek baar to jaana hi hai
int hi = accumulate(weights.begin(), weights.end(), 0);  // ek din me sab
int ans = hi;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (ok(mid)) { ans = mid; hi = mid - 1; }
    else lo = mid + 1;
}
return ans;
```

Isi family me: Koko Eating Bananas, Split Array Largest Sum, Painter's Partition, Allocate Books, Min Days for Bouquets.

> **Monotonic kyun hai?** Capacity badhane se kaam aur aasaan hi hota hai, mushkil nahi. Isliye `F F F T T T`.

---

# Template 5: BS on Answer, "Maximize the minimum" (last True)

```cpp
// Aggressive Cows: k cows ko stalls me aise rakho ki minimum distance maximum ho
bool ok(int d) {                       // kya har do cows ke beech >= d rakh sakte hain?
    int cnt = 1, last = stalls[0];
    for (int i = 1; i < n; i++)
        if (stalls[i] - last >= d) { cnt++; last = stalls[i]; }
    return cnt >= k;
}

sort(stalls.begin(), stalls.end());
int lo = 1, hi = stalls.back() - stalls[0], ans = -1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (ok(mid)) { ans = mid; lo = mid + 1; }   // valid, aur bada try karo
    else hi = mid - 1;
}
return ans;
```

Isi family me: Magnetic Force Between Two Balls, Maximum Candies Allocated to K Children.

> **Direction ki rule:**
>
> - **min of max** (kam se kam kitna bada) → first True → `hi = mid - 1`
> - **max of min** (zyada se zyada kitna chhota) → last True → `lo = mid + 1`

---

# Template 6: Rotated Sorted Array

Ye bhi predicate hi hai: `P(i) = a[i] <= a[n-1]` → `F F F T T T`, pehla True = pivot (minimum).

```cpp
// Find Minimum (distinct elements): seedha Template 1
int lo = 0, hi = n - 1, ans = -1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] <= a[n - 1]) { ans = mid; hi = mid - 1; }
    else lo = mid + 1;
}
return a[ans];
```

**Duplicates ho toh** predicate ambiguous ho jaata hai (`a[mid] == a[n-1]` pe pata nahi kis part me ho). Yahan `lo < hi` style behtar hai:

```cpp
int lo = 0, hi = n - 1;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] > a[hi]) lo = mid + 1;   // min right me
    else if (a[mid] < a[hi]) hi = mid;  // mid khud min ho sakta hai
    else hi--;                          // barabar, pata nahi, ek se shrink (worst case O(n))
}
return a[lo];
```

**Search in Rotated:** har `mid` pe **ek half hamesha sorted** hota hai.

```cpp
int lo = 0, hi = n - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == target) return mid;

    if (a[lo] <= a[mid]) {                         // left half sorted
        if (a[lo] <= target && target < a[mid]) hi = mid - 1;
        else lo = mid + 1;
    } else {                                       // right half sorted
        if (a[mid] < target && target <= a[hi]) lo = mid + 1;
        else hi = mid - 1;
    }
}
return -1;
```

> **Soch:** Sorted half me target hai ya nahi check karo, nahi hai toh doosre half me jao.

---

# Template 7: Peak / "Elimination by guarantee"

Yahan strict monotonic predicate nahi hai, par **guarantee** hai: slope dekhkar pakka pata hai ki peak kis taraf **exist** karta hai.

```cpp
// Find Peak Element: P(i) = a[i] > a[i+1]
int lo = 0, hi = n - 2, ans = n - 1;   // agar koi i nahi mila toh last element peak hai
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] > a[mid + 1]) { ans = mid; hi = mid - 1; }   // downhill, peak mid pe ya left me
    else lo = mid + 1;                                      // uphill, peak right me
}
return ans;
```

**Predicate banane ka clever example: Single Element in Sorted Array** (baaki sab pairs me). Index pe nahi, **pair number** `k` pe BS karo. Jab tak single se pehle ho, `a[2k] == a[2k+1]`. Single ke baad se pair toot jaata hai:

```cpp
// P(k) = a[2k] != a[2k+1]   -> F F F T T T
int lo = 0, hi = n / 2 - 1, ans = n / 2;   // ans = n/2 matlab single sabse end me hai
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[2 * mid] != a[2 * mid + 1]) { ans = mid; hi = mid - 1; }
    else lo = mid + 1;
}
return a[2 * ans];
```

> **BS ki asli shart:** `mid` dekhkar **ek half pakka eliminate** kar sako. Monotonic predicate sabse common reason hai, "existence guarantee" doosra. Aur predicate ko **search space badalkar** (index ki jagah pair number) kabhi-kabhi bahut saaf bana sakte ho.

---

# Template 8: Kth smallest via Count Function

Pattern: `P(x) = (count of elements <= x) >= k`, pehla True = kth smallest value.

```cpp
// Kth Smallest in Row-Col Sorted Matrix
int countLE(int x) {                   // staircase: bottom-left se
    int cnt = 0, r = n - 1, c = 0;
    while (r >= 0 && c < n) {
        if (matrix[r][c] <= x) { cnt += r + 1; c++; }
        else r--;
    }
    return cnt;
}

int lo = matrix[0][0], hi = matrix[n-1][n-1], ans = -1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (countLE(mid) >= k) { ans = mid; hi = mid - 1; }
    else lo = mid + 1;
}
return ans;      // hamesha koi actual element hoga: first x jahan count >= k wo element hi hota hai
```

Same pattern: Kth Smallest Pair Distance (sort + two pointers se count), Kth Smallest in Multiplication Table, Nth Magical Number, Ugly Number III.

---

# Template 9: Real numbers (doubles)

Yahan `ans` style ki zarurat nahi, fixed iterations lagao:

```cpp
double lo = 0, hi = 1e9;
for (int it = 0; it < 100; it++) {     // epsilon loop nahi, fixed iterations
    double mid = (lo + hi) / 2;
    if (ok(mid)) hi = mid;
    else lo = mid;
}
return hi;
```

Examples: Minimize Max Distance to Gas Station, cube root, "kitne time me ho jaayega" type problems.

---

# Template 10: 2D matrix ko 1D samjho

```cpp
// Search a 2D Matrix (har row sorted, row ka first > pichli row ka last)
int lo = 0, hi = R * C - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    int val = matrix[mid / C][mid % C];   // 1D index -> (row, col)
    if (val == target) return true;
    if (val < target) lo = mid + 1;
    else hi = mid - 1;
}
return false;
```

---

# Template 11: Partition pe BS (Median of Two Sorted Arrays)

Value pe nahi, **"A se kitne elements left half me jaayenge"** us index `i` pe BS.

```cpp
if (A.size() > B.size()) swap(A, B);          // chhote array pe BS
int n = A.size(), m = B.size();
int lo = 0, hi = n;
while (lo <= hi) {
    int i = (lo + hi) / 2;                    // A se i elements left me
    int j = (n + m + 1) / 2 - i;              // B se j elements left me

    int Al = (i == 0) ? INT_MIN : A[i - 1];
    int Ar = (i == n) ? INT_MAX : A[i];
    int Bl = (j == 0) ? INT_MIN : B[j - 1];
    int Br = (j == m) ? INT_MAX : B[j];

    if (Al <= Br && Bl <= Ar) {               // valid partition
        if ((n + m) % 2) return max(Al, Bl);
        return (max(Al, Bl) + min(Ar, Br)) / 2.0;
    }
    else if (Al > Br) hi = i - 1;             // A se bahut zyada liya, kam karo
    else lo = i + 1;
}
```

---

# Template 12: BS dusre algorithms ke andar

```cpp
// LIS in O(n log n)
vector<int> tails;
for (int x : nums) {
    auto it = lower_bound(tails.begin(), tails.end(), x);
    if (it == tails.end()) tails.push_back(x);
    else *it = x;
}
return tails.size();
```

Aur jagah jahan BS chhupa hota hai:

- **Time Based Key-Value Store:** `upper_bound(t) - 1` (floor)
- **Successful Pairs of Spells and Potions:** potions sort karo, har spell ke liye `lower_bound(ceil(success / spell))`
- **Minimum Size Subarray Sum:** prefix sums + `lower_bound`
- **Russian Doll Envelopes:** sort + LIS
- **Find K Closest Elements:** window ka left index BS se

---

# `ok()` kis type ka ho sakta hai (BS on Answer me)

| Check function | Example |
| --- | --- |
| **Greedy** | Ship Packages, Aggressive Cows, Koko |
| **Counting** | Kth smallest matrix / pair distance |
| **BFS / DFS** | Path With Minimum Effort, Swim in Rising Water (`x` se chhote edges se reach hota hai?) |
| **Two pointers / prefix sum** | Kth Smallest Pair Distance, Max Average Subarray |
| **DP** (rare) | Kuch partition problems |

> Check function koi bhi algorithm ho sakta hai. Isliye BFS/DFS/DP wale notes ke saath BS combine hota hai.

---

# `lo` / `hi` kaise set karein

`lo` = sabse chhota conceivable answer, `hi` = sabse bada conceivable answer.

| Problem | `lo` | `hi` |
| --- | --- | --- |
| Koko | `1` | `max(piles)` |
| Ship Packages | `max(w)` | `sum(w)` |
| Split Array Largest Sum | `max(a)` | `sum(a)` |
| Aggressive Cows | `1` | `max - min` |
| Min Days for Bouquets | `min(bloomDay)` | `max(bloomDay)` |
| Kth Smallest Matrix | `matrix[0][0]` | `matrix[n-1][n-1]` |
| `sqrt(x)` | `0` | `x` |

> `lo` galat chhota rakhne se kabhi `ok()` hi invalid input pe galat answer de deta hai. Ship Packages me `cap < max(w)` pe greedy galat count karega. Isliye `lo` sahi set karo.

---

# Modification Cheat Sheet (problem badle toh kya badlega)

| Twist | Kya karna hai |
| --- | --- |
| Duplicates hain, pehla chahiye | `>=` wala predicate (`lower_bound`) |
| Duplicates hain, aakhri chahiye | `>` wala predicate, phir `-1` |
| Element exist na bhi kare | `ans` ki initial value (`-1` ya `n`), end me check |
| Min ki jagah max chahiye | Last True: `ans = mid; lo = mid + 1` |
| Answer decimal hai | Template 9 |
| Array sorted nahi par property monotonic hai | BS on answer (Template 4/5) |
| Rotated + duplicates | `lo < hi` wala version (Template 6) |
| "Kitne" chahiye, "kaunsa" nahi | `ub - lb` |
| Predicate seedha index pe nahi ban raha | Search space badlo (pair number, partition index) |
| Constraints `1e18` | `long long` + overflow safe `mid` + `ok()` me bhi `long long` |

---

# Trigger Table

| Problem me ye dikhe | Kya lagana hai |
| --- | --- |
| Sorted array me element / position / insert | Template 3 |
| First / last occurrence, count, floor / ceil | Template 3 |
| "Minimum X such that feasible" (speed, capacity, days) | Template 4 |
| "Minimize the maximum" (split array, painters, books) | Template 4 |
| "Maximize the minimum" (cows, magnetic force, candies) | Template 5 |
| Rotated sorted array (search / min) | Template 6 |
| Peak, mountain, single element in pairs | Template 7 |
| "Kth smallest" + count function bana sakte ho | Template 8 |
| Decimal answer, precision `1e-6` | Template 9 |
| Matrix fully sorted (1D jaisa) | Template 10 |
| Do sorted arrays ka median / kth | Template 11 |
| LIS fast, time lookup, prefix sum + search | Template 12 |
| Subarray sum `= K` with **negatives** | **BS nahi**, prefix sum + hashmap |
| Predicate monotonic nahi hai | **BS nahi** |

---

# Common Mistakes

1. `mid = (lo + hi) / 2`**.** Overflow ho sakta hai. Hamesha `lo + (hi - lo) / 2`.
2. `ans = mid` **likhna bhool gaye.** Valid mila aur save nahi kiya, toh answer kho gaya.
3. `return lo` **ya** `return hi`**.** `lo <= hi` style me loop ke baad `lo = hi + 1` hota hai. Hamesha `return ans`.
4. **Styles mix karna.** `while (lo <= hi)` ke saath `hi = mid` (bina `-1`) infinite loop banata hai.
5. **First/last True ulta lagana.** Valid pe `hi = mid - 1` (first True) ya `lo = mid + 1` (last True). Min-of-max me first True, max-of-min me last True.
6. **Monotonicity verify na karna.** Predicate `F T F T` hua toh BS galat answer dega. Pehle chhote values manually try karo.
7. `lo`**/**`hi` **range me answer na hona.** Answer range ke bahar chala gaya toh `ans` default hi return hoga.
8. `ans` **ki initial value galat.** Not-found ka matlab kya hai (`-1`, `n`, `hi`), usi hisaab se set karo.
9. `ok()` **me overflow.** Sums, counts, `mid * mid` ke liye `long long`.
10. `ok()` **ka greedy galat hai.** BS sahi hai par answer galat. `ok()` ko chhote input pe brute force se match karo.
11. **Double me epsilon loop.** `while (hi - lo > 1e-9)` precision pe atak sakta hai. Fixed 100 iterations.
12. **Rotated array me duplicates bhoolna.** `a[lo] == a[mid] == a[hi]` pe left/right decide nahi ho sakta.

> **Debug trick:** Hamesha 2 elements wale case pe dry run karo, wahin boundary bugs pakde jaate hain.

---

# Complete BS Interview Checklist

Agar tumhe ye sab aata hai, toh BS 100% locked hai:

1. Predicate soch: har problem ko `P(x)` me translate karna
2. First True aur Last True template (`ans` ke saath) + `lo < hi` style pehchanna
3. `lower_bound` / `upper_bound` se first, last, count, floor, ceil
4. BS on answer: min-of-max aur max-of-min
5. `lo`/`hi` sahi set karna aur `ok()` ka monotonic hona prove karna
6. Rotated array: min aur search, duplicates ke saath
7. Peak / pair-number trick: existence guarantee aur search space badalna
8. Kth via count function
9. Doubles pe BS (fixed iterations)
10. 2D matrix aur partition BS (median)
11. BS + BFS / DFS / greedy / two pointers ka check function
12. LIS, time map, prefix sum + BS jaise "hidden" use

---

# Practice Order (LeetCode)

1. Binary Search, Search Insert Position (T3)
2. Find First and Last Position, Sqrt(x) (T3 + T2)
3. Find Minimum in Rotated Sorted Array, Search in Rotated Sorted Array (T6)
4. Find Peak Element, Single Element in Sorted Array (T7)
5. Koko Eating Bananas, Capacity to Ship Packages (T4)
6. Minimum Days to Make m Bouquets, Split Array Largest Sum (T4)
7. Magnetic Force Between Two Balls, Aggressive Cows (T5)
8. Kth Smallest Element in a Sorted Matrix, Find K-th Smallest Pair Distance (T8)
9. Search a 2D Matrix, Time Based Key-Value Store (T10, T12)
10. Path With Minimum Effort (BS + BFS check)
11. Median of Two Sorted Arrays (T11)
12. Longest Increasing Subsequence O(n log n) (T12)

**Pehle 1-9 tak pakka karo.** Problem 5-8 sabse zyada "hidden BS" wale hain, unpe sabse zyada time do. Har problem me code likhne se pehle ye teen cheezein khud likho: `P(x)` **kya hai? First True ya last True?** `lo`**/**`hi` **kya?**
