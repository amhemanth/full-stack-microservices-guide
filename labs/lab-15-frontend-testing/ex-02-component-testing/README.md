# Exercise 15.02: Component Testing

**Difficulty:** 🟢 Basic

## 🎯 Goal
Test an Angular component's rendering and interaction.

## 📋 Scenario
Test the `CounterComponent` from Lab 10.

## 📝 Requirements
1.  Use `TestBed` to configure the testing module.
2.  Verify the initial count is 0.
3.  Click the "Increment" button (programmatically).
4.  Verify the count updates in the DOM.

## 🚀 Instructions
1.  Open `counter.component.spec.ts`.
2.  Use `fixture.nativeElement.querySelector` to find elements.
3.  Use `element.click()` to simulate events.
4.  Call `fixture.detectChanges()` to update the view.

## ✅ Verification
- Run `ng test`.
- Verify the counter logic is tested via the UI.
