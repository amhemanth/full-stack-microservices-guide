# Exercise 19.02: Schema Design

**Difficulty:** 🟢 Basic

## 🎯 Goal
Define a rich schema with Object Types and Relationships.

## 📋 Scenario
The library has `Books` and `Authors`. A Book has one Author. An Author has many Books.

## 📝 Requirements
1.  Create `Book` (Id, Title, AuthorId) and `Author` (Id, Name) classes.
2.  Update `Query` to return `GetBooks()` and `GetAuthors()`.
3.  Observe how GraphQL handles the schema automatically.

## 🚀 Instructions
1.  Define the models.
2.  Add methods to `Query` class returning `List<Book>`.
3.  Test in Banana Cake Pop.

## ✅ Verification
- Query:
  ```graphql
  query {
    books {
      title
    }
  }
  ```
- Returns list of books.

## 💡 Hints & Code Snippets
```csharp
public class Book
{
    public int Id { get; set; }
    public string Title { get; set; }
    public Author Author { get; set; }
}
```

