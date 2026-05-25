# Exercise 19.03: Resolvers

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Implement dedicated Resolvers to handle complex field logic and avoid over-fetching.

## 📋 Scenario
Fetching the `Author` for a `Book` is expensive (database call). We only want to do it if the client asks for the `author` field.

## 📝 Requirements
1.  Separate the `Book` model (data) from the `BookType` (schema) or use extension methods.
2.  Create a method `GetAuthor([Parent] Book book)` in a separate class or extension.
3.  Register the type extension if needed.

## 🚀 Instructions
1.  Modify `Query` to return `Book` without `Author` populated.
2.  Add a resolver for the `Author` field.
3.  `AddGraphQLServer().AddQueryType<Query>().AddTypeExtension<BookExtensions>();`

## ✅ Verification
- Query `{ books { title } }` -> Resolver NOT called.
- Query `{ books { title author { name } } }` -> Resolver called.

## 💡 Hints & Code Snippets
```csharp
[ExtendObjectType(typeof(Book))]
public class BookExtensions
{
    public Author GetAuthor([Parent] Book book, [Service] IAuthorRepository repo)
    {
        return repo.GetById(book.AuthorId);
    }
}
```

