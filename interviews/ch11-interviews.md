# Interviews – Chapter 11: Angular Routing & Navigation

## How to Use This File
- Curate 8 targeted questions for interview preparation
- Provide concise, technically accurate answers with examples
- Where helpful, add Mermaid diagrams for flows
- Link back to chapter sections and labs for hands-on references

## Questions & Answers

### Q1. Explain lazy loading in Angular and why it's crucial for large applications.

- **Answer:** Lazy loading defers loading of feature modules until user navigates to that route. Instead of bundling entire app (500KB) into single file, split into features (50KB initial + 50KB per feature on demand). Example: user loads app, gets core bundle (50KB); navigates to orders, loads orders module (50KB). Benefits: Initial load much faster, users on slow connections happy, bundle size manageable. Implementation: Use `loadChildren` in route config pointing to feature module path. Webpack automatically code-splits at these boundaries.

- **Example:**
```typescript
const routes: Routes = [
  { path: '', component: HomeComponent },
  { 
    path: 'admin', 
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule) 
  }
];
// Initial bundle: 50KB (home only)
// Navigate to /admin: Load admin module (50KB) asynchronously
```

- **References:** `chapters/part-02-frontend/ch12-angular-routing.md`, Angular Lazy Loading Guide

### Q2. What are route guards and how would you implement CanActivate and CanDeactivate?

- **Answer:** Route guards control access to routes. `CanActivate` prevents route activation if condition fails (e.g., user not logged in). `CanDeactivate` prevents route deactivation if condition fails (e.g., form has unsaved changes). Guards are services implementing specific interfaces; return boolean or Observable<boolean>. Chain multiple guards; all must pass. Useful for authorization, unsaved-changes prompts, data preloading.

- **Example:**
```typescript
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}
  
  canActivate(): Observable<boolean> {
    return this.authService.isLoggedIn().pipe(
      map(isLoggedIn => {
        if (!isLoggedIn) {
          this.router.navigate(['/login']);
          return false;
        }
        return true;
      })
    );
  }
}

@Injectable()
export class UnsavedChangesGuard implements CanDeactivate {
  canDeactivate(component: any): boolean {
    if (component.hasUnsavedChanges()) {
      return confirm('You have unsaved changes. Continue?');
    }
    return true;
  }
}

// In routing:
const routes: Routes = [
  { path: 'admin', component: AdminComponent, canActivate: [AuthGuard] },
  { path: 'edit', component: EditComponent, canDeactivate: [UnsavedChangesGuard] }
];
```

- **References:** `chapters/part-02-frontend/ch12-angular-routing.md`, Angular Router Guards

### Q3. Describe the relationship between feature modules and routing. How would you structure a large application?

- **Answer:** Feature modules encapsulate related routes and components. Each feature module has its own routing module defining child routes. Large apps organized as: `AppModule` (shell, core routing), multiple feature modules (users, orders, admin), shared module (reusable components). Feature routing nested under main route (e.g., `/users/list`, `/users/123/edit` under UserModule). This enables lazy loading and clear code organization: change user feature doesn't touch other features.

- **Example:**
```typescript
// users/users-routing.module.ts
const routes: Routes = [
  { path: '', component: UserListComponent },
  { path: ':id', component: UserDetailComponent }
];

// app-routing.module.ts
const routes: Routes = [
  { 
    path: 'users', 
    loadChildren: () => import('./users/users.module').then(m => m.UsersModule) 
  }
];
// Routes become: /users (list), /users/123 (detail)
```

- **References:** `chapters/part-02-frontend/ch12-angular-routing.md`, Angular Module Organization

### Q4. How do route resolvers work, and when would you use one instead of loading data in components?

- **Answer:** Route resolvers pre-load data before activating route. Implement `Resolve` interface, return Observable of data, router waits for completion. Advantages: component guaranteed data available at init (no empty state), smoother UX (no flicker), simpler component code. Trade-off: slower initial route transition (wait for data). Use resolvers for required data (user detail page needs user); don't use for optional data (search results can load after view).

- **Example:**
```typescript
@Injectable()
export class UserResolver implements Resolve {
  constructor(private userService: UserService) {}
  
  resolve(route: ActivatedRouteSnapshot): Observable {
    const userId = route.paramMap.get('id');
    return this.userService.getUser(userId);
  }
}

// In route:
{ path: ':id', component: UserDetailComponent, resolve: { user: UserResolver } }

// In component:
constructor(private activatedRoute: ActivatedRoute) {
  this.user = this.activatedRoute.snapshot.data['user']; // Guaranteed available
}
```

- **References:** `chapters/part-02-frontend/ch12-angular-routing.md`, Angular Resolvers

### Q5. Explain route preloading strategies. When would you preload a route versus lazy loading?

- **Answer:** Preloading loads modules in background after app starts. Lazy loading loads on-demand. Strategy: preload frequently-accessed routes (user dashboard, profile), lazy load infrequent (admin, settings). Angular provides built-in preloading strategies (PreloadAllModules, NoPreloading) and custom strategies. Custom strategy can use route metadata: `{ path: 'admin', loadChildren: ..., data: { preload: false } }` to explicitly control.

