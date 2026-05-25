import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
import { Product } from './product.model';

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: overrides.id ?? Math.floor(Math.random() * 1000),
  name: overrides.name ?? 'Demo',
  price: overrides.price ?? 10,
  inventory: overrides.inventory ?? 10,
  category: overrides.category ?? 'hardware'
});

describe('CartService (Lab TODO)', () => {
  let service: CartService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
    service.clear();
  });

  it('aggregates quantities and totals', () => {
    const keyboard = makeProduct({ id: 1, price: 99 });
    const mouse = makeProduct({ id: 2, price: 49 });

    service.add(keyboard);
    service.add(keyboard);
    service.add(mouse);

    expect(service.totalQuantity()).withContext('quantity should be computed from entries').toBe(3);
    expect(service.totalPrice()).withContext('price should consider quantity * price').toBe(247);
  });

  it('clears state immutably', () => {
    const pad = makeProduct({ id: 3 });
    service.add(pad);
    service.clear();
    expect(service.items()).toEqual([]);
  });
});
