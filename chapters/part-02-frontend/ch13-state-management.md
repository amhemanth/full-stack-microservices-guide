# Chapter 13: State Management with RxJS

[← Chapter 12: Forms & Validation](ch12-angular-forms.md) · [Chapter 14: HTTP & Observables →](ch14-http-observables.md)

**Time Estimate:** 6-7 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Chapter 10 (TypeScript), Chapter 11 (Angular Foundations)

---

## 🎯 Learning Objectives

1. ✅ **Design** reactive state management using BehaviorSubject and ReplaySubject
2. ✅ **Implement** shareable observable patterns for cross-component communication
3. ✅ **Explain** how RxJS operators transform and combine data streams
4. ✅ **Troubleshoot** subscription leaks and memory issues
5. ✅ **Optimize** performance using OnPush change detection with observables
6. ✅ **Apply** smart subscription patterns (async pipe, takeUntil, switchMap)

> 💡 **Quick Tip:** RxJS is a state machine over time. Think of observables as functions that return values over time (async). The async pipe is your best friend—use it to auto-unsubscribe.

---

## 🤔 Fun Conceptual Questions

### Q1: Why Do Developers Say "Observables Are Hard"?

**The Scenario:**  
You want to share user state across multiple components:

```typescript
// ❌ Component 1: Subscribes and stores user
@Component({ template: `User: {{ user?.name }}` })
class UserProfileComponent {
  user: User | null = null;
  
  constructor(private userService: UserService) {}
  
  ngOnInit() {
    this.userService.getUser(1).subscribe(user => {
      this.user = user;
    });
  }
}

// ❌ Component 2: Makes its own API call (inefficient!)
@Component({ template: `Hello {{ user?.name }}` })
class HeaderComponent {
  user: User | null = null;
  
  constructor(private userService: UserService) {}
  
  ngOnInit() {
    this.userService.getUser(1).subscribe(user => {
      this.user = user;  // API called twice!
    });
  }
}
```

**Answer:**  
Observables represent *values over time*. When you subscribe multiple times, each subscription makes a new API call. The solution is to create a *hot* observable that multicasts to all subscribers:

```typescript
// ✅ UserService: Create shared observable
@Injectable({ providedIn: 'root' })
export class UserService {
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();
  
  constructor(private http: HttpClient) {
    // Load user once when service created
    this.loadUser();
  }
  
  private loadUser() {
    this.http.get<User>('/api/users/1').subscribe(user => {
      this.userSubject.next(user);  // Emit to all subscribers
    });
  }
}

// ✅ Component 1: Subscribe once, get shared value
@Component({ template: `User: {{ (user$ | async)?.name }}` })
class UserProfileComponent {
  user$ = this.userService.user$;
  
  constructor(private userService: UserService) {}
}

// ✅ Component 2: Same subscription, no new API call
@Component({ template: `Hello {{ (user$ | async)?.name }}` })
class HeaderComponent {
  user$ = this.userService.user$;
  
  constructor(private userService: UserService) {}
}
```

**Why This Matters:**  
Observables are hard because they're *asynchronous*. You can't just read a value like `user.name`. You have to think in terms of streams of values over time. Once you understand that, the patterns become obvious.

---

### Q2: What's the Difference Between Hot and Cold Observables?

**The Scenario:**  
```typescript
// Cold observable: Each subscriber gets its own execution
const cold$ = new Observable(subscriber => {
  console.log("Making API call");
  setTimeout(() => subscriber.next("Data"), 1000);
});

cold$.subscribe(() => console.log("Subscriber 1"));
setTimeout(() => cold$.subscribe(() => console.log("Subscriber 2")), 500);

// Output:
// Making API call
// (after 1s) Subscriber 1
// Making API call (again!)
// (after 1s) Subscriber 2
```

vs.

```typescript
// Hot observable: Single execution, all subscribers share
const hot$ = cold$.pipe(share());  // shareReplay(1) for last value

hot$.subscribe(() => console.log("Subscriber 1"));
setTimeout(() => hot$.subscribe(() => console.log("Subscriber 2")), 500);

// Output:
// Making API call
// (after 1s) Subscriber 1
// (Subscriber 2 joins late, gets nothing because it already emitted)
```

**Answer:**  
- **Cold**: New execution per subscriber (like function calls)
- **Hot**: Shared execution (like live events)

Most HTTP requests should be hot (one API call, multiple subscribers). Form changes are cold (each component processes independently).

**Why This Matters:**  
Using cold observables everywhere causes duplicate API calls. Making everything hot causes late subscribers to miss initial data. Understanding the difference is fundamental.

---

## 14.1 BehaviorSubject vs ReplaySubject vs Subject

