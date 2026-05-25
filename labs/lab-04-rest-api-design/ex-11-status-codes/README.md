# Exercise 04.11: Status Codes

**Difficulty:** 🟢 Basic

## 🎯 Goal
Understand and implement correct HTTP status codes for various API scenarios.

## 📋 Scenario
Your Bookstore API is returning `200 OK` for everything, even errors. This confuses clients. You need to fix it.

## 📝 Requirements
1.  **Success**: Return `200 OK` for successful GET/PUT/DELETE.
2.  **Created**: Return `201 Created` for successful POST.
3.  **Not Found**: Return `404 Not Found` if a book ID doesn't exist.
4.  **Bad Request**: Return `400 Bad Request` if input validation fails (e.g., negative price).
5.  **Conflict**: Return `409 Conflict` if trying to create a book with an existing ISBN.
6.  **Teapot**: Return `418 I'm a teapot` for a specific hidden endpoint.

## 🚀 Instructions
1.  Modify the `BooksController` from Exercise 01.
2.  Use `ActionResult<T>` return types.
3.  Use helper methods like `Ok()`, `CreatedAtAction()`, `NotFound()`, `BadRequest()`, `Conflict()`.
4.  Add validation logic to trigger these states.

## ✅ Verification
- Try to get a non-existent book ID -> Expect 404.
- Try to create a book with invalid data -> Expect 400.
- Create a valid book -> Expect 201.
