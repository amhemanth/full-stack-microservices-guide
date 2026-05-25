# Interviews – Chapter 14: HTTP & API Integration

## How to Use This File
- 8 targeted questions for interview preparation
- Concise answers with practical examples
- Real-world scenarios and best practices

## Questions & Answers

### Q1. Why are interceptors critical for implementing cross-cutting concerns like authentication?

- **Answer:** Interceptors run on every HTTP request/response. Instead of adding authentication token in 50 components, add once in interceptor. Same for logging (log all requests), error handling (handle 401 globally), CORS headers. Interceptor pattern centralizes cross-cutting logic: change once, affects all requests. Alternative (manual in each component) is error-prone duplication.

- **Example:**
```typescript
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest, next: HttpHandler): Observable<HttpEvent> {
    const token = this.authService.getToken();
    const cloned = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next.handle(cloned);
  }
}

// Register once
providers: [{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }]
// Now every request includes token automatically
```

- **References:** `chapters/part-02-frontend/ch15-http-api-integration.md`

### Q2. How would you handle token refresh without creating circular requests?

- **Answer:** On 401: (1) Detect error in interceptor, (2) Call refresh endpoint to get new token, (3) Retry original request with new token. Circular prevention: Flag refresh request to skip interceptor (`skipTokenRefresh: true`). Race condition: Multiple requests fail simultaneously → queue them → refresh once → retry all. Use `concatMap` to serialize refresh and retries.

- **Example:**
```typescript
intercept(req: HttpRequest, next: HttpHandler): Observable<HttpEvent> {
  return next.handle(req).pipe(
    catchError(error => {
      if (error.status === 401) {
        return this.refreshAndRetry(req, next);
      }
      return throwError(error);
    })
  );
}

refreshAndRetry(req: HttpRequest, next: HttpHandler): Observable<HttpEvent> {
  return this.authService.refreshToken().pipe(
    concatMap(() => {
      // Retry original request with new token
      return next.handle(req);
    }),
    catchError(() => this.router.navigate(['/login']))
  );
}
```

- **References:** `chapters/part-02-frontend/ch15-http-api-integration.md`

### Q3. Explain retry logic with exponential backoff and idempotency requirements.

- **Answer:** Transient failures (network, server temporarily down) often recover if retried. Retry immediately fails again; wait before retry → often succeeds. Exponential backoff: 1st retry after 1s, 2nd after 2s, 3rd after 4s (prevents overwhelming server). Idempotency: Only safe on idempotent requests (GET, HEAD—same result repeating); risky on mutations (POST, DELETE—might duplicate action). Check idempotency header before retrying POST.

- **Example:**
```typescript
return this.http.get(url).pipe(
  retry({ count: 3, delay: 1000 }), // Retry max 3 times, wait 1s
  retryWhen(errors =>
    errors.pipe(
      concatMap((error, index) => {
        if (index >= 3 || !isTransient(error)) return throwError(error);
        const delayMs = Math.pow(2, index) * 1000; // Exponential: 1s, 2s, 4s
        return timer(delayMs);
      })
    )
  )
);

// For POST: only retry if idempotent
if (req.method === 'POST' && !req.headers.has('Idempotency-Key')) {
  return next.handle(req); // Don't retry
}
```

- **References:** `chapters/part-02-frontend/ch15-http-api-integration.md`

### Q4. How do you prevent race conditions in rapid API calls (e.g., search)?

- **Answer:** User types rapidly → each keystroke triggers request → requests arrive out-of-order → might show results for "react" when user typed "angular". `debounceTime`: wait 300ms for user to stop typing; only then request. `distinctUntilChanged`: skip if search term unchanged. `switchMap`: cancel previous request, start new; guarantees latest result wins. Combined: fewer requests + correct order.

- **Example:**
```typescript
searchResults$ = this.searchInput$.pipe(
  debounceTime(300), // Wait 300ms after user stops typing
  distinctUntilChanged(), // Skip if term unchanged
  switchMap(term => this.searchService.search(term)), // Cancel prev, start new
  takeUntil(this.destroy$)
);

// Result: type "react" slowly → 1 request; type fast → 1 request (canceled)
```

- **References:** `chapters/part-02-frontend/ch15-http-api-integration.md`

### Q5. Why is request/response logging important for production debugging?

- **Answer:** User reports "save failed"; without logs, can't debug. With logging: see request URL, body, status code, response time. Centralized in interceptor; export to log aggregation (ELK, Splunk). Debugging value: replay exact request/response, understand timing, identify slow endpoints. Privacy: log URLs but redact sensitive data (passwords, tokens, SSNs).

