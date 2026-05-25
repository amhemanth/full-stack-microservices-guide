# Interviews – Chapter 12: Forms & Validation

## How to Use This File
- Curate 8 targeted questions for interview preparation
- Provide concise, technically accurate answers with examples
- Link back to chapter sections and labs for hands-on references

## Questions & Answers

### Q1. Compare reactive forms and template-driven forms. When would you choose reactive?

- **Answer:** Template-driven uses directives in template (ngModel, ngModelGroup); logic scattered in template. Reactive uses FormControl/FormGroup in component; logic explicit as code. Template-driven is simpler for simple forms (2 fields); reactive better for complex forms (multiple sections, dynamic fields, complex validation). Reactive is testable—test form logic in component without rendering template. Large apps standardize on reactive for consistency and testability.

- **Example:**
```typescript
// Template-driven: logic in template
<form #form="ngForm" (submit)="submit()">
  <input [(ngModel)]="user.name" required>
  <input [(ngModel)]="user.email" email required>
</form>

// Reactive: logic in component
form = new FormGroup({
  name: new FormControl('', Validators.required),
  email: new FormControl('', [Validators.required, Validators.email])
});
```

- **References:** `chapters/part-02-frontend/ch13-forms-validation.md`

### Q2. Explain async validation and how to prevent race conditions when validating username availability.

- **Answer:** Async validation checks backend (e.g., is username taken?). Problem: rapid typing creates multiple API calls; responses arrive out-of-order; might validate against old response. Solution: `debounceTime` (wait 300ms after user stops typing), `distinctUntilChanged` (skip if term unchanged), `switchMap` (cancel previous validation, start new). `switchMap` ensures latest response always wins—if 3 requests pending, first 2 cancelled, 3rd result used.

- **Example:**
```typescript
function usernameTakenValidator(userService: UserService): ValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    return control.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(username => userService.checkUsernameAvailable(username)),
      map(available => available ? null : { usernameTaken: true }),
      catchError(() => of(null))
    );
  };
}

form = new FormGroup({
  username: new FormControl('', [Validators.required], [usernameTakenValidator(userService)])
});
```

- **References:** `chapters/part-02-frontend/ch13-forms-validation.md`

### Q3. How would you create a reusable custom validator and use it across multiple forms?

- **Answer:** Custom validator is function returning `ValidatorFn`. Extract to utility file; import and use in any form. Example: `passwordStrengthValidator` (requires uppercase, number, special char). Reuse in sign-up form and password-change form. Reduces duplication; if validation rules change, update once.

- **Example:**
```typescript
// validators.ts
export function passwordStrengthValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null;
    
    const hasUppercase = /[A-Z]/.test(value);
    const hasNumber = /[0-9]/.test(value);
    const hasSpecial = /[!@#$%^&*]/.test(value);
    
    return hasUppercase && hasNumber && hasSpecial 
      ? null 
      : { passwordStrength: true };
  };
}

// In component:
form = new FormGroup({
  password: new FormControl('', [Validators.required, passwordStrengthValidator()])
});
```

- **References:** `chapters/part-02-frontend/ch13-forms-validation.md`

### Q4. How do FormArrays enable handling variable-length collections like multiple phone numbers?

- **Answer:** FormArray contains multiple FormControls or FormGroups; can add/remove dynamically. Example: user has 1-5 phone numbers; loop FormArray to render inputs, provide add/remove buttons. Validation works: validate entire array (min 1 number), individual controls (each number valid format), etc.

- **Example:**
```typescript
form = new FormGroup({
  phones: new FormArray([new FormControl('', Validators.required)])
});

addPhone() {
  this.phones.push(new FormControl('', Validators.required));
}

removePhone(index: number) {
  this.phones.removeAt(index);
}

// In template:
<div formArrayName="phones">
  <input *ngFor="let phone of phones.controls; let i = index" 
    [formControl]="phone" formControlName="{{ i }}">
  <button (click)="removePhone(i)">Remove</button>
</div>
```

- **References:** `chapters/part-02-frontend/ch13-forms-validation.md`

### Q5. How do you handle and display form errors to improve user experience?

- **Answer:** Track which field has error and why; display specific message. Show error only after user interacts (touched) or after submit attempt. Multiple error types per field (required, email, pattern)—display only first error to avoid overwhelming. Server-side errors (username taken)—handle separately, display at field or top of form.

