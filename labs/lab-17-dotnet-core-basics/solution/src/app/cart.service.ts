import { Injectable, computed, signal } from '@angular/core';
import { CartEntry, Product } from './product.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsSignal = signal<CartEntry[]>([]);

  readonly items = this.itemsSignal.asReadonly();

  readonly totalQuantity = computed(() =>
    this.items().reduce((total, entry) => total + entry.quantity, 0)
  );

  readonly totalPrice = computed(() =>
    this.items().reduce((total, entry) => total + entry.quantity * entry.product.price, 0)
  );

  add(product: Product) {
    const nextEntries = this.items().some((entry) => entry.product.id === product.id)
      ? this.items().map((entry) =>
          entry.product.id === product.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        )
      : [...this.items(), { product, quantity: 1 }];

    this.itemsSignal.set(nextEntries);
  }

  clear() {
    this.itemsSignal.set([]);
  }
}
