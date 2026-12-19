import { FocusMonitor } from '@angular/cdk/a11y';
import {
  afterNextRender,
  afterRenderEffect,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';

import { floatMotion } from './float';
import { RubyFloatGlide } from './float-glide';
import { type FusedPart, fusedPart, fusedShape } from './menu-fuse';
import { triggerElement } from './trigger-element';
import { hoverZone } from '../foundations/interactions/hover-zone';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubySpring } from '../foundations/motion/spring';
import { nonZeroOr } from '../foundations/numeric';
import { RubyShapeAnimator } from '../foundations/shape/animator';
import { type ShapeKind } from '../foundations/shape/kinds';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { RubyBreakpoints } from '../services/breakpoints';

const ITEMS = '.ruby-menu-item';

/**
 * Menus whose triggers set a cooldown (breadcrumbs listing their siblings) are one box that glides
 * between those triggers. Without a cooldown a menu never replaces another at once, so it never glides.
 */
const glide = new RubyFloatGlide();

/** A submenu opened inside its parent's surface, in the gap its row makes under itself. */
interface InlineRoom {
  readonly row: HTMLElement;
  /** The submenu's own height. */
  readonly height: number;
  /** The gaps its own open submenus add to it. */
  nested: number;
  /** 0 closed … 1 open. */
  readonly spring: RubySpring;
  stop: () => void;
}

/**
 * The panel logic shared by `ruby-menu` and `ruby-context-menu`: one highlight that follows the pointer
 * (nearest item, so gaps are never dead) and keyboard focus, and springs between items; and the
 * fused surface, where every open submenu grows out of the root menu's shape instead of floating
 * as a second card.
 */
@Directive()
export abstract class RubyMenuPanel {
  /** The highlighted item. */
  protected readonly active = signal<HTMLElement | null>(null);

  private readonly rows = viewChild.required<ElementRef<HTMLElement>>('rows');
  private readonly clip = viewChild.required<ElementRef<HTMLElement>>('clip');
  private readonly surface = viewChild.required('surface', { read: RubyShape });
  private readonly surfaceEl = viewChild.required<ElementRef<HTMLElement>>('surface');
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly overlay = injectOverlay();
  private readonly motion = inject(RubyMotion);
  private readonly animator = inject(RubyShapeAnimator);
  private readonly focusMonitor = inject(FocusMonitor);
  private readonly inline = inject(RubyBreakpoints).isMobile;
  private readonly parent = inject(RubyMenuPanel, { optional: true, skipSelf: true });
  /** Phones: the gap this submenu fills under its row in the parent (see `openInline`). */
  private room: InlineRoom | null = null;
  /** Replays the rows' arrival when a submenu grows back after a cancelled close. */
  private arrival: (() => void) | null = null;
  /** The menu whose surface draws the whole chain of open submenus. */
  private readonly root: RubyMenuPanel = this.parent?.root ?? this;
  /** Submenus fused into this (root) panel, open or folding away. */
  private readonly parts: FusedPart[] = [];
  /** The surface's outline: this panel, plus the submenus fused into it when this is the root. */
  protected readonly surfaceShape: ShapeKind = (ctx) =>
    fusedShape(ctx, this.surfaceEl().nativeElement, this.parts);

  /** Call from the subclass constructor. */
  protected setup(fromTrigger: boolean): void {
    const host = this.host;
    let part: FusedPart | null = null;
    const glideIn = glide.track({
      surface: () => this.surfaceEl().nativeElement,
      clip: () => this.clip().nativeElement,
      body: () => this.rows().nativeElement,
    });
    floatMotion({
      fromTrigger,
      enter: (h) => {
        if (this.parent && this.inline()) {
          return this.openInline();
        }
        part = this.fuse();
        return !!part || glideIn(h);
      },
    });
    afterRenderEffect(() => {
      this.overlay.position();
      if (part) {
        this.root.surface().redraw();
      }
    });
    // A submenu reopened during its exit is the same instance again, so it grows back.
    let closing = false;
    let focusWasInside = false;
    afterRenderEffect(() => {
      if (this.overlay.isClosing() === closing) {
        return;
      }
      closing = !closing;
      focusWasInside = closing && !!host.ownerDocument.activeElement?.closest('.ruby-menu');
      if (part) {
        this.root.fold(part, closing);
      }
      if (closing) {
        this.closeInline();
        return;
      }
      if (this.room) {
        this.slideRoom(1, RUBY_DURATION.enter);
      }
    });
    // The exit's fade ends the moment ng-primitives drops data-exit, so the rows arrive again as
    // the surface grows back; observed rather than an effect, which would show them for a frame.
    const exit = new MutationObserver(() => !host.hasAttribute('data-exit') && this.arrival?.());
    exit.observe(host, { attributes: true, attributeFilter: ['data-exit'] });
    // At Instant the exit takes no time, so the submenu can be gone before the effect above sees it close.
    this.destroyRef.onDestroy(() => {
      if (part) {
        this.root.fold(part, true);
      }
      this.closeInline();
      if (!this.parent && focusWasInside) {
        this.returnFocus();
      }
      exit.disconnect();
    });

    this.trackActiveRow(host);
  }

