# Exercise 25.07: Mutation Testing (Stryker)

**Difficulty:** 🔴 Expert

## 🎯 Goal
Test your tests! Use Stryker to introduce bugs and see if your tests catch them.

## 📋 Scenario
You have 100% code coverage, but are your tests actually asserting anything? Stryker changes `a + b` to `a - b` and checks if any test fails.

## 📝 Requirements
1.  Install `dotnet-stryker` globally or locally.
2.  Run `dotnet stryker` in your test project folder.
3.  Analyze the HTML report.
4.  Improve a test to kill a surviving mutant.

## 🚀 Instructions
1.  `dotnet tool install -g dotnet-stryker`.
2.  `dotnet stryker`.
3.  Open `StrykerOutput/.../mutation-report.html`.

## ✅ Verification
- Report shows a "Mutation Score".
- If score < 60%, your tests might be weak.

## 💡 Hints & Code Snippets
```bash
dotnet stryker --open-report
```

