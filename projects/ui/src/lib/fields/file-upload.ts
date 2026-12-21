import { NgTemplateOutlet } from '@angular/common';
import {
  type AnimationCallbackEvent,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  inject,
  input,
  isDevMode,
  model,
  numberAttribute,
  output,
  signal,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import {
  type NgpFileRejection,
  ngpFileUpload,
  provideFileUploadState,
} from 'ng-primitives/file-upload';
import { uniqueId } from 'ng-primitives/utils';

import { type RubyFileItemState, rubyFileState } from './file-state';
import { RubyIconButton } from '../actions/button';
import { provideValueAccessor, RubyFormControl } from '../choice/form-control';
import { RubyAnimateHeight } from '../effects/animate-height';
import { injectRubyLocale, rubyNumberFormat } from '../foundations/config/locale';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { isNonZero, nonZeroOr } from '../foundations/numeric';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { nonEmpty } from '../foundations/text';
import {
  rubyCircleAlert,
  rubyCircleCheck,
  rubyFile,
  RubyIcon,
  rubyRefreshCw,
  rubyUpload,
  rubyX,
} from '../icons';
import { injectLabelOr, injectRubyLabels } from '../services/labels';

/**
 * - `well`: a large −1 well with an icon and a line of text.
 * - `row`: a field-height −1 row, for tight forms.
 */
export type RubyDropzoneVariant = 'well' | 'row';

/**
 * Checks one file before the dropzone takes it. Return a message to reject the file, or nothing to
 * accept it. The message lands in the rejection's `errors`. If it throws, that file alone is
 * rejected with the thrown error's message, and the other files are still checked.
 *
 * It runs in the browser on files the user picks, drops or pastes. Values written by a form or a
 * binding skip it, and a user can bypass any client check, so validate again on the server.
 */
export type RubyFileValidator = (file: File) => string | null | undefined;

/**
 * A file the dropzone turned away. `reasons` holds the built-in rules it broke (`type`, `size`,
 * `count`); `errors` holds the messages from your `validate` function.
 */
export interface RubyFileRejection extends NgpFileRejection {
  readonly errors: readonly string[];
}

/** A whole number at or above `min`, or `undefined` (the limit is off) with a development warning. */
function limitAttribute(min: number, warning: string) {
  return (value: unknown): number | undefined => {
    if (value == null) {
      return undefined;
    }
    const limit = numberAttribute(value);
    if (Number.isFinite(limit) && limit >= min) {
      return limit;
    }
    if (isDevMode()) {
      // oxlint-disable-next-line no-console -- Warn library consumers about invalid configuration only in Angular development mode.
      console.warn(warning);
    }
    return undefined;
  };
}

function runValidator(validate: RubyFileValidator | undefined, file: File): string | undefined {
  try {
    return nonEmpty(validate?.(file) ?? undefined);
  } catch (error) {
    return error instanceof Error && error.message !== '' ? error.message : String(error);
  }
}

function toFileList(files: readonly File[]): FileList {
  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  return transfer.files;
}

/**
 * Where files are dropped, pasted or picked (ng-primitives file-upload). A −1 well that shows a
 * dashed ring along its shape while files are dragged over it. Click, Enter or
 * Space opens the file dialog.
 *
 *   <ruby-dropzone multiple accept="image/*" (selected)="add($event)" />
 *   <ruby-dropzone multiple maxFiles="3" [formControl]="files" />
 *
 * Projected content replaces the default icon and label. `value` lists the files taken so far, so
 * signal, reactive and template forms can bind it; remove a file by writing a shorter list.
 */
@Component({
  selector: 'ruby-dropzone',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideFileUploadState(), provideValueAccessor(() => RubyDropzone)],
  hostDirectives: [RubyShape],
  host: {
    class: 'ruby-dropzone',
    'data-layer': '-1',
    role: 'button',
    '[attr.tabindex]': 'isDisabled() ? -1 : 0',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '[attr.data-variant]': 'variant()',
    '(keydown.enter)': 'open($event)',
    '(keydown.space)': 'open($event)',
    '(dragover)': 'refuseDrop($event)',
  },
  template: `
    <ng-content>
      <ruby-icon
        class="ruby-dropzone-icon"
        [icon]="uploadIcon"
      />
      <span class="ruby-dropzone-label">{{ label() }}</span>
    </ng-content>
  `,
  styleUrl: './dropzone.scss',
})
export class RubyDropzone extends RubyFormControl<File[]> {
  /** Accepted types for the dialog and drops: `image/*`, `.pdf`, or a list. */
  readonly accept = input<string | string[]>();
  private readonly fileTypes = computed(() => {
    const types = this.accept();
    return typeof types === 'string' ? types.split(',').map((type) => type.trim()) : types;
  });
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Largest accepted file in bytes. */
  readonly maxFileSize = input<number | undefined, unknown>(undefined, {
    transform: limitAttribute(
      0,
      'ruby-dropzone expects maxFileSize in bytes. The size limit is off.',
    ),
  });
  /**
   * Most files `value` may hold with `multiple`. Files past the limit go to `(rejected)` with the
   * reason `count`.
   */
  readonly maxFiles = input<number | undefined, unknown>(undefined, {
    transform: limitAttribute(
      1,
      'ruby-dropzone expects maxFiles as a whole number of 1 or more. The file limit is off.',
    ),
  });
  /** Your own check per file, run after the type and size checks. */
  readonly validate = input<RubyFileValidator>();
  readonly variant = input<RubyDropzoneVariant>('well');
  readonly labelOverride = input<string>(undefined, { alias: 'label' });
  readonly label = injectLabelOr(this.labelOverride, 'dropFiles');
  /** The files taken so far. A single dropzone holds at most one; a new pick replaces it. */
  readonly value = model<File[]>([]);
  /** The files of one drop, paste or pick that passed every check. */
  readonly selected = output<FileList | null>();
  /** Every file of one drop, paste or pick that failed a check, and why. */
  readonly rejected = output<RubyFileRejection[]>();

