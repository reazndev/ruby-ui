import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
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

/** Stagger between avatars as the stack fans, as in the hover roster (also in the styles). */
const STAGGER = 12;

/**
 * Overlapping avatars, each cut around the one before it with an even ring, and a "+n" count when
 * `total` is larger than the people shown. On hover or keyboard focus the stack fans out on the
 * spring, one avatar a beat after the other (the hover roster's fan), so every avatar is whole, and
 * each shows its name in a tooltip that glides between them. The fan never grows past its
 * container: when there is no room for full gaps the avatars only part as far as it allows. The
 * nearest avatar is always the hovered one, and arrow keys move between avatars.
 *
 *   <ru-avatar-group [people]="team.slice(0, 4)" [total]="team.length" [size]="32" />
 */
@Component({
  selector: 'ru-avatar-group',
  imports: [RuAvatar, RuTooltipTrigger, NgpRovingFocusGroup, NgpRovingFocusItem],
  template: `
    <div class="ru-avatar-group-row" ngpRovingFocusGroup ngpRovingFocusGroupOrientation="horizontal">
      @for (p of people(); track p.name; let i = $index) {
        <ru-avatar
          ngpRovingFocusItem
          [ruTooltip]="p.name"
          [name]="p.name"
          [src]="p.src"
          [status]="p.status ?? null"
          [size]="size()"
          [style.--i]="i"
        />
      }
      @if (rest() > 0) {
        <ru-avatar
          ngpRovingFocusItem
          [ruTooltip]="restName()"
          [name]="restName()"
          [label]="'+' + rest()"
          [size]="size()"
          [style.--i]="people().length"
        />
      }
    </div>
  `,
  host: {
    class: 'ru-avatar-group',
    role: 'group',
    '[attr.data-open]': 'open() ? "" : null',
    '[style.--group-size.px]': 'size()',
    '[style.--fan-gap.px]': 'fanGap()',
    '(pointerenter)': 'fit(); hovered.set(true)',
    '(pointerleave)': 'hovered.set(false)',
    '(focusin)': 'enterFocus($event)',
    '(focusout)': 'leaveFocus($event)',
  },
  styles: `
    .ru-avatar-group {
      --overlap: calc(var(--group-size) * -0.3);
      display: inline-flex;
      max-width: 100%;
      vertical-align: middle;
    }
    .ru-avatar-group[data-open] { --overlap: var(--fan-gap); }
    .ru-avatar-group-row {
      display: flex;
      align-items: center;
    }
    .ru-avatar-group-row > .ru-avatar {
      outline: none;
      transition:
        margin-left var(--t-move) var(--ease-spring) calc(var(--i, 0) * 12ms * var(--speed)),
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
  protected readonly restName = computed(() => `${this.rest()} more`);
  /** Gap between fanned avatars: 12% of the size, less when the container has no room for it. */
  protected readonly fanGap = signal(0);

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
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
        const count = this.avatars().length;
        stop?.();
        const end = performance.now() + this.motion.ms(RU_DURATION.move + STAGGER * count) + 60;
        stop = this.animator.drive(
          (now) => now < end,
          () => this.avatars().map((a) => a.outline()),
        );
      });
    });
  }

  /** Sets the widest gap up to 12% of the size that keeps the fanned row inside the container. */
  protected fit(): void {
    const count = this.avatars().length;
    const size = this.size();
    const full = size * 0.12;
    const parent = this.host.parentElement;
    if (count < 2 || !parent) return this.fanGap.set(full);
    const style = getComputedStyle(parent);
    const right = parent.getBoundingClientRect().right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
    const room = right - this.host.getBoundingClientRect().left;
    this.fanGap.set(Math.min(full, (room - count * size) / (count - 1)));
  }

  /** Keyboard focus fans the stack; a click's focus leaves it to the pointer. */
  protected enterFocus(e: FocusEvent): void {
    this.fit();
    this.focused.set((e.target as Element).matches(':focus-visible'));
  }

  protected leaveFocus(e: FocusEvent): void {
    const host = e.currentTarget as HTMLElement;
    if (!host.contains(e.relatedTarget as Node | null)) this.focused.set(false);
  }
}
