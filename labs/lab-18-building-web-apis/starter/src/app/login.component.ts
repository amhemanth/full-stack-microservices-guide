import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="card">
      <h2>Login</h2>
      <p>This is a stub login screen used for guard redirects.</p>
      <a routerLink="/" class="primary">Back Home</a>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent {}
