# Exercise 14.05: Resilient Data Fetching

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Implement retry logic and exponential backoff for unstable network connections.

## 📋 Scenario
Your users are on mobile networks. If a request fails, retry it 3 times before giving up.

## 📝 Requirements
1.  Use the `retry` operator from RxJS.
2.  Implement `retry({ count: 3, delay: 1000 })` for simple retries.
3.  **Challenge**: Implement exponential backoff (1s, 2s, 4s) using `retryWhen` (or the new `retry` config with `delay` callback).

## 🚀 Instructions
1.  Create a service method that simulates failure (throws error randomly).
2.  Apply the retry logic in the pipe.
3.  Subscribe and log the attempts.

## ✅ Verification
- Verify that the request is sent multiple times upon failure.
- Verify that it eventually errors out after max retries.
