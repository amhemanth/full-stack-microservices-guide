# Exercise 04.16: Idempotency Keys

**Difficulty:** 🔴 Expert

## 🎯 Goal
Implement Idempotency Keys to prevent duplicate processing of critical operations (e.g., payments).

## 📋 Scenario
A client sends a "Charge Payment" request. The network fails. The client retries. You must not charge them twice.

## 📝 Requirements
1.  Client sends `Idempotency-Key: <uuid>` header.
2.  Server checks if this key was seen in the last 24 hours.
3.  If seen, return the *cached response* (do not re-process).
4.  If not seen, process and save the key + response.

## 🚀 Instructions
1.  Create a middleware or action filter.
2.  Use a distributed cache (Redis) to store keys.
3.  Test by sending the same request twice.

## ✅ Verification
- First request: 200 OK (Processed).
- Second request: 200 OK (Cached) - Ensure logic didn't run again.

## ✅ Verification
- Check X
