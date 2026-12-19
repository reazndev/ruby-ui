---
name: File upload
group: Form controls
classes: [RubyDropzone, RubyFileList, RubyFileItem]
selectors: [ruby-dropzone, ruby-file-list, ruby-file-item]
showcase: /file-upload
summary: Take files by drop, paste or picker, and list each one with progress, size, errors and remove
layer: −1 (dropzone well and file rows)
related: [progress, inline-alert, button, field]
---

# File upload

## Example structure

```text
ruby-dropzone
ruby-file-list
  ruby-file-item
```

A `ruby-dropzone` well that picks or receives files and emits them, plus a `ruby-file-list` of
`ruby-file-item` rows that you fill in and drive with progress and errors.

## Use it when / not when

- Use it when the user attaches one or more files to a form or a page: documents, images, a
  recording.
- A link or a typed file name: [field](field.md).
- A plain pick of one file from a button: [button](button.md) is enough, with no list to show.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyFileUploadImports } from '@reazndev/ruby-ui/fields';
import type { NgpFileRejection } from 'ng-primitives/file-upload';
// imports: [RubyFileUploadImports]

private nextId = 0;
readonly files = signal<{ id: number; name: string; size: number; error?: string }[]>([]);

add(list: FileList | null) {
  const rows = Array.from(list ?? [], ({ name, size }) => ({ id: this.nextId++, name, size }));
  this.files.update((files) => [...files, ...rows]);
}

reject(items: NgpFileRejection[]) {
  const rows = items.map(({ file, reasons }) => ({
    id: this.nextId++, name: file.name, size: file.size, error: reasons.join(', '),
  }));
  this.files.update((files) => [...files, ...rows]);
}

remove(id: number) {
  this.files.update((files) => files.filter((file) => file.id !== id));
}
```

```html
<ruby-dropzone multiple accept="image/*" (selected)="add($event)" (rejected)="reject($event)" />

<ruby-file-list>
  @for (f of files(); track f.id) {
    <ruby-file-item [name]="f.name" [size]="f.size" [error]="f.error ?? null" (remove)="remove(f.id)" />
  }
</ruby-file-list>
```

The dropzone keeps no files. `selected` emits what was dropped or picked; your code adds those to
the list and runs the upload.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-dropzone` (RubyDropzone) | `accept: string \| string[] = –`<br>`multiple: boolean = false`<br>`maxFileSize: number \| undefined = undefined`<br>`disabled: boolean = false`<br>`variant: 'well' \| 'row' = 'well'`<br>`label: string = 'Drop files or browse'`<br>`(selected): FileList \| null`<br>`(rejected): NgpFileRejection[]` |
| `ruby-file-list` (RubyFileList) | – |
| `ruby-file-item` (RubyFileItem) | `name: string = required`<br>`size: number = –`<br>`progress: number \| null = null`<br>`error: string \| null = null`<br>`(remove): void` |
<!-- api:end -->

## Options

| Dropzone `variant` | Look | Use it for |
|---|---|---|
| `well` (default) | A −1 well with an icon and the label, at least 148px tall | The main upload area of a form or page |
| `row` | A field-height −1 row | Dense forms, and a secondary "attach" next to other fields |

- `accept`: a string (`"image/*, .pdf"`) or an array of types. It filters the file dialog and drops.
- `multiple`: allow more than one file per pick or drop.
- `maxFileSize`: the largest file in bytes; larger ones go to `(rejected)`.
- `label`: the text under the icon. Projected content replaces the icon and label.
- `size` on a file item is in bytes and shows as "4.2 MB". `progress` runs from 0 to 1; `null`
  or 1 means done.
- `error` replaces the size with a message and turns the row red.

## Patterns

Use `[progress]` for a fraction between zero and one as each upload advances.

```html
<ruby-dropzone multiple maxFileSize="5000000" (selected)="add($event)" (rejected)="reject($event)" />

<!-- Your own words in the zone -->
<ruby-dropzone>
  <span>Drop a PDF contract here</span>
</ruby-dropzone>
```

## Design advice

- The dropzone does not state limits by itself. Say the accepted types and the size in the label
  or a hint. Use `accept` and `maxFileSize` for client-side feedback.
- Use `well` when the upload is the task; use `row` in a dense form.
- Show an error on the file's row with `error`. Keep the failed row in the list so the user can
  remove it.

## Accessibility and motion

- The dropzone is a focusable `role="button"`. Enter and Space open the file dialog, as a click does.
- Drag-and-drop, paste and picking come from ng-primitives' file upload.
- The list is a `role="list"` and each row a `listitem`. The remove button is labelled "Remove" plus
  the file name.
- The caller provides the words for the zone. Projected content must still say what it is for.
- Pressing the dropzone scales the label and icon with the well.
- While files are dragged over the well, a dashed ring follows its shape and the icon
  lifts. A removed row fades and folds away so rows below glide up. Progress fills the bar under
  the name; once the file is done or fails, the bar flattens and its row folds away. Timings follow
  the global speed.
- A name too long for the row fades out at the end.
- The component does not announce added files. Use the announcer service if the result matters
  to users who cannot see the list.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-file-upload-height` | Minimum height of the dropzone | 148px, row 44px |
| `--ruby-file-upload-padding` | Dropzone padding (row: left and right) | 24px, row 18px |
| `--ruby-file-upload-gap` | Space between icon and text | 8px, row 10px |
| `--ruby-file-upload-radius` | Corner radius of the dropzone | `--r-card` (20px), row `--r` (pill) |
| `--ruby-file-upload-font-size` | Dropzone text size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Paste files while the dropzone has focus. The same type and size filters apply to pastes and drops.
- Pass a byte count such as `5000000` to `maxFileSize`. A value like `5MB` leaves the limit off and logs a development warning.
- Check size and contents on the server before storing or serving files. A browser MIME type or extension can be wrong.
  The `image/*` filter accepts SVG, which can contain active content. Skip SVG when the app cannot handle it safely.
- Negative sizes hide the size label. Large files display in terabytes.

- The dropzone holds no files and uploads nothing. `selected` fires once per drop, paste or pick; add the
  files to your own list.
- `progress` of `null` means done, and a progress of `1` also means done. Set `progress` to a
  number below 1 only while the upload runs.
- `error` on a file item turns it red and hides its size. Set it to `null` to clear it.
- `accept` as a single string is split on commas, so `"image/*, .pdf"` is two types.

## Complete example

```ts
import { Component, input, signal, effect } from '@angular/core';
import { RubyFileUploadImports, type RubyDropzoneVariant } from '@reazndev/ruby-ui/fields';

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

@Component({
  selector: 'sc-upload-demo',
  imports: [RubyFileUploadImports],
  styles: `
    :host {
      display: grid;
      gap: 12px;
      width: 100%;
      max-width: 360px;
    }
  `,
  templateUrl: './example.html',
})
export class UploadDemo {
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
  selector: 'app-example',
  imports: [UploadDemo],
  template: '<sc-upload-demo variant="well" />\n\n<sc-upload-demo variant="row" />',
})
export class Example {}
```

```html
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
```
