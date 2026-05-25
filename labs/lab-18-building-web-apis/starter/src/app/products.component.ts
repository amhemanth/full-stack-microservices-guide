import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AsyncPipe, NgFor } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import { ProductService } from './product.service';
import { Product } from './product.types';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [NgFor, AsyncPipe, RouterModule],
  template: `
    <section class="card">
      <h2>Products</h2>
      <p>Choose a product to view its details using a dynamic router segment.</p>
      <ul>
        <li *ngFor="let product of products$ | async">
          <strong>{{ product.name }}</strong> – ${{ product.price }}
          <a [routerLink]="['/products', product.id]">View</a>
        </li>
      </ul>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductsComponent {
  readonly products$: Observable<Product[]> = this.productService.list();

  constructor(private readonly productService: ProductService) {}
}
