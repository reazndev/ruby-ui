import {
  ChangeDetectionStrategy,
  Component,
  type ComponentRef,
  createComponent,
  EnvironmentInjector,
  inject,
  Injectable,
  ViewEncapsulation,
} from '@angular/core';

/** Holds the global CSS of every effect. Never rendered; creating it registers the styles. */
@Component({
  selector: 'ruby-effects-styles',
  template: '',
  styleUrl: './effects.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RubyEffectsStyles {}

@Injectable({ providedIn: 'root' })
class RubyEffectsStyleLoader {
  private readonly injector = inject(EnvironmentInjector);
  private ref?: ComponentRef<RubyEffectsStyles>;

  load(): void {
    this.ref ??= createComponent(RubyEffectsStyles, { environmentInjector: this.injector });
  }
}

/**
 * Registers the effects stylesheet once per app. Directives cannot carry styles, so every effect
 * calls this from its constructor (the same trick the CDK uses for its own structural CSS).
 */
export function loadEffectStyles(): void {
  inject(RubyEffectsStyleLoader).load();
}
