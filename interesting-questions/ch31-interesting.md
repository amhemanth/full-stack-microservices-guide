# Interesting Questions – Chapter 31: CQRS - Command Query Responsibility Segregation

## Guidance
CQRS (Command Query Responsibility Segregation) separates reads from writes for flexibility and performance. This chapter explores when CQRS is justified, maintaining consistency between command and query models, and using event sourcing to power read models. CQRS adds complexity; use only when benefits outweigh costs.

## Questions & Answers

### Q1. When is CQRS complexity justified vs over-engineering?

**CQRS justified when:** Complex domain (many read patterns), high read volume (optimize reads separately), eventual consistency acceptable. Example: E-commerce: Product searches (complex queries) separate from inventory updates.

**CQRS overkill:** Simple CRUD, single read pattern, strong consistency required. Example: Employee directory; simple SQL queries work fine.

### Q2. How do you maintain consistency between command and query models?

**Challenge:** Command model (normalized, transactional) ≠ Query model (denormalized, optimized). Solution: events bridge them. Example: Order command updates Order table; OrderCreated event updates OrderSearchIndex (denormalized).

### Q3. Why are read models eventually consistent in CQRS?

**Reason:** Command and query models updated separately. Timing: write to command model immediately; event publishes asynchronously; read model updates after. Result: brief window where reads don't see latest write.

### Q4. How do projections in CQRS enable optimized queries?

**Projections:** Transforms events into denormalized query model. Example: User + Order events → UserWithOrderCount (precomputed). Benefits: queries are fast (no joins), optimized for specific use case.

### Q5. What patterns prevent query models from becoming stale?

**Patterns:** Caching (cache reads), versioning (track event version in read model), rebuilding (replay events if corruption), TTL (refresh periodically). Example: If bug found in projection logic, rebuild read model from events.

### Q6. How do you handle command validation in CQRS?

**Validation:** Validate commands before executing. Example: CreateOrder command validates: customer exists, items in stock. Prevents invalid state changes. Place in domain (entities) or application layer (services).

### Q7. Why is event sourcing often paired with CQRS?

**Pairing:** Events naturally bridge command (normalized) and query (denormalized) models. Example: Command writes event; projections consume event → read model updated. Natural fit: event sourcing gives you events.

### Q8. What makes CQRS valuable for complex domain logic?

**Value:** Separate concerns; command side focuses on business logic; query side focuses on queries. Example: Complex order state machine (command) + multiple reporting views (query). Each optimized for its job.

## Key Points
- CQRS separates commands (writes) from queries (reads); overkill for simple domains
- Events bridge command and query models; ensure eventual consistency
- Projections denormalize data for optimized queries
- Command validation prevents invalid state; read model is eventually consistent
- Event sourcing naturally complements CQRS
- Trade-off: complexity for flexibility and performance
- Use when: complex domain, many read patterns, eventual consistency acceptable

## References
- Greg Young: CQRS (cqrs.nu)
- Martin Fowler: CQRS (martinfowler.com)
- Related chapters: `ch21-clean-architecture.md`, `ch28-event-driven-architecture.md`
