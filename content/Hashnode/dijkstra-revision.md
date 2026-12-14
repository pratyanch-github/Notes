---
title: Dijkstra Revision
date: '2026-12-02T13:25:56.809Z'
slug: dijkstra-revision
coverImage: >-
  https://cdn.hashnode.com/uploads/covers/6ad23a93c0d3083fbb6f37d3/c4bff0aa-5d9b-46e1-b239-55435bce22a3.jpg
---
# Correct order

1. `src` ko `pq` me insert
2. `while (!pq.empty())`
3. `pq` se pop karo (`curr`)
   - `curr` ko visited mark karo
   - `curr` ke neighbours iterate karo
   - neighbours ka distance update karo and `pq` me dalo

> **Note:** Ek node jab pehli baar `pq` se nikla matlab wo activate ho gaya i.e. eligible to process its neighbours, but modified Dijkstra me aisa ho sakta hai ki ek node kth baar jab `pq` se nikle tab active ho i.e. eligible to process its neighbours.

---

# Dijkstra Template 1: Without `visited[]`

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 1e18;

// adj[u] = {{v, weight}, ...}
vector<long long> dijkstra(
    int n,
    int src,
    vector<vector<pair<int, int>>>& adj
) {
    vector<long long> dist(n, INF);

    // {distance from src, node}
    priority_queue<
        pair<long long, int>,
        vector<pair<long long, int>>,
        greater<pair<long long, int>>
    > pq;

    dist[src] = 0;
    pq.push({0, src});

    while (!pq.empty()) {
        auto [currentDist, node] = pq.top();
        pq.pop();

        // Optimization: skip outdated/stale PQ entry
        if (currentDist > dist[node])
            continue;

        for (auto [nbr, weight] : adj[node]) {
            long long newDist = currentDist + weight;

            // Relax the edge
            if (newDist < dist[nbr]) {
                dist[nbr] = newDist;
                pq.push({newDist, nbr});
            }
        }
    }

    return dist;
}
```

## Important optimization

```cpp
if (currentDist > dist[node])
    continue;
```

### Meaning

PQ wali entry node ki current best distance se badi hai, isliye woh **stale/outdated** hai.

`!=` bhi valid hai:

```cpp
if (currentDist != dist[node])
    continue;
```

Lekin `>` intention ko zyada clearly explain karta hai.

---

# Dijkstra Template 2: With `visited[]`

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 1e18;

// adj[u] = {{v, weight}, ...}
vector<long long> dijkstra(
    int n,
    int src,
    vector<vector<pair<int, int>>>& adj
) {
    vector<long long> dist(n, INF);
    vector<bool> visited(n, false);

    // {distance from src, node}
    priority_queue<
        pair<long long, int>,
        vector<pair<long long, int>>,
        greater<pair<long long, int>>
    > pq;

    dist[src] = 0;
    pq.push({0, src});

    while (!pq.empty()) {
        auto [currentDist, node] = pq.top();
        pq.pop();

        // Optimization: node was already finalized
        if (visited[node])
            continue;

        // First valid pop gives node's final shortest distance
        visited[node] = true;

        for (auto [nbr, weight] : adj[node]) {
            long long newDist = currentDist + weight;

            // Relax the edge
            if (newDist < dist[nbr]) {
                dist[nbr] = newDist;
                pq.push({newDist, nbr});
            }
        }
    }

    return dist;
}
```

---

# Node exactly kab finalize hota hai?

Non-negative weights wale graph me:

> Node jab pehli baar min-heap se pop hota hai, uski shortest distance final ho jaati hai.

Isliye visited version me:

```cpp
auto [currentDist, node] = pq.top();
pq.pop();

if (visited[node])
    continue;

visited[node] = true;  // Finalized here
```

Node ko PQ me push karte samay visited nahi karna.

---

# Short PQ Visualization

## Graph

```text
S --10--> A
S --1---> B --1--> A
```

## Initially

```text
dist[S] = 0
PQ = [(0,S)]
```

## `S` ko pop karke edges relax

```text
dist[A] = 10
dist[B] = 1

PQ = [(1,B), (10,A)]
```

## `B` ko pop karke `B -> A` relax

```text
dist[A] = 2

PQ = [(2,A), (10,A)]
```

## Ab `(2,A)` pop hua

```text
A ki final shortest distance = 2
A finalized
```

## Baad me `(10,A)` pop hoga

```text
(10,A) = stale entry
```

### Without visited

```cpp
10 > dist[A]   // 10 > 2
```

Isliye skip.

### With visited

```cpp
visited[A] == true
```

Isliye skip.

---

# Dono versions ka exact difference

| Version | Skip condition |
| --- | --- |
| Without visited | `currentDist > dist[node]` |
| With visited | `visited[node]` |

Dono ka fundamental purpose same hai:

> Ek node ki purani PQ entries ko dobara process mat karo.

---

# Final recommendation

Normal shortest-distance problems ke liye ye version default rakho:

```cpp
if (currentDist > dist[node])
    continue;
```

`visited[]` version bhi correct hai aur Dijkstra ka **finalization concept** samajhne ke liye useful hai.

> **Core condition:** Dijkstra tabhi use karna jab edge weights **non-negative** hon. Negative edge hone par “first pop is final” guarantee toot jaati hai.
