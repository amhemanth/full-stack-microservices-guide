# Lab 18 Starter Guide

## 🚦 Outcome Snapshot
- Implement a complete Angular Router configuration with nested routes, lazy modules, guards, resolvers, and preloading.
- Ensure shoppers can browse products, drill into product details, and access the admin portal only when authorized.
- Keep the provided router specs green so you know every navigation scenario behaves correctly.

## ✅ Tasks To Finish
1. **`app.routes.ts`** – Define root routes for home, catalog, product details, login, wildcard redirects, plus child routes for nested layouts.
2. **Lazy Admin Route** – Configure `/admin` to lazy load `admin/admin.routes` and protect it via `canMatch` on `AdminGuard`.
3. **`ProductResolver`** – Fetch the requested product before activating `/products/:id`, handle missing IDs by redirecting back to `/products`.
4. **`AdminGuard`** – Consult `AuthService` to determine if the user has the `admin` role; if not, route to `/login`.
5. **Preloading** – Enable `withPreloading(PreloadAllModules)` inside `app.config.ts` so admin bundles load after bootstrap.
6. **Specs** – Keep an eye on `app.routes.spec.ts` and related guard/resolver specs to confirm every TODO is satisfied.

## 🧪 Run & Test the Starter
```bash
cd labs/lab-18-angular-routing/starter
npm install
npm run start   # http://localhost:4200
npm run test    # router specs watch for regressions
```
- Use the **Log in as Admin** button in the UI to simulate role elevation.
- Browser devtools network tab helps confirm lazy bundle + preloading behavior.

## 🎯 Definition of Done
- `npm run test` passes all router, guard, and resolver specs.
- Navigating to `/products/:id` never flashes empty data and handles invalid IDs gracefully.
- `/admin` only loads after authenticating; unauthorized users bounce to `/login`.
- Refreshing after reaching `/admin` keeps modules loaded thanks to preloading.
- Need more context? Revisit the parent lab README and `../TROUBLESHOOTING.md`.
