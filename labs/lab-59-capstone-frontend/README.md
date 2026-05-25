# Lab 59: Capstone Frontend (Angular)

## 🛍️ Scenario
You are building the customer-facing storefront for "TechGear". This is a Single Page Application (SPA) built with **Angular 16+** that interacts with the .NET Web API you built in Lab 56/58.

## 🎯 Objectives
1.  **Architecture:** Structure the Angular app using Feature Modules (or Standalone Components).
2.  **API Integration:** Create typed services to consume the Backend API.
3.  **State Management:** Use Signals (or RxJS BehaviorSubjects) for cart management.
4.  **Authentication:** Implement an OIDC Interceptor for secure API calls.

## 🛠️ Prerequisites
*   Node.js (LTS)
*   Angular CLI (`npm install -g @angular/cli`)
*   VS Code

## 🚀 Exercises

### Exercise 1: Project Structure
The starter project is set up with the following structure:
```
src/
  app/
    core/           # Singleton services, interceptors, guards
    shared/         # Reusable UI components (Buttons, Cards)
    features/
      catalog/      # Product listing & details
      cart/         # Shopping cart & checkout
      auth/         # Login/Register
```
**Task:** Explore the `core` folder and register the `ApiInterceptor`.

### Exercise 2: The Catalog Feature
1.  Open `features/catalog/product-list.component.ts`.
2.  Inject the `CatalogService`.
3.  Use `toSignal` (or `async` pipe) to display the list of products from the API.
4.  **Challenge:** Implement client-side filtering by category.

### Exercise 3: Shopping Cart State
1.  Open `core/services/cart.service.ts`.
2.  Implement a Signal: `cartItems = signal<CartItem[]>([]);`
3.  Create an `addToCart(product: Product)` method that updates the signal.
4.  Display the cart count in the `NavbarComponent`.

### Exercise 4: Checkout Integration
1.  Create a `CheckoutComponent`.
2.  On submit, send the cart payload to `POST /api/orders`.
3.  Handle success (clear cart, show toast) and failure (show error).

## 📚 Resources
*   [Angular Signals Guide](https://angular.io/guide/signals)
*   [Angular Style Guide](https://angular.io/guide/styleguide)
