import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgpFileRejection, ngpFileUpload, provideFileUploadState } from 'ng-primitives/file-upload';
import { RuIconButton } from '../actions/button';
import { RuAnimateHeight } from '../effects/animate-height';
import { RuLayer, RuShape, notchShape } from '../foundations/shape';
import { RuIcon, ruCircleAlert, ruCircleCheck, ruFile, ruPlus, ruUpload, ruX } from '../icons';

/**
 * - `well`: a large −2 well with an icon and a line of text.
 * - `row`: a field-height −2 row, for tight forms.
 * - `tile`: a square −2 tile that sits in a grid of file tiles.
 */
export type RuDropzoneVariant = 'well' | 'row' | 'tile';

/**
 * Where files are dropped, pasted or picked (ng-primitives file-upload). A −2 well that rises to
 * −1 with a dashed ring that follows its shape while files are dragged over it. Click, Enter or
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
    'data-layer': '-2',
    role: 'button',
    '[attr.tabindex]': 'disabled() ? -1 : 0',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-label]': 'variant() === "tile" ? label() : null',
    '[attr.data-variant]': 'variant()',
    '(keydown.enter)': 'open($event)',
    '(keydown.space)': 'open($event)',
  },
  template: `
    <ng-content>
      <ru-icon class="ru-dropzone-icon" [icon]="variant() === 'tile' ? plus : uploadIcon" />
      @if (variant() !== 'tile') {
        <span class="ru-dropzone-label">{{ label() }}</span>
      }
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
  protected readonly plus = ruPlus;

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
 * 0 to 1; at 1 (or when left out) the file is done and its icon morphs into a check. The `tile`
 * variant is a card with a progress ring and the remove button in a notched corner.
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
    '[attr.data-variant]': 'variant()',
    '[attr.data-state]': 'state()',
  },
  template: `
    <div class="ru-file" [ruShape]="variant() === 'tile' ? notch : ''" [ruShapeTarget]="removeButton()" ruLayer="1">
      @if (variant() === 'tile') {
        <span class="ru-file-ring" [style.--p]="progress() ?? 1">
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <circle class="ru-file-ring-track" cx="18" cy="18" r="16" pathLength="1" />
            <circle class="ru-file-ring-fill" cx="18" cy="18" r="16" pathLength="1" />
          </svg>
          <ru-icon [icon]="icon()" morph="spring" />
        </span>
        <span class="ru-file-name" [title]="name()">{{ name() }}</span>
      } @else {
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
          <span class="ru-file-bar" [style.--p]="progress() ?? 1" aria-hidden="true"></span>
        </span>
      }
      <button
        #removeBtn
        ruIconButton
        class="ru-file-remove"
        size="sm"
        round
        [variant]="variant() === 'tile' ? 'secondary' : 'ghost'"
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
  readonly variant = input<'row' | 'tile'>('row');
  readonly remove = output<void>();

  private readonly locale = inject(LOCALE_ID);
  protected readonly removeButton = viewChild.required('removeBtn', { read: ElementRef });
  protected readonly notch = notchShape;
  protected readonly x = ruX;

  protected readonly state = computed(() => {
    const p = this.progress();
    return this.error() ? 'error' : p !== null && p < 1 ? 'uploading' : 'done';
  });
  protected readonly icon = computed(() => ({ error: ruCircleAlert, uploading: ruFile, done: ruCircleCheck })[this.state()]);
  protected readonly sizeText = computed(() => formatFileSize(this.size() ?? 0, this.locale));
  protected readonly percentText = computed(() => new Intl.NumberFormat(this.locale, { style: 'percent' }).format(this.progress() ?? 0));
}

/** A list of `ru-file-item`s that animates its height as files come and go. */
@Component({
  selector: 'ru-file-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RuAnimateHeight],
  host: { class: 'ru-file-list', role: 'list', '[attr.data-variant]': 'variant()' },
  template: `<ng-content />`,
  styles: `
    .ru-file-list { display: grid; gap: 8px; min-width: 0; }
    .ru-file-list[data-variant='tile'] { grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 12px; }
  `,
})
export class RuFileList {
  readonly variant = input<'row' | 'tile'>('row');
}
