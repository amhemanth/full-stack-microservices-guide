import { TestBed } from '@angular/core/testing';
import { Router, PreloadAllModules } from '@angular/router';
import { appConfig } from './app.config';

// Helper to pull router providers from the config
const providers = appConfig.providers ?? [];

describe('app.config (Lab TODO)', () => {
  it('enables PreloadAllModules', () => {
    TestBed.configureTestingModule({
      providers
    });

    const router = TestBed.inject(Router);

    expect(router.preloader instanceof PreloadAllModules)
      .withContext('Router should preload lazy modules after bootstrap')
      .toBeTrue();
  });
});
