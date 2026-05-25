# Exercise 10.06: Lifecycle Hooks

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Understand the Angular Component Lifecycle, specifically `ngOnInit`, `ngOnChanges`, `ngAfterViewInit`, and `ngOnDestroy`.

## 📋 Scenario
You are building a component that wraps a 3rd party library (e.g., a Chart or a Map) that needs initialization and cleanup.

## 📝 Requirements
1.  **ngOnInit**: Log "Component Initialized". Fetch initial data here.
2.  **ngOnChanges**: Log "Input Changed" when an `@Input` changes.
3.  **ngAfterViewInit**: Access a DOM element using `@ViewChild` and log its width. (Simulating library init).
4.  **ngOnDestroy**: Set up a `setInterval` in `ngOnInit`. Clear it in `ngOnDestroy` to prevent memory leaks.

## 🚀 Instructions
1.  Create `LifecycleComponent`.
2.  Implement the hooks interfaces (`OnInit`, etc.).
3.  Add the logic.
4.  Toggle the component's visibility in the parent to trigger Destroy.

## ✅ Verification
- Verify the logs appear in the correct order.
- Verify the interval stops logging when the component is removed.
