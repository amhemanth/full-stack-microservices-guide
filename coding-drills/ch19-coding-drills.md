# Chapter 19: Graphql Apis - Coding Drills

## 🏋️ Drill 1: GraphQL Schema

**Task:** Define a simple GraphQL type `Book` with `title` and `author`.



**Solution:**


```graphql
type Book {
  title: String!
  author: Author!
}
```


## 🏋️ Drill 2: Query

**Task:** Write a query to fetch the title of all books.



**Solution:**


```graphql
query {
  books {
    title
  }
}
```

