# Chapter 14: HTTP & API Integration

[← Chapter 13: State Management](ch13-state-management.md) · [Chapter 15: Frontend Testing →](ch15-frontend-testing.md)

**Time Estimate:** 5-6 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 11 (Angular Foundations), Chapter 13 (State Management)

---

## 🎯 Learning Objectives

1. ✅ **Design** HTTP client strategies with error handling and retry logic
2. ✅ **Implement** HTTP interceptors for authentication, logging, and error handling
3. ✅ **Explain** how to handle CORS, timeouts, and rate limiting
4. ✅ **Troubleshoot** network issues and debug HTTP requests
5. ✅ **Optimize** API performance using caching and request deduplication
6. ✅ **Apply** progress tracking and cancellation for long-running requests

> 💡 **Quick Tip:** Interceptors are middleware for HTTP requests. Use them for auth headers, error handling, and logging. Every HTTP call automatically goes through all registered interceptors.

---

## 🤔 Fun Conceptual Questions

### Q1: Why Does Your App Break When the Network Fails?

**The Scenario:**  
User is on shaky WiFi. They click "Add to Cart." The HTTP request times out.

```typescript
// ❌ BAD: No error handling
@Component({
  template: `<button (click)="addToCart()">Add to Cart</button>`
})
export class ProductComponent {
  constructor(private http: HttpClient) {}
  
  addToCart() {
    this.http.post('/api/cart', { productId: 123 }).subscribe(
      response => console.log("Added"),
      error => console.log("Error:", error)  // Error logged but nothing shown to user
    );
  }
}

// User sees nothing. Are they added to cart? Did the request fail? No feedback!
```

**Answer:**  
You need to show loading states, handle errors, and allow retries:

```typescript
// ✅ GOOD: Proper error handling with retry
export class ProductComponent {
  addingToCart = false;
  errorMessage = '';
  
  constructor(private http: HttpClient) {}
  
  addToCart() {
    this.addingToCart = true;
    this.errorMessage = '';
    
    this.http.post('/api/cart', { productId: 123 }).pipe(
      retry({ count: 3, delay: 1000 }),  // Retry 3 times with 1s delay
      timeout(5000),  // Give up after 5 seconds
      catchError(error => {
        this.errorMessage = 'Failed to add to cart. Please try again.';
        return throwError(error);
      })
    ).subscribe(
      response => {
        this.addingToCart = false;
        console.log("Added successfully");
      },
      error => {
        this.addingToCart = false;
        // Error message already set above
      }
    );
  }
}

// Template shows loading and error states
<button [disabled]="addingToCart" (click)="addToCart()">
  {{ addingToCart ? 'Adding...' : 'Add to Cart' }}
</button>
<span *ngIf="errorMessage" class="error">{{ errorMessage }}</span>
```

**Why This Matters:**  
Network is unreliable. Users need feedback on what's happening (loading, success, error). Without it, they click multiple times or think the app is broken.

---

### Q2: What's an HTTP Interceptor and When Would You Use It?

**The Scenario:**  
You have 50 HTTP calls throughout your app. Each one needs:
1. Authorization header (JWT token)
2. Logging for debugging
3. Error handling
4. Loading spinner

You could add this to every component, or use an interceptor:

```typescript
// HTTP Interceptor: Middleware that runs on every HTTP request/response
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) {}
  
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // 1. Add auth header to every request
    const token = this.auth.getToken();
    if (token) {
      request = request.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      });
    }
    
    // 2. Pass request to next interceptor/backend
    return next.handle(request);
  }
}

// Register in AppModule
@NgModule({
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ]
})
export class AppModule {}

// Now EVERY HTTP request automatically has auth header!
// Components don't need to know about it.
```

**Why This Matters:**  
Interceptors eliminate duplicate code. Every request goes through them automatically. This is the DRY principle applied to HTTP. You can have multiple interceptors (auth, logging, error handling, retry).

---

## 15.1 HttpClient: Making API Calls

