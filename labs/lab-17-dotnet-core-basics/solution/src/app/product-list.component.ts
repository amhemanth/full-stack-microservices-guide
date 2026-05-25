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
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListComponent {
  readonly categories: Array<'all' | Product['category']> = ['all', 'hardware', 'software', 'accessory'];

  private readonly products = signal<Product[]>(MOCK_PRODUCTS);
  readonly selectedCategory = signal<'all' | Product['category']>('all');

  readonly filteredProducts = computed(() => {
    const category = this.selectedCategory();
    if (category === 'all') {
      return this.products();
    }
    return this.products().filter((product) => product.category === category);
  });

  constructor(public readonly cart: CartService) {}

  setCategory(category: 'all' | Product['category']) {
    if (category === this.selectedCategory()) {
      return;
    }

    this.selectedCategory.set(category);
  }

  handleAdd(product: Product) {
    this.cart.add(product);
  }

  trackByProduct(_: number, product: Product) {
    return product.id;
  }
}
