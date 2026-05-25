# Exercise 12.08: Form Architecture

**Difficulty:** 🔴 Expert

## 🎯 Goal
Decouple form logic from the component using a "Form Presenter" pattern.

## 📋 Scenario
Your "User Profile" component is becoming too large. You want to separate the form definition and validation logic.

## 📝 Requirements
1.  Create a `UserProfileFormService` (or a non-injected class).
2.  Move the `FormGroup` creation and validation logic there.
3.  Expose methods like `getForm()`, `save()`, `reset()`.
4.  Inject/Instantiate this service in the component.

## 🚀 Instructions
1.  Refactor an existing complex form.
2.  Move logic to the service.
3.  Ensure the component only handles UI events and calls the service.

## ✅ Verification
- Verify the component code is cleaner.
- Verify the form still works as expected.
