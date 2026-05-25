# Lab 12: Idempotent REST APIs

Practice the resilience patterns highlighted in Chapter 5 by building POST/PUT/PATCH endpoints with idempotency keys, Problem Details responses, and cursor pagination.

## Goals
- Implement idempotency middleware backed by Redis.
- Emit RFC 7807 Problem Details responses with trace IDs.
- Compare offset vs cursor pagination in a real dataset.
- Return `202 Accepted` with status endpoints for long-running workflows.

## Structure
- `starter/` – Minimal ASP.NET Core + Angular clients awaiting enhancements.
- `solution/` – Completed implementation with tests, load scripts, and documentation.

## Exercises
- 01 – Wire basic create-order endpoint and add idempotency key storage.
- 02 – Add Problem Details error handling with actionable `type` URIs.
- 03 – Implement cursor-based listings and document query parameters.
- 04 – Build an async order status flow (202 + status URI) to simulate payment processing.
- 05 – Add Postman/Newman scripts that verify retries stay idempotent under load.

## Validation Checklist
- [ ] Duplicate POST with same key returns cached response + Location header.
- [ ] Problem Details errors link to markdown runbooks.
- [ ] Cursor pagination never skips/duplicates rows during concurrent inserts.
- [ ] Async workflow returns 202 + status polling endpoint.
- [ ] README updated with lessons learned.
