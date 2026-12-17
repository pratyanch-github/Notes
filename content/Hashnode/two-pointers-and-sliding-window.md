# Two Pointers + Sliding Window

# Kab lagana hai? (3 guiding questions)

1. **Answer kya hai: ek *contiguous* subarray/substring (window), ya *pairs/triplets* jo condition satisfy kare (two pointers)?**
2. **Kya monotonic property hai?** Pointer aage badhane pe condition **ek hi direction me** badalti hai (sorted array me sum badhta/ghatta hai; window me element add karne se sum/distinct badhta hai, hatane se ghatta hai). Negatives ya non-monotone ho toh ye technique **nahi** chalti.
3. **Kaunsa pointer kab hilana hai, aur *kyun safe hai*?** (jo skip hua, wo answer ho hi nahi sakta tha). Aur: window **fixed** hai ya **variable**? Goal **longest**, **shortest** ya **count**?

> **Core idea:** Brute force `O(n²)` (saare pairs/subarrays). Monotonicity ki wajah se har pointer **sirf aage** jaata hai, toh `O(n)`. Ye BS ka hi cousin hai: wahan predicate monotonic tha, yahan **pointer ki move**.

---

# Map: Pointer techniques ka kab kaunsa

| Structure | Technique |
| --- | --- |
| Sorted array, pair/triplet target | **Opposite-end** two pointers |
| In-place: dedupe, move zeros, partition | **Slow/fast** (same direction) |
| Contiguous subarray + condition, **positive** numbers | **Sliding window** |
| Subarray sum with **negatives** | **Prefix sum + hashmap** |
| Window ka max/min chahiye | **Monotonic deque** (agla-agla topic) |
| Do sorted arrays pe kaam | Merge-style two pointers |
| Palindrome substring | **Expand around center** |
| Linked list cycle/middle | Fast/slow (Linked List topic me) |

---

# Hidden kaise pehchanein

| Problem | Asli structure |
| --- | --- |
| Container With Most Water | Opposite ends, **chhoti deewar hatao** |
| Trapping Rain Water | Opposite ends + `leftMax/rightMax` |
| 3Sum / 4Sum | **Sort** + fix + two pointers |
| Fruit Into Baskets | Window, **at most 2 distinct** |
| Max Consecutive Ones III | Window, **at most k zeros** |
| Longest Repeating Character Replacement | Window, `size - maxFreq <= k` |
| Binary Subarrays With Sum, Nice Subarrays | **Exactly K = atMost(K) − atMost(K−1)** |
| Subarray Product Less Than K | Window, count `r - l + 1` |
| Sort Colors | **Three pointers** (Dutch flag) |
| Boats to Save People | Sort + opposite ends (greedy) |

**Signals:**

1. "**Longest/shortest** subarray/substring with ... **at most k** ... / **no repeat** / **sum >=**"
2. "**Pair with given sum/difference**" (sorted ho ya sort kar sako)
3. "**In-place**, extra space nahi" → slow/fast
4. "**Subarrays ki ginti**" (count) → `r - l + 1` trick

---

# Template 1: Opposite ends (sorted, pair sum)

```cpp
int l = 0, r = n - 1;
while (l < r) {
    int sum = a[l] + a[r];
    if (sum == target)      { /* record */ l++; r--; }
    else if (sum < target)  l++;          // sum chhota, l badhao
    else                    r--;          // sum bada, r ghatao
}
```

**Kyun safe hai:** Agar `a[l] + a[r] > target`, toh `r` ke saath `l` se aage koi bhi pair aur bhi bada hoga, aur `l` se pehle wale pehle hi eliminate ho chuke. Matlab `r` ka koi partner bacha hi nahi, isliye `r--` safe hai.

**3Sum** (sort + ek fix + andar two pointers):

