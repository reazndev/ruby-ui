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
import { RuAvatar } from './avatar';

/**
 * Overlapping avatars, each cut around the one before it with an even ring, with a "+n" count when `total` is larger than the avatars shown.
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
    '[style.--group-size.px]': 'size()',
  },
  styles: `
    .ru-avatar-group {
      --overlap: calc(var(--group-size) * -0.3);
      display: inline-flex;
      align-items: center;
      vertical-align: middle;
    }
    .ru-avatar-group > .ru-avatar + .ru-avatar { margin-left: var(--overlap); }

  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuAvatarGroup {
  /** Everyone in the group; the difference to the avatars shown becomes the "+n" count. */
  readonly total = input(0, { transform: numberAttribute });
  readonly size = input(36, { transform: numberAttribute });

  private readonly avatars = contentChildren(RuAvatar);
  private readonly more = viewChild(RuAvatar);
  protected readonly rest = computed(() => this.total() - this.avatars().length);

  constructor() {
    afterRenderEffect(() => {
      const all = [...this.avatars(), this.more()].filter((a): a is RuAvatar => !!a);
      all.forEach((a, i) => a.bite.set(i > 0 ? all[i - 1].body().nativeElement : null));
    });
  }
}
