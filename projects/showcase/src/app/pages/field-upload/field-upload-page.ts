import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  RubyDropzone,
  type RubyDropzoneVariant,
  RubyFileItem,
  RubyFileList,
  RubyNumberField,
} from '@reazndev/ruby-ui/fields';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

interface DemoFile {
  id: number;
  /** What the dropzone holds, so `maxFiles` counts the listed files. */
  file: File;
  name: string;
  size: number;
  progress: number | null;
  error: string | null;
}

let uid = 0;
const demoFile = (
  file: File,
  size: number,
  progress: number | null,
  error: string | null,
): DemoFile => ({ id: ++uid, file, name: file.name, size, progress, error });
/** Empty stand-ins with the sizes a real upload would list. */
const seed = (): DemoFile[] => [
  demoFile(new File([], 'brand-guidelines.pdf'), 4_200_000, null, null),
  demoFile(new File([], 'hero-shot@2x.png'), 1_860_000, 0.42, null),
  demoFile(new File([], 'recording.mov'), 812_000_000, null, 'Connection lost'),
];

/**
 * The demo's upload queue, standing in for the app's transport: it mirrors the dropzone's value and
 * advances each upload on a timer. Create it in an injection context.
 */
class DemoUploads {
  readonly list = signal(seed());
  readonly files = computed(() => this.list().map((item) => item.file));

  constructor() {
    effect((onCleanup) => {
      if (!this.list().some((item) => item.progress !== null && item.progress < 1)) {
        return;
      }
      const timer = setTimeout(() => this.tick(), 160);
      onCleanup(() => clearTimeout(timer));
    });
  }

  /** Keeps the listed files and queues the new ones, in the dropzone's order. */
  sync(files: File[]): void {
    const listed = new Map(this.list().map((item) => [item.file, item]));
    this.list.set(files.map((file) => listed.get(file) ?? demoFile(file, file.size, 0, null)));
  }

  remove(id: number): void {
    this.list.update((list) => list.filter((item) => item.id !== id));
  }

  retry(id: number): void {
    this.list.update((list) =>
      list.map((item) => (item.id === id ? { ...item, progress: 0, error: null } : item)),
    );
  }

  private tick(): void {
    this.list.update((list) =>
      list.map((item) =>
        item.progress === null || item.progress >= 1
          ? item
          : { ...item, progress: Math.min(1, item.progress + 0.04 + Math.random() * 0.05) },
      ),
    );
  }
}

/** A dropzone plus a file list whose uploads advance on a timer (demo data). */
@Component({
  selector: 'sc-upload-demo',
  imports: [RubyDropzone, RubyFileItem, RubyFileList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-dropzone
      multiple
      [variant]="variant()"
      [value]="uploads.files()"
      (valueChange)="uploads.sync($event)"
    />
    <ruby-file-list>
      @for (f of uploads.list(); track f.id) {
        <ruby-file-item
          [name]="f.name"
          [size]="f.size"
          [progress]="f.progress"
          [error]="f.error"
          (remove)="uploads.remove(f.id)"
        />
      }
    </ruby-file-list>
  `,
  styles: `
    :host {
      display: grid;
      gap: 12px;
      width: 100%;
      max-width: 360px;
    }
  `,
})
class UploadDemo {
  readonly variant = input<RubyDropzoneVariant>('well');
  protected readonly uploads = new DemoUploads();
}

@Component({
  selector: 'sc-field-upload-page',
  imports: [
    SC_KIT,
    UploadDemo,
    RubyDropzone,
    RubyFileItem,
    RubyFileList,
    RubyNumberField,
    RubySwitch,
    RubySelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .col {
      width: 100%;
      max-width: 360px;
    }
    .stack {
      display: grid;
      gap: 12px;
    }
  `,
  template: `
    <sc-page
      title="File upload"
      lede="Drop, paste or pick. A well that marches a dashed ring while files hover it."
    >
      <sc-versions>
        <sc-version
          name="well"
          label="Well and rows, default"
        >
          <sc-upload-demo variant="well" />
        </sc-version>
        <sc-version
          name="row"
          label="Compact row"
        >
          <sc-upload-demo variant="row" />
        </sc-version>
      </sc-versions>
      <sc-section title="Single file">
        <ng-container *rubyLazy>
          <ruby-dropzone
            class="col"
            [multiple]="false"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <ruby-dropzone
            class="col"
            disabled
          />
          <ruby-dropzone
            class="col"
            variant="row"
            disabled
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          variant: variant(),
          multiple: multiple(),
          fileLimit: fileLimit(),
          maxBytes: maxBytes(),
          readonly: readonly(),
          disabled: disabled(),
          retryable: retryable(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'well')"
              aria-label="Look"
          /></label>
          <label class="ctrl"
            >Max size
            <ruby-select
              [options]="sizeOptions"
              [value]="maxFileSize()"
              (valueChange)="maxFileSize.set($event ?? 0)"
              aria-label="Largest file"
          /></label>
          <ruby-switch [(checked)]="multiple">Multiple</ruby-switch>
          @if (multiple()) {
            <label class="ctrl"
              >Maximum files
              <ruby-number-field
                [(value)]="maxFiles"
                [min]="1"
                aria-label="Maximum files"
            /></label>
          }
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="retryable">Retry on error</ruby-switch>
        </div>
        <div
          *rubyLazy
          class="col stack"
        >
          <ruby-dropzone
            [variant]="variant()"
            [multiple]="multiple()"
            [maxFiles]="fileLimit()"
            [maxFileSize]="maxBytes()"
            [readonly]="readonly()"
            [disabled]="disabled()"
            [value]="uploads.files()"
            (valueChange)="uploads.sync($event)"
          />
          <ruby-file-list>
            @for (f of uploads.list(); track f.id) {
              <ruby-file-item
                [name]="f.name"
                [size]="f.size"
                [progress]="f.progress"
                [error]="f.error"
                [retryable]="retryable()"
                (retry)="uploads.retry(f.id)"
                (remove)="uploads.remove(f.id)"
              />
            }
          </ruby-file-list>
        </div>
      </sc-section>
    </sc-page>
  `,
})
export class FieldUploadPage {
  protected readonly variantOptions = pickOptions<RubyDropzoneVariant>(['well', 'row']);
  protected readonly variant = signal<RubyDropzoneVariant>('well');
  protected readonly multiple = signal(true);
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
  protected readonly retryable = signal(false);
  protected readonly uploads = new DemoUploads();
  protected readonly maxFiles = signal<number | null>(null);
  /** A single dropzone holds one file, so the limit applies only with `multiple`. */
  protected readonly fileLimit = computed(() => (this.multiple() ? this.maxFiles() : null));
  /** In bytes; 0 sets no limit. */
  protected readonly maxFileSize = signal(0);
  protected readonly maxBytes = computed(() =>
    this.maxFileSize() > 0 ? this.maxFileSize() : undefined,
  );
  protected readonly sizeOptions: Array<RubyPickOption<number>> = [
    { value: 0, label: 'No limit' },
    { value: 1_000_000, label: '1 MB' },
    { value: 10_000_000, label: '10 MB' },
  ];
}
