# Interesting Questions – Chapter 3: Deployment Infrastructure – Web Servers & Reverse Proxies

## Guidance
- Visualize flows with Mermaid; keep answers concise and practical.
- Reference labs and chapter sections for hands-on reinforcement.

## Questions

### 1) How does an HTTPS request traverse nginx → Kestrel?
Answer:
- TLS terminates at nginx when configured; nginx speaks HTTP/1.1 or HTTP/2 upstream.
- Preserve client info via `X-Forwarded-*` headers; Kestrel trusts a known proxy.
- Health/readiness endpoints avoid auth; app endpoints enforce auth.

Diagram:
```mermaid
sequenceDiagram
  participant C as Client
  participant N as nginx (TLS terminator)
  participant K as Kestrel (.NET API)
  C->>N: HTTPS GET /api
  N->>N: TLS terminate (cert)
  N->>K: HTTP GET /api + X-Forwarded-For
  K-->>N: 200 OK (JSON)
  N-->>C: HTTPS 200 OK
```

References: `book/chapters/part-01-foundations/ch03-deployment-infrastructure.md`, `book/labs/lab-05-nginx-reverse-proxy/`, `book/labs/lab-10-blue-green-nginx/`

### 2) Where should SSL terminate: nginx or Kestrel?
Answer:
- Terminate at nginx to centralize certs, enable HTTP/2, and offload crypto.
- Terminate at Kestrel for mTLS per app or intra-cluster HTTPS.
- Hybrid: external TLS at nginx, internal TLS for sensitive services.

Diagram:
```mermaid
flowchart TD
  A[Client HTTPS] -->|TLS terminate| N[nginx]
  N -->|HTTP upstream| K[Kestrel]
  N -.optional TLS.-> K
```

References: Chapter 3 SSL decision tree; Lab 05.

### 3) What load-balancing strategy fits typical APIs?
Answer:
- Round-robin is default; use least-connections under uneven long-lived requests.
- Sticky sessions only if session-bound state exists; prefer stateless and tokens.
- Health check failures must remove nodes quickly (low fail_timeout).

Diagram:
```mermaid
graph TD
  N[nginx] --> K1[Kestrel #1]
  N --> K2[Kestrel #2]
  N --> K3[Kestrel #3]
  classDef healthy fill:#b2f5ea,stroke:#2c7a7b;
  class K1,K2,K3 healthy;
```

References: Chapter 3 load balancing; Lab 10.

### 4) How to design zero-downtime deploys?
Answer:
- Blue/Green: warm up green, flip traffic, keep blue as rollback.
- Rolling: rotate pods/instances; ensure readiness gates.
- Canary: route small % to new version; expand if healthy.

Diagram:
```mermaid
flowchart LR
  B[Blue v1] -- 100% --> U[(Users)]
  G[Green v2] -- 0% --> U
  click G "" _blank
  B -.flip.-> G
```

References: Chapter 3; `book/labs/lab-10-blue-green-nginx/`.

### 5) What are health vs readiness vs liveness checks?
Answer:
- Health: generic endpoint; quick diagnostic.
- Readiness: can serve traffic; checks downstream dependencies.
- Liveness: process alive; restarts if failing.

Diagram:
```mermaid
sequenceDiagram
  participant P as Probe
  participant S as Service
  P->>S: GET /healthz (liveness)
  P->>S: GET /readyz (readiness)
  Note over S: readiness checks DB/cache
```

References: Chapter 3 health checks; Lab 10 solution `/readyz`.

### 6) How do CORS and reverse proxy interact?
Answer:
- CORS applies at the browser; proxy merely forwards headers.
- Allow origins at API or gateway; avoid `*` with credentials.
- Prefer same-origin via SPA on nginx and API proxied under `/api`.

Diagram:
```mermaid
flowchart TD
  B[Browser origin https://app] --> N[nginx]
  N --> K[Kestrel API]
  B -.CORS policy.-> K
```

References: Chapter 2 CORS; Lab 01 & 02.

