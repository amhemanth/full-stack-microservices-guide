# Exercise 04.01: Designing Resources

**Difficulty:** 🟢 Basic

## 🎯 Goal
Learn how to map business entities to RESTful resources using proper URIs and HTTP verbs.

## 📋 Scenario
You are building a **Bookstore API**. You need to design the endpoints for managing Books and Authors.

## 📝 Requirements
1.  **List all books**: `GET /books`
2.  **Get a single book**: `GET /books/{id}`
3.  **Create a book**: `POST /books`
4.  **Update a book**: `PUT /books/{id}`
5.  **Delete a book**: `DELETE /books/{id}`
6.  **Get all books by a specific author**: `GET /authors/{authorId}/books`

## 🚀 Instructions
1.  Create a new ASP.NET Core Web API project: `dotnet new webapi -n BookstoreApi`.
2.  Create a `Book` model with properties: `Id`, `Title`, `Author`, `Price`.
3.  Create a `BooksController`.
4.  Implement the endpoints defined in the requirements using in-memory storage (e.g., `static List<Book>`).

## ✅ Verification
- Run the API.
- Use Swagger UI or Postman to test each endpoint.
- Verify that `POST` creates a resource and returns `201 Created` with a `Location` header.
