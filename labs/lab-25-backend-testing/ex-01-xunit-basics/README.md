# Exercise 25.01: xUnit Basics

**Difficulty:** 🟢 Basic

## 🎯 Goal
Learn the fundamentals of Unit Testing with xUnit: Facts and Theories.

## 📋 Scenario
You have a `Calculator` class. You need to prove it works.

## 📝 Requirements
1.  Create a class `Calculator` with `Add(int a, int b)`.
2.  Create a Test Project (`xunit`).
3.  Write a `[Fact]` test: `Add(2, 2)` should equal 4.
4.  Write a `[Theory]` test with `[InlineData]` to test multiple cases (0+0, -1+1, 100+200).

## 🚀 Instructions
1.  `dotnet new xunit`.
2.  Add reference to the main project.
3.  Write the tests.
4.  Run `dotnet test`.

## ✅ Verification
- All tests pass (Green).
- Change the code to `return a - b` and verify tests fail (Red).

## 💡 Hints & Code Snippets
```csharp
[Theory]
[InlineData(2, 2, 4)]
[InlineData(5, 5, 10)]
public void Add_ShouldReturnSum(int a, int b, int expected)
{
    var result = _calculator.Add(a, b);
    Assert.Equal(expected, result);
}
```

