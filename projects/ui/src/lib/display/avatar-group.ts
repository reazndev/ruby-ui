import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  ElementRef,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { NgpRovingFocusGroup, NgpRovingFocusItem } from 'ng-primitives/roving-focus';
import { Subject } from 'rxjs';

import { RubyAvatar, type RubyAvatarStatus } from './avatar';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubyShapeAnimator } from '../foundations/shape/animator';
import { relatedNode, requireElement } from '../foundations/targets';
import { RubyTooltipTrigger } from '../overlays/tooltip';
import { injectRubyLabels } from '../services/labels';

export interface RubyAvatarPerson {
  readonly name: string;
  /** Photo URL. Without one the avatar shows initials on the person's hue. */
  readonly src?: string;
  readonly status?: RubyAvatarStatus | null;
}

export interface RubyAvatarGroupItemContext {
  readonly $implicit: RubyAvatarPerson;
  readonly index: number;
}

/**
 * Custom face for each person's avatar, in place of the photo or initials. The avatar keeps its
 * shape, hue, tooltip, focus and the person's name as its accessible name, so the face is visual
 * only. Put `rubyShapeClip` on a picture to clip it to the face.
 *
 *   <ng-template rubyAvatarGroupItem let-person><img rubyShapeClip [src]="person.src" alt="" /></ng-template>
 */
@Directive({ selector: 'ng-template[rubyAvatarGroupItem]' })
export class RubyAvatarGroupItem {
  static ngTemplateContextGuard(
    _dir: RubyAvatarGroupItem,
    _context: unknown,
  ): _context is RubyAvatarGroupItemContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyAvatarGroupItemContext>>(TemplateRef);
}

export interface RubyAvatarGroupMoreContext {
  /** How many people the count stands for. */
  readonly $implicit: number;
}

/**
 * Custom face for the "+n" count, in place of its text. The count keeps its "n more" name and tooltip.
 *
 *   <ng-template rubyAvatarGroupMore let-rest>{{ rest }}</ng-template>
 */
@Directive({ selector: 'ng-template[rubyAvatarGroupMore]' })
export class RubyAvatarGroupMore {
  static ngTemplateContextGuard(
    _dir: RubyAvatarGroupMore,
    _context: unknown,
  ): _context is RubyAvatarGroupMoreContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyAvatarGroupMoreContext>>(TemplateRef);
}

/** A roving avatar that turns into a button once the app listens to its picks. */
@Directive({
  selector: 'ruby-avatar[rubyAvatarGroupPick]',
  hostDirectives: [NgpRovingFocusItem],
  host: {
    '[attr.role]': 'active() ? "button" : "img"',
    '(click)': 'picked.emit()',
    '(keydown.enter)': 'press($event)',
    '(keydown.space)': 'press($event)',
  },
})
class RubyAvatarGroupPick {
  readonly active = input.required<boolean>({ alias: 'rubyAvatarGroupPick' });
  readonly picked = output({ alias: 'rubyAvatarGroupPicked' });

  protected press(e: Event): void {
    if (this.active()) {
      e.preventDefault();
      this.picked.emit();
    }
  }
}

/** Stagger between avatars as a stack fans (the 12ms in the shared fan mixin, styles/_fan.scss). */
export const FAN_STAGGER = 12;

/**
 * Overlapping avatars, each cut around the one before it with an even ring, and a "+n" count when
 * `total` is larger than the people shown. On hover or keyboard focus the stack fans out on the
 * spring, one avatar a beat after the other (the hover roster's fan), so every avatar is whole, and
 * each shows its name in a tooltip that glides between them. The fan never grows past its
 * container: when there is no room for full gaps the avatars only part as far as it allows. The
 * nearest avatar is always the hovered one, and arrow keys move between avatars. Listening to
 * `(picked)` or `(pickedMore)` turns the avatars or the count into buttons. A `rubyAvatarGroupItem`
 * or `rubyAvatarGroupMore` template replaces the faces of the avatars or the count.
 *
 *   <ruby-avatar-group [people]="team.slice(0, 4)" [total]="team.length" [size]="32" />
 */
