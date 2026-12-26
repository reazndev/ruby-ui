import { Component, ElementRef, inject, input, viewChild, afterRenderEffect } from '@angular/core';
import { RubyAscii } from '@reazndev/ruby-ui/pixel';
import { gearRenderer } from '@showcase/browse/gears';

/** The showcase's turning gears behind the wordmark. It fills its parent. */
@Component({
  selector: 'media-hero-plate',
  imports: [RubyAscii],
  template: `
    <div
      class="gears"
      [rubyAscii]="ramp"
      color="--accent-fg"
      [cell]="cell()"
      [pointer]="false"
      aria-hidden="true"
    >
      <canvas #source></canvas>
    </div>
    <div class="words"><ng-content /></div>
  `,
  styles: `
    :host {
      position: relative;
      display: grid;
      place-content: center;
      width: 100%;
      height: 100%;
      isolation: isolate;
    }
    .gears {
      position: absolute;
      inset: 0;
      z-index: -1;
      font-family: var(--font-ascii);
    }
    .gears canvas {
      display: block;
      width: 100%;
      height: 100%;
      opacity: 0;
    }
    .gears::after {
      content: '';
      position: absolute;
      inset: 0;
      background: var(
        --plate-mask,
        radial-gradient(ellipse 44% 78%, var(--page) 52%, transparent 98%)
      );
    }
    .words {
      display: grid;
      justify-items: center;
    }
  `,
})
export class HeroPlate {
  readonly cell = input(7);
  /** Seconds the gears have turned. */
  readonly time = input(0);
  protected readonly ramp = ' .:!+x=*#%MW@▓█';
  private readonly source = viewChild.required<ElementRef<HTMLCanvasElement>>('source');
  private draw?: (time: number) => void;

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterRenderEffect(() => {
      const time = this.time();
      const canvas = this.source().nativeElement;
      if (!this.draw) {
        canvas.width = host.clientWidth;
        canvas.height = host.clientHeight;
        const context = canvas.getContext('2d');
        if (!context) {
          throw new Error('The gears need a 2D canvas');
        }
        this.draw = gearRenderer(context);
      }
      this.draw(time);
      canvas.dispatchEvent(new Event('ruby-pixels'));
    });
  }
}
