import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  input,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { NgpAvatar, NgpAvatarFallback, NgpAvatarImage } from 'ng-primitives/avatar';
import { rectShape } from '../foundations/shape/kinds';
import { RuShape } from '../foundations/shape/shape';
import { cornerNotchShape, ringBiteShape } from '../layout/kinds';
import { RuShapeClip } from '../signature/shape-clip/shape-clip';

export type RuAvatarStatus = 'online' | 'away' | 'busy' | 'offline';

/** Hues for initials, picked by name so a person keeps their color. */
const HUES = ['ruby', 'blue', 'green', 'amber', 'violet', 'teal', 'pink', 'indigo', 'orange', 'cyan'];
const hueOf = (name: string) => HUES[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % HUES.length];
const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .filter((_, i, all) => i === 0 || i === all.length - 1)
    .join('')
    .toUpperCase();

const squareNotch = cornerNotchShape('bottom-right');

/**
 * A user picture with an initials fallback (ng-primitives avatar) and an optional status dot. The
 * dot sits in a cut-out drawn by the shape engine: a concentric ring on circles, a corner notch on
 * squares. Everything inside (photo, initials) is clipped to the same outline, so a cut shows what
 * lies behind it.
 *
 *   <ru-avatar name="Ada Lovelace" src="/ada.jpg" status="online" />
 *   <ru-avatar name="Linus" shape="square" [size]="48" />
 *   <ru-avatar label="+4" />                       a count in the same shape
 */
@Component({
  selector: 'ru-avatar',
  imports: [RuShape, RuShapeClip, NgpAvatarImage, NgpAvatarFallback],
  template: `
    <span #body class="ru-avatar-body" [ruShape]="kind()" [ruShapeTarget]="target()" aria-hidden="true">
      <span class="ru-avatar-face" ruShapeClip>
        @if (src()) {
          <img ngpAvatarImage [src]="src()" alt="" />
        }
        <span ngpAvatarFallback class="ru-avatar-initials">{{ label() ?? initials() }}</span>
      </span>
    </span>
    @if (status()) {
      <span #dot class="ru-avatar-status" [attr.data-status]="status()" aria-hidden="true"></span>
    }
  `,
  hostDirectives: [NgpAvatar],
  host: {
    class: 'ru-avatar',
    role: 'img',
    '[attr.aria-label]': 'description()',
    '[attr.data-shape-kind]': 'shape()',
    '[style.--size.px]': 'size()',
    '[style.--av-hue-bg]': '"var(--" + hue() + "-200)"',
    '[style.--av-hue-fg]': '"var(--" + hue() + "-900)"',
  },
  styleUrl: './avatar.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuAvatar {
  readonly name = input('');
  readonly src = input<string>();
  /** Text shown instead of initials, e.g. `+4` in a group. */
  readonly label = input<string>();
  readonly size = input(36, { transform: numberAttribute });
  readonly shape = input<'circle' | 'square'>('circle');
  readonly status = input<RuAvatarStatus | null>(null);

  /** The element to cut a ring around: set by the avatar group to the previous avatar. */
  readonly bite = signal<HTMLElement | null>(null);
  /** The drawn picture, for neighbours to cut around. */
  readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  /** The outline, for a group to redraw while its avatars move. */
  readonly outline = viewChild.required(RuShape);

  private readonly dot = viewChild<ElementRef<HTMLElement>>('dot');
  protected readonly initials = computed(() => initialsOf(this.name()));
  protected readonly hue = computed(() => (this.label() ? 'gray' : hueOf(this.name())));
  protected readonly description = computed(() =>
    [this.label() ?? this.name(), this.status()].filter(Boolean).join(', ') || null,
  );
  protected readonly target = computed(() => this.dot()?.nativeElement ?? (this.shape() === 'circle' ? this.bite() : null));
  protected readonly kind = computed(() => {
    if (this.shape() === 'circle') return ringBiteShape;
    return this.status() ? squareNotch : rectShape;
  });
}