  protected readonly control = this.value;
  protected readonly empty: File[] = [];
  protected readonly uploadIcon = rubyUpload;

  /**
   * Rejections from `validate` and `maxFiles`, held until ng-primitives reports its own type and
   * size rejections for the same batch. It calls `onSelected` first and `onRejectedFiles` right
   * after, in the same task, so one batch emits one `(rejected)`.
   */
  private held: RubyFileRejection[] = [];

  private readonly upload = ngpFileUpload({
    fileTypes: this.fileTypes,
    multiple: this.multiple,
    maxFileSize: this.maxFileSize,
    // Read only keeps focus and form writes, but the dialog, drops and pastes stay shut.
    disabled: computed(() => this.isDisabled() || this.readonly()),
    dragAndDrop: signal(true),
    paste: signal('host' as const),
    onSelected: (files) => this.take(files),
    onRejectedFiles: (rejections) =>
      this.emitRejected(rejections.map((rejection) => ({ ...rejection, errors: [] }))),
  });

  protected open(event: Event): void {
    event.preventDefault();
    this.upload.showFileDialog();
  }

  /** While read only, a file dragged over shows no drop and the browser does not open it. */
  protected refuseDrop(event: DragEvent): void {
    if (this.readonly() && !this.isDisabled()) {
      event.preventDefault();
      const transfer = event.dataTransfer;
      if (transfer) {
        transfer.dropEffect = 'none';
      }
    }
  }

  private take(files: FileList | null): void {
    if (files === null) {
      this.selected.emit(files);
      return;
    }
    const validate = this.validate();
    const checked = Array.from(files, (file) => {
      const error = runValidator(validate, file);
      return { file, errors: error === undefined ? [] : [error] };
    });
    const valid = checked.filter(({ errors }) => errors.length === 0).map(({ file }) => file);
    const room = this.multiple()
      ? Math.max(0, (this.maxFiles() ?? Infinity) - this.value().length)
      : 1;
    const accepted = valid.slice(0, room);
    const rejections: RubyFileRejection[] = [
      ...checked
        .filter(({ errors }) => errors.length > 0)
        .map(({ file, errors }) => ({ file, reasons: [], errors })),
      ...valid.slice(room).map((file) => ({ file, reasons: ['count' as const], errors: [] })),
    ];
    if (accepted.length > 0) {
      this.commit(this.multiple() ? [...this.value(), ...accepted] : accepted);
      this.selected.emit(accepted.length === files.length ? files : toFileList(accepted));
    }
    this.hold(rejections);
  }

