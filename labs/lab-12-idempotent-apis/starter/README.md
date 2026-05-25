# Lab 12 Starter

## Projects
- `Api/` – ASP.NET Core minimal API exposing `/orders` endpoints.
- `Client/` – Angular or Postman collection to trigger retries.
- `infrastructure/redis/` – Docker Compose fragment for Redis cache.

## Setup
- `docker compose up -d redis` to start the cache tier.
- `cd Api && dotnet run` to host the baseline API.
- `cd Client && npm install` for the simple retry harness.

## TODO Checklist
-- [ ] Add middleware that persists idempotency keys + response payloads.
-- [ ] Replace generic `ProblemDetails` with custom `type` URIs.
-- [ ] Implement cursor pagination placeholders.
-- [ ] Stub async order status endpoint returning `501 Not Implemented`.

## Tips
- Keep diagnostics on so you can observe request IDs and trace IDs.
- Use `ngrok` or HTTP tunnel if you want to test mobile clients.
