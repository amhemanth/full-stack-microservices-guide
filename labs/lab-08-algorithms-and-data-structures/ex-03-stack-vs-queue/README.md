# Exercise 08.03: Stack vs Queue

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Implement common data structures for specific use cases.

## 📋 Scenario
1.  **Browser History**: User clicks "Back". (LIFO)
2.  **Print Job**: Documents print in order. (FIFO)

## 📝 Requirements
1.  Implement `BrowserHistory` using `Stack<string>`.
    *   `Visit(url)`, `Back()`.
2.  Implement `Printer` using `Queue<string>`.
    *   `Enqueue(doc)`, `PrintNext()`.

## 🚀 Instructions
1.  Create the classes.
2.  Simulate user visiting 3 pages, then going back twice.
3.  Simulate 3 docs added, then printed.

## ✅ Verification
- `Back()` should return the most recently visited page.
- `PrintNext()` should return the oldest document.
