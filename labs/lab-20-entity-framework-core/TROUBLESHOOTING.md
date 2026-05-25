# Lab 19 – Troubleshooting Cheatsheet

## 1. `[(ngModel)]` Errors / `NG0100: Expression has changed`
- Ensure `FormsModule` is imported anywhere you use template-driven forms (`TemplateCheckoutComponent` already imports it – do not remove).
- Avoid mutating the form model inside lifecycle hooks without wrapping in `setTimeout` or `signal` updates. Prefer `resetForm` with a full object.

## 2. Async Validator Never Resolves
- The provided `FormsDemoApiService.checkUsernameAvailability` returns an `Observable` with `delay(400)`. If your async validator never emits, confirm you `return` the service call and set `updateOn: 'blur'` or `'change'` depending on user experience.
- In specs, use `fakeAsync` + `tick(500)` (already included) to flush timers.

## 3. Template Form Will Not Submit
- Call `form.control.markAllAsTouched()` before aborting to surface validation hints.
- Remember that radio buttons need the same `name` and an `ngModel` binding. Missing names lead to Angular ignoring the control.
- The submit button uses `[disabled]="checkoutForm.invalid || isSubmitting"`. If it never enables, inspect each control for a missing validator or default value.

## 4. Password Mismatch Error Won't Clear
- When writing cross-field validators, return `null` when values match. Leaving `undefined` keeps the previous error.
- Use `group.get('password')` + `group.get('confirmPassword')` to compare values and guard against `null` access.

## 5. Specs Failing with `Cannot read properties of null`
- Specs rely on the IDs, template references, and helper methods provided in the starter. If you rename controls or remove template refs (`#fullName="ngModel"`), update the tests accordingly.
- Ensure you export your custom validator helpers from `src/app/validators.ts` so the solution and tests share them.

## 6. Karma + FormsModule Import Errors
- The standalone components already import `FormsModule` / `ReactiveFormsModule`. Do not reintroduce `@NgModule`. If Karma complains, run `npm run test -- --browsers=ChromeHeadless` after reinstalling dependencies.

> Still stuck? Capture the failing spec output and compare your code with `../solution` to spot the missing binding or validator.
