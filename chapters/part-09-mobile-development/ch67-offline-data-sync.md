# Chapter 67: Offline Data Sync

**Time to Read:** 60 minutes
**Difficulty:** 🔴 Advanced
**Prerequisites:** Chapter 66 (API Integration)
**Labs:** Lab 67

---

## Chapter Overview

Mobile devices lose connectivity. The app must remain functional.

## 1. The Challenge

## 2. Local Storage
Use **SQLite** for structured data storage on the device.
`csharp
var db = new SQLiteAsyncConnection(dbPath);
await db.CreateTableAsync<Product>();
`

## 3. Synchronization Strategy
- **Pull**: Fetch updates from server on app start.
- **Push**: Queue offline actions (e.g., "Add to Cart") and replay them when online.

---

## Review & Practice

### Deep Dive Questions

1. **Conflict Resolution**
   - *Answer*: Last-Write-Wins is simple; specific business logic is better for complex data.

### Interview Preparation

1. **Mobile System Design**
   - *Scenario*: Design an offline-first app.
   - *Key Points*: Local DB (SQLite), Sync Queue, Conflict Strategy.



## 💻 Coding Drills
[Start Chapter 67 Coding Drills](../../coding-drills/ch67-coding-drills.md)
