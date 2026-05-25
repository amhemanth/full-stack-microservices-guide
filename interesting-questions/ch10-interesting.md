# Interesting Questions – Chapter 10: Angular Foundations

## Guidance
- Focus on deep reasoning: why, how, failure modes
- Prefer concrete examples and small calculations
- Use Mermaid diagrams to visualize concepts when useful
- Keep answers concise; link to chapters/labs for depth

## Questions

### 1) Why does Angular use dependency injection, and what problems does it solve compared to manual instantiation?

Answer:
- **Manual instantiation problem:** Creating objects directly couples classes; changing dependencies requires modifying all instantiation points
- **DI solution:** Container creates and injects dependencies; loose coupling (depend on interfaces, not implementations)
- **Benefits:** Easier testing (mock dependencies), flexible configuration (swap implementations), cleaner code (no `new` scattered everywhere)
- **Trade-off:** Extra infrastructure (DI container) adds complexity for small projects but saves it for large ones

### 2) What's the difference between a service and a component, and why can't you just put everything in a component?

Answer:
- **Component:** UI-focused, manages template/display, tied to route
- **Service:** Business logic/data, reusable across components, manages state
- **Why separate:** Components should be "dumb" (just display); services are "smart" (logic lives here)
- **Testability:** Component tests verify rendering; service tests verify logic (cleaner, faster)
- **Reusability:** Shared service used by 5 components; change once, affects all

### 3) How does change detection work, and what makes `OnPush` strategy more efficient?

Answer:
- **Default (`ChangeDetectionStrategy.Default`):** Angular checks entire component tree for changes on every event (thorough, expensive)
- **OnPush:** Only check component if inputs changed or event fired in component (efficient, requires immutability)
- **Performance impact:** Default: every keystroke triggers full tree check; OnPush: only affected branches checked
- **Constraint:** OnPush requires immutable patterns (create new objects instead of mutating)

### 4) Why does Angular need zones (NgZone), and what happens if you run heavy operations outside the zone?

Answer:
- **Zone purpose:** Intercepts async operations (setTimeout, promises, etc.); triggers change detection on completion
- **Problem without zones:** Update state in async callback; UI doesn't refresh (didn't know to check for changes)
- **Performance optimization:** Heavy operations outside zone skip change detection; manually trigger when ready
- **Example:** Chart animation in `zone.runOutsideAngular()` prevents expensive change detection each frame

### 5) What's the lifecycle of an Angular component, and what hook would you use for API calls?

Answer:
- **Lifecycle:** `constructor` → `OnInit` → `OnChanges` → `DoCheck` → `AfterViewInit` → `OnDestroy`
- **For API calls:** Use `OnInit`, not `constructor` (constructor is for dependency injection only)
- **Why:** At `OnInit`, component initialized and inputs available; safe to fetch data
- **Cleanup:** Use `OnDestroy` to unsubscribe from observables (prevent memory leaks)

### 6) How do you prevent memory leaks from subscriptions, and why is unsubscribing critical?

Answer:
- **Problem:** Subscribe in component; never unsubscribe → subscription runs forever even after component destroyed
- **Impact:** Memory grows unbounded; old subscriptions consume resources
- **Solutions:** 
  - Unsubscribe manually in `OnDestroy`
  - Use `async` pipe (automatic unsubscribe)
  - Use `takeUntil` operator to complete subscription on component destroy
- **Best practice:** Any subscription → automatic cleanup guaranteed

### 7) Why does Angular use RxJS observables instead of simple promises?

Answer:
- **Promises:** Single value, one-time emission, no cancel
- **Observables:** Multiple values over time, cancellable, lazy evaluation
- **Angular need:** HTTP requests are observables (reusable, cancellable); streams of UI events (continuous emission)
- **Example:** Search input → each keystroke emits event → observable chain filters/debounces → API calls (1 observable, many events)

### 8) What's the purpose of modules in Angular, and when would you create a feature module?

Answer:
- **Module:** Container for components, services, directives organized by feature
- **AppModule:** Root module; imports core infrastructure
- **Feature module:** Dedicated module for feature (users, orders); can be lazy-loaded
- **Benefits:** Organization, lazy loading (load feature only when user navigates there), clear boundaries
- **Example:** UserModule exports UserListComponent; AppModule lazy-loads it at `/users` route

## References
- Chapter: `chapters/part-02-frontend/ch11-angular-foundations.md`
- Lab: `labs/lab-07-angular-nginx/`
- Standards: Angular Documentation (angular.io)
