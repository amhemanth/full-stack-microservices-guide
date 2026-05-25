# Lab 02 - Starter Tasks

## Backend Tasks (StatusCodeAPI)

### Setup
- [ ] Create new .NET Web API project: `dotnet new webapi -n StatusCodeAPI`
- [ ] Remove default WeatherForecast controller and files
- [ ] Configure CORS in `Program.cs` to allow `http://localhost:4200`

### Endpoints to Implement

All endpoints should be in `Program.cs` using Minimal API style.

#### Success Responses (2xx)
- [ ] `GET /api/status/ok` 
  - Return: `200 OK` 
  - Body: `{ "message": "Success!", "timestamp": "<current_datetime>" }`

- [ ] `POST /api/status/created`
  - Return: `201 Created`
  - Header: `Location: /api/status/created/123`
  - Body: `{ "id": 123, "message": "Resource created!" }`

- [ ] `DELETE /api/status/no-content`
  - Return: `204 No Content`
  - Body: Empty

#### Client Errors (4xx)
- [ ] `GET /api/status/bad-request`
  - Return: `400 Bad Request`
  - Body: `{ "error": "Bad Request", "message": "Invalid parameters provided" }`

- [ ] `GET /api/status/unauthorized`
  - Return: `401 Unauthorized`
  - Header: `WWW-Authenticate: Bearer`
  - Body: `{ "error": "Unauthorized", "message": "Authentication required" }`

- [ ] `GET /api/status/forbidden`
  - Return: `403 Forbidden`
  - Body: `{ "error": "Forbidden", "message": "You don't have permission" }`

- [ ] `GET /api/status/not-found`
  - Return: `404 Not Found`
  - Body: `{ "error": "Not Found", "message": "Resource does not exist" }`

- [ ] `GET /api/status/rate-limit`
  - Return: `429 Too Many Requests`
  - Headers: `Retry-After: 60`, `X-RateLimit-Limit: 100`, `X-RateLimit-Remaining: 0`
  - Body: `{ "error": "Too Many Requests", "message": "Rate limit exceeded" }`

#### Server Errors (5xx)
- [ ] `GET /api/status/server-error`
  - Return: `500 Internal Server Error`
  - Body: `{ "error": "Internal Server Error", "message": "Something went wrong", "requestId": "<guid>" }`

- [ ] `GET /api/status/bad-gateway`
  - Return: `502 Bad Gateway`
  - Body: `{ "error": "Bad Gateway", "message": "Upstream server error" }`

- [ ] `GET /api/status/unavailable`
  - Return: `503 Service Unavailable`
  - Header: `Retry-After: 3600`
  - Body: `{ "error": "Service Unavailable", "message": "Server is down for maintenance" }`

#### Special Endpoints
- [ ] `GET /api/status/slow`
  - Delay: 5 seconds using `await Task.Delay(5000)`
  - Return: `200 OK`
  - Body: `{ "message": "Finally! That took 5 seconds.", "duration": 5000 }`

### Testing
- [ ] Enable Swagger: `builder.Services.AddEndpointsApiExplorer()` and `builder.Services.AddSwaggerGen()`
- [ ] Add `app.UseSwagger()` and `app.UseSwaggerUI()`
- [ ] Test all endpoints in Swagger UI at `https://localhost:5000/swagger`

### CORS Configuration Template
```csharp
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Add this before app.Run()
app.UseCors();
```

### Expected Results
When done, you should be able to:
1. Run `dotnet run`
2. Visit `https://localhost:5000/swagger`
3. Test each endpoint and see the correct status code
4. See all endpoints listed in Swagger UI

---

## Frontend Tasks (HttpInspector)

### Setup
- [ ] Create new Angular project: `ng new HttpInspector --standalone --routing=false --style=css`
- [ ] Import `HttpClientModule` in `AppComponent`
- [ ] Import `CommonModule` and `FormsModule`

### Models to Create

Create `src/app/models/http-request.model.ts`:

```typescript
export interface HttpRequestLog {
  id: string;                              // UUID
  timestamp: Date;                         // When request was made
  method: string;                          // GET, POST, etc.
  url: string;                             // Full URL
  status: number;                          // 200, 404, etc.
  statusText: string;                      // "OK", "Not Found", etc.
  duration: number;                        // Time in milliseconds
  requestHeaders: Record<string, string>;  // Request headers
  responseHeaders: Record<string, string>; // Response headers
  requestBody?: string;                    // JSON string (optional)
  responseBody?: string;                   // JSON string (optional)
}
```

