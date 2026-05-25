# Chapter 11: Angular Routing & Navigation

[← Chapter 10: Angular Foundations](ch10-angular-foundations.md) · [Chapter 12: Angular Forms & Validation →](ch12-angular-forms.md)

**Time Estimate:** 5-6 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 11 (Angular Foundations)

---

## 🎯 Learning Objectives

1. ✅ **Design** multi-page SPAs using Angular Router with feature modules
2. ✅ **Implement** lazy loading and route guards for performance and security
3. ✅ **Explain** route resolvers and how to pre-fetch data before navigation
4. ✅ **Troubleshoot** navigation issues and route parameter handling
5. ✅ **Optimize** app performance using lazy loading and preloading strategies
6. ✅ **Apply** guards to protect routes from unauthorized access

> 💡 **Quick Tip:** Angular Router is a state machine. Routes are URLs, and every change triggers state transitions. Lazy loading modules reduces initial bundle size—critical for mobile users.

---

## 🤔 Fun Conceptual Questions

### Q1: Why Does Lazy Loading Reduce Initial Bundle Size?

**The Scenario:**  
Your e-commerce app has these routes:
```typescript
const routes = [
  { path: '', component: HomeComponent },
  { path: 'products', component: ProductsComponent },
  { path: 'admin', component: AdminComponent },
  { path: 'blog', component: BlogComponent }
];
```

Without lazy loading, Angular bundles ALL components into `main.js`:
- Users on mobile 3G: 5MB download → 15 seconds wait
- Most users never visit `/admin` or `/blog`

**Answer:**  
Lazy loading defers loading until the route is visited:

```typescript
const routes = [
  { path: '', component: HomeComponent },  // Eager: Always loaded
  { 
    path: 'products', 
    loadChildren: () => import('./products/products.module').then(m => m.ProductsModule)
  },  // Lazy: Loaded when user visits /products
  { 
    path: 'admin', 
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
    canActivate: [AdminGuard]  // Guard also prevents unauthorized loading
  }
];
```

**Bundle Sizes:**
- Without lazy loading: 1 main.js (5MB)
- With lazy loading: main.js (1MB) + products.js (1.2MB) + admin.js (800KB) + blog.js (600KB)

Users get the first page in 3 seconds instead of 15. The other modules load *only if needed*.

**Why This Matters:**  
Bundle size is the #1 performance factor for web apps. 1 second slower = 7% fewer conversions. Lazy loading can reduce initial load by 80%.

---

### Q2: What Does a Route Guard Actually Prevent?

**The Scenario:**  
You have an admin dashboard that only admins should access. You put a guard on the route:

```typescript
const routes = [
  { path: 'admin', component: AdminComponent, canActivate: [AdminGuard] }
];

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}
  
  canActivate(): boolean {
    if (this.auth.isAdmin()) {
      return true;  // Allow navigation
    } else {
      this.router.navigate(['/login']);  // Redirect to login
      return false;  // Block navigation
    }
  }
}
```

**Answer:**  
The guard *prevents navigation* to the route if the condition fails. This is important because:

1. **Routes are URLs, not security** - Users can type `/admin` in address bar
2. **Guards are the enforcement layer** - They check permissions before rendering
3. **Guards can redirect** - Send unauthorized users to login instead of showing error

```typescript
// Without guard: User types /admin, sees component briefly, then error
// With guard: User types /admin → Guard checks → Redirects to /login before render

// This is also true for lazy loading:
// Without guard: Admin module loads even if user not admin
// With guard: Admin module never loads if user not admin (saves bandwidth!)
```

**Why This Matters:**  
Guards enforce *who can access what*. Without them, a user could type `/admin` and at least download the admin code. With guards, unauthorized users never even load the module.

---

## 12.1 Router Configuration and Navigation

