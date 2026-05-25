# Exercise 12.01: Template-Driven Forms

**Difficulty:** 🟢 Basic

## 🎯 Goal
Create a simple login form using the Template-Driven approach.

## 📋 Scenario
You need a quick login form with "Email" and "Password".

## 📝 Requirements
1.  Import `FormsModule`.
2.  Create a form with two inputs.
3.  Use `[(ngModel)]` to bind inputs to component properties.
4.  Use `(ngSubmit)` to handle form submission.
5.  Disable the submit button if the form is invalid (using `#form="ngForm"`).

## 🚀 Instructions
1.  Create `LoginComponent`.
2.  Add the HTML form.
3.  Bind the data.
4.  Log the form value on submit.

## ✅ Verification
- Type in the inputs -> Verify the component properties update.
- Click Submit -> Verify the log appears.