```typescript
// Subject: No replay, subscribers only get future values
const subject = new Subject<number>();
subject.next(1);  // Emitted, but no subscribers yet
subject.subscribe(x => console.log("Sub 1:", x));
subject.next(2);  // Output: "Sub 1: 2"
subject.next(3);  // Output: "Sub 1: 3"

// BehaviorSubject: Always has a value, new subscribers get last value
const behavior = new BehaviorSubject<number>(0);
behavior.subscribe(x => console.log("Sub 1:", x));  // Output: "Sub 1: 0"
behavior.next(1);  // Output: "Sub 1: 1"
behavior.next(2);  // Output: "Sub 1: 2"
behavior.subscribe(x => console.log("Sub 2:", x));  // Output: "Sub 2: 2" (last value!)

// ReplaySubject: Remembers N previous values
const replay = new ReplaySubject<number>(2);  // Remember last 2
replay.next(1);
replay.next(2);
replay.next(3);
replay.subscribe(x => console.log("Sub 1:", x));  // Output: "Sub 1: 2", "Sub 1: 3" (last 2)

// For state management: Use BehaviorSubject
@Injectable({ providedIn: 'root' })
export class ShoppingCartService {
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cartSubject.asObservable();
  
  addItem(item: CartItem) {
    const current = this.cartSubject.value;
    this.cartSubject.next([...current, item]);
  }
  
  getCartValue() {
    return this.cartSubject.value;  // Synchronous access
  }
}
```

---

## 14.2 RxJS Operators: Transforming Streams

```typescript
// map: Transform each emitted value
const numbers$ = of(1, 2, 3);
numbers$.pipe(
  map(n => n * 2)
).subscribe(x => console.log(x));  // 2, 4, 6

// filter: Only emit values matching condition
of(1, 2, 3, 4, 5).pipe(
  filter(n => n > 2)
).subscribe(x => console.log(x));  // 3, 4, 5

// switchMap: Cancel previous inner observable when new value arrives
const userId$ = of(1, 2, 3);
userId$.pipe(
  switchMap(id => this.userService.getUser(id))
).subscribe(user => console.log(user));
// Only result from last getUser(3) is emitted, previous requests cancelled

// mergeMap: Run all inner observables in parallel
const files$ = of('file1.txt', 'file2.txt', 'file3.txt');
files$.pipe(
  mergeMap(file => this.fileService.upload(file))
).subscribe(result => console.log(result));
// All 3 files upload in parallel

// concatMap: Run inner observables sequentially
files$.pipe(
  concatMap(file => this.fileService.upload(file))
).subscribe(result => console.log(result));
// Upload file1, then file2, then file3 (in order)

// tap: Side effects (logging, debugging, not transforming)
of(1, 2, 3).pipe(
  tap(n => console.log("Before:", n)),
  map(n => n * 2),
  tap(n => console.log("After:", n))
).subscribe();

// debounceTime: Only emit after 300ms of silence
searchInput.valueChanges.pipe(
  debounceTime(300),  // Wait 300ms after user stops typing
  map(query => this.search(query))
).subscribe(results => this.results = results);

// distinctUntilChanged: Only emit if value changed
of(1, 1, 2, 2, 3, 3).pipe(
  distinctUntilChanged()
).subscribe(x => console.log(x));  // 1, 2, 3

// combineLatest: Combine multiple observables
combineLatest([
  this.userService.user$,
  this.orderService.orders$,
  this.settingsService.theme$
]).pipe(
  map(([user, orders, theme]) => {
    return { user, orders, theme };
  })
).subscribe(data => {
  // Runs whenever ANY input changes (with latest values from all)
});

// take: Emit first N values then complete
of(1, 2, 3, 4, 5).pipe(
  take(3)
).subscribe(x => console.log(x));  // 1, 2, 3 then completes

// takeUntil: Emit until other observable emits
this.form.valueChanges.pipe(
  takeUntil(this.destroy$)  // Unsubscribe when destroy$ emits
).subscribe(value => this.save(value));

// Mermaid: Common RxJS Operator Categories
graph TD
    A["RxJS Operators"] --> B["Transformation"]
    A --> C["Filtering"]
    A --> D["Combination"]
    A --> E["Error Handling"]
    
    B --> B1["map, switchMap, mergeMap"]
    C --> C1["filter, distinctUntilChanged"]
    D --> D1["combineLatest, withLatestFrom"]
    E --> E1["catchError, retry"]
```

---

## 14.3 Smart Subscription Patterns

