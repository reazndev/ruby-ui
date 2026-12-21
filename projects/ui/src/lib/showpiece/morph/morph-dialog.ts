import { ViewportRuler } from '@angular/cdk/scrolling';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  type ElementRef,
  inject,
  input,
  model,
  TemplateRef,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { BlockScrollStrategy } from 'ng-primitives/portal';

import { injectMorphLayer, mixBox, placeBox, type RubyBox } from './morph';
import { RubyIconButton } from '../../actions/button';
import { isRtl } from '../../foundations/dom';
import { RubyInteractive } from '../../foundations/interactions/interactive';
import { dragVelocity, rubberBand, tween, undoRubberBand } from '../../foundations/motion/drag';
import { easeOut } from '../../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { requireElement } from '../../foundations/targets';
import { rubyX } from '../../icons/icons';
import { injectRubyLabels } from '../../services/labels';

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
/** A sheet dragged down this share of its height, or flicked faster than FLICK px/ms, closes. */
const DISMISS_AT = 0.3;
const FLICK = 0.5;
let uid = 0;

/** A shared part (cover, title, meta): where it sits on the card and where it lands in the dialog. */
interface Flight {
  el: HTMLElement;
  /** Its box on the card, relative to the card's top-left corner. */
  from: RubyBox;
  /** Its box in the dialog, relative to the dialog's top-left corner. */
  to: RubyBox;
  /** Text is moved and scaled: its size on the card over its size in the dialog. The cover is resized. */
  scale?: number;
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
  imports: [NgTemplateOutlet, RubyShape, RubyLayer, RubyInteractive, RubyIconButton],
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
      @if (coverTemplate(); as cover) {
        <span
          class="ruby-md-cover"
          aria-hidden="true"
          ><ng-container
            [ngTemplateOutlet]="cover"
            [ngTemplateOutletContext]="templateContext()"
        /></span>
      } @else {
        <img
          class="ruby-md-cover"
          [src]="src()"
          alt=""
        />
      }
      <span class="ruby-md-text">
        <span class="ruby-md-title"
          ><ng-container
            [ngTemplateOutlet]="titleTemplate() ?? titleText"
            [ngTemplateOutletContext]="templateContext()"
        /></span>
        @if (hasMeta()) {
          <span class="ruby-md-meta"
            ><ng-container
              [ngTemplateOutlet]="metaTemplate() ?? metaText"
              [ngTemplateOutletContext]="templateContext()"
          /></span>
        }
      </span>
    </button>

    <ng-template #overlay>
      <div
        class="ruby-md-layer"
        [attr.data-variant]="variant()"
      >
        <div
          class="ruby-md-scrim"
          aria-hidden="true"
          (click)="open.set(false)"
        ></div>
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
          (pointerdown)="drag($event)"
        >
          <div class="ruby-md-clip">
            <div class="ruby-md-inner">
              <div class="ruby-md-cover-slot"></div>
              @if (coverTemplate(); as cover) {
                <div
                  class="ruby-md-cover ruby-md-fly"
                  aria-hidden="true"
                  ><ng-container
                    [ngTemplateOutlet]="cover"
                    [ngTemplateOutletContext]="templateContext()"
                /></div>
              } @else {
                <img
                  class="ruby-md-cover ruby-md-fly"
                  [src]="src()"
                  alt=""
                />
              }
              <div class="ruby-md-text">
                <h2
                  class="ruby-md-title ruby-md-fly"
                  [id]="titleId"
                  ><ng-container
                    [ngTemplateOutlet]="titleTemplate() ?? titleText"
                    [ngTemplateOutletContext]="templateContext()"
                /></h2>
                @if (hasMeta()) {
                  <p class="ruby-md-meta ruby-md-fly"
                    ><ng-container
                      [ngTemplateOutlet]="metaTemplate() ?? metaText"
                      [ngTemplateOutletContext]="templateContext()"
                  /></p>
                }
                <div class="ruby-md-body"><ng-content /></div>
              </div>
            </div>
          </div>
          <button
            rubyIconButton
            round
            variant="float"
            class="ruby-md-close"
            [icon]="rubyX"
            [aria-label]="labels.close"
            (click)="open.set(false)"
          ></button>
        </div>
      </div>
    </ng-template>

