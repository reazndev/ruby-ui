import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injectable,
  input,
  output,
  signal,
  type TemplateRef,
  type Type,
  viewChild,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';
import {
  injectDialogRef,
  NgpDialog,
  type NgpDialogConfig,
  type NgpDialogContext,
  NgpDialogDescription,
  NgpDialogManager,
  NgpDialogOverlay,
  type NgpDialogRef,
  NgpDialogTitle,
} from 'ng-primitives/dialog';
import { dismissGuardAttribute, type NgpDismissGuard } from 'ng-primitives/portal';

import { isolateModalHotkeys, RubyModalSurface, whenAllowed } from './modal-surface';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { RubyScrollFade } from '../layout/scroll-fade';

/** How the user tried to close a dialog or drawer. */
export type RubyDialogDismissal = 'escape' | 'outside' | 'swipe' | 'close' | 'trigger';

/** What a `canClose` guard receives. */
export interface RubyDialogCloseRequest<R = unknown> {
  readonly reason: RubyDialogDismissal;
  /** The result a `rubyDialogClose` button closes with. */
  readonly result?: R;
}

/**
 * Decides whether a user dismissal may close the panel: a boolean, or a function that returns a
 * boolean or a promise of one. An explicit `ref.close(result)` does not consult it.
 */
export type RubyDialogCloseGuard<R = unknown> = NgpDismissGuard<RubyDialogCloseRequest<R>>;

export interface RubyDialogOptions<T, R = unknown> extends Pick<
  NgpDialogConfig<T>,
  'closeOnEscape' | 'closeOnOutsideClick' | 'viewContainerRef' | 'modal'
> {
  origin?: HTMLElement;
  data?: T;
  /** Asked before Escape, an outside click, a swipe or a `rubyDialogClose` button closes the panel. */
  canClose?: RubyDialogCloseGuard<R>;
}

/** Opens a dialog or drawer, from a template or a component, and returns its close handle and result stream. */
@Injectable({ providedIn: 'root' })
export class RubyDialogs {
  private readonly manager = inject(NgpDialogManager);
  private readonly scroll = inject(ScrollStrategyOptions);
  private readonly guards = new WeakMap<object, RubyDialogCloseGuard<never>>();
  private readonly pending = new WeakSet<object>();

  /**
   * A component opened here reads its data and closes with `injectDialogRef<T, R>()`. Pass the same
   * `T` and `R` to `open` to type the returned ref.
   */
  open<T = unknown, R = unknown>(
    content: TemplateRef<NgpDialogContext<T, R>> | Type<unknown>,
    options: RubyDialogOptions<T, R> = {},
  ): NgpDialogRef<T, R> {
    const { origin, data, canClose, ...config } = options;
    // The guards run only after open() has returned the ref.
    const ask = (reason: RubyDialogDismissal) => (): boolean | Promise<boolean> =>
      this.allowsClose(ref, { reason });
    if (canClose !== undefined) {
      config.closeOnEscape = bothGuards(config.closeOnEscape ?? true, ask('escape'));
      config.closeOnOutsideClick = bothGuards(config.closeOnOutsideClick ?? true, ask('outside'));
    }
    const ref = this.manager.open<T, R>(content, {
      ...config,
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- NgpDialogManager requires data even when a template has no context.
      data: data as T,
      triggerElement: origin,
      scrollStrategy: this.scroll.block(),
    });
    if (canClose !== undefined) {
      this.guards.set(ref, canClose);
    }
    return ref;
  }

  /**
   * Asks the `canClose` guard the panel was opened with whether a user dismissal may close it.
   * Answers at once when the guard is a boolean or returns one. While a promise is pending, every
   * other request gets false, so repeated gestures ask once. A guard that throws or rejects is
   * reported and keeps the panel open.
   */
  allowsClose<R>(
    ref: NgpDialogRef<unknown, R>,
    request: RubyDialogCloseRequest<R>,
  ): boolean | Promise<boolean> {
    const guard = this.guards.get(ref);
    if (guard === undefined || guard === true) {
      return true;
    }
    if (guard === false || this.pending.has(ref)) {
      return false;
    }
    let decision: boolean | Promise<boolean>;
    try {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- open() stored this guard for the ref's own result type.
      decision = (guard as Exclude<RubyDialogCloseGuard<R>, boolean>)(request);
    } catch (error) {
      reportError(error);
      return false;
    }
    if (typeof decision === 'boolean') {
      return decision;
    }
    this.pending.add(ref);
    return decision
      .catch((error: unknown) => {
        reportError(error);
        return false;
      })
      .finally(() => this.pending.delete(ref));
  }

