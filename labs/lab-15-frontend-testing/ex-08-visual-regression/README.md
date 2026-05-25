# Exercise 15.08: Visual Regression Testing

**Difficulty:** 🔴 Expert

## 🎯 Goal
Detect unintended visual changes using screenshot comparison.

## 📋 Scenario
Ensure that the "Product Card" styling doesn't break when you change global CSS.

## 📝 Requirements
1.  Use a tool like Percy, BackstopJS, or Cypress Image Snapshot.
2.  In your E2E test, take a snapshot of the component: `cy.matchImageSnapshot()`.
3.  Run the test to generate the baseline.
4.  Change a CSS property (e.g., button color).
5.  Run the test again and verify it fails.

## 🚀 Instructions
1.  Install the visual testing plugin.
2.  Configure the snapshot command.
3.  Run the baseline and comparison.

## ✅ Verification
- Verify that the test fails when styles change.
- Verify that the diff image highlights the changes.
