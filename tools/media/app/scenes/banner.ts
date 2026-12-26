import { Component, computed } from '@angular/core';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';

import { Director } from '../film/director';
import { HeroPlate } from '../film/hero-plate';

/** Seconds for one loop: the six-toothed gear turns by exactly one tooth. */
const LOOP = 8;
const TOOTH = Math.PI / 3;
/** How fast gearRenderer turns the gears, in radians a second. */
const RATE = 0.19;

/** The README's banner. The gears loop without a seam. */
@Component({
  selector: 'media-banner',
  imports: [HeroPlate, RubyAspectFrame],
  template: `
    <ruby-aspect-frame ratio="auto">
      <media-hero-plate
        [time]="turned()"
        [cell]="8"
      >
        <h1>rubyui</h1>
        <p>Tactile components for Angular</p>
      </media-hero-plate>
    </ruby-aspect-frame>
  `,
  styles: `
    /* The README scales the banner and its cards differently. With these values, the inset and the
       corners come out the same size on the page. */
    :host {
      position: fixed;
      inset: 7px;
      --ruby-aspect-frame-radius: 20px;
      --plate-mask: radial-gradient(ellipse 40% 88%, var(--page) 56%, transparent 98%);
    }
    ruby-aspect-frame {
      height: 100%;
    }
    media-hero-plate {
      background: var(--page);
    }
    h1 {
      margin: -14px 0 0;
      font-size: 132px;
      line-height: 1;
      letter-spacing: -0.045em;
      font-weight: 800;
    }
    p {
      margin: 12px 0 0;
      color: var(--fg-2);
      font-size: 28px;
      letter-spacing: -0.02em;
    }
  `,
})
export class Banner {
  private readonly director = new Director({
    duration: LOOP,
    start: { x: 0, y: 0, scale: 1 },
  });
  protected readonly turned = computed(() => ((this.director.time() / LOOP) * TOOTH) / RATE);
}
