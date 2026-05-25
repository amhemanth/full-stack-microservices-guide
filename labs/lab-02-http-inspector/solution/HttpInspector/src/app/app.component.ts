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

      <!-- Request Form -->
      <div class="form-panel">
        <h2>Send Request</h2>
        
        <div class="form-row">
          <label>Method:</label>
          <select [(ngModel)]="method" class="method-select">
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
          </select>
        </div>

        <div class="form-row">
          <label>URL:</label>
          <input 
            type="text" 
            [(ngModel)]="url" 
            placeholder="http://localhost:5000/api/status/ok"
            class="url-input"
          />
        </div>

        <div class="form-row" *ngIf="method === 'POST' || method === 'PUT' || method === 'PATCH'">
          <label>Request Body (JSON):</label>
          <textarea 
            [(ngModel)]="requestBody" 
            placeholder='{"name": "value"}'
            class="body-textarea"
            rows="4"
          ></textarea>
        </div>

        <div class="button-row">
          <button (click)="sendRequest()" class="btn btn-primary">
            🚀 Send Request
          </button>
          <button (click)="clearLogs()" class="btn btn-secondary">
            🗑️ Clear Logs
          </button>
          <button (click)="exportLogs()" class="btn btn-secondary">
            💾 Export
          </button>
        </div>
      </div>

      <!-- Quick Test Buttons -->
      <div class="quick-tests">
        <h3>Quick Tests</h3>
        <div class="test-buttons">
          <button (click)="testEndpoint('GET', baseUrl + '/ok')" class="btn-test btn-success">
            ✅ 200 OK
          </button>
          <button (click)="testEndpoint('POST', baseUrl + '/created')" class="btn-test btn-success">
            ✨ 201 Created
          </button>
          <button (click)="testEndpoint('GET', baseUrl + '/bad-request')" class="btn-test btn-warning">
            ⚠️ 400 Bad Request
          </button>
          <button (click)="testEndpoint('GET', baseUrl + '/unauthorized')" class="btn-test btn-warning">
            🔒 401 Unauthorized
          </button>
          <button (click)="testEndpoint('GET', baseUrl + '/not-found')" class="btn-test btn-warning">
            ❓ 404 Not Found
          </button>
          <button (click)="testEndpoint('GET', baseUrl + '/server-error')" class="btn-test btn-danger">
            💥 500 Server Error
          </button>
          <button (click)="testEndpoint('GET', baseUrl + '/slow')" class="btn-test btn-info">
            🐌 Slow (5s)
          </button>
        </div>
      </div>

      <!-- Request Logs -->
      <div class="logs-panel">
        <h2>Request History ({{ (logs$ | async)?.length || 0 }} requests)</h2>
        
        <div class="logs-container">
          <div 
            *ngFor="let log of logs$ | async; trackBy: trackByLogId" 
            class="log-card"
            [ngClass]="getStatusClass(log.status)"
          >
            <!-- Log Header -->
            <div class="log-header">
              <div class="log-title">
                <span class="method-badge" [class]="'badge-' + log.method.toLowerCase()">
                  {{ log.method }}
                </span>
                <span class="url">{{ log.url }}</span>
              </div>
              <div class="log-meta">
                <span class="status-badge" [class]="getStatusClass(log.status)">
                  {{ log.status }} {{ log.statusText }}
                </span>
                <span class="duration">⏱️ {{ log.duration }}ms</span>
                <span class="timestamp">{{ log.timestamp | date:'HH:mm:ss' }}</span>
              </div>
            </div>

            <!-- Request Details -->
            <details class="log-details">
              <summary>📤 Request Details</summary>
              <div class="details-content">
                <div class="detail-section">
                  <strong>Request Headers:</strong>
                  <pre>{{ formatHeaders(log.requestHeaders) }}</pre>
                </div>
                <div class="detail-section" *ngIf="log.requestBody">
                  <strong>Request Body:</strong>
                  <pre class="json-body">{{ log.requestBody }}</pre>
                </div>
              </div>
            </details>

            <!-- Response Details -->
            <details class="log-details">
              <summary>📥 Response Details</summary>
              <div class="details-content">
                <div class="detail-section">
                  <strong>Response Headers:</strong>
                  <pre>{{ formatHeaders(log.responseHeaders) }}</pre>
                </div>
                <div class="detail-section">
                  <strong>Response Body:</strong>
                  <pre class="json-body">{{ log.responseBody }}</pre>
                </div>
              </div>
            </details>
          </div>

          <div *ngIf="!(logs$ | async)?.length" class="empty-state">
            <p>📭 No requests yet. Try the quick test buttons above!</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      display: block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 20px;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
    }

    header {
      text-align: center;
      color: white;
      margin-bottom: 30px;
    }

    header h1 {
      font-size: 3rem;
      margin: 0 0 10px 0;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    }

    header p {
      font-size: 1.2rem;
      opacity: 0.9;
    }

    .form-panel, .quick-tests, .logs-panel {
      background: white;
      border-radius: 12px;
      padding: 25px;
      margin-bottom: 20px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    }

    h2, h3 {
      margin-top: 0;
      color: #667eea;
    }

    .form-row {
      margin-bottom: 15px;
    }

    .form-row label {
      display: block;
      font-weight: 600;
      margin-bottom: 5px;
      color: #333;
    }

    .method-select {
      padding: 10px;
      border: 2px solid #e0e0e0;
      border-radius: 6px;
      font-size: 1rem;
      width: 150px;
      cursor: pointer;
    }

    .url-input {
      width: 100%;
      padding: 12px;
      border: 2px solid #e0e0e0;
      border-radius: 6px;
      font-size: 1rem;
      box-sizing: border-box;
    }

    .url-input:focus, .method-select:focus, .body-textarea:focus {
      outline: none;
      border-color: #667eea;
    }

    .body-textarea {
      width: 100%;
      padding: 12px;
      border: 2px solid #e0e0e0;
      border-radius: 6px;
      font-family: 'Courier New', monospace;
      font-size: 0.95rem;
      box-sizing: border-box;
      resize: vertical;
    }

    .button-row {
      display: flex;
      gap: 10px;
      margin-top: 20px;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 6px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }

    .btn-secondary {
      background: #e0e0e0;
      color: #333;
    }

    .btn-secondary:hover {
      background: #d0d0d0;
    }

    .test-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 15px;
    }

    .btn-test {
      padding: 10px 16px;
      border: none;
      border-radius: 6px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-test:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .btn-success {
      background: #10b981;
      color: white;
    }

    .btn-warning {
      background: #f59e0b;
      color: white;
    }

    .btn-danger {
      background: #ef4444;
      color: white;
    }

    .btn-info {
      background: #3b82f6;
      color: white;
    }

    .logs-container {
      max-height: 800px;
      overflow-y: auto;
    }

    .log-card {
      border-left: 4px solid #ccc;
      margin-bottom: 15px;
      padding: 15px;
      background: #f9fafb;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .log-card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }

    .log-card.status-2xx {
      border-left-color: #10b981;
      background: #f0fdf4;
    }

    .log-card.status-3xx {
      border-left-color: #3b82f6;
      background: #eff6ff;
    }

    .log-card.status-4xx {
      border-left-color: #f59e0b;
      background: #fffbeb;
    }

    .log-card.status-5xx {
      border-left-color: #ef4444;
      background: #fef2f2;
    }

    .log-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      flex-wrap: wrap;
      gap: 10px;
    }

    .log-title {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .method-badge {
      padding: 4px 10px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 0.85rem;
      color: white;
    }

    .badge-get { background: #10b981; }
    .badge-post { background: #3b82f6; }
    .badge-put { background: #f59e0b; }
    .badge-patch { background: #8b5cf6; }
    .badge-delete { background: #ef4444; }

    .url {
      font-family: 'Courier New', monospace;
      font-size: 0.9rem;
      color: #555;
    }

    .log-meta {
      display: flex;
      gap: 15px;
      align-items: center;
      font-size: 0.9rem;
    }

    .status-badge {
      padding: 4px 10px;
      border-radius: 4px;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .status-badge.status-2xx {
      background: #10b981;
      color: white;
    }

    .status-badge.status-3xx {
      background: #3b82f6;
      color: white;
    }

    .status-badge.status-4xx {
      background: #f59e0b;
      color: white;
    }

    .status-badge.status-5xx {
      background: #ef4444;
      color: white;
    }

    .duration {
      color: #8b5cf6;
      font-weight: 600;
    }

    .timestamp {
      color: #6b7280;
    }

    .log-details {
      margin-top: 10px;
      border-top: 1px solid #e5e7eb;
      padding-top: 10px;
    }

    .log-details summary {
      cursor: pointer;
      font-weight: 600;
      color: #667eea;
      user-select: none;
      padding: 5px 0;
    }

    .log-details summary:hover {
      color: #764ba2;
    }

    .details-content {
      margin-top: 10px;
    }

    .detail-section {
      margin-bottom: 15px;
    }

    .detail-section strong {
      display: block;
      margin-bottom: 5px;
      color: #333;
    }

    pre {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 4px;
      padding: 10px;
      overflow-x: auto;
      font-size: 0.85rem;
      margin: 0;
    }

    .json-body {
      background: #1e293b;
      color: #94a3b8;
      border: none;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #9ca3af;
      font-size: 1.1rem;
    }

    @media (max-width: 768px) {
      .log-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .test-buttons {
        flex-direction: column;
      }

      .btn-test {
        width: 100%;
      }
    }
  `]
})
export class AppComponent implements OnInit {
  method = 'GET';
  url = 'http://localhost:5000/api/status/ok';
  requestBody = '';
  baseUrl = 'http://localhost:5000/api/status';
  logs$!: Observable<HttpRequestLog[]>;

  constructor(private httpInspectorService: HttpInspectorService) {}

  ngOnInit(): void {
    this.logs$ = this.httpInspectorService.requestLogs;
  }

  sendRequest(): void {
    let body = undefined;
    
    if (this.requestBody && (this.method === 'POST' || this.method === 'PUT' || this.method === 'PATCH')) {
      try {
        body = JSON.parse(this.requestBody);
      } catch (e) {
        alert('Invalid JSON in request body!');
        return;
      }
    }

    this.httpInspectorService.makeRequest(this.method, this.url, body).subscribe({
      next: () => {
        // Success - log already added by service
      },
      error: () => {
        // Error - log already added by service
      }
    });
  }

  testEndpoint(method: string, url: string): void {
    this.method = method;
    this.url = url;
    this.sendRequest();
  }

  clearLogs(): void {
    this.httpInspectorService.clearLogs();
  }

  exportLogs(): void {
    this.httpInspectorService.exportLogs();
  }

  formatHeaders(headers: Record<string, string>): string {
    return Object.entries(headers)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');
  }

  getStatusClass(status: number): string {
    if (status >= 200 && status < 300) return 'status-2xx';
    if (status >= 300 && status < 400) return 'status-3xx';
    if (status >= 400 && status < 500) return 'status-4xx';
    if (status >= 500) return 'status-5xx';
    return '';
  }

  trackByLogId(index: number, log: HttpRequestLog): string {
    return log.id;
  }
}
