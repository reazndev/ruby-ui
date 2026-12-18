import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideRuby } from '@reazndev/ruby-ui';
import { withRubyViewTransitions } from '@reazndev/ruby-ui/effects';
import { withRubyToaster } from '@reazndev/ruby-ui/feedback';
import { withRubyInstantNav, withRubyKeepAlive } from '@reazndev/ruby-ui/navigation';
import { withRubyPanelScrolling } from '@reazndev/ruby-ui/services';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }), withRubyViewTransitions()),
    provideRuby({}, withRubyInstantNav(), withRubyKeepAlive(), withRubyToaster(), withRubyPanelScrolling()),
  ],
};
