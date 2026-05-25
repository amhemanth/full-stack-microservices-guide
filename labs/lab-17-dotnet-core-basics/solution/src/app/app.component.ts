import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductListComponent } from './product-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ProductListComponent],
  template: `
    <main class="shell">
      <h1>Angular Component Patterns Lab – Solution</h1>
      <p class="muted">
        Components, directives, pipes, and signals working together with OnPush change detection.
      </p>
      <app-product-list></app-product-list>
    </main>
  `,
  styles: [
    `
      .muted {
        color: #475569;
        margin-bottom: 1rem;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {}
