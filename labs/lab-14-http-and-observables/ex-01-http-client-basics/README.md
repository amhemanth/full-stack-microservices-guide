# Exercise 14.01: HTTP Client Basics

**Difficulty:** 🟢 Basic

## 🎯 Goal
Fetch data from a REST API using Angular's `HttpClient`.

## 📋 Scenario
Display a list of users from `https://jsonplaceholder.typicode.com/users`.

## 📝 Requirements
1.  Provide `provideHttpClient()` in `app.config.ts`.
2.  Inject `HttpClient` in `UserService`.
3.  Create a method `getUsers()` returning `Observable<User[]>`.
4.  Subscribe to the observable in the component.

## 🚀 Instructions
1.  Generate the service.
2.  Implement the GET request.
3.  Display the list in the template.

## ✅ Verification
- Verify the list of users appears.
- Check the Network tab for the XHR request.
