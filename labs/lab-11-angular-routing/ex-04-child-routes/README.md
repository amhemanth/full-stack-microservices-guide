# Exercise 11.04: Child Routes

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Organize nested UI views using Child Routes.

## 📋 Scenario
The "Product Details" page has sub-sections: "Overview", "Specs", and "Reviews".

## 📝 Requirements
1.  Create 3 sub-components: `ProductOverview`, `ProductSpecs`, `ProductReviews`.
2.  Update the `products/:id` route to have `children` routes.
3.  Add a `<router-outlet>` inside `ProductDetailComponent`.
4.  Add navigation links inside `ProductDetailComponent` to switch between tabs.

## 🚀 Instructions
1.  Generate the sub-components.
2.  Configure the nested routes.
3.  Implement the nested navigation.

## ✅ Verification
- Navigate to `/products/1/specs`.
- Verify that the header (Product Detail) stays, but the content area changes to Specs.
