# Interviews – Chapter 49: Metrics & Monitoring

## Questions & Answers

### Q1. Explain the difference between the RED method and the USE method.
**Answer:**
*   **RED (for Services):** **R**ate (Traffic), **E**rrors, **D**uration (Latency). Focuses on user experience.
*   **USE (for Resources):** **U**tilization (Time busy), **S**aturation (Queue length), **E**rrors. Focuses on hardware/infrastructure health (CPU, Disk).

### Q2. What is P95 or P99 latency, and why is it more important than Average?
**Answer:**
*   **Average:** Hides outliers. If 99 requests take 1ms and 1 takes 10s, the average is ~100ms, which looks fine.
*   **P99 (99th Percentile):** The value below which 99% of requests fall. It represents the experience of the slowest 1% of users. Optimizing P99 improves the "worst-case" scenario.

### Q3. How do you monitor a background worker service?
**Answer:**
Since it has no HTTP traffic, you monitor:
*   **Queue Depth:** How many messages are waiting?
*   **Processing Time:** How long to process one message?
*   **Job Failure Rate:** How many exceptions?
*   **Heartbeat:** Is the process still running?

### Q4. What is Alert Fatigue?
**Answer:**
When engineers get too many non-actionable alerts, they stop paying attention.
*   *Fix:* Alerts should be actionable, urgent, and rare. Delete "Warning" alerts that don't require immediate intervention.