  /** Closes the panel with `result` once its `canClose` guard allows it. */
  dismiss<T, R>(ref: NgpDialogRef<T, R>, request: RubyDialogCloseRequest<R>): void {
    whenAllowed(this.allowsClose(ref, request), () => {
      ref.close(request.result).catch((error: unknown) => reportError(error));
    });
  }
}

/**
 * @internal A guard that reads `current()` on every dismissal, so a binding that changes while the
 * panel is open takes effect at once, including one that starts out true.
 */
export function liveCloseGuard<R>(current: () => RubyDialogCloseGuard<R>): RubyDialogCloseGuard<R> {
  return (request) => {
    const guard = current();
    return typeof guard === 'boolean' ? guard : guard(request);
  };
}

/** The path's own guard first, then the app's `canClose`. */
function bothGuards<E>(
  own: NgpDismissGuard<E>,
  app: () => boolean | Promise<boolean>,
): NgpDismissGuard<E> {
  if (own === false) {
    return false;
  }
  return (target) => {
    const first = own === true ? true : own(target);
    return typeof first === 'boolean' ? first && app() : first.then((allowed) => allowed && app());
  };
}

/**
 * Opens a dialog (or drawer) template from this element. Focus trap, Escape, focus return and
 * outside clicks come from ng-primitives; page scroll is locked with the CDK block strategy, which
 * keeps the scrollbar so nothing shifts.
 *
 *   <button [rubyDialogTrigger]="confirm">Delete</button>
 *   <ng-template #confirm let-close="close"><ruby-dialog>…</ruby-dialog></ng-template>
 */
@Directive({
  selector: '[rubyDialogTrigger]',
  exportAs: 'rubyDialogTrigger',
  host: {
    'aria-haspopup': 'dialog',
    '[attr.aria-expanded]': 'open()',
    '[attr.data-ruby-open]': 'open() ? "" : null',
    '(click)': 'show()',
  },
})
export class RubyDialogTrigger<R = unknown> {
  readonly template = input.required<TemplateRef<NgpDialogContext>>({
    alias: 'rubyDialogTrigger',
  });
  /** Close on a click outside the panel. Turn it off for alert dialogs. */
  readonly closeOnOutsideClick = input(true, {
    alias: 'rubyDialogTriggerCloseOnOutsideClick',
    transform: booleanAttribute,
  });
  readonly closeOnEscape = input<
    NgpDismissGuard<KeyboardEvent>,
    NgpDismissGuard<KeyboardEvent> | string
  >(true, {
    alias: 'rubyDialogTriggerCloseOnEscape',
    transform: dismissGuardAttribute<KeyboardEvent>,
  });
  /**
   * Asked before a user dismissal closes the panel. See `RubyDialogCloseGuard`. Read on every
   * attempt, so a binding that changes while the panel is open takes effect at once.
   */
  readonly canClose = input<RubyDialogCloseGuard<R>, RubyDialogCloseGuard<R> | string>(true, {
    alias: 'rubyDialogTriggerCanClose',
    transform: dismissGuardAttribute<RubyDialogCloseRequest<R>>,
  });
  /**
   * Set to false for a dialog or drawer that leaves the page usable, such as an inspector. The
   * trigger then closes it on a second click.
   */
  readonly modal = input(true, {
    alias: 'rubyDialogTriggerModal',
    transform: booleanAttribute,
  });
  readonly opened = output<void>({ alias: 'rubyDialogTriggerOpened' });
  /** Emits the result the dialog closed with. */
  readonly closed = output<R | undefined>({ alias: 'rubyDialogTriggerClosed' });

  protected readonly open = signal(false);
  private readonly dialogs = inject(RubyDialogs);
  private readonly vcr = inject(ViewContainerRef);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly destroyRef = inject(DestroyRef);

  private ref?: NgpDialogRef<unknown, R>;
  /** The panel is playing its exit. */
  private leaving = false;
  /** Asked to open again during the exit. */
  private again = false;

  show(): void {
    if (this.ref) {
      if (this.leaving) {
        this.again = true;
      } else if (this.ref.config.modal === false) {
        this.dialogs.dismiss(this.ref, { reason: 'trigger' });
      }
      return;
    }
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- TemplateRef erases the close result type supplied by the trigger.
    const template = this.template() as TemplateRef<NgpDialogContext<unknown, R>>;
    const ref = this.dialogs.open<unknown, R>(template, {
      viewContainerRef: this.vcr,
      origin: this.host,
      closeOnEscape: this.closeOnEscape(),
      closeOnOutsideClick: this.closeOnOutsideClick(),
      modal: this.modal(),
      canClose: liveCloseGuard(this.canClose),
    });
    this.ref = ref;
    this.open.set(true);
    this.opened.emit();
    ref.closed.subscribe(() => {
      this.leaving = true;
    });
    ref.afterClosed.subscribe((result) => {
      const { again } = this;
      this.ref = undefined;
      this.leaving = this.again = false;
      this.open.set(false);
      this.closed.emit(result);
      if (again && !this.destroyRef.destroyed) {
        this.show();
      }
    });
  }
}

