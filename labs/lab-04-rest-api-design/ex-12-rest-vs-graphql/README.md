# Exercise 04.12: REST vs GraphQL

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Compare fetching data with REST vs GraphQL to understand over-fetching and under-fetching.

## 📋 Scenario
You need to display a list of Book Titles and their Author Names.
- **REST**: Requires fetching `/books` (returns all book fields) and then `/authors/{id}` for each book (N+1 problem).
- **GraphQL**: Fetch exactly what you need in one query.

## 📝 Requirements
1.  Simulate the REST approach (measure the number of requests and data size).
2.  Simulate a GraphQL query (mocked) that returns `{ books { title, author { name } } }`.
3.  Compare the payload size.

## 🚀 Instructions
1.  Write a script to fetch data using REST.
2.  Write a script to fetch data using GraphQL (or a mock query).
3.  Log the differences.

## ✅ Verification
- Verify REST takes more requests/bandwidth.
- Verify GraphQL gets exactly the data needed.

## ✅ Verification
- Check X
