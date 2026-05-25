import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { Product } from './product.types';

const CATALOG: Product[] = [
  { id: 1, name: 'Signal Scope', description: 'Observability aide for Angular apps.', price: 129 },
  { id: 2, name: 'Latency Lens', description: 'Measure TTFB and Web Vitals quickly.', price: 89 },
  { id: 3, name: 'Router Profiler', description: 'Debug lazy loading waterfalls.', price: 149 }
];

@Injectable({ providedIn: 'root' })
export class ProductService {
  list(): Observable<Product[]> {
    return of(CATALOG).pipe(delay(150));
  }

  getById(id: number): Observable<Product | undefined> {
    return this.list().pipe(map((items) => items.find((item) => item.id === id)));
  }
}
