import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, convertToParamMap } from '@angular/router';
import { ProductResolver } from './product.resolver';
import { ProductService } from './product.service';
import { of, throwError } from 'rxjs';

const createRoute = (id: string) => ({
  paramMap: convertToParamMap({ id })
} as any);

describe('ProductResolver (Lab TODO)', () => {
  let resolver: ProductResolver;
  let products: ProductService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProductResolver, ProductService, provideRouter([])]
    });

    resolver = TestBed.inject(ProductResolver);
    products = TestBed.inject(ProductService);
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.stub();
  });

  it('returns data when product exists', (done) => {
    resolver.resolve(createRoute('1')).subscribe((value) => {
      expect(value?.id).toBe(1);
      expect(router.navigate).not.toHaveBeenCalled();
      done();
    });
  });

  it('redirects when product missing', (done) => {
    spyOn(products, 'getById').and.returnValue(of(undefined));

    resolver.resolve(createRoute('999')).subscribe((value) => {
      expect(value).toBeNull();
      expect(router.navigate).toHaveBeenCalledWith(['/products']);
      done();
    });
  });

  it('handles service failures gracefully', (done) => {
    spyOn(products, 'getById').and.returnValue(throwError(() => new Error('boom')));

    resolver.resolve(createRoute('2')).subscribe((value) => {
      expect(value).toBeNull();
      expect(router.navigate).toHaveBeenCalledWith(['/products']);
      done();
    });
  });
});
