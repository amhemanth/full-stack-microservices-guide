import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn, Router } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';
import { Product } from './product.types';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class ProductResolver {
  constructor(private readonly products: ProductService, private readonly router: Router) {}

  resolve(route: ActivatedRouteSnapshot): Observable<Product | null> {
    const id = Number(route.paramMap.get('id'));

    if (Number.isNaN(id)) {
      this.router.navigate(['/products']);
      return of(null);
    }

    return this.products.getById(id).pipe(
      map((product) => {
        if (!product) {
          this.router.navigate(['/products']);
          return null;
        }

        return product;
      }),
      catchError(() => {
        this.router.navigate(['/products']);
        return of(null);
      })
    );
  }
}

export const productResolver: ResolveFn<Product | null> = (route) =>
  inject(ProductResolver).resolve(route);
