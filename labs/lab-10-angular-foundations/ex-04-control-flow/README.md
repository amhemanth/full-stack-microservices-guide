# Exercise 10.04: Control Flow

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Master the new built-in Control Flow syntax (`@if`, `@for`, `@switch`) introduced in Angular 17.

## 📋 Scenario
Refactor a legacy component that uses `*ngIf`, `*ngFor`, and `*ngSwitch` to use the new syntax.

## 📝 Requirements
1.  Create a list of items, some visible, some hidden.
2.  **@if**: Display a "No items" message if the list is empty.
3.  **@for**: Iterate over the list. Use the `track` expression (mandatory).
4.  **@switch**: Display an icon based on the item's status ('active', 'pending', 'inactive').

## 🚀 Instructions
1.  Create a component `ControlFlowComponent`.
2.  Define the data: `items = [{id: 1, status: 'active'}, ...]`.
3.  Write the template using the new syntax.
4.  Compare the readability with the old structural directives.

## ✅ Verification
- Verify the list renders correctly.
- Verify the "empty" block shows when the list is cleared.

## 💡 Hints & Code Snippets

### Old Syntax vs New Syntax
```html
<!-- Old -->
<div *ngIf="items.length > 0; else empty">
  <div *ngFor="let item of items">...</div>
</div>
<ng-template #empty>No items</ng-template>

<!-- New -->
@if (items.length > 0) {
  @for (item of items; track item.id) {
    <div>{{ item.name }}</div>
  }
} @else {
  <div>No items</div>
}
```
