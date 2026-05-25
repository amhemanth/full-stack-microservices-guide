# Lab 17 Starter Guide

## 🚀 Outcome Snapshot
- Finish an Angular 17 storefront that highlights component communication, shared cart state, and reusable UI primitives.
- Apply standalone components, custom directives/pipes, and signal-driven services from Chapter 11.
- Use the included Jasmine specs to prove every interaction works end-to-end.

## ✅ Tasks To Finish
1. **`ProductCardComponent`** – Wire up `@Input()` product data, emit cart events via `@Output()`, and use the provided directive/pipe hooks in the template.
2. **`CartService`** – Implement signal/RxJS powered state so totals update everywhere, including helper selectors for cart count/value.
3. **`ProductListComponent`** – Switch to `ChangeDetectionStrategy.OnPush`, supply a `trackBy` function, and derive view models from the cart service.
4. **`HighlightOnHoverDirective` & `InventoryStatusPipe`** – Complete directive/pipe logic so visual cues render correctly.
5. **Specs** – Keep `npm run test` green by adjusting any failing expectations tied to the TODO items above.

## 🧪 Run & Test the Starter
```bash
cd labs/lab-17-angular-components/starter
npm install
npm run start   # http://localhost:4200
npm run test    # watch tests while you iterate
```
- No environment variables are required.
- Use at least two browser tabs to verify shared cart state updates instantly.

## 🎯 Definition of Done
- `npm run test` passes all specs in `src/app/*.spec.ts`.
- Adding/removing items updates the cart summary immediately.
- Hover states and low-inventory badges render via the directive/pipe.
- Notes/edge cases? See the parent `README.md` plus `../TROUBLESHOOTING.md` if you get stuck.