```cpp
sort(a.begin(), a.end());
for (int i = 0; i < n - 2; i++) {
    if (i > 0 && a[i] == a[i - 1]) continue;           // duplicate i skip
    int l = i + 1, r = n - 1;
    while (l < r) {
        int s = a[i] + a[l] + a[r];
        if (s < 0) l++;
        else if (s > 0) r--;
        else {
            res.push_back({a[i], a[l], a[r]});
            l++; r--;
            while (l < r && a[l] == a[l - 1]) l++;     // duplicate l skip (milne ke BAAD)
            while (l < r && a[r] == a[r + 1]) r--;     // duplicate r skip
        }
    }
}
```

> **Ye Sort + Two Pointers ka combine hai.** `kSum` = recursion se `k-2` elements fix karo, phir yahi two pointers. `O(n^(k-1))`.

---

# Template 2: Opposite ends + greedy argument

**Container With Most Water:** width har move pe ghatti hai, toh area badhane ka ek hi raasta hai: **chhoti deewar** ko hatao.

```cpp
int l = 0, r = n - 1, best = 0;
while (l < r) {
    best = max(best, min(h[l], h[r]) * (r - l));
    if (h[l] < h[r]) l++;                  // chhoti deewar hi limit hai, usse chhodo
    else r--;
}
```

**Trapping Rain Water** (har jagah paani = `min(leftMax, rightMax) - h[i]`; arrays ki jagah do variables):

```cpp
int l = 0, r = n - 1, lmax = 0, rmax = 0, water = 0;
while (l < r) {
    if (h[l] < h[r]) {                     // left chhota hai, usse upar ki limit leftMax hai
        lmax = max(lmax, h[l]);
        water += lmax - h[l];
        l++;
    } else {
        rmax = max(rmax, h[r]);
        water += rmax - h[r];
        r--;
    }
}
```

---

# Template 3: Slow/Fast (in-place) aur Partition

**Slow = "agla likhne ki jagah", fast = "padhne wala".**

```cpp
// Remove Duplicates (k = 1) / Remove Duplicates II (k = 2): sorted array me har value max k baar
int slow = 0;
for (int x : a)
    if (slow < k || x != a[slow - k]) a[slow++] = x;
return slow;
```

```cpp
// Move Zeroes
int slow = 0;
for (int fast = 0; fast < n; fast++)
    if (a[fast] != 0) swap(a[slow++], a[fast]);
```

**Dutch National Flag (Sort Colors, teen pointers):**

```cpp
int lo = 0, mid = 0, hi = n - 1;
while (mid <= hi) {
    if (a[mid] == 0)      swap(a[lo++], a[mid++]);
    else if (a[mid] == 1) mid++;
    else                  swap(a[mid], a[hi--]);     // 2 aaya, hi se swap, mid abhi nahi badhta
}
```

> **Last line ka reason:** `hi` se jo element aaya wo abhi check nahi hua, isliye `mid` same rehta hai.

---

# Template 4: Fixed-size window

```cpp
// Maximum Sum of subarray of size k
int sum = 0, best = INT_MIN;
for (int r = 0; r < n; r++) {
    sum += a[r];                           // right ko daalo
    if (r >= k) sum -= a[r - k];           // left ko nikalo (window size k)
    if (r >= k - 1) best = max(best, sum);
}
```

**Permutation in String / Find All Anagrams** (fixed window + frequency):

```cpp
vector<int> need(26, 0), have(26, 0);
for (char c : s1) need[c - 'a']++;
int k = s1.size();
for (int r = 0; r < s2.size(); r++) {
    have[s2[r] - 'a']++;
    if (r >= k) have[s2[r - k] - 'a']--;
    if (r >= k - 1 && have == need) return true;      // 26-size compare, O(26)
}
return false;
```

---

# Template 5: Variable window, **Longest** (invalid pe shrink)

```cpp
int l = 0, best = 0;
for (int r = 0; r < n; r++) {
    add(a[r]);                                  // r ko window me daalo
    while (!valid()) { remove(a[l]); l++; }     // invalid hai toh left se hatao
    best = max(best, r - l + 1);                // ab window valid hai, record
}
```

**Longest Substring Without Repeating Characters:**

```cpp
vector<int> cnt(256, 0);
int l = 0, best = 0;
for (int r = 0; r < n; r++) {
    cnt[s[r]]++;
    while (cnt[s[r]] > 1) cnt[s[l++]]--;       // r wala char duplicate, left se hatao
    best = max(best, r - l + 1);
}
```

