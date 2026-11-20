import { ChangeDetectionStrategy, Component, computed, input, numberAttribute } from '@angular/core';
import { DotShape } from './dot-engine';
import { DOT_ICON_SIZE, DotIconName, dotIcon } from './dot-icons';
import { DotTransition, RuDotMatrix } from './dot-matrix';

/** A pixel icon on the shared 9×9 grid. Changing `name` morphs it dot by dot. */
@Component({
  selector: 'ru-dot-icon',
  imports: [RuDotMatrix],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dot-matrix
      [cols]="size"
      [rows]="size"
      [dot]="dot()"
      [gap]="gap()"
      [shape]="shape()"
      [frame]="frame()"
      [transition]="transition()"
    />
  `,
  host: { role: 'img', '[attr.aria-label]': 'label() ?? name()', style: 'display: inline-flex' },
})
export class RuDotIcon {
  readonly name = input.required<DotIconName>();
  readonly dot = input(4, { transform: numberAttribute });
  readonly gap = input<number | undefined>(undefined);
  readonly shape = input<DotShape>('round');
  readonly color = input(0, { transform: numberAttribute });
  readonly transition = input<DotTransition>('auto');
  readonly label = input<string | undefined>(undefined);

  protected readonly size = DOT_ICON_SIZE;
  protected readonly frame = computed(() => dotIcon(this.name(), this.color()));
}
