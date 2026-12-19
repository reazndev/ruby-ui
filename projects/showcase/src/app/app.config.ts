import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideRuby } from '@reazndev/ruby-ui';
import { withRubyViewTransitions } from '@reazndev/ruby-ui/effects';
import { withRubyToaster } from '@reazndev/ruby-ui/feedback';
import { withRubyInstantNav, withRubyKeepAlive } from '@reazndev/ruby-ui/instant-nav';
import { withRubyPanelScrolling } from '@reazndev/ruby-ui/services';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      withRubyViewTransitions(),
    ),
    provideRuby(
      { preferences: { persist: true } },
      withRubyInstantNav(),
      withRubyKeepAlive(),
      withRubyToaster(),
      withRubyPanelScrolling(),
    ),
  ],
};
