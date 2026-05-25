# Interviews – Chapter 48: Structured Logging

## Questions & Answers

### Q1. How do you handle sensitive data in logs (PII)?
**Answer:**
*   **Never log it:** The best defense.
*   **Masking/Redaction:** Use middleware or logging library features (like Serilog's Destructurama) to mask credit card numbers or passwords before they are written.
*   **Access Control:** Restrict access to log aggregation tools (Splunk, Seq) to authorized personnel only.

### Q2. Explain the concept of "Log Enrichment".
**Answer:**
Adding extra context to every log entry automatically.
*   *Examples:* Machine Name, Thread ID, Environment (Dev/Prod), Version Number.
*   *Benefit:* You don't have to manually write Log.Info("Machine: X, Msg: Hello") every time. The framework adds "Machine: X" to everything.

### Q3. What is the "ELK Stack"?
**Answer:**
A common logging stack:
*   **E**lasticsearch: Search engine and database for logs.
*   **L**ogstash: Ingestion pipeline (collects and parses logs).
*   **K**ibana: Visualization dashboard (graphs, charts).

### Q4. Why shouldn't you use Console.WriteLine in production?
**Answer:**
*   It is blocking (synchronous) and slow.
*   It writes unstructured text.
*   It doesn't have log levels (Info/Error).
*   It's hard to route to external storage.
*   *Better:* Use ILogger which handles async writing, buffering, and structured output.