**Max Consecutive Ones III** ("at most k zeros"; Fruit Into Baskets me zeros ki jagah distinct count):

```cpp
int zeros = 0, l = 0, best = 0;
for (int r = 0; r < n; r++) {
    if (a[r] == 0) zeros++;
    while (zeros > k) if (a[l++] == 0) zeros--;
    best = max(best, r - l + 1);
}
```

**Longest Repeating Character Replacement** (window valid jab `size - maxFreq <= k`):

```cpp
vector<int> cnt(26, 0);
int l = 0, maxF = 0, best = 0;
for (int r = 0; r < n; r++) {
    maxF = max(maxF, ++cnt[s[r] - 'A']);
    if (r - l + 1 - maxF > k) cnt[s[l++] - 'A']--;    // while nahi, if: window sikudti nahi
    best = max(best, r - l + 1);
}
```

> **Subtle trick:** `maxF` ko kabhi ghatate nahi. Stale hone se bhi answer sahi rehta hai, kyunki window tabhi bada hota hai jab koi char ki frequency naya maximum banaye. Isliye yahan `if` (ek step shrink) chalta hai, `while` zaroori nahi.

---

# Template 6: Variable window, **Shortest** (valid pe shrink)

```cpp
// Minimum Size Subarray Sum (positive numbers)
int sum = 0, l = 0, best = INT_MAX;
for (int r = 0; r < n; r++) {
    sum += a[r];
    while (sum >= target) {                    // valid hai, jitna ho sake chhota karo
        best = min(best, r - l + 1);           // record ANDAR
        sum -= a[l++];
    }
}
return best == INT_MAX ? 0 : best;
```

**Minimum Window Substring:**

```cpp
vector<int> need(128, 0);
for (char c : t) need[c]++;
int missing = t.size();                        // abhi kitne chars (count ke saath) chahiye
int l = 0, bestLen = INT_MAX, bestStart = 0;
for (int r = 0; r < s.size(); r++) {
    if (need[s[r]]-- > 0) missing--;           // kaam ka char mila
    while (missing == 0) {                     // valid window, shrink karo
        if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestStart = l; }
        if (++need[s[l]] > 0) missing++;       // left hataya, ab zarurat wapas positive, invalid
        l++;
    }
}
return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
```

> **`need[c]` ka matlab:** positive = abhi chahiye, `0` ya negative = kaafi (ya surplus). `missing` sirf tab ghatta hai jab useful char mile.

**Longest vs Shortest (ye farak pakka yaad rakho):**

| | Longest | Shortest |
| --- | --- | --- |
| Shrink kab | `while (!valid)` | `while (valid)` |
| Record kahan | `while` ke **baad** | `while` ke **andar** |

---

# Template 7: Count subarrays (`atMost` trick)

"Subarrays **ending at r**" jo valid hain wo `r - l + 1` hote hain, par ye tabhi sahi jab valid set **downward closed** ho ("at most" type). "Exactly K" ko `atMost(K) - atMost(K-1)` se nikalo.

```cpp
// Subarrays with K Different Integers
int atMost(vector<int>& a, int k) {
    unordered_map<int, int> cnt;
    int l = 0, res = 0;
    for (int r = 0; r < a.size(); r++) {
        cnt[a[r]]++;
        while (cnt.size() > k) {
            if (--cnt[a[l]] == 0) cnt.erase(a[l]);
            l++;
        }
        res += r - l + 1;                      // r pe khatam hone wale saare valid subarrays
    }
    return res;
}
return atMost(a, k) - atMost(a, k - 1);
```

**Isi trick se:** Binary Subarrays With Sum (non-negative), Count Number of Nice Subarrays (odd ko `1`, even ko `0`), Subarray Product Less Than K (product window, `k <= 1` pe `0`).

---

# Template 8: Jab window fail hota hai (negatives)

Window tab chalta hai jab elements hatane se sum **ghatta** hai. **Negative** aaya toh monotonicity toot gayi. Tab **prefix sum + hashmap:**

