# Chapter 57: Interview Preparation

1. **Architecture Diagramming**
   - *Scenario*: Draw the architecture for a system that handles 1M requests per minute.
   - *Key Points*:
     - Load Balancers (L4/L7).
     - Horizontal Scaling (Stateless services).
     - Caching layers (CDN, Redis).
     - Database Sharding/Read Replicas.

2. **Sync vs Async**
   - *Question*: When should you use HTTP vs Message Queues?
   - *Answer*: Use HTTP for immediate user feedback (Queries). Use Queues for long-running tasks, decoupling, and load leveling (Commands).
