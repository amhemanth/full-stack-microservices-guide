# Lab 17 Solution Guide

## ✅ What This Solution Delivers
- Fully wired standalone component tree where `ProductCardComponent` emits cart events and consumes directive/pipe helpers.
- `CartService` exposes computed signals for totals/counts so every component shares reactive state without manual subscriptions.
- `ProductListComponent` uses `ChangeDetectionStrategy.OnPush`, `trackById`, and memoized view models to keep the UI snappy.
- Custom `HighlightOnHoverDirective` and `InventoryStatusPipe` showcase how to encapsulate styling logic.

## ▶️ How To Run It
```bash
cd labs/lab-17-angular-components/solution
npm install
npm run start   # http://localhost:4200
npm run test    # confirms parity with the reference implementation
```
- No secrets or special environment variables are required.
- Use the mock catalog to exercise low-inventory, add/remove, and totals behavior.

## 🔍 Things to Compare Against Your Attempt
- `src/app/services/cart.service.ts` for the signal helpers and memoized selectors.
- `src/app/components/product-list/product-list.component.ts` for the `trackById` logic and computed view models.
- Directive + pipe files for concise, testable transformations.
- Specs under `src/app/**/*.spec.ts` for examples of interacting with signals + DOM events.

## 🧭 Next Exploration Ideas
- Swap the in-memory catalog with HTTP calls and keep the signal-based store.
- Add optimistic UI updates plus skeleton loaders for slow responses.
- Experiment with Angular's new `input()`/`output()` decorators and compare ergonomics.
