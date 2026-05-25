# Exercise 11.07: Lazy Loading

**Difficulty:** 🔴 Expert

## 🎯 Goal
Optimize initial bundle size by lazy loading feature modules (or standalone route files).

## 📋 Scenario
The "Admin" section is large and rarely used. It should not be loaded for regular users.

## 📝 Requirements
1.  Create a separate route file `admin.routes.ts` (or a module if using modules).
2.  In `app.routes.ts`, use `loadChildren` to import the admin routes.
3.  Verify that the chunk is only loaded when navigating to `/admin`.

## 🚀 Instructions
1.  Move Admin components to a separate folder.
2.  Configure the lazy route: `{ path: 'admin', loadComponent: () => import('./admin/admin.component').then(m => m.AdminComponent) }` (for single component) or `loadChildren` for a set of routes.
3.  Build the app and check the output chunks.

## ✅ Verification
- Open Network tab.
- Load the app. Verify "admin" chunk is NOT loaded.
- Click "Admin". Verify the chunk is requested.
