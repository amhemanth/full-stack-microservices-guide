# Interviews – Chapter 10: Angular Foundations

## How to Use This File
- Curate 8 targeted questions for interview preparation
- Provide concise, technically accurate answers with examples
- Where helpful, add Mermaid diagrams for flows
- Link back to chapter sections and labs for hands-on references

## Questions & Answers

### Q1. Explain the purpose of dependency injection in Angular and how it reduces coupling between classes.

- **Answer:** Dependency injection (DI) is a design pattern where objects receive dependencies from external source rather than creating them. This decouples classes: instead of `new UserService()` inside a component, Angular provides `UserService`. Benefits: easy testing (mock UserService), flexible configuration (swap implementations), reduced coupling (depend on interface, not concrete class). A component using injected UserService doesn't care if it's real or mock.

- **Example:**
```typescript
// Without DI: Tight coupling
class UserComponent {
  userService = new UserService(); // Coupled, hard to test
}

// With DI: Loose coupling
class UserComponent {
  constructor(private userService: UserService) {} // Injected, easy to mock
}

// In test:
const mockUserService = { getUsers: () => Promise.resolve([]) };
TestBed.configureTestingModule({
  providers: [{ provide: UserService, useValue: mockUserService }]
});
```

- **References:** `chapters/part-02-frontend/ch11-angular-foundations.md`, Angular Dependency Injection guide

### Q2. Describe the difference between a component and a service. When would you use a service instead of putting logic in a component?

