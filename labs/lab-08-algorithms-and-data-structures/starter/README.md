# Lab 08: Algorithms & Data Structures

## 🎯 Objective
Implement core algorithms to pass the provided unit tests.

## 🚀 Getting Started
1.  Open `Algorithms.sln` in VS Code or Visual Studio.
2.  Open `Algorithms.Lib/Challenges.cs`.
3.  Run the tests using `dotnet test`. They should all fail (Red).
4.  Implement the methods to make them pass (Green).

## 🧪 Challenges

### Level 1: IsPalindrome
*   **Goal:** Check if a string is a palindrome.
*   **Constraint:** Do not use LINQ `.Reverse()`. Use pointers!

### Level 2: IndexOrdersByCustomer
*   **Goal:** Optimize lookups.
*   **Why:** `List.Where()` is $O(n)$. `Dictionary.TryGetValue` is $O(1)$.

### Level 3: TwoSum
*   **Goal:** Find two numbers that add up to a target.
*   **Constraint:** $O(n)$ complexity. No nested loops!
