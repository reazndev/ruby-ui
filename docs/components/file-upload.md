---
name: File upload
group: Form controls
classes: [RubyDropzone, RubyFileList, RubyFileItem, RubyFileItemMeta, RubyFileItemActions]
selectors: [ruby-dropzone, ruby-file-list, ruby-file-item, ng-template[rubyFileItemMeta], ng-template[rubyFileItemActions]]
showcase: /file-upload
summary: Take files by drop, paste or picker, with limits, your own checks and form binding, and list each one with progress, size, errors, retry and remove
layer: −1 (dropzone well and file rows)
related: [progress, inline-alert, button, field]
---

# File upload

A `ruby-dropzone` [well](../terms.md#well) that picks or receives files and emits them, plus a `ruby-file-list` of
`ruby-file-item` rows that you fill in and drive with progress and errors.

## Use it when / not when

- Use it when the user attaches one or more files to a form or a page: documents, images, a
  recording.
- A link or a typed file name: [field](field.md).
- A plain pick of one file from a button: [button](button.md) is enough, with no list to show.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyFileUploadImports } from '@reazndev/ruby-ui/file-upload';
import type { NgpFileRejection } from 'ng-primitives/file-upload';
// imports: [RubyFileUploadImports]

private nextId = 0;
readonly files = signal<{ id: number; name: string; size: number; error?: string }[]>([]);

add(list: FileList | null) {
  const rows = Array.from(list ?? [], ({ name, size }) => ({ id: this.nextId++, name, size }));
  this.files.update((files) => files.concat(rows));
}

