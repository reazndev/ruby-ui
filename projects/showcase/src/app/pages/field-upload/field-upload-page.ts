import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  RubyDropzone,
  type RubyDropzoneVariant,
  RubyFileItem,
  RubyFileList,
} from '@reazndev/ruby-ui/fields';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

interface DemoFile {
  id: number;
  name: string;
  size: number;
  progress: number | null;
  error: string | null;
}

let uid = 0;
const seed = (): DemoFile[] => [
  { id: ++uid, name: 'brand-guidelines.pdf', size: 4_200_000, progress: null, error: null },
  { id: ++uid, name: 'hero-shot@2x.png', size: 1_860_000, progress: 0.42, error: null },
  { id: ++uid, name: 'recording.mov', size: 812_000_000, progress: null, error: 'Over 500 MB' },
];

/** A dropzone plus a file list whose uploads advance on a timer (demo data). */
@Component({
  selector: 'sc-upload-demo',
  imports: [RubyDropzone, RubyFileItem, RubyFileList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-dropzone
      [variant]="variant()"
      [multiple]="multiple()"
      [disabled]="disabled()"
      (selected)="add($event)"
    />
    <ruby-file-list>
      @for (f of files(); track f.id) {
        <ruby-file-item
          [name]="f.name"
          [size]="f.size"
          [progress]="f.progress"
          [error]="f.error"
          (remove)="remove(f.id)"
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
  readonly multiple = input(true);
  readonly disabled = input(false);
  protected readonly files = signal(seed());

  constructor() {
    effect((onCleanup) => {
      if (!this.files().some((file) => file.progress !== null && file.progress < 1)) {
        return;
      }
      const timer = setTimeout(() => this.tick(), 160);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected add(list: FileList | null): void {
    const added = [...(list ?? [])].map((f) => ({
      id: ++uid,
      name: f.name,
      size: f.size,
      progress: 0,
      error: null,
    }));
    this.files.update((files) => [...files, ...added]);
  }

  protected remove(id: number): void {
    this.files.update((files) => files.filter((f) => f.id !== id));
  }

  private tick(): void {
    this.files.update((files) =>
      files.map((f) =>
        f.progress === null || f.progress >= 1
          ? f
          : { ...f, progress: Math.min(1, f.progress + 0.04 + Math.random() * 0.05) },
      ),
    );
  }
}

@Component({
  selector: 'sc-field-upload-page',
  imports: [SC_KIT, UploadDemo, RubyDropzone, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .col {
      width: 100%;
      max-width: 360px;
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
          maxBytes: maxBytes(),
          disabled: disabled(),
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
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-dropzone
            class="col"
            [variant]="variant()"
            [multiple]="multiple()"
            [maxFileSize]="maxBytes()"
            [disabled]="disabled()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
})
export class FieldUploadPage {
  protected readonly variantOptions = pickOptions<RubyDropzoneVariant>(['well', 'row']);
  protected readonly variant = signal<RubyDropzoneVariant>('well');
  protected readonly multiple = signal(true);
  protected readonly disabled = signal(false);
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
