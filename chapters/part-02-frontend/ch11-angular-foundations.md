# Chapter 11: Angular Foundations

[← Chapter 10: TypeScript Essentials](ch10-typescript-essentials.md) · [Chapter 12: Angular Routing & Navigation →](ch12-angular-routing.md)

**Time Estimate:** 6-7 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 10 (TypeScript), Chapter 2 (Web Fundamentals)

---

## 🎯 Learning Objectives

1. ✅ **Design** component architectures using Angular's component lifecycle and change detection
2. ✅ **Implement** data binding (interpolation, property, event, two-way) in templates
3. ✅ **Explain** how Angular's dependency injection container wires up services
4. ✅ **Troubleshoot** common template errors and component lifecycle issues
5. ✅ **Optimize** change detection performance using OnPush and manual strategies
6. ✅ **Apply** directives and pipes to create reusable, declarative templates

> 💡 **Quick Tip:** Angular components are really just TypeScript classes decorated with `@Component`. The framework handles instantiation, lifecycle, and data binding. Understanding lifecycle hooks is the key to mastering Angular.

---

## 🤔 Fun Conceptual Questions

### Q1: Why Does Angular Create New Component Instances?

**The Scenario:**  
You have a component that tracks user interactions:
```typescript
@Component({
  selector: 'app-counter',
  template: `<button (click)="count = count + 1">Count: {{ count }}</button>`
})
export class CounterComponent {
  count = 0;
}

// In parent template:
// <app-counter></app-counter>
// <app-counter></app-counter>  // Two separate instances
```

**Answer:**  
Angular creates *separate instances* of components each time it sees the selector. Each instance has its own properties, lifecycle, and change detection. This is why the first counter and second counter maintain independent `count` values.

If you wanted shared state, you'd use a **service**:
```typescript
@Injectable({ providedIn: 'root' })
export class CounterService {
  count$ = new BehaviorSubject(0);
}

@Component({
  selector: 'app-counter',
  template: `<button (click)="increment()">Count: {{ count$ | async }}</button>`
})
export class CounterComponent {
  count$ = this.counterService.count$;
  
  constructor(private counterService: CounterService) {}
  
  increment() {
    this.counterService.count$.next(this.counterService.count$.value + 1);
  }
}

// Both counters now share the same service and count
```

**Why This Matters:**  
Understanding component instances vs shared state is critical. Components are ephemeral (created and destroyed), but services are singletons (live for the app lifetime). The wrong choice causes state sync bugs.

---

### Q2: What Exactly Triggers Change Detection?

**The Scenario:**  
You have a button that should update when data changes:
```typescript
@Component({
  selector: 'app-user',
  template: `<p>{{ user.name }} - Last updated: {{ lastUpdated }}</p>`
})
export class UserComponent {
  user: User = { id: 1, name: "Alice" };
  lastUpdated = new Date();
  
  ngOnInit() {
    // Update user every 5 seconds
    setInterval(() => {
      this.user.name = "Bob";
      this.lastUpdated = new Date();
      // Does the template update?
    }, 5000);
  }
}
```

**Answer:**  
By default, Angular runs change detection when:
- User clicks a button (events)
- HTTP request completes
- Timer events (setTimeout, setInterval)
- Promise resolves

But if you set up the listener *without* Angular (like raw `setInterval`), Angular might not know to run change detection. You'd need to:

```typescript
// Option 1: Use Angular's NgZone to notify of changes
ngOnInit() {
  setInterval(() => {
    this.user.name = "Bob";
    // Angular already detected this changed
  }, 5000);
}

// Option 2: Manually trigger change detection
constructor(private cdr: ChangeDetectorRef) {}

ngOnInit() {
  setInterval(() => {
    this.user.name = "Bob";
    this.cdr.markForCheck();  // Tell Angular: Something changed
  }, 5000);
}

// Option 3: Use Angular's timer wrapper
constructor(private ngZone: NgZone) {}

ngOnInit() {
  this.ngZone.runOutsideAngular(() => {
    const interval = setInterval(() => {
      this.user.name = "Bob";
      this.ngZone.run(() => {
        this.cdr.markForCheck();  // Notify Angular
      });
    }, 5000);
  });
}
```

**Why This Matters:**  
Change detection is expensive. Misunderstanding when it runs causes either: (1) UI doesn't update (missed changes), or (2) too many checks (performance tanked). This is the #1 performance problem in Angular apps.

