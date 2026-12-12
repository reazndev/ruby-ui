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
import { dragVelocity, rubberBand, tween } from '../../foundations/motion/drag';
import { easeOut } from '../../foundations/motion/easing';
import { RU_BOUNCE, RU_DURATION, RuMotion } from '../../foundations/motion/motion';
import { RuInteractive } from '../../foundations/interactions/interactive';
import { RuLayer } from '../../foundations/shape/layer';
import { RuShape } from '../../foundations/shape/shape';
import { RuIconButton } from '../../actions/button';
import { ruX } from '../../icons/icons';
import { RuBox, injectMorphLayer, mixBox, placeBox } from './morph';

/**
 * - `stack`: a tall card (cover on top, title below) opens into a dialog with the same stack.
 * - `split`: a compact row (thumbnail beside the title) opens into a wide dialog with the cover
 *   filling its left half.
 * Below 640px wide both open into a full-height sheet.
 */
export type RuMorphDialogVariant = 'stack' | 'split';

const CONTENT_AT = 0.6;
const SHEET_BELOW = 640;
const SHEET_TOP = 12;
const MARGIN = 24;
/** A sheet dragged down this share of its height, or flicked faster than FLICK px/ms, closes. */
const DISMISS_AT = 0.3;
const FLICK = 0.5;
let uid = 0;

