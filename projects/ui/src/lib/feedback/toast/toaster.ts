import { DOCUMENT, inject, Injectable, InjectionToken, type Provider } from '@angular/core';
import {
  type NgpToastConfig,
  NgpToastManager,
  type NgpToastRef,
  provideToastConfig,
} from 'ng-primitives/toast';

import { RubyToast, type RubyToastContext } from './toast';
import { type RubyToastStatus } from './toast-card';
import { makeRubyFeature, type RubyFeature } from '../../foundations/config/tokens';
import { RubyAnnouncer } from '../../services/announcer';
import { injectRubyLabels } from '../../services/labels';

/** What a toast says. */
export interface RubyToastData {
  /** One short line, such as "Link copied". */
  title: string;
  description?: string;
  closable?: boolean;
  status?: RubyToastStatus;
  /** One action; running it also dismisses the toast. */
  action?: { label: string; run: () => void };
}

export interface RubyToastOptions extends RubyToastData {
  placement?: RubyToastPlacement;
  /** Time on screen in ms. Loading toasts stay until they are updated. */
  duration?: number;
}

type WithHeading<T> = Omit<T, 'title'> & { heading: string };
type ToastMessage = string | RubyToastData | WithHeading<RubyToastData>;

export interface RubyToastRef {
  dismiss(): void;
  /** Resolves once after a timeout, swipe, action or manual dismissal. */
  readonly dismissed: Promise<void>;
  /** Changes the toast in place; its glyph morphs to the new status and its timer restarts. */
  update(data: Partial<RubyToastData> & { heading?: string }): void;
}

/** Messages for `promise()`. Success and error can read the result or the error. */
export interface RubyToastPromiseMessages<T> {
  loading: ToastMessage;
  success: ToastMessage | ((value: T) => ToastMessage);
  error: ToastMessage | ((error: unknown) => ToastMessage);
}

export interface RubyToasterDefaults {
  placement: RubyToastPlacement;
  duration: number;
}

/** Where the stack sits: `top-start`, `top-center`, `top-end`, `bottom-start`, `bottom-center` or `bottom-end`. */
export type RubyToastPlacement = NgpToastConfig['placement'];
type SwipeDirection = NgpToastConfig['swipeDirections'][number];

const DEFAULTS: RubyToasterDefaults = { placement: 'bottom-end', duration: 4000 };
/** A toast with an action stays at least this long, so keyboard and screen-reader users can reach it. */
const ACTION_MIN_DURATION = 10_000;

export const RUBY_TOASTER_DEFAULTS = new InjectionToken<RubyToasterDefaults>(
  'RUBY_TOASTER_DEFAULTS',
  {
    factory: () => DEFAULTS,
  },
);

/** Toaster settings for the app: the defaults of each toast, and the stack's depth and spacing. */
export interface RubyToasterConfig extends Partial<RubyToasterDefaults> {
  /** Toasts shown at once; older ones wait. Default `3`. */
  readonly maxToasts?: number;
  /** Space between toasts while the stack is open, in px. Default `12`. */
  readonly gap?: number;
  /** Distance of the stack from the edges of the screen, in px. Default `24`. */
  readonly offset?: number;
}

/**
 * Toaster defaults for the app: the stack sits at `--z-toast`, 24px from the edges and three deep
 * unless `offset` and `maxToasts` say otherwise.
 *
 *   providers: [provideRubyToaster({ placement: 'top-center' })]
 */
export function provideRubyToaster(config: RubyToasterConfig = {}): Provider[] {
  const { maxToasts = 3, gap = 12, offset = 24, ...defaults } = config;
  return [
    ...provideToastConfig({
      zIndex: 60,
      gap,
      maxToasts,
      offsetTop: offset,
      offsetBottom: offset,
      offsetLeft: offset,
      offsetRight: offset,
    }),
    { provide: RUBY_TOASTER_DEFAULTS, useValue: { ...DEFAULTS, ...defaults } },
  ];
}

/**
 * The toaster for `provideRuby`: the same as `provideRubyToaster(config)`.
 *
 *   provideRuby({}, withRubyToaster({ placement: 'top-center', maxToasts: 5 }))
 */
export function withRubyToaster(config: RubyToasterConfig = {}): RubyFeature<'toaster'> {
  return makeRubyFeature('toaster', provideRubyToaster(config));
}

function asData(v: ToastMessage): RubyToastData {
  if (typeof v === 'string') {
    return { title: v };
  }
  if (!('heading' in v)) {
    return v;
  }
  const { heading, ...data } = v;
  return { ...data, title: heading };
}