```typescript
// app-routing.module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  // Simple route to component
  { path: '', component: HomeComponent },
  
  // Route with parameters
  { path: 'products/:id', component: ProductDetailComponent },
  
  // Lazy load entire module
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule)
  },
  
  // Route with children (nested routes)
  {
    path: 'checkout',
    component: CheckoutComponent,
    children: [
      { path: 'shipping', component: ShippingComponent },
      { path: 'payment', component: PaymentComponent },
      { path: 'confirm', component: ConfirmComponent }
    ]
  },
  
  // Wildcard (catch-all)
  { path: '**', component: NotFoundComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
```

**Navigation Methods:**

```typescript
export class NavigationComponent {
  constructor(private router: Router) {}
  
  // 1. Simple navigation
  goHome() {
    this.router.navigate(['/']);
  }
  
  // 2. Navigation with route parameters
  viewProduct(id: number) {
    this.router.navigate(['/products', id]);  // /products/123
  }
  
  // 3. Query parameters
  search(query: string) {
    this.router.navigate(['/products'], { 
      queryParams: { search: query, page: 1 } 
    });  // /products?search=laptop&page=1
  }
  
  // 4. Navigation with extras (state, fragment)
  checkout() {
    this.router.navigate(['/checkout'], {
      state: { orderId: 123 }  // Pass data via state
    });
  }
}

// Receiving parameters in routed component
@Component({
  selector: 'app-product-detail',
  template: `<p>Product {{ productId }}</p>`
})
export class ProductDetailComponent implements OnInit {
  productId: number;
  
  constructor(private route: ActivatedRoute) {}
  
  ngOnInit() {
    // Get route parameter (/products/:id)
    this.route.params.subscribe(params => {
      this.productId = params['id'];
      this.loadProduct(this.productId);
    });
    
    // OR use snapshot (if you only need initial value)
    this.productId = this.route.snapshot.params['id'];
  }
}
```

---

## 12.2 Route Guards: Protecting Routes

Guards control navigation before routes are activated:

```typescript
// CanActivate: Can the user enter this route?
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}
  
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    if (this.auth.isLoggedIn()) {
      return true;  // Allow navigation
    } else {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: state.url }  // Remember where user was
      });
      return false;  // Block navigation
    }
  }
}

// CanDeactivate: Can the user leave this route? (Confirm before leaving)
@Injectable({ providedIn: 'root' })
export class UnsavedChangesGuard implements CanDeactivate<any> {
  canDeactivate(component: any): boolean {
    if (component.hasUnsavedChanges) {
      return confirm('You have unsaved changes. Leave anyway?');
    }
    return true;
  }
}

// CanActivateChild: Can the user access child routes?
@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivateChild {
  constructor(private auth: AuthService, private router: Router) {}
  
  canActivateChild(
    childRoute: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    return this.canActivate(childRoute, state);
  }
}

// CanLoad: Can this lazy-loaded module even be loaded? (Most efficient)
@Injectable({ providedIn: 'root' })
export class AdminLoadGuard implements CanLoad {
  constructor(private auth: AuthService, private router: Router) {}
  
  canLoad(route: Route, segments: UrlSegment[]): boolean {
    if (this.auth.isAdmin()) {
      return true;  // Load the module
    } else {
      this.router.navigate(['/login']);
      return false;  // Don't load the module (saves bandwidth!)
    }
  }
}

// Using guards in routes
const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard]  // Must be logged in
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
    canLoad: [AdminLoadGuard],  // Don't load module if not admin
    canActivate: [AdminLoadGuard]  // Also check at activation
  },
  {
    path: 'checkout',
    component: CheckoutComponent,
    canActivate: [AuthGuard],
    canDeactivate: [UnsavedChangesGuard]  // Warn before leaving
  }
];
```

---

## 12.3 Route Resolvers: Pre-fetch Data

Resolvers load data *before* the route activates (data is ready when component initializes):

