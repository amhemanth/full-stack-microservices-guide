# Chapter 8: Algorithms - Coding Drills

## 🏋️ Drill 1: Big-O Analysis

**Task:** What is the Time Complexity of the following function?

```csharp
void PrintPairs(int[] array) {
    for (int i = 0; i < array.Length; i++) {
        for (int j = 0; j < array.Length; j++) {
            Console.WriteLine($"{array[i]}, {array[j]}");
        }
    }
}
```



**Solution:**


**O(N²)** (Quadratic Time).
Because there are two nested loops, each running `N` times.


## 🏋️ Drill 2: Stack vs. Heap

**Task:** Identify where the following variables are stored in memory (Stack or Heap).

```csharp
void MyMethod() {
    int x = 10;                 // 1. ?
    var p = new Person("Bob");  // 2. ?
}
```



**Solution:**


1.  `x` (int) is a Value Type -> **Stack**.
2.  `p` (Person object) is a Reference Type -> **Heap** (The reference pointer `p` is on the Stack).

