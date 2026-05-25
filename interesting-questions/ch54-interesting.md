# Interesting Questions – Chapter 54: Performance Testing

## Guidance
Performance testing ensures your application can handle expected load and doesn't crash under pressure.

## Questions & Answers

### Q1. What is the difference between Load Testing and Stress Testing?
*   **Load Testing:** Verifying the system performs well under *expected* load (e.g., 1000 concurrent users).
*   **Stress Testing:** Pushing the system *beyond* its limits to find the breaking point and see how it recovers (e.g., 10,000 users).

### Q2. What is k6?
A modern, developer-centric load testing tool written in Go. You write test scripts in JavaScript. It is CLI-based and integrates easily into CI/CD pipelines.

### Q3. What is the "Little's Law"?
A theorem in queuing theory: L = λW.
*   **L:** Average number of items in the system (Concurrency).
*   **λ:** Average arrival rate (Throughput).
*   **W:** Average time in the system (Latency).
*   *Implication:* If latency increases and throughput stays the same, concurrency must increase (consuming more memory).

### Q4. What is Soak Testing?
Running a load test for a long duration (e.g., 24 hours) to detect memory leaks or resource exhaustion that only appears over time.
