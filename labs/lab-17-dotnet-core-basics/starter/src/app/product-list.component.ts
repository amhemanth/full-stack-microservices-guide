import { AsyncPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ProductCardComponent } from './product-card.component';
import { CartService } from './cart.service';
import { MOCK_PRODUCTS } from './mock-products';
import { Product } from './product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, AsyncPipe, ProductCardComponent],
  template: `
    <section>
      <div class="toolbar">
        <button
          *ngFor="let category of categories"
          type="button"
          [class.primary]="category === selectedCategory()"
          (click)="setCategory(category)"
        >
          {{ category | titlecase }}
        </button>
      </div>

      <section class="grid" *ngIf="filteredProducts().length; else emptyState">
        <app-product-card
          *ngFor="let product of filteredProducts(); trackBy: trackByProduct"
          [product]="product"
          (add)="handleAdd(product)"
        ></app-product-card>
      </section>

      <ng-template #emptyState>
        <p>No products match this filter.</p>
      </ng-template>

      <footer class="summary">
        <h4>Cart Summary</h4>
        <p>Total Items: {{ cart.totalQuantity() }}</p>
        <p>Total Price: ${{ cart.totalPrice() }}</p>
        <button class="primary" type="button" (click)="cart.clear()">Clear Cart</button>
      </footer>
    </section>
  `,
  styles: [
    `
      .toolbar {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
        margin-bottom: 1rem;
      }
      .summary {
        margin-top: 2rem;
        padding: 1rem;
        border-radius: 8px;
        background: #fff;
        border: 1px solid #e2e8f0;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.Default // TODO: switch to OnPush once the component uses signals/computed state
})
export class ProductListComponent {
  readonly categories: Array<'all' | Product['category']> = ['all', 'hardware', 'software', 'accessory'];

  private readonly products = signal<Product[]>(MOCK_PRODUCTS);
  readonly selectedCategory = signal<'all' | Product['category']>('all');

  readonly filteredProducts = computed(() => {
    // TODO: derive the list based on the currently selected category without mutating state
    return this.products();
  });

  constructor(public readonly cart: CartService) {}

  setCategory(category: 'all' | Product['category']) {
    // TODO: update the selectedCategory signal
  }

  handleAdd(product: Product) {
    // TODO: delegate to CartService add()
  }

  trackByProduct(index: number, product: Product) {
    // TODO: return a stable identifier for *ngFor
    return index;
  }
}
