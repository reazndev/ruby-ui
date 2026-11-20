import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { NgpRovingFocusGroup, NgpRovingFocusItem } from 'ng-primitives/roving-focus';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RuShapeAnimator } from '../foundations/shape/animator';
import { RuTooltipTrigger } from '../overlays/tooltip';
import { RuAvatar, RuAvatarStatus } from './avatar';

export interface RuAvatarPerson {
  readonly name: string;
  /** Photo URL. Without one the avatar shows initials on the person's hue. */
  readonly src?: string;
  readonly status?: RuAvatarStatus | null;
}

/**
 * Overlapping avatars, each cut around the one before it with an even ring, and a "+n" count when
 * `total` is larger than the people shown. On hover or keyboard focus the stack fans out on the
 * bouncy spring so every avatar is whole, and each shows its name in a tooltip. The nearest avatar
 * is always the hovered one: there are no dead zones between fanned avatars. Arrow keys move
 * between avatars.
 *
 *   <ru-avatar-group [people]="team.slice(0, 4)" [total]="team.length" [size]="32" />
 */
@Component({
  selector: 'ru-avatar-group',
  imports: [RuAvatar, RuTooltipTrigger, NgpRovingFocusGroup, NgpRovingFocusItem],
  template: `
    <div class="ru-avatar-group-row" ngpRovingFocusGroup ngpRovingFocusGroupOrientation="horizontal">
      @for (p of people(); track p.name) {
        <ru-avatar ngpRovingFocusItem [ruTooltip]="p.name" [name]="p.name" [src]="p.src" [status]="p.status ?? null" [size]="size()" />
      }
      @if (rest() > 0) {
        <ru-avatar ngpRovingFocusItem [ruTooltip]="rest() + ' more'" [label]="'+' + rest()" [size]="size()" />
      }
    </div>
  `,
  host: {
    class: 'ru-avatar-group',
    role: 'group',
    '[attr.data-open]': 'open() ? "" : null',
    '[style.--group-size.px]': 'size()',
    '(pointerenter)': 'hovered.set(true)',
    '(pointerleave)': 'hovered.set(false)',
    '(focusin)': 'enterFocus($event)',
    '(focusout)': 'leaveFocus($event)',
  },
  styles: `
    .ru-avatar-group {
      --overlap: calc(var(--group-size) * -0.3);
      display: inline-flex;
      vertical-align: middle;
    }
    .ru-avatar-group[data-open] { --overlap: calc(var(--group-size) * 0.12); }
    .ru-avatar-group-row {
      display: flex;
      align-items: center;
    }
    .ru-avatar-group-row > .ru-avatar {
      outline: none;
      transition:
        margin var(--t-morph) var(--ease-bounce),
        translate var(--t-hover) var(--ease-out);
    }
    .ru-avatar-group-row > .ru-avatar + .ru-avatar { margin-left: var(--overlap); }
    /* Each avatar's hit area reaches halfway into the gaps around it, so the pointer is always
       over the nearest one and its tooltip stays up between avatars. */
    .ru-avatar-group-row > .ru-avatar::after {
      content: '';
      position: absolute;
      inset: 0 calc(max(0px, var(--overlap)) / -2);
    }
    .ru-avatar-group-row > .ru-avatar:hover { translate: 0 0.5px; }
    .ru-avatar-group-row > .ru-avatar:focus-visible > .ru-avatar-body { --s-focus: 1; }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuAvatarGroup {
  readonly people = input<readonly RuAvatarPerson[]>([]);
  /** Everyone in the group; the difference to the people shown becomes the "+n" count. */
  readonly total = input(0, { transform: numberAttribute });
  readonly size = input(36, { transform: numberAttribute });

  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);
  protected readonly open = computed(() => this.hovered() || this.focused());
  protected readonly rest = computed(() => this.total() - this.people().length);

  private readonly avatars = viewChildren(RuAvatar);
  private readonly animator = inject(RuShapeAnimator);
  private readonly motion = inject(RuMotion);

  constructor() {
    afterRenderEffect(() => {
      const all = this.avatars();
      all.forEach((a, i) => a.bite.set(i > 0 ? all[i - 1].body().nativeElement : null));
    });
    // The avatars move without resizing, so redraw every cut each frame while the stack fans.
    let stop: (() => void) | null = null;
    afterRenderEffect(() => {
      this.open();
      untracked(() => {
        stop?.();
        const end = performance.now() + this.motion.ms(RU_DURATION.morph) + 60;
        stop = this.animator.drive(
          (now) => now < end,
          () => this.avatars().map((a) => a.outline()),
        );
      });
    });
  }

  /** Keyboard focus fans the stack; a click's focus leaves it to the pointer. */
  protected enterFocus(e: FocusEvent): void {
    this.focused.set((e.target as Element).matches(':focus-visible'));
  }

  protected leaveFocus(e: FocusEvent): void {
    const host = e.currentTarget as HTMLElement;
    if (!host.contains(e.relatedTarget as Node | null)) this.focused.set(false);
  }
}