---

## 11.1 Component Architecture

Angular components are the building blocks of the UI:

```typescript
import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';

// Component is a decorator that makes this class a component
@Component({
  selector: 'app-product-card',           // How you use it: <app-product-card>
  template: `                             // HTML template
    <div class="card">
      <h3>{{ product.name }}</h3>
      <p>Price: ${{ product.price }}</p>
      <button (click)="addToCart()">Add to Cart</button>
    </div>
  `,
  styles: [`
    .card {
      border: 1px solid #ccc;
      padding: 16px;
      border-radius: 4px;
    }
  `]
})
export class ProductCardComponent implements OnInit {
  // @Input: Parent passes data down
  @Input() product!: Product;
  
  // @Output: Child sends events up
  @Output() cartAdd = new EventEmitter<Product>();
  
  // Constructor: Dependency injection
  constructor(private productService: ProductService) {}
  
  // Lifecycle hook: Runs after component is created
  ngOnInit() {
    console.log("Component initialized with:", this.product);
  }
  
  // Event handler
  addToCart() {
    this.cartAdd.emit(this.product);
  }
}
```

**Key Concepts:**

| Concept | Meaning | Example |
|---------|---------|---------|
| **Selector** | CSS selector for the component | `selector: 'app-button'` → `<app-button></app-button>` |
| **Template** | HTML markup for the component | Inline (short) or external file |
| **Styles** | Component-scoped CSS | Only affects this component |
| **@Input** | Parent to child data flow | `@Input() name: string` |
| **@Output** | Child to parent event flow | `@Output() click = new EventEmitter()` |

---

## 11.2 Component Lifecycle Hooks

Every component goes through these phases:

```mermaid
graph LR
    A["Component Created"] --> B["Constructor"]
    B --> C["ngOnInit"]
    C --> D["ngAfterViewInit"]
    D --> E["Change Detection<br/>Runs Continuously"]
    E --> F["ngOnDestroy"]
    F --> G["Component Destroyed"]
    
    E -.-> C
    
    style C fill:#90EE90
    style D fill:#87CEEB
    style E fill:#FFB6C1
    style F fill:#FFD700
```

**The 6 Most Important Hooks:**

```typescript
export class LifecycleComponent implements OnInit, AfterViewInit, OnDestroy {
  
  // 1. Constructor: Dependency injection happens here
  constructor(private service: MyService) {
    console.log("1. Constructor");
  }
  
  // 2. ngOnInit: Initialize component, fetch data, setup subscriptions
  ngOnInit() {
    console.log("2. ngOnInit - Setup initialization");
    this.data$ = this.service.fetchData();
  }
  
  // 3. ngAfterViewInit: DOM is ready, access child components
  ngAfterViewInit() {
    console.log("3. ngAfterViewInit - DOM is fully rendered");
    this.canvas = this.canvasRef.nativeElement;  // Access DOM
  }
  
  // 4. ngOnChanges: @Input properties changed
  ngOnChanges(changes: SimpleChanges) {
    console.log("4. ngOnChanges", changes);
    if (changes['userId']) {
      this.loadUser(changes['userId'].currentValue);
    }
  }
  
  // 5. ngDoCheck: Custom change detection logic
  ngDoCheck() {
    console.log("5. ngDoCheck - Called after every change detection");
  }
  
  // 6. ngOnDestroy: Cleanup before component dies
  ngOnDestroy() {
    console.log("6. ngOnDestroy - Cleanup subscriptions");
    this.subscription.unsubscribe();
  }
}
```

**Common Use Cases:**

| Hook | When to Use | Example |
|------|-------------|---------|
| `ngOnInit` | Component initialization | Fetch data from API |
| `ngAfterViewInit` | Access DOM elements | Initialize charts, access canvas |
| `ngOnChanges` | @Input changed | Update component when parent data changes |
| `ngOnDestroy` | Clean up | Unsubscribe from observables, clear timers |

---

## 11.3 Data Binding: Four-Way Communication

Angular provides multiple ways to bind data:

```typescript
export class BindingExamplesComponent {
  count = 0;
  name = "Alice";
  isActive = true;
  user = { id: 1, email: "alice@example.com" };
  items = ["Apple", "Banana", "Cherry"];
}
```

