# Exercise 14.06: Caching Interceptor

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Implement a simple in-memory cache for HTTP requests to reduce server load.

## 📋 Scenario
The "Product Categories" list rarely changes. Cache it for 5 minutes.

## 📝 Requirements
1.  Create `CachingInterceptor`.
2.  Create a `CacheService` using a `Map<string, HttpResponse<any>>`.
3.  In the interceptor:
    - Check if the request is cacheable (e.g., GET).
    - Check if the URL is in the cache.
    - If yes, return `of(cachedResponse)`.
    - If no, send the request, and `tap` the response to save it in the cache.

## 🚀 Instructions
1.  Implement the service and interceptor.
2.  Register the interceptor.
3.  Navigate between pages that request the same data.

## ✅ Verification
- First load: Network request sent.
- Second load: No network request (served from cache).

## 💡 Hints & Code Snippets

### Interceptor Logic
```typescript
intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
  if (req.method !== 'GET') {
    return next.handle(req);
  }

  const cachedResponse = this.cache.get(req.url);
  if (cachedResponse) {
    return of(cachedResponse);
  }

  return next.handle(req).pipe(
    tap(event => {
      if (event instanceof HttpResponse) {
        this.cache.set(req.url, event);
      }
    })
  );
}
```
