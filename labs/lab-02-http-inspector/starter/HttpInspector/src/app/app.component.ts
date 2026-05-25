import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpInspectorService } from './http-inspector.service';
import { HttpRequestLog } from './http-request.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <header>
        <h1>🔍 HTTP Request Inspector</h1>
        <p>Explore HTTP methods and status codes in real-time</p>
      </header>

      <!-- TODO: Build the request form -->
      <!-- Requirements:
           1. Method dropdown (GET, POST, PUT, PATCH, DELETE)
           2. URL input field
           3. Request body textarea (show only for POST/PUT/PATCH)
           4. Send button
           5. Clear logs button
      -->
      
      <!-- TODO: Add quick test buttons for common endpoints:
           - 200 OK
           - 201 Created
           - 400 Bad Request
           - 401 Unauthorized
           - 404 Not Found
           - 500 Server Error
           - Slow (5 second delay)
      -->

      <!-- TODO: Display request logs -->
      <!-- Requirements:
           1. Show count of requests
           2. For each log, display:
              - Method badge (colored by HTTP method)
              - URL
              - Status badge (colored by status code range)
              - Duration with clock icon
              - Timestamp
           3. Make logs expandable to show:
              - Request headers
              - Request body (if any)
              - Response headers
              - Response body
           4. Color-code log cards by status range (2xx, 3xx, 4xx, 5xx)
           5. Show empty state when no logs exist
      -->
    </div>
  `,
  styles: [`
    /* TODO: Add styles for:
       - Container with gradient background
       - Header with centered text
       - Form panel with white background and shadow
       - Input fields and buttons
       - Log cards with color-coded left border
       - Method and status badges
       - Expandable details sections
    */
  `]
})
export class AppComponent implements OnInit {
  // TODO: Define component properties
  method = 'GET';
  url = 'http://localhost:5000/api/status/ok';
  requestBody = '';
  baseUrl = 'http://localhost:5000/api/status';
  logs$!: Observable<HttpRequestLog[]>;

  constructor(private httpInspectorService: HttpInspectorService) {}

  ngOnInit(): void {
    // TODO: Subscribe to requestLogs from service
    // Hint: this.logs$ = this.httpInspectorService.requestLogs;
  }

  sendRequest(): void {
    // TODO: Implement request sending logic
    // 1. Parse request body if method is POST/PUT/PATCH
    // 2. Validate JSON (show alert if invalid)
    // 3. Call httpInspectorService.makeRequest()
    // 4. Subscribe to handle success/error (service logs automatically)
  }

  testEndpoint(method: string, url: string): void {
    // TODO: Set method and url, then call sendRequest()
    // This is for quick test buttons
  }

  clearLogs(): void {
    // TODO: Call service method to clear logs
  }

  exportLogs(): void {
    // TODO: Call service method to export logs
  }

  formatHeaders(headers: Record<string, string>): string {
    // TODO: Convert headers object to formatted string
    // Format: "Key: Value\nKey: Value"
    return '';
  }

  getStatusClass(status: number): string {
    // TODO: Return CSS class based on status code range
    // 2xx -> 'status-2xx'
    // 3xx -> 'status-3xx'
    // 4xx -> 'status-4xx'
    // 5xx -> 'status-5xx'
    return '';
  }

  trackByLogId(index: number, log: HttpRequestLog): string {
    // TODO: Return log.id for Angular's trackBy optimization
    return '';
  }
}