```html
<!-- 1. INTERPOLATION: Component → Template -->
<p>Hello, {{ name }}!</p>
<p>Count: {{ count }}</p>
<p>Expression: {{ 2 + 3 }}</p>
<p>Method call: {{ getFullName() }}</p>

<!-- 2. PROPERTY BINDING: Component → Element Property -->
<img [src]="user.imageUrl" />
<button [disabled]="!isActive">Click Me</button>
<div [style.color]="isActive ? 'green' : 'red'">Status</div>
<app-card [user]="user" [items]="items"></app-card>

<!-- 3. EVENT BINDING: Element → Component -->
<button (click)="count = count + 1">Increment</button>
<input (keyup)="onKeyUp($event)" />
<form (submit)="onSubmit()">

<!-- 4. TWO-WAY BINDING: Both directions (Component ↔ Template) -->
<!-- Syntax sugar for property binding + event binding -->
<input [(ngModel)]="name" />
<!-- Equivalent to: -->
<!-- <input [ngModel]="name" (ngModelChange)="name = $event" /> -->

<!-- 5. ATTRIBUTE BINDING: HTML attributes (not properties) -->
<button [attr.data-test]="testId">Test Button</button>
<div [attr.aria-label]="'User: ' + name">User info</div>

<!-- 6. CLASS & STYLE BINDING -->
<div [class.active]="isActive">Maybe active</div>
<div [ngClass]="{ active: isActive, disabled: !isActive }">Advanced</div>
<div [style.color]="isActive ? 'green' : 'red'">Dynamic color</div>
<div [ngStyle]="{ color: isActive ? 'green' : 'red' }">Also dynamic</div>

<!-- 7. SAFE NAVIGATION OPERATOR: Avoid null reference errors -->
<p>{{ user?.name }}</p>  <!-- Returns undefined if user is null -->
<p>{{ user?.address?.city }}</p>  <!-- Deep navigation -->

<!-- 8. ASYNC PIPE: Auto unsubscribe from observables -->
<p>{{ (user$ | async)?.name }}</p>  <!-- Subscribes and unsubscribes automatically -->
```

---

## 11.4 Dependency Injection: Wiring Up Services

Angular's injector creates instances and resolves dependencies:

```typescript
// 1. Define a service
@Injectable({ providedIn: 'root' })  // Create once for entire app
export class UserService {
  constructor(private http: HttpClient) {}
  
  getUser(id: number): Observable<User> {
    return this.http.get(`/api/users/${id}`);
  }
}

// 2. Inject service into component
@Component({
  selector: 'app-user-profile',
  template: `<p>{{ user?.name }}</p>`
})
export class UserProfileComponent implements OnInit {
  user: User | null = null;
  
  // Angular's injector passes UserService instance
  constructor(private userService: UserService) {}
  
  ngOnInit() {
    this.userService.getUser(1).subscribe(user => {
      this.user = user;
    });
  }
}

// 3. Providing at different levels

// App-level (singleton for entire app)
@Injectable({ providedIn: 'root' })
export class AppService {}

// Module-level (singleton for module)
@NgModule({
  providers: [MyService]
})

// Component-level (new instance per component)
@Component({
  providers: [MyService]
})
export class MyComponent {}

// You can also inject dependencies into services
@Injectable({ providedIn: 'root' })
export class OrderService {
  constructor(
    private userService: UserService,
    private http: HttpClient
  ) {}
}
```

**Mermaid Diagram: Dependency Injection Container**

```mermaid
graph TD
    A["Angular Injector"] --> B["Singleton Services<br/>providedIn: root"]
    A --> C["Module-Level Services"]
    A --> D["Component-Level Services"]
    
    B --> B1["UserService"]
    B --> B2["OrderService"]
    B1 --> B3["Shared across entire app"]
    
    C --> C1["Created once per module"]
    
    D --> D1["New instance per component"]
    D1 --> D2["Data isolated per component"]
    
    style B3 fill:#90EE90
    style D2 fill:#FFB6C1
```

---

## 11.5 Directives: Reusable DOM Manipulation

Directives modify the behavior or appearance of DOM elements:

