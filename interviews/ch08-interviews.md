# Interviews – Chapter 8: Algorithms & Data Structures for Web Developers

---
## Big-O Complexity Graph
```mermaid
xychart-beta
    title "Time Complexity"
    x-axis [10, 100, 1000, 10000]
    y-axis "Operations" 0 --> 10000
    line [10, 100, 1000, 10000] "O(n)"
    line [1, 1, 1, 1] "O(1)"
    line [100, 10000, 1000000, 100000000] "O(n^2)"
```
---

### 1. What is Big-O notation?
**Answer:**
Big-O notation describes the upper bound of an algorithm's performance (time or space) relative to the input size ($n$).
**Explanation:**
It helps predict how code scales. $O(1)$ is constant (best), $O(n)$ is linear, $O(n^2)$ is quadratic (slow for large $n$).

### 2. Explain the difference between an Array and a Linked List.
**Answer:**
Arrays store elements contiguously in memory; Linked Lists store nodes with references to the next node.
**Explanation:**
Arrays have $O(1)$ access but fixed size (or expensive resize). Linked Lists have $O(n)$ access but cheap insertion/deletion.

### 3. When would you use a Dictionary (Hash Map) vs a List?
**Answer:**
Use a Dictionary when you need fast lookups by key ($O(1)$). Use a List when you need ordered data or iteration ($O(n)$ lookup).
**Explanation:**
Dictionaries trade memory for speed. Lists are more memory-efficient for small collections.

### 4. What is a Stack vs a Queue?
**Answer:**
Stack is LIFO (Last-In, First-Out). Queue is FIFO (First-In, First-Out).
**Explanation:**
Stacks are used for undo mechanisms or call stacks. Queues are used for job processing and buffering.

### 5. What is the difference between TCP and UDP?
**Answer:**
TCP is connection-oriented and reliable (guarantees delivery). UDP is connectionless and fast (fire and forget).
**Explanation:**
Use TCP for web APIs (HTTP). Use UDP for real-time streaming or gaming where packet loss is acceptable.

### 6. How do you optimize a slow database query?
**Answer:**
Analyze the execution plan, add indexes on filtered columns, avoid SELECT *, and remove N+1 query patterns.
**Explanation:**
Indexes allow the DB to find rows without scanning the whole table ($O(\log n)$ vs $O(n)$).

### 7. What is a Race Condition?
**Answer:**
When two threads access shared data simultaneously and the outcome depends on the timing of their execution.
**Explanation:**
Fix it using locks (`lock` keyword), mutexes, or atomic operations.

### 8. Explain Recursion vs Iteration.
**Answer:**
Recursion is a function calling itself. Iteration is a loop.
**Explanation:**
Recursion is often cleaner for tree traversal but risks StackOverflow. Iteration is more memory efficient.

### 9. What is a Load Balancer?
**Answer:**
A device that distributes network traffic across multiple servers.
**Explanation:**
It improves availability and scalability (horizontal scaling).

### 10. What is Caching and when should you use it?
**Answer:**
Storing expensive calculation results or DB queries in fast memory (Redis/RAM).
**Explanation:**
Use it for read-heavy data that changes infrequently. Be careful of cache invalidation.

### 7. What is a Race Condition?
**Answer:**
When two threads access shared data simultaneously and the outcome depends on the timing of their execution.
**Explanation:**
Fix it using locks ("lock" keyword), mutexes, or atomic operations.

### 8. Explain Recursion vs Iteration.
**Answer:**
Recursion is a function calling itself. Iteration is a loop.
**Explanation:**
Recursion is often cleaner for tree traversal but risks StackOverflow. Iteration is more memory efficient.

### 9. What is a Load Balancer?
**Answer:**
A device that distributes network traffic across multiple servers.
**Explanation:**
It improves availability and scalability (horizontal scaling).

### 10. What is Caching and when should you use it?
**Answer:**
Storing expensive calculation results or DB queries in fast memory (Redis/RAM).
**Explanation:**
Use it for read-heavy data that changes infrequently. Be careful of cache invalidation.

