import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { HttpRequestLog } from './http-request.model';

@Injectable({
  providedIn: 'root'
})
export class HttpInspectorService {
  private logs$ = new BehaviorSubject<HttpRequestLog[]>([]);
  public requestLogs = this.logs$.asObservable();

  constructor(private http: HttpClient) {}

  makeRequest(method: string, url: string, body?: any): Observable<any> {
    const startTime = Date.now();
    const requestId = crypto.randomUUID();

    let request$: Observable<HttpResponse<any>>;

    const options = {
      observe: 'response' as const,
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'X-Request-ID': requestId
      })
    };

    // Choose appropriate HTTP method
    switch (method.toUpperCase()) {
      case 'GET':
        request$ = this.http.get(url, options);
        break;
      case 'POST':
        request$ = this.http.post(url, body || {}, options);
        break;
      case 'PUT':
        request$ = this.http.put(url, body || {}, options);
        break;
      case 'PATCH':
        request$ = this.http.patch(url, body || {}, options);
        break;
      case 'DELETE':
        request$ = this.http.delete(url, options);
        break;
      default:
        throw new Error(`Unsupported HTTP method: ${method}`);
    }

    return request$.pipe(
      tap({
        next: (response) => this.logRequest(requestId, method, url, response, startTime, body),
        error: (error: HttpErrorResponse) => this.logError(requestId, method, url, error, startTime, body)
      }),
      catchError((error) => {
        // Error already logged, re-throw for caller
        throw error;
      })
    );
  }

  private logRequest(
    id: string,
    method: string,
    url: string,
    response: HttpResponse<any>,
    startTime: number,
    requestBody?: any
  ): void {
    const duration = Date.now() - startTime;

    const log: HttpRequestLog = {
      id,
      timestamp: new Date(),
      method,
      url,
      status: response.status,
      statusText: response.statusText,
      duration,
      requestHeaders: this.extractRequestHeaders(method, requestBody),
      responseHeaders: this.extractResponseHeaders(response.headers),
      requestBody: requestBody ? JSON.stringify(requestBody, null, 2) : undefined,
      responseBody: response.body ? JSON.stringify(response.body, null, 2) : 'No content'
    };

    const currentLogs = this.logs$.value;
    this.logs$.next([log, ...currentLogs]); // Add to beginning
  }

  private logError(
    id: string,
    method: string,
    url: string,
    error: HttpErrorResponse,
    startTime: number,
    requestBody?: any
  ): void {
    const duration = Date.now() - startTime;

    const log: HttpRequestLog = {
      id,
      timestamp: new Date(),
      method,
      url,
      status: error.status || 0,
      statusText: error.statusText || 'Unknown Error',
      duration,
      requestHeaders: this.extractRequestHeaders(method, requestBody),
      responseHeaders: error.headers ? this.extractResponseHeaders(error.headers) : {},
      requestBody: requestBody ? JSON.stringify(requestBody, null, 2) : undefined,
      responseBody: error.error ? JSON.stringify(error.error, null, 2) : error.message
    };

    const currentLogs = this.logs$.value;
    this.logs$.next([log, ...currentLogs]);
  }

  private extractRequestHeaders(method: string, body?: any): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      headers['Content-Length'] = JSON.stringify(body).length.toString();
    }

    return headers;
  }

  private extractResponseHeaders(headers: HttpHeaders): Record<string, string> {
    const headerObj: Record<string, string> = {};
    headers.keys().forEach(key => {
      const value = headers.get(key);
      if (value) {
        headerObj[key] = value;
      }
    });
    return headerObj;
  }

  clearLogs(): void {
    this.logs$.next([]);
  }

  exportLogs(): void {
    const logs = this.logs$.value;
    const json = JSON.stringify(logs, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `http-logs-${Date.now()}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
  }
}
