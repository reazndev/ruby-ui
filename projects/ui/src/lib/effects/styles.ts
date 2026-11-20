import {
  ChangeDetectionStrategy,
  Component,
  ComponentRef,
  EnvironmentInjector,
  Injectable,
  ViewEncapsulation,
  createComponent,
  inject,
} from '@angular/core';

/** Holds the global CSS of every effect. Never rendered; creating it registers the styles. */
@Component({
  selector: 'ru-effects-styles',
  template: '',
  styleUrl: './effects.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RuEffectsStyles {}

@Injectable({ providedIn: 'root' })
class RuEffectsStyleLoader {
  private readonly injector = inject(EnvironmentInjector);
  private ref?: ComponentRef<RuEffectsStyles>;

  load(): void {
    this.ref ??= createComponent(RuEffectsStyles, { environmentInjector: this.injector });
  }
}

/**
 * Registers the effects stylesheet once per app. Directives cannot carry styles, so every effect
 * calls this from its constructor (the same trick the CDK uses for its own structural CSS).
 */
export function loadEffectStyles(): void {
  inject(RuEffectsStyleLoader).load();
}
