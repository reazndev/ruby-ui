import { ViewportRuler } from '@angular/cdk/scrolling';
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import { BlockScrollStrategy } from 'ng-primitives/portal';
import { RUBY_BOUNCE } from '../../foundations/motion/motion';
import { RubyInteractive } from '../../foundations/interactions/interactive';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { RubyIconButton } from '../../actions/button';
import { rubyX } from '../../icons/icons';
import { RubyBox, injectMorphLayer, mixBox, placeBox } from './morph';

/**
 * - `stack`: a tall card (cover on top, title below) opens into a dialog with the same stack.
 * - `split`: a compact row (thumbnail beside the title) opens into a wide dialog with the cover
 *   filling its left half.
 * Below 640px wide both open into a full-height sheet.
 */
export type RubyMorphDialogVariant = 'stack' | 'split';

const CONTENT_AT = 0.6;
const SHEET_BELOW = 640;
const SHEET_TOP = 12;
const MARGIN = 24;
let uid = 0;

/** A shared part (cover, title, meta): where it sits on the card and where it lands in the dialog. */
interface Flight {
  el: HTMLElement;
  /** Its box on the card, relative to the card's top-left corner. */
  from: RubyBox;
  /** Its box in the dialog, relative to the dialog's top-left corner. */
  to: RubyBox;
  /** Text is moved and scaled; the cover is resized so it never stretches. */
  scale: boolean;
}

/**
 * A card that expands into a dialog. The card's surface, cover, title and meta each travel to
 * their place in the dialog (a shared-element morph) while the page blurs behind it; the body and
 * close button fade in once there is room. Escape, the backdrop or the close button send every
 * part back along the same path. Focus is trapped (CDK) and returns to the card; page scroll is
 * locked while it is open. Below 640px it opens into a full-height sheet.
 *
 *   <ruby-morph-dialog src="/cover.jpg" title="Dunes" meta="Pixel study · 2026">…body…</ruby-morph-dialog>
 */
