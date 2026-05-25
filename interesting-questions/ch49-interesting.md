# Interesting Questions – Chapter 49: Metrics & Monitoring

## Guidance
Metrics tell you *what* is happening (CPU is high). Logs tell you *why* (Infinite loop in code).

## Questions & Answers

### Q1. What is the difference between Push and Pull metrics models?
*   **Push (Azure Monitor):** The application sends data to the monitoring server. Good for short-lived jobs or firewalled networks.
*   **Pull (Prometheus):** The monitoring server "scrapes" an endpoint (/metrics) on the application periodically. Better for detecting if an app is down (scrape fails) and controlling load.

### Q2. What are the "Golden Signals" of monitoring (Google SRE)?
1.  **Latency:** Time taken to serve a request.
2.  **Traffic:** Demand on the system (req/sec).
3.  **Errors:** Rate of requests that fail.
4.  **Saturation:** How "full" the service is (CPU/Memory usage).

### Q3. What is OpenTelemetry?
An open-source observability framework (CNCF) that provides a standard way to generate, collect, and export telemetry data (Metrics, Logs, Traces). It allows you to switch backends (e.g., Jaeger to Azure Monitor) without rewriting code.

### Q4. What is a Histogram metric?
A metric type that categorizes observations into "buckets".
*   *Example:* Request Duration. Buckets: <10ms, <50ms, <100ms, <500ms.
*   It helps calculate percentiles (P95, P99) to understand tail latency.
