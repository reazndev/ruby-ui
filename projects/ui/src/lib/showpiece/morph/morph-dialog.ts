import { FocusTrap, FocusTrapFactory } from '@angular/cdk/a11y';
import { ViewportRuler } from '@angular/cdk/scrolling';
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { BlockScrollStrategy, NgpPortal, createPortal } from 'ng-primitives/portal';
import { RU_BOUNCE, RU_DURATION, RuMotion } from '../../foundations/motion/motion';
import { RuInteractive } from '../../foundations/interactions/interactive';
import { RuLayer } from '../../foundations/shape/layer';
import { RuShape } from '../../foundations/shape/shape';
import { RuIconButton } from '../../actions/button';
import { ruX } from '../../icons/icons';
import { RuBox, boxOf, injectMorph, mixBox, placeBox } from './morph';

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
let uid = 0;

/** A shared part (cover, title, meta): where it starts on the card and where it lands in the dialog. */
interface Flight {
  el: HTMLElement;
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
      ruLayer="1"
      ruInteractive
      aria-haspopup="dialog"
      [attr.aria-expanded]="open()"
      [class.ru-md-away]="shown()"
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

    <ng-template #layer>
      <div class="ru-md-layer" [attr.data-variant]="variant()">
        <div class="ru-md-scrim" aria-hidden="true" (click)="open.set(false)"></div>
        <div
          #shell="ruShape"
          class="ru-md-shell"
          ruShape
          ruLayer="2"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          [attr.aria-labelledby]="titleId"
          (keydown.escape)="open.set(false)"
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
          <button ruIconButton round variant="secondary" class="ru-md-close" [icon]="ruX" aria-label="Close" (click)="open.set(false)"></button>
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
  protected readonly shown = signal(false);

  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');
  private readonly layer = viewChild.required('layer', { read: TemplateRef });
  private readonly shape = viewChild('shell', { read: RuShape });
  private readonly doc = inject(DOCUMENT);
  private readonly vcr = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private readonly motion = inject(RuMotion);
  private readonly traps = inject(FocusTrapFactory);
  private readonly scroll = new BlockScrollStrategy(inject(ViewportRuler), this.doc);
  // A large surface: the calm spring, so it lands without wobbling the page.
  private readonly morph = injectMorph(RU_BOUNCE.calm);

  private portal: NgpPortal | null = null;
  private root: HTMLElement | null = null;
  private trap: FocusTrap | null = null;
  private from: RuBox | null = null;
  private to: RuBox | null = null;
  private flights: Flight[] = [];
  private closing?: ReturnType<typeof setTimeout>;