```typescript
// Built-in structural directives (*ngIf, *ngFor, *ngSwitch)
<div *ngIf="isLoggedIn">Welcome back!</div>
<div *ngIf="isLoggedIn; else notLoggedIn">Welcome</div>
<ng-template #notLoggedIn>
  <div>Please log in</div>
</ng-template>

// *ngFor: Repeat elements for each item
<ul>
  <li *ngFor="let item of items; let i = index">
    {{ i + 1 }}. {{ item.name }}
  </li>
</ul>

// *ngSwitch: Like switch statement in HTML
<div [ngSwitch]="status">
  <div *ngSwitchCase="'loading'">Loading...</div>
  <div *ngSwitchCase="'success'">Success!</div>
  <div *ngSwitchCase="'error'">Error occurred</div>
  <div *ngSwitchDefault>Unknown status</div>
</div>

// Attribute directives (modify single element)
<div [ngClass]="{ active: isActive }">Active</div>
<div [ngStyle]="{ color: 'red' }">Red text</div>
<input [(ngModel)]="username" />

// Custom directive example
@Directive({
  selector: '[appHighlight]'
})
export class HighlightDirective {
  constructor(private el: ElementRef, private renderer: Renderer2) {}
  
  @HostListener('mouseenter')
  onMouseEnter() {
    this.renderer.setStyle(this.el.nativeElement, 'background-color', 'yellow');
  }
  
  @HostListener('mouseleave')
  onMouseLeave() {
    this.renderer.setStyle(this.el.nativeElement, 'background-color', '');
  }
}

// Usage:
<p appHighlight>Hover me to highlight</p>
```

---

## 11.6 Pipes: Transform Data in Templates

Pipes format data for display:

```html
<!-- Built-in pipes -->
<p>{{ today | date }}</p>                    <!-- 12/2/2025 -->
<p>{{ today | date: 'fullDate' }}</p>        <!-- Monday, December 2, 2025 -->
<p>{{ price | currency: 'USD' }}</p>         <!-- $1,234.56 -->
<p>{{ percentage | percent }}</p>            <!-- 45% -->
<p>{{ 3.14159 | number: '1.2-2' }}</p>       <!-- 3.14 -->
<p>{{ text | uppercase }}</p>                <!-- HELLO WORLD -->
<p>{{ items | slice: 0: 3 }}</p>             <!-- First 3 items -->
<p>{{ items | async }}</p>                   <!-- Wait for observable -->

<!-- Custom pipe -->
@Pipe({ name: 'highlight' })
export class HighlightPipe implements PipeTransform {
  transform(value: string, search: string): SafeHtml {
    const re = new RegExp(search, 'gi');
    const result = value.replace(re, `<strong>${search}</strong>`);
    return this.sanitizer.bypassSecurityTrustHtml(result);
  }
}

<!-- Usage -->
<p [innerHTML]="text | highlight: searchTerm"></p>
```

---

## 11.7 Change Detection Strategy

By default, Angular checks every component for changes after ANY event. This is slow for large apps:

```typescript
// Default: Check this component and all children
@Component({
  selector: 'app-product-list',
  template: `...`,
  changeDetection: ChangeDetectionStrategy.Default
})
export class ProductListComponent {
  @Input() products: Product[];  // Array of 10,000 products
}

// OnPush: Only check if @Input changed or event occurred
@Component({
  selector: 'app-product-card',
  template: `...`,
  changeDetection: ChangeDetectionStrategy.OnPush  // ⚡ Much faster
})
export class ProductCardComponent {
  @Input() product: Product;
  
  // Even if product.name changes internally,
  // component won't re-render unless @Input reference changes
}

// In parent, to trigger child update:
this.products = [...this.products];  // New array reference
// or
this.cdr.markForCheck();  // Manual trigger
```

**Performance Impact:**  
Default strategy: O(n) where n = number of components  
OnPush strategy: O(1) - constant time, only checks changed components

---

## 📝 Interview Prep

### Common Questions

| Question | Key Concept |
|----------|-------------|
| "Explain the Angular component lifecycle" | Hooks in order: constructor → ngOnInit → ngAfterViewInit → ngOnDestroy |
| "What's the difference between @Input and @Output?" | Input = parent to child, Output = child to parent |
| "How does change detection work?" | Runs after events/HTTP, checks component tree for changes |
| "When would you use OnPush change detection?" | Large lists, performance optimization, pure components |
| "What's the difference between property binding and attribute binding?" | Property = element property, Attribute = HTML attribute |
| "How do you prevent memory leaks in Angular?" | Unsubscribe in ngOnDestroy, use async pipe |

### Detailed Answers

