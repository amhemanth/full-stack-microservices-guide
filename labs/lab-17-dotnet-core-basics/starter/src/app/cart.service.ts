import { Injectable, computed, signal } from '@angular/core';
import { CartEntry, Product } from './product.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsSignal = signal<CartEntry[]>([]);

  readonly items = this.itemsSignal.asReadonly();

  readonly totalQuantity = computed(() => {
    // TODO: sum the quantities of every cart entry
    return 0;
  });

  readonly totalPrice = computed(() => {
    // TODO: multiply quantity * price for each entry and sum
    return 0;
  });

  add(product: Product) {
    // TODO: if the product already exists in the cart, increase its quantity
    // otherwise append a new cart entry with quantity 1. Always emit a new
    // array reference so OnPush components detect the change.
    throw new Error('add() not implemented');
  }

  clear() {
    // TODO: reset the cart state to an empty array
    throw new Error('clear() not implemented');
  }
}
