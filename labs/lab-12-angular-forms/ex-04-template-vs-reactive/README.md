# Exercise 12.04: Template vs. Reactive

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Convert a Template-Driven form to a Reactive Form to understand the differences.

## 📋 Scenario
Refactor the Login form from Ex 01 to use `ReactiveFormsModule`.

## 📝 Requirements
1.  Import `ReactiveFormsModule`.
2.  Create a `FormGroup` in the component class.
3.  Bind it to the template using `[formGroup]`.
4.  Bind controls using `formControlName`.
5.  Observe that the validation logic moves from HTML to TS.

## 🚀 Instructions
1.  Create `LoginReactiveComponent`.
2.  Implement the form group.
3.  Re-implement the validation logic.

## ✅ Verification
- Verify the behavior is identical to the Template-Driven version.
