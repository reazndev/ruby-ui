import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  model,
  signal,
  TemplateRef,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgpOverlayRegistry } from 'ng-primitives/portal';

import { injectMorphLayer, type RubyBox } from './morph';
import { RubyButton, RubyIconButton } from '../../actions/button';
import { nonZeroOr } from '../../foundations/numeric';
import { notchShape, rectShape, type ShapeKind } from '../../foundations/shape/kinds';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { relatedNode } from '../../foundations/targets';
import { type RubyIconData } from '../../icons/format';
import { RubyIcon } from '../../icons/icon';
import { rubyX } from '../../icons/icons';
import { injectRubyLabels } from '../../services/labels';

/**
 * - `pill`: a labelled pill grows into a card; its face stays on as the card's heading.
 * - `corner`: a round button grows a card out of its corner and stays docked in a notch cut
 *   around it, turning into the close button.
 */
export type RubyMorphPopoverVariant = 'pill' | 'corner';

const EDGE = 12;
/** Share of the way open at which the content shows. */
const CONTENT_AT = 0.55;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

/** The card notched around its corner button, plain while it is still about the button's size. */
const cornerKind: ShapeKind = (ctx) => {
  const t = ctx.target;
  return !t || ctx.width < t.width * 1.6 || ctx.height < t.height * 1.6
    ? rectShape(ctx)
    : notchShape(ctx);
};

/**
 * A trigger that grows into its popover: the shell springs from the trigger's box to the card's
 * (corner radius from pill to `--r-card`, G2 all the way), then the content fades in. Escape, an
 * outside click or the close button fold it back along the same path, content first.
 * Focus moves into the card and is trapped (CDK); it returns to the trigger on close.
 *
 *   <ruby-morph-popover label="Share" [icon]="rubyShare">…card content…</ruby-morph-popover>
 *   <ruby-morph-popover variant="corner" label="New" [icon]="rubyPlus" [(open)]="open">…</ruby-morph-popover>
 *
 * The card grows toward the roomier side of the viewport. `--mp-width` sets its width (300px).
 */