#### Q1: Explain the Angular component lifecycle

**Answer:**
Angular components go through these phases:

```typescript
export class FullLifecycleComponent implements 
  OnInit, OnChanges, AfterViewInit, OnDestroy {
  
  constructor() {
    console.log("1. Constructor - Dependency injection");
  }
  
  ngOnChanges(changes: SimpleChanges) {
    console.log("2. ngOnChanges - @Input properties changed");
  }
  
  ngOnInit() {
    console.log("3. ngOnInit - Initialize (fetch data, setup)");
  }
  
  ngAfterViewInit() {
    console.log("4. ngAfterViewInit - DOM is ready");
  }
  
  ngOnDestroy() {
    console.log("5. ngOnDestroy - Cleanup before destruction");
  }
}
```

**Timing:**
1. `constructor()` - Once, when class instantiated
2. `ngOnChanges()` - Before `ngOnInit`, then whenever @Input changes
3. `ngOnInit()` - Once, after inputs resolved
4. Change detection runs continuously
5. `ngAfterViewInit()` - Once, after view fully initialized
6. `ngOnDestroy()` - Once, before component removed

**STAR Example:**
> **Situation:** Complex dashboard with 50 child components fetching data from different APIs  
> **Task:** Prevent race conditions where parent subscribed to users$ but children were accessing uninitialized data  
> **Action:** Created parent component that fetches all data in ngOnInit(), passes to children via @Input, children check ngOnChanges() for new data before using  
> **Result:** Eliminated race conditions, data consistency guaranteed, no more "cannot read property of undefined" errors

---

#### Q2: What's the difference between @Input and @Output?

**Answer:**
@Input and @Output enable parent-child communication:

```typescript
// Child component
@Component({
  selector: 'app-child',
  template: `
    <p>Received from parent: {{ name }}</p>
    <button (click)="onClick()">Click me</button>
  `
})
export class ChildComponent {
  @Input() name: string = '';  // Parent sends data DOWN
  @Output() clicked = new EventEmitter<string>();  // Child sends events UP
  
  onClick() {
    this.clicked.emit("Child was clicked");
  }
}

// Parent component
@Component({
  selector: 'app-parent',
  template: `
    <app-child 
      [name]="parentName"
      (clicked)="onChildClick($event)">
    </app-child>
  `
})
export class ParentComponent {
  parentName = "Alice";
  
  onChildClick(message: string) {
    console.log(message);  // "Child was clicked"
  }
}
```

**Data Flow:**
- `@Input` = Parent → Child (property binding)
- `@Output` = Child → Parent (event binding)

**STAR Example:**
> **Situation:** Building a reusable product card component used across 10 different pages  
> **Task:** Make it accept product data and notify parent when added to cart  
> **Action:** Used @Input for product data, @Output EventEmitter for add-to-cart event, parent handles adding to service  
> **Result:** Component reusable everywhere, no tight coupling to business logic, 90% code reuse

---

#### Q3: How does change detection work?

**Answer:**
Angular runs change detection in response to events. It checks if component data changed and updates the template:

```typescript
// Change detection is triggered by:
// 1. User events (click, input, etc.)
<button (click)="count++">Count: {{ count }}</button>

// 2. HTTP responses
this.http.get('/api/data').subscribe(data => {
  this.data = data;  // Change detection runs automatically
});

// 3. Timers (within Angular zone)
setTimeout(() => {
  this.data = newData;  // Detected
}, 1000);

// 4. Promises
Promise.resolve().then(() => {
  this.data = newData;  // Detected
});

// But NOT for:
// - setTimeout outside Angular zone
// - addEventListener without Angular wrapper
// - Third-party libraries that don't notify Angular
```

**Performance Optimization:**
Default strategy checks every component (O(n) where n = components)  
OnPush strategy only checks when @Input changes (O(1))

```typescript
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OptimizedComponent {
  @Input() data: Data;
  
  // Component only re-renders if @Input reference changes
  // MUCH faster for large lists
}
```

**STAR Example:**
> **Situation:** Large product listing with 1000 items, app getting slow  
> **Task:** Improve performance of product list component  
> **Action:** Switched product cards to OnPush change detection, products list to TrackBy in *ngFor, reduced change detection cycles from 1000+ to <10  
> **Result:** Rendering time dropped from 800ms to 80ms (10x improvement), users reported smooth scrolling