/** Swipe out toward the edges the stack touches. */
function swipeDirections(placement: RubyToastPlacement): SwipeDirection[] {
  const [y, x] = placement.split('-');
  const vertical = y === 'top' ? 'top' : 'bottom';
  if (x === 'end') {
    return [vertical, 'right'];
  }
  if (x === 'start') {
    return [vertical, 'left'];
  }
  return [vertical];
}

/**
 * Shows toasts: a Sonner-like stack on ng-primitives toast. Newest in front, older ones tucked
 * behind; hover opens the stack and pauses the timers; swipe dismisses; the region is a polite
 * live region, so screen readers announce each toast.
 *
 *   toaster.show({ title: 'Deployed to production', status: 'success' });
 *   toaster.promise(save(), { loading: 'Saving', success: 'Saved', error: 'Could not save' });
 */
@Injectable({ providedIn: 'root' })
export class RubyToaster {
  private readonly manager = inject(NgpToastManager);
  private readonly defaults = inject(RUBY_TOASTER_DEFAULTS);
  private readonly announcer = inject(RubyAnnouncer);
  private readonly doc = inject(DOCUMENT);
  private readonly labels = injectRubyLabels();

  private readonly active = new Set<RubyToastRef>();

  dismissAll(): void {
    this.active.forEach((toast) => toast.dismiss());
  }

  show(input: string | RubyToastOptions | WithHeading<RubyToastOptions>): RubyToastRef {
    const {
      placement = this.defaults.placement,
      duration: asked,
      ...data
    } = asData(input) as RubyToastOptions;
    const duration =
      asked ??
      (data.action
        ? Math.max(this.defaults.duration, ACTION_MIN_DURATION)
        : this.defaults.duration);
    const loading = data.status === 'loading';
    let resolve!: () => void;
    const dismissed = new Promise<void>((done) => {
      resolve = done;
    });
    let context: RubyToastContext = { data, dismissed: resolve };
    const ref: NgpToastRef<RubyToastContext> = this.manager.show(RubyToast, {
      context,
      placement,
      duration,
      persistent: loading,
      swipeDirections: swipeDirections(placement),
    });
    this.nameRegions();
    this.announceDanger(data);
    const toast: RubyToastRef = {
      dismissed,
      dismiss: () => void ref.dismiss(),
      update: ({ heading, ...changes }) => {
        const update = heading === undefined ? changes : { ...changes, title: heading };
        const persistent = (changes.status ?? context.data.status) === 'loading';
        context = { ...context, data: { ...context.data, ...update } };
        const nextDuration =
          asked ??
          (context.data.action
            ? Math.max(this.defaults.duration, ACTION_MIN_DURATION)
            : this.defaults.duration);
        ref.update({ context, persistent, duration: nextDuration });
        if (changes.status !== undefined) {
          this.announceDanger(context.data);
        }
      },
    };
    this.active.add(toast);
    dismissed.then(() => this.active.delete(toast)).catch((error: unknown) => reportError(error));
    return toast;
  }

  /** The toast regions are polite; a failure interrupts the screen reader as well. */
  private announceDanger(data: RubyToastData): void {
    if (data.status === 'danger') {
      this.announcer.assertive(data.title).catch((error: unknown) => reportError(error));
    }
  }

  /** F6 lands on a toast region, so each one gets a name. */
  private nameRegions(): void {
    this.doc
      .querySelectorAll('[data-ngp-toast-container]:not([aria-label])')
      .forEach((region) => region.setAttribute('aria-label', this.labels.notifications));
  }

  /** A loading toast that turns into success or error when the task settles. Returns the task. */
  promise<T>(
    task: Promise<T>,
    messages: RubyToastPromiseMessages<T>,
    options: Omit<RubyToastOptions, keyof RubyToastData> = {},
  ): Promise<T> {
    const ref = this.show({ ...options, status: 'loading', ...asData(messages.loading) });
    const settle = <V>(
      message: ToastMessage | ((value: V) => ToastMessage),
      value: V,
      status: RubyToastStatus,
    ) => {
      try {
        const resolved = typeof message === 'function' ? message(value) : message;
        ref.update({ status, ...asData(resolved) });
        // oxlint-disable-next-line preserve-caught-error -- A formatter cannot replace the original task result or keep a loading toast open.
      } catch {
        ref.dismiss();
      }
    };
    task.then(
      (value) => settle(messages.success, value, 'success'),
      (error: unknown) => settle(messages.error, error, 'danger'),
    );
    return task;
  }
}