/** A shared part (cover, title, meta): where it sits on the card and where it lands in the dialog. */
interface Flight {
  el: HTMLElement;
  /** Its box on the card, relative to the card's top-left corner. */
  from: RuBox;
  /** Its box in the dialog, relative to the dialog's top-left corner. */
  to: RuBox;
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
 *   <ru-morph-dialog src="/cover.jpg" title="Dunes" meta="Pixel study · 2026">…body…</ru-morph-dialog>
 */
@Component({
  selector: 'ru-morph-dialog',
  imports: [RuShape, RuLayer, RuInteractive, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-morph-dialog', '[attr.data-variant]': 'variant()' },
  template: `
    <button
      #card
      type="button"
      class="ru-md-card"
      ruShape
      ruLayer="-1"
      ruInteractive
      aria-haspopup="dialog"
      [attr.aria-expanded]="open()"
      [class.ru-md-away]="layer.shown()"
      (click)="open.set(true)"
    >
      <img class="ru-md-cover" [src]="src()" alt="" />
      <span class="ru-md-text">
        <span class="ru-md-title">{{ title() }}</span>
        @if (meta()) {
          <span class="ru-md-meta">{{ meta() }}</span>
        }
      </span>
    </button>

    <ng-template #overlay>
      <div class="ru-md-layer" [attr.data-variant]="variant()">
        <div class="ru-md-scrim" aria-hidden="true" (click)="open.set(false)"></div>
        <div
          #shell="ruShape"
          class="ru-md-shell"
          ruShape
          ruLayer="1"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          [attr.aria-labelledby]="titleId"
          (keydown.escape)="open.set(false)"
          (pointerdown)="drag($event)"
        >
          <div class="ru-md-clip">
            <div class="ru-md-inner">
              <div class="ru-md-cover-slot"></div>
              <img class="ru-md-cover ru-md-fly" [src]="src()" alt="" />
              <div class="ru-md-text">
                <h2 class="ru-md-title ru-md-fly" [id]="titleId">{{ title() }}</h2>
                @if (meta()) {
                  <p class="ru-md-meta ru-md-fly">{{ meta() }}</p>
                }
                <div class="ru-md-body"><ng-content /></div>
              </div>
            </div>
          </div>
          <button ruIconButton round variant="float" class="ru-md-close" [icon]="ruX" aria-label="Close" (click)="open.set(false)"></button>
        </div>
      </div>
    </ng-template>
  `,
  styleUrl: './morph-dialog.scss',
})
export class RuMorphDialog {
  readonly variant = input<RuMorphDialogVariant>('stack');
  readonly src = input.required<string>();
  readonly title = input.required<string>();
  readonly meta = input('');
  readonly open = model(false);

  protected readonly ruX = ruX;
  protected readonly titleId = `ru-md-title-${++uid}`;

  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');
  private readonly overlay = viewChild.required('overlay', { read: TemplateRef });
  private readonly shape = viewChild('shell', { read: RuShape });
  private readonly doc = inject(DOCUMENT);
  private readonly scroll = new BlockScrollStrategy(inject(ViewportRuler), this.doc);
  private readonly motion = inject(RuMotion);
  private root: HTMLElement | null = null;
  private flights: Flight[] = [];
  /** How far (px) the sheet is dragged down from its place; negative is a stretch upwards. */
  private drop = 0;
  /** The scrim's share left by the drag, held while a dismissed sheet folds back. */
  private dropFade = 1;
  /** Ends a drag in progress; null when nothing is dragging. */
  private stopDrag: (() => void) | null = null;
  private stopDrop: (() => void) | null = null;

  protected readonly layer = injectMorphLayer({
    layer: () => this.overlay(),
    trigger: () => this.card().nativeElement,
    open: this.open,
    surface: (root) => root.querySelector<HTMLElement>('.ru-md-shell')!,
    measure: (root) => this.measure(root),
    shapes: () => this.shapes(),
    frame: (p, box, from, to) => this.frame(p, box, from, to),
    contentAt: CONTENT_AT,
    bounce: RU_BOUNCE.calm,
    attached: (root) => {
      this.root = root;
      this.scroll.enable();
    },
    // A sheet reopened while it was folding back starts from its place, not from the drag.
    opening: () => {
      this.stopDrop?.();
      this.dropFade = 1;
      this.drop = 0;
      this.shell()?.style.removeProperty('translate');
    },
    opened: () => this.root?.setAttribute('data-settled', ''),
    // Closed mid-drag or mid-rebound: the fold-back takes over from where the sheet is.
    closing: (root) => {
      this.stopDrag?.();
      this.stopDrop?.();
      this.stopDrop = null;
      if (this.drop) this.dropFade = this.scrimLeft(this.drop, this.shell()?.offsetHeight || 1);
      root.removeAttribute('data-settled');
      root.querySelector('.ru-md-inner')?.scrollTo({ top: 0 });
    },
    detached: () => {
      this.scroll.disable();
      this.stopDrag?.();
      this.stopDrop?.();
      this.stopDrop = null;
      this.root = null;
      this.flights = [];
      this.drop = 0;
      this.dropFade = 1;
    },
  });

  /** Lays the dialog out at its final size and records where every shared part starts and lands. */
  private measure(root: HTMLElement): RuBox {
    const vw = this.doc.documentElement.clientWidth;
    const vh = this.doc.documentElement.clientHeight;
    const sheet = vw < SHEET_BELOW;
    root.toggleAttribute('data-sheet', sheet);
    const inner = root.querySelector<HTMLElement>('.ru-md-inner')!;
    const shell = root.querySelector<HTMLElement>('.ru-md-shell')!;
    const flying = [...root.querySelectorAll<HTMLElement>('.ru-md-fly')];
    // Read the resting layout, not wherever the last frame left the parts.
    inner.style.height = '';
    inner.style.width = sheet ? `${vw}px` : '';
    flying.forEach((el) => (el.style.transform = ''));
    const r = parseFloat(getComputedStyle(shell).getPropertyValue('--r-card')) || 20;
    const width = inner.offsetWidth;
    const height = sheet ? vh - SHEET_TOP : Math.min(inner.offsetHeight, vh - MARGIN * 2);
    inner.style.height = `${height}px`;

    const card = this.card().nativeElement;
    const local = (el: Element, origin: Element, radii: RuBox['radii'] = [0, 0, 0, 0]): RuBox => {
      const b = el.getBoundingClientRect();
      const o = origin.getBoundingClientRect();
      return { x: b.left - o.left, y: b.top - o.top, width: b.width, height: b.height, radii };
    };
    const radii = (el: Element): RuBox['radii'] => {
      const cs = getComputedStyle(el);
      return [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map(
        (v) => parseFloat(v) || 0,
      ) as unknown as RuBox['radii'];
    };
    const cover = card.querySelector('.ru-md-cover')!;
    this.flights = [
      {
        el: root.querySelector<HTMLElement>('.ru-md-cover.ru-md-fly')!,
        from: local(cover, card, radii(cover)),
        to: local(root.querySelector('.ru-md-cover-slot')!, inner, radii(root.querySelector('.ru-md-cover-slot')!)),
        scale: false,
      },
      ...['.ru-md-title', '.ru-md-meta']
        .map((cls) => [card.querySelector(cls), root.querySelector<HTMLElement>(`${cls}.ru-md-fly`)] as const)
        .filter((pair): pair is readonly [Element, HTMLElement] => !!pair[0] && !!pair[1])
        .map(([from, el]) => ({ el, from: local(from, card), to: local(el, inner), scale: true })),
    ];
    return sheet
      ? { x: 0, y: SHEET_TOP, width, height, radii: [r, r, 0, 0] }
      : { x: (vw - width) / 2, y: (vh - height) / 2, width, height, radii: [r, r, r, r] };
  }

  /**
   * Below 640px the open sheet follows a drag down from its cover (one pointer). Past 30% of its
   * height, or on a downward flick, it closes from where it was let go; otherwise it eases back.
   * Upwards it only stretches a little.
   */
  protected drag(event: PointerEvent): void {
    const root = this.root;
    const shell = event.currentTarget as HTMLElement;
    const onCover = (event.target as Element).closest('.ru-md-cover');
    if (event.button !== 0 || !event.isPrimary || this.stopDrag || !onCover || !root?.matches('[data-sheet][data-settled]')) return;
    const id = event.pointerId;
    const y0 = event.clientY;
    const height = shell.offsetHeight;
    let samples: [number, number][] = [[event.timeStamp, y0]];
    this.stopDrop?.();
    this.stopDrop = null;
    shell.setPointerCapture(id);
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dy = e.clientY - y0;
      this.setDrop(dy > 0 ? dy : rubberBand(dy, SHEET_TOP));
      samples = [...samples, [e.timeStamp, e.clientY] as [number, number]].filter(([t]) => e.timeStamp - t < 90);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      end();
      if (e.type === 'pointerup' && this.drop > 0 && (this.drop > height * DISMISS_AT || dragVelocity(samples) > FLICK)) {
        this.dropFade = this.scrimLeft(this.drop, height);
        this.open.set(false);
        return;
      }
      const from = this.drop;
      if (!from) return;
      this.stopDrop = tween(this.motion.ms(RU_DURATION.enter), easeOut, (p) => this.setDrop(from * (1 - p)), () => (this.stopDrop = null));
    };
    const end = () => {
      shell.removeEventListener('pointermove', move);
      shell.removeEventListener('pointerup', up);
      shell.removeEventListener('pointercancel', up);
      shell.removeEventListener('lostpointercapture', end);
      this.stopDrag = null;
    };
    shell.addEventListener('pointermove', move);
    shell.addEventListener('pointerup', up);
    shell.addEventListener('pointercancel', up);
    shell.addEventListener('lostpointercapture', end);
    this.stopDrag = end;
  }

  /** The scrim fades as the sheet goes down, reaching 0 a sheet's height away. */
  private scrimLeft(drop: number, height: number): number {
    return 1 - Math.min(1, Math.max(0, drop) / (height || 1));
  }

  private setDrop(px: number): void {
    this.drop = px;
    const shell = this.shell();
    if (!shell) return;
    shell.style.translate = px ? `0 ${px}px` : '';
    this.root!.style.setProperty('--md-scrim', `${this.scrimLeft(px, shell.offsetHeight)}`);
  }

  private shell(): HTMLElement | null {
    return this.root?.querySelector<HTMLElement>('.ru-md-shell') ?? null;
  }

  private frame(p: number, box: RuBox, from: RuBox, to: RuBox): void {
    const shown = Math.min(1, Math.max(0, p));
    this.root?.style.setProperty('--md-scrim', `${shown * this.dropFade}`);
    // A sheet let go mid-drag folds back from where it was: the drag shrinks to nothing on the way.
    if (this.drop) this.shell()!.style.translate = `0 ${this.drop * shown}px`;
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

  private shapes(): RuShape[] {
    const shape = this.shape();
    return shape ? [shape] : [];
  }
}
