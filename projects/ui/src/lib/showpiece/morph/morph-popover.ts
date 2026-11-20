import { FocusTrap, FocusTrapFactory } from '@angular/cdk/a11y';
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
  computed,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgpPortal, createPortal } from 'ng-primitives/portal';
import { RU_DURATION, RuMotion } from '../../foundations/motion/motion';
import { RuShape } from '../../foundations/shape/shape';
import { RuLayer } from '../../foundations/shape/layer';
import { ShapeKind, notchShape, rectShape } from '../../foundations/shape/kinds';
import { RuButton, RuIconButton } from '../../actions/button';
import { RuIcon } from '../../icons/icon';
import { RuIconData } from '../../icons/format';
import { ruX } from '../../icons/icons';
import { RuBox, boxOf, injectMorph, mixBox, placeBox } from './morph';

/**
 * - `pill`: a labelled pill grows into a card; its face stays on as the card's heading.
 * - `corner`: a round button grows a card out of its corner and stays docked in a notch cut
 *   around it, turning into the close button.
 */
export type RuMorphPopoverVariant = 'pill' | 'corner';

/** Content shows once the shell has this share of its room; it hides first on the way back. */
const CONTENT_AT = 0.55;
const EDGE = 12;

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
      <button #trigger ruButton class="ru-mp-trigger" [icon]="icon()" aria-haspopup="dialog" [attr.aria-expanded]="open()" [class.ru-mp-away]="shown()" (click)="open.set(true)">
        {{ label() }}
      </button>
    } @else {
      <button #trigger ruIconButton round variant="primary" class="ru-mp-trigger" [icon]="icon()" [aria-label]="label()" aria-haspopup="dialog" [attr.aria-expanded]="open()" [class.ru-mp-away]="shown()" (click)="open.set(true)"></button>
    }

    <ng-template #layer>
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
  /** The layer is in the page (opening, open or closing); the trigger hides behind it. */
  protected readonly shown = signal(false);
  protected readonly closeButton = signal<HTMLElement | null>(null);
  /** The corner button keeps the trigger's icon until the card is open, then shows a close mark. */
  private readonly settledOpen = signal(false);
  protected readonly closeIcon = computed(() => (this.settledOpen() ? ruX : this.icon()));

  private readonly trigger = viewChild.required<string, ElementRef<HTMLElement>>('trigger', { read: ElementRef });
  private readonly layer = viewChild.required('layer', { read: TemplateRef });
  private readonly shape = viewChild('shell', { read: RuShape });
  private readonly doc = inject(DOCUMENT);
  private readonly vcr = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private readonly motion = inject(RuMotion);
  private readonly traps = inject(FocusTrapFactory);
  private readonly morph = injectMorph();

  private portal: NgpPortal | null = null;
  private shell: HTMLElement | null = null;
  private trap: FocusTrap | null = null;
  private from: RuBox | null = null;
  private to: RuBox | null = null;
  private closing?: ReturnType<typeof setTimeout>;

  constructor() {
    // `open` changes from the trigger, Escape, the close button, an outside click or a binding.
    afterRenderEffect({
      write: () => {
        const open = this.open();
        untracked(() => (open ? this.show() : this.hide()));
      },
    });
    afterNextRender(() => this.doc.defaultView?.addEventListener('resize', this.resize));
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.closing);
      this.morph.cancel();
      this.doc.defaultView?.removeEventListener('resize', this.resize);
      this.teardown();
    });
  }

  private show(): void {
    clearTimeout(this.closing);
    if (this.portal) {
      this.grow();
      return;
    }
    this.portal = createPortal(this.layer(), this.vcr, this.injector).attach(this.doc.body);
    this.shell = this.portal.getElements()[0] as HTMLElement;
    // Hiding the trigger renders again; the shell is laid out by then.
    this.shown.set(true);
    afterNextRender({ write: () => this.grow() }, { injector: this.injector });
  }

  private grow(): void {
    const shell = this.shell;
    if (!shell || !this.open()) return;
    const trigger = this.trigger().nativeElement;
    this.closeButton.set(shell.querySelector<HTMLElement>('.ru-mp-close'));
    // Reversing mid-close starts from wherever the shell is now.
    this.from = boxOf(trigger, trigger.offsetHeight / 2);
    this.to = this.target(shell, this.from);
    this.doc.addEventListener('pointerdown', this.outside, true);
    this.morph.to(1, (p) => this.frame(p, true), () => this.shapes(), () => this.settledOpen.set(true));
    this.trap ??= this.traps.create(shell);
    void this.trap.focusInitialElementWhenReady();
  }

  private hide(): void {
    if (!this.shell) return;
    // Content leaves first, then the shell folds back into the trigger.
    this.shell.removeAttribute('data-on');
    this.settledOpen.set(false);
    this.doc.removeEventListener('pointerdown', this.outside, true);
    clearTimeout(this.closing);
    this.closing = setTimeout(
      () => this.morph.to(0, (p) => this.frame(Math.max(0, p), false), () => this.shapes(), () => this.finish()),
      this.motion.ms(RU_DURATION.hover * 0.6),
    );
  }

  private finish(): void {
    if (this.open()) return;
    const hadFocus = !!this.shell?.contains(this.doc.activeElement);
    this.teardown();
    this.shown.set(false);
    // The trigger can take focus once it is visible again, after this render.
    afterNextRender(
      () => {
        if (hadFocus || this.doc.activeElement === this.doc.body) this.trigger().nativeElement.focus();
      },
      { injector: this.injector },
    );
  }

  private teardown(): void {
    this.doc.removeEventListener('pointerdown', this.outside, true);
    this.trap?.destroy();
    this.trap = null;
    void this.portal?.detach({ immediate: true });
    this.portal = null;
    this.shell = null;
    this.closeButton.set(null);
  }

  private frame(p: number, opening: boolean): void {
    const shell = this.shell;
    if (!shell || !this.from || !this.to) return;
    placeBox(shell, mixBox(this.from, this.to, p));
    if (opening) shell.toggleAttribute('data-on', p > CONTENT_AT);
    if (this.variant() === 'corner') {
      // The notch opens with the card, so the cut never shows while the card is button-sized.
      const k = clamp((p - 0.35) / 0.45, 0, 1);
      this.shape()?.setVars({ '--notch-gap': 6 * k, '--notch-shoulder': 10 * k });
    }
  }

  /** The card's box: the trigger's corner stays put and the card grows toward the roomier side. */
  private target(shell: HTMLElement, from: RuBox): RuBox {
    const inner = shell.querySelector<HTMLElement>('.ru-mp-inner')!;
    const view = this.doc.defaultView!;
    const width = inner.offsetWidth;
    const height = inner.offsetHeight;
    // The corner button docks in the top-right notch, so that card always hangs down and left.
    const corner = this.variant() === 'corner';
    const right = corner || from.x + from.width / 2 > view.innerWidth / 2;
    const down = corner || from.y + height <= view.innerHeight - EDGE || from.y + from.height / 2 < view.innerHeight / 2;
    shell.dataset['x'] = right ? 'right' : 'left';
    shell.dataset['y'] = down ? 'down' : 'up';
    const x = clamp(right ? from.x + from.width - width : from.x, EDGE, view.innerWidth - EDGE - width);
    const y = clamp(down ? from.y : from.y + from.height - height, EDGE, view.innerHeight - EDGE - height);
    const r = parseFloat(getComputedStyle(shell).getPropertyValue('--r-card')) || 20;
    return { x, y, width, height, radii: [r, r, r, r] };
  }

  private shapes(): RuShape[] {
    const shape = this.shape();
    return shape ? [shape] : [];
  }

  private readonly outside = (e: PointerEvent) => {
    if (!this.shell?.contains(e.target as Node)) this.open.set(false);
  };

  /** The page moved under an open card: place it again without motion. */
  private readonly resize = () => {
    if (!this.shell || this.morph.target !== 1 || !this.open()) return;
    const trigger = this.trigger().nativeElement;
    this.from = boxOf(trigger, trigger.offsetHeight / 2);
    this.to = this.target(this.shell, this.from);
    placeBox(this.shell, this.to);
    this.shape()?.redraw();
  };
}
