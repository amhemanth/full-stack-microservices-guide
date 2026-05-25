# Interviews – Chapter 55: Disaster Recovery

## Questions & Answers

### Q1. How do you design an Active-Passive vs. Active-Active architecture?
**Answer:**
*   **Active-Passive:** Traffic goes to Region A. Region B is standby (lower cost). Failover is manual or automated.
*   **Active-Active:** Traffic is load-balanced across Region A and Region B simultaneously. Higher cost, complex data synchronization (conflict resolution), but zero downtime failover.

### Q2. How does Azure Front Door help with DR?
**Answer:**
It is a global load balancer. It uses health probes to check your backends in different regions. If Region A fails the health check, Front Door automatically routes traffic to Region B.

### Q3. What is the "Bulkhead" pattern?
**Answer:**
Isolating resources so that a failure in one part doesn't sink the whole ship.
*   *Example:* Separate thread pools for "User API" and "Admin API". If the Admin API gets stuck, the User API keeps working.

### Q4. How do you handle database failover?
**Answer:**
*   **Azure SQL:** Use "Failover Groups". It automatically replicates data to a secondary region. You can trigger a failover (updates DNS) so the app connects to the new primary without changing connection strings.
