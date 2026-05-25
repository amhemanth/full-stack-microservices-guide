# Exercise 25.08: Property-Based Testing (FsCheck)

**Difficulty:** 🔴 Expert

## 🎯 Goal
Use Property-Based Testing to generate random inputs and find edge cases.

## 📋 Scenario
You tested `Add(1, 2)`. But does it work for `Add(int.MaxValue, 1)`? FsCheck will throw random numbers at your code.

## 📝 Requirements
1.  Install `FsCheck.Xunit`.
2.  Write a `[Property]` test instead of `[Fact]`.
3.  Define a property: "Reversing a list twice should equal the original list".
4.  Run the test.

## 🚀 Instructions
1.  `[Property] public void ReverseTwice(int[] list)`.
2.  `Assert.Equal(list, list.Reverse().Reverse());`.
3.  FsCheck will run this 100 times with different arrays (empty, null, huge, negative).

## ✅ Verification
- Test passes for all random inputs.
- Or fails if you forgot to handle nulls.

## 💡 Hints & Code Snippets
```csharp
[Property]
public void MyProperty(int x, int y)
{
    // ...
}
```