```typescript
// Resolver: Fetch data before navigation
@Injectable({ providedIn: 'root' })
export class ProductResolver implements Resolve<Product> {
  constructor(private productService: ProductService) {}
  
  resolve(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<Product> {
    const id = route.paramMap.get('id')!;
    return this.productService.getProduct(id);  // Wait for this before routing
  }
}

// Using resolver in route
const routes: Routes = [
  {
    path: 'products/:id',
    component: ProductDetailComponent,
    resolve: {
      product: ProductResolver  // The data is guaranteed to exist
    }
  }
];

// In component: Data is already loaded!
@Component({
  selector: 'app-product-detail',
  template: `<h1>{{ product.name }}</h1>`
})
export class ProductDetailComponent implements OnInit {
  product: Product;
  
  constructor(private route: ActivatedRoute) {}
  
  ngOnInit() {
    this.route.data.subscribe(data => {
      this.product = data['product'];  // Already loaded by resolver!
    });
    
    // OR
    this.product = this.route.snapshot.data['product'];
  }
}
```

**Benefits:**
- Data is loaded *before* component renders (no loading state)
- If data fails to load, entire navigation fails (graceful error handling)
- Cleaner components (no loading logic in ngOnInit)

---

## 12.4 Lazy Loading Modules

```typescript
// admin.module.ts - Loaded only when /admin accessed
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminComponent } from './admin.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { UsersComponent } from './users/users.component';

const routes: Routes = [
  {
    path: '',
    component: AdminComponent,
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'users', component: UsersComponent }
    ]
  }
];

@NgModule({
  declarations: [AdminComponent, DashboardComponent, UsersComponent],
  imports: [CommonModule, RouterModule.forChild(routes)]
})
export class AdminModule {}

// app-routing.module.ts
const routes: Routes = [
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule)
  }
];

// Routes in AdminModule become:
// /admin
// /admin/dashboard
// /admin/users

// All components ONLY loaded when user visits /admin
// Saves bandwidth for users who never visit admin section
```

---

## 12.5 Preloading Strategy (Smart Pre-fetch)

```typescript
// Preload specific routes after app loads
@Injectable({ providedIn: 'root' })
export class SelectivePreloadingStrategy implements PreloadingStrategy {
  preload(route: Route, load: () => Observable<any>): Observable<any> {
    // Preload if route has 'preload: true' in data
    if (route.data && route.data['preload']) {
      console.log('Preloading:', route.path);
      return load();
    } else {
      return of(null);
    }
  }
}

// Usage
const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'products',
    loadChildren: () => import('./products/products.module').then(m => m.ProductsModule),
    data: { preload: true }  // Preload after app boots
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule)
    // No preload: true, so won't preload
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      preloadingStrategy: SelectivePreloadingStrategy
    })
  ]
})
export class AppRoutingModule {}

// This loads products module in the background after app boots,
// so users get instant navigation when they click Products link
```

**Mermaid Diagram: Route Navigation Flow**

```mermaid
graph TD
    A["User clicks link<br/>router.navigate()"] --> B["Check CanDeactivate<br/>on current route"]
    B --> C{Guard allows<br/>navigation?}
    C -->|No| D["Navigation blocked"]
    C -->|Yes| E["Check CanActivate<br/>on new route"]
    E --> F{Guard allows?}
    F -->|No| G["Navigation blocked"]
    F -->|Yes| H["Resolve route data"]
    H --> I{Data resolved?}
    I -->|Error| J["Navigation fails"]
    I -->|Success| K["Activate component<br/>Update URL"]
    K --> L["Component ngOnInit()"]
```

---

## 📝 Interview Prep

### Common Questions

| Question | Key Concept |
|----------|-------------|
| "What's the difference between CanActivate and CanLoad?" | CanActivate checks on activation, CanLoad prevents module from even loading |
| "How do you pass data between routes?" | @Input, query params, state object, service, or route data |
| "What are route resolvers used for?" | Pre-fetch data before component initializes |
| "How does lazy loading improve performance?" | Reduces initial bundle, modules only load when needed |
| "How do you handle back button in SPAs?" | Location.back() or router.navigate() with history |

