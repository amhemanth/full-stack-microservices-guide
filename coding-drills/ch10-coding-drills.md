# Chapter 10: Angular Foundations - Coding Drills

## 🏋️ Drill 1: Signals vs. Zone.js

**Task:** Convert the following standard Angular component property to a Signal.

```typescript
// Standard
count = 0;

increment() {
  this.count++;
}
```



**Solution:**


```typescript
// Signal
count = signal(0);

increment() {
  this.count.update(v => v + 1);
}
```


## 🏋️ Drill 2: Structural Directives

**Task:** Write the modern Angular syntax (v17+ control flow) for an `if/else` block that checks if `isLoggedIn` is true.

```html
<!-- Old Syntax -->
<div *ngIf="isLoggedIn; else loginTemplate">
  Welcome User!
</div>
<ng-template #loginTemplate>
  Please Login
</ng-template>
```



**Solution:**


```html
<!-- New Syntax -->
@if (isLoggedIn) {
  <div>Welcome User!</div>
} @else {
  <div>Please Login</div>
}
```

