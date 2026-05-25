import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AdminGuard } from './admin.guard';
import { AuthService } from './auth.service';

const dummyRoute = { path: 'admin' } as any;

describe('AdminGuard (Lab TODO)', () => {
  let guard: AdminGuard;
  let auth: AuthService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AdminGuard, AuthService, provideRouter([])]
    });

    guard = TestBed.inject(AdminGuard);
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.stub();
  });

  it('blocks non-admins and redirects', () => {
    auth.logout();

    const result = guard.canMatch(dummyRoute, []);

    expect(result).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('allows admins without redirecting', () => {
    auth.loginAsAdmin();

    const result = guard.canMatch(dummyRoute, []);

    expect(result).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