### Detailed Answers

#### Q1: What's the difference between CanActivate and CanLoad?

**Answer:**
- `CanActivate`: Checked when route is activated, happens *after* module is loaded
- `CanLoad`: Checked before lazy-loaded module is even fetched, prevents download

```typescript
// CanActivate: Still downloads module, then checks guard
{
  path: 'admin',
  loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
  canActivate: [AdminGuard]  // Downloads admin.js, THEN checks
}

// CanLoad: Checks BEFORE downloading module (saves bandwidth!)
{
  path: 'admin',
  loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
  canLoad: [AdminGuard]  // Checks, and if false, DOESN'T download admin.js
}

// Best practice: Use both
{
  path: 'admin',
  loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
  canLoad: [AdminGuard],
  canActivate: [AdminGuard]
}
```

**STAR Example:**
> **Situation:** Admin module was 2MB, being downloaded for all users regardless of permission  
> **Task:** Prevent non-admins from downloading admin code  
> **Action:** Changed CanActivate to CanLoad guard in lazy-loaded admin route  
> **Result:** Non-admin users never download admin module (saves 2MB), app startup 8x faster for regular users

---

#### Q2: How do route resolvers work?

**Answer:**
Resolvers pre-fetch data before component initializes. Navigation doesn't complete until resolver returns:

```typescript
// Resolver loads data before routing
@Injectable({ providedIn: 'root' })
export class UserResolver implements Resolve<User> {
  constructor(private userService: UserService) {}
  
  resolve(route: ActivatedRouteSnapshot): Observable<User> {
    const id = route.paramMap.get('id')!;
    return this.userService.getUser(id);  // Wait for this
  }
}

// Without resolver: Component initializes, then fetches data (loading state)
// With resolver: Data fetches first, THEN component initializes with data ready

// Usage in route
{
  path: 'users/:id',
  component: UserDetailComponent,
  resolve: { user: UserResolver }
}

// In component: Data is guaranteed to be there
ngOnInit() {
  const user = this.route.snapshot.data['user'];  // Already loaded!
  console.log(user.name);  // Works immediately, no loading state needed
}
```

**STAR Example:**
> **Situation:** Product detail page showed "Loading..." for 2 seconds, bad UX  
> **Task:** Make product data available immediately  
> **Action:** Added ProductResolver to fetch product before component initializes  
> **Result:** No loading state, product displays instantly, perceived performance 10x better

---

## ⚠️ Common Pitfalls

### Pitfall 1: Forgetting to Check Route Parameters in Subscription

**Problem:** Route parameter changes don't trigger reinitialization if you use snapshot.

```typescript
// ❌ BAD: Only loads once
@Component({
  selector: 'app-product-detail',
  template: `<h1>{{ product.name }}</h1>`
})
export class ProductDetailComponent implements OnInit {
  product: Product;
  
  constructor(private route: ActivatedRoute) {}
  
  ngOnInit() {
    this.product = this.route.snapshot.data['product'];
    // Problem: If user navigates to /products/123 then /products/456,
    // ngOnInit doesn't run again, component shows old product!
  }
}

// ✅ GOOD: Subscribe to route changes
export class ProductDetailComponent implements OnInit, OnDestroy {
  product: Product;
  private subscription: Subscription;
  
  constructor(private route: ActivatedRoute) {}
  
  ngOnInit() {
    this.subscription = this.route.params.subscribe(params => {
      // Runs when params change
      this.loadProduct(params['id']);
    });
  }
  
  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}

// ✅ BEST: Use async pipe
export class ProductDetailComponent {
  product$ = this.route.params.pipe(
    switchMap(params => this.productService.getProduct(params['id']))
  );
  
  constructor(private route: ActivatedRoute, private productService: ProductService) {}
}

// Template: {{ (product$ | async)?.name }}
```