```cpp
// Subarray Sum Equals K (negatives allowed)
unordered_map<int, int> freq;
freq[0] = 1;
int sum = 0, cnt = 0;
for (int x : a) {
    sum += x;
    cnt += freq[sum - k];                      // pehle kitne prefix the jinka sum (sum - k) tha
    freq[sum]++;
}
```

---

# Template 9: Do arrays pe two pointers

```cpp
int i = 0, j = 0;
while (i < n && j < m) {
    if (a[i] == b[j])      { /* common */ i++; j++; }
    else if (a[i] < b[j])  i++;
    else                   j++;
}
```

Isi shape se: Merge Sorted Array, Intersection of Two Arrays II, **Is Subsequence** (`s` ka pointer tabhi badhta hai jab match mile).

---

# Template 10: Expand around center

```cpp
// Longest Palindromic Substring
auto expand = [&](int l, int r) {
    while (l >= 0 && r < n && s[l] == s[r]) { l--; r++; }
    return r - l - 1;                          // length
};
int best = 0;
for (int i = 0; i < n; i++)
    best = max({best, expand(i, i), expand(i, i + 1)});    // odd aur even center
```

> **DP Part 4 se link:** `isPal` interval DP bhi yahi karta tha (`O(n²)` space). Expand-around-center `O(1)` space, `O(n²)` time. Interview me ye pehle batao.

---

# Combine: kab kaunsa

| Situation | Kya lagana hai |
| --- | --- |
| Sorted + pair/triplet target | Two pointers (sort kar sakte ho toh sort karke) |
| Unsorted, **indices** return karne hain | **Hashmap** (sort karne se indices kho jaate hain) |
| Positive numbers, subarray sum condition | Sliding window |
| **Negative numbers** | Prefix sum + hashmap |
| Window ka max/min | **Monotonic deque** |
| Longest with condition | Shrink while **invalid** |
| Shortest with condition | Shrink while **valid** |
| Count "exactly K" | `atMost(K) - atMost(K-1)` |
| Window size pe answer monotonic + window se check ho jaaye | **BS on answer** + window check |
| Palindromes | Expand around center ya interval DP |
| Sum condition ke saath sorted prefix | Prefix sum + **BS** (`lower_bound`) |

> **Chooser:** Pehle **negatives hain?** (haan → prefix+hash). Phir **contiguous hai?** (haan → window; nahi → two pointers ya sort). Phir **longest/shortest/count** se shrink condition tay hoti hai.

---

# Modification Cheat Sheet

| Twist | Kya karna hai |
| --- | --- |
| Two Sum sorted → unsorted | Hashmap (indices ke liye) |
| 3Sum → kSum | Recursion + yahi two pointers |
| 3Sum Closest | `abs(s - target)` ka min track karo |
| 3Sum Smaller (count) | `a[l] + a[r] + a[i] < target` ho toh `res += r - l; l++` (poori range count) |
| Longest → shortest | Shrink condition ulti, record andar |
| At most K → exactly K | Difference of two |
| Circular array | Array double karo ya `i % n` |
| Window me "budget" (k replacements, k flips) | Validity = `size - bestFreq <= k` ya `zeros <= k` |
| Actual subarray/substring chahiye | Best ka `start` index track karo |
| Duplicates ki limit `k` | `a[slow - k]` template (Template 3) |
| Case-insensitive / bigger alphabet | `256` array ya `unordered_map` |
| Two sorted arrays | Merge-style (Template 9) |

---

# Trigger Table

| Problem me ye dikhe | Kya lagana hai |
| --- | --- |
| "Sorted array, pair with sum/difference" | Opposite ends (T1) |
| "Triplets/quadruplets with sum" | Sort + fix + two pointers (T1) |
| "Container/trapping water" | Opposite ends + greedy (T2) |
| "In-place remove/move/dedupe" | Slow/fast (T3) |
| "Sort colors / partition by pivot" | Three pointers (T3) |
| "Window of size k" | Fixed window (T4) |
| "Longest substring/subarray with ... at most k ... no repeat" | Variable window, longest (T5) |
| "Shortest/minimum window with ... sum >= / contains all" | Variable window, shortest (T6) |
| "Number of subarrays with at most/exactly K" | `atMost` trick (T7) |
| "Subarray sum = K" with negatives | Prefix sum + hashmap (T8) |
| "Common elements, is subsequence, merge" | Two arrays (T9) |
| "Longest palindromic substring" | Expand around center (T10) |
| "Max in every window" | **Monotonic deque** (agla topic) |

