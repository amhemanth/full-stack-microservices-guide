import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { HttpRequestLog } from './http-request.model';

@Injectable({
  providedIn: 'root'
})
export class HttpInspectorService {
  // TODO: Create a BehaviorSubject to store request logs
  // Hint: private logs$ = new BehaviorSubject<HttpRequestLog[]>([]);
  
  // TODO: Create a public observable for components to subscribe to
  // Hint: public requestLogs = this.logs$.asObservable();

  constructor(private http: HttpClient) {}

  makeRequest(method: string, url: string, body?: any): Observable<any> {
    // TODO: Record start time for duration calculation
    // Hint: const startTime = Date.now();

    // TODO: Generate unique request ID
    // Hint: const requestId = crypto.randomUUID();

    // TODO: Create HTTP options with observe: 'response' to get full response
    // Include headers: Content-Type: application/json, X-Request-ID

    // TODO: Choose the correct HTTP method based on the method parameter
    // Use switch statement to handle GET, POST, PUT, PATCH, DELETE
    // Store result in request$ variable of type Observable<HttpResponse<any>>

    // TODO: Pipe the request with tap operator to log success and error
    // In next callback: call this.logRequest()
    // In error callback: call this.logError()
    // Use catchError to re-throw the error after logging

    throw new Error('Method not implemented');
  }

  private logRequest(
    id: string,
    method: string,
    url: string,
    response: HttpResponse<any>,
    startTime: number,
    requestBody?: any
  ): void {
    // TODO: Calculate duration (Date.now() - startTime)

    // TODO: Create HttpRequestLog object with all properties:
    // id, timestamp, method, url, status, statusText, duration,
    // requestHeaders, responseHeaders, requestBody, responseBody

    // TODO: Add log to beginning of logs array
    // Hint: this.logs$.next([log, ...this.logs$.value])
  }

  private logError(
    id: string,
    method: string,
    url: string,
    error: HttpErrorResponse,
    startTime: number,
    requestBody?: any
  ): void {
    // TODO: Similar to logRequest but handle HttpErrorResponse
    // Extract status, statusText, headers from error object
    // Handle case where error.status might be 0 (network error)
  }

  private extractRequestHeaders(method: string, body?: any): Record<string, string> {
    // TODO: Build request headers object
    // Always include: Content-Type, Accept
    // If body exists for POST/PUT/PATCH, include Content-Length
    return {};
  }

  private extractResponseHeaders(headers: HttpHeaders): Record<string, string> {
    // TODO: Convert HttpHeaders to Record<string, string>
    // Hint: Loop through headers.keys() and use headers.get(key)
    return {};
  }

  clearLogs(): void {
    // TODO: Reset logs to empty array
    // Hint: this.logs$.next([])
  }

  exportLogs(): void {
    // TODO: Export logs as JSON file
    // 1. Get current logs
    // 2. Convert to JSON string
    // 3. Create Blob with type 'application/json'
    // 4. Create download link and trigger download
    // Hint: Use URL.createObjectURL() and createElement('a')
  }
}
