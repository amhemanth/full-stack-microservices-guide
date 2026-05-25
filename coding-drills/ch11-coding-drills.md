# Chapter 11: Angular Routing - Coding Drills

## 🏋️ Drill 1: Angular Routing

**Task:** Define an Angular Route for a product details page that takes an `id` parameter.



**Solution:**


```typescript
const routes: Routes = [
  { path: 'products/:id', component: ProductDetailComponent }
];
```


## 🏋️ Drill 2: Router Link

**Task:** Write the HTML template syntax to link to the product details page for product ID 123.



**Solution:**


```html
<a [routerLink]="['/products', 123]">View Product</a>
```

