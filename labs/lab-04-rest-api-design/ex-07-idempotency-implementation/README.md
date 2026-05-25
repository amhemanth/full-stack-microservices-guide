# Exercise 04.07: Idempotency Implementation

**Difficulty:** 🔴 Expert

## 🎯 Goal
Implement idempotency to safely handle network retries for non-idempotent operations (like POST).

## 📋 Scenario
A client sends a `POST /orders` request. The server processes it (charges the credit card) but the network fails before the response reaches the client. The client retries. You don't want to charge the card twice.

## 📝 Requirements
1.  Client sends a unique `Idempotency-Key` header.
2.  Server checks if this key has been seen in the last 24 hours.
3.  If seen, return the *cached response* (don't re-process).
4.  If not seen, process and cache the response.

## 🚀 Instructions
1.  Create a custom Middleware `IdempotencyMiddleware`.
2.  Use `IDistributedCache` (Redis or Memory) to store keys and responses.
3.  Intercept the request pipeline.
    *   Check header.
    *   Check cache.
    *   If hit -> Return cached.
    *   If miss -> Execute `next()`, capture response, cache it, return it.
4.  Apply this only to `POST` and `PATCH` methods.

## ✅ Verification
- Send `POST /orders` with Key "A". Get 201.
- Send `POST /orders` with Key "A" again. Get 201 (same response body), but backend logic (logging/charging) did NOT run twice.