  constructor() {
    afterRenderEffect({
      write: () => {
        const open = this.open();
        untracked(() => (open ? this.show() : this.hide()));
      },
    });
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.closing);
      this.morph.cancel();
      this.teardown();
    });
  }

  private show(): void {
    clearTimeout(this.closing);
    if (this.portal) {
      this.expand();
      return;
    }
    this.portal = createPortal(this.layer(), this.vcr, this.injector).attach(this.doc.body);
    this.root = this.portal.getElements()[0] as HTMLElement;
    this.scroll.enable();
    this.shown.set(true);
    afterNextRender({ write: () => this.expand() }, { injector: this.injector });
  }

  private expand(): void {
    const root = this.root;
    if (!root || !this.open()) return;
    // Measure the dialog's resting layout once, before any frame moves it.
    if (!this.from) this.measure(root);
    this.morph.to(1, (p) => this.frame(p, true), () => this.shapes(), () => root.setAttribute('data-settled', ''));
    this.trap ??= this.traps.create(root.querySelector<HTMLElement>('.ru-md-shell')!);
    void this.trap.focusInitialElementWhenReady();
  }

  private hide(): void {
    const root = this.root;
    if (!root) return;
    // The body and close button leave first, then every part flies home.
    root.removeAttribute('data-on');
    root.removeAttribute('data-settled');
    root.querySelector('.ru-md-inner')?.scrollTo({ top: 0 });
    clearTimeout(this.closing);
    this.closing = setTimeout(
      () => this.morph.to(0, (p) => this.frame(Math.max(0, p), false), () => this.shapes(), () => this.finish()),
      this.motion.ms(RU_DURATION.hover * 0.6),
    );
  }

  private finish(): void {
    if (this.open()) return;
    this.teardown();
    this.shown.set(false);
    // The card can take focus once it is visible again, after this render.
    afterNextRender(() => this.card().nativeElement.focus(), { injector: this.injector });
  }

  private teardown(): void {
    this.trap?.destroy();
    this.trap = null;
    if (this.portal) this.scroll.disable();
    void this.portal?.detach({ immediate: true });
    this.portal = null;
    this.root = null;
    this.from = this.to = null;
    this.flights = [];
  }

  /** Lays the dialog out at its final size and records where every shared part starts and lands. */
  private measure(root: HTMLElement): void {
    const view = this.doc.defaultView!;
    const sheet = view.innerWidth < SHEET_BELOW;
    root.toggleAttribute('data-sheet', sheet);
    const inner = root.querySelector<HTMLElement>('.ru-md-inner')!;
    const shell = root.querySelector<HTMLElement>('.ru-md-shell')!;
    const r = parseFloat(getComputedStyle(shell).getPropertyValue('--r-card')) || 20;

    const width = inner.offsetWidth;
    const natural = inner.offsetHeight;
    const height = sheet ? view.innerHeight - SHEET_TOP : Math.min(natural, view.innerHeight - MARGIN * 2);
    inner.style.height = `${height}px`;
    this.to = sheet
      ? { x: 0, y: SHEET_TOP, width, height, radii: [r, r, 0, 0] }
      : { x: (view.innerWidth - width) / 2, y: (view.innerHeight - height) / 2, width, height, radii: [r, r, r, r] };
    this.from = boxOf(this.card().nativeElement);

    const at = inner.getBoundingClientRect();
    const local = (el: Element, radius = 0): RuBox => {
      const b = el.getBoundingClientRect();
      return { x: b.left - at.left, y: b.top - at.top, width: b.width, height: b.height, radii: [radius, radius, radius, radius] };
    };
    const card = this.card().nativeElement;
    const part = (cls: string) => card.querySelector<HTMLElement>(cls);
    const slot = root.querySelector('.ru-md-cover-slot')!;
    const slotRadii = getComputedStyle(slot);
    const coverTo = local(slot);
    this.flights = [
      {
        el: root.querySelector<HTMLElement>('.ru-md-cover.ru-md-fly')!,
        from: boxOf(part('.ru-md-cover')!),
        to: { ...coverTo, radii: (['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'] as const).map((k) => parseFloat(slotRadii[k]) || 0) as unknown as RuBox['radii'] },
        scale: false,
      },
      ...['.ru-md-title', '.ru-md-meta']
        .map((cls) => [part(cls), root.querySelector<HTMLElement>(`${cls}.ru-md-fly`)] as const)
        .filter((pair): pair is readonly [HTMLElement, HTMLElement] => !!pair[0] && !!pair[1])
        .map(([from, el]) => ({ el, from: boxOf(from, 0), to: local(el), scale: true })),
    ];
  }

  private frame(p: number, opening: boolean): void {
    const root = this.root;
    if (!root || !this.from || !this.to) return;
    const box = mixBox(this.from, this.to, p);
    placeBox(root.querySelector<HTMLElement>('.ru-md-shell')!, box);
    root.style.setProperty('--md-scrim', `${Math.min(1, Math.max(0, p))}`);
    if (opening) root.toggleAttribute('data-on', p > CONTENT_AT);
    this.flights.forEach((f) => {
      // Where the part sits at rest at this frame (it hangs from the shell's top-left corner),
      // and where it should be drawn: p of the way from the card to its place in the dialog.
      const want = mixBox(f.from, { ...f.to, x: this.to!.x + f.to.x, y: this.to!.y + f.to.y }, p);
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
