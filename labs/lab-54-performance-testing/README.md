# Lab 54: Performance Testing with k6

## Objective
Learn how to load test your application using k6 to identify bottlenecks and ensure reliability under stress.

## Prerequisites
- [k6](https://k6.io/docs/get-started/installation/) installed.
- A running instance of your API (localhost:5000).

## Exercises

### 1. Basic Load Test
Run the provided script.js to simulate 10 virtual users.

`ash
k6 run script.js
`

### 2. Stress Test
Modify the script to increase VUs to 50 and duration to 1m. Observe how the API response times change.

### 3. Analyze Results
Look for:
- http_req_duration: 95th percentile (p95).
- http_req_failed: Non-200 responses.
