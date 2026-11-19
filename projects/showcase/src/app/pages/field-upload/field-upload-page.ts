import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, signal } from '@angular/core';
import { RuDropzone, RuFileItem, RuFileList } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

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
  imports: [RuDropzone, RuFileItem, RuFileList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'tile') {
      <ru-file-list variant="tile">
        <ru-dropzone variant="tile" multiple label="Add files" (selected)="add($event)" />
        @for (f of files(); track f.id) {
          <ru-file-item variant="tile" [name]="f.name" [size]="f.size" [progress]="f.progress" [error]="f.error" (remove)="remove(f.id)" />
        }
      </ru-file-list>
    } @else {
      <ru-dropzone [variant]="variant()" multiple (selected)="add($event)" />
      <ru-file-list>
        @for (f of files(); track f.id) {
          <ru-file-item [name]="f.name" [size]="f.size" [progress]="f.progress" [error]="f.error" (remove)="remove(f.id)" />
        }
      </ru-file-list>
    }
  `,
  styles: `:host { display: grid; gap: 12px; width: 100%; max-width: 360px; }`,
})
export class UploadDemo {
  readonly variant = input<'well' | 'row' | 'tile'>('well');
  protected readonly files = signal(seed());

  constructor() {
    const timer = setInterval(() => this.tick(), 160);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected add(list: FileList | null): void {
    const added = [...(list ?? [])].map((f) => ({ id: ++uid, name: f.name, size: f.size, progress: 0, error: null }));
    this.files.update((files) => [...files, ...added]);
  }

  protected remove(id: number): void {
    this.files.update((files) => files.filter((f) => f.id !== id));
  }

  private tick(): void {
    this.files.update((files) =>
      files.map((f) => (f.progress === null || f.progress >= 1 ? f : { ...f, progress: Math.min(1, f.progress + 0.04 + Math.random() * 0.05) })),
    );
  }
}

@Component({
  selector: 'sc-field-upload-page',
  imports: [SC_KIT, UploadDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="File upload" lede="Drop, paste or pick. A −2 well that rises while files hover it.">
      <sc-versions>
        <sc-version name="A" label="Well and rows">
          <sc-upload-demo variant="well" />
        </sc-version>
        <sc-version name="B" label="Compact row">
          <sc-upload-demo variant="row" />
        </sc-version>
        <sc-version name="C" label="Notched tiles">
          <sc-upload-demo variant="tile" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
})
export class FieldUploadPage {}
