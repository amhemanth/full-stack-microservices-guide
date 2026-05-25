# Exercise 15.07: End-to-End Testing with Cypress

**Difficulty:** 🔴 Expert

## 🎯 Goal
Write an E2E test that simulates a real user flow.

## 📋 Scenario
Test the "Login -> Dashboard -> Logout" flow.

## 📝 Requirements
1.  Install Cypress: `npm install cypress --save-dev`.
2.  Open Cypress: `npx cypress open`.
3.  Write a test spec `auth.cy.ts`.
4.  Visit the login page.
5.  Type credentials and click Login.
6.  Assert URL changes to `/dashboard`.
7.  Click Logout.
8.  Assert URL changes back to `/login`.

## 🚀 Instructions
1.  Configure Cypress.
2.  Write the test using `cy.visit`, `cy.get`, `cy.type`, `cy.click`.
3.  Run the test in the Cypress runner.

## ✅ Verification
- Watch the test run in the browser.
- Verify all assertions pass.
