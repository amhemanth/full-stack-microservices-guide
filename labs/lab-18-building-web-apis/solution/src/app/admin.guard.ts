import { Injectable, inject } from '@angular/core';
import { CanMatchFn, Route, Router, UrlSegment } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  canMatch: CanMatchFn = (_route: Route, _segments: UrlSegment[]) => {
    if (this.auth.isAdmin()) {
      return true;
    }

    this.router.navigate(['/login']);
    return false;
  };
}
