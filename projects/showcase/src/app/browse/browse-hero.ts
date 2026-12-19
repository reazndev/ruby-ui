import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  type ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RubyMotion } from '@reazndev/ruby-ui';
import { RubyAscii } from '@reazndev/ruby-ui/pixel';
import { RubyBreakpoints } from '@reazndev/ruby-ui/services';

import { gearRenderer } from './gears';
import { watchInView } from './in-view';

@Component({
  selector: 'sc-browse-hero',
  imports: [RubyAscii],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="gears"
      [rubyAscii]="ramp"
      color="--accent-fg"
      [cell]="mobile() ? 5 : 7"
      [pointer]="false"
      aria-hidden="true"
    >
      <canvas
        #source
        data-ruby-push
      ></canvas>
    </div>
    <h1><span>Tactile</span> components for Angular</h1>
    <div class="collections"><ng-content /></div>
  `,
  styleUrl: './browse-hero.scss',
})
export class BrowseHero {
  protected readonly ramp = ' .:!+x=*#%MW@▓█';
  protected readonly mobile = inject(RubyBreakpoints).isMobile;
  private readonly motion = inject(RubyMotion);
  private readonly source = viewChild.required<ElementRef<HTMLCanvasElement>>('source');

  constructor() {
    const visible = signal(false);
    const tabVisible = signal(true);
    const size = signal<DOMRectReadOnly | null>(null);
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const canvas = this.source().nativeElement;
      const observer = new ResizeObserver(([entry]) => size.set(entry.contentRect));
      observer.observe(canvas);
      destroy.onDestroy(() => observer.disconnect());
      const sync = () => tabVisible.set(!document.hidden);
      sync();
      document.addEventListener('visibilitychange', sync);
      destroy.onDestroy(() => document.removeEventListener('visibilitychange', sync));
      destroy.onDestroy(watchInView(canvas, '0px', (inView) => visible.set(inView)));
    });

    let time = 0;
    effect((cleanup) => {
      const bounds = size();
      if (!bounds || !visible() || !tabVisible()) {
        return;
      }
      const canvas = this.source().nativeElement;
      canvas.width = Math.round(bounds.width);
      canvas.height = Math.round(bounds.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return;
      }
      const drawGears = gearRenderer(ctx);
      const speed = this.motion.factor();
      let last = performance.now();
      let frame: number;
      const render = (now: number) => {
        if (speed !== 0) {
          time += Math.min(now - last, 100) / 1000 / speed;
        }
        last = now;
        drawGears(time);
        canvas.dispatchEvent(new Event('ruby-pixels'));
        if (speed !== 0) {
          frame = requestAnimationFrame(render);
        }
      };
      render(last);
      cleanup(() => cancelAnimationFrame(frame));
    });
  }
}
