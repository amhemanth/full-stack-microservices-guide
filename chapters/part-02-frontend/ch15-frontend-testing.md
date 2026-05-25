# Chapter 15: Frontend Testing

[← Chapter 14: HTTP & Observables](ch14-http-observables.md) · [Chapter 16: C# Fundamentals →](../part-03-backend/ch16-csharp-fundamentals.md)

**Time Estimate:** 6-7 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Chapter 14 (HTTP & Observables)

---

## 🎯 Learning Objectives

1. ✅ **Design** testable component and service architectures
2. ✅ **Implement** unit tests with Jasmine and component tests with TestBed
3. ✅ **Explain** testing strategies (unit, integration, E2E) and when to use each
4. ✅ **Troubleshoot** flaky tests and testing issues
5. ✅ **Optimize** test performance and coverage
6. ✅ **Apply** mocking strategies for services and HTTP calls

> 💡 **Quick Tip:** Test behavior, not implementation. A test should verify that "clicking Add button increases count" not "that countIncrement() was called." Tests are documentation—they show what code should do.

---

## 🤔 Fun Conceptual Questions

### Q1: Why Are Tests Important If Code Works?

**The Scenario:**  
You have working code. Does it need tests?

```typescript
// Works fine, but what happens 6 months later?
export class UserService {
  getUser(id: number): User {
    const users = [
      { id: 1, name: "Alice" },
      { id: 2, name: "Bob" }
    ];
    return users[id];  // Bug: Array index out of bounds!
  }
}

// Component using this
@Component({
  template: `<p>{{ (user$ | async)?.name }}</p>`
})
export class UserComponent implements OnInit {
  user$: Observable<User>;
  
  ngOnInit() {
    this.user$ = this.userService.getUser(1);
  }
}

// What happens with getUser(999)?
// Returns undefined, template breaks
```

**Answer:**  
Tests catch bugs BEFORE users see them:

```typescript
// Test: What SHOULD happen
describe('UserService', () => {
  it('should return user by ID', () => {
    const user = service.getUser(1);
    expect(user.name).toBe('Alice');
  });
  
  it('should return undefined for invalid ID', () => {
    const user = service.getUser(999);
    expect(user).toBeUndefined();  // This fails! Forces fix
  });
});

// Forces rewrite:
getUser(id: number): User | undefined {
  return this.users.find(u => u.id === id);  // Proper implementation
}
```

Tests also document expected behavior. New developers read tests to understand requirements.

**Why This Matters:**  
Without tests, refactoring is scary (what if I break something?). With tests, refactoring is safe—tests tell you immediately if something breaks.

---

### Q2: What's the Difference Between Unit Tests, Integration Tests, and E2E Tests?

**The Scenario:**  
You have a checkout flow:
1. User fills form
2. Form submits to API
3. API returns order confirmation
4. Component displays confirmation

What should you test?

**Answer:**

| Test Type | Tests | Example | Speed | Coverage |
|-----------|-------|---------|-------|----------|
| **Unit** | Single function in isolation | UserService.getUser() | Fast | Low |
| **Integration** | How components work together | Checkout form + API integration | Medium | Medium |
| **E2E** | Full user workflow in browser | Fill form → Submit → See confirmation | Slow | High |

```typescript
// UNIT TEST: Test UserService.getUser() without API
describe('UserService - Unit', () => {
  let service: UserService;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserService]
    });
    service = TestBed.inject(UserService);
  });
  
  it('should return user by ID', () => {
    const user = service.getUser(1);
    expect(user.name).toBe('Alice');
  });
});

// INTEGRATION TEST: Test component using mocked service
describe('UserComponent - Integration', () => {
  let component: UserComponent;
  let fixture: ComponentFixture<UserComponent>;
  let mockUserService: jasmine.SpyObj<UserService>;
  
  beforeEach(async () => {
    mockUserService = jasmine.createSpyObj('UserService', ['getUser']);
    mockUserService.getUser.and.returnValue(
      of({ id: 1, name: 'Alice' })
    );
    
    await TestBed.configureTestingModule({
      declarations: [UserComponent],
      providers: [
        { provide: UserService, useValue: mockUserService }
      ]
    }).compileComponents();
    
    fixture = TestBed.createComponent(UserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  
  it('should display user name', () => {
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('p').textContent).toContain('Alice');
  });
});

// E2E TEST: Real browser, no mocks
describe('Checkout E2E', () => {
  it('should complete checkout flow', () => {
    // Actually visit website in browser
    cy.visit('/checkout');
    
    // Fill form
    cy.get('input[name="email"]').type('user@example.com');
    cy.get('input[name="card"]').type('4111111111111111');
    cy.get('button[type="submit"]').click();
    
    // Verify result
    cy.contains('Order confirmed!').should('be.visible');
  });
});
```

**Why This Matters:**  
Unit tests are fast but miss integration bugs. E2E tests catch real issues but are slow. Best practice: Many unit tests + some integration tests + few E2E tests (pyramid).

---

## 16.1 Unit Testing Services

```typescript
describe('ProductService', () => {
  let service: ProductService;
  let httpTestingController: HttpTestingController;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService]
    });
    
    service = TestBed.inject(ProductService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });
  
  afterEach(() => {
    // Verify no outstanding HTTP requests
    httpTestingController.verify();
  });
  
  it('should fetch products', () => {
    const mockProducts = [
      { id: 1, name: 'Product 1', price: 10 },
      { id: 2, name: 'Product 2', price: 20 }
    ];
    
    service.getProducts().subscribe(products => {
      expect(products.length).toBe(2);
      expect(products[0].name).toBe('Product 1');
    });
    
    // Verify HTTP request was made
    const req = httpTestingController.expectOne('/api/products');
    expect(req.request.method).toBe('GET');
    
    // Respond with mock data
    req.flush(mockProducts);
  });
  
  it('should create product', () => {
    const newProduct = { name: 'New Product', price: 30 };
    
    service.createProduct(newProduct).subscribe(result => {
      expect(result.id).toBe(3);
    });
    
    const req = httpTestingController.expectOne('/api/products');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newProduct);
    
    req.flush({ id: 3, ...newProduct });
  });
  
  it('should handle errors', () => {
    service.getProducts().subscribe(
      () => fail('Should have failed'),
      error => {
        expect(error.status).toBe(500);
      }
    );
    
    const req = httpTestingController.expectOne('/api/products');
    req.error(new ErrorEvent('Network error'), {
      status: 500,
      statusText: 'Server Error'
    });
  });
});
```

---

## 16.2 Component Testing with TestBed

```typescript
describe('ProductCardComponent', () => {
  let component: ProductCardComponent;
  let fixture: ComponentFixture<ProductCardComponent>;
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductCardComponent],
      imports: [CommonModule]
    }).compileComponents();
    
    fixture = TestBed.createComponent(ProductCardComponent);
    component = fixture.componentInstance;
  });
  
  it('should display product', () => {
    component.product = {
      id: 1,
      name: 'Laptop',
      price: 999,
      description: 'High-performance laptop'
    };
    
    fixture.detectChanges();  // Trigger change detection
    
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('h3').textContent).toContain('Laptop');
    expect(compiled.querySelector('p').textContent).toContain('$999');
  });
  
  it('should emit event when Add to Cart clicked', () => {
    component.product = { id: 1, name: 'Laptop', price: 999 };
    spyOn(component.cartAdd, 'emit');
    
    fixture.detectChanges();
    
    const button = fixture.debugElement.query(By.css('button'));
    button.nativeElement.click();
    
    expect(component.cartAdd.emit).toHaveBeenCalledWith(component.product);
  });
  
  it('should apply disabled state when out of stock', () => {
    component.product = { id: 1, name: 'Laptop', price: 999, stock: 0 };
    
    fixture.detectChanges();
    
    const button = fixture.debugElement.query(By.css('button'));
    expect(button.nativeElement.disabled).toBe(true);
  });
});
```

  ---

  ## 16.x Testing Fundamentals & the Test Pyramid

  Before diving deeper into Angular-specific testing tools, keep this high-level model in mind:

  - **Unit tests (many):** Fast, isolated tests for pure functions, pipes, and simple services.
  - **Integration tests (some):** Components + services + templates working together.
  - **End-to-end (E2E) tests (few):** Real browser scenarios covering full user flows.

  ```text
        E2E (few)
      Integration (some)
    Unit tests (many)
  ```

  **Guidelines:**

  - Put most tests at the **unit** level (fast feedback, easy to run in CI).
  - Use **integration** tests to cover key component/service boundaries (e.g., checkout flow UI + validation).
  - Reserve **E2E** tests for critical journeys (signup, login, payment, checkout).

  When you read later chapters (backend testing, microservices, CI/CD), look for how this same pyramid idea appears again for **API tests**, **contract tests**, and **system tests**.

---

## 16.3 Testing Forms

```typescript
describe('CheckoutFormComponent', () => {
  let component: CheckoutFormComponent;
  let fixture: ComponentFixture<CheckoutFormComponent>;
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CheckoutFormComponent],
      imports: [ReactiveFormsModule]
    }).compileComponents();
    
    fixture = TestBed.createComponent(CheckoutFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  
  it('should create invalid form', () => {
    expect(component.form.valid).toBeFalsy();
  });
  
  it('should validate email field', () => {
    const emailControl = component.form.get('email');
    
    emailControl?.setValue('');
    expect(emailControl?.hasError('required')).toBeTruthy();
    
    emailControl?.setValue('invalid-email');
    expect(emailControl?.hasError('email')).toBeTruthy();
    
    emailControl?.setValue('valid@example.com');
    expect(emailControl?.valid).toBeTruthy();
  });
  
  it('should mark form as dirty when changed', () => {
    expect(component.form.pristine).toBeTruthy();
    
    component.form.get('email')?.setValue('user@example.com');
    
    expect(component.form.dirty).toBeTruthy();
  });
  
  it('should submit form', fakeAsync(() => {
    component.form.patchValue({
      email: 'user@example.com',
      address: {
        street: '123 Main St',
        city: 'NYC',
        zip: '10001'
      }
    });
    
    spyOn(component, 'submit');
    
    component.form.get('terms')?.setValue(true);
    fixture.detectChanges();
    
    const submitBtn = fixture.debugElement.query(By.css('button[type="submit"]'));
    submitBtn.nativeElement.click();
    
    expect(component.submit).toHaveBeenCalled();
  }));
});
```

---

## 16.4 Mocking Services

```typescript
// Create mock service
const mockUserService = {
  getUser: jasmine.createSpy('getUser').and.returnValue(
    of({ id: 1, name: 'Alice' })
  ),
  updateUser: jasmine.createSpy('updateUser').and.returnValue(
    of({ id: 1, name: 'Bob' })
  )
};

// OR use jasmine.createSpyObj
const mockUserService = jasmine.createSpyObj('UserService', [
  'getUser',
  'updateUser',
  'deleteUser'
]);

// Use in test
TestBed.configureTestingModule({
  providers: [
    { provide: UserService, useValue: mockUserService }
  ]
});

const service = TestBed.inject(UserService);

// Configure spy
mockUserService.getUser.and.returnValue(of({ id: 1, name: 'Alice' }));

// Verify it was called with correct arguments
expect(service.getUser).toHaveBeenCalledWith(1);

// Verify call count
expect(service.updateUser).toHaveBeenCalledTimes(2);

// Chain multiple calls
mockUserService.getUser.and.returnValues(
  of({ id: 1, name: 'Alice' }),
  of({ id: 2, name: 'Bob' })
);
```

---

## 16.5 E2E Testing with Cypress

```typescript
// cypress/e2e/checkout.cy.ts
describe('Checkout Flow', () => {
  beforeEach(() => {
    cy.visit('/');
  });
  
  it('should complete checkout', () => {
    // Navigate to products
    cy.get('a[href="/products"]').click();
    cy.url().should('include', '/products');
    
    // Select product
    cy.get('[data-testid="product-card"]').first().click();
    cy.url().should('match', /\/products\/\d+/);
    
    // Add to cart
    cy.get('button:contains("Add to Cart")').click();
    cy.get('[data-testid="cart-count"]').should('contain', '1');
    
    // Go to checkout
    cy.get('a[href="/checkout"]').click();
    
    // Fill form
    cy.get('input[name="email"]').type('user@example.com');
    cy.get('input[name="cardNumber"]').type('4111111111111111');
    cy.get('input[name="expiry"]').type('12/25');
    cy.get('input[name="cvc"]').type('123');
    
    // Submit
    cy.get('button[type="submit"]:contains("Place Order")').click();
    
    // Verify success
    cy.url().should('include', '/order-confirmation');
    cy.get('h1').should('contain', 'Order Confirmed');
  });
  
  it('should show error for invalid card', () => {
    cy.visit('/checkout');
    
    cy.get('input[name="cardNumber"]').type('1111111111111111');  // Invalid
    cy.get('button[type="submit"]').click();
    
    cy.get('[data-testid="error-message"]').should(
      'contain',
      'Invalid card number'
    );
  });
});
```

---

## 📝 Interview Prep

### Common Questions

| Question | Key Concept |
|----------|-------------|
| "What's the testing pyramid and why is it important?" | Many unit, some integration, few E2E tests |
| "How do you test async code in Angular?" | Use fakeAsync/tick or async/done |
| "How do you mock HTTP requests in tests?" | HttpTestingController, HttpClientTestingModule |
| "What should you test?" | Behavior, not implementation details |

### Detailed Answers

#### Q1: How do you test async code in Angular?

**Answer:**
Use `fakeAsync` and `tick` to control time, or `async` and `done`:

```typescript
// Method 1: fakeAsync + tick
it('should load data after delay', fakeAsync(() => {
  component.ngOnInit();
  
  expect(component.loading).toBe(true);
  
  tick(1000);  // Advance time by 1 second
  
  expect(component.loading).toBe(false);
  expect(component.data).toEqual(expectedData);
}));

// Method 2: async + done
it('should load data', (done) => {
  component.loadData().subscribe(() => {
    expect(component.data).toEqual(expectedData);
    done();  // Tell test we're done
  });
});

// Method 3: Just using subscribe (most common)
it('should load data', () => {
  service.getData().subscribe(data => {
    expect(data).toEqual(expectedData);
  });
});
```

---

## ⚠️ Common Pitfalls

### Pitfall 1: Testing Implementation Instead of Behavior

**Problem:** Tests break when you refactor, even though behavior doesn't change.

```typescript
// ❌ BAD: Tests implementation (method names)
it('should add to cart', () => {
  spyOn(component, 'incrementCartCount');
  spyOn(component, 'updateTotalPrice');
  
  component.addToCart();
  
  expect(component.incrementCartCount).toHaveBeenCalled();
  expect(component.updateTotalPrice).toHaveBeenCalled();
});

// ✅ GOOD: Tests behavior (user-visible outcome)
it('should add to cart', () => {
  component.cart = [];
  component.addToCart({ id: 1, price: 10 });
  
  expect(component.cart.length).toBe(1);
  expect(component.totalPrice).toBe(10);
});
```

---

### Pitfall 2: Forgetting fixture.detectChanges()

**Problem:** Component isn't initialized, template doesn't update.

```typescript
// ❌ BAD: Component not initialized
it('should display user', () => {
  component.user = { name: 'Alice' };
  // Missing: fixture.detectChanges();
  
  const element = fixture.nativeElement.querySelector('p');
  expect(element.textContent).toContain('Alice');  // Fails! Template not rendered
});

// ✅ GOOD: Call detectChanges
it('should display user', () => {
  component.user = { name: 'Alice' };
  fixture.detectChanges();  // Trigger change detection
  
  const element = fixture.nativeElement.querySelector('p');
  expect(element.textContent).toContain('Alice');
});
```

---

## 🧪 Hands-On Practice

### Lab 15: Frontend Testing
**Location:** `labs/lab-15/`  
**Time:** 5-6 hours | **Difficulty:** 🔴 Advanced

This lab suite covers the full spectrum of frontend testing in Angular, from unit tests for individual services to end-to-end tests for critical user flows.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Unit Testing Basics](../../labs/lab-15/ex-01-unit-testing-basics/README.md) | Write your first Jasmine tests to verify the logic of simple TypeScript classes. |
| **Ex 02** | [Testing Services](../../labs/lab-15/ex-02-testing-services/README.md) | Test Angular services with dependencies using `TestBed` and mocks. |
| **Ex 03** | [Testing Components](../../labs/lab-15/ex-03-testing-components/README.md) | Verify component rendering, inputs/outputs, and interaction using the `ComponentFixture`. |
| **Ex 04** | [Testing Forms](../../labs/lab-15/ex-04-testing-forms/README.md) | Ensure your forms validate input correctly and update the model as expected. |
| **Ex 05** | [Testing Observables](../../labs/lab-15/ex-05-testing-observables/README.md) | Test asynchronous streams using `fakeAsync`, `tick`, and marble testing diagrams. |
| **Ex 06** | [Testing Directives & Pipes](../../labs/lab-15/ex-06-testing-directives-pipes/README.md) | Isolate and test custom directives and pipes to ensure they transform the UI correctly. |
| **Ex 07** | [Integration Testing](../../labs/lab-15/ex-07-integration-testing/README.md) | Test how multiple components interact with each other and with services. |
| **Ex 08** | [E2E Testing (Cypress)](../../labs/lab-15/ex-08-e2e-testing-cypress/README.md) | Write end-to-end tests that run in a real browser to verify the user journey. |

