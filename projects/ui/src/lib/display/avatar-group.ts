import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  contentChildren,
  input,
  numberAttribute,
  viewChild,
} from '@angular/core';
import { springEasing } from '../foundations/motion/motion';
import { RuAvatar } from './avatar';

/**
 * - `ring`: overlapping circles, each cut around the one before it with an even ring.
 * - `fan`: a stack of raised avatars that fans apart on the spring when hovered.
 */
export type RuAvatarGroupVariant = 'ring' | 'fan';

/**
 * Overlapping avatars with a "+n" count when `total` is larger than the avatars shown.
 *
 *   <ru-avatar-group [total]="12" [size]="32">
 *     @for (p of people.slice(0, 4); track p.id) { <ru-avatar [name]="p.name" [src]="p.photo" [size]="32" /> }
 *   </ru-avatar-group>
 */
@Component({
  selector: 'ru-avatar-group',
  imports: [RuAvatar],
  template: `
    <ng-content />
    @if (rest() > 0) {
      <ru-avatar [label]="'+' + rest()" [size]="size()" />
    }
  `,
  host: {
    class: 'ru-avatar-group',
    role: 'group',
    '[attr.data-variant]': 'variant()',
    '[style.--group-size.px]': 'size()',
    '[style.--ease-fan]': 'fanEase',
  },
  styles: `
    .ru-avatar-group {
      --overlap: calc(var(--group-size) * -0.3);
      display: inline-flex;
      align-items: center;
      vertical-align: middle;
    }
    .ru-avatar-group > .ru-avatar + .ru-avatar { margin-left: var(--overlap); }

    .ru-avatar-group[data-variant='fan'] > .ru-avatar {
      transition: margin var(--t-morph) var(--ease-fan), translate var(--t-hover) var(--ease-out);
    }
    .ru-avatar-group[data-variant='fan'] > .ru-avatar > .ru-avatar-body { --s-drop: var(--s1-drop); }
    .ru-avatar-group[data-variant='fan']:hover { --overlap: calc(var(--group-size) * 0.12); }
    .ru-avatar-group[data-variant='fan'] > .ru-avatar:hover { translate: 0 0.5px; }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuAvatarGroup {
  readonly variant = input<RuAvatarGroupVariant>('ring');
  /** Everyone in the group; the difference to the avatars shown becomes the "+n" count. */
  readonly total = input(0, { transform: numberAttribute });
  readonly size = input(36, { transform: numberAttribute });

  private readonly avatars = contentChildren(RuAvatar);
  private readonly more = viewChild(RuAvatar);
  protected readonly rest = computed(() => this.total() - this.avatars().length);
  protected readonly fanEase = springEasing(0.3);

  constructor() {
    afterRenderEffect(() => {
      const ring = this.variant() === 'ring';
      const all = [...this.avatars(), this.more()].filter((a): a is RuAvatar => !!a);
      all.forEach((a, i) => a.bite.set(ring && i > 0 ? all[i - 1].body().nativeElement : null));
    });
  }
}
