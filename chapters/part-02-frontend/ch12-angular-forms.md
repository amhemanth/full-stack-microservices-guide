# Chapter 12: Forms & Validation

[← Chapter 11: Angular Routing & Navigation](ch11-angular-routing.md) · [Chapter 13: State Management →](ch13-state-management.md)

**Time Estimate:** 5-6 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 11 (Angular Foundations)

---

## 🎯 Learning Objectives

1. ✅ **Design** form architectures choosing between template-driven and reactive approaches
2. ✅ **Implement** custom validators and async validators for complex business rules
3. ✅ **Explain** how reactive forms track dirty state and enable undo/redo patterns
4. ✅ **Troubleshoot** validation errors and form state issues
5. ✅ **Optimize** form performance with update strategies and status tracking
6. ✅ **Apply** form security (CSRF protection, input sanitization)

> 💡 **Quick Tip:** Reactive forms give you fine-grained control over state. Template-driven forms are simpler but less testable. Use reactive for complex forms, template-driven for simple contact forms.

---

## 🤔 Fun Conceptual Questions

### Q1: Why Is Form State Management So Hard?

**The Scenario:**  
A checkout form needs to track:
- User-entered data (email, address, card)
- Validation errors
- Which fields user has interacted with (dirty state)
- Whether form has been submitted
- Whether API call is pending
- Whether there were server-side errors

```typescript
// ❌ BAD: Managing state manually
@Component({
  template: `
    <input [value]="email" (change)="email = $event.target.value" />
    <span *ngIf="emailError && emailDirty">{{ emailError }}</span>
  `
})
export class BadFormComponent {
  email = '';
  emailError = '';
  emailDirty = false;
  isSubmitting = false;
  
  onEmailChange(value: string) {
    this.email = value;
    this.emailDirty = true;
    // Validate manually...
    if (!value.includes('@')) {
      this.emailError = 'Invalid email';
    } else {
      this.emailError = '';
    }
  }
  
  async submit() {
    this.isSubmitting = true;
    try {
      await this.api.submitForm(this.email);
    } catch (error) {
      this.submitError = error.message;
    }
    this.isSubmitting = false;
  }
}
```

**Answer:**  
Reactive forms create a form model that tracks all state automatically:

```typescript
// ✅ GOOD: Reactive forms handle state
@Component({
  template: `
    <form [formGroup]="form">
      <input formControlName="email" />
      <span *ngIf="form.get('email')?.hasError('email') && form.get('email')?.touched">
        Invalid email
      </span>
    </form>
  `
})
export class GoodFormComponent {
  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  });
  
  async submit() {
    const result = await this.api.submitForm(this.form.value);
  }
}
```

FormGroup automatically tracks:
- `value` - Current form values
- `valid` - Is form passing all validators?
- `dirty` - Has user changed anything?
- `touched` - Has user interacted with field?
- `errors` - What validation failed?

**Why This Matters:**  
Form state is complex. Reactive forms encode best practices. Without them, you'll reinvent the same tracking logic in every component.

---

### Q2: What's the Difference Between Template-Driven and Reactive Forms?

**The Scenario:**  
Building a simple contact form vs a complex checkout wizard.

**Template-Driven (Simple):**
```html
<form (ngSubmit)="onSubmit(form)" #form="ngForm">
  <input name="email" ngModel required email />
  <input name="message" ngModel required />
  <button>Send</button>
</form>
```

**Reactive (Complex):**
```typescript
form = new FormGroup({
  email: new FormControl('', [Validators.required, Validators.email]),
  message: new FormControl('', Validators.required)
});

<form [formGroup]="form" (ngSubmit)="onSubmit()">
  <input formControlName="email" />
  <input formControlName="message" />
  <button>Send</button>
</form>
```

**Answer:**

| Feature | Template-Driven | Reactive |
|---------|-----------------|----------|
| **Complexity** | Simpler code | More boilerplate |
| **Form object** | Implicit (in template) | Explicit (in component) |
| **Validation** | Built-in validators | Full control |
| **Testing** | Hard (magic in template) | Easy (pure TypeScript) |
| **Async validation** | Harder | First-class support |
| **Dynamic forms** | Not great | Excellent |
| **Best for** | Simple forms | Complex, multi-step forms |