```typescript
// Pattern 1: Async Pipe (BEST - Auto unsubscribe)
@Component({
  template: `
    <p>{{ (user$ | async)?.name }}</p>
    <button (click)="refresh()">Refresh</button>
  `
})
export class UserProfileComponent {
  user$ = this.userService.user$;
  
  constructor(private userService: UserService) {}
  
  refresh() {
    this.userService.refresh();  // Triggers new emission
  }
}
// No ngOnDestroy needed, async pipe auto-unsubscribes


// Pattern 2: takeUntil with destroy$ (Recommended for subscriptions)
export class OrderListComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  private destroy$ = new Subject<void>();
  
  constructor(private orderService: OrderService) {}
  
  ngOnInit() {
    this.orderService.orders$
      .pipe(takeUntil(this.destroy$))
      .subscribe(orders => {
        this.orders = orders;
      });
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}


// Pattern 3: Unsubscribe manually (OK but verbose)
export class BadComponent implements OnInit, OnDestroy {
  private subscription: Subscription;
  
  ngOnInit() {
    this.subscription = this.service.data$.subscribe(...);
  }
  
  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
```

---

## 14.4 Shopping Cart State Management Example

```typescript
// Service: Manages cart state
@Injectable({ providedIn: 'root' })
export class ShoppingCartService {
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cartSubject.asObservable();
  
  // Derived states (computed from cart)
  total$ = this.cart$.pipe(
    map(items => items.reduce((sum, item) => sum + (item.price * item.quantity), 0))
  );
  
  itemCount$ = this.cart$.pipe(
    map(items => items.reduce((count, item) => count + item.quantity, 0))
  );
  
  isEmpty$ = this.cart$.pipe(
    map(items => items.length === 0)
  );
  
  addItem(item: CartItem) {
    const current = this.cartSubject.value;
    const existing = current.find(x => x.id === item.id);
    
    if (existing) {
      existing.quantity += item.quantity;
      this.cartSubject.next([...current]);  // Emit new reference
    } else {
      this.cartSubject.next([...current, item]);
    }
  }
  
  removeItem(id: string) {
    const current = this.cartSubject.value;
    this.cartSubject.next(current.filter(x => x.id !== id));
  }
  
  clear() {
    this.cartSubject.next([]);
  }
  
  // Synchronous access when needed
  getCartValue() {
    return this.cartSubject.value;
  }
}

// Component 1: Display cart
@Component({
  selector: 'app-cart-summary',
  template: `
    <p *ngIf="(isEmpty$ | async)">Cart is empty</p>
    <p *ngIf="!(isEmpty$ | async)">
      Items: {{ (itemCount$ | async) }}
      Total: ${{ (total$ | async) | number: '1.2-2' }}
    </p>
  `
})
export class CartSummaryComponent {
  total$ = this.cartService.total$;
  itemCount$ = this.cartService.itemCount$;
  isEmpty$ = this.cartService.isEmpty$;
  
  constructor(private cartService: ShoppingCartService) {}
}

// Component 2: Display full cart
@Component({
  selector: 'app-shopping-cart',
  template: `
    <div *ngFor="let item of (cart$ | async) || []">
      {{ item.name }} x {{ item.quantity }}
      <button (click)="remove(item.id)">Remove</button>
    </div>
  `
})
export class ShoppingCartComponent {
  cart$ = this.cartService.cart$;
  
  constructor(private cartService: ShoppingCartService) {}
  
  remove(id: string) {
    this.cartService.removeItem(id);
  }
}
```

---

## 📝 Interview Prep

### Common Questions

| Question | Key Concept |
|----------|-------------|
| "What's the difference between Subject and BehaviorSubject?" | Subject has no value, BehaviorSubject always has value |
| "Why would you use switchMap over mergeMap?" | switchMap cancels previous, mergeMap runs all in parallel |
| "How do you prevent memory leaks with subscriptions?" | Use async pipe or takeUntil in ngOnDestroy |
| "What's the difference between hot and cold observables?" | Cold: new execution per subscriber, Hot: shared execution |

### Detailed Answers

#### Q1: What's the difference between Subject and BehaviorSubject?

**Answer:**
- `Subject`: Subscribers only get future values (unless replayed)
- `BehaviorSubject`: Always has a current value, new subscribers get it immediately

```typescript
// Subject: Miss values if you subscribe late
const subject = new Subject<number>();
subject.next(1);  // Emitted, but no subscribers
setTimeout(() => {
  subject.subscribe(x => console.log(x));  // Too late, misses value 1!
  subject.next(2);  // Gets this one
}, 100);

// BehaviorSubject: Always catch the last value
const behavior = new BehaviorSubject<number>(0);  // Initial value
behavior.next(1);
setTimeout(() => {
  behavior.subscribe(x => console.log(x));  // Gets 1 immediately!
}, 100);
```

**Use case:** Use BehaviorSubject for state (user, cart, settings) where you need the "current" value. Use Subject for events (button clicks, form submissions).

