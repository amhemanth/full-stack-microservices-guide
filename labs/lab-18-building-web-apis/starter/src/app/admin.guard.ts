import { inject, Injectable } from '@angular/core';
import { CanMatchFn, Route, UrlSegment, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  canMatch: CanMatchFn = (_route: Route, _segments: UrlSegment[]) => {
    // TODO: return true only when the user is admin
    // When false, navigate to /login (or /) to simulate redirect behaviour
    // Remember: returning false prevents the lazy module from loading
    return true;
  };
}