```typescript
// Inject HttpClient
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-products',
  template: `
    <p *ngIf="loading">Loading products...</p>
    <div *ngIf="error" class="error">{{ error }}</div>
    <div *ngFor="let product of products">
      {{ product.name }} - ${{ product.price }}
    </div>
  `
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  loading = false;
  error = '';
  
  constructor(private http: HttpClient) {}
  
  ngOnInit() {
    this.loading = true;
    this.error = '';
    
    // GET request
    this.http.get<Product[]>('/api/products').subscribe({
      next: products => {
        this.products = products;
        this.loading = false;
      },
      error: err => {
        this.error = 'Failed to load products';
        this.loading = false;
      }
    });
  }
}

// Full CRUD operations
export class ProductService {
  private apiUrl = '/api/products';
  
  constructor(private http: HttpClient) {}
  
  // GET: Fetch all products
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }
  
  // GET: Fetch single product
  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }
  
  // POST: Create new product
  createProduct(data: ProductInput): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, data);
  }
  
  // PUT: Update entire product
  updateProduct(id: string, data: ProductInput): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, data);
  }
  
  // PATCH: Partial update
  partialUpdate(id: string, data: Partial<ProductInput>): Observable<Product> {
    return this.http.patch<Product>(`${this.apiUrl}/${id}`, data);
  }
  
  // DELETE: Remove product
  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
```

---

## 15.2 Error Handling and Retry Logic

```typescript
// Retry with exponential backoff
this.http.get('/api/data').pipe(
  retry({
    count: 3,  // Retry up to 3 times
    delay: error => {
      // Exponential backoff: 1s, 2s, 4s
      const delayMs = 1000 * Math.pow(2, error.retryCount);
      console.log(`Retrying after ${delayMs}ms`);
      return timer(delayMs);
    }
  }),
  timeout(5000),  // Cancel if no response in 5 seconds
  catchError(error => {
    console.error('Final error:', error);
    return throwError(() => new Error('Failed after retries'));
  })
).subscribe(
  data => console.log(data),
  error => console.error(error)
);

// Custom error handling with typed errors
export class ApiErrorResponse {
  constructor(
    public message: string,
    public code: string,
    public statusCode: number,
    public details?: any
  ) {}
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}
  
  get<T>(url: string): Observable<T> {
    return this.http.get<T>(url).pipe(
      catchError(error => {
        // Transform HTTP error to custom error
        const apiError = new ApiErrorResponse(
          error.error?.message || 'Unknown error',
          error.error?.code || 'UNKNOWN',
          error.status,
          error.error?.details
        );
        return throwError(() => apiError);
      })
    );
  }
}

// Component handling typed errors
@Component({
  template: `<p *ngIf="errorMessage">{{ errorMessage }}</p>`
})
export class UserComponent {
  errorMessage = '';
  
  loadUser(id: string) {
    this.apiService.get<User>(`/api/users/${id}`).subscribe({
      next: user => console.log(user),
      error: (error: ApiErrorResponse) => {
        this.errorMessage = error.message;
      }
    });
  }
}
```

---

## 15.3 HTTP Interceptors

```typescript
// 1. Authentication Interceptor (Add JWT token)
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) {}
  
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const token = this.auth.getToken();
    
    if (token) {
      // Clone request and add auth header
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
    
    return next.handle(request);
  }
}

// 2. Logging Interceptor (Log all requests/responses)
@Injectable()
export class LoggingInterceptor implements HttpInterceptor {
  constructor(private logger: LoggerService) {}
  
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const startTime = performance.now();
    
    return next.handle(request).pipe(
      tap(event => {
        if (event instanceof HttpResponse) {
          const elapsed = performance.now() - startTime;
          this.logger.log(
            `${request.method} ${request.url} - ${event.status} (${elapsed.toFixed(0)}ms)`
          );
        }
      }),
      catchError(error => {
        this.logger.error(`${request.method} ${request.url} - ${error.status}`);
        return throwError(() => error);
      })
    );
  }
}

// 3. Error Handling Interceptor (Global error handling)
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private errorHandler: ErrorHandlerService,
    private auth: AuthService
  ) {}
  
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError(error => {
        if (error.status === 401) {
          // Unauthorized: Clear auth and redirect to login
          this.auth.logout();
        }
        
        if (error.status === 403) {
          // Forbidden: User doesn't have permission
          this.errorHandler.showError('You don\'t have access to this resource');
        }
        
        if (error.status === 500) {
          // Server error: Show generic message
          this.errorHandler.showError('Server error. Please try again later.');
        }
        
        return throwError(() => error);
      })
    );
  }
}

// Register all interceptors in module
@NgModule({
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: LoggingInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true }
  ]
})
export class AppModule {}

// Order matters! Auth runs first, then logging, then error handling
```

