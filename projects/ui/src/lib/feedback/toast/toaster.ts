import { DOCUMENT, Injectable, InjectionToken, Provider, inject } from '@angular/core';
import { NgpToastConfig, NgpToastManager, NgpToastRef, provideToastConfig } from 'ng-primitives/toast';
import { RuIconData } from '../../icons';
import { RuAnnouncer } from '../../services/announcer';
import { RuToast, RuToastContext } from './toast';
import { RuToastBadge, RuToastStatus } from './toast-card';

/** What a toast says. */
export interface RuToastData {
  title: string;
  body?: string;
  status?: RuToastStatus;
  /** Replaces the status icon. */
  icon?: RuIconData;
  /** One action; running it also dismisses the toast. */
  action?: { label: string; run: () => void };
}

export interface RuToastOptions extends RuToastData {
  placement?: RuToastPlacement;
  /** `notch` (default) sets the badge in a top-left corner notch; `inline` sets it inside the card. */
  badge?: RuToastBadge;
  /** Washes the card in the status color. */
  tint?: boolean;
  /** Time on screen in ms. Loading toasts stay until they are updated. */
  duration?: number;
}

export interface RuToastRef {
  dismiss(): void;
  /** Changes the toast in place; its icon morphs to the new status and its timer restarts. */
  update(data: Partial<RuToastData>): void;
}

/** Messages for `promise()`. Success and error can read the result or the error. */
export interface RuToastPromiseMessages<T> {
  loading: string | RuToastData;
  success: string | RuToastData | ((value: T) => string | RuToastData);
  error: string | RuToastData | ((error: unknown) => string | RuToastData);
}

export interface RuToasterDefaults {
  placement: RuToastPlacement;
  badge: RuToastBadge;
  tint: boolean;
  duration: number;
}

/** Where the stack sits: `top-start`, `top-center`, `top-end`, `bottom-start`, `bottom-center` or `bottom-end`. */
export type RuToastPlacement = NgpToastConfig['placement'];
type SwipeDirection = NgpToastConfig['swipeDirections'][number];

const DEFAULTS: RuToasterDefaults = { placement: 'bottom-end', badge: 'notch', tint: false, duration: 4000 };
/** A toast with an action stays at least this long, so keyboard and screen-reader users can reach it. */
const ACTION_MIN_DURATION = 10_000;

export const RU_TOASTER_DEFAULTS = new InjectionToken<RuToasterDefaults>('RU_TOASTER_DEFAULTS', {
  factory: () => DEFAULTS,
});

/**
 * Toaster defaults for the app: the stack sits at `--z-toast`, 24px from the edges, three deep.
 *
 *   providers: [provideRuToaster({ placement: 'top-center' })]
 */
export function provideRuToaster(defaults: Partial<RuToasterDefaults> = {}): Provider[] {
  return [
    ...provideToastConfig({ zIndex: 60, gap: 12, maxToasts: 3, offsetTop: 24, offsetBottom: 24, offsetLeft: 24, offsetRight: 24 }),
    { provide: RU_TOASTER_DEFAULTS, useValue: { ...DEFAULTS, ...defaults } },
  ];
}

const asData = (v: string | RuToastData): RuToastData => (typeof v === 'string' ? { title: v } : v);

/** Swipe out toward the edges the stack touches. */
function swipeDirections(placement: RuToastPlacement): SwipeDirection[] {
  const [y, x] = placement.split('-');
  const side: SwipeDirection | null = x === 'end' ? 'right' : x === 'start' ? 'left' : null;
  return [y as SwipeDirection, ...(side ? [side] : [])];
}

/**
 * Shows toasts: a Sonner-like stack on ng-primitives toast. Newest in front, older ones tucked
 * behind; hover opens the stack and pauses the timers; swipe dismisses; the region is a polite
 * live region, so screen readers announce each toast.
 *
 *   toaster.show({ title: 'Deployed', body: 'main is live', status: 'success' });
 *   toaster.promise(save(), { loading: 'Saving', success: 'Saved', error: 'Could not save' });
 */
@Injectable({ providedIn: 'root' })
export class RuToaster {
  private readonly manager = inject(NgpToastManager);
  private readonly defaults = inject(RU_TOASTER_DEFAULTS);
  private readonly announcer = inject(RuAnnouncer);
  private readonly doc = inject(DOCUMENT);

  show(input: string | RuToastOptions): RuToastRef {
    const { placement = this.defaults.placement, badge = this.defaults.badge, tint = this.defaults.tint, duration: asked, ...data } = asData(input) as RuToastOptions;
    const duration = asked ?? (data.action ? Math.max(this.defaults.duration, ACTION_MIN_DURATION) : this.defaults.duration);
    const loading = data.status === 'loading';
    let context: RuToastContext = { data, badge, tint };
    const ref: NgpToastRef<RuToastContext> = this.manager.show(RuToast, {
      context,
      placement,
      duration,
      persistent: loading,
      swipeDirections: swipeDirections(placement),
    });
    this.nameRegions();
    this.announceDanger(data);
    return {
      dismiss: () => void ref.dismiss(),
      update: (changes) => {
        const persistent = (changes.status ?? context.data.status) === 'loading';
        context = { ...context, data: { ...context.data, ...changes } };
        const nextDuration = asked ?? (context.data.action ? Math.max(this.defaults.duration, ACTION_MIN_DURATION) : this.defaults.duration);
        ref.update({ context, persistent, duration: nextDuration });
        if (changes.status) this.announceDanger(context.data);
      },
    };
  }

  /** The toast regions are polite; a failure interrupts the screen reader as well. */
  private announceDanger(data: RuToastData): void {
    if (data.status === 'danger') void this.announcer.assertive(data.title);
  }

  /** F6 lands on a toast region, so each one gets a name. */
  private nameRegions(): void {
    this.doc.querySelectorAll('[data-ngp-toast-container]:not([aria-label])').forEach((region) => region.setAttribute('aria-label', 'Notifications (F6)'));
  }

  /** A loading toast that turns into success or error when the task settles. Returns the task. */
  promise<T>(task: Promise<T>, messages: RuToastPromiseMessages<T>, options: Omit<RuToastOptions, keyof RuToastData> = {}): Promise<T> {
    const ref = this.show({ ...options, status: 'loading', ...asData(messages.loading) });
    const settle = <V>(message: RuToastPromiseMessages<T>['success' | 'error'], value: V, status: RuToastStatus) => {
      const resolved = typeof message === 'function' ? (message as (v: V) => string | RuToastData)(value) : message;
      ref.update({ body: undefined, status, ...asData(resolved) });
    };
    task.then(
      (value) => settle(messages.success, value, 'success'),
      (error) => settle(messages.error, error, 'danger'),
    );
    return task;
  }
}
