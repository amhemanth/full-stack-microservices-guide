# Interviews – Chapter 19: Building GraphQL APIs with HotChocolate

## Questions & Answers

### Q1. Explain the difference between REST and GraphQL. When would you choose one over the other?
- Answer: REST is an architectural style based on resources (URLs) and standard HTTP verbs. It typically returns fixed data structures. GraphQL is a query language that allows clients to request exactly the data they need.
    - **Choose REST** for simple CRUD apps, public APIs where caching is critical (CDN), or when file uploads are heavy.
    - **Choose GraphQL** for complex relational data (graphs), mobile apps (minimize bandwidth/round-trips), or when you have multiple clients with different data requirements.

### Q2. What are Resolvers in GraphQL?
- Answer: A resolver is a function responsible for populating the data for a single field in your schema. It can fetch data from a database, a REST API, or another microservice.
- References: `chapters/part-03-backend/ch19-graphql-apis.md`

### Q3. How do you handle authentication and authorization in GraphQL?
- Answer: Authentication (who you are) is usually handled at the transport layer (HTTP headers with JWT) before the GraphQL execution starts. Authorization (what you can do) can be handled in the business logic layer or within individual resolvers (e.g., checking if the user has the 'Admin' role before returning the `users` list).

### Q4. What is the "N+1 problem" and how does GraphQL solve it?
- Answer: The N+1 problem occurs when fetching a list of N items requires 1 query for the list and then N additional queries to fetch related data for each item. GraphQL solves this using **DataLoaders**, which batch these individual requests into a single query (or fewer queries) to the database.
