# Interviews – Chapter 13: State Management with RxJS

## How to Use This File
- 8 targeted questions for interview preparation
- Concise, technically accurate answers with examples
- Link to related chapters and labs

## Questions & Answers

### Q1. Why use a state management library like NgRx instead of just using services?

- **Answer:** Services work for small apps but don't scale. With 10+ components sharing data via services, mutations happen unpredictably—which service changed what? With NgRx: single source of truth, all changes through actions, predictable flow. Enables time-travel debugging (replay actions), better testing (mock store), better performance (selectors prevent unnecessary updates). Cost: boilerplate (actions, reducers, effects); worth it for complex apps.

- **Example:**
```typescript
// Service approach: unpredictable
@Injectable()
export class UserService {
  users = [];
  addUser(user) { this.users.push(user); } // Mutation, hard to track
}

// NgRx approach: predictable
@Component({ ... })
export class UserListComponent {
  users$ = this.store.select(selectUsers); // Observable, traceable
  constructor(private store: Store) {}
  
  addUser(user) {
    this.store.dispatch(new AddUserAction(user)); // Explicit action
  }
}

// Reducer
export const usersReducer = createReducer(
  initialState,
  on(addUser, (state, { user }) => [...state, user]) // Immutable
);
```

- **References:** `chapters/part-02-frontend/ch14-state-management.md`, NgRx Documentation

### Q2. How do observables enable reactive data flow compared to imperative updates?

- **Answer:** Reactive: component subscribes to data; when state changes, all subscribers notified automatically. Imperative: component asks "did data change?", polls repeatedly. Reactive is push-based (efficient), imperative is pull-based (wasteful). RxJS operators enable composition: map (transform data), filter (select subset), combineLatest (wait for multiple).

- **Example:**
```typescript
// Imperative: poll for updates
setInterval(() => {
  this.users = this.userService.getUsers(); // Keep asking
}, 5000);

// Reactive: subscribe and observe
this.users$ = this.userService.users$; // Notified on change
this.searchResults$ = this.searchTerm$.pipe(
  debounceTime(300),
  switchMap(term => this.searchService.search(term))
); // Composed operators
```

- **References:** `chapters/part-02-frontend/ch14-state-management.md`, RxJS Documentation

### Q3. What does immutability mean in state management and why is it important?

- **Answer:** Immutability: state never mutated; new state created on each change. Benefits: (1) Predictable—state can't surprise (doesn't change unexpectedly), (2) Efficient—detect changes by reference equality (old === new? no change), (3) Time-travel—remember all previous states, (4) Testable—no side effects. Cost: More objects created, more GC; mitigated with structural sharing (only changed parts replaced).

- **Example:**
```typescript
// Mutable (problematic)
state = { user: { name: 'Alice' } };
state.user.name = 'Bob'; // Changed, but reference same

// Immutable (good)
state = { user: { name: 'Alice' } };
state = { ...state, user: { ...state.user, name: 'Bob' } }; // New objects
```

- **References:** `chapters/part-02-frontend/ch14-state-management.md`

### Q4. How does unidirectional data flow improve debugging compared to two-way binding?

- **Answer:** Unidirectional: User action → dispatch action → reducer updates state → component subscribes, view updates. Flow is clear, traceable. Two-way binding (ngModel): change in template → updates component → updates service; no clear flow, hard to trace where change originated. With unidirectional, bug means: (1) action not dispatched, (2) reducer wrong, or (3) component not subscribed. Easier to isolate.

- **Example:**
```typescript
// Two-way binding: flow unclear
<input [(ngModel)]="user.name"> <!-- Changes component and service -->

// Unidirectional: flow clear
<input (change)="updateName($event)"> <!-- Dispatches action -->
// Component
updateName(value) { this.store.dispatch(updateUserName({name: value})); }
// Reducer updates state → view recomputes
```

- **References:** `chapters/part-02-frontend/ch14-state-management.md`

### Q5. How do you decide when state should live in components versus global store?