  private hold(rejections: RubyFileRejection[]): void {
    if (rejections.length === 0) {
      return;
    }
    this.held = rejections;
    // No type or size rejection followed in this batch: emit the held ones alone.
    queueMicrotask(() => this.emitRejected([]));
  }

  private emitRejected(rejections: RubyFileRejection[]): void {
    const batch = [...rejections, ...this.held];
    this.held = [];
    if (batch.length > 0) {
      this.rejected.emit(batch);
    }
  }
}

/** Bytes as a short size: 820 KB, 4.2 MB. */
export function formatFileSize(bytes: number, locale = 'en'): string {
  if (bytes < 0 || !Number.isFinite(bytes)) {
    return '';
  }
  const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const;
  const exp = Math.min(
    units.length - 1,
    Math.max(0, Math.floor(Math.log(nonZeroOr(bytes, 1)) / Math.log(1000))),
  );
  return rubyNumberFormat(locale, {
    style: 'unit',
    unit: units[exp],
    unitDisplay: 'short',
    maximumFractionDigits: exp > 1 ? 1 : 0,
  }).format(bytes / 1000 ** exp);
}

/** What the meta and actions templates of a `ruby-file-item` receive. */
export interface RubyFileItemContext {
  /** The file name. */
  readonly $implicit: string;
  readonly size: number | undefined;
  readonly progress: number | null;
  readonly error: string | null;
  readonly state: RubyFileItemState;
}

/**
 * Your own text after the file name, in place of the size, percent or error.
 *
 *   <ng-template rubyFileItemMeta let-state="state">{{ state === 'done' ? 'Scanned' : '' }}</ng-template>
 */
@Directive({ selector: 'ng-template[rubyFileItemMeta]' })
export class RubyFileItemMeta {
  static ngTemplateContextGuard(
    _dir: RubyFileItemMeta,
    _ctx: unknown,
  ): _ctx is RubyFileItemContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyFileItemContext>>(TemplateRef);
}

/**
 * Your own buttons before the remove button, such as a preview or a download. Use small round
 * ghost icon buttons so they match it.
 */
@Directive({ selector: 'ng-template[rubyFileItemActions]' })
export class RubyFileItemActions {
  static ngTemplateContextGuard(
    _dir: RubyFileItemActions,
    _ctx: unknown,
  ): _ctx is RubyFileItemContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyFileItemContext>>(TemplateRef);
}

/**
 * One file in an upload list: name, size and progress, and a remove button. `progress` runs from
 * 0 to 1; at 1 (or when left out) the file is done and its icon morphs into a check. A failed file
 * with `retryable` gets a retry button that emits `retry`.
 *
 *   <ruby-file-item name="brief.pdf" [size]="file.size" [progress]="0.4" (remove)="drop(file)" />
 */
@Component({
  selector: 'ruby-file-item',
  imports: [NgTemplateOutlet, RubyIcon, RubyIconButton, RubyShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-file-item',
    role: 'listitem',
    '[attr.data-state]': 'state()',
    '(animate.leave)': 'leave($event)',
  },
  template: `
    <div
      class="ruby-file"
      rubyShape
      rubyLayer="-1"
    >
      <ruby-icon
        class="ruby-file-icon"
        [icon]="icon()"
        morph="spring"
      />
      <span class="ruby-file-main">
        <span class="ruby-file-line">
          <span
            class="ruby-file-name"
            [id]="nameId"
            [title]="name()"
            >{{ name() }}</span
          >
          <span class="ruby-file-meta">
            @if (metaTemplate(); as meta) {
              <ng-container *ngTemplateOutlet="meta.template; context: context()" />
            } @else if (error(); as e) {
              {{ e }}
            } @else if (state() === 'uploading') {
              {{ percentText() }}
            } @else if (size() !== undefined) {
              {{ sizeText() }}
            }
          </span>
        </span>
        <span class="ruby-file-fold">
          <span
            class="ruby-file-bar"
            [style.--p]="progress() ?? 1"
            aria-hidden="true"
          ></span>
        </span>
      </span>
      @if (actionsTemplate(); as actions) {
        <ng-container *ngTemplateOutlet="actions.template; context: context()" />
      }
      @if (retryable() && state() === 'error') {
        <button
          rubyIconButton
          class="ruby-file-retry"
          size="sm"
          round
          variant="ghost"
          [icon]="retryIcon"
          [aria-label]="labels.retry"
          [attr.aria-describedby]="nameId"
          (click)="retry.emit()"
        ></button>
      }
      <button
        rubyIconButton
        class="ruby-file-remove"
        size="sm"
        round
        variant="ghost"
        [icon]="x"
        [aria-label]="labels.removeItem(name())"
        (click)="remove.emit()"
      ></button>
    </div>
  `,
  styleUrl: './file-item.scss',
})
export class RubyFileItem {
  protected readonly labels = injectRubyLabels();
  readonly name = input.required<string>();
  /** Size in bytes. */
  readonly size = input<number>();
  /** Upload progress from 0 to 1; left out = done. */
  readonly progress = input<number | null>(null);
  /** An error message; shows instead of the size and turns the item red. */
  readonly error = input<string | null>(null);
  /** Show a retry button while the item has an error. */
  readonly retryable = input(false, { transform: booleanAttribute });
  readonly remove = output<void>();
  /** The retry button was pressed. Start the upload again and clear `error`. */
  readonly retry = output<void>();

