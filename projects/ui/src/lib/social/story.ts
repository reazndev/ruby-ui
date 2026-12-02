import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  viewChild,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { RuAvatar } from '../display/avatar';
import { RuIcon } from '../icons/icon';
import { ruPlus } from '../icons/icons';
import { ringArcs } from './kinds';

let nextId = 0;

/**
 * A person's avatar inside a story ring: a ruby gradient while there are stories to see, gray once
 * all are seen, green for close friends. With several stories the ring splits into one arc per
 * story, and seen arcs turn gray one by one. The ring sits a gap away from the picture.
 *
 *   <button ruStory name="Ada Lovelace" src="/ada.jpg" [total]="3" [seen]="1" named></button>
 *   <button ruStory name="You" add named (click)="newStory()"></button>   your own, with a plus
 *
 * The button only draws the ring; open the stories with `ru-story-rail` or `RuStories.open()`.
 */
@Component({
  selector: 'button[ruStory]',
  imports: [RuAvatar, RuIcon],
  template: `
    <span class="ru-story-ring" aria-hidden="true">
      <svg class="ru-story-arcs" [attr.viewBox]="'0 0 ' + size() + ' ' + size()" focusable="false">
        <defs>
          <linearGradient [attr.id]="gradId" gradientUnits="userSpaceOnUse" x1="0" [attr.y1]="size()" [attr.x2]="size()" y2="0">
            <stop offset="0" class="ru-story-stop-a" />
            <stop offset="0.55" class="ru-story-stop-b" />
            <stop offset="1" class="ru-story-stop-c" />
          </linearGradient>
          <linearGradient [attr.id]="hlId" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" [attr.y2]="size()">
            <stop offset="0" class="ru-story-hl-a" />
            <stop offset="0.5" class="ru-story-hl-b" />
          </linearGradient>
        </defs>
        <g class="ru-story-fresh" [attr.stroke]="'url(#' + gradId + ')'">
          @for (d of arcs(); track $index) {
            <path [attr.d]="d" [attr.data-off]="marks()[$index] ? '' : null" [style.--i]="$index" />
          }
        </g>
        <g class="ru-story-gloss" [attr.stroke]="'url(#' + hlId + ')'">
          @for (d of arcs(); track $index) {
            <path [attr.d]="d" [attr.data-off]="marks()[$index] ? '' : null" [style.--i]="$index" />
          }
        </g>
        <g class="ru-story-seen">
          @for (d of arcs(); track $index) {
            <path [attr.d]="d" [attr.data-on]="marks()[$index] ? '' : null" [style.--i]="$index" />
          }
        </g>
      </svg>
      <ru-avatar class="ru-story-face" [name]="name()" [src]="src()" [size]="faceSize()" />
      @if (add()) {
        <span #addBadge class="ru-story-add"><ru-icon [icon]="plus" /></span>
      }
    </span>
    @if (named()) {
      <span class="ru-story-name">{{ name() }}</span>
    }
  `,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }],
  host: {
    class: 'ru-story ru-interactive',
    type: 'button',
    '[style.--story-size.px]': 'size()',
    '[style.--story-stroke.px]': 'stroke()',
    '[style.--story-gap.px]': 'gap()',
    '[attr.data-tone]': 'close() ? "close" : null',
    '[attr.data-seen]': 'allSeen() ? "" : null',
    '[attr.data-loading]': 'loading() ? "" : null',
    '[attr.data-none]': 'total() < 1 ? "" : null',
    '[attr.aria-label]': 'label()',
    '[attr.aria-busy]': 'loading() || null',
  },
  styleUrl: './story.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuStory {
  readonly name = input('');
  readonly src = input<string>();
  /** Outer size of the ring in px; the picture sits inside it. */
  readonly size = input(64, { transform: numberAttribute });
  /** How many stories the person has: one arc each. 0 draws no ring. */
  readonly total = input(1, { transform: numberAttribute });
  /** How many of them are seen. */
  readonly seen = input(0, { transform: numberAttribute });
  /** Close friends: a green ring. */
  readonly close = input(false, { transform: booleanAttribute });
  /** Your own story: a plus badge on the picture. */
  readonly add = input(false, { transform: booleanAttribute });
  /** Shows the name under the ring. */
  readonly named = input(false, { transform: booleanAttribute });
  /** The stories are loading: the ring turns. */
  readonly loading = input(false, { transform: booleanAttribute });

  readonly el: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly plus = ruPlus;
  protected readonly gradId = `ru-story-g${++nextId}`;
  protected readonly hlId = `ru-story-h${nextId}`;

  protected readonly stroke = computed(() => Math.max(2, Math.round(this.size() * 0.04 * 2) / 2));
  protected readonly gap = computed(() => Math.max(2, Math.round(this.size() * 0.045)));
  protected readonly faceSize = computed(() => this.size() - 2 * (this.stroke() + this.gap()));
  protected readonly seenCount = computed(() => Math.min(this.total(), Math.max(0, this.seen())));
  protected readonly allSeen = computed(() => this.total() > 0 && this.seenCount() >= this.total());
  protected readonly arcs = computed(() => {
    const s = this.size();
    const w = this.stroke();
    // Past a few dozen stories the gaps would eat the ring: draw one closed ring instead.
    const n = this.total() > 40 ? 1 : this.total();
    return n < 1 ? [] : ringArcs(n, s / 2, s / 2 - w / 2, w, Math.max(2.5, w * 1.1));
  });
  /** Which arcs are seen; a ring drawn whole turns gray only when everything is seen. */
  protected readonly marks = computed(() =>
    this.arcs().length === 1 ? [this.allSeen()] : this.arcs().map((_, i) => i < this.seenCount()),
  );
  protected readonly label = computed(() => {
    if (this.add()) return `${this.name() || 'Your'} story, add`;
    if (this.total() < 1) return this.name();
    const left = this.total() - this.seenCount();
    return `${this.name()}'s story, ${left ? (this.total() > 1 ? `${left} new` : 'new') : 'seen'}`;
  });

  private readonly avatar = viewChild.required(RuAvatar);
  private readonly addBadge = viewChild<ElementRef<HTMLElement>>('addBadge');

  constructor() {
    // The plus badge sits in a ring cut out of the picture, drawn by the shape engine.
    effect(() => this.avatar().bite.set(this.addBadge()?.nativeElement ?? null));
  }

  /** The picture, where the viewer grows out of and lands back. */
  face(): HTMLElement | null {
    return this.el.querySelector<HTMLElement>('.ru-story-face');
  }
}
