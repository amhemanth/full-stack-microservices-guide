# Interesting Questions – Chapter 50: Distributed Tracing

## Guidance
Tracing visualizes the journey of a request across microservices. It is essential for debugging latency and errors in distributed systems.

## Questions & Answers

### Q1. What is a Span?
The basic unit of work in a trace. It represents a single operation (e.g., "SQL Query", "HTTP Request to Service B"). It has a start time, end time, and metadata (tags).

### Q2. What is Context Propagation?
The mechanism of passing the Trace ID and Span ID from one service to another (usually via HTTP headers like 	raceparent). This ensures the child service knows it belongs to the parent's trace.

### Q3. What is Sampling?
In high-traffic systems, tracing every request is too expensive (storage/CPU). Sampling records only a percentage of traces (e.g., 1%).
*   **Head-based:** Decision made at the start of the request.
*   **Tail-based:** Decision made at the end (e.g., "Keep only traces with errors or high latency").

### Q4. What is Jaeger?
An open-source distributed tracing system (originally by Uber). It provides a UI to visualize traces as Gantt charts, showing where time was spent.
