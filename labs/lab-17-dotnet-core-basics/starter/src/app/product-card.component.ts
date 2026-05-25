import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { Product } from './product.model';
import { HighlightOnHoverDirective } from './highlight-on-hover.directive';
import { InventoryStatusPipe } from './inventory-status.pipe';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, NgClass, HighlightOnHoverDirective, InventoryStatusPipe],
  template: `
    <section class="card" appHighlightOnHover>
      <header>
        <h3>{{ product?.name }}</h3>
        <small>{{ product?.category | titlecase }}</small>
      </header>
      <p class="price">${{ product?.price }}</p>
      <p class="badge" [ngClass]="inventoryClass">
        {{ product?.inventory | inventoryStatus }}
      </p>
      <button
        class="primary"
        type="button"
        [disabled]="!product || product.inventory === 0"
        (click)="onAdd()"
      >
        Add to Cart
      </button>
    </section>
  `,
  styles: [
    `
      header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .price {
        font-size: 1.5rem;
        font-weight: 600;
        margin: 0.4rem 0 0.6rem;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductCardComponent {
  // TODO: decorate this property so Angular treats it as an input
  product?: Product;

  // TODO: expose a properly typed @Output EventEmitter for add-to-cart
  add = new EventEmitter<Product>();

  // TODO: implement this handler so it emits only when a product exists
  onAdd() {
    throw new Error('onAdd() not implemented');
  }

  get inventoryClass() {
    const level = this.product?.inventory ?? 0;
    return level < 5 ? 'badge low' : 'badge healthy';
  }
}