**Why This Matters:**  
Wrong choice = pain. Template-driven seems simpler but becomes a nightmare for complex forms. Reactive is more verbose but pays off quickly.

---

## 13.1 Template-Driven Forms (Simple)

For simple forms with basic validation:

```html
<form (ngSubmit)="onSubmit(contactForm)" #contactForm="ngForm">
  <!-- Input with validation -->
  <input 
    name="email" 
    [(ngModel)]="email" 
    required 
    email 
    #emailControl="ngModelControl"
  />
  
  <!-- Show validation errors -->
  <span *ngIf="emailControl.invalid && emailControl.touched">
    <span *ngIf="emailControl.errors?.['required']">Email is required</span>
    <span *ngIf="emailControl.errors?.['email']">Invalid email</span>
  </span>
  
  <!-- Form submit button -->
  <button [disabled]="contactForm.invalid">Submit</button>
</form>
```

```typescript
@Component({
  template: `... template above ...`
})
export class ContactFormComponent {
  email = '';
  
  onSubmit(form: NgForm) {
    console.log(form.value);  // { email: 'user@example.com' }
    console.log(form.valid);  // true/false
  }
}
```

---

## 13.2 Reactive Forms (Complex)

For complex forms with custom logic and async validation:

```typescript
@Component({
  selector: 'app-checkout-form',
  template: `
    <form [formGroup]="checkoutForm" (ngSubmit)="submit()">
      
      <!-- Email field -->
      <div>
        <input formControlName="email" placeholder="Email" />
        <span *ngIf="email.invalid && email.touched" class="error">
          {{ getErrorMessage('email') }}
        </span>
      </div>
      
      <!-- Address nested form group -->
      <div formGroupName="address">
        <input formControlName="street" placeholder="Street" />
        <input formControlName="city" placeholder="City" />
        <input formControlName="zip" placeholder="ZIP" />
      </div>
      
      <!-- Conditional field based on form state -->
      <div *ngIf="checkoutForm.get('paymentMethod')?.value === 'credit-card'">
        <input formControlName="cardNumber" placeholder="Card Number" />
      </div>
      
      <!-- Form status -->
      <p *ngIf="checkoutForm.pending">Validating...</p>
      <button [disabled]="checkoutForm.invalid || checkoutForm.pending">
        Submit
      </button>
    </form>
  `
})
export class CheckoutFormComponent {
  checkoutForm: FormGroup;
  
  get email() { return this.checkoutForm.get('email')!; }
  
  constructor(
    private formBuilder: FormBuilder,
    private emailService: EmailService
  ) {
    this.checkoutForm = this.createForm();
  }
  
  createForm(): FormGroup {
    return this.formBuilder.group({
      email: [
        '',
        [Validators.required, Validators.email],
        [this.emailValidator()]  // Async validator: Check if email exists
      ],
      
      address: this.formBuilder.group({
        street: ['', Validators.required],
        city: ['', Validators.required],
        zip: ['', [Validators.required, Validators.pattern(/^\d{5}$/)]]
      }),
      
      paymentMethod: ['credit-card'],  // Default value
      
      terms: [false, Validators.requiredTrue]  // Must check box
    });
  }
  
  // Async validator: Make HTTP call to check email
  emailValidator() {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) return of(null);
      
      return this.emailService.checkEmailExists(control.value).pipe(
        map(exists => exists ? { emailExists: true } : null),
        catchError(() => of(null))
      );
    };
  }
  
  getErrorMessage(fieldName: string): string {
    const control = this.checkoutForm.get(fieldName);
    
    if (control?.hasError('required')) {
      return `${fieldName} is required`;
    }
    if (control?.hasError('email')) {
      return 'Invalid email format';
    }
    if (control?.hasError('emailExists')) {
      return 'Email already registered';
    }
    if (control?.hasError('pattern')) {
      return 'Invalid format';
    }
    return 'Invalid';
  }
  
  async submit() {
    if (!this.checkoutForm.valid) return;
    
    try {
      const result = await this.api.submitCheckout(this.checkoutForm.value);
      console.log('Checkout successful:', result);
    } catch (error) {
      console.error('Checkout failed:', error);
    }
  }
}
```

