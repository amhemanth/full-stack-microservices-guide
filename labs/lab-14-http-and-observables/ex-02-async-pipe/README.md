# Exercise 14.02: The Async Pipe

**Difficulty:** 🟢 Basic

## 🎯 Goal
Manage subscriptions automatically using the `async` pipe.

## 📋 Scenario
Refactor Ex 01 to avoid manual `.subscribe()` calls, preventing memory leaks.

## 📝 Requirements
1.  Change the component property from `users: User[]` to `users$: Observable<User[]>`.
2.  Assign the observable directly: `this.users$ = this.userService.getUsers()`.
3.  Use `*ngFor="let user of users$ | async"` in the template.
4.  Handle the loading state using `@if` or `*ngIf`.

## 🚀 Instructions
1.  Refactor the component.
2.  Remove `ngOnDestroy` (if it was used for unsubscribing).

## ✅ Verification
- Verify the list still renders.
- Verify no memory leaks occur when navigating away.
