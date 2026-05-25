# Exercise 15.01: Unit Testing Basics

**Difficulty:** 🟢 Basic

## 🎯 Goal
Write simple unit tests for a pure TypeScript class/function using Jasmine/Karma (or Jest).

## 📋 Scenario
You have a `Calculator` class with `add`, `subtract`, `multiply`, `divide`.

## 📝 Requirements
1.  Create `Calculator` class.
2.  Write tests for each method.
3.  Test edge cases (e.g., division by zero).
4.  Use `describe`, `it`, `expect`.

## 🚀 Instructions
1.  Create `calculator.ts` and `calculator.spec.ts`.
2.  Run `ng test`.

## 💡 Hints & Code Snippets

### Basic Test Structure
```typescript
describe('Calculator', () => {
  let calc: Calculator;

  beforeEach(() => {
    calc = new Calculator();
  });

  it('should add two numbers', () => {
    const result = calc.add(2, 3);
    expect(result).toBe(5);
  });

  it('should handle division by zero', () => {
    expect(() => calc.divide(10, 0)).toThrowError('Cannot divide by zero');
  });
});
```

## ✅ Verification
- Verify all tests pass.
- Verify that changing the code breaks the test.
