import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-cart',
  standalone: true,
  template: `
    <section class="card">
      <h2>Cart</h2>
      <p>This screen is intentionally minimal. Its primary goal is to confirm basic routing works.</p>
      <p>Add your own features once the lab tasks are complete!</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartComponent {}
