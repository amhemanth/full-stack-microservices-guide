# Interesting Questions – Chapter 14: HTTP & API Integration

## Guidance
- Focus on deep reasoning: why, how, failure modes
- Prefer concrete examples and small calculations
- Use Mermaid diagrams to visualize concepts when useful
- Keep answers concise; link to chapters/labs for depth

## Questions

### 1) Why are interceptors critical for cross-cutting concerns?

Answer:
- **Cross-cutting concerns:** Authentication (add token to all requests), logging (log all requests), error handling
- **Problem without interceptors:** Add token code in 50 places; change format → update all 50
- **Interceptor solution:** One place handles authentication for all requests; change once, affects all
- **Pattern:** Interceptor runs on outgoing request (add token) and incoming response (handle 401)
- **Example:** Every API request needs `Authorization: Bearer token`; interceptor adds automatically

### 2) How do you handle authentication token refresh without circular requests?

Answer:
- **Problem:** Token expires; 401 response; need new token from `/refresh`; but refresh also needs valid token (circular)
- **Solution pattern:** (1) Detect 401, (2) Call refresh endpoint, (3) Retry original request with new token
- **Circular prevention:** Refresh request bypasses interceptor (flag: `skipTokenRefresh: true`)
- **Race condition:** Multiple requests fail simultaneously; queue them; refresh once; retry all
- **Implementation:** Use switchMap or concatMap to manage queue

### 3) What makes retry logic with exponential backoff effective?

Answer:
- **Network failures transient:** Request fails; retry immediately might fail again; wait a bit → often succeeds
- **Exponential backoff:** 1st retry after 1s, 2nd after 2s, 3rd after 4s; prevents overwhelming server
- **Limits:** Retry max 3 times; if still failing, give up; don't retry forever
- **Idempotency:** Only safe to retry idempotent requests (GET, HEAD); risky for POST/DELETE (might duplicate action)
- **Example:** 503 Service Unavailable → retry after 1s → 503 → retry after 2s → 200 OK

### 4) How do you prevent race conditions in rapid API calls?

Answer:
- **Rapid search:** User types rapidly; each keystroke triggers API call; calls arrive out of order
- **switchMap:** Cancel previous request, start new; guarantees latest request always wins
- **debounce:** Wait 300ms for user to stop typing; only then make request; fewer requests overall
- **distinctUntilChanged:** Only request if search term changed (skip "aaaa" → "aaa" if same results)
- **Example:** Search term "react" → requests for "r", "re", "rea", "reac", "react"; switchMap ensures "react" result wins

### 5) Why is request/response logging important for debugging production issues?

Answer:
- **Production mystery:** User reports "save failed"; no error logs; can't debug
- **With logging:** Log shows request sent, response received, status code, time taken
- **Interceptor logs:** All requests/responses in one place; can export to log aggregator (ELK stack)
- **Debugging value:** Replay exact request/response; understand timing; identify slow endpoints
- **Privacy:** Log URLs and payloads, but redact sensitive data (passwords, tokens)

### 6) How do you handle errors consistently across all API calls?

Answer:
- **Inconsistent:** Some components handle errors, some don't; user sees errors inconsistently
- **Strategy:** Centralize error handling in interceptor; components don't need error handling
- **Interceptor logic:** Catch errors; log; show user-friendly toast (backend error → "Save failed; try again"); rethrow or return default
- **Per-component errors:** Some errors component-specific (validation); handle there; global errors in interceptor
- **Example:** 401 Unauthorized → global: redirect to login; 400 Bad Request → component: show validation errors

### 7) What patterns prevent memory leaks from HTTP subscriptions?

Answer:
- **Leak scenario:** Component fetches data; unsubscribe from HTTP; but HTTP keeps running in background
- **Prevention 1:** Use async pipe (automatic unsubscribe)
- **Prevention 2:** takeUntil with destroy subject; unsubscribe on component destroy
- **Prevention 3:** HTTP observables auto-complete (don't need explicit unsubscribe); but use one of above for safety
- **Best practice:** Treat HTTP subscriptions like any RxJS subscription; ensure cleanup

### 8) How does request deduplication improve performance?

Answer:
- **Redundant requests:** Two components request same data simultaneously; two API calls instead of one
- **Deduplication:** Detect duplicate request (same URL); reuse first request; both subscribers get same response
- **Implementation:** Interceptor maintains map of pending requests; if same request pending, return pending observable
- **Performance:** 10 components loading users list → 10 requests → 1 request with deduplication (10x faster)
- **Example:** Page loads; dashboard loads users list; sidebar loads users list → 1 API call, not 2

## References
- Chapter: `chapters/part-02-frontend/ch15-http-api-integration.md`
- Lab: `labs/lab-07-angular-nginx/`
- Standards: Angular HttpClient Documentation (angular.io)
