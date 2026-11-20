import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { RuShape } from '../../foundations/shape/shape';
import { RuLayer } from '../../foundations/shape/layer';
import { ShapeKind, notchShape, rectShape } from '../../foundations/shape/kinds';
import { RuButton, RuIconButton } from '../../actions/button';
import { RuIcon } from '../../icons/icon';
import { RuIconData } from '../../icons/format';
import { ruX } from '../../icons/icons';
import { RuBox, injectMorphLayer } from './morph';

/**
 * - `pill`: a labelled pill grows into a card; its face stays on as the card's heading.
 * - `corner`: a round button grows a card out of its corner and stays docked in a notch cut
 *   around it, turning into the close button.
 */
export type RuMorphPopoverVariant = 'pill' | 'corner';

const EDGE = 12;
/** Share of the way open at which the content shows. */
const CONTENT_AT = 0.55;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

/** The card notched around its corner button, plain while it is still about the button's size. */
const cornerKind: ShapeKind = (ctx) => {
  const t = ctx.target;
  return !t || ctx.width < t.width * 1.6 || ctx.height < t.height * 1.6 ? rectShape(ctx) : notchShape(ctx);
};

/**
 * A trigger that grows into its popover: the shell springs from the trigger's box to the card's
 * (corner radius from pill to `--r-card`, G2 all the way), then the content fades in. Escape, an
 * outside click or the close button fold it back along the same path, content first.
 * Focus moves into the card and is trapped (CDK); it returns to the trigger on close.
 *
 *   <ru-morph-popover label="Share" [icon]="ruShare">…card content…</ru-morph-popover>
 *   <ru-morph-popover variant="corner" label="New" [icon]="ruPlus" [(open)]="open">…</ru-morph-popover>
 *
 * The card grows toward the roomier side of the viewport. `--mp-width` sets its width (300px).
 */
@Component({
  selector: 'ru-morph-popover',
  imports: [RuShape, RuLayer, RuButton, RuIconButton, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-morph-popover', '[attr.data-variant]': 'variant()' },
  template: `
    @if (variant() === 'pill') {
      <button #trigger ruButton class="ru-mp-trigger" [icon]="icon()" aria-haspopup="dialog" [attr.aria-expanded]="open()" [class.ru-mp-away]="layer.shown()" (click)="open.set(true)">
        {{ label() }}
      </button>
    } @else {
      <button #trigger ruIconButton round variant="primary" class="ru-mp-trigger" [icon]="icon()" [aria-label]="label()" aria-haspopup="dialog" [attr.aria-expanded]="open()" [class.ru-mp-away]="layer.shown()" (click)="open.set(true)"></button>
    }

    <ng-template #card>
      <div
        #shell="ruShape"
        class="ru-mp-shell"
        [attr.data-variant]="variant()"
        [ruShape]="variant() === 'corner' ? cornerKind : ''"
        [ruShapeTarget]="closeButton()"
        ruLayer="2"
        role="dialog"
        [attr.aria-label]="label()"
        (keydown.escape)="open.set(false)"
      >
        <div class="ru-mp-clip">
          <div class="ru-mp-inner">
            <div class="ru-mp-head">
              @if (variant() === 'pill') {
                <ru-icon [icon]="icon()" />
              }
              <span>{{ label() }}</span>
            </div>
            <div class="ru-mp-body"><ng-content /></div>
          </div>
        </div>
        @if (variant() === 'corner') {
          <button ruIconButton round variant="primary" class="ru-mp-close" [icon]="closeIcon()" aria-label="Close" (click)="open.set(false)"></button>
        }
      </div>
    </ng-template>
  `,
  styleUrl: './morph-popover.scss',
})
export class RuMorphPopover {
  readonly variant = input<RuMorphPopoverVariant>('pill');
  /** The trigger's text (pill) or accessible name (corner), and the card's heading. */
  readonly label = input.required<string>();
  readonly icon = input.required<RuIconData>();
  readonly open = model(false);

  protected readonly cornerKind = cornerKind;
  protected readonly closeButton = signal<HTMLElement | null>(null);
  /** The corner button keeps the trigger's icon until the card's content shows, then a close mark. */
  private readonly contentOn = signal(false);
  protected readonly closeIcon = computed(() => (this.contentOn() ? ruX : this.icon()));

  private readonly trigger = viewChild.required<string, ElementRef<HTMLElement>>('trigger', { read: ElementRef });
  private readonly card = viewChild.required('card', { read: TemplateRef });
  private readonly shape = viewChild('shell', { read: RuShape });
  private readonly doc = inject(DOCUMENT);
  private shell: HTMLElement | null = null;

  protected readonly layer = injectMorphLayer({
    layer: () => this.card(),
    trigger: () => this.trigger().nativeElement,
    open: this.open,
    measure: (shell, from) => this.target(shell, from),
    shapes: () => this.shapes(),
    contentAt: CONTENT_AT,
    frame: (p) => {
      if (this.variant() !== 'corner') return;
      this.contentOn.set(this.open() && p > CONTENT_AT);
      // The notch opens with the card, so the cut never shows while the card is button-sized.
      const k = clamp((p - 0.35) / 0.45, 0, 1);
      this.shape()?.setVars({ '--notch-gap': 6 * k, '--notch-shoulder': 10 * k });
    },
    attached: (shell) => (this.shell = shell),
    opening: (shell) => {
      this.closeButton.set(shell.querySelector<HTMLElement>('.ru-mp-close'));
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

  constructor() {
    inject(DestroyRef).onDestroy(() => this.doc.removeEventListener('pointerdown', this.outside, true));
  }

  /** The card's box: the trigger's corner stays put and the card grows toward the roomier side. */
  private target(shell: HTMLElement, from: RuBox): RuBox {
    const inner = shell.querySelector<HTMLElement>('.ru-mp-inner')!;
    const vw = this.doc.documentElement.clientWidth;
    const vh = this.doc.documentElement.clientHeight;
    const width = inner.offsetWidth;
    const height = inner.offsetHeight;
    // The corner button docks in the top-right notch, so that card always hangs down and left.
    const corner = this.variant() === 'corner';
    const right = corner || from.x + from.width / 2 > vw / 2;
    const down = corner || from.y + height <= vh - EDGE || from.y + from.height / 2 < vh / 2;
    shell.dataset['x'] = right ? 'right' : 'left';
    shell.dataset['y'] = down ? 'down' : 'up';
    const x = clamp(right ? from.x + from.width - width : from.x, EDGE, vw - EDGE - width);
    const y = clamp(down ? from.y : from.y + from.height - height, EDGE, vh - EDGE - height);
    const r = parseFloat(getComputedStyle(shell).getPropertyValue('--r-card')) || 20;
    return { x, y, width, height, radii: [r, r, r, r] };
  }

  private shapes(): RuShape[] {
    const shape = this.shape();
    return shape ? [shape] : [];
  }

  private readonly outside = (e: PointerEvent) => {
    if (this.shell && !this.shell.contains(e.target as Node)) this.open.set(false);
  };
}
