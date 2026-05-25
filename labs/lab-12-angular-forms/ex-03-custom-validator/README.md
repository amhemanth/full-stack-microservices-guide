# Exercise 12.03: Custom Validator

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Create a custom validator function for Reactive Forms.

## 📋 Scenario
You need to validate that a username does not contain "admin".

## 📝 Requirements
1.  Create a function `forbiddenNameValidator(nameRe: RegExp): ValidatorFn`.
2.  It should return `null` if valid, or `{forbiddenName: {value: ...}}` if invalid.
3.  Apply it to a `FormControl`.

## 🚀 Instructions
1.  Create `RegistrationComponent` (Reactive).
2.  Define the form control with the validator.
3.  Display the error message in the template if the error key exists.

## ✅ Verification
- Type "admin" -> Error shows.
- Type "user" -> Error clears.

## 💡 Hints & Code Snippets

### Validator Function
```typescript
export function forbiddenNameValidator(nameRe: RegExp): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const forbidden = nameRe.test(control.value);
    return forbidden ? { forbiddenName: { value: control.value } } : null;
  };
}
```

### Usage
```typescript
this.heroForm = new FormGroup({
  name: new FormControl(this.hero.name, [
    Validators.required,
    forbiddenNameValidator(/bob/i) // <-- Here
  ]),
});
```
