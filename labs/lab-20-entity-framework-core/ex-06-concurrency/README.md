# Exercise 20.06: Optimistic Concurrency

**Difficulty:** 🔴 Expert

## 🎯 Goal
Handle data conflicts when two users edit the same record simultaneously.

## 📋 Scenario
User A and User B both open "Blog 1". User A changes title to "A". User B changes title to "B". User A saves. User B saves. User A's change is lost ("Lost Update").

## 📝 Requirements
1.  Add a `[Timestamp]` byte[] property to `Blog`.
2.  Simulate the scenario:
    - Load blog into `var blog1`.
    - Load same blog into `var blog2` (new context).
    - Update `blog1` and save.
    - Update `blog2` and save.
3.  Catch `DbUpdateConcurrencyException`.

## 🚀 Instructions
1.  Add `public byte[] RowVersion { get; set; }` with `[Timestamp]`.
2.  Run the simulation.

## ✅ Verification
- The second `SaveChanges()` throws `DbUpdateConcurrencyException`.

## 💡 Hints & Code Snippets
```csharp
try {
    context.SaveChanges();
}
catch (DbUpdateConcurrencyException ex) {
    // Handle conflict (e.g., reload and ask user)
}
```

