# Lab 18 Troubleshooting – Angular Routing & Navigation

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| Navigation to `/products/:id` flashes skeleton then errors | Resolver not returning observable or missing `resolve` provider | Ensure `ProductResolver` returns `Observable<Product | null>` via `of(...).pipe(...)` and is referenced in the route config. |
| Hitting `/products/123` with unknown ID never redirects | Resolver never calls `router.navigate` on error | Inside `catchError`, navigate back to `/products` or `/not-found` and return `of(null)` to stop activation. |
| `/admin` loads even when logged out | Guard not wired to `canMatch` or returns `true` by default | Implement `AdminGuard.canMatch` (or `canActivate`) to read `AuthService.isAdmin()` and return `false` when not authorized. |
| RouterLink clicks reload page | Missing `<base href="/">` or using regular `<a href>` | Use `routerLink` directives and confirm `index.html` contains `<base href="/">`. |
| Lazy route throws “Cannot find module” | Wrong relative path in `loadChildren` import | Use `loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES)` (note the leading `./`). |
| Guards/resolvers not executed | Not provided in root or missing in route definition | Decorate with `@Injectable({ providedIn: 'root' })` and reference them in the `routes` array. |
| Tests fail with `NullInjectorError: Router` | Guard/resolver spec missing `provideRouter` | Check `*.spec.ts` imports—use Angular testing utilities with routers. Starter specs already handle this if untouched. |
