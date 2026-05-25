# Interesting Questions – Chapter 8: Algorithms & Data Structures for Web Developers

Bridge the gap between "LeetCode" and "Real Work". These questions focus on why data structures matter for API performance and scalability.

## Visual Cheat-Sheets
- Big-O Complexity Chart ($O(1)$ vs $O(n)$ vs $O(n^2)$)
- Hash Map Collision Handling
- Queue-based Load Leveling

### Diagram: List vs Dictionary Lookup
```mermaid
flowchart TD
	subgraph List [List: O(n)]
	L1[Start] --> L2[Check Item 1]
	L2 --> L3[Check Item 2]
	L3 --> L4[Check Item 3]
	L4 --> L5[Found!]
	end
	
	subgraph Dict [Dictionary: O(1)]
	D1[Key] --> H[Hash Function]
	H --> B[Bucket Index]
	B --> V[Value Found!]
	end
```

## Question Bank

> 🤔 Why is `List.Contains()` slow for large datasets?
Answer:
- It performs a linear search ($O(n)$). To find an item, it must check every element until a match is found.
- For 1 million items, that's potentially 1 million comparisons.
- **Fix:** Use a `HashSet<T>` or `Dictionary<K,V>` for $O(1)$ lookups.

> 💡 When should you use a Linked List over an Array?
Answer:
- **Array:** Fast access by index ($O(1)$), slow insertion/deletion in the middle ($O(n)$ because of shifting).
- **Linked List:** Fast insertion/deletion ($O(1)$ if you have the node), slow access by index ($O(n)$).
- *Real-world:* C# `LinkedList<T>` is rarely used. `List<T>` (dynamic array) is preferred due to CPU cache locality, unless you are doing heavy "middle-of-list" splicing.

> 🤔 How does a Hash Map (Dictionary) work internally?
Answer:
- It uses a **Hash Function** to convert a Key into an integer (Bucket Index).
- It stores the Value in that bucket.
- **Collision:** If two keys hash to the same bucket, it uses a Linked List (chaining) or Open Addressing to store both.
- **Performance:** $O(1)$ on average, but degrades to $O(n)$ if many collisions occur.

```mermaid
flowchart LR
	Key["User: 'alice'"] --> Hash["Hash('alice') = 123"]
	Hash --> Bucket["Bucket[123]"]
	Bucket --> Value["UserObj"]
```

> 💡 Why is "Premature Optimization" the root of all evil?
Answer:
- Optimizing code before measuring it often leads to unreadable complexity for negligible gain.
- **Rule:** Make it work, make it right, *then* make it fast (if profiling shows a bottleneck).
- Don't replace a LINQ query with a custom loop unless `dotnet-trace` proves it's the hot path.

> 🤔 What is the "N+1 Problem" in database queries?
Answer:
- Fetching a list of parents (1 query), then looping to fetch children for *each* parent (N queries).
- **Total:** N+1 queries.
- **Fix:** Use "Eager Loading" (`.Include()`) or a JOIN to fetch everything in 1 or 2 queries.

> 💡 How do Queues help with "Bursty" traffic?
Answer:
- **Load Leveling:** Instead of processing a heavy request immediately (blocking the API), push it to a Queue.
- A background worker processes the queue at a constant rate.
- Prevents the server from crashing during traffic spikes.

```mermaid
sequenceDiagram
	Client->>API: Upload Video
	API->>Queue: Enqueue Job
	API-->>Client: 202 Accepted
	Worker->>Queue: Dequeue
	Worker->>Database: Process Video
```

