# Exercise 12.05: Checkout Wizard

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Build a multi-step wizard using Nested Form Groups.

## 📋 Scenario
A checkout process has 3 steps: "Shipping Address", "Billing Address", and "Payment Details".

## 📝 Requirements
1.  Create a main `FormGroup` called `checkoutForm`.
2.  Add nested groups: `shipping`, `billing`, `payment`.
3.  Create a UI that shows one step at a time.
4.  Validate the current step before allowing "Next".
5.  Submit the entire object at the end.

## 🚀 Instructions
1.  Create `CheckoutComponent`.
2.  Define the complex form structure.
3.  Implement "Next" and "Back" buttons.
4.  Log the final JSON.

## ✅ Verification
- Verify that you cannot proceed if the current step is invalid.
- Verify the final JSON structure matches the form groups.
