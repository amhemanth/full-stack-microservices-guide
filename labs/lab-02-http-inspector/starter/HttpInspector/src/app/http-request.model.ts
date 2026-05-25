export interface HttpRequestLog {
  id: string;
  timestamp: Date;
  method: string;
  url: string;
  status: number;
  statusText: string;
  duration: number;
  requestHeaders: Record<string, string>;
  responseHeaders: Record<string, string>;
  requestBody?: string;
  responseBody?: string;
}
