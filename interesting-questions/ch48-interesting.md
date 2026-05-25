# Interesting Questions – Chapter 48: Structured Logging

## Guidance
Logs are the voice of your application. Structured logging (JSON) allows machines to read and query logs effectively, turning text into data.

## Questions & Answers

### Q1. Why is Structured Logging better than plain text logging?
*   **Plain Text:** "User 123 failed to login." (Hard to search for all failures for User 123 without regex).
*   **Structured:** { "Event": "LoginFailed", "UserId": 123, "Timestamp": "..." }. (Easy to query: select * where UserId == 123).
It enables powerful analytics and dashboarding.

### Q2. What is a Correlation ID?
A unique identifier attached to a request that flows through all services in a distributed system. It allows you to stitch together logs from the Frontend, API, and Database to see the full lifecycle of a single user action.

### Q3. What is the difference between Information and Debug log levels?
*   **Information:** General flow of the application (Startup, Request received, Job completed). Enabled in Production.
*   **Debug:** Detailed internal state (Variable values, loop iterations). Usually disabled in Production to save storage/performance, enabled only for troubleshooting.

### Q4. What is Serilog?
A popular .NET library for structured logging. It supports "Sinks" (outputs) like Console, File, Seq, Elasticsearch, and SQL. It separates the *message template* from the *data*.
