import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { withRubyViewTransitions } from '@reazndev/ruby-ui/effects';
import { provideRubyToaster } from '@reazndev/ruby-ui/feedback';
import { provideRubyInstantNav, provideRubyKeepAlive } from '@reazndev/ruby-ui/navigation';
import { provideRubyPanelScrolling } from '@reazndev/ruby-ui/services';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }), withRubyViewTransitions()), provideRubyPanelScrolling(), provideRubyInstantNav(), provideRubyKeepAlive(), provideRubyToaster()],
};
