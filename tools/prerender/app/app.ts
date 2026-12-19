import { type ApplicationConfig, ChangeDetectionStrategy, Component } from '@angular/core';
import { provideRouter, RouterOutlet } from '@angular/router';
import { provideRuby, withRubyPalette } from '@reazndev/ruby-ui';
import { RubyViewTransitionImports, withRubyViewTransitions } from '@reazndev/ruby-ui/effects';

import { routes } from './pages';

@Component({
  selector: 'smoke-app',
  imports: [RouterOutlet, RubyViewTransitionImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<main rubyRouteTransition><router-outlet /></main>`,
})
export class App {}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withRubyViewTransitions()),
    provideRuby({ style: { radius: '10px' } }, withRubyPalette({ accent: '#2563eb' })),
  ],
};
