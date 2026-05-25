# Chapter 31: Cqrs Implementation - Coding Drills

## 🏋️ Drill 1: CQRS

**Task:** What does CQRS stand for?



**Solution:**


Command Query Responsibility Segregation.


## 🏋️ Drill 2: Implementation

**Task:** In a CQRS system, can the Read DB be different from the Write DB?



**Solution:**


Yes. The Write DB is optimized for transactions (3NF), while the Read DB can be denormalized (e.g., NoSQL) for fast queries.

