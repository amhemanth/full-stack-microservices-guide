# Exercise 13.07: Optimistic UI Updates

**Difficulty:** 🔴 Expert

## 🎯 Goal
Improve perceived performance by updating the UI *before* the server responds.

## 📋 Scenario
When a user "Likes" a post, the heart icon should turn red instantly. If the API fails, it should revert.

## 📝 Requirements
1.  Create a `LikePost` action.
2.  In the reducer, immediately update the `isLiked` state to true.
3.  In the effect, call the API.
4.  If API fails, dispatch `LikePostFailure`.
5.  In the reducer, handle `LikePostFailure` by reverting `isLiked` to false.

## 🚀 Instructions
1.  Implement the actions and reducer logic.
2.  Implement the effect with error handling (`catchError`).
3.  Test by simulating a network error (offline mode).

## ✅ Verification
- Click Like -> Icon changes instantly.
- (Simulate Error) -> Icon reverts after a delay.
