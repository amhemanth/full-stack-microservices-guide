# Chapter 21: Clean Architecture - Coding Drills

## 🏋️ Drill 1: Clean Architecture Layers

**Task:** List the 4 common layers of Clean Architecture from inner to outer.



**Solution:**


1. Domain (Entities)
2. Application (Use Cases)
3. Infrastructure (Db, External APIs)
4. Presentation/API (UI, Controllers)


## 🏋️ Drill 2: Dependency Rule

**Task:** Which direction should dependencies point in Clean Architecture?



**Solution:**


Dependencies must always point **inwards**. The Domain layer should not depend on anything.

