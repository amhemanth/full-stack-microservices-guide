# Exercise 32.04: Bulkhead Isolation

##  Goal
Prevent one failing part of the system from taking down the whole app. Limit the number of concurrent calls to a specific resource.

##  Instructions

### 1. Define Policy
`csharp
var bulkhead = Policy.BulkheadAsync(
    maxParallelization: 2,
    maxQueuingActions: 4
);
`

### 2. Scenario
If 10 requests come in at once:
- 2 execute immediately.
- 4 wait in queue.
- 4 are rejected immediately (BulkheadRejectedException).

##  Verification
- Simulate high load (e.g., using Apache Bench or k6).
- Observe that the system remains responsive even if that specific downstream service is slow.
