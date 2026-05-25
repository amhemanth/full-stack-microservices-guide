import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule],
  template: `
    <main class="shell">
      <h1>Angular Routing Lab</h1>

      <nav class="primary" aria-label="Primary">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
        <a routerLink="/products" routerLinkActive="active">Products</a>
        <a routerLink="/cart" routerLinkActive="active">Cart</a>
        <a routerLink="/admin" routerLinkActive="active">Admin</a>
      </nav>

      <section class="card" aria-live="polite">
        <p><strong>Status:</strong> {{ auth.isAdmin() ? 'Admin' : 'Guest' }}</p>
        <button class="primary" type="button" (click)="toggleAuth()">
          {{ auth.isAdmin() ? 'Log out' : 'Log in as Admin' }}
        </button>
      </section>

      <router-outlet></router-outlet>
    </main>
  `,
  styles: [
    `:host { display: block; }
     .card { margin-bottom: 1.5rem; }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  constructor(public readonly auth: AuthService) {}

  toggleAuth() {
    if (this.auth.isAdmin()) {
      this.auth.logout();
    } else {
      this.auth.loginAsAdmin();
    }
  }
}
