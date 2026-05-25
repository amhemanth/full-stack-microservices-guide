import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductCardComponent } from './product-card.component';
import { Product } from './product.model';

const product: Product = {
  id: 99,
  name: 'Spec Product',
  price: 42,
  inventory: 2,
  category: 'hardware'
};

describe('ProductCardComponent (Lab TODO)', () => {
  let fixture: ComponentFixture<ProductCardComponent>;
  let component: ProductCardComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCardComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCardComponent);
    component = fixture.componentInstance;
    component.product = product;
    fixture.detectChanges();
  });

  it('renders inventory badges', () => {
    const badge: HTMLElement = fixture.nativeElement.querySelector('.badge');
    expect(badge?.textContent).toContain('Low');
  });

  it('emits add events', () => {
    const spy = jasmine.createSpy('add');
    component.add.subscribe(spy);

    component.onAdd();

    expect(spy).toHaveBeenCalledWith(product);
  });
});
