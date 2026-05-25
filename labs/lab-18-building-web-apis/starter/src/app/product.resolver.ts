import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn, Router } from '@angular/router';
import { Observable, catchError, of } from 'rxjs';
import { Product } from './product.types';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class ProductResolver {
  constructor(private readonly products: ProductService, private readonly router: Router) {}

  resolve(route: ActivatedRouteSnapshot): Observable<Product | null> {
    // TODO: grab :id, fetch data, and redirect if product missing
    // Use ProductService.getById + catchError to guard bad ids
    return of(null);
  }
}

export const productResolver: ResolveFn<Product | null> = (route, _state) =>
  inject(ProductResolver).resolve(route);
