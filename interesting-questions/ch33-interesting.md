# Interesting Questions – Chapter 33: API Gateway & BFF

## Guidance
API Gateway acts as single entry point for all client requests, handling authentication, routing, rate limiting. Backend-for-Frontend (BFF) pattern provides separate APIs for different clients (web, mobile, desktop). Understanding these patterns enables scalable, flexible API design.

## Questions & Answers

### Q1. What's the purpose of an API gateway in microservices?

**API Gateway:** Single entry point for all clients. Responsibilities: authentication, rate limiting, request routing, response caching. Benefits: centralized security, simplifies client code (one endpoint), enables consistent policies.

### Q2. How does Backend-for-Frontend (BFF) pattern help?

**BFF:** Separate API for each client type. Example: Web BFF returns full data; Mobile BFF returns minimal data (mobile bandwidth). Benefits: optimized for each client; no over-fetching; cleaner client code.

### Q3. What responsibilities should an API gateway have?

**Gateway should have:** Authentication, rate limiting, routing, logging. **Gateway should NOT have:** Business logic, database access, complex transformations. Keep gateway thin; push logic to backend services.

### Q4. Why is authentication/authorization at the gateway a single point of failure?

**Risk:** If gateway down, no access. **Mitigation:** Gateway should be stateless (scale horizontally), use fast auth (cache tokens), have fallback. Example: If auth service slow, cache tokens locally in gateway.

### Q5. How do you implement rate limiting fairly across clients?

**Challenge:** Some clients slow (take many requests); shouldn't starve others.

**Solutions:** Token bucket (each client has quota), sliding window (requests/minute), priority tiers (premium clients higher quota). Example: Free tier = 1000 req/day; Premium = 10000 req/day.

### Q6. What patterns handle response transformations for different clients?

**Patterns:** Response shaping (include/exclude fields), pagination adaptation (web = 20 items; mobile = 5 items), format adaptation (JSON vs XML). Example: API returns full user object; gateway shapes for mobile (name, email only).

### Q7. Why is caching at the gateway beneficial?

**Benefit:** Cache popular responses; reduce backend load. Example: Product list cached 60s; 100 requests/second; backend handles 1 request/second. Problem: cache invalidation (when to expire). Use: TTL, explicit invalidation, event-driven.

### Q8. How do you route requests efficiently to multiple backends?

**Routing:** Load balancing (distribute across instances), routing rules (by path/host), service discovery (find backend address dynamically). Example: /orders/* → Order service; /payments/* → Payment service. Discovery: resolve "order-service" to current pod IPs.

## Key Points
- API Gateway: single entry point; handles auth, rate limiting, routing
- BFF: separate API for each client type; optimize for each use case
- Gateway should be thin (no business logic); keep stateless for scale
- Rate limiting: token bucket, sliding window, priority tiers
- Caching at gateway reduces backend load; TTL handles invalidation
- Service discovery enables routing to dynamic backends
- Authentication at gateway is single point of failure; mitigate with redundancy

## References
- Sam Newman: Building Microservices (BFF pattern)
- Kong, AWS API Gateway, Azure API Management (gateway examples)
- Related chapters: `ch25-microservices-architecture.md`, `ch26-service-communication.md`