- **Answer:** Component state: UI state (menu open/closed, form state, loading flag), component-specific data. Global store: Shared data (current user, items for multiple components), business state. Rule: if 2+ components need data, it belongs in store. Otherwise, component-local is fine (less boilerplate). Example: dropdown open/closed → component (only affects that component); user profile → store (needed by nav, sidebar, profile page).

- **Example:**
```typescript
// Component state: local
@Component({ ... })
export class MenuComponent {
  isOpen = false;
  toggleMenu() { this.isOpen = !this.isOpen; } // Only this component cares
}

// Global state: store
export class AppComponent {
  user$ = this.store.select(selectCurrentUser); // Needed everywhere
}
```

- **References:** `chapters/part-02-frontend/ch14-state-management.md`

### Q6. What patterns prevent mutations of shared state in store?

- **Answer:** Pattern 1: Immutability—always create new objects. Pattern 2: Reducers—pure functions, no mutations. Pattern 3: Structural sharing—nested objects replaced only at changed level (efficient). Pattern 4: Tools enforce—NgRx prevents mutations at compile time (state is readonly). Pattern 5: Testing—test reducer outputs new state, not mutating input.

- **Example:**
```typescript
// ❌ Mutation (bad)
reducer: (state, action) => {
  state.users.push(action.user); // Mutates array
  return state; // Same reference
}

// ✓ Immutable (good)
reducer: (state, action) => {
  return { ...state, users: [...state.users, action.user] }; // New objects
}
```

- **References:** `chapters/part-02-frontend/ch14-state-management.md`

### Q7. How do selectors optimize performance in large applications?

- **Answer:** Selectors are pure functions selecting state slices. Memoization: if input unchanged, return cached result. Without selectors: component subscribes to entire state → entire state change → component re-renders. With selectors: component subscribes to specific slice → other parts change → selector returns cache → no re-render. In app with 100 components: selectors prevent 90% of unnecessary renders.

- **Example:**
```typescript
// Without selectors: re-render on any state change
users$ = this.store.pipe(map(state => state)); // Entire state

// With selectors: only re-render on users change
users$ = this.store.select(selectUsers); // Only users slice
// selectUsers memoized: if users unchanged, returns cached observable
```

- **References:** `chapters/part-02-frontend/ch14-state-management.md`, NgRx Selectors

### Q8. What's the trade-off between ease-of-use and predictability in state management?

- **Answer:** Simple approaches (services): easy to understand, less boilerplate, faster startup. Predictable approaches (NgRx): more boilerplate (actions, reducers, effects), more learning curve, but state changes traceable and debuggable. Sweet spot: use state library for complex apps with multiple teams; services for small apps. Team should understand RxJS and Redux to make it worth the boilerplate.

- **Recommendation:** Architect for growth—start simple, migrate to NgRx when complexity warrants (when debugging becomes hard).

- **References:** `chapters/part-02-frontend/ch14-state-management.md`, Architecture Decision Records

## Rapid-Fire Checks

**Definitions:**
- **State:** Application data (users, settings, UI state)
- **Action:** Event describing state change (UserAdded, UserDeleted)
- **Reducer:** Pure function (state, action) → new state
- **Selector:** Function selecting specific slice of state
- **Effect:** Handle side effects (API calls, local storage)
- **Immutability:** State never mutated; new state created
- **Structural sharing:** Only changed parts replaced (efficient)

**Trade-offs:**
- **Simple vs. predictable:** Services simple but less traceable; NgRx complex but very debuggable
- **Performance:** Selectors add boilerplate but prevent unnecessary renders

**Pitfalls:**
1. Mutating state in reducer—defeats immutability, breaks time-travel
2. Storing API responses directly—normalize data first (flatten nested structures)
3. Too much state in store—keep global only (local state in components)
4. No selectors—every state change triggers all subscribers

## Cross-Links
- **Related chapters:** `ch11-angular-foundations.md` (RxJS foundation), `ch15-http-api-integration.md` (effects for API)
- **Related labs:** `lab-07-angular-nginx/` (state in real app)