---

## Interview Q&A: Large Forms, Performance, and Load Time

**Q: How do you handle rendering or fetching 10,000+ records in Angular?**

- Avoid rendering all 10k rows in the DOM at once.
- Use:
  - **Server-side pagination or infinite scroll** (API returns small pages).
  - **Virtual scrolling** (e.g., `cdk-virtual-scroll-viewport`) so only visible rows are in the DOM.
  - **Server-side filtering/sorting** instead of filtering huge arrays in the browser.
- Keep row components light:
  - Use `ChangeDetectionStrategy.OnPush`.
  - Use `trackBy` with `*ngFor` to avoid re-rendering unchanged rows.

**Q: How do you measure API response time and UI load time in Angular?**

- **Browser tools:**
  - Chrome DevTools **Network** tab to see request duration, payload size, and waterfall.
  - **Performance** tab to record and inspect scripting/layout/paint time.
- **In code:**
  - Measure before/after timestamps around HTTP calls or use an interceptor to log durations.
  - Use `performance.now()` for more precise timings when needed.

**Q: How can you reduce initial load time for a large Angular app?**

- Enable **lazy-loaded routes** for non-critical features.
- Turn on production build optimizations (tree shaking, minification).
- Optimize assets:
  - Compress and resize images.
  - Enable Gzip/Brotli on the server.
- Use OnPush change detection where appropriate and avoid heavy work inside templates.

---

## 13.3 Custom Validators

```typescript
// Validator function (validates a single control)
function minValueValidator(min: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;  // Don't validate empty value
    
    return control.value >= min ? null : { minValue: { min } };
  };
}

// Cross-field validator (validates multiple controls)
function passwordMatchValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const password = group.get('password')?.value;
    const confirm = group.get('passwordConfirm')?.value;
    
    return password === confirm ? null : { passwordMismatch: true };
  };
}

// Async validator (calls API)
function emailExistsValidator(service: UserService): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (!control.value) return of(null);
    
    return service.checkEmail(control.value).pipe(
      map(exists => exists ? { emailExists: true } : null),
      catchError(() => of(null))
    );
  };
}

// Using validators
const form = this.formBuilder.group({
  age: ['', minValueValidator(18)],
  email: ['', [Validators.required], [emailExistsValidator(this.userService)]],
  
  passwords: this.formBuilder.group({
    password: ['', Validators.required],
    passwordConfirm: ['', Validators.required]
  }, { validators: passwordMatchValidator() })
});
```

---

## 13.4 Dynamic Forms (Add/Remove Fields)

```typescript
// For arrays of fields (like line items in order)
form = this.formBuilder.group({
  items: this.formBuilder.array([])
});

get items(): FormArray {
  return this.form.get('items') as FormArray;
}

addItem() {
  this.items.push(this.formBuilder.group({
    productId: ['', Validators.required],
    quantity: [1, [Validators.required, Validators.min(1)]]
  }));
}

removeItem(index: number) {
  this.items.removeAt(index);
}

// Template
<div formArrayName="items">
  <div *ngFor="let item of items.controls; let i = index" [formGroupName]="i">
    <input formControlName="productId" />
    <input formControlName="quantity" type="number" />
    <button (click)="removeItem(i)">Remove</button>
  </div>
</div>

<button (click)="addItem()">Add Item</button>
```

---

## 13.5 Form Value Changes and State Tracking