@Component({
  selector: 'ruby-avatar-group',
  imports: [
    NgTemplateOutlet,
    RubyAvatar,
    RubyAvatarGroupPick,
    RubyTooltipTrigger,
    NgpRovingFocusGroup,
  ],
  template: `
    <div
      class="ruby-avatar-group-row"
      ngpRovingFocusGroup
      ngpRovingFocusGroupOrientation="horizontal"
    >
      @for (p of people(); track p.name; let i = $index) {
        @if (itemSlot(); as slot) {
          <ruby-avatar
            [rubyAvatarGroupPick]="people$.observed"
            (rubyAvatarGroupPicked)="people$.next(p)"
            [rubyTooltip]="p.name"
            [name]="p.name"
            [status]="p.status ?? null"
            [size]="size()"
            [style.--i]="i"
          >
            <ng-container *ngTemplateOutlet="slot.template; context: { $implicit: p, index: i }" />
          </ruby-avatar>
        } @else {
          <ruby-avatar
            [rubyAvatarGroupPick]="people$.observed"
            (rubyAvatarGroupPicked)="people$.next(p)"
            [rubyTooltip]="p.name"
            [name]="p.name"
            [referrerPolicy]="referrerPolicy()"
            [crossOrigin]="crossOrigin()"
            [src]="p.src"
            [status]="p.status ?? null"
            [size]="size()"
            [style.--i]="i"
          />
        }
      }
      @if (rest() > 0) {
        @if (moreSlot(); as slot) {
          <ruby-avatar
            [rubyAvatarGroupPick]="more$.observed"
            (rubyAvatarGroupPicked)="more$.next()"
            [rubyTooltip]="restName()"
            [name]="restName()"
            [label]="'+' + rest()"
            [size]="size()"
            [style.--i]="people().length"
          >
            <ng-container *ngTemplateOutlet="slot.template; context: { $implicit: rest() }" />
          </ruby-avatar>
        } @else {
          <ruby-avatar
            [rubyAvatarGroupPick]="more$.observed"
            (rubyAvatarGroupPicked)="more$.next()"
            [rubyTooltip]="restName()"
            [name]="restName()"
            [label]="'+' + rest()"
            [size]="size()"
            [style.--i]="people().length"
          />
        }
      }
    </div>
  `,
  host: {
    class: 'ruby-avatar-group',
    role: 'group',
    '[attr.data-open]': 'open() ? "" : null',
    '[style.--group-size.px]': 'size()',
    '[style.--fan-gap.px]': 'fanGap()',
    '(pointerenter)': 'fit(); hovered.set(true)',
    '(pointerleave)': 'hovered.set(false)',
    '(focusin)': 'enterFocus($event)',
    '(focusout)': 'leaveFocus($event)',
  },
  styleUrl: './avatar-group.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyAvatarGroup {
  readonly referrerPolicy = input<ReferrerPolicy>();
  readonly crossOrigin = input<'anonymous' | 'use-credentials'>();
  private readonly t = injectRubyLabels();
  readonly people = input<readonly RubyAvatarPerson[]>([]);
  /** Everyone in the group; the difference to the people shown becomes the "+n" count. */
  readonly total = input(0, { transform: numberAttribute });
  readonly size = input(36, { transform: numberAttribute });

  protected readonly people$ = new Subject<RubyAvatarPerson>();
  protected readonly more$ = new Subject<void>();
  /** A person's avatar was clicked or pressed with Enter or Space. Makes each avatar a button. */
  readonly picked = outputFromObservable(this.people$);
  /** The "+n" count was clicked or pressed. Makes the count a button, for opening the full list. */
  readonly pickedMore = outputFromObservable(this.more$);

  protected readonly itemSlot = contentChild(RubyAvatarGroupItem);
  protected readonly moreSlot = contentChild(RubyAvatarGroupMore);

  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);
  protected readonly open = computed(() => this.hovered() || this.focused());
  protected readonly rest = computed(() => this.total() - this.people().length);
  protected readonly restName = computed(() => this.t.moreCount(this.rest()));
  /** Gap between fanned avatars: 12% of the size, less when the container has no room for it. */
  protected readonly fanGap = signal(0);

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly avatars = viewChildren(RubyAvatar);
  private readonly animator = inject(RubyShapeAnimator);
  private readonly motion = inject(RubyMotion);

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
        const end =
          performance.now() + this.motion.ms(RUBY_DURATION.move + FAN_STAGGER * count) + 60;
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
    if (count < 2 || !parent) {
      this.fanGap.set(full);
      return;
    }
    const style = getComputedStyle(parent);
    const right =
      parent.getBoundingClientRect().right -
      parseFloat(style.paddingRight) -
      parseFloat(style.borderRightWidth);
    const room = right - this.host.getBoundingClientRect().left;
    this.fanGap.set(Math.min(full, (room - count * size) / (count - 1)));
  }

  /** Keyboard focus fans the stack; a click's focus leaves it to the pointer. */
  protected enterFocus(e: FocusEvent): void {
    this.fit();
    this.focused.set(requireElement(e.target, Element).matches(':focus-visible'));
  }

  protected leaveFocus(e: FocusEvent): void {
    const host = requireElement(e.currentTarget, HTMLElement);
    if (!host.contains(relatedNode(e.relatedTarget))) {
      this.focused.set(false);
    }
  }
}
