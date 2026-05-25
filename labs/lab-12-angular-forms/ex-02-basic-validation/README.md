# Exercise 12.02: Basic Validation

**Difficulty:** 🟢 Basic

## 🎯 Goal
Add built-in validators to a Template-Driven form.

## 📋 Scenario
The login form needs validation: Email is required, Password must be at least 6 chars.

## 📝 Requirements
1.  Add `required` attribute to Email.
2.  Add `minlength="6"` to Password.
3.  Show error messages *only* if the field is invalid and touched.
4.  Style invalid fields with a red border.

## 🚀 Instructions
1.  Update the HTML from Ex 01.
2.  Add template reference variables (e.g., `#email="ngModel"`).
3.  Use `*ngIf="email.invalid && email.touched"` to show errors.

## ✅ Verification
- Touch the email field and leave it empty -> Error shows.
- Type a short password -> Error shows.