---

## 15.4 Request Deduplication and Caching

```typescript
// Cache HTTP responses to avoid duplicate requests
@Injectable({ providedIn: 'root' })
export class CachedApiService {
  private cache = new Map<string, Observable<any>>();
  
  constructor(private http: HttpClient) {}
  
  get<T>(url: string): Observable<T> {
    // Return cached observable if exists
    if (this.cache.has(url)) {
      return this.cache.get(url)!;
    }
    
    // Make request and cache it with shareReplay
    const result$ = this.http.get<T>(url).pipe(
      shareReplay(1)  // Share result with multiple subscribers
    );
    
    this.cache.set(url, result$);
    return result$;
  }
  
  clearCache() {
    this.cache.clear();
  }
  
  invalidate(url: string) {
    this.cache.delete(url);
  }
}

// Usage: Multiple components subscribe, only 1 HTTP request
// Component 1
userService.getUser(1).subscribe(user => console.log("User 1:", user));

// Component 2 (instantly gets cached value, no new HTTP request)
userService.getUser(1).subscribe(user => console.log("User 2:", user));

// Request deduplication with switchMap
// If user clicks "Load" 3 times rapidly, only 1 request is made
@Component({
  template: `<button (click)="load()">Load</button>`
})
export class DeduplicationComponent {
  loadTrigger$ = new Subject<void>();
  data$ = this.loadTrigger$.pipe(
    switchMap(() => this.api.getData()),  // Cancels previous request
    shareReplay(1)
  );
  
  load() {
    this.loadTrigger$.next();  // Trigger new load
  }
}
```

---

## 15.5 Progress Tracking for Large Uploads/Downloads

```typescript
// File upload with progress tracking
@Component({
  template: `
    <input type="file" (change)="onFileSelected($event)" />
    <div *ngIf="uploadProgress">
      <p>Uploading... {{ uploadProgress }}%</p>
      <div class="progress-bar">
        <div [style.width.%]="uploadProgress"></div>
      </div>
    </div>
  `
})
export class FileUploadComponent {
  uploadProgress = 0;
  
  constructor(private http: HttpClient) {}
  
  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    this.http.post('/api/upload', formData, {
      reportProgress: true,
      observe: 'events'  // Get progress events
    }).subscribe(event => {
      if (event.type === HttpEventType.UploadProgress) {
        this.uploadProgress = Math.round(
          100 * (event.loaded / event.total!)
        );
      }
      if (event.type === HttpEventType.Response) {
        console.log('Upload complete:', event.body);
        this.uploadProgress = 0;
      }
    });
  }
}

// File download with progress
downloadFile() {
  this.http.get('/api/files/large.zip', {
    responseType: 'blob',
    reportProgress: true,
    observe: 'events'
  }).subscribe(event => {
    if (event.type === HttpEventType.DownloadProgress) {
      const progress = Math.round(
        100 * (event.loaded / event.total!)
      );
      console.log(`Downloaded: ${progress}%`);
    }
    if (event.type === HttpEventType.Response) {
      // Save blob to file
      const blob = new Blob([event.body!], { type: 'application/zip' });
      saveAs(blob, 'download.zip');
    }
  });
}
```

---

## 📝 Interview Prep

### Common Questions

