# Interesting Questions – Chapter 7: Debugging Fundamentals – Reproduce, Measure, Fix

Diagnose faster by structuring reproductions, instrumentation, and verification. Lab 09 walks you through end-to-end incident drills with starter/solution guidance.

## Visual Cheat-Sheets
- Reproduce → Hypothesize → Instrument → Fix → Verify loop
- DevTools waterfall (render blocking)
- Correlation ID tracing

### Diagram: Debugging Workflow
```mermaid
flowchart TD
	R[Reproduce] --> H[Hypothesize]
	H --> I[Instrument]
	I --> F[Fix]
	F --> V[Verify]
	V --> R
```

## Question Bank

> 🤔 Why is reproducibility the first milestone in debugging?
Answer:
- You cannot confirm a fix without a deterministic failing test.
- Intermittent issues often hide missing prerequisites (data, environment) uncovered only by faithful reproduction steps.

> 💡 When do breakpoints beat logging?
Answer:
- Complex branching logic or stateful flows where you must inspect objects interactively.
- Beware of using them in production—they halt execution for every user.

> 🤔 Why does excessive logging slow systems down?
Answer:
- Disk/network I/O from synchronous log writes increases per-request latency.
- Serialization of giant payloads bloats CPU and storage costs; set level filters and sampling.

> 💡 What causes memory leaks in managed languages?
Answer:
- Static caches or event handlers retaining references prevent GC from reclaiming objects.
- Long-lived scopes holding onto DbContexts/HttpClients allocate native handles until exhaustion.

> 🤔 Why does the DevTools waterfall flag blocking resources?
Answer:
- Parser-blocking scripts (no `async`/`defer`) freeze HTML parsing.
- CSS is render-blocking by design; large stylesheets delay first paint until they load.

```mermaid
flowchart TD
	HTML --> CSS
	HTML --> JS
	JS -->|blocking| Render
	CSS --> Render
```

> 💡 When should you diff heap snapshots?
Answer:
- Long-running processes with creeping memory usage benefit from before/after snapshots.
- Diffs spotlight object types that only grow, revealing missing disposals or caches.

> 🤔 Why does sprinkling `debugger` statements hurt performance?
Answer:
- The JS engine pauses execution waiting for devtools; asynchronous flows miss deadlines, producing heisenbugs.

> 💡 Why avoid live production debugging sessions?
Answer:
- Attaching a debugger pauses threads or injects instrumentation that affects all tenants.
- Prefer log levels, feature flags, and replica debugging; if unavoidable, target a single node after draining traffic.

> 🤔 How do correlation IDs collapse distributed failures?
Answer:
- A stable identifier ties together API, worker, and queue logs, making it trivial to trace a request through the system.

```mermaid
sequenceDiagram
	participant API
	participant Worker
	participant DB
	API->>Worker: X-Correlation-ID: 789
	Worker->>DB: X-Correlation-ID: 789
	DB-->>Worker: Result (tag=789)
	Worker-->>API: Completed (tag=789)
```

> 💡 When is remote debugging the right call?
Answer:
- Environment-specific issues (k8s secrets, cloud networking) that cannot be reproduced locally.
- Use `kubectl port-forward` or Azure App Service remote debugging, but only after cloning the pod and isolating blast radius.

## Fun Question: Sample or Suffer?

> 🎯 Scenario: During an outage you enable debug logging globally. Traffic stabilizes, but latency doubles and disks fill within minutes. How do you gain insight without self-inflicted DDoS?

```mermaid
flowchart LR
	Traffic --> Logger
	Logger -->|100% debug| Disk
	Disk --> Alerts
	Logger -.sample 10%.-> DiskLight[Manageable volume]
	Logger --> Trace[Distributed tracing]
```

**Answer:** Use dynamic log sampling plus distributed tracing. For example, log 10% of requests with debug detail tied to correlation IDs, while pushing full traces to Jaeger/Application Insights for targeted flows. You retain observability without overwhelming I/O.

## Lab Tie-In

- **`labs/lab-09-monitoring/`** – Reproduce bugs, capture traces, tune log levels, and practice heap snapshot diffing inside the provided starter and solution exercises.

## Interview Quick Hitters

- Outline the reproduce → fix loop or describe how you diagnosed a memory leak with heap snapshots. Clear debugging narratives show maturity beyond code writing.
