# Exercise 19.04: Mutations

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Implement Mutations to modify data (Create, Update, Delete).

## 📋 Scenario
Admins need to add new books to the library.

## 📝 Requirements
1.  Create a `Mutation` class.
2.  Add method `AddBook(string title, int authorId)`.
3.  Register mutation: `.AddMutationType<Mutation>()`.
4.  Return the created `Book`.

## 🚀 Instructions
1.  Define the class.
2.  Implement the logic to add to the list/db.
3.  Execute mutation in Banana Cake Pop.

## ✅ Verification
- Mutation:
  ```graphql
  mutation {
    addBook(title: "New Book", authorId: 1) {
      id
      title
    }
  }
  ```
- Returns the new book.

## 💡 Hints & Code Snippets
```csharp
public class Mutation
{
    public Book AddBook(string title, int authorId, [Service] IRepository repo)
    {
        var book = new Book { Title = title, AuthorId = authorId };
        repo.Add(book);
        return book;
    }
}
```

