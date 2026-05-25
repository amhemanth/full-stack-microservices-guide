# Exercise 11.06: Route Resolvers

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Pre-fetch data before a route is activated to prevent UI flickering.

## 📋 Scenario
The "Product Details" page flickers because it loads data *after* the component initializes. You want to load it *before* navigation completes.

## 📝 Requirements
1.  Create a resolver function `productResolver`.
2.  It should fetch product data (simulate with a delay).
3.  Attach the resolver to the `products/:id` route using `resolve: { product: productResolver }`.
4.  In the component, read the data from `ActivatedRoute.snapshot.data['product']`.

## 🚀 Instructions
1.  Implement the resolver.
2.  Update the route config.
3.  Update the component to use the resolved data.

## ✅ Verification
- Navigate to the product page.
- Verify that the page waits (shows a loading bar if configured) until data is ready, then renders instantly with data.
