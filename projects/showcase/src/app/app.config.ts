import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { withRubyViewTransitions } from '@reazndev/ruby-ui/effects';
import { provideRubyToaster } from '@reazndev/ruby-ui/feedback';
import { provideRubyInstantNav } from '@reazndev/ruby-ui/navigation';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }), withRubyViewTransitions()), provideRubyInstantNav(), provideRubyToaster()],
};
