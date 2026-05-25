# Exercise 31.08: Full CQRS Example

##  Goal
Combine everything: Commands, Queries, Pipeline Behaviors, Events, and Dapper.

##  Instructions

### 1. Refactor Catalog API
- Move all logic to Application layer (Clean Architecture).
- Use MediatR for everything.
- Use EF Core for Writes.
- Use Dapper for Reads.
- Use FluentValidation for validation.

### 2. Test
- Run the full suite of tests.
- Ensure the separation of concerns is clean.

##  Verification
- You now have a highly scalable, maintainable architecture.