- **Example:**
```typescript
// Component
form = new FormGroup({
  email: new FormControl('', [Validators.required, Validators.email])
});

// Template: Show error only if touched and invalid
<input formControlName="email">
<div *ngIf="email.touched && email.invalid">
  <span *ngIf="email.errors?.['required']">Email required</span>
  <span *ngIf="email.errors?.['email']">Invalid email format</span>
</div>
```

- **Best practices:** Specific errors, in-line feedback, don't show until user interacted, highlight invalid fields.

- **References:** `chapters/part-02-frontend/ch13-forms-validation.md`

### Q6. How would you implement progressive disclosure in a form where fields appear based on previous answers?

- **Answer:** Use `valueChanges` observable to watch field changes; show/hide other fields conditionally. Example: "Shipping address same as billing?" → if yes, hide shipping address fields. Reactive forms enable this cleanly: listen to one field's changes, update visibility of others.

- **Example:**
```typescript
form = new FormGroup({
  sameBilling: new FormControl(false),
  billingAddress: new FormGroup({ ... }),
  shippingAddress: new FormGroup({ ... })
});

// Listen for sameBilling changes
this.form.get('sameBilling')?.valueChanges.subscribe(same => {
  if (same) {
    this.shippingAddressVisible = false;
    this.form.get('shippingAddress')?.disable();
  } else {
    this.shippingAddressVisible = true;
    this.form.get('shippingAddress')?.enable();
  }
});
```

- **References:** `chapters/part-02-frontend/ch13-forms-validation.md`

### Q7. Explain how form value changes as observables enable complex behaviors like auto-save or dependent field updates.

- **Answer:** `form.valueChanges` observable emits on every field change. Can chain RxJS operators: debounce (wait 2s before save), filter (skip empty), map (transform), switchMap (save to server). Enables auto-save: user types → debounce 2s → save if changed. Dependent fields: country changes → fetch cities for that country → update city control.

- **Example:**
```typescript
// Auto-save
this.form.valueChanges.pipe(
  debounceTime(2000),
  switchMap(formValue => this.api.save(formValue)),
  tap(() => this.showSaved())
).subscribe();

// Dependent fields
this.form.get('country')?.valueChanges.pipe(
  switchMap(country => this.api.getCities(country)),
  tap(cities => this.form.get('city')?.setValue(cities[0]))
).subscribe();
```

- **References:** `chapters/part-02-frontend/ch13-forms-validation.md`

### Q8. How do you prevent invalid form submission before the user is aware of validation errors?

- **Answer:** Disable submit button until form valid: `[disabled]="form.invalid"`. Show validation errors as user types (not just on submit). Client validation for UX (instant feedback); server validation for security (never trust client). Successful UX: user sees specific error → fixes it → button enables → can submit.

- **Example:**
```typescript
// Template
<form [formGroup]="form" (submit)="submit()">
  <input formControlName="email">
  <div *ngIf="email.invalid && email.touched">Email invalid</div>
  <button type="submit" [disabled]="form.invalid">Save</button>
</form>

// Server also validates
// Component:
submit() {
  this.api.save(this.form.value).subscribe(
    () => this.showSuccess(),
    (error) => this.showServerErrors(error) // Server validation failures
  );
}
```

- **References:** `chapters/part-02-frontend/ch13-forms-validation.md`

## Rapid-Fire Checks

**Definitions:**
- **Reactive forms:** Form logic in component using FormControl/FormGroup
- **Template-driven:** Form logic in template using directives (ngModel)
- **FormArray:** Array of FormControls for variable-length collections
- **Custom validator:** Function checking control value, returning errors
- **Async validator:** Function checking server (e.g., username availability)
- **Progressive disclosure:** Show/hide fields based on other field values
- **Form state:** Valid, invalid, touched, dirty, pristine states

**Trade-offs:**
- **Reactive vs. template-driven:** Reactive more complex but testable; template-driven simpler but scattered logic
- **Show errors immediately vs. after interaction:** Immediate helpful but noisy; after interaction less annoying

**Pitfalls:**
1. Not debouncing async validation—too many server requests
2. Showing all errors simultaneously—overwhelming user
3. Enabling submit before user knows form invalid—frustration
4. Validating only client—server must validate too (security)

## Cross-Links
- **Related chapters:** `ch11-angular-foundations.md` (reactive pattern), `ch16-frontend-testing.md` (testing forms)
- **Related labs:** `lab-07-angular-nginx/` (forms in real app)
