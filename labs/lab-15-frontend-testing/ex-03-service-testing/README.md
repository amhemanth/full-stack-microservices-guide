# Exercise 15.03: Service Testing

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Test a service that has dependencies (e.g., `HttpClient`).

## 📋 Scenario
Test the `UserService` from Lab 14.

## 📝 Requirements
1.  Use `HttpTestingController` to mock HTTP requests.
2.  Call `userService.getUsers()`.
3.  Expect a GET request to the correct URL.
4.  Flush the request with mock data.
5.  Verify the service returns the mock data.

## 🚀 Instructions
1.  Import `HttpClientTestingModule`.
2.  Inject `HttpTestingController`.
3.  Write the test case.
4.  Call `httpMock.verify()` at the end.

## ✅ Verification
- Verify the test passes without making a real network request.
