import { Component, computed, input } from '@angular/core';
import { RubyIcon, rubyMousePointer2 } from '@reazndev/ruby-ui/icons';

import { type Director, FRAME } from './director';
import { FILM_THEME } from './theme';

/** The frame: a world the camera moves over. The cursor is outside it, so it stays above open menus. */
@Component({
  selector: 'media-stage',
  imports: [RubyIcon],
  host: { '[attr.data-theme]': 'theme' },
  template: `
    <div class="frame">
      <div
        class="world"
        [style.transform]="view()"
      >
        <ng-content />
      </div>
    </div>
    <ruby-icon
      class="cursor"
      [icon]="pointer"
      [style.translate]="cursorAt()"
      [style.scale]="director().cursor().down ? 0.88 : 1"
      [style.opacity]="director().cursor().shown"
    />
  `,
  styles: `
    .frame {
      position: fixed;
      inset: 0;
      overflow: hidden;
      background: var(--page);
      color: var(--fg);
    }
    .world {
      position: absolute;
      inset: 0 auto auto 0;
      transform-origin: 0 0;
    }
    .cursor {
      position: fixed;
      z-index: 10000;
      top: -2px;
      left: -2px;
      font-size: 25px;
      color: var(--page);
      transform-origin: 3px 3px;
      transition: scale 120ms var(--ease-out);
      pointer-events: none;
      filter: drop-shadow(0 2px 3px rgb(0 0 0 / 0.3));
    }
    .cursor ::ng-deep svg {
      fill: var(--fg);
      stroke: var(--page);
      stroke-width: 1.5;
    }
  `,
})
export class Stage {
  readonly director = input.required<Director>();
  protected readonly theme = FILM_THEME;
  protected readonly pointer = rubyMousePointer2;

  protected readonly view = computed(() => {
    const { x, y, scale } = this.director().camera();
    return `translate(${FRAME.width / 2 - x * scale}px, ${FRAME.height / 2 - y * scale}px) scale(${scale})`;
  });
  protected readonly cursorAt = computed(() => {
    const { x, y } = this.director().cursor();
    return `${x}px ${y}px`;
  });
}