  private trackActiveRow(host: HTMLElement): void {
    // Keep the highlight on a submenu's trigger while the pointer is inside that submenu.
    const settle = () =>
      this.active.set(host.querySelector<HTMLElement>(`${ITEMS}[aria-expanded="true"]`));
    const onFocus = (e: FocusEvent) => {
      // Only keyboard focus moves the highlight; ng-primitives also focuses a submenu's first row
      // when the pointer opens it, which would light up a row the pointer isn't on.
      const item = requireElement(e.target, Element).closest<HTMLElement>(ITEMS);
      if (item && host.contains(item) && item.matches(':focus-visible')) {
        this.active.set(item);
        const rows = this.rows().nativeElement;
        if (rows.scrollHeight > rows.clientHeight) {
          item.scrollIntoView({ block: 'nearest' });
        }
      }
    };
    host.addEventListener('focusin', onFocus);
    let zone: ReturnType<typeof hoverZone> | null = null;
    afterNextRender(() => {
      zone = hoverZone(host, ITEMS, (item) => {
        if (!item) {
          settle();
          return;
        }
        this.active.set(item);
        if (document.activeElement !== item) {
          item.focus({ preventScroll: true });
        }
      });
      // A radio group opens with the highlight on its picked row, like the select's list.
      const picked = host.querySelector<HTMLElement>('[rubyMenuItemRadio][data-checked]');
      if (picked && !this.active()) {
        this.active.set(picked);
      }
    });
    this.destroyRef.onDestroy(() => {
      zone?.destroy();
      host.removeEventListener('focusin', onFocus);
    });
  }

