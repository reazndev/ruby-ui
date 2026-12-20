import {
  type ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideRuby, RubyConfig } from '@reazndev/ruby-ui';
import { withRubyViewTransitions } from '@reazndev/ruby-ui/effects';
import { withRubyToaster } from '@reazndev/ruby-ui/feedback';
import { withRubyInstantNav, withRubyKeepAlive } from '@reazndev/ruby-ui/instant-nav';
import { withRubyPanelScrolling } from '@reazndev/ruby-ui/services';

import { routes } from './app.routes';
import { loadAppearance } from './preferences';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      withRubyViewTransitions(),
    ),
    provideRuby(
      { appearance: 'ruby', preferences: { persist: true } },
      withRubyInstantNav(),
      withRubyKeepAlive(),
      withRubyToaster(),
      withRubyPanelScrolling(),
    ),
    provideAppInitializer(() => {
      inject(RubyConfig).setAppearance(loadAppearance());
    }),
  ],
};