**Prerequisites:**
- Lab 14 (HTTP & Observables) completed
- Basic understanding of Jasmine/Karma

**Learning Outcomes:**
- Ability to write maintainable unit and integration tests
- Proficiency in mocking dependencies
- Confidence in refactoring code backed by a solid test suite

---

## ➡️ Next Steps

You've completed Part 2: Frontend Mastery! You can now build production-ready Angular applications with TypeScript, routing, forms, state management, HTTP integration, and comprehensive tests.

In Part 3, you'll learn backend development with .NET and C#. You'll build APIs that your Angular frontend consumes.

---

## 📚 Key Takeaways

- **Test behavior**, not implementation (tests survive refactoring)
- **Mock external dependencies** (services, HTTP) for unit tests
- **Use async pipe** to avoid subscription testing issues
- **Testing pyramid**: Many unit tests + some integration tests + few E2E tests
- **fakeAsync + tick** for controlling async time in tests
- **HttpTestingController** to mock HTTP in unit tests
- **Cypress** for realistic E2E testing
- **Aim for 80%+ coverage** of critical paths


---

## 🧠 Interesting Questions
[Read Chapter 15 Interesting Questions](../../interesting-questions/ch15-interesting.md)

## 🎤 Interview Prep
[Read Chapter 15 Interview Questions](../../interviews/ch15-interviews.md)



## 💻 Coding Drills
[Start Chapter 15 Coding Drills](../../coding-drills/ch15-coding-drills.md)