  /**
   * Root only: ng-primitives returns focus to the trigger unless focus has left the menu, and once a
   * submenu is torn down first its focused row no longer counts as inside, so an Escape from a
   * hovered submenu dropped focus on the page. Catch that case once the rows are gone.
   */
  private returnFocus(): void {
    const trigger = triggerElement(this.overlay.triggerInjector);
    const origin = this.overlay.closeOrigin();
    setTimeout(() => {
      const active = document.activeElement;
      if (active && active !== document.body) {
        return;
      }
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        this.focusMonitor.focusVia(trigger, origin, { preventScroll: true });
      }
    });
  }

  /**
   * Hands this submenu's surface to the root menu, which grows it out of the row that opened it.
   * A submenu that had to overlap the chain (no room on either side) keeps its own card.
   */
  private fuse(): FusedPart | null {
    const row = triggerElement(this.overlay.triggerInjector);
    if (!this.parent || !(row instanceof HTMLElement)) {
      return null;
    }
    const panel = this.surfaceEl().nativeElement;
    const own = panel.getBoundingClientRect();
    const chain = [this.root.surfaceEl().nativeElement, ...this.root.parts.map((p) => p.panel)]
      .filter((el) => el.isConnected)
      .map((el) => el.getBoundingClientRect());
    if (chain.some((r) => Math.min(r.right, own.right) - Math.max(r.left, own.left) > 1)) {
      return null;
    }

    this.host.setAttribute('data-fused', '');
    const part = this.root.grow(row, panel);
    const from = row.getBoundingClientRect();
    const offset = `translateX(${-6 * nonZeroOr(Math.sign(own.left - from.left), 1)}px)`;
    this.arrival = () => this.arrive(row, offset);
    this.arrival();
    return part;
  }

  /**
   * Phones: opens this submenu inside its parent's surface. The parent's row makes room under
   * itself and the submenu unrolls into the gap, so the menu just gets taller.
   */
  private openInline(): boolean {
    const row = triggerElement(this.overlay.triggerInjector);
    if (!this.parent || !(row instanceof HTMLElement)) {
      return false;
    }
    const host = this.host;
    host.setAttribute('data-fused', '');
    host.setAttribute('data-inline', '');
    host.style.setProperty('--menu-inline-width', `${row.offsetWidth}px`);
    this.room = {
      row,
      height: host.offsetHeight,
      nested: 0,
      spring: new RubySpring(0),
      stop: () => {
        /* There is nothing to dispose before setup. */
      },
    };
    this.slideRoom(1, RUBY_DURATION.enter);
    this.arrival = () => this.arrive(row, 'translateY(-6px)');
    this.arrival();
    return true;
  }

  /** Phones: folds the gap under the row away again, unless the whole menu is leaving as one piece. */
  private closeInline(): void {
    const room = this.room;
    if (!room || room.spring.target === 0 || this.root.overlay.isClosing()) {
      return;
    }
    this.slideRoom(0, RUBY_DURATION.move, () => room.row.style.removeProperty('margin-bottom'));
  }

  private slideRoom(target: number, base: number, done?: () => void): void {
    const room = this.room!;
    room.stop();
    room.spring.to(target, this.motion.ms(base), performance.now());
    room.stop = this.animator.drive(
      (now) => {
        this.layoutRoom(now);
        if (!room.spring.settled(now)) {
          return true;
        }
        done?.();
        return false;
      },
      () => [this.root.surface()],
    );
  }

  /**
   * Writes the gap under the row and the part of this submenu that shows in it, then passes the
   * gap up: the parent is that much taller, so a parent that is itself inline grows its own gap.
   */
  private layoutRoom(now: number): void {
    const room = this.room!;
    const p = room.spring.at(now);
    const gap = p * (room.height + room.nested);
    room.row.style.marginBottom = `${gap}px`;
    this.host.style.clipPath = p < 1 ? `inset(0 0 ${room.height + room.nested - gap}px 0)` : '';
    const up = this.parent?.room;
    if (!up) {
      return;
    }
    up.nested = gap;
    this.parent.layoutRoom(now);
  }

  /**
   * Each row of a submenu arrives once the surface has grown under it: the row level with the
   * trigger first, the others by their distance from it, travelling the way the surface grew.
   */
  private arrive(trigger: HTMLElement, offset: string): void {
    if (this.motion.instant()) {
      return;
    }
    const from = trigger.getBoundingClientRect();
    const duration = this.motion.ms(RUBY_DURATION.enter);
    [...this.rows().nativeElement.children]
      .filter((el) => !(el instanceof SVGElement))
      .forEach((el) => {
        const r = el.getBoundingClientRect();
        const rows = Math.abs(r.top + r.height / 2 - (from.top + from.height / 2)) / from.height;
        el.animate(
          [
            { opacity: 0, transform: offset },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: duration * 0.6,
            delay: duration * Math.min(0.6, 0.25 + 0.12 * rows),
            easing: RUBY_EASE.out,
            fill: 'backwards',
          },
        );
      });
  }

  /** Root only: adds a submenu to the surface and grows it out of its row. */
  private grow(row: HTMLElement, panel: HTMLElement): FusedPart {
    const part = fusedPart(row, panel);
    this.parts.push(part);
    const shape = this.surface();
    shape.setVars({ [part.progress]: 0 });
    shape
      .animateTo({ [part.progress]: 1 }, { duration: RUBY_DURATION.enter })
      .catch((error: unknown) => reportError(error));
    // Draw the first frame now: the submenu's own paint is already off.
    shape.redraw();
    return part;
  }

  /**
   * Root only: folds a closing submenu back into its row, then forgets it; or grows it out again
   * when its close is cancelled.
   */
  private fold(part: FusedPart, away: boolean): void {
    // When the whole menu closes, the surface leaves as one piece.
    if (this.overlay.isClosing() || part.folding === away) {
      return;
    }
    part.setFolding(away);
    const shape = this.surface();
    if (!away) {
      shape
        .animateTo({ [part.progress]: 1 }, { duration: RUBY_DURATION.enter })
        .catch((error: unknown) => reportError(error));
      return;
    }
    const forget = () => {
      const at = this.parts.indexOf(part);
      if (!part.folding || at < 0) {
        return;
      }
      this.parts.splice(at, 1);
      shape.setVars({ [part.progress]: null });
    };
    // At Instant the submenu is already gone; a fold settling next frame would show its empty outline once.
    if (this.motion.instant()) {
      forget();
      shape.redraw();
      return;
    }
    shape
      .animateTo({ [part.progress]: 0 }, { duration: RUBY_DURATION.move, bounce: 0 })
      .then(forget)
      .catch((error: unknown) => reportError(error));
  }
}
