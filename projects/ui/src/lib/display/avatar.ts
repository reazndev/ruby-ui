import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  type ElementRef,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  injectAvatarState,
  NgpAvatar,
  NgpAvatarFallback,
  NgpAvatarImage,
  NgpAvatarStatus,
} from 'ng-primitives/avatar';

import { injectRubyDefaults } from '../foundations/config/defaults';
import { rectShape } from '../foundations/shape/kinds';
import { RubyShape } from '../foundations/shape/shape';
import { nonEmpty } from '../foundations/text';
import { cornerNotchShape, ringBiteShape } from '../layout/kinds';
import { RubyShapeClip } from '../layout/shape-clip';

export type RubyAvatarStatus = 'online' | 'away' | 'busy' | 'offline';

/** Hues for initials, picked by name so a person keeps their color. */
const HUES = [
  'ruby',
  'blue',
  'green',
  'amber',
  'violet',
  'teal',
  'pink',
  'indigo',
  'orange',
  'cyan',
];
const hueOf = (name: string) =>
  HUES[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % HUES.length];
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => graphemes.segment(w).containing(0)?.segment)
    .filter((_, i, all) => i === 0 || i === all.length - 1)
    .join('')
    .toUpperCase();

const squareNotch = cornerNotchShape('bottom-right');

/**
 * A user picture with an initials fallback (ng-primitives avatar) and an optional status dot. The
 * dot sits in a cut-out drawn by the shape engine: a concentric ring on circles, a corner notch on
 * squares. Everything inside (photo, initials) is clipped to the same outline, so a cut shows what
 * lies behind it. Projected content replaces the initials and, like them, gives way to a loaded photo.
 *
 *   <ruby-avatar name="Tess Ruby" src="/tess.jpg" status="online" />
 *   <ruby-avatar name="Deniz" shape="square" [size]="48" />
 *   <ruby-avatar label="+4" />                       a count in the same shape
 *   <ruby-avatar name="Build bot"><ruby-icon [icon]="rubyBot" /></ruby-avatar>
 */
@Component({
  selector: 'ruby-avatar',
  imports: [RubyShape, RubyShapeClip, NgpAvatarImage, NgpAvatarFallback],
  template: `
    <span
      #body
      class="ruby-avatar-body"
      [rubyShape]="kind()"
      [rubyShapeTarget]="target()"
      aria-hidden="true"
    >
      <span
        class="ruby-avatar-face"
        rubyShapeClip
      >
        @if (src()) {
          <img
            ngpAvatarImage
            [attr.referrerpolicy]="referrerPolicy()"
            [attr.crossorigin]="crossOrigin()"
            [src]="src()"
            alt=""
          />
        }
        <span
          ngpAvatarFallback
          [ngpAvatarFallbackDelay]="fallbackDelay()"
          class="ruby-avatar-initials"
          ><ng-content>{{ label() ?? initials() }}</ng-content></span
        >
      </span>
    </span>
    @if (status()) {
      <span
        #dot
        class="ruby-avatar-status"
        [attr.data-status]="status()"
        aria-hidden="true"
      ></span>
    }
  `,
  hostDirectives: [NgpAvatar],
  host: {
    class: 'ruby-avatar',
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
export class RubyAvatar {
  readonly referrerPolicy = input<ReferrerPolicy>();
  readonly crossOrigin = input<'anonymous' | 'use-credentials'>();
  readonly fallbackDelay = input(injectRubyDefaults('avatar').fallbackDelay ?? 0, {
    transform: numberAttribute,
  });
  readonly loadingStatus = output<NgpAvatarStatus>();

  readonly name = input('');
  readonly src = input<string>();
  /** Text shown instead of initials, e.g. `+4` in a group. */
  readonly label = input<string>();
  readonly size = input(36, { transform: numberAttribute });
  readonly shape = input<'circle' | 'square'>('circle');
  readonly status = input<RubyAvatarStatus | null>(null);

  /** The element to cut a ring around: set by the avatar group to the previous avatar. */
  readonly bite = signal<HTMLElement | null>(null);
  /** The drawn picture, for neighbours to cut around. */
  readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  /** The outline, for a group to redraw while its avatars move. */
  readonly outline = viewChild.required(RubyShape);

  private readonly dot = viewChild<ElementRef<HTMLElement>>('dot');
  protected readonly initials = computed(() => initialsOf(this.name()));
  protected readonly hue = computed(() =>
    nonEmpty(this.label()) !== undefined ? 'gray' : hueOf(this.name()),
  );
  protected readonly description = computed(
    () =>
      nonEmpty([nonEmpty(this.name()) ?? this.label(), this.status()].filter(Boolean).join(', ')) ??
      null,
  );
  protected readonly target = computed(
    () => this.dot()?.nativeElement ?? (this.shape() === 'circle' ? this.bite() : null),
  );
  protected readonly kind = computed(() => {
    if (this.shape() === 'circle') {
      return ringBiteShape;
    }
    return nonEmpty(this.status()) !== undefined ? squareNotch : rectShape;
  });

  constructor() {
    const avatar = injectAvatarState();
    effect(() => {
      const status = nonEmpty(this.src()) !== undefined ? avatar().status() : NgpAvatarStatus.Idle;
      untracked(() => this.loadingStatus.emit(status));
    });
  }
}