@Component({
  selector: 'ruby-morph-popover',
  imports: [RubyShape, RubyLayer, RubyButton, RubyIconButton, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-morph-popover', '[attr.data-variant]': 'variant()' },
  template: `
    @if (variant() === 'pill') {
      <button
        #trigger
        rubyButton
        class="ruby-mp-trigger"
        [icon]="icon()"
        aria-haspopup="dialog"
        [attr.aria-expanded]="open()"
        [class.ruby-mp-away]="layer.shown()"
        (click)="open.set(true)"
      >
        {{ label() }}
      </button>
    } @else {
      <button
        #trigger
        rubyIconButton
        round
        variant="primary"
        class="ruby-mp-trigger"
        [icon]="icon()"
        [aria-label]="label()"
        aria-haspopup="dialog"
        [attr.aria-expanded]="open()"
        [class.ruby-mp-away]="layer.shown()"
        (click)="open.set(true)"
      ></button>
    }

    <ng-template #card>
      <div
        #shell="rubyShape"
        class="ruby-mp-shell"
        [attr.data-variant]="variant()"
        [rubyShape]="variant() === 'corner' ? cornerKind : ''"
        [rubyShapeTarget]="closeButton()"
        rubyLayer="1"
        role="dialog"
        tabindex="-1"
        [attr.aria-label]="label()"
        (keydown.escape)="open.set(false)"
      >
        <div class="ruby-mp-clip">
          <div class="ruby-mp-inner">
            <div class="ruby-mp-head">
              @if (variant() === 'pill') {
                <ruby-icon [icon]="icon()" />
              }
              <span>{{ label() }}</span>
            </div>
            <div class="ruby-mp-body"><ng-content /></div>
          </div>
        </div>
        @if (variant() === 'corner') {
          <button
            rubyIconButton
            round
            variant="primary"
            class="ruby-mp-close"
            [icon]="closeIcon()"
            [aria-label]="labels.close"
            (click)="open.set(false)"
          ></button>
        }
      </div>
    </ng-template>
  `,
  styleUrl: './morph-popover.scss',
})
export class RubyMorphPopover {
  protected readonly labels = injectRubyLabels();
  readonly variant = input<RubyMorphPopoverVariant>('pill');
  /** The trigger's text (pill) or accessible name (corner), and the card's heading. */
  readonly label = input.required<string>();
  readonly icon = input.required<RubyIconData>();
  readonly open = model(false);

  protected readonly cornerKind = cornerKind;
  protected readonly closeButton = signal<HTMLElement | null>(null);
  /** The corner button keeps the trigger's icon until the card's content shows, then a close mark. */
  private readonly contentOn = signal(false);
  protected readonly closeIcon = computed(() => (this.contentOn() ? rubyX : this.icon()));

  private readonly trigger = viewChild.required<string, ElementRef<HTMLElement>>('trigger', {
    read: ElementRef,
  });
  private readonly card = viewChild.required('card', { read: TemplateRef });
  private readonly shape = viewChild('shell', { read: RubyShape });
  private readonly doc = inject(DOCUMENT);
  private shell: HTMLElement | null = null;

  protected readonly layer = injectMorphLayer({
    layer: () => this.card(),
    trigger: () => this.trigger().nativeElement,
    open: this.open,
    measure: (shell, from) => this.target(shell, from),
    shapes: () => this.shapes(),
    // The corner button stays on top of the shell, so the shell never stands in for it.
    paintFrom: () => (this.variant() === 'corner' ? null : this.trigger().nativeElement),
    contentAt: CONTENT_AT,
    frame: (p) => {
      if (this.variant() !== 'corner') {
        return;
      }
      this.contentOn.set(this.open() && p > CONTENT_AT);
      // The notch opens with the card, so the cut never shows while the card is button-sized.
      const k = clamp((p - 0.35) / 0.45, 0, 1);
      this.shape()?.setVars({ '--notch-gap': 6 * k, '--notch-shoulder': 10 * k });
    },
    attached: (shell) => (this.shell = shell),
    opening: (shell) => {
      this.closeButton.set(shell.querySelector<HTMLElement>('.ruby-mp-close'));
      this.doc.addEventListener('pointerdown', this.outside, true);
    },
    closing: () => {
      this.contentOn.set(false);
      this.doc.removeEventListener('pointerdown', this.outside, true);
    },
    detached: () => {
      this.doc.removeEventListener('pointerdown', this.outside, true);
      this.shell = null;
      this.closeButton.set(null);
    },
  });

  private readonly overlays = inject(NgpOverlayRegistry);

  constructor() {
    inject(DestroyRef).onDestroy(() =>
      this.doc.removeEventListener('pointerdown', this.outside, true),
    );
  }

  /** The card's box: the trigger's corner stays put and the card grows toward the roomier side. */
  private target(shell: HTMLElement, from: RubyBox): RubyBox {
    const inner = shell.querySelector<HTMLElement>('.ruby-mp-inner')!;
    const vw = this.doc.documentElement.clientWidth;
    const vh = this.doc.documentElement.clientHeight;
    const width = inner.offsetWidth;
    const height = inner.offsetHeight;
    // The corner button docks in the top-right notch, so that card always hangs down and left.
    const corner = this.variant() === 'corner';
    const right = corner || from.x + from.width / 2 > vw / 2;
    const down = corner || from.y + height <= vh - EDGE || from.y + from.height / 2 < vh / 2;
    shell.setAttribute('data-x', right ? 'right' : 'left');
    shell.setAttribute('data-y', down ? 'down' : 'up');
    const x = clamp(right ? from.x + from.width - width : from.x, EDGE, vw - EDGE - width);
    const y = clamp(down ? from.y : from.y + from.height - height, EDGE, vh - EDGE - height);
    const r = nonZeroOr(parseFloat(getComputedStyle(shell).getPropertyValue('--r-card')), 20);
    return { x, y, width, height, radii: [r, r, r, r] };
  }

  private shapes(): RubyShape[] {
    const shape = this.shape();
    return shape ? [shape] : [];
  }

  private readonly outside = (e: PointerEvent) => {
    if (!this.shell || this.shell.contains(relatedNode(e.target))) {
      return;
    }
    const entries = this.overlays.getEntries();
    const owner = entries.find((entry) =>
      entry.getElements().some((el) => e.composedPath().includes(el)),
    );
    if (
      owner &&
      entries.some(
        (entry) =>
          this.shell?.contains(entry.triggerElement) === true &&
          (entry === owner || this.overlays.isAncestorOf(entry.id, owner.id)),
      )
    ) {
      return;
    }
    this.open.set(false);
  };
}