- **Example:**
```typescript
intercept(req: HttpRequest, next: HttpHandler): Observable<HttpEvent> {
  const startTime = performance.now();
  
  return next.handle(req).pipe(
    tap(event => {
      if (event instanceof HttpResponse) {
        const duration = performance.now() - startTime;
        console.log(`${req.method} ${req.url} ${event.status} ${duration}ms`);
      }
    }),
    catchError(error => {
      console.error(`${req.method} ${req.url} failed:`, error);
      return throwError(error);
    })
  );
}
```

- **References:** `chapters/part-02-frontend/ch15-http-api-integration.md`

### Q6. How do you handle errors consistently across all API calls?

- **Answer:** Inconsistent: some components handle errors, some don't. Consistent: centralize in interceptor or service. Strategy: interceptor catches errors, logs, shows user-friendly toast (backend error → "Save failed; try again"), rethrows. Per-component errors: validation errors (client) handled in component; server errors handled globally. Example: 401 Unauthorized → global redirect to login; 400 Bad Request → component shows field errors.

- **Example:**
```typescript
intercept(req: HttpRequest, next: HttpHandler): Observable<HttpEvent> {
  return next.handle(req).pipe(
    catchError(error => {
      if (error.status === 401) {
        this.authService.logout();
        this.router.navigate(['/login']);
      } else if (error.status >= 500) {
        this.notificationService.error('Server error. Try again later.');
      } else if (error.status >= 400) {
        // Component handles validation errors
      }
      return throwError(error);
    })
  );
}
```

- **References:** `chapters/part-02-frontend/ch15-http-api-integration.md`

### Q7. What patterns prevent memory leaks from HTTP subscriptions?

- **Answer:** HTTP observables are safe (auto-complete after response), but still good practice: (1) Use async pipe (automatic unsubscribe), (2) Use takeUntil with destroy subject, (3) Unsubscribe in OnDestroy. Any observable subscription → ensure cleanup. Forgot unsubscribe → subscription runs forever even after component destroyed → memory leaks.

- **Example:**
```typescript
// ✓ Option 1: Async pipe (simplest)
users$ = this.userService.getUsers();
// In template: {{ users$ | async | json }}

// ✓ Option 2: takeUntil
private destroy$ = new Subject<void>();
ngOnInit() {
  this.userService.getUsers()
    .pipe(takeUntil(this.destroy$))
    .subscribe(users => this.users = users);
}
ngOnDestroy() {
  this.destroy$.next();
  this.destroy$.complete();
}
```

- **References:** `chapters/part-02-frontend/ch15-http-api-integration.md`

### Q8. How does request deduplication improve performance?

- **Answer:** Two components simultaneously request same data → two API calls instead of one. Deduplication: detect duplicate request, reuse first request's observable, both subscribers get same response. Implementation: interceptor maintains map of pending requests (by URL); if pending, return pending observable (not new request). Performance: 10 components loading users → 10 requests becomes 1 request (10x faster).

- **Example:**
```typescript
@Injectable()
export class DeduplicationInterceptor implements HttpInterceptor {
  private pendingRequests = new Map<string, Subject>();
  
  intercept(req: HttpRequest, next: HttpHandler): Observable<HttpEvent> {
    const key = `${req.method}${req.url}`;
    
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)!.asObservable();
    }
    
    const subject = new Subject();
    this.pendingRequests.set(key, subject);
    
    return next.handle(req).pipe(
      tap(event => subject.next(event)),
      finalize(() => this.pendingRequests.delete(key))
    );
  }
}
```

- **References:** `chapters/part-02-frontend/ch15-http-api-integration.md`

## Rapid-Fire Checks

**Definitions:**
- **Interceptor:** Middleware running on HTTP requests/responses
- **Cross-cutting concern:** Feature needed by many components (auth, logging)
- **Idempotency:** Operation safe to repeat; same result each time
- **Exponential backoff:** Increasing delays between retries
- **Race condition:** Multiple requests, result depends on completion order
- **Deduplication:** Eliminating duplicate requests
- **Circuit breaker:** Stop calling failing service; fail fast instead

**Trade-offs:**
- **Interceptors vs. component-level:** Centralized (interceptor) vs. flexible (component); centralized better for cross-cutting
- **Retry vs. fail-fast:** Retry helps transient failures; too many retries slow app

**Pitfalls:**
1. Infinite redirect loops in refresh logic—circular requests
2. Not debouncing search requests—too many API calls, server load
3. Forgetting to unsubscribe—memory leaks
4. Retrying non-idempotent requests—duplicate actions (charge twice)

## Cross-Links
- **Related chapters:** `ch11-angular-foundations.md` (services), `ch14-state-management.md` (effects)
- **Related labs:** `lab-07-angular-nginx/` (real API integration)