---

### Pitfall 2: Not Handling Resolver Errors

**Problem:** If resolver fails, user gets blank page with no error message.

```typescript
// ❌ BAD: Resolver fails, no error handling
{
  path: 'products/:id',
  component: ProductDetailComponent,
  resolve: { product: ProductResolver }  // What if product doesn't exist?
}

// ✅ GOOD: Handle resolver errors
@Injectable({ providedIn: 'root' })
export class ProductResolver implements Resolve<Product> {
  constructor(
    private productService: ProductService,
    private router: Router
  ) {}
  
  resolve(route: ActivatedRouteSnapshot): Observable<Product | null> {
    const id = route.paramMap.get('id')!;
    return this.productService.getProduct(id).pipe(
      catchError(error => {
        console.error('Product not found:', id);
        this.router.navigate(['/products']);  // Redirect to products list
        return of(null);
      })
    );
  }
}
```

---

## 🧪 Hands-On Practice

### Lab 11: Angular Routing
**Location:** `labs/lab-11/`  
**Time:** 4-5 hours | **Difficulty:** 🟡 Intermediate

This lab suite covers the Angular Router, enabling you to build Single Page Applications (SPAs) with multiple views, navigation, and security.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Basic Routing](../../labs/lab-11/ex-01-basic-routing/README.md) | Configure the router, define routes, and use `router-outlet` to display components. |
| **Ex 02** | [Route Parameters](../../labs/lab-11/ex-02-route-parameters/README.md) | Pass data between routes using dynamic path parameters (e.g., `/products/:id`). |
| **Ex 03** | [Child Routes](../../labs/lab-11/ex-03-child-routes/README.md) | Create nested navigation structures for complex layouts like dashboards or settings pages. |
| **Ex 04** | [Lazy Loading](../../labs/lab-11/ex-04-lazy-loading/README.md) | Optimize application performance by loading feature modules only when requested. |
| **Ex 05** | [Route Guards](../../labs/lab-11/ex-05-route-guards/README.md) | Protect routes from unauthorized access using `CanActivate` and `CanDeactivate` guards. |
| **Ex 06** | [Resolvers](../../labs/lab-11/ex-06-resolvers/README.md) | Pre-fetch data before a route activates to ensure the view is ready for the user. |
| **Ex 07** | [Query Params & Fragments](../../labs/lab-11/ex-07-query-params-fragments/README.md) | Manage optional parameters and anchor scrolling for advanced navigation scenarios. |
| **Ex 08** | [Router Events](../../labs/lab-11/ex-08-router-events/README.md) | Listen to router events to implement loading indicators and analytics tracking. |

**Prerequisites:**
- Lab 10 (Angular Foundations) completed
- Understanding of Observables (RxJS)

**Learning Outcomes:**
- Ability to build multi-page SPAs
- Understanding of lazy loading for performance
- Proficiency in securing routes with guards

---

## ➡️ Next Steps

In Chapter 12, you'll learn forms and validation. You'll combine routing with form submission to create checkout flows that navigate based on form state.

---

## 📚 Key Takeaways

- **Lazy loading** reduces initial bundle size dramatically (80% possible)
- **Guards** control navigation before routes activate
- **CanLoad** prevents module from downloading (most efficient)
- **Resolvers** pre-fetch data before component initializes
- **Route parameters** must be subscribed to, not just snapshotted
- **Module architecture** enables code splitting and organizational structure


---

## 🧠 Interesting Questions
[Read Chapter 11 Interesting Questions](../../interesting-questions/ch11-interesting.md)

## 🎤 Interview Prep
[Read Chapter 11 Interview Questions](../../interviews/ch11-interviews.md)



## 💻 Coding Drills
[Start Chapter 11 Coding Drills](../../coding-drills/ch11-coding-drills.md)
