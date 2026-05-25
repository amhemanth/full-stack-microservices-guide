# Exercise 12.06: Dynamic Forms

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Render a form dynamically based on a JSON configuration.

## 📋 Scenario
Your app needs to render different questionnaires based on user role, defined by a backend API.

## 📝 Requirements
1.  Define a `QuestionBase` class and subclasses (`TextboxQuestion`, `DropdownQuestion`).
2.  Create a service that returns a list of questions.
3.  Create a component `DynamicFormComponent` that iterates over the questions and renders the correct input type.
4.  Use `FormGroup` to track the values.

## 🚀 Instructions
1.  Define the metadata classes.
2.  Create the form generation logic (`toFormGroup`).
3.  Render the inputs using `@switch` (or `ngSwitch`).

## ✅ Verification
- Add a new question to the metadata.
- Verify it appears in the form automatically.
