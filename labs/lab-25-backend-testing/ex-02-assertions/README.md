# Exercise 25.02: Fluent Assertions

**Difficulty:** 🟢 Basic

## 🎯 Goal
Write more readable tests using the `FluentAssertions` library.

## 📋 Scenario
`Assert.Equal(expected, actual)` is confusing. Which one is which? `actual.Should().Be(expected)` reads like English.

## 📝 Requirements
1.  Install `FluentAssertions`.
2.  Refactor previous tests to use Fluent syntax.
3.  Test a collection: `list.Should().Contain(item)`.
4.  Test an exception: `action.Should().Throw<ArgumentException>()`.

## 🚀 Instructions
1.  `dotnet add package FluentAssertions`.
2.  Rewrite assertions.

## ✅ Verification
- Tests pass.
- Code is more readable.

## 💡 Hints & Code Snippets
```csharp
result.Should().Be(4);
result.Should().BePositive();
collection.Should().HaveCount(3);
```

