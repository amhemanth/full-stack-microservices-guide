# Exercise 12.07: Control Value Accessor

**Difficulty:** 🔴 Expert

## 🎯 Goal
Create a custom form control component that integrates seamlessly with Angular Forms API.

## 📋 Scenario
You need a custom "Star Rating" component that can be used like `<app-star-rating formControlName="rating"></app-star-rating>`.

## 📝 Requirements
1.  Create `StarRatingComponent`.
2.  Implement `ControlValueAccessor` interface.
3.  Implement `writeValue`, `registerOnChange`, `registerOnTouched`.
4.  Provide `NG_VALUE_ACCESSOR` in the component's providers.
5.  Handle the UI click events to update the internal value and call `onChange`.

## 🚀 Instructions
1.  Generate the component.
2.  Add the provider configuration.
3.  Implement the interface methods.
4.  Use it in a parent form.

## ✅ Verification
- Bind it to a FormControl.
- Update the control value programmatically -> Stars update.
- Click a star -> Control value updates.