---

# Common Mistakes

1. **Negatives pe sliding window lagana.** Monotonicity toot jaati hai. Prefix + hashmap.
2. **Longest/shortest ka record galat jagah.** Longest: while ke baad. Shortest: while ke andar.
3. **Window size off-by-one.** Size `r - l + 1`, fixed window me remove index `r - k`.
4. **Shrink karte waqt state update bhoolna.** `remove(a[l])` pehle, phir `l++`.
5. **3Sum duplicates.** `i` ka dup skip, aur `l`/`r` ka dup skip **match milne ke baad**.
6. **Unsorted array pe opposite-end pointers.** Pehle sort ya hashmap.
7. **Sort karne se indices kho gaye** (Two Sum). Hashmap lagao.
8. **`atMost` trick ko non-"at most" condition pe lagana.** Valid set downward closed hona chahiye.
9. **Min Window me `t` ke duplicate chars ko set ki tarah lena.** Count rakho (`need[]`), `missing` count ke saath.
10. **Overflow.** Sums/products ke liye `long long`.
11. **`while` ki jagah `if`** (ya ulta) bina reason ke. `if` sirf Replacement jaise non-shrinking window trick me.
12. **Array size.** `26` vs `128/256`, uppercase/lowercase.
13. **Failing case pe patch maarna.** Chhote input pe har step ka `(l, r, state)` print karo aur haath se verify karo. Window bugs wahin pakde jaate hain.

---

# Complete Two Pointers + Sliding Window Checklist

Agar tumhe ye sab aata hai, toh ye topic locked hai:

1. Pehchanna: window (contiguous) vs two pointers (pairs) vs slow/fast (in-place)
2. **Monotonicity check:** kab ye technique chalti hai aur kab nahi
3. Opposite ends + "kyun safe" ka argument (Container, Trapping Water)
4. 3Sum/kSum ka sort + fix + two pointers aur duplicates
5. Slow/fast aur Dutch flag
6. Fixed window (+ frequency match)
7. Variable window: **longest vs shortest** ka farak
8. `atMost(K) - atMost(K-1)` counting
9. Negatives ke liye prefix sum + hashmap
10. Merge-style, expand around center
11. Sahi technique chunna (window vs prefix vs deque vs BS)

---

# Practice Order (curated)

**Core 6:**

1. 3Sum (T1, sort + duplicates)
2. Container With Most Water (T2)
3. Longest Substring Without Repeating Characters (T5)
4. Longest Repeating Character Replacement (T5, subtle) ya Max Consecutive Ones III
5. Minimum Window Substring (T6)
6. Subarrays with K Different Integers (T7)

**Bonus (time ho toh):** Trapping Rain Water (T2), Sort Colors (T3), Permutation in String (T4), Fruit Into Baskets, Subarray Product Less Than K, Binary Subarrays With Sum, Minimum Size Subarray Sum, Subarray Sum Equals K (T8, chooser ke liye contrast), Boats to Save People, Longest Palindromic Substring (T10).

**Ek habit:** Longest Substring Without Repeating karne ke baad **Max Consecutive Ones III** aur **Fruit Into Baskets** bina naya code likhe sirf `valid()` badal ke solve karo. Wahi "same template, alag validity" ki practice hai. Aur Subarrays with K Different Integers ke baad **Binary Subarrays With Sum** `atMost` se karo.

Core 6 karke jahan atko code paste karna. Sab smooth gaya toh agla topic **Binary Trees** (DFS/BFS notes ka direct extension, tumhari practice pehle se hai toh notes jaldi banenge) shuru karein?