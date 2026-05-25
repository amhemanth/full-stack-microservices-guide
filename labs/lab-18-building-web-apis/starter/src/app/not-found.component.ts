import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="card">
      <h2>404 – Page Not Found</h2>
      <p>The wild-card route caught this URL. Use the navigation links or go back to the home page.</p>
      <a routerLink="/" class="primary">Return home</a>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotFoundComponent {}
