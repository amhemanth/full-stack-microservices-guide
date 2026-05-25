import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes
      // TODO: enable PreloadAllModules so lazy bundles load after bootstrap
    )
  ]
};
