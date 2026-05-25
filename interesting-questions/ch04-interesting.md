# Interesting Questions – Chapter 4: REST API Principles – Contracts, Idempotency, and Governance

Use these prompts to reason about contracts, idempotency, and error governance. Each answer includes visuals plus practical guidance you can rehearse in the REST labs.

## Visual Cheat-Sheets
- Idempotency and safe retries
- Problem Details JSON usage
- Cursor vs offset pagination
- Async status workflows

### Diagram: Idempotency Key for POST
```mermaid
sequenceDiagram
	participant C as Client
	participant API
	C->>API: POST /orders {cart} (Idempotency-Key: abc)
	API-->>C: 201 Created (Location: /orders/123)
	C->>API: POST /orders {cart} (retry, same key)
	API-->>C: 201 Created (same Location)
```

> 🤔 Why is PUT idempotent but POST is not?
Answer:
- PUT replaces the entire resource at a known URI; repeating the same request converges to the same state.
- POST creates a new subordinate resource each time (typically server-generated IDs), so retries duplicate data unless guarded by ids/keys.

> 💡 When should you use PATCH instead of PUT?
Answer: Partial updates (change email only); PUT requires sending full resource; PATCH reduces payload size and prevents accidental overwrites.

> 🤔 Why do REST APIs avoid verbs in URIs?
Answer:
- HTTP verbs (GET/POST/DELETE) already describe the action; URIs should describe **what** is being acted on.
- `/api/users/123/activate` mixes transport concerns in the URI. Prefer `POST /api/users/123` with `{ "status": "active" }`.

> 💡 What's the trade-off between URI versioning (/v1/api) and header versioning?
Answer:
- URI versioning is explicit and cache-friendly, but proliferates route copies.
- Header-based versioning keeps URIs clean but needs custom cache keys and strict content negotiation.

```mermaid
flowchart TD
	V1[/GET /v1/products/] --> C1[Cache separate]
	H1[/GET /products/ Accept: app/vnd.v1/] --> C2[Cache varies by header]
```

> 🤔 Why should 201 Created return a Location header?
Answer:
- Clients immediately know where the new resource lives, enabling follow-up GETs without guessing IDs.
- Ties directly into monitoring: Location headers log new resources for audit trails.

```mermaid
sequenceDiagram
	participant C as Client
	participant API
	C->>API: POST /products
	API-->>C: 201 Created + Location: /products/456
	C->>API: GET /products/456
	API-->>C: 200 OK { ... }
```

> 💡 When would you return 204 No Content instead of 200 OK?
Answer:
- Ideal for DELETE operations or idempotent PUT/PATCH that do not need to echo a response body.
- Saves bandwidth on mobile/IoT clients when the side effect is obvious (e.g., toggling a feature flag).

> 🤔 Why does RFC 7807 Problem Details JSON improve error handling?
Answer:
- Standardized keys (`type`, `title`, `detail`, `status`, `instance`) allow generic client handlers.
- Encourages a catalog of error documentation by linking `type` URIs to runbook pages.

```mermaid
flowchart TD
	E[Error] --> PD[Problem Details JSON]
	PD --> Client[Client parses type/title/detail]
```

> 💡 What breaks if you use POST for idempotent operations?
Answer:
- Retries may double-create resources due to network timeouts.
- Intermediaries treat POST as unsafe and non-cacheable, so they won't help with resilience.

> 🤔 Why should pagination use cursor-based paging for large datasets?
Answer:
- Offset/limit causes skips or duplicates when rows are inserted/deleted mid-scroll.
- Cursor pagination (`?after=last_id`) anchors results to the last seen record, making it safe for high-volume feeds.

```mermaid
flowchart TD
	Page1[last_id=100] --> Page2[last_id=200]
	Page2 --> Page3[last_id=300]
```

> 💡 When would you accept both JSON and XML in a REST API?
Answer:
- Legacy integrations, enterprise partners, or government clients still on XML require dual support.
- Use content negotiation to select serializer; default to JSON for new consumers.

## Fun Question: Async Order Status

> 🎉 Scenario: Checkout requests create orders plus a payment intent that may take minutes. How do you keep the API responsive without lying about completion?

```mermaid
sequenceDiagram
	participant Client
	participant API
	participant Payments
	Client->>API: POST /orders
	API->>Payments: POST /charges (async)
	Payments-->>API: 202 Accepted
	API-->>Client: 202 Accepted + Location: /orders/{id}/status
	Client->>API: GET /orders/{id}/status
	API-->>Client: 200 OK {"state":"Processing"}
```

**Answer:** Return `202 Accepted` with a status URL so clients can poll (or subscribe via webhooks) while the long-running payment finishes. This pattern preserves honesty and pairs well with Problem Details if the payment ultimately fails.

## Lab Tie-In

- **`labs/lab-12-idempotent-apis/`** – Implement idempotency keys, Problem Details middleware, and cursor pagination with both starter and solution projects so you can practice every scenario above.

## Interview Quick Hitters

- Use the diagrams on idempotency and async status flows when whiteboarding. Walking interviewers through these visuals shows mastery of REST trade-offs.
