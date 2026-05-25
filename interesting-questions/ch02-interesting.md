# Interesting Questions – Chapter 2: Web Fundamentals

Anchor your understanding of protocols, security, and performance primitives using these visuals. Rehearse each scenario inside the HTTP Inspector lab so theory meets practice.

## Visual Cheat-Sheets
- DNS caching and resolution path
- HTTP/HTTPS transport guarantees
- Idempotency vs resource creation
- Certificate Transparency flow
- Redirect loops
- Auth vs authorization codes
- TLS forward secrecy
- HTTP versions and multiplexing

## Question Bank

> 🤔 Why does DNS caching at multiple layers slash latency?
Answer:
- Browsers, OS resolvers, routers, and ISP DNS all keep TTL-respecting cache entries to avoid recomputing the hierarchy walk.
- Each hit eliminates a round trip to upstream servers, keeping page loads predictable even on flaky networks.

```mermaid
flowchart TD
	A[URL typed] --> B[Browser cache]
	B -->|Miss| C[OS cache]
	C -->|Miss| D[Router cache]
	D -->|Miss| E[ISP DNS]
	E -->|Miss| F[Root → TLD → Authoritative]
	F --> G[IP Found]
	G --> H[Cache layers updated]
	style G fill:#90EE90
```

> 💡 What happens if you send an HTTP POST request to an HTTPS endpoint?
> 💡 What happens if you POST via HTTP to an HTTPS-only origin?
Answer:
- Modern browsers block mixed-content requests; nothing leaves the machine.
- Strict-Transport-Security policies force an HTTPS upgrade, so clients must retry using TLS.

```mermaid
sequenceDiagram
	participant Client
	participant Server
	Client->>Server: POST https://api.example.com/orders
	Note over Client,Server: Mixed content checks
	Server-->>Client: 200 OK (HTTPS)
	Client->>Server: POST http://api.example.com/orders
	Server-->>Client: Blocked ❌ (upgrade required)
```

> 🤔 Why is PUT idempotent while POST creates duplicates?
Answer:
- PUT targets a specific URI and replaces the resource each time (state converges).
- POST lets the server mint new identifiers; retries spawn new resources unless you add idempotency keys.

```mermaid
flowchart LR
	A[PUT /orders/123] --> B[State: total=100]
	A --> B
	A --> B
	C[POST /orders] --> D[Order#101]
	C --> E[Order#102]
	C --> F[Order#103]
	style B fill:#90EE90
	style D fill:#FFD700
	style E fill:#FFD700
	style F fill:#FFD700
```

> 💡 How do Certificate Transparency logs protect domains?
Answer:
- Every issued cert must be logged in public append-only ledgers (CT logs).
- Enterprises monitor those logs; a rogue CA issuance surfaces quickly, enabling revocation and legal follow-up.

```mermaid
flowchart TD
	A[CA issues cert] --> B[CT Log Append]
	B --> C[Domain owner monitors]
	C -->|Rogue found| D[Revoke + Alert]
	D --> E[Browsers distrust cert]
	style D fill:#FF6B6B
```

> 🤔 Why do redirects occasionally loop forever?
Answer:
- A → B → A cycles happen when config drift creates circular rules.
- Browsers cap at ~20 hops, then throw `ERR_TOO_MANY_REDIRECTS`, so deploy pipelines must validate redirect graphs.

```mermaid
flowchart LR
	A[/Page A/] --> B[/Page B/]
	B --> A
	A -.-> C{Redirect Count > 20?}
	C -->|Yes| D[Stop with error]
	C -->|No| B
```

> 💡 How do 401 and 403 differ in practice?
Answer:
- 401: The client lacks valid credentials; send WWW-Authenticate so they can retry with a token.
- 403: They are authenticated but not authorized; retries won't help without new permissions.

```mermaid
flowchart TD
	A[Request /admin] --> B{Has token?}
	B -->|No| C[401 Unauthorized]
	B -->|Yes| D{Has role?}
	D -->|No| E[403 Forbidden]
	D -->|Yes| F[200 OK]
	style F fill:#90EE90
```

> 🤔 How does Perfect Forward Secrecy shield historic traffic?
Answer:
- Ephemeral Diffie-Hellman handshakes generate per-session keys, then discard them after use.
- Even if the server's private key leaks later, captured traffic remains indecipherable.

```mermaid
sequenceDiagram
	participant Client
	participant Server
	Client->>Server: Handshake (ECDHE)
	Note over Client,Server: Ephemeral key K_s generated
	Client->>Server: Encrypted data with K_s
	Note over Server: K_s destroyed after session
	Note over Client,Server: Later: Private key stolen → Past data safe
```

> 💡 How does HTTP/2 multiplexing beat HTTP/1.1?
Answer:
- Multiple logical streams share one TCP connection, so the browser no longer queues requests behind each other.
- This eliminates head-of-line blocking caused by per-request connections in HTTP/1.1.

```mermaid
flowchart LR
	subgraph HTTP/1.1
	A1[Req1] --> B1[Resp1]
	B1 --> C1[Req2]
	C1 --> D1[Resp2]
	end
	subgraph HTTP/2
	A2[Req1] --> B2[Resp1]
	C2[Req2] --> D2[Resp2]
	end
```

> 🤔 Why should databases never be directly internet-facing?
Answer:
- Many engines (Redis, Mongo, Elasticsearch) ship with weak/no auth; bots scan the internet for open ports.
- The application tier enforces audit, validation, and rate limits—skip it and you invite ransomware.

```mermaid
flowchart TD
	Internet --> FW[Firewall]
	FW -->|Allow 443| Web[Web Server]
	FW -.->|Deny 3306| DB[(Database)]
	Web --> API[API]
	API --> DB
	style DB fill:#90EE90
```

> 💡 When should you return 307 instead of 302?
Answer:
- 307 guarantees the HTTP method stays the same (POST remains POST), making it ideal during temporary maintenance windows.
- Legacy 302 semantics sometimes downgrade POST to GET, causing data loss.

## Fun Question: CDN Purge Panic

> 🎯 Scenario: Marketing deployed a new hero image, but half of the globe still sees the old asset even after a CDN purge. What's going on?

```mermaid
flowchart LR
	User --> Edge1[CDN Edge US]
	User2[EU User] --> Edge2[CDN Edge EU]
	Edge1 --> Origin
	Edge2 --> Origin
	Origin --> Bucket[S3 with versioned file]
	Edge2 -.-> Stale[Regional cache not purged]
```

**Answer:** CDN purges can be eventual. If the asset name stayed the same, regional POPs with propagation lag keep serving stale bytes. Bust the cache with immutable, fingerprinted URLs (`hero.20241201.jpg`) or enable cache-busting query params so edge nodes must fetch the fresh object.

## Lab Tie-In

- **`labs/lab-02-http-inspector/`** – Trace DNS, TLS, redirects, and HTTP verbs using curl + browser tools. The starter walks through HTTP/1.1 vs HTTP/2 captures; the solution demonstrates cache-busting strategies and CT log lookups.

## Interview Quick Hitters

- Keep a simple story ready about debugging redirect loops or explaining 401 vs 403. Drawing the DNS cache ladder or HTTP/2 multiplexing diagram on a whiteboard immediately sets you apart.

```mermaid
sequenceDiagram
	participant Client
	participant A as Origin A
	participant B as Origin B
	Client->>A: POST /submit
	A-->>Client: 307 Temporary Redirect → /submit on B
	Client->>B: POST /submit
	B-->>Client: 201 Created
```
