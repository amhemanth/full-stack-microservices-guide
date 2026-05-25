# Exercise 14.09: Security Best Practices (XSS & CSRF)

## 🎯 Goal
Learn how to secure your Angular application against common web attacks. You will implement Content Security Policy (CSP) and handle CSRF tokens.

## 🔍 Scenario
Your security audit revealed two vulnerabilities:
1.  **XSS:** A user profile page renders HTML from the bio field directly.
2.  **CSRF:** The API requires a specific header token for POST requests, but your app isn't sending it.

## 🛠️ Steps

### 1. XSS Prevention (Sanitization)
Angular sanitizes by default, but `innerHTML` is dangerous.

**Vulnerable Code:**
```html
<!-- ❌ Dangerous if bio contains <script> -->
<div [innerHTML]="user.bio"></div>
```

**Fix:**
Use Angular's `DomSanitizer` only when absolutely necessary, and prefer binding to text.
```html
<!-- ✅ Safe -->
<div>{{ user.bio }}</div>
```

If you MUST render HTML, create a pipe that sanitizes it explicitly.

### 2. CSRF Protection
Angular's `HttpClient` has built-in CSRF support. It looks for a cookie named `XSRF-TOKEN` and sends it back in a header named `X-XSRF-TOKEN`.

**Configuration:**
In `app.config.ts`:
```typescript
import { provideHttpClient, withXsrfConfiguration } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withXsrfConfiguration({
        cookieName: 'MY-XSRF-COOKIE', // Match your backend
        headerName: 'X-MY-XSRF-HEADER'
      })
    )
  ]
};
```

### 3. Content Security Policy (CSP)
Add a meta tag to `index.html` to restrict where scripts can load from.

```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; script-src 'self' https://apis.google.com; style-src 'self' 'unsafe-inline';">
```

## 🧠 Concept Check
1.  **XSS:** What is Cross-Site Scripting? (Injecting malicious scripts into other users' views).
2.  **CSRF:** What is Cross-Site Request Forgery? (Tricking a user into performing an action they didn't intend).
3.  **Sanitization:** What does Angular remove from `innerHTML`? (`<script>` tags and `on*` attributes).

## 📝 Challenge
Create a `SafeHtmlPipe` that uses `DomSanitizer.bypassSecurityTrustHtml` but *only* allows `<b>` and `<i>` tags, stripping everything else manually first.
