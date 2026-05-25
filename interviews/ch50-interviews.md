# Interviews – Chapter 50: Distributed Tracing

## Questions & Answers

### Q1. How does Distributed Tracing help with "It works on my machine"?
**Answer:**
It reveals the interaction between services in the real environment. You might see that Service A calls Service B 50 times in a loop (N+1 problem), which wasn't obvious in local dev. It proves *where* the latency is (Network? DB? External API?).

### Q2. What is the W3C Trace Context standard?
**Answer:**
A standard for HTTP headers (	raceparent, 	racestate) to propagate trace context.
*   *Importance:* It ensures that different tools (e.g., Dynatrace calling AppDynamics) can understand each other's traces, preventing broken traces in multi-vendor environments.

### Q3. How do you trace an asynchronous operation (Service Bus)?
**Answer:**
1.  **Producer:** Reads the current Trace ID and adds it to the Message Metadata (User Properties).
2.  **Consumer:** Reads the Trace ID from the metadata and starts a new Span with that ID as the *Parent*.
This links the "Send" operation to the "Process" operation visually.

### Q4. What is the difference between Logging, Metrics, and Tracing?
**Answer:**
*   **Metrics:** "Is there a problem?" (Aggregates, Trends).
*   **Tracing:** "Where is the problem?" (Service dependencies, Latency breakdown).
*   **Logging:** "What is the problem?" (Error details, Stack traces).
