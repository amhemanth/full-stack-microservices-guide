# Lab 18 Solution Guide

## ✅ What This Solution Delivers
- Complete router table with top-level, child, parameterized, and wildcard routes wired to standalone components.
- Lazy loaded admin module guarded by `AdminGuard` plus `canMatch` logic that honors the simulated auth service.
- `ProductResolver` that preloads catalog data, handles 404-style fallbacks, and keeps the detail screen flicker-free.
- App configuration that enables `PreloadAllModules`, custom error handling, and the provided router tests.

## ▶️ How To Run It
```bash
cd labs/lab-18-angular-routing/solution
npm install
npm run start   # http://localhost:4200
npm run test    # ensures guards/resolvers/routes stay green
```
- Toggle the **Log in as Admin** button to experience both success and failure flows.
- Use browser devtools to verify the lazy admin chunk downloads right after initial navigation.

## 🔍 Things to Compare Against Your Attempt
- `src/app/app.routes.ts` for route ordering, redirect strategy, and lazy module syntax.
- `src/app/admin.guard.ts` for how the mock `AuthService` is consumed plus testable branching.
- `src/app/product.resolver.ts` for resolver return types and error redirection with the Router.
- `src/app/app.config.ts` showing how preloading and router features are enabled in `ApplicationConfig`.

## 🧭 Next Exploration Ideas
- Swap the in-memory catalog with HTTP resolvers (combine `inject(HttpClient)` inside the resolver).
- Add feature-based preloading (custom strategy) and compare bundle behavior.
- Introduce route-level animations or progress indicators triggered from the resolver/guard lifecycle hooks.