---

## ⚠️ Common Pitfalls

### Pitfall 1: Forgetting to Unsubscribe

**Problem:** Subscriptions not cleaned up cause memory leaks and ghost subscriptions firing after component destroyed.

```typescript
// ❌ BAD: Memory leak
export class BadComponent implements OnInit {
  constructor(private userService: UserService) {}
  
  ngOnInit() {
    this.userService.user$.subscribe(user => {
      console.log("User updated:", user);  // Still fires after component destroyed!
    });
  }
}

// ✅ GOOD: Cleanup with unsubscribe
export class GoodComponent implements OnInit, OnDestroy {
  private subscription: Subscription;
  
  constructor(private userService: UserService) {}
  
  ngOnInit() {
    this.subscription = this.userService.user$.subscribe(user => {
      console.log("User updated:", user);
    });
  }
  
  ngOnDestroy() {
    this.subscription.unsubscribe();  // Clean up
  }
}

// ✅ BETTER: Use async pipe (auto unsubscribe)
export class BestComponent {
  user$ = this.userService.user$;
  constructor(private userService: UserService) {}
}

// Template:
<p>{{ (user$ | async)?.name }}</p>  <!-- Unsubscribes automatically -->
```

---

### Pitfall 2: Mutating @Input Objects

**Problem:** Modifying an @Input object doesn't trigger change detection with OnPush strategy.

```typescript
// ❌ BAD: Mutating doesn't trigger update
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BadComponent {
  @Input() product: Product;
  
  updatePrice(newPrice: number) {
    this.product.price = newPrice;  // Doesn't trigger re-render!
  }
}

// ✅ GOOD: Create new object reference
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GoodComponent {
  @Input() product: Product;
  
  updatePrice(newPrice: number) {
    this.product = { ...this.product, price: newPrice };  // New reference
  }
}
```

---

### Pitfall 3: Accessing Child Component Directly (ViewChild)

**Problem:** Tightly couples parent to child implementation, hard to test.

```typescript
// ❌ BAD: Tight coupling
@Component({
  template: `<app-child #child></app-child>`
})
export class BadParent {
  @ViewChild('child') childComponent!: ChildComponent;
  
  ngAfterViewInit() {
    this.childComponent.internalData = 123;  // Accessing internal state
  }
}

// ✅ GOOD: Use @Input/@Output
@Component({
  template: `<app-child [data]="data" (dataChange)="onDataChange($event)"></app-child>`
})
export class GoodParent {
  data = 123;
  
  onDataChange(newData: number) {
    this.data = newData;
  }
}
```

---

## 🧪 Hands-On Practice

### Lab 17: Angular Components & Lifecycle
**Location:** `labs/lab-17-angular-components/`  
**Time:** 3-4 hours | **Difficulty:** 🟡 Intermediate

**What you'll build:**
- Product card component with @Input/@Output
- User list with *ngFor and lifecycle hooks
- Form with two-way binding
- Custom directive for highlighting

**Key files:**
- `starter/app.component.ts` - Component scaffold
- `solution/` - Complete working solution
- `tests/` - Jasmine test suite

**Checkpoints:**
1. Create ProductCardComponent with @Input product, @Output addToCart
2. Implement lifecycle hooks (ngOnInit, ngOnDestroy)
3. Build UserListComponent with *ngFor and change detection optimization
4. Create custom @Directive for highlighting

---

## ➡️ Next Steps

In Chapter 12, you'll learn Angular routing to build multi-page applications. You'll use component lifecycle in route guards, lazy load components, and manage navigation state.

Key concepts to review:
- ✅ Components are instances with independent lifecycle
- ✅ Services provide shared state (singletons)
- ✅ @Input = parent to child, @Output = child to parent
- ✅ Always unsubscribe in ngOnDestroy or use async pipe
- ✅ OnPush change detection dramatically improves performance

---

## 📚 Key Takeaways

- **Components** are the fundamental building block of Angular apps
- **Lifecycle hooks** let you run code at specific times (initialization, cleanup)
- **Dependency injection** wires up services automatically
- **Data binding** provides four-way communication (interpolation, property, event, two-way)
- **Change detection** runs after events and updates the DOM
- **OnPush strategy** improves performance for large apps (10x speedup possible)
- **Async pipe** prevents memory leaks automatically
- **Services** are singletons for sharing state across components
