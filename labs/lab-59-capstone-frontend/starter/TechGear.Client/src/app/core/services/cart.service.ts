import { Injectable, signal, computed } from '@angular/core';

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  // State managed by Signals
  private cartItems = signal<CartItem[]>([]);

  // Computed value for total price
  totalPrice = computed(() => 
    this.cartItems().reduce((acc, item) => acc + (item.price * item.quantity), 0)
  );

  // Computed value for item count
  itemCount = computed(() => 
    this.cartItems().reduce((acc, item) => acc + item.quantity, 0)
  );

  addToCart(product: any) {
    this.cartItems.update(items => {
      const existing = items.find(i => i.productId === product.id);
      if (existing) {
        // Update quantity
        return items.map(i => 
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      // Add new item
      return [...items, { 
        productId: product.id, 
        name: product.name, 
        price: product.price, 
        quantity: 1 
      }];
    });
  }

  clearCart() {
    this.cartItems.set([]);
  }
}
