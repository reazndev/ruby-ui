import {
  AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { NgpFileRejection, ngpFileUpload, provideFileUploadState } from 'ng-primitives/file-upload';
import { RuIconButton } from '../actions/button';
import { RuAnimateHeight } from '../effects/animate-height';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon, ruCircleAlert, ruCircleCheck, ruFile, ruUpload, ruX } from '../icons';

/**
 * - `well`: a large −1 well with an icon and a line of text.
 * - `row`: a field-height −1 row, for tight forms.
 */
export type RuDropzoneVariant = 'well' | 'row';

/**
 * Where files are dropped, pasted or picked (ng-primitives file-upload). A −1 well that shows a
 * dashed ring along its shape while files are dragged over it. Click, Enter or
 * Space opens the file dialog.
 *
 *   <ru-dropzone multiple accept="image/*" (selected)="add($event)" />
 *
 * Projected content replaces the default icon and label.
 */
@Component({
  selector: 'ru-dropzone',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideFileUploadState()],
  hostDirectives: [RuShape],
  host: {
    class: 'ru-dropzone',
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
      <ru-icon class="ru-dropzone-icon" [icon]="uploadIcon" />
      <span class="ru-dropzone-label">{{ label() }}</span>
    </ng-content>
  `,
  styleUrl: './dropzone.scss',
})
export class RuDropzone {
  /** Accepted types for the dialog and drops: `image/*`, `.pdf`, or a list. */
  readonly accept = input<string[] | undefined, string | string[] | undefined>(undefined, {
    transform: (v) => (typeof v === 'string' ? v.split(',').map((t) => t.trim()) : v),
  });
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Largest accepted file in bytes. */
  readonly maxFileSize = input<number | undefined, unknown>(undefined, { transform: (v) => (v == null ? undefined : numberAttribute(v)) });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly variant = input<RuDropzoneVariant>('well');
  readonly label = input('Drop files or browse');
  readonly selected = output<FileList | null>();
  readonly rejected = output<NgpFileRejection[]>();

  protected readonly uploadIcon = ruUpload;

  private readonly upload = ngpFileUpload({
    fileTypes: this.accept,
    multiple: this.multiple,
    maxFileSize: this.maxFileSize,
    disabled: this.disabled,
    dragAndDrop: signal(true),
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
  const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte'] as const;
  const exp = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log(bytes || 1) / Math.log(1000))));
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
 *   <ru-file-item name="brief.pdf" [size]="file.size" [progress]="0.4" (remove)="drop(file)" />
 */
@Component({
  selector: 'ru-file-item',
  imports: [RuIcon, RuIconButton, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-file-item',
    role: 'listitem',
    '[attr.data-state]': 'state()',
    '(animate.leave)': 'leave($event)',
  },
  template: `
    <div class="ru-file" ruShape ruLayer="-1">
      <ru-icon class="ru-file-icon" [icon]="icon()" morph="spring" />
      <span class="ru-file-main">
        <span class="ru-file-line">
          <span class="ru-file-name" [title]="name()">{{ name() }}</span>
          <span class="ru-file-meta">
            @if (error(); as e) {
              {{ e }}
            } @else if (state() === 'uploading') {
              {{ percentText() }}
            } @else if (size() !== undefined) {
              {{ sizeText() }}
            }
          </span>
        </span>
        <span class="ru-file-fold">
          <span class="ru-file-bar" [style.--p]="progress() ?? 1" aria-hidden="true"></span>
        </span>
      </span>
      <button
        ruIconButton
        class="ru-file-remove"
        size="sm"
        round
        variant="ghost"
        [icon]="x"
        [aria-label]="'Remove ' + name()"
        (click)="remove.emit()"
      ></button>
    </div>
  `,
  styleUrl: './file-item.scss',
})
export class RuFileItem {
  readonly name = input.required<string>();
  /** Size in bytes. */
  readonly size = input<number>();
  /** Upload progress from 0 to 1; left out = done. */
  readonly progress = input<number | null>(null);
  /** An error message; shows instead of the size and turns the item red. */
  readonly error = input<string | null>(null);
  readonly remove = output<void>();

  private readonly locale = inject(LOCALE_ID);
  private readonly motion = inject(RuMotion);
  protected readonly x = ruX;

  /**
   * A removed file fades out while its row and the list gap below it fold to nothing, so the rows
   * underneath glide up instead of jumping.
   */
  protected leave(event: AnimationCallbackEvent): void {
    const el = event.target as HTMLElement;
    const duration = this.motion.ms(RU_DURATION.move);
    if (!duration || el.offsetHeight < 1) return event.animationComplete();
    const gap = parseFloat(getComputedStyle(el.parentElement ?? el).rowGap) || 0;
    el.style.overflow = 'clip';
    el.animate(
      [
        { height: `${el.offsetHeight}px`, marginBottom: '0px', opacity: 1 },
        { height: '0px', marginBottom: `${-gap}px`, opacity: 0, filter: 'blur(1.2px)' },
      ],
      { duration, easing: RU_EASE.io },
    ).finished.then(event.animationComplete, event.animationComplete);
  }

  protected readonly state = computed(() => {
    const p = this.progress();
    return this.error() ? 'error' : p !== null && p < 1 ? 'uploading' : 'done';
  });
  protected readonly icon = computed(() => ({ error: ruCircleAlert, uploading: ruFile, done: ruCircleCheck })[this.state()]);
  protected readonly sizeText = computed(() => formatFileSize(this.size() ?? 0, this.locale));
  protected readonly percentText = computed(() => new Intl.NumberFormat(this.locale, { style: 'percent' }).format(this.progress() ?? 0));
}

/**
 * A list of `ru-file-item`s that animates its height as files come and go. A flex column, not a
 * grid: a leaving row folds its gap away with a negative margin, which a grid track would clamp.
 * Rows never shrink, so the height tween can't squeeze them and feed the observer.
 */
@Component({
  selector: 'ru-file-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RuAnimateHeight],
  host: { class: 'ru-file-list', role: 'list' },
  template: `<ng-content />`,
  styles: `.ru-file-list { display: flex; flex-direction: column; gap: 8px; min-width: 0; } .ru-file-list > * { flex: none; }`,
})
export class RuFileList {}