- **Answer:** A component manages UI/template and user interaction; a service handles business logic and data. Components are instantiated per route/usage (can't be shared efficiently); services are singletons (one instance across app). Put logic in service when: it's needed by multiple components, it's independent of UI, it should be testable in isolation, or it's stateful (cache, configuration). This makes components dumb (just display) and services smart (handles complexity).

- **Example:**
```typescript
// ❌ Bad: Logic in component
export class UserListComponent {
  users = [];
  ngOnInit() {
    fetch('/api/users').then(r => r.json()).then(data => this.users = data);
  }
  deleteUser(id: number) {
    fetch(`/api/users/${id}`, { method: 'DELETE' });
  }
}

// ✓ Good: Logic in service
@Injectable()
export class UserService {
  getUsers() { return this.http.get('/api/users'); }
  deleteUser(id: number) { return this.http.delete(`/api/users/${id}`); }
}

@Component({ ... })
export class UserListComponent {
  users = this.userService.getUsers();
  constructor(private userService: UserService) {}
  deleteUser(id: number) { this.userService.deleteUser(id).subscribe(...); }
}
```

- **References:** `chapters/part-02-frontend/ch11-angular-foundations.md`, Angular Best Practices

### Q3. Explain Angular's change detection strategy. What is `OnPush` and why would you use it?

- **Answer:** Change detection determines when Angular updates the view. Default strategy checks entire component tree on every async operation (events, timers, promises). This is thorough but expensive—for large apps with many components, every keystroke triggers massive checks. `ChangeDetectionStrategy.OnPush` only checks a component if its inputs changed or an event fired within it. This is faster but requires immutable patterns: treat data as immutable, create new objects instead of mutating. Use OnPush for performance-critical components (large lists, dashboards).

- **Example:**
```typescript
// Default: checks on every async operation
@Component({
  selector: 'app-user',
  template: `<p>{{ user.name }}</p>`
})
export class UserComponent {
  @Input() user: any;
}

// OnPush: only checks if input changes
@Component({
  selector: 'app-user',
  template: `<p>{{ user.name }}</p>`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserComponent {
  @Input() user: any; // Only checks if input reference changes
}

// Usage: create new object to trigger check
this.user = { ...this.user, name: 'New Name' }; // Triggers check
// NOT: this.user.name = 'New Name'; // Won't trigger check
```

- **Performance impact:** Default strategy in large app (1000 components): 100ms per check; OnPush: 10ms (10x faster)

- **References:** `chapters/part-02-frontend/ch11-angular-foundations.md`, Angular Change Detection

### Q4. Describe Angular's component lifecycle hooks. When would you use `OnInit` vs. `OnChanges` vs. `OnDestroy`?

- **Answer:** Component lifecycle: `constructor` → `OnInit` → `OnChanges` → `DoCheck` → `AfterViewInit` → `OnDestroy`. Use `OnInit` to initialize component (fetch data, setup timers)—not `constructor` which is for DI only. Use `OnChanges` when inputs change (detect and react to input changes). Use `OnDestroy` for cleanup (unsubscribe, clear timers, release resources). Critical: subscribing without cleanup in `OnDestroy` causes memory leaks.

- **Example:**
```typescript
@Component({ ... })
export class UserDetailComponent implements OnInit, OnChanges, OnDestroy {
  @Input() userId: number;
  user: User;
  private subscription: Subscription;

  constructor(private userService: UserService) {} // DI only

  ngOnInit() {
    // Initialize component
    this.loadUser();
  }

  ngOnChanges(changes: SimpleChanges) {
    // React to input changes
    if (changes['userId']) {
      this.loadUser();
    }
  }

  ngOnDestroy() {
    // Cleanup
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  private loadUser() {
    this.subscription = this.userService.getUser(this.userId).subscribe(u => this.user = u);
  }
}
```

- **References:** `chapters/part-02-frontend/ch11-angular-foundations.md`, Angular Lifecycle Hooks

### Q5. Explain how to prevent memory leaks from RxJS subscriptions. What are the best practices?

- **Answer:** Subscriptions persist after component destroy if not unsubscribed, causing memory leaks. Three approaches: (1) Unsubscribe manually in `OnDestroy` (verbose, easy to forget), (2) Use `async` pipe (automatic cleanup), (3) Use `takeUntil` operator with destroy subject (elegant, reusable). Async pipe is simplest for templates; takeUntil best for component logic where subscription result needed.

- **Example:**
```typescript
// ❌ Memory leak: never unsubscribes
this.userService.getUsers().subscribe(users => this.users = users);

// ✓ Option 1: Manual unsubscribe
private subscription: Subscription;
ngOnInit() {
  this.subscription = this.userService.getUsers().subscribe(users => this.users = users);
}
ngOnDestroy() {
  this.subscription.unsubscribe();
}

// ✓ Option 2: Async pipe (automatic cleanup)
users$ = this.userService.getUsers();
// In template: {{ users$ | async | json }}

// ✓ Option 3: takeUntil (elegant)
private destroy$ = new Subject<void>();
ngOnInit() {
  this.userService.getUsers()
    .pipe(takeUntil(this.destroy$))
    .subscribe(users => this.users = users);
}
ngOnDestroy() {
  this.destroy$.next();
  this.destroy$.complete();
}
```

- **Best practice:** Use async pipe in templates; takeUntil in component logic.

- **References:** `chapters/part-02-frontend/ch11-angular-foundations.md`, RxJS Subscription Management

### Q6. Why does Angular use RxJS observables instead of promises? What advantages do observables provide?

- **Answer:** Promises resolve once with single value; observables emit multiple values over time and are cancellable. HTTP requests in Angular are observables because: they can be cancelled (if user navigates away before response), they're composable (chain multiple operations), they're lazy (don't execute until subscribed). Search input streams show the difference: each keystroke is event; observable processes stream, debounces (wait 300ms for pause), filters (only unique terms), makes API calls (one per unique term). Promises can't model this efficiently.

- **Example:**
```typescript
// Promise: single value, no cancel
function getUser(id: number): Promise<User> {
  return fetch(`/api/users/${id}`).then(r => r.json());
}

// Observable: multiple values, cancellable
function getUsers(): Observable<User[]> {
  return this.http.get<User[]>('/api/users');
}

// Search with observable: process stream of keystrokes
searchResults$ = this.searchInput$.pipe(
  debounceTime(300), // Wait 300ms after user stops typing
  distinctUntilChanged(), // Only if search term changed
  switchMap(term => this.userService.search(term)), // Cancel previous search
  takeUntil(this.destroy$) // Cleanup on destroy
);

// Promise can't cleanly express this pipeline
```

- **References:** `chapters/part-02-frontend/ch11-angular-foundations.md`, RxJS Documentation

### Q7. Explain Angular modules and feature modules. How would you organize a large application?

- **Answer:** A module is container for related components, services, directives. `AppModule` is root; feature modules organize by feature (users, orders, products). Large apps should have: `AppModule` (core, routing), multiple feature modules (one per major feature), shared module (reusable components). Feature modules can be lazy-loaded (loaded only when user navigates there), reducing initial bundle size. This organization keeps codebase scalable: clear boundaries, easy to find related code, supports multiple teams.

- **Example:**
```typescript
// Feature module structure
@NgModule({
  declarations: [UserListComponent, UserDetailComponent],
  imports: [CommonModule, UserRoutingModule],
  providers: [UserService]
})
export class UserModule { }

// Lazy load in app routing
const routes: Routes = [
  { path: 'users', loadChildren: () => import('./users/user.module').then(m => m.UserModule) }
];

// App module
@NgModule({
  imports: [BrowserModule, AppRoutingModule],
  declarations: [AppComponent],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

- **Organization for large app:**
  - `app/core/` - Singleton services, guards, interceptors (loaded once)
  - `app/shared/` - Reusable components, pipes, directives (used by multiple features)
  - `app/features/` - Feature modules (users, orders, products)
  - Lazy-load features at routes for optimal performance

- **References:** `chapters/part-02-frontend/ch11-angular-foundations.md`, Angular Module Guide

### Q8. Walk through how you would approach debugging a change detection issue where the view doesn't update after data changes.

- **Answer:** Change detection issues typically fall into three categories: (1) Angular doesn't know about change, (2) Change detection disabled, (3) Async operation outside zone. Debug process: (1) Check if data is immutable (OnPush requires new object reference), (2) Verify component in change detection tree (not detached), (3) Check if update in async operation (setTimeout, promise—may not trigger check), (4) Use `ChangeDetectorRef.detectChanges()` manual trigger if necessary, (5) Check browser console for errors. Root cause often immutability (OnPush) or async operation outside Angular zone.

- **Debugging example:**
```typescript
// Problem: view doesn't update after push
export class UserListComponent implements OnInit {
  users: User[] = [];
  
  addUser(user: User) {
    this.users.push(user); // ❌ Mutation, no reference change
    // View doesn't update
  }
}

// Solution: create new array
addUser(user: User) {
  this.users = [...this.users, user]; // ✓ New reference, triggers check
}

// If in async operation:
addUserAsync(user: User) {
  setTimeout(() => {
    this.users.push(user); // Outside Angular zone, may not detect
    // Solution: manually trigger
    this.cdr.detectChanges();
  }, 1000);
}
```

- **Debugging tools:** Angular DevTools browser extension shows change detection runs; console.log in ngOnInit/ngOnChanges to verify hooks fire.

- **References:** `chapters/part-02-frontend/ch11-angular-foundations.md`, Angular Change Detection Guide

## Rapid-Fire Checks

**Definitions:**
- **Service:** Reusable class with business logic; injected into components
- **Dependency injection:** Pattern where objects receive dependencies rather than creating them
- **Change detection:** Process Angular uses to determine if view needs updating
- **OnPush strategy:** Change detection only on input change or component event
- **Observable:** RxJS object that emits values over time
- **Subscription:** Connection to observable; receives emitted values
- **Lazy loading:** Module loaded only when route accessed, not on app startup
- **Module:** Container for related components, services, directives

**Trade-offs:**
- **Default vs. OnPush change detection:** Default is safe but slow; OnPush fast but requires immutability
- **Unsubscribe vs. async pipe:** Manual unsubscribe needed for logic; async pipe for templates
- **Feature module vs. AppModule:** Feature modules organize code, enable lazy loading; AppModule for bootstrapping

**Pitfalls:**
1. Subscribing in ngOnInit but not unsubscribing in ngOnDestroy—memory leaks
2. Mutating objects with OnPush strategy—view doesn't update (create new object)
3. Putting all logic in component instead of service—harder to test, less reusable
4. Using promises instead of observables for streams—can't express complex pipelines

## Cross-Links
- **Related chapters:** `ch10-typescript-essentials.md` (types for DI), `ch12-angular-routing.md` (routing with modules), `ch15-http-api-integration.md` (services for API)
- **Related labs:** `lab-07-angular-nginx/` (full Angular app), `lab-16-integration/` (multiple features)
- **Online resources:** Angular Documentation (angular.io), RxJS Documentation (rxjs.dev)
