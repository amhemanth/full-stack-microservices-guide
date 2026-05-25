import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-cart',
  standalone: true,
  template: `
    <section class="card">
      <h2>Cart</h2>
      <p>Minimal cart placeholder.</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartComponent {}
