# Exercise 10.02: Component Tree

**Difficulty:** 🟢 Basic

## 🎯 Goal
Learn how to structure an Angular application using a tree of components and pass data using `@Input` and `@Output`.

## 📋 Scenario
You are building a "User List" feature.
- `UserListComponent` (Parent): Holds the list of users.
- `UserCardComponent` (Child): Displays a single user.

## 📝 Requirements
1.  **Parent**: Define an array of users `{ name: string, role: string }`.
2.  **Child**: Accept a `user` object via `@Input()`.
3.  **Child**: Emit an event `deleteRequest` via `@Output()` when a "Delete" button is clicked.
4.  **Parent**: Listen for the event and remove the user from the array.

## 🚀 Instructions
1.  Generate the two components.
2.  Use `*ngFor` (or `@for`) in the parent to render `app-user-card` for each user.
3.  Implement the input/output binding.

## ✅ Verification
- Verify that the list renders correctly.
- Click "Delete" on a card and verify it disappears from the list.