### 7) When to use HTTP/2 upstream to Kestrel?
Answer:
- HTTP/2 upstream gives multiplexing; useful under high concurrency.
- Validate server support and proxy config; measure real gains.
- Keep timeouts sensible; protect against head-of-line blocking.

Diagram:
```mermaid
graph TD
  N[nginx] == h2 ==> K[Kestrel]
  N == h1 ==> K2[Legacy]
```

References: Chapter 2 HTTP versions; Chapter 3 gateway notes.

### 8) What security headers are essential at nginx?
Answer:
- HSTS, X-Content-Type-Options, X-Frame-Options, CSP (tailored).
- Add `X-Forwarded-Proto` and preserve `Host` for origin-aware logic.
- Avoid overbroad CSP; iterate with report-only first.

Diagram:
```mermaid
flowchart TD
  N[nginx] -- adds security headers --> C[Client]
  N -- proxies --> K[Kestrel]
```

References: Lab 05 security hardening.

### 9) How to trust client IPs behind proxies?
Answer:
- Configure known proxy networks in Kestrel/IIS; otherwise `X-Forwarded-For` is untrusted.
- Use proxy protocol or mTLS for trusted forwarding in complex chains.
- Log both remote endpoint and forwarded chain.

Diagram:
```mermaid
sequenceDiagram
  participant C as Client
  participant N as nginx
  participant K as Kestrel
  C->>N: TCP connect
  N->>K: HTTP + X-Forwarded-For: clientIP, proxyIP
  K-->>N: 200
  Note over K: trusts N subnet only
```

References: Chapter 3 trusted proxies.

### 10) How to validate cert rotation without downtime?
Answer:
- Use dual certificate files and graceful reload (`nginx -s reload`).
- Preload OCSP; monitor expiry in logs/metrics.
- Automate renew via certbot with post-hook reload.

Diagram:
```mermaid
flowchart TD
  C1[Cert old] --> N[nginx]
  C2[Cert new] --> N
  N -- reload --> Active[new]
```

References: Lab 05, Lab 06.

## References
- Chapter: `book/chapters/part-01-foundations/ch03-deployment-infrastructure.md`
- Lab: `book/labs/lab-05-nginx-reverse-proxy/`, `book/labs/lab-10-blue-green-nginx/`# Chapter 3: Deployment Infrastructure – Interesting Questions

> 🤔 Why use nginx as reverse proxy when Kestrel supports HTTPS?
Answer: nginx handles SSL termination, load balancing, static file serving (3x faster), caching, rate limiting—offloads non-app concerns.

> 💡 What breaks if you run multiple Kestrel instances without load balancer?
Answer: No traffic distribution; clients hit single instance URL; no failover; session affinity impossible; scaling ineffective.

> 🤔 Why does least_conn load balancing outperform round-robin for mixed workloads?
Answer: Routes to least busy server; avoids overloading slow-request handlers; round-robin ignores current load.

> 💡 When would IP hash (sticky sessions) cause problems?
Answer: Uneven distribution if clients behind NAT share IP; server failure loses all sticky clients; hard to scale elastically.

> 🤔 Why do zero-downtime deployments require health checks?
Answer: Load balancer must detect when updated instance is ready; routing traffic to crashed/starting instance causes errors.

> 💡 How does HTTP/2 push reduce page load time?
Answer: Server proactively sends CSS/JS before browser requests them; eliminates round-trips; client caches for later use.

> 🤔 Why should static assets have long cache TTLs with immutable flag?
Answer: Browser never revalidates; reduces server load; versioned URLs (app.v123.js) prevent stale cache issues.

> 💡 What's the risk of using upstream server weight=0?
Answer: Server receives no traffic; useful for draining connections before maintenance; accidental use hides instance.

> 🤔 Why does nginx proxy_buffering=off help real-time endpoints?
Answer: Streams response immediately; buffering adds latency for SSE/WebSockets; trade-off: more memory per connection.

> 💡 When would you choose Apache over nginx for .NET deployments?
Answer: Existing .htaccess workflows; mod_rewrite familiarity; shared hosting constraints; legacy integration requirements.
