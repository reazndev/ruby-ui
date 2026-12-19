import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRuby, RubyMotion } from '@reazndev/ruby-ui';

/** An app that sets only the speed: none of the opt-in features may reach its bundle. */
@Component({
  selector: 'consumer-app',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `Speed {{ motion.speed() }}`,
})
class App {
  protected readonly motion = inject(RubyMotion);
}

bootstrapApplication(App, { providers: [provideRuby({ motion: { speed: 'swift' } })] }).catch(
  console.error,
);
