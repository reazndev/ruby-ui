import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { type RubyBlockAlign, RubyHero } from '@reazndev/ruby-ui/blocks';
import { RubyTextLoop } from '@reazndev/ruby-ui/effects';
import { rubyArrowRight } from '@reazndev/ruby-ui/icons';
import { RubyAsciiArt } from '@reazndev/ruby-ui/pixel';

import { HERO_WORDS } from './blk-data';

/** The hero with demo copy, shared by the hero page and the landing page. */
@Component({
  selector: 'sc-hero-demo',
  imports: [RubyHero, RubyAsciiArt, RubyTextLoop, RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-hero [align]="align()">
      <ruby-ascii-art
        rubyHeroArt
        pattern="noise"
        cell="12"
        [color]="mist"
        label="Drifting noise"
      />
      <p rubyHeroEyebrow>Ruby UI</p>
      <h1 rubyHeroTitle
        >Interfaces that feel
        <ruby-text-loop
          class="word"
          [words]="words"
      /></h1>
      <p rubyHeroLede>Angular components with G2 corners, soft depth and one global speed.</p>
      <div rubyHeroActions>
        <a
          rubyButton
          variant="primary"
          size="lg"
          href="#"
          [iconEnd]="arrow"
          >Get started</a
        >
        <a
          rubyButton
          variant="ghost"
          size="lg"
          href="#"
          >Read the docs</a
        >
      </div>
    </ruby-hero>
  `,
  styles: `
    :host {
      display: block;
    }
    .word {
      color: var(--accent-fg);
    }
  `,
})
export class ScHeroDemo {
  readonly align = input<RubyBlockAlign>('center');
  protected readonly words = HERO_WORDS;
  protected readonly mist = ['--fg-3', '--ruby-900'];
  protected readonly arrow = rubyArrowRight;
}
