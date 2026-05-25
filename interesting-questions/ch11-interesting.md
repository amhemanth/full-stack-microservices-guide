# Interesting Questions – Chapter 11: Angular Routing & Navigation

## Guidance
- Focus on deep reasoning: why, how, failure modes
- Prefer concrete examples and small calculations
- Use Mermaid diagrams to visualize concepts when useful
- Keep answers concise; link to chapters/labs for depth

## Questions

### 1) Why is lazy loading critical for large Angular applications?

Answer:
- **Problem:** Load all code upfront; initial bundle bloats (500KB+); users wait 10+ seconds before app interactive
- **Lazy loading solution:** Bundle split by feature; load only code for current route; other features load on-demand
- **Performance impact:** Initial load 50KB → interactive in 1s; navigating to users feature loads 50KB async (doesn't block)
- **Scale:** 100KB initial vs 500KB monolithic = 5x faster startup; matters for mobile users on slow networks

### 2) How do route guards prevent unauthorized access?

Answer:
- **Guards:** Functions that determine if route can be activated/deactivated
- **CanActivate:** Check if user logged in before allowing access (redirect to login if not)
- **CanDeactivate:** Prompt user if they have unsaved changes ("Are you sure you want to leave?")
- **Guards chain:** Can combine multiple guards; all must pass
- **Example:** Only logged-in users access `/admin`; anonymous redirected to `/login`

### 3) What's the difference between child routes and feature modules?

Answer:
- **Child routes:** Sub-routes under parent route (`/users/:id/orders` is child of `/users`)
- **Feature modules:** Modules containing components; can be lazy-loaded as a unit
- **Common pattern:** Feature module has feature routes, including child routes
- **Organization:** Large feature (orders) becomes module with child routes (list, detail, edit)

### 4) How do route resolvers help with data loading strategies?

Answer:
- **Problem:** Navigate to `/users/123`; component tries to render before data loads; screen flickers (empty then populated)
- **Resolver solution:** Load data before activating route; by the time component renders, data ready
- **Implementation:** Implement `Resolve` interface; return observable of data; router waits for observable to complete
- **Benefit:** Better UX (no flickering); simpler component (data guaranteed available)

### 5) Why preload certain routes while lazy loading others?

Answer:
- **Lazy loading:** Default; load when needed (fast initial load)
- **Preloading:** Load in background after app starts (balance: initial load fast, quick navigation later)
- **Strategy:** Preload likely-to-visit routes (dashboard, user profile); lazy load infrequent routes (admin panel)
- **Custom preloading:** Custom strategy can preload based on route data or user behavior
- **Example:** Preload `/users` (common), lazy load `/admin` (infrequent)

### 6) How does the router manage browser history without page reloads?

Answer:
- **History API:** Browser History API allows changing URL without reload
- **Router intercepts:** Router listens to route changes; updates URL via `history.pushState()`
- **Back/forward:** Browser back button triggers router to reload previous component (no full page reload)
- **Deep linking:** Users can share URLs; router restores exact state from URL

### 7) What patterns prevent accidental data loss during navigation?

Answer:
- **Unsaved changes:** User edits form, clicks navigate → data lost
- **CanDeactivate guard:** Detects unsaved changes; prompts "Save changes before leaving?"
- **Implementation:** Component tracks dirty state; guard checks before allowing exit
- **UX:** Prevents user frustration; makes app feel reliable

### 8) How does route state management improve debugging?

Answer:
- **Router state:** Current route, parameters, query params, data
- **Debugging value:** Know exactly where in app; replay user's navigation path (user says "app crashed on orders page")
- **Integration:** Store router state in store (NgRx); can replay entire app state including navigation
- **Example:** User reports bug on `/orders/123?sort=date`; can reproduce exactly from router state

## References
- Chapter: `chapters/part-02-frontend/ch12-angular-routing.md`
- Lab: `labs/lab-07-angular-nginx/`
- Standards: Angular Router Documentation (angular.io)