  protected readonly metaTemplate = contentChild(RubyFileItemMeta);
  protected readonly actionsTemplate = contentChild(RubyFileItemActions);

  private readonly locale = injectRubyLocale();
  private readonly motion = inject(RubyMotion);
  protected readonly x = rubyX;
  protected readonly retryIcon = rubyRefreshCw;
  protected readonly nameId = uniqueId('ruby-file-name');

  protected readonly state = computed(() => rubyFileState(this.progress(), this.error()));
  protected readonly context = computed<RubyFileItemContext>(() => ({
    $implicit: this.name(),
    size: this.size(),
    progress: this.progress(),
    error: this.error(),
    state: this.state(),
  }));
  protected readonly icon = computed(
    () => ({ error: rubyCircleAlert, uploading: rubyFile, done: rubyCircleCheck })[this.state()],
  );
  protected readonly sizeText = computed(() => formatFileSize(this.size() ?? 0, this.locale()));
  protected readonly percentText = computed(() =>
    rubyNumberFormat(this.locale(), { style: 'percent' }).format(this.progress() ?? 0),
  );

  /**
   * A removed file fades out while its row and the list gap below it fold to nothing, so the rows
   * underneath glide up instead of jumping.
   */
  protected leave(event: AnimationCallbackEvent): void {
    const el = requireElement(event.target, HTMLElement);
    const duration = this.motion.ms(RUBY_DURATION.move);
    if (!isNonZero(duration) || el.offsetHeight < 1) {
      event.animationComplete();
      return;
    }
    const gap = nonZeroOr(parseFloat(getComputedStyle(el.parentElement ?? el).rowGap), 0);
    el.style.overflow = 'clip';
    // A row removed while it still fades in leaves from the opacity it has reached.
    const { opacity } = getComputedStyle(el);
    el.animate(
      [
        { height: `${el.offsetHeight}px`, marginBottom: '0px', opacity },
        { height: '0px', marginBottom: `${-gap}px`, opacity: 0, filter: 'blur(1.2px)' },
      ],
      { duration, easing: RUBY_EASE.io },
    ).finished.then(event.animationComplete, event.animationComplete);
  }
}

/**
 * A list of `ruby-file-item`s that animates its height as files come and go. A flex column, not a
 * grid: a leaving row folds its gap away with a negative margin, which a grid track would clamp.
 * Rows never shrink, so the height tween can't squeeze them and feed the observer.
 */
@Component({
  selector: 'ruby-file-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RubyAnimateHeight],
  host: { class: 'ruby-file-list', role: 'list' },
  template: `<ng-content />`,
  styles: `
    .ruby-file-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }
    .ruby-file-list > * {
      flex: none;
    }
  `,
})
export class RubyFileList {}

export const RubyFileUploadImports = [
  RubyDropzone,
  RubyFileList,
  RubyFileItem,
  RubyFileItemMeta,
  RubyFileItemActions,
] as const;