**STAR Example:**
> **Situation:** Cart component showed empty even though items were added in another component  
> **Task:** Share cart state across components correctly  
> **Action:** Switched from Subject to BehaviorSubject in CartService, so late subscribers always get current value  
> **Result:** Cart stays in sync across all components, no timing issues

---

## ⚠️ Common Pitfalls

### Pitfall 1: Subscribing Multiple Times

**Problem:** Subscribing to same observable multiple times causes duplicate work.

```typescript
// ❌ BAD: Multiple subscriptions mean multiple API calls
@Component({
  template: `
    <p>User: {{ user.name }}</p>
    <p>Email: {{ user.email }}</p>
  `
})
export class UserComponent implements OnInit {
  user: User;
  
  ngOnInit() {
    // Subscribe 1: Get user
    this.userService.getUser(1).subscribe(user => {
      this.user = user;
    });
    
    // Subscribe 2: Get user again!
    this.userService.getUser(1).subscribe(user => {
      console.log("Got user:", user);
    });
  }
}

// ✅ GOOD: Single subscription shared
@Component({
  template: `
    <p>User: {{ (user$ | async)?.name }}</p>
    <p>Email: {{ (user$ | async)?.email }}</p>
  `
})
export class UserComponent {
  user$ = this.userService.getUser(1).pipe(shareReplay(1));
  
  constructor(private userService: UserService) {}
}

// ✅ BEST: Service handles sharing
@Injectable({ providedIn: 'root' })
export class UserService {
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();
  
  getUser(id: number) {
    this.http.get<User>(`/api/users/${id}`).subscribe(user => {
      this.userSubject.next(user);
    });
  }
}
```

---

## 🧪 Hands-On Practice

### Lab 13: State Management
**Location:** `labs/lab-13/`  
**Time:** 5-6 hours | **Difficulty:** 🔴 Advanced

This lab suite dives deep into managing application state using RxJS and Services. You will learn how to share data effectively, handle asynchronous streams, and build a predictable state container.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Services as State](../../labs/lab-13/ex-01-services-as-state/README.md) | Use Angular services to hold and share simple state across components. |
| **Ex 02** | [BehaviorSubject](../../labs/lab-13/ex-02-behavior-subject/README.md) | Implement reactive state using `BehaviorSubject` to allow components to subscribe to updates. |
| **Ex 03** | [Observable Patterns](../../labs/lab-13/ex-03-observable-patterns/README.md) | Master common RxJS operators (`map`, `filter`, `tap`) to transform state streams. |
| **Ex 04** | [Async Pipe](../../labs/lab-13/ex-04-async-pipe/README.md) | Use the `async` pipe to automatically subscribe and unsubscribe from observables in templates. |
| **Ex 05** | [State Immutability](../../labs/lab-13/ex-05-state-immutability/README.md) | Learn why immutable data structures are crucial for predictable state changes and performance. |
| **Ex 06** | [Simple Store Pattern](../../labs/lab-13/ex-06-simple-store-pattern/README.md) | Build a lightweight Redux-like store service to centralize state logic. |
| **Ex 07** | [NgRx Signals Store (Intro)](../../labs/lab-13/ex-07-ngrx-signals-store/README.md) | Get a taste of the modern NgRx Signals Store for a more declarative state approach. |
| **Ex 08** | [State Persistence](../../labs/lab-13/ex-08-state-persistence/README.md) | Persist state to `localStorage` so user data survives page reloads. |

**Prerequisites:**
- Lab 12 (Angular Forms) completed
- Solid understanding of RxJS Observables

**Learning Outcomes:**
- Ability to design reactive state architectures
- Proficiency with RxJS operators and subjects
- Understanding of the "Single Source of Truth" principle

---

## ➡️ Next Steps

In Chapter 14, you'll learn HTTP integration. You'll combine HTTP requests with state management to create robust data flows.

---

## 📚 Key Takeaways

- **BehaviorSubject** for state (always has value)
- **ReplaySubject** to remember previous values
- **async pipe** auto-unsubscribes (best choice)
- **takeUntil** for manual unsubscribe in ngOnDestroy
- **switchMap** cancels previous request when new one arrives
- **shareReplay(1)** makes observables hot (shared execution)
- **Combine multiple observables** with combineLatest or withLatestFrom


---

## 🧠 Interesting Questions
[Read Chapter 13 Interesting Questions](../../interesting-questions/ch13-interesting.md)

## 🎤 Interview Prep
[Read Chapter 13 Interview Questions](../../interviews/ch13-interviews.md)



## 💻 Coding Drills
[Start Chapter 13 Coding Drills](../../coding-drills/ch13-coding-drills.md)