/**
 * A modal panel on layer +1 with 20px corners over a blurred backdrop. Content taller than the screen
 * scrolls inside it while the actions stay in view. It grows out of the
 * trigger's box, revealing the content at its resting size. It shrinks back toward
 * the trigger as it closes.
 *
 *   <ruby-dialog>
 *     <h2 rubyDialogTitle>Rename</h2>
 *     <p rubyDialogDescription>…</p>
 *     <footer rubyDialogActions>…</footer>
 *   </ruby-dialog>
 *
 * For a confirmation, set `role="alertdialog"` and `tone="danger"`, and open it with
 * `rubyDialogTriggerCloseOnOutsideClick="false"`.
 *
 * The host is the dialog itself (ng-primitives `ngpDialog`), so the title and description inside
 * can find it. The backdrop is a sibling element the component adds next to it.
 */
@Component({
  selector: 'ruby-dialog',
  imports: [NgpDialogOverlay, RubyShape, RubyLayer, RubyScrollFade, RubyModalSurface],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpDialog, inputs: ['ngpDialogRole: role'] }],
  host: {
    class: 'ruby-dialog',
    '[attr.data-tone]': 'tone()',
    '[attr.data-nonmodal]': 'modal ? null : ""',
  },
  template: `
    <div
      #scrim
      ngpDialogOverlay
      class="ruby-dialog-scrim"
      aria-hidden="true"
      [attr.data-nonmodal]="modal ? null : ''"
    ></div>
    <ruby-modal-surface
      class="ruby-dialog-surface"
      rubyShape
      rubyLayer="1"
    >
      <div
        class="ruby-dialog-body"
        rubyScrollFade="y"
      >
        <ng-content />
      </div>
      <ng-content select="[rubyDialogActions]" />
    </ruby-modal-surface>
  `,
  styleUrl: './dialog.scss',
})
export class RubyDialog {
  readonly tone = input<'neutral' | 'danger'>('neutral');

  private readonly ref = injectDialogRef();
  /** A nonmodal dialog leaves the page usable: no scrim, no scroll lock, page shortcuts stay on. */
  protected readonly modal = this.ref.config.modal !== false;
  private readonly scrim = viewChild.required<ElementRef<HTMLElement>>('scrim');

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    if (this.modal) {
      isolateModalHotkeys('ruby-dialog');
    }
    afterNextRender(() => {
      const scrim = this.scrim().nativeElement;
      host.before(scrim);
      destroyRef.onDestroy(() => scrim.remove());
    });
  }

  /** Close with an optional result. */
  close(result?: unknown): void {
    this.ref.close(result).catch((error: unknown) => reportError(error));
  }
}

/** The dialog's title; labels the dialog. */
@Directive({
  selector: '[rubyDialogTitle]',
  hostDirectives: [NgpDialogTitle],
  host: { class: 'ruby-dialog-title' },
})
export class RubyDialogTitle {}

/** The dialog's description; describes the dialog. */
@Directive({
  selector: '[rubyDialogDescription]',
  hostDirectives: [NgpDialogDescription],
  host: { class: 'ruby-dialog-description' },
})
export class RubyDialogDescription {}

/** The action row. The primary action goes last, on the right. */
@Directive({
  selector: '[rubyDialogActions]',
  host: { class: 'ruby-dialog-actions' },
})
export class RubyDialogActions {}

/**
 * Closes the enclosing dialog or drawer on click, with an optional result, once the `canClose`
 * guard allows it.
 */
@Directive({ selector: '[rubyDialogClose]', host: { '(click)': 'close()' } })
export class RubyDialogClose {
  readonly result = input<unknown>(undefined, { alias: 'rubyDialogClose' });
  private readonly ref = injectDialogRef();
  private readonly dialogs = inject(RubyDialogs);

  protected close(): void {
    this.dialogs.dismiss(this.ref, { reason: 'close', result: this.result() });
  }
}

export const RubyDialogImports = [
  RubyDialogTrigger,
  RubyDialog,
  RubyDialogTitle,
  RubyDialogDescription,
  RubyDialogActions,
  RubyDialogClose,
] as const;