    <ng-template #titleText>{{ title() }}</ng-template>
    <ng-template #metaText>{{ meta() }}</ng-template>
  `,
  styleUrl: './morph-dialog.scss',
})
export class RubyMorphDialog {
  protected readonly labels = injectRubyLabels();
  readonly variant = input<RubyMorphDialogVariant>('stack');
  readonly src = input.required<string>();
  readonly title = input.required<string>();
  readonly meta = input('');
  readonly open = model(false);
  /**
   * Custom cover, title and meta. Each is stamped on the card and again in the dialog, and travels
   * between them like the default. The cover is decorative and fills the cover box; the title and
   * meta sit inside the card button and the dialog heading, so they take phrasing content only.
   */
  readonly coverTemplate = input<TemplateRef<unknown>>();
  readonly titleTemplate = input<TemplateRef<unknown>>();
  readonly metaTemplate = input<TemplateRef<unknown>>();
  /** The context the cover, title and meta templates are stamped with. */
  readonly templateContext = input<object | null>(null);
  protected readonly hasMeta = computed(
    () => this.meta() !== '' || this.metaTemplate() !== undefined,
  );

  protected readonly rubyX = rubyX;
  protected readonly titleId = `ruby-md-title-${++uid}`;

  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');
  private readonly overlay = viewChild.required('overlay', { read: TemplateRef });
  private readonly shape = viewChild('shell', { read: RubyShape });
  private readonly doc = inject(DOCUMENT);
  private readonly scroll = new BlockScrollStrategy(inject(ViewportRuler), this.doc);
  private readonly motion = inject(RubyMotion);
  private root: HTMLElement | null = null;
  private flights: Flight[] = [];
  /** How far the dialog's content is scrolled; the shared parts leave from where they are on screen. */
  private scrolled = 0;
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
    surface: (root) => root.querySelector<HTMLElement>('.ruby-md-shell')!,
    measure: (root) => this.measure(root),
    shapes: () => this.shapes(),
    frame: (p, box, from, to) => this.frame(p, box, from, to),
    contentAt: CONTENT_AT,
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
      if (this.drop !== 0) {
        this.dropFade = this.scrimLeft(this.drop, nonZeroOr(this.shell()?.offsetHeight, 1));
      }
      root.removeAttribute('data-settled');
      this.scrolled = root.querySelector('.ruby-md-inner')?.scrollTop ?? 0;
    },
    detached: () => {
      this.scroll.disable();
      this.stopDrag?.();
      this.stopDrop?.();
      this.stopDrop = null;
      this.root = null;
      this.flights = [];
      this.scrolled = 0;
      this.drop = 0;
      this.dropFade = 1;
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
    const { scrollTop } = inner;
    // Read the resting layout, not wherever the last frame left the parts.
    inner.style.height = '';
    inner.style.width = sheet ? `${vw}px` : '';
    flying.forEach((el) => el.style.setProperty('transform', ''));
    const r = nonZeroOr(parseFloat(getComputedStyle(shell).getPropertyValue('--r-card')), 20);
    const width = inner.offsetWidth;
    const height = sheet ? vh - SHEET_TOP : Math.min(inner.offsetHeight, vh - MARGIN * 2);
    inner.style.height = `${height}px`;
    // Measuring at full height dropped the scroll position.
    inner.scrollTop = scrollTop;
    this.scrolled = inner.scrollTop;

    const card = this.card().nativeElement;
    const local = (
      el: Element,
      origin: Element,
      radii: RubyBox['radii'] = [0, 0, 0, 0],
    ): RubyBox => {
      const b = el.getBoundingClientRect();
      const o = origin.getBoundingClientRect();
      return { x: b.left - o.left, y: b.top - o.top, width: b.width, height: b.height, radii };
    };
    const radii = (el: Element): RubyBox['radii'] => {
      const cs = getComputedStyle(el);
      const radius = (value: string) => nonZeroOr(parseFloat(value), 0);
      return [
        radius(cs.borderTopLeftRadius),
        radius(cs.borderTopRightRadius),
        radius(cs.borderBottomRightRadius),
        radius(cs.borderBottomLeftRadius),
      ];
    };
    /** `local`, in the dialog's scrolled content rather than in the part of it on screen. */
    const inContent = (el: Element, r?: RubyBox['radii']): RubyBox => {
      const box = local(el, inner, r);
      return { ...box, y: box.y + this.scrolled };
    };
    const cover = card.querySelector('.ruby-md-cover')!;
    this.flights = [
      {
        el: root.querySelector<HTMLElement>('.ruby-md-cover.ruby-md-fly')!,
        from: local(cover, card, radii(cover)),
        to: inContent(
          root.querySelector('.ruby-md-cover-slot')!,
          radii(root.querySelector('.ruby-md-cover-slot')!),
        ),
      },
      ...(
        [
          ['.ruby-md-title', this.titleTemplate()],
          ['.ruby-md-meta', this.metaTemplate()],
        ] as const
      ).flatMap(([cls, template]) => {
        const small = card.querySelector(cls);
        const el = root.querySelector<HTMLElement>(`${cls}.ruby-md-fly`);
        if (!small || !el) {
          return [];
        }
        const from = local(small, card);
        const to = inContent(el);
        // A template sets its own text sizes, so only its box can tell how much it shrinks.
        const { scale, inset } = template
          ? { scale: from.height / nonZeroOr(to.height, 1), inset: 0 }
          : textFit(small, el);
        // The dialog's text is as wide as its words; the card's fills its line, and right to left
        // the words sit at its far end.
        const x = isRtl(card) ? from.x + from.width - to.width * scale : from.x;
        return [{ el, from: { ...from, x, y: from.y + inset }, to, scale }];
      }),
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
    const shell = requireElement(event.currentTarget, HTMLElement);
    const onCover = requireElement(event.target, Element).closest('.ruby-md-cover');
    if (
      event.button !== 0 ||
      !event.isPrimary ||
      this.stopDrag ||
      !onCover ||
      root?.matches('[data-sheet][data-settled]') !== true
    ) {
      return;
    }
    const id = event.pointerId;
    // Caught while it eases back, the sheet goes on from where it is.
    const y0 = event.clientY - (this.drop < 0 ? undoRubberBand(this.drop, SHEET_TOP) : this.drop);
    const height = shell.offsetHeight;
    let samples: Array<[number, number]> = [[event.timeStamp, event.clientY]];
    this.stopDrop?.();
    this.stopDrop = null;
    shell.setPointerCapture(id);
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        return;
      }
      const dy = e.clientY - y0;
      this.setDrop(dy > 0 ? dy : rubberBand(dy, SHEET_TOP));
      samples.push([e.timeStamp, e.clientY]);
      samples = samples.filter(([t]) => e.timeStamp - t < 90);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        return;
      }
      end();
      if (
        e.type === 'pointerup' &&
        this.drop > 0 &&
        (this.drop > height * DISMISS_AT || dragVelocity(samples, e.timeStamp) > FLICK)
      ) {
        this.dropFade = this.scrimLeft(this.drop, height);
        this.open.set(false);
        return;
      }
      const from = this.drop;
      if (from === 0) {
        return;
      }
      this.stopDrop = tween(
        this.motion.ms(RUBY_DURATION.enter),
        easeOut,
        (p) => this.setDrop(from * (1 - p)),
        () => (this.stopDrop = null),
      );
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
    return 1 - Math.min(1, Math.max(0, drop) / nonZeroOr(height, 1));
  }

  private setDrop(px: number): void {
    this.drop = px;
    const shell = this.shell();
    if (!shell) {
      return;
    }
    shell.style.translate = px !== 0 ? `0 ${px}px` : '';
    this.root!.style.setProperty('--md-scrim', `${this.scrimLeft(px, shell.offsetHeight)}`);
  }

  private shell(): HTMLElement | null {
    return this.root?.querySelector<HTMLElement>('.ruby-md-shell') ?? null;
  }

  private frame(p: number, box: RubyBox, from: RubyBox, to: RubyBox): void {
    const shown = Math.min(1, Math.max(0, p));
    this.root?.style.setProperty('--md-scrim', `${shown * this.dropFade}`);
    // A sheet let go mid-drag folds back from where it was: the drag shrinks to nothing on the way.
    if (this.drop !== 0) {
      this.shell()!.style.translate = `0 ${this.drop * shown}px`;
    }
    this.flights.forEach((f) => {
      // Each part travels from its place on the card to its place in the dialog. It hangs from the
      // shell's top-left corner, so it is written relative to where the shell is this frame.
      const want = mixBox(
        { ...f.from, x: from.x + f.from.x, y: from.y + f.from.y },
        { ...f.to, x: to.x + f.to.x, y: to.y + f.to.y - this.scrolled },
        p,
      );
      const x = want.x - box.x;
      const y = want.y - box.y + this.scrolled;
      if (f.scale !== undefined) {
        const k = f.scale + (1 - f.scale) * p;
        f.el.style.setProperty(
          'transform',
          `translate(${x - f.to.x}px, ${y - f.to.y}px) scale(${k})`,
        );
        return;
      }
      placeBox(f.el, { ...want, x, y });
    });
  }

  private shapes(): RubyShape[] {
    const shape = this.shape();
    return shape ? [shape] : [];
  }
}

/**
 * How text in the dialog shrinks to the same text on the card, by font size: a box that wraps on the
 * card says nothing about its letters. `inset` centres the shrunk line in the card's first line.
 */
function textFit(card: Element, dialog: Element): { scale: number; inset: number } {
  const [small, large] = [card, dialog].map((el) => {
    const { fontSize, lineHeight } = getComputedStyle(el);
    return { font: parseFloat(fontSize), line: parseFloat(lineHeight) };
  });
  const scale = nonZeroOr(small.font / large.font, 1);
  return { scale, inset: nonZeroOr((small.line - large.line * scale) / 2, 0) };
}
