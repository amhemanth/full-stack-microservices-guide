# Interesting Questions – Chapter 32: Resilience Patterns - Circuit Breakers and Timeouts

## Guidance
Distributed systems fail; resilience patterns prevent cascading failures and enable graceful degradation. This chapter explores circuit breakers, timeouts, bulkheads, and monitoring. Applying resilience patterns ensures systems stay operational despite failures.

## Questions & Answers

### Q1. How do circuit breakers prevent cascading failures?

**Circuit breaker:** If service fails repeatedly, stop calling it; fail fast. Example: Payment timeout 5 times; circuit opens; reject new requests immediately (don't wait for timeout). After cooldown, try again (circuit half-open). Benefits: fail fast, prevent wasting resources, recover automatically.

### Q2. What's the difference between retry and exponential backoff?

**Retry:** Repeat failed request. Problem: can overwhelm failing service.

**Exponential backoff:** Retry with increasing delays. Example: retry after 1s, 2s, 4s, 8s. Benefit: gives service time to recover; prevents overwhelming it with requests.

### Q3. How do bulkheads isolate failures to prevent system-wide outages?

**Bulkheads:** Isolate resources (threads, connections, memory). Example: 100 threads total; 30 for Payment, 30 for Shipping, 40 shared. If Payment thread pool saturated, it doesn't steal threads from Shipping. Benefits: one service overload doesn't crash entire system.

### Q4. Why are timeouts critical for preventing resource exhaustion?

**Without timeouts:** If downstream service hangs, caller waits forever; threads exhausted; system grinds to halt.

**With timeouts:** Caller waits 5s, then fails; frees thread; can serve other requests. Benefit: prevents resource exhaustion; enables graceful degradation.

### Q5. How does health checking enable automatic recovery?

**Health check:** Service reports health (healthy, degraded, unhealthy). Orchestrator (Kubernetes) kills unhealthy pods, spins up new ones. Example: Service memory leak; health check fails; pod killed; new pod spins up; system recovers.

### Q6. What patterns handle degraded service states gracefully?

**Patterns:** Fallback (return cached data if service down), degraded mode (limited functionality), graceful shutdown (finish in-flight requests). Example: User search fails; return cached results instead of error.

### Q7. How do you test resilience patterns to ensure they work?

**Testing:** Chaos engineering (inject failures), load testing (how does circuit breaker handle traffic spike), failure scenarios. Example: Kill payment service; verify order service circuit breaks; verify fallback works.

### Q8. Why is observability critical for diagnosing resilience issues?

**Observability:** See inside system (logs, metrics, traces). Example: Circuit breaker opened; need to know: which service is down, why, how many requests affected. Requires: distributed tracing, metrics, alerting.

## Key Points
- Circuit breakers fail fast; prevent cascading failures
- Exponential backoff prevents overwhelming recovering services
- Bulkheads isolate failures; one service overload doesn't cascade
- Timeouts prevent resource exhaustion
- Health checks enable automatic recovery
- Fallbacks, degraded modes enable graceful degradation
- Observability (tracing, metrics) essential for diagnosis
- Test resilience with chaos engineering and load testing

## References
- Release It! (Michael Nygard) - production-ready patterns
- Chaos engineering: principlesofchaos.org
- Related chapters: `ch26-service-communication.md`, `ch31-api-gateway.md`
