# Exercise 10.09: Accessibility (A11y) in Angular

## 🎯 Goal
Learn how to make your Angular applications accessible to all users, including those using screen readers. You will audit an inaccessible component and fix it using ARIA labels, semantic HTML, and keyboard navigation.

## 🔍 Scenario
Your "Product Card" component looks great but is unusable for keyboard users.
1.  The "Add to Cart" icon is a `<div>` with a click handler (not focusable).
2.  The price is red but has no text indicating it's a "Sale" price.
3.  The image has no `alt` text.

## 🛠️ Steps

### 1. The "Bad" Component
Start with this inaccessible code:
```typescript
@Component({
  selector: 'app-product-card',
  template: `
    <div class="card">
      <img [src]="product.image">
      <h3>{{ product.name }}</h3>
      <div class="price" [class.sale]="product.onSale">
        {{ product.price | currency }}
      </div>
      <div class="btn-add" (click)="addToCart()">🛒</div>
    </div>
  `
})
export class ProductCardComponent {
  @Input() product!: Product;
  addToCart() { console.log('Added'); }
}
```

### 2. Fix: Semantic HTML & Keyboard Support
Replace the `div` button with a real `<button>`. This gives you:
-   Focusability (Tab key)
-   Enter/Space key support
-   Screen reader announcement

```html
<!-- Better -->
<button (click)="addToCart()" aria-label="Add to cart">
  <span aria-hidden="true">🛒</span>
</button>
```

### 3. Fix: Alt Text
Bind the image description.
```html
<img [src]="product.image" [alt]="product.description">
```

### 4. Fix: Visual Context for Screen Readers
Use `cdkVisuallyHidden` (from Angular CDK) to explain the red price.

```html
<div class="price">
  <span *ngIf="product.onSale" class="cdk-visually-hidden">On Sale: </span>
  {{ product.price | currency }}
</div>
```

## 🧠 Concept Check
1.  **Semantic HTML:** Why is `<button>` better than `<div role="button">`? (Native keyboard support).
2.  **ARIA:** When should you use `aria-label`? (When the button has no visible text).
3.  **Focus Management:** What happens to focus when a modal closes? (It should return to the trigger button).

## 📝 Challenge
Implement a "Skip to Content" link that is hidden until focused, allowing keyboard users to bypass the navigation menu.
