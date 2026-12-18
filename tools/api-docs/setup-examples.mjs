// These APIs have no showcase route. Compile their examples with the page examples.
export const setupExamples = {
  'lazy.md': {
    ts: `import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyLazy } from '@reazndev/ruby-ui/layout';

@Component({
  selector: 'app-pricing',
  imports: [RubyLazy],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './example.html',
})
export class Example {}`,
    html: '<section><h2>Pricing</h2><p *rubyLazy>Free for personal use</p></section>',
  },
  'instant-nav.md': {
    ts: `import { ChangeDetectionStrategy, Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouterLink, RouterOutlet, provideRouter } from '@angular/router';
import { provideRuby } from '@reazndev/ruby-ui';
import { withRubyInstantNav } from '@reazndev/ruby-ui/navigation';

@Component({
  selector: 'app-pricing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<h1>Pricing</h1>',
})
class Pricing {}

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './example.html',
})
export class Example {}

bootstrapApplication(Example, {
  providers: [
    provideRouter([{ path: 'pricing', component: Pricing }]),
    provideRuby({}, withRubyInstantNav()),
  ],
});`,
    html: '<a routerLink="/pricing">Pricing</a>\n<router-outlet />',
  },
};
