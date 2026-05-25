# Exercise 31.06: Consistency Check

##  Goal
If using Materialized Views, there is a delay (Eventual Consistency). The user might create a product and immediately query it, getting a 404.

##  Instructions

### 1. Client-Side Handling
Return the created ID and the *data* in the Command response, so the client doesn't need to query immediately.

### 2. Server-Side Handling (Polly)
If the client *must* query, use a retry policy on the client side that accepts 404 for a few seconds.

### 3. Versioning
Include a Version field. If the Read Model version < Write Model version, wait.

##  Verification
- Simulate a delay in the Event Handler (Thread.Sleep).
- Observe the lag.
