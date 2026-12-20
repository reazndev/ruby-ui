import {
  DOCUMENT,
  inject,
  Injectable,
  InjectionToken,
  type Provider,
  type TemplateRef,
} from '@angular/core';
import {
  type NgpToastConfig,
  NgpToastManager,
  type NgpToastRef,
  provideToastConfig,
} from 'ng-primitives/toast';

import { RubyToast, type RubyToastContentContext, type RubyToastContext } from './toast';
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
  /**
   * One action; running it also dismisses the toast. The toast starts to leave first, so a toast the
   * action shows with the same id stacks fresh instead of being dismissed with it.
   */
  action?: { label: string; run: () => void };
  /**
   * Replaces the text of the pill. The glyph, action and dismiss button stay. `title` is still
   * required: an assertive `danger` announcement reads it. Take it from a `rubyToastContent` template.
   */
  content?: TemplateRef<RubyToastContentContext>;
}

export interface RubyToastOptions extends RubyToastData {
  /**
   * A stable key, such as `'sync'` or a record id. While a toast with this id is on screen, showing
   * another one replaces its content and restarts its timer instead of stacking a copy, and returns
   * the same ref.
   */
  id?: string;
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
  private readonly byId = new Map<
    string,
    {
      toast: RubyToastRef;
      live: () => boolean;
      replace: (data: RubyToastData, duration?: number, fresh?: boolean) => void;
    }
  >();
  /** The latest task each toast follows: an older task that settles later leaves it alone. */
  private readonly tasks = new Map<RubyToastRef, Promise<unknown>>();

  dismissAll(): void {
    this.active.forEach((toast) => toast.dismiss());
  }

  show(input: string | RubyToastOptions | WithHeading<RubyToastOptions>): RubyToastRef {
    const {
      id,
      placement = this.defaults.placement,
      duration,
      ...data
    } = asData(input) as RubyToastOptions;
    const open = id === undefined ? undefined : this.byId.get(id);
    // A toast already on its way out takes no updates, so the same id stacks a new one.
    if (open?.live() === true) {
      this.tasks.delete(open.toast);
      open.replace(data, duration, true);
      return open.toast;
    }
    let asked = duration;
    const timeFor = (next: RubyToastData): number =>
      asked ??
      (next.action
        ? Math.max(this.defaults.duration, ACTION_MIN_DURATION)
        : this.defaults.duration);
    let closed = false;
    let leaving = (): boolean => false;
    const live = (): boolean => !closed && !leaving();
    let resolve!: () => void;
    const dismissed = new Promise<void>((done) => {
      resolve = done;
    });
    let context: RubyToastContext = {
      data,
      dismissed: resolve,
      connect: (check) => {
        leaving = check;
      },
    };
    const ref: NgpToastRef<RubyToastContext> = this.manager.show(RubyToast, {
      context,
      placement,
      duration: timeFor(data),
      persistent: data.status === 'loading',
      swipeDirections: swipeDirections(placement),
    });
    this.nameRegions();
    this.announceDanger(data);
    // A replacement is a new message; an update speaks only when the status or the title changes.
    const replace = (next: RubyToastData, nextDuration = asked, fresh = false): void => {
      if (!live()) {
        return;
      }
      const speaks =
        fresh || next.status !== context.data.status || next.title !== context.data.title;
      asked = nextDuration;
      context = { ...context, data: next };
      ref.update({ context, persistent: next.status === 'loading', duration: timeFor(next) });
      if (speaks) {
        this.announceDanger(next);
      }
    };
    // Runs as the toast starts to leave, so a toast on its way out never takes new content.
    const forget = (): void => {
      closed = true;
      if (id !== undefined && this.byId.get(id)?.toast === toast) {
        this.byId.delete(id);
      }
    };
    const toast: RubyToastRef = {
      dismissed,
      dismiss: () => {
        forget();
        ref.dismiss().catch((error: unknown) => reportError(error));
      },
      update: ({ heading, ...changes }) =>
        replace({
          ...context.data,
          ...(heading === undefined ? changes : { ...changes, title: heading }),
        }),
    };
    this.active.add(toast);
    if (id !== undefined) {
      this.byId.set(id, { toast, live, replace });
    }
    dismissed
      .then(() => {
        forget();
        this.active.delete(toast);
        this.tasks.delete(toast);
      })
      .catch((error: unknown) => reportError(error));
    return toast;
  }

  /** The toast regions are polite; a failure interrupts the screen reader as well. */
  private announceDanger(data: RubyToastData): void {
    if (data.status === 'danger') {
      this.announcer.assertive(data.title).catch((error: unknown) => reportError(error));
    }
  }

  /**
   * F6 lands on a toast region, so each one gets a name. Regions named here are marked, so the next
   * toast renames them after a label change while a name set by the app stays.
   */
  private nameRegions(): void {
    this.doc
      .querySelectorAll(
        '[data-ngp-toast-container]:not([aria-label]), [data-ngp-toast-container][data-ruby-named]',
      )
      .forEach((region) => {
        region.setAttribute('aria-label', this.labels.notifications);
        region.setAttribute('data-ruby-named', '');
      });
  }

  /** A loading toast that turns into success or error when the task settles. Returns the task. */
  promise<T>(
    task: Promise<T>,
    messages: RubyToastPromiseMessages<T>,
    options: Omit<RubyToastOptions, keyof RubyToastData> = {},
  ): Promise<T> {
    const ref = this.show({ ...options, status: 'loading', ...asData(messages.loading) });
    this.tasks.set(ref, task);
    const settle = <V>(
      message: ToastMessage | ((value: V) => ToastMessage),
      value: V,
      status: RubyToastStatus,
    ) => {
      if (this.tasks.get(ref) !== task) {
        return;
      }
      this.tasks.delete(ref);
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
