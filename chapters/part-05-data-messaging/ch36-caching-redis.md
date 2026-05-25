# Chapter 36: Caching Strategies

> **"There are only two hard things in Computer Science: cache invalidation and naming things."** — *Phil Karlton*

In this chapter, we explore how to improve application performance and scalability using caching strategies with Redis. We will cover patterns, data structures, and advanced distributed caching techniques.

---

##  Chapter Overview

| Section | Description |
| :--- | :--- |
| **36.1 Caching Fundamentals** | Hit Ratio, Eviction Policies, and Trade-offs. |
| **36.2 Caching Patterns** | Cache-Aside, Write-Through, and Handling Stampedes. |
| **36.3 Redis Data Structures** | Strings, Hashes, Lists, Sets, Sorted Sets, and HyperLogLog. |
| **36.4 Distributed Caching** | IDistributedCache, Serialization, and Session Storage. |
| **36.5 Advanced Redis** | Pub/Sub, Streams, Persistence, and Clustering. |

---

## 36.1 Caching Fundamentals

### The Trade-off
Caching trades memory (RAM) for CPU and I/O.
- **Pros:** Faster response times, reduced database load, cost savings (fewer DB DTUs).
- **Cons:** Complexity, potential for stale data, memory costs.

### Key Metrics
- **Cache Hit Ratio:** Percentage of requests served from cache. Aim for > 80%.
- **Latency:** Time to retrieve data. Redis is sub-millisecond.

### Eviction Policies (When memory is full)
- **LRU (Least Recently Used):** Removes items not used for the longest time. (Most common).
- **LFU (Least Frequently Used):** Removes items used least often.
- **TTL (Time To Live):** Items expire after a set time.

---

## 36.2 Caching Patterns

### 1. Cache-Aside (Lazy Loading)
The application is responsible for reading from and writing to the cache.
1.  App checks cache.
2.  **Hit:** Return data.
3.  **Miss:** Read from DB, write to cache, return data.
*   **Pros:** Resilient to cache failure.
*   **Cons:** First request is slow (cold start).

### 2. Write-Through
App writes to cache, and cache writes to DB synchronously.
*   **Pros:** Data in cache is always fresh.
*   **Cons:** Write latency is higher.

### 3. Write-Behind (Write-Back)
App writes to cache, and cache writes to DB asynchronously.
*   **Pros:** Extremely fast writes.
*   **Cons:** Risk of data loss if cache crashes before syncing.

### 4. Cache Stampede (Thundering Herd)
**Problem:** A popular key expires. 1000 requests hit the DB simultaneously to rebuild it.
**Solutions:**
*   **Locking:** Only one thread rebuilds the cache; others wait.
*   **Probabilistic Early Expiration:** Rebuild the cache slightly *before* it expires.

---

## 36.3 Redis Data Structures

Redis is not just a Key-Value store. It's a data structure server.

| Type | Use Case | Command Example |
| :--- | :--- | :--- |
| **String** | Caching HTML, JSON, Counters. | SET key val, INCR counter |
| **Hash** | User Profiles, Objects. | HSET user:1 name "Bob", HGETALL user:1 |
| **List** | Job Queues, Recent Activity. | LPUSH queue job, RPOP queue |
| **Set** | Unique Visitors, Tags, Friends. | SADD tags "c#", SISMEMBER tags "java" |
| **Sorted Set** | Leaderboards, Priority Queues. | ZADD scores 100 "Bob", ZRANGE scores 0 -1 |
| **HyperLogLog** | Approximate Unique Counts (Big Data). | PFADD visitors ip1, PFCOUNT visitors |
| **Geo** | Location-based search. | GEOADD cities 13.3 52.5 "Berlin" |

---

## 36.4 Distributed Caching in .NET

In a microservices environment, a local in-memory cache (like IMemoryCache) is isolated to a single instance. A distributed cache (like Redis) is shared across all instances.

### IDistributedCache Interface
Microsoft's abstraction for distributed caching.
`csharp
// Set
await _cache.SetStringAsync("key", "value", new DistributedCacheEntryOptions
{
    AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10)
});

// Get
var value = await _cache.GetStringAsync("key");
`

### Serialization
Redis stores bytes. You must serialize objects.
*   **JSON:** Human readable, but larger size.
*   **Protobuf / MessagePack:** Binary, compact, faster.

---

## 36.5 Advanced Redis

### Pub/Sub
Fire and forget messaging.
*   **Publisher:** Sends message to channel.
*   **Subscriber:** Listens to channel.
*   **Note:** Messages are lost if no one is listening.

### Redis Streams
Persistent, append-only log (like Kafka Lite).
*   **Consumer Groups:** Allow load balancing consumers.
*   **Reliability:** Messages are acknowledged (ACK).

### Persistence
*   **RDB (Snapshot):** Saves DB to disk every X minutes.
*   **AOF (Append Only File):** Logs every write command. Slower but safer.

---

##  Hands-On Practice

### Lab 36: Caching with Redis
**Location:** labs/lab-36-caching-redis/  
**Time:** 4-5 hours | **Difficulty:**  Advanced

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Redis Setup](../../labs/lab-36-caching-redis/ex-01-redis-setup/README.md) | Run Redis in Docker and connect via .NET. |
| **Ex 02** | [Caching Patterns](../../labs/lab-36-caching-redis/ex-02-caching-patterns/README.md) | Implement Cache-Aside and Decorator patterns. |
| **Ex 03** | [Distributed Caching](../../labs/lab-36-caching-redis/ex-03-distributed-caching/README.md) | Use IDistributedCache for session storage. |
| **Ex 04** | [Session Storage](../../labs/lab-36-caching-redis/ex-04-session-storage/README.md) | Store user sessions in Redis. |
| **Ex 05** | [Redis Streams](../../labs/lab-36-caching-redis/ex-05-redis-streams/README.md) | Use Redis as a lightweight message broker. |

---

##  Interesting Questions
[Read Chapter 36 Interesting Questions](../../interesting-questions/ch36-interesting.md)

##  Interview Prep
[Read Chapter 36 Interview Questions](../../interviews/ch36-interviews.md)


## 💻 Coding Drills
[Start Chapter 36 Coding Drills](../../coding-drills/ch36-coding-drills.md)
