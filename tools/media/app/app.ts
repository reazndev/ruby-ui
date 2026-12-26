import { NgComponentOutlet } from '@angular/common';
import {
  type ApplicationConfig,
  Component,
  provideBrowserGlobalErrorListeners,
  signal,
  type Type,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideRuby } from '@reazndev/ruby-ui';
import { withRubyToaster } from '@reazndev/ruby-ui/feedback';

const query = new URLSearchParams(location.search);

/** `?scene=<name>` picks what the page shows. */
const SCENES: Record<string, () => Promise<Type<unknown>>> = {
  take: () => import('./scenes/take').then((m) => m.Take),
  held: () => import('./scenes/held').then((m) => m.Held),
  deck: () => import('./scenes/deck').then((m) => m.Deck),
  banner: () => import('./scenes/banner').then((m) => m.Banner),
  readme: () => import('./scenes/readme').then((m) => m.Readme),
};

@Component({
  selector: 'media-app',
  imports: [NgComponentOutlet],
  template: `<ng-container [ngComponentOutlet]="scene()" />`,
})
export class App {
  protected readonly scene = signal<Type<unknown> | null>(null);

  constructor() {
    const name = query.get('scene') ?? 'take';
    void SCENES[name]()
      .then((scene) => this.scene.set(scene))
      .catch(reportError);
  }
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter([]),
    provideRuby(
      {
        appearance: 'ruby',
        motion: { speed: 'calm', persist: false, respectReducedMotion: false },
      },
      withRubyToaster(),
    ),
  ],
};