### Service to Create

Create `src/app/services/http-inspector.service.ts`:

**Requirements:**
- [ ] Inject `HttpClient`
- [ ] Create `BehaviorSubject<HttpRequestLog[]>` to store logs
- [ ] Expose logs as `Observable`
- [ ] Method: `makeRequest(method: string, url: string, body?: any): Observable<any>`
  - Should record start time
  - Should make appropriate HTTP call based on method
  - Should use `observe: 'response'` to capture full response
  - Should log successful requests (with duration calculation)
  - Should log failed requests (with error details)
  - Should extract and store headers
- [ ] Method: `clearLogs(): void` - Clear all logs

**Hints:**
```typescript
// Generate UUID
const requestId = crypto.randomUUID();

// Calculate duration
const startTime = Date.now();
const duration = Date.now() - startTime;

// Observe full response
this.http.get(url, { observe: 'response' })
```

### Component to Create

Update `src/app/app.component.ts`:

**UI Requirements:**
- [ ] Header section with title and description
- [ ] Request form with:
  - Dropdown for HTTP method (GET, POST, PUT, PATCH, DELETE)
  - Text input for URL (default: `https://localhost:5000/api/status/ok`)
  - Textarea for request body (only show for POST, PUT, PATCH)
- [ ] Button: "Send Request" (calls service)
- [ ] Button: "Clear Logs" (clears all logs)
- [ ] Quick test buttons for each status code (200, 201, 400, 401, 404, 500, slow)
- [ ] Logs panel showing all requests with:
  - Color coding (green=2xx, yellow=4xx, red=5xx)
  - Method badge (colored by type)
  - Status code badge (colored by range)
  - Duration in milliseconds
  - Timestamp
  - Expandable sections for headers and body

**Component Properties:**
```typescript
method = 'GET';
url = 'https://localhost:5000/api/status/ok';
requestBody = '';
logs$ = this.inspectorService.requestLogs;
```

**Methods to Implement:**
- [ ] `sendRequest()` - Validates and sends request via service
- [ ] `testEndpoint(endpoint: string, method: string)` - Quick test helper
- [ ] `clearLogs()` - Calls service to clear logs
- [ ] `formatHeaders(headers: Record<string, string>): string` - Format for display
- [ ] `getStatusClass(status: number): string` - Return CSS class based on status

### Styling

Add basic CSS for:
- [ ] Container layout (max-width: 1400px, centered)
- [ ] Header with gradient background
- [ ] Request form panel (light background)
- [ ] Log cards (white background, border-left color coding)
- [ ] Method badges (different colors for GET, POST, PUT, DELETE)
- [ ] Status badges (green for 2xx, yellow for 4xx, red for 5xx)
- [ ] Button styles (primary, secondary, test buttons)

### Testing Steps
1. [ ] Run backend: `cd StatusCodeAPI && dotnet run`
2. [ ] Run frontend: `cd HttpInspector && ng serve`
3. [ ] Open `http://localhost:4200`
4. [ ] Click "200 OK" button - should see green log entry
5. [ ] Click "404 Not Found" - should see yellow log entry
6. [ ] Click "500 Server Error" - should see red log entry
7. [ ] Click "Slow (5s)" - should take 5 seconds, show duration ~5000ms
8. [ ] Manually enter custom URL and method - should work
9. [ ] Clear logs - all entries should disappear
10. [ ] Check browser console - no errors

### Expected Results
When done:
- All quick test buttons create log entries
- Log entries show correct status codes and colors
- Duration is calculated and displayed
- Headers are visible and formatted
- Request/response bodies are displayed (when present)
- CORS works without errors
- UI is responsive and intuitive

---

## Tips

1. **Start with backend** - It's simpler and you can test with Swagger
2. **Test CORS early** - Make sure backend allows frontend origin
3. **Use browser DevTools** - Network tab shows actual HTTP requests
4. **Format JSON** - Use `JSON.stringify(obj, null, 2)` for readable output
5. **Handle errors gracefully** - Both success and error paths should be logged
6. **Check status ranges** - 2xx = success, 4xx = client error, 5xx = server error

---

## Stuck?

If you get stuck:
1. Check the `solution/` folder for reference
2. Review Chapter 2 concepts
3. Use browser DevTools to debug
4. Check backend logs for errors
5. Verify CORS configuration

Good luck! 🚀