reject(items: NgpFileRejection[]) {
  const rows = items.map(({ file, reasons }) => ({
    id: this.nextId++, name: file.name, size: file.size, error: reasons.join(', '),
  }));
  this.files.update((files) => files.concat(rows));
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

The dropzone uploads nothing. `selected` emits what was dropped or picked; your code adds those to
the list and runs the upload. The dropzone also adds the accepted files to its `value`, which a form
can bind (see [In a form](#in-a-form)).

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-dropzone` (RubyDropzone) | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`accept: string \| string[] = –`<br>`multiple: boolean = false`<br>`maxFileSize: number \| undefined = undefined`<br>`maxFiles: number \| undefined = undefined`<br>`validate: RubyFileValidator = –`<br>`variant: 'well' \| 'row' = 'well'`<br>`label: string = 'Drop files or browse'`<br>`[(value)]: File[] = []`<br>`(selected): FileList \| null`<br>`(rejected): RubyFileRejection[]` |
| `ruby-file-list` (RubyFileList) | – |
| `ruby-file-item` (RubyFileItem) | `name: string = required`<br>`size: number = –`<br>`progress: number \| null = null`<br>`error: string \| null = null`<br>`retryable: boolean = false`<br>`(remove): void`<br>`(retry): void` |
| `ng-template[rubyFileItemMeta]` (RubyFileItemMeta) | – |
| `ng-template[rubyFileItemActions]` (RubyFileItemActions) | – |
<!-- api:end -->

## Options

| Dropzone `variant` | Look | Use it for |
|---|---|---|
| `well` (default) | A −1 well with an icon and the label, at least 148px tall | The main upload area of a form or page |
| `row` | A field-height −1 row | Dense forms, and a secondary "attach" next to other fields |

- `accept`: a string (`"image/*, .pdf"`) or an array of types. It filters the file dialog and drops.
- `multiple`: allow more than one file per pick or drop.
- `maxFileSize`: the largest file in bytes; larger ones go to `(rejected)`.
- `maxFiles`: with `multiple`, the most files `value` may hold. Files past the limit go to
  `(rejected)` with the reason `count`.
- `validate`: your own check, `(file: File) => string | null`. Return a message to reject the file.
  It runs after the type and size checks, and its message lands in the rejection's `errors`. If it
  throws, only that file is rejected, with the error's message in `errors`.
- `readonly`: the dropzone keeps focus and its form value, but picks, drops and pastes do nothing
  and emit nothing. Form writes still land.
- `value` (model): the files taken so far. A dropzone without `multiple` holds one file, and a new
  pick replaces it.
- `label`: the text under the icon. Projected content replaces the icon and label.
- `size` on a file item is in bytes and shows as "4.2 MB". To format a size the same way in your own
  text, call `formatFileSize(bytes, locale)` from `@reazndev/ruby-ui/fields`. `progress` runs from 0 to 1; `null`
  or 1 means done.
- `error` replaces the size with a message and turns the row red.
- `retryable` on a file item adds a retry button while it has an `error`. It emits `(retry)`.
- `ng-template rubyFileItemMeta` replaces the size, percent or error after the name.
  `ng-template rubyFileItemActions` adds your own buttons before the remove button. Both receive
  the name as `$implicit` plus `size`, `progress`, `error` and `state` (`uploading`, `done` or
  `error`).

## Patterns

Use `[progress]` for a fraction between zero and one as each upload advances.

```html
<ruby-dropzone multiple maxFileSize="5000000" (selected)="add($event)" (rejected)="reject($event)" />

<!-- A failed upload the user can try again -->
<ruby-file-item [name]="f.name" [error]="f.error" retryable (retry)="upload(f)" (remove)="remove(f.id)" />

<!-- Your own text after the name, and a preview button before remove -->
<ruby-file-item [name]="f.name" [progress]="f.progress" (remove)="remove(f.id)">
  <ng-template rubyFileItemMeta let-state="state">{{ state === 'done' ? 'Scanned' : 'Scanning' }}</ng-template>
  <ng-template rubyFileItemActions>
    <button rubyIconButton size="sm" round variant="ghost" [icon]="rubyEye" aria-label="Preview" (click)="preview(f)"></button>
  </ng-template>
</ruby-file-item>

<!-- Your own words in the zone -->
<ruby-dropzone>
  <span>Drop a PDF contract here</span>
</ruby-dropzone>
```

### In a form

The dropzone is a form control: bind `[(value)]`, a signal form field, `[formControl]` or
`ngModel`. The value is a `File[]`. Each drop or pick adds to it, and the form hears the change.
Remove a file by writing a shorter list. `maxFiles` counts the files in the value, so a limit frees
up as files are removed.

```ts
readonly files = new FormControl<File[]>([], { nonNullable: true });
readonly notEmpty = (file: File) => (file.size === 0 ? 'This file is empty.' : null);

remove(file: File) {
  this.files.setValue(this.files.value.filter((f) => f !== file));
}
```

```html
<ruby-dropzone multiple maxFiles="3" accept=".pdf" [validate]="notEmpty" [formControl]="files" (rejected)="reject($event)" />

<ruby-file-list>
  @for (f of files.value; track f) {
    <ruby-file-item [name]="f.name" [size]="f.size" (remove)="remove(f)" />
  }
</ruby-file-list>
```

Disabling the form control disables the dropzone, and focus leaving it marks the control touched.

### Require a file

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
// imports: [ReactiveFormsModule, RubyFileUploadImports]

readonly contract = new FormControl<File[]>([], { nonNullable: true, validators: Validators.required });
```

```html
<ruby-dropzone accept=".pdf" [formControl]="contract" />
@if (contract.touched && contract.invalid) {
  <p role="alert">Add the signed contract.</p>
}
```

## Design advice

- The dropzone does not state limits by itself. Say the accepted types and the size in the label
  or a hint. Use `accept` and `maxFileSize` for client-side feedback.
- Use `well` when the upload is the task; use `row` in a dense form.
- Show an error on the file's row with `error`. Keep the failed row in the list so the user can
  remove it, or add `retryable` when trying again can help, such as after a network error.
- Say the file limit next to the dropzone when you set `maxFiles`.

## Accessibility and motion

- The dropzone is a focusable `role="button"`. Enter and Space open the file dialog, as a click does.
- Drag-and-drop, paste and picking come from ng-primitives' file upload.
- The list is a `role="list"` and each row a `listitem`. The remove button is labelled "Remove" plus
  the file name. The retry button is labelled "Retry" and described by the file name.
- Bound to a form, the dropzone takes `aria-required` and `aria-invalid` from the control.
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
- `accept`, `maxFileSize`, `maxFiles` and `validate` run in the browser, only on files the user picks, drops or pastes. Values written by a form or a binding skip them, and a user can get past any browser check.
- Check size and contents on the server before storing or serving files. A browser MIME type or extension can be wrong.
  The `image/*` filter accepts SVG, which can contain active content. Skip SVG when the app cannot handle it safely.
- Negative sizes hide the size label. Large files display in terabytes.
- Sizes and percents follow the app's locale, and change with it at runtime.

- The dropzone uploads nothing. `selected` fires once per drop, paste or pick; add the files to your
  own list, or bind `value`.
- Without a binding, `value` still grows with every drop. With `maxFiles`, bind `value` or a form
  control and remove files from it, or the limit fills up and stays full.
- `(rejected)` fires once per drop, paste or pick. When only `validate` or `maxFiles` turned files
  away, it fires a microtask later than `selected`.
- `progress` of `null` means done, and a progress of `1` also means done. Set `progress` to a
  number below 1 only while the upload runs.
- `error` on a file item turns it red and hides its size. Set it to `null` to clear it.
- `accept` as a single string is split on commas, so `"image/*, .pdf"` is two types.
