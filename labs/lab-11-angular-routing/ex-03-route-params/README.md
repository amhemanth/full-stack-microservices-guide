# Exercise 11.03: Route Parameters

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Pass data to components via URL parameters (e.g., `/products/123`).

## 📋 Scenario
You have a product list. Clicking a product should take you to a details page for that specific product.

## 📝 Requirements
1.  Create `ProductDetailComponent`.
2.  Configure a route `products/:id` pointing to this component.
3.  In `ProductDetailComponent`, inject `ActivatedRoute`.
4.  Subscribe to `route.paramMap` (or use the new `withComponentInputBinding` feature) to get the `id`.
5.  Display the ID on the page.

## 🚀 Instructions
1.  Update `app.routes.ts`.
2.  Update the product list to link to `/products/{{product.id}}`.
3.  Implement the logic to read the ID.

## ✅ Verification
- Click a product.
- Verify the URL changes to `/products/1`.
- Verify the page displays "Product ID: 1".