@Component({
  selector: 'ruby-morph-dialog',
  imports: [RubyShape, RubyLayer, RubyInteractive, RubyIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-morph-dialog', '[attr.data-variant]': 'variant()' },
  template: `
    <button
      #card
      type="button"
      class="ruby-md-card"
      rubyShape
      rubyLayer="-1"
      rubyInteractive
      aria-haspopup="dialog"
      [attr.aria-expanded]="open()"
      [class.ruby-md-away]="layer.shown()"
      (click)="open.set(true)"
    >
      <img class="ruby-md-cover" [src]="src()" alt="" />
      <span class="ruby-md-text">
        <span class="ruby-md-title">{{ title() }}</span>
        @if (meta()) {
          <span class="ruby-md-meta">{{ meta() }}</span>
        }
      </span>
    </button>

    <ng-template #overlay>
      <div class="ruby-md-layer" [attr.data-variant]="variant()">
        <div class="ruby-md-scrim" aria-hidden="true" (click)="open.set(false)"></div>
        <div
          #shell="rubyShape"
          class="ruby-md-shell"
          rubyShape
          rubyLayer="1"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          [attr.aria-labelledby]="titleId"
          (keydown.escape)="open.set(false)"
        >
          <div class="ruby-md-clip">
            <div class="ruby-md-inner">
              <div class="ruby-md-cover-slot"></div>
              <img class="ruby-md-cover ruby-md-fly" [src]="src()" alt="" />
              <div class="ruby-md-text">
                <h2 class="ruby-md-title ruby-md-fly" [id]="titleId">{{ title() }}</h2>
                @if (meta()) {
                  <p class="ruby-md-meta ruby-md-fly">{{ meta() }}</p>
                }
                <div class="ruby-md-body"><ng-content /></div>
              </div>
            </div>
          </div>
          <button rubyIconButton round variant="float" class="ruby-md-close" [icon]="rubyX" aria-label="Close" (click)="open.set(false)"></button>
        </div>
      </div>
    </ng-template>
  `,
  styleUrl: './morph-dialog.scss',
})
export class RubyMorphDialog {
  readonly variant = input<RubyMorphDialogVariant>('stack');
  readonly src = input.required<string>();
  readonly title = input.required<string>();
  readonly meta = input('');
  readonly open = model(false);

  protected readonly rubyX = rubyX;
  protected readonly titleId = `ruby-md-title-${++uid}`;

  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');
  private readonly overlay = viewChild.required('overlay', { read: TemplateRef });
  private readonly shape = viewChild('shell', { read: RubyShape });
  private readonly doc = inject(DOCUMENT);
  private readonly scroll = new BlockScrollStrategy(inject(ViewportRuler), this.doc);
  private root: HTMLElement | null = null;
  private flights: Flight[] = [];

  protected readonly layer = injectMorphLayer({
    layer: () => this.overlay(),
    trigger: () => this.card().nativeElement,
    open: this.open,
    surface: (root) => root.querySelector<HTMLElement>('.ruby-md-shell')!,
    measure: (root) => this.measure(root),
    shapes: () => this.shapes(),
    frame: (p, box, from, to) => this.frame(p, box, from, to),
    contentAt: CONTENT_AT,
    bounce: RUBY_BOUNCE.calm,
    attached: (root) => {
      this.root = root;
      this.scroll.enable();
    },
    opened: () => this.root?.setAttribute('data-settled', ''),
    closing: (root) => {
      root.removeAttribute('data-settled');
      root.querySelector('.ruby-md-inner')?.scrollTo({ top: 0 });
    },
    detached: () => {
      this.scroll.disable();
      this.root = null;
      this.flights = [];
    },
  });

  /** Lays the dialog out at its final size and records where every shared part starts and lands. */
  private measure(root: HTMLElement): RubyBox {
    const vw = this.doc.documentElement.clientWidth;
    const vh = this.doc.documentElement.clientHeight;
    const sheet = vw < SHEET_BELOW;
    root.toggleAttribute('data-sheet', sheet);
    const inner = root.querySelector<HTMLElement>('.ruby-md-inner')!;
    const shell = root.querySelector<HTMLElement>('.ruby-md-shell')!;
    const flying = [...root.querySelectorAll<HTMLElement>('.ruby-md-fly')];
    // Read the resting layout, not wherever the last frame left the parts.
    inner.style.height = '';
    inner.style.width = sheet ? `${vw}px` : '';
    flying.forEach((el) => (el.style.transform = ''));
    const r = parseFloat(getComputedStyle(shell).getPropertyValue('--r-card')) || 20;
    const width = inner.offsetWidth;
    const height = sheet ? vh - SHEET_TOP : Math.min(inner.offsetHeight, vh - MARGIN * 2);
    inner.style.height = `${height}px`;

    const card = this.card().nativeElement;
    const local = (el: Element, origin: Element, radii: RubyBox['radii'] = [0, 0, 0, 0]): RubyBox => {
      const b = el.getBoundingClientRect();
      const o = origin.getBoundingClientRect();
      return { x: b.left - o.left, y: b.top - o.top, width: b.width, height: b.height, radii };
    };
    const radii = (el: Element): RubyBox['radii'] => {
      const cs = getComputedStyle(el);
      return [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map(
        (v) => parseFloat(v) || 0,
      ) as unknown as RubyBox['radii'];
    };
    const cover = card.querySelector('.ruby-md-cover')!;
    this.flights = [
      {
        el: root.querySelector<HTMLElement>('.ruby-md-cover.ruby-md-fly')!,
        from: local(cover, card, radii(cover)),
        to: local(root.querySelector('.ruby-md-cover-slot')!, inner, radii(root.querySelector('.ruby-md-cover-slot')!)),
        scale: false,
      },
      ...['.ruby-md-title', '.ruby-md-meta']
        .map((cls) => [card.querySelector(cls), root.querySelector<HTMLElement>(`${cls}.ruby-md-fly`)] as const)
        .filter((pair): pair is readonly [Element, HTMLElement] => !!pair[0] && !!pair[1])
        .map(([from, el]) => ({ el, from: local(from, card), to: local(el, inner), scale: true })),
    ];
    return sheet
      ? { x: 0, y: SHEET_TOP, width, height, radii: [r, r, 0, 0] }
      : { x: (vw - width) / 2, y: (vh - height) / 2, width, height, radii: [r, r, r, r] };
  }

  private frame(p: number, box: RubyBox, from: RubyBox, to: RubyBox): void {
    this.root?.style.setProperty('--md-scrim', `${Math.min(1, Math.max(0, p))}`);
    this.flights.forEach((f) => {
      // Each part travels from its place on the card to its place in the dialog. It hangs from the
      // shell's top-left corner, so it is written relative to where the shell is this frame.
      const want = mixBox({ ...f.from, x: from.x + f.from.x, y: from.y + f.from.y }, { ...f.to, x: to.x + f.to.x, y: to.y + f.to.y }, p);
      if (f.scale) {
        const k = want.height / f.to.height;
        f.el.style.transform = `translate(${want.x - box.x - f.to.x}px, ${want.y - box.y - f.to.y}px) scale(${k})`;
        return;
      }
      placeBox(f.el, { ...want, x: want.x - box.x, y: want.y - box.y });
    });
  }

  private shapes(): RubyShape[] {
    const shape = this.shape();
    return shape ? [shape] : [];
  }
}
