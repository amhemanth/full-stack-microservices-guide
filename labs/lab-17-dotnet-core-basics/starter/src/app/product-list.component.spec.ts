import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { CartService } from './cart.service';
import { Product } from './product.model';

const stubProduct: Product = {
  id: 500,
  name: 'Routing Blueprint',
  price: 75,
  inventory: 8,
  category: 'software'
};

describe('ProductListComponent (Lab TODO)', () => {
  let fixture: ComponentFixture<ProductListComponent>;
  let component: ProductListComponent;
  let cart: CartService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductListComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    cart = TestBed.inject(CartService);
  });

  it('filters by category signal', () => {
    component.setCategory('hardware');
    const products = component.filteredProducts();
    expect(products.every((p) => p.category === 'hardware')).toBeTrue();
  });

  it('tracks items by id', () => {
    expect(component.trackByProduct(0, stubProduct)).toBe(stubProduct.id);
  });

  it('delegates add events to the cart service', () => {
    const spy = spyOn(cart, 'add');
    component.handleAdd(stubProduct);
    expect(spy).toHaveBeenCalledWith(stubProduct);
  });
});