```typescript
@Component({
  selector: 'app-form-state',
  template: `
    <form [formGroup]="form">
      <input formControlName="name" />
      
      <!-- Show if form has unsaved changes -->
      <span *ngIf="form.dirty">Unsaved changes</span>
      
      <!-- Show if user has interacted with field -->
      <span *ngIf="form.get('name')?.touched">You've interacted with name</span>
    </form>
  `
})
export class FormStateComponent implements OnInit {
  form = new FormGroup({
    name: new FormControl('')
  });
  
  ngOnInit() {
    // Listen to form value changes (debounced for performance)
    this.form.valueChanges
      .pipe(
        debounceTime(300),  // Wait 300ms after user stops typing
        distinctUntilChanged(),  // Only if value actually changed
        takeUntil(this.destroy$)
      )
      .subscribe(value => {
        console.log('Form changed:', value);
        this.autoSave(value);
      });
    
    // Listen to form status changes
    this.form.statusChanges.subscribe(status => {
      console.log('Form valid:', status === 'VALID');
    });
  }
  
  private autoSave(data: any) {
    // Debounced auto-save
    this.api.autosave(data);
  }
  
  reset() {
    this.form.reset();  // Clear values and reset dirty state
  }
  
  markAsPristine() {
    this.form.markAsPristine();  // Remove "unsaved" indicator
  }
}

// Form state properties
form.value                 // Current values
form.valid                 // Are all validators passing?
form.invalid               // Opposite of valid
form.pending               // Waiting for async validation?
form.errors                // Cross-form validation errors
form.dirty                 // Has user changed anything?
form.pristine              // Opposite of dirty (fresh form)
form.touched               // Has user interacted?
form.untouched             // Opposite of touched
form.disabled              // Is form disabled?
form.enabled               // Can user interact?

// Per-field state
control.value              // Current value
control.valid              // Valid?
control.invalid            // Invalid?
control.errors             // What validation failed?
control.hasError('email')  // Check specific error
control.dirty              // Changed by user?
control.touched            // User interacted?
```

---

## 📝 Interview Prep

### Common Questions

| Question | Key Concept |
|----------|-------------|
| "When would you use template-driven vs reactive forms?" | Simple/basic vs complex/advanced |
| "How do you validate emails asynchronously?" | AsyncValidatorFn that calls API |
| "How do you disable form submission while request is pending?" | Check form.pending in submit |
| "What's the difference between dirty and touched?" | dirty = changed, touched = interacted |

### Detailed Answers

#### Q1: When would you use template-driven vs reactive forms?

**Answer:**
- **Template-driven**: Simple forms (login, contact, search)
- **Reactive**: Complex forms (checkout, surveys, dynamic fields)

```typescript
// Template-driven: Login form (5 fields, simple)
<form (ngSubmit)="login(form)" #form="ngForm">
  <input name="email" [(ngModel)]="email" required email />
  <input name="password" [(ngModel)]="password" required />
  <button>Login</button>
</form>

// Reactive: Checkout form (nested, dynamic, async validation)
form = this.fb.group({
  email: ['', [Validators.email], [asyncEmailValidator()]],
  items: this.fb.array([]),
  paymentMethod: ['card'],
  terms: [false, Validators.requiredTrue]
});
```

**STAR Example:**
> **Situation:** Started with template-driven forms for all features  
> **Task:** Build complex checkout wizard with 20+ fields, nested sections, async email validation  
> **Action:** Switched from template-driven to reactive forms for checkout feature  
> **Result:** Code clarity improved 10x, testing became straightforward, error handling centralized

---

#### Q2: How do you validate emails asynchronously?

**Answer:**
Use AsyncValidatorFn to call an API and check if email already exists:

```typescript
function asyncEmailValidator(service: UserService): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    // 1. Don't validate if empty
    if (!control.value) return of(null);
    
    // 2. Call API to check if email exists
    return service.checkEmailExists(control.value).pipe(
      // 3. If exists, return validation error
      map(exists => exists ? { emailTaken: true } : null),
      
      // 4. Handle API errors (assume email is OK if API fails)
      catchError(() => of(null))
    );
  };
}

// Usage in form
const form = this.fb.group({
  email: [
    '',
    [Validators.required, Validators.email],  // Sync validators first
    [asyncEmailValidator(this.userService)]    // Then async
  ]
});

// While validating, form.pending is true
// UI can show: "Checking availability..."
```

---

## ⚠️ Common Pitfalls

### Pitfall 1: Blocking Form Submission While Validation Pending

**Problem:** User clicks submit multiple times while async validation is running.

