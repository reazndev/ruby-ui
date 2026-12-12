import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RuAsciiArt, RuBlockAlign, RuButton, RuHero, RuTextLoop, ruArrowRight } from '@reazndev/ruby-ui';
import { HERO_WORDS } from './blk-data';

/** The hero with demo copy, shared by the hero page and the landing page. */
@Component({
  selector: 'sc-hero-demo',
  imports: [RuHero, RuAsciiArt, RuTextLoop, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-hero [align]="align()">
      <ru-ascii-art ruHeroArt pattern="noise" cell="12" [color]="mist" label="Drifting noise" />
      <p ruHeroEyebrow>Ruby UI</p>
      <h1 ruHeroTitle>Interfaces that feel <ru-text-loop class="word" [words]="words" /></h1>
      <p ruHeroLede>Angular components with G2 corners, soft depth and one global speed.</p>
      <div ruHeroActions>
        <a ruButton variant="primary" size="lg" href="#" [iconEnd]="arrow">Get started</a>
        <a ruButton variant="ghost" size="lg" href="#">Read the docs</a>
      </div>
    </ru-hero>
  `,
  styles: `
    :host { display: block; }
    .word { color: var(--accent-fg); }
  `,
})
export class ScHeroDemo {
  readonly align = input<RuBlockAlign>('center');
  protected readonly words = HERO_WORDS;
  protected readonly mist = ['--fg-3', '--ruby-900'];
  protected readonly arrow = ruArrowRight;
}
