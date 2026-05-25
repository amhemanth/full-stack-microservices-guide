# Exercise 14.07: Global Error Handling

**Difficulty:** 🔴 Expert

## 🎯 Goal
Catch all unhandled HTTP errors globally and display a user-friendly notification.

## 📋 Scenario
Instead of handling `.subscribe({ error: ... })` in every component, use a global `ErrorHandler` or Interceptor.

## 📝 Requirements
1.  Create `ErrorInterceptor`.
2.  Catch `HttpErrorResponse`.
3.  If 401 -> Redirect to Login.
4.  If 403 -> Show "Access Denied".
5.  If 500 -> Show "Server Error".
6.  Use a `NotificationService` (Toastr / MatSnackBar) to display the message.

## 🚀 Instructions
1.  Implement the interceptor.
2.  Trigger different error codes from the backend (or mock them).

## ✅ Verification
- Trigger a 500 error.
- Verify a toast notification appears.
- Verify the component logic doesn't crash.
