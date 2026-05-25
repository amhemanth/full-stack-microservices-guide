# Interesting Questions – Chapter 55: Disaster Recovery

## Guidance
Disaster Recovery (DR) is about survival. It's not a matter of *if* a region fails, but *when*.

## Questions & Answers

### Q1. What is the difference between High Availability (HA) and Disaster Recovery (DR)?
*   **HA:** Handling component failures (e.g., a VM crashes) with minimal downtime. Usually within a single region (Availability Zones).
*   **DR:** Handling catastrophic failures (e.g., entire region goes offline due to hurricane). Involves failing over to a different geographic region.

### Q2. What is RPO and RTO?
*   **RPO (Recovery Point Objective):** Max data loss allowed. (e.g., "We can lose up to 15 mins of data").
*   **RTO (Recovery Time Objective):** Max downtime allowed. (e.g., "We must be back online within 4 hours").

### Q3. What is the "Circuit Breaker" pattern?
A resilience pattern. If a service is failing repeatedly, the circuit "opens" and immediately fails subsequent requests without calling the service. This prevents cascading failures and gives the failing service time to recover.

### Q4. What is "Chaos Engineering"?
The practice of intentionally injecting faults into a system (e.g., killing pods, adding latency) to test its resilience and verify that automated recovery mechanisms work.