- **Strategy comparison:**
```typescript
// NoPreloading: Default, lazy load everything
// PreloadAllModules: Preload all modules (defeats lazy loading benefit)
// Custom: Preload based on route metadata

@Injectable()
export class CustomPreloadingStrategy implements PreloadingStrategy {
  preload(route: Route, load: () => Observable): Observable {
    return route.data?.['preload'] ? load() : of(null);
  }
}

// Usage:
const routes: Routes = [
  { path: 'users', loadChildren: ..., data: { preload: true } }, // Preload
  { path: 'admin', loadChildren: ..., data: { preload: false } } // Lazy load
];
```

- **References:** `chapters/part-02-frontend/ch12-angular-routing.md`, Angular Preloading Strategy

### Q6. How does the browser History API work, and how does the Angular router use it for navigation without page reloads?

- **Answer:** History API (`pushState`, `replaceState`) allows changing URL without page reload. Angular router listens to navigation events, calls `history.pushState()` to update URL, renders new component. Back/forward buttons trigger router (not browser), which loads previous component state. This enables SPA (Single Page App) pattern: URLs reflect state, browser history works, deep linking works (can share/bookmark URLs).

- **Example:**
```typescript
// Navigate to /users/123
this.router.navigate(['/users', 123]);
// Internally: history.pushState(null, '', '/users/123')
// Browser URL updates, component changes, no page reload

// Back button: triggers router to navigate to previous state
// Forward button: triggers router to navigate to next state
```

- **References:** `chapters/part-02-frontend/ch12-angular-routing.md`, MDN History API

### Q7. How would you prevent accidental data loss when users navigate away with unsaved changes?

- **Answer:** Use `CanDeactivate` guard to prompt user before leaving. Guard detects unsaved changes in component and blocks navigation if true, prompts "Save changes before leaving?". Component tracks dirty state (form touched + changed values). If user confirms, discard changes and navigate; if cancel, stay on page. This is standard pattern preventing user frustration.

- **Example:**
```typescript
@Injectable()
export class UnsavedChangesGuard implements CanDeactivate<any> {
  canDeactivate(component: any): Observable<boolean> {
    if (component.isDirty()) {
      return of(confirm('You have unsaved changes. Continue?'));
    }
    return of(true);
  }
}

@Component({ ... })
export class EditComponent {
  form: FormGroup;
  
  isDirty(): boolean {
    return this.form.dirty && this.form.touched;
  }
}

// In routing:
{ path: 'edit', component: EditComponent, canDeactivate: [UnsavedChangesGuard] }
```

- **References:** `chapters/part-02-frontend/ch12-angular-routing.md`, Angular Unsaved Changes Guard

### Q8. How can you use router state for debugging and reproducing user actions?

- **Answer:** Router state contains current route, parameters, query params, data. Logging router state enables replaying exact user path. For example, user reports bug in `/orders/123?sort=date&page=2`; save router state, can reproduce. In state management store (NgRx), router state is part of app state, enabling time-travel debugging and session replay.

- **Example:**
```typescript
// Log router state for debugging
this.router.events.pipe(
  filter(e => e instanceof NavigationEnd),
  tap(e => console.log('Router state:', this.router.routerState))
).subscribe();

// In NgRx, router state in store
const route = selectRouteState(state);
// Can replay: user was at /users?sort=name, navigate back to exact state
```

- **References:** `chapters/part-02-frontend/ch12-angular-routing.md`, Angular Router State

## Rapid-Fire Checks

**Definitions:**
- **Lazy loading:** Module loaded on-demand when route accessed, not at startup
- **Route guard:** Service that controls route activation/deactivation
- **CanActivate:** Guard preventing route activation
- **CanDeactivate:** Guard preventing route deactivation
- **Feature module:** Module encapsulating related components and routes
- **Route resolver:** Service pre-loading data before route activation
- **Router state:** Current route information (params, query, data)
- **Preloading:** Loading modules in background after app starts

**Trade-offs:**
- **Lazy vs. eager loading:** Lazy = faster startup, slower navigation; eager = slower startup, fast navigation
- **Resolver vs. component loading:** Resolver = guaranteed data, slower route transition; component = faster transition, loading state needed
- **Preloading strategy:** PreloadAll = fast navigation but slower startup; Custom = balance based on user patterns

**Pitfalls:**
1. Lazy loading everything—hurts navigation performance; preload critical modules
2. Forgetting guard on admin routes—security risk; always guard sensitive areas
3. Resolver on optional data—blocks route unnecessarily; use in component for optional
4. Not handling unsaved changes—user frustration; always use CanDeactivate for editable forms

## Cross-Links
- **Related chapters:** `ch11-angular-foundations.md` (modules), `ch14-state-management.md` (router in state)
- **Related labs:** `lab-07-angular-nginx/` (full routing example)
- **Online resources:** Angular Router Documentation (angular.io), Angular Route Guards
