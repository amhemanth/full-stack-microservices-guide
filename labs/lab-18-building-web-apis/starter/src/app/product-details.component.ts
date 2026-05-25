import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AsyncPipe, JsonPipe, NgIf } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Product } from './product.types';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [NgIf, AsyncPipe, JsonPipe],
  template: `
    <section class="card" *ngIf="product$ | async as product; else missing">
      <h2>{{ product.name }}</h2>
      <p>{{ product.description }}</p>
      <p><strong>Price:</strong> ${{ product.price }}</p>
      <button class="primary" type="button" (click)="back()">Back to products</button>
    </section>

    <ng-template #missing>
      <section class="card">
        <h2>Product not found</h2>
        <p>Resolver should redirect before this template renders.</p>
        <button class="primary" type="button" (click)="back()">Back to products</button>
      </section>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductDetailsComponent {
  readonly product$: Observable<Product | null> = this.route.data.pipe(
    map((data) => data['product'] ?? null)
  );

  constructor(private readonly route: ActivatedRoute, private readonly router: Router) {}

  back() {
    this.router.navigate(['/products']);
  }
}
