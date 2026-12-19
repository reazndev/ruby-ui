import {
  type AnimationCallbackEvent,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  isDevMode,
  LOCALE_ID,
  numberAttribute,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import {
  type NgpFileRejection,
  ngpFileUpload,
  provideFileUploadState,
} from 'ng-primitives/file-upload';

import { RubyIconButton } from '../actions/button';
import { RubyAnimateHeight } from '../effects/animate-height';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { isNonZero, nonZeroOr } from '../foundations/numeric';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { nonEmpty } from '../foundations/text';
import { rubyCircleAlert, rubyCircleCheck, rubyFile, RubyIcon, rubyUpload, rubyX } from '../icons';
import { injectRubyLabels } from '../services/labels';

/**
 * - `well`: a large −1 well with an icon and a line of text.
 * - `row`: a field-height −1 row, for tight forms.
 */
export type RubyDropzoneVariant = 'well' | 'row';

/**
 * Where files are dropped, pasted or picked (ng-primitives file-upload). A −1 well that shows a
 * dashed ring along its shape while files are dragged over it. Click, Enter or
 * Space opens the file dialog.
 *
 *   <ruby-dropzone multiple accept="image/*" (selected)="add($event)" />
 *
 * Projected content replaces the default icon and label.
 */
@Component({
  selector: 'ruby-dropzone',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideFileUploadState()],
  hostDirectives: [RubyShape],
  host: {
    class: 'ruby-dropzone',
    'data-layer': '-1',
    role: 'button',
    '[attr.tabindex]': 'disabled() ? -1 : 0',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.data-variant]': 'variant()',
    '(keydown.enter)': 'open($event)',
    '(keydown.space)': 'open($event)',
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
export class RubyDropzone {
  private readonly t = injectRubyLabels();
  /** Accepted types for the dialog and drops: `image/*`, `.pdf`, or a list. */
  readonly accept = input<string | string[]>();
  private readonly fileTypes = computed(() => {
    const types = this.accept();
    return typeof types === 'string' ? types.split(',').map((type) => type.trim()) : types;
  });
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Largest accepted file in bytes. */
  readonly maxFileSize = input<number | undefined, unknown>(undefined, {
    transform: (value) => {
      if (value == null) {
        return undefined;
      }
      const bytes = numberAttribute(value);
      if (Number.isFinite(bytes) && bytes >= 0) {
        return bytes;
      }
      if (isDevMode()) {
        // oxlint-disable-next-line no-console -- Warn library consumers about invalid configuration only in Angular development mode.
        console.warn('ruby-dropzone expects maxFileSize in bytes. The size limit is off.');
      }
      return undefined;
    },
  });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly variant = input<RubyDropzoneVariant>('well');
  readonly label = input(this.t.dropFiles);
  readonly selected = output<FileList | null>();
  readonly rejected = output<NgpFileRejection[]>();

  protected readonly uploadIcon = rubyUpload;

  private readonly upload = ngpFileUpload({
    fileTypes: this.fileTypes,
    multiple: this.multiple,
    maxFileSize: this.maxFileSize,
    disabled: this.disabled,
    dragAndDrop: signal(true),
    paste: signal('host' as const),
    onSelected: (files) => this.selected.emit(files),
    onRejectedFiles: (rejections) => this.rejected.emit(rejections),
  });

  protected open(event: Event): void {
    event.preventDefault();
    this.upload.showFileDialog();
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
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: units[exp],
    unitDisplay: 'short',
    maximumFractionDigits: exp > 1 ? 1 : 0,
  }).format(bytes / 1000 ** exp);
}

/**
 * One file in an upload list: name, size and progress, and a remove button. `progress` runs from
 * 0 to 1; at 1 (or when left out) the file is done and its icon morphs into a check.
 *
 *   <ruby-file-item name="brief.pdf" [size]="file.size" [progress]="0.4" (remove)="drop(file)" />
 */
@Component({
  selector: 'ruby-file-item',
  imports: [RubyIcon, RubyIconButton, RubyShape, RubyLayer],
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
            [title]="name()"
            >{{ name() }}</span
          >
          <span class="ruby-file-meta">
            @if (error(); as e) {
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
  readonly remove = output<void>();

  private readonly locale = inject(LOCALE_ID);
  private readonly motion = inject(RubyMotion);
  protected readonly x = rubyX;

  protected readonly state = computed(() => {
    const p = this.progress();
    if (nonEmpty(this.error()) !== undefined) {
      return 'error';
    }
    if (p !== null && p < 1) {
      return 'uploading';
    }
    return 'done';
  });
  protected readonly icon = computed(
    () => ({ error: rubyCircleAlert, uploading: rubyFile, done: rubyCircleCheck })[this.state()],
  );
  protected readonly sizeText = computed(() => formatFileSize(this.size() ?? 0, this.locale));
  protected readonly percentText = computed(() =>
    new Intl.NumberFormat(this.locale, { style: 'percent' }).format(this.progress() ?? 0),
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
    el.animate(
      [
        { height: `${el.offsetHeight}px`, marginBottom: '0px', opacity: 1 },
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

export const RubyFileUploadImports = [RubyDropzone, RubyFileList, RubyFileItem] as const;