```typescript
// ❌ BAD: User can submit multiple times
async submit() {
  const result = await this.api.submitForm(this.form.value);
}

// ✅ GOOD: Check form.pending and disable button
<button [disabled]="form.invalid || form.pending">Submit</button>

async submit() {
  if (!this.form.valid || this.form.pending) return;
  const result = await this.api.submitForm(this.form.value);
}
```

---

### Pitfall 2: Forgetting to Unsubscribe from Form Changes

**Problem:** valueChanges subscription never unsubscribes, causing memory leaks and duplicate subscriptions.

```typescript
// ❌ BAD: Memory leak
ngOnInit() {
  this.form.valueChanges.subscribe(value => {
    this.save(value);  // Runs forever, even after component destroyed
  });
}

// ✅ GOOD: Unsubscribe in ngOnDestroy
private destroy$ = new Subject<void>();

ngOnInit() {
  this.form.valueChanges
    .pipe(takeUntil(this.destroy$))
    .subscribe(value => this.save(value));
}

ngOnDestroy() {
  this.destroy$.next();
  this.destroy$.complete();
}
```

---

## 🧪 Hands-On Practice

### Lab 12: Angular Forms
**Location:** `labs/lab-12/`  
**Time:** 4-5 hours | **Difficulty:** 🟡 Intermediate

This lab suite explores the two approaches to handling user input in Angular: Template-Driven Forms and Reactive Forms. You will build robust forms with validation, dynamic fields, and custom controls.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Template-Driven Forms](../../labs/lab-12/ex-01-template-driven/README.md) | Build simple forms using `ngModel` and template directives for validation. |
| **Ex 02** | [Reactive Forms Basics](../../labs/lab-12/ex-02-reactive-forms-basics/README.md) | Create explicit form models using `FormControl` and `FormGroup` for better scalability. |
| **Ex 03** | [Form Validation](../../labs/lab-12/ex-03-form-validation/README.md) | Apply built-in validators (required, minLength, pattern) and display error messages. |
| **Ex 04** | [Custom Validators](../../labs/lab-12/ex-04-custom-validators/README.md) | Write reusable validation logic (e.g., password strength, forbidden words) as functions. |
| **Ex 05** | [Async Validators](../../labs/lab-12/ex-05-async-validators/README.md) | Implement validators that check against a backend API (e.g., username availability). |
| **Ex 06** | [Dynamic Forms (FormArray)](../../labs/lab-12/ex-06-dynamic-forms/README.md) | Manage lists of form controls dynamically (e.g., adding multiple addresses). |
| **Ex 07** | [Form Events & ValueChanges](../../labs/lab-12/ex-07-form-events/README.md) | React to user input in real-time to implement auto-save or dependent fields. |
| **Ex 08** | [ControlValueAccessor](../../labs/lab-12/ex-08-control-value-accessor/README.md) | Create custom form controls that integrate seamlessly with Angular's form API. |

**Prerequisites:**
- Lab 11 (Angular Routing) completed
- Understanding of TypeScript classes and decorators

**Learning Outcomes:**
- Ability to choose the right form strategy for the task
- Proficiency in validating user input synchronously and asynchronously
- Skill in building complex, dynamic forms

---

## ➡️ Next Steps

In Chapter 13, you'll learn state management with RxJS. You'll use observables to share form state across components and manage complex data flows.

---

## 📚 Key Takeaways

- **Reactive forms** are explicit, testable, and handle complex cases
- **Template-driven forms** are simpler but less scalable
- **AsyncValidatorFn** lets you call APIs for validation
- **form.pending** tells you when async validation is running
- **form.dirty** indicates unsaved changes (for "unsaved changes" warnings)
- **FormArray** enables dynamic form fields (add/remove items)
- **valueChanges** is debounced for auto-save patterns


---

## 🧠 Interesting Questions
[Read Chapter 12 Interesting Questions](../../interesting-questions/ch12-interesting.md)

## 🎤 Interview Prep
[Read Chapter 12 Interview Questions](../../interviews/ch12-interviews.md)



## 💻 Coding Drills
[Start Chapter 12 Coding Drills](../../coding-drills/ch12-coding-drills.md)
