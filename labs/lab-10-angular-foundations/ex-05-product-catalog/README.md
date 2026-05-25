# Exercise 10.05: Product Catalog

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Build a feature-rich "Product Catalog" component that combines Signals, Inputs, and Control Flow.

## 📋 Scenario
You are building the main shopping page. It needs filtering and sorting.

## 📝 Requirements
1.  **Data**: A list of products `{ id, name, price, category }`.
2.  **Signals**:
    - `searchQuery`: Writable signal for the text input.
    - `categoryFilter`: Writable signal for the dropdown.
    - `filteredProducts`: Computed signal that filters the list based on query and category.
3.  **UI**:
    - Search bar (bind to `searchQuery`).
    - Category dropdown.
    - Grid of product cards (using `@for`).

## 🚀 Instructions
1.  Create `ProductCatalogComponent`.
2.  Implement the signals.
3.  Use `ngModel` (requires `FormsModule`) or event binding to update signals.
4.  Display the `filteredProducts` in the template.

## ✅ Verification
- Type in the search bar -> List updates immediately.
- Change category -> List updates immediately.