| Question | Key Concept |
|----------|-------------|
| "What are HTTP interceptors and when would you use them?" | Middleware for requests/responses, auth, logging, error handling |
| "How do you handle API errors gracefully?" | catchError operator, user feedback, retry logic |
| "How do you prevent duplicate API requests?" | shareReplay(1), switchMap, request deduplication |
| "How do you cancel HTTP requests?" | takeUntil, abort controller, switchMap |

### Detailed Answers

#### Q1: How do you implement request timeout and retry?

**Answer:**
Use RxJS operators: `timeout()` for max wait, `retry()` for automatic retries.

```typescript
this.http.get('/api/data').pipe(
  timeout(5000),  // Give up after 5 seconds
  retry({ count: 3, delay: 1000 }),  // Retry 3 times, 1 second apart
  catchError(error => {
    // Show error to user
    return throwError(() => new Error('Failed after retries'));
  })
).subscribe(
  data => console.log(data),
  error => alert('Request failed')
);
```

---

## 🧪 Hands-On Practice

### Lab 14: HTTP & Observables
**Location:** `labs/lab-14/`  
**Time:** 4-5 hours | **Difficulty:** 🟡 Intermediate

This lab suite focuses on communicating with backend APIs using Angular's `HttpClient` and leveraging RxJS for advanced data handling scenarios.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [HttpClient Basics](../../labs/lab-14/ex-01-http-client-basics/README.md) | Perform standard CRUD operations (GET, POST, PUT, DELETE) against a REST API. |
| **Ex 02** | [Error Handling](../../labs/lab-14/ex-02-error-handling/README.md) | Implement robust error handling strategies using `catchError` and user-friendly notifications. |
| **Ex 03** | [Interceptors](../../labs/lab-14/ex-03-interceptors/README.md) | Create HTTP interceptors to attach authentication tokens and log requests globally. |
| **Ex 04** | [Caching Strategies](../../labs/lab-14/ex-04-caching-strategies/README.md) | Improve performance by caching API responses using `shareReplay` and custom services. |
| **Ex 05** | [Debounce & SwitchMap](../../labs/lab-14/ex-05-debounce-switchmap/README.md) | Build a type-ahead search feature that handles race conditions and reduces server load. |
| **Ex 06** | [Polling & Real-time](../../labs/lab-14/ex-06-polling-realtime/README.md) | Implement polling mechanisms to keep data fresh without WebSockets. |
| **Ex 07** | [File Upload/Download](../../labs/lab-14/ex-07-file-upload-download/README.md) | Handle binary data transfers with progress reporting for better user experience. |
| **Ex 08** | [Optimistic Updates](../../labs/lab-14/ex-08-optimistic-updates/README.md) | Update the UI immediately before the server responds to make the app feel faster. |

**Prerequisites:**
- Lab 13 (State Management) completed
- Access to a mock API (provided in the lab)

**Learning Outcomes:**
- Ability to integrate Angular apps with RESTful services
- Proficiency in handling network errors and latency
- Understanding of advanced RxJS operators for data streams

---

## ➡️ Next Steps

In Chapter 15, you'll learn to test these HTTP calls and API integrations. You'll mock HTTP requests and test error handling.

---

## 📚 Key Takeaways

- **HTTP Interceptors** are middleware for all requests (auth, logging, error handling)
- **Retry operators** with exponential backoff improve reliability on flaky networks
- **Timeout** prevents requests from hanging forever
- **shareReplay(1)** deduplicates requests (multiple subscribers get 1 HTTP call)
- **switchMap** cancels previous request when new one arrives
- **Progress tracking** requires `reportProgress: true` and `observe: 'events'`
- **Error handling** should show user feedback and offer retry options


---

## 🧠 Interesting Questions
[Read Chapter 14 Interesting Questions](../../interesting-questions/ch14-interesting.md)

## 🎤 Interview Prep
[Read Chapter 14 Interview Questions](../../interviews/ch14-interviews.md)



## 💻 Coding Drills
[Start Chapter 14 Coding Drills](../../coding-drills/ch14-coding-drills.md)
