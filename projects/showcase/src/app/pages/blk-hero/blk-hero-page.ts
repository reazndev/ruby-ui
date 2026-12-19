import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { type RubyBlockAlign, RubyHero } from '@reazndev/ruby-ui/blocks';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { RubyAsciiArt } from '@reazndev/ruby-ui/pixel';
import { SC_KIT } from '@showcase/kit/kit';
import { ScHeroDemo } from '@showcase/pages/blk-shared/blk-demos';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-blk-hero-page',
  imports: [SC_KIT, ScHeroDemo, RubyHero, RubyAsciiArt, RubyButton, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Hero"
      lede="The first block of a site: an ASCII field behind the copy, which enters in order."
    >
      <sc-section title="ASCII backdrop">
        <sc-hero-demo class="wide" />
      </sc-section>

      <sc-section title="Start aligned">
        <ng-container *rubyLazy>
          <sc-hero-demo
            class="wide"
            align="start"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ align: align() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Align
            <ruby-select
              [options]="alignOptions"
              [value]="align()"
              (valueChange)="align.set($event ?? 'center')"
              aria-label="Align"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-hero
            class="wide"
            [align]="align()"
          >
            <ruby-ascii-art
              rubyHeroArt
              pattern="noise"
              cell="12"
              label="Drifting noise"
            />
            <p rubyHeroEyebrow>Ruby UI</p>
            <h1 rubyHeroTitle>Interfaces that feel tactile</h1>
            <p rubyHeroLede>Angular components with G2 corners, soft depth and one global speed.</p>
            <div rubyHeroActions>
              <a
                rubyButton
                variant="primary"
                size="lg"
                href="#"
                >Get started</a
              >
            </div>
          </ruby-hero>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide {
      width: 100%;
    }
  `,
})
export class BlkHeroPage {
  protected readonly align = signal<RubyBlockAlign>('center');
  protected readonly alignOptions = pickOptions<RubyBlockAlign>(['center', 'start']);
}
