import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { loadEffectStyles } from '../effects/styles';
import { RuLayer, RuShape } from '../foundations/shape';
import { badgeNotchShape } from '../foundations/shape/kinds';
import { RuIcon } from '../icons/icon';
import { ruQuote } from '../icons/icons';

/** Text sizes: `sm` for side panels and help text, `md` for articles and docs, `lg` for landing copy. */
export type RuProseSize = 'sm' | 'md' | 'lg';

/**
 * Typography for long-form HTML you don't style by hand: rendered markdown, docs, changelogs,
 * help articles. Headings, paragraphs, lists, links, inline code, `kbd`, `mark`, blockquotes,
 * tables, figures and rules all take their size, colour and rhythm from the tokens.
 *
 *   <article ruProse [innerHTML]="html"></article>
 *   <ru-prose size="sm">…</ru-prose>
 *
 * Plain HTML gets plain CSS; for the shaped pieces use `ru-blockquote` (a quote card with a notched
 * badge) and `mark[ruMark]` (a highlight that sweeps in when it scrolls into view) inside it.
 */
@Component({
  selector: 'ru-prose, [ruProse]',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-prose', '[attr.data-size]': 'size()' },
  styleUrl: './prose.scss',
})
export class RuProse {
  readonly size = input<RuProseSize>('md');
}

/**
 * A pull quote: a raised card whose top-left corner is cut around a round ruby quote badge (the
 * `badge-notch` kind, as on toasts), with the speaker and source under the text.
 *
 *   <ru-blockquote cite="Ada Lovelace" source="Notes on the Analytical Engine, 1843">
 *     The engine weaves algebraic patterns just as the Jacquard loom weaves flowers and leaves.
 *   </ru-blockquote>
 */
@Component({
  selector: 'ru-blockquote',
  imports: [RuShape, RuLayer, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-blockquote' },
  template: `
    <figure class="ru-blockquote-card" [ruShape]="notch" [ruShapeTarget]="qb" ruLayer="1">
      <span #qb class="ru-blockquote-badge" aria-hidden="true"><ru-icon [icon]="quote" /></span>
      <blockquote class="ru-blockquote-text" [attr.cite]="href() || null"><ng-content /></blockquote>
      @if (cite() || source()) {
        <figcaption class="ru-blockquote-by">
          @if (cite()) {
            <span class="ru-blockquote-cite">{{ cite() }}</span>
          }
          @if (source()) {
            <cite class="ru-blockquote-source">{{ source() }}</cite>
          }
        </figcaption>
      }
    </figure>
  `,
  styleUrl: './blockquote.scss',
})
export class RuBlockquote {
  /** Who said it. */
  readonly cite = input<string>();
  /** Where it was said: a book, a talk, a post. */
  readonly source = input<string>();
  /** A URL for the source, kept on the `<blockquote cite>` for machines. */
  readonly href = input<string>();

  protected readonly notch = badgeNotchShape;
  protected readonly quote = ruQuote;
}

/**
 * A highlight that sweeps across its text, in reading direction, the first time it scrolls into
 * view (at Instant it is simply there). Works inside and outside `ruProse`.
 *
 *   <p>Ship the <mark ruMark>smallest change that works</mark>, then iterate.</p>
 *   <mark ruMark tone="info" [sweep]="false">static</mark>
 */
@Directive({
  selector: 'mark[ruMark]',
  host: {
    class: 'ru-mark',
    '[attr.data-tone]': 'tone()',
    '[attr.data-sweep]': 'sweep() ? "" : null',
  },
})
export class RuMark {
  readonly tone = input<'accent' | 'warning' | 'info' | 'success'>('accent');
  /** Sweep in on first view (true); false shows it at once. */
  readonly sweep = input(true, { transform: booleanAttribute });

  constructor() {
    loadEffectStyles();
    const host: HTMLElement = inject(ElementRef).nativeElement;
    let observer: IntersectionObserver | null = null;
    afterNextRender(() => {
      if (!this.sweep()) return;
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          host.setAttribute('data-in', '');
          observer?.disconnect();
        },
        { rootMargin: '0px 0px -12% 0px' },
      );
      observer.observe(host);
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }
}
