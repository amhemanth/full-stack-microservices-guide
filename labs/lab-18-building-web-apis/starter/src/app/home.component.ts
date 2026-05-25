import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-home',
  standalone: true,
  template: `
    <section class="card">
      <h2>Welcome</h2>
      <p>
        This lab focuses on Angular Router fundamentals. Use the navigation above to explore products,
        view details, manage the cart, and try to open the admin area.
      </p>
      <p>Finish the TODOs in <code>src/app</code> so the router, guard, and resolver work end-to-end.</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeComponent {}
