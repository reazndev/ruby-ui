import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { type RubyFileRejection, RubyFileUploadImports } from './file-upload';
import { fixtureHost } from '../../fixture-host';
import { RubyLocaleState } from '../foundations/config/locale';
import { RubyMotion } from '../foundations/motion/motion';

// jsdom has no DataTransfer. This one keeps the files in an array, which is all the dropzone reads.
class FakeTransfer {
  readonly list: File[] = [];
  readonly items = { add: (file: File) => this.list.push(file) };
  get files(): File[] {
    return this.list;
  }
}

// Made-up files: a name, a type and a few bytes. Nothing leaves the test.
const file = (name: string, type = 'text/plain', bytes = 4) =>
  new File(['x'.repeat(bytes)], name, { type });

beforeEach(() => {
  vi.stubGlobal('DataTransfer', FakeTransfer);
  TestBed.inject(RubyMotion).setSpeed(0);
});
afterEach(() => vi.unstubAllGlobals());

function drop(target: HTMLElement, files: File[]): void {
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: { files } });
  target.dispatchEvent(event);
}

@Component({
  imports: [ReactiveFormsModule, RubyFileUploadImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-dropzone
      multiple
      accept=".txt"
      [maxFiles]="maxFiles()"
      [validate]="validate"
      [readonly]="readonly()"
      [formControl]="files"
      (selected)="picked.push($event)"
      (rejected)="rejections.push($event)"
    />
  `,
})
class DropzoneHost {
  readonly maxFiles = signal<number | undefined>(undefined);
  readonly readonly = signal(false);
  readonly files = new FormControl<File[]>([], { nonNullable: true });
  readonly picked: Array<FileList | null> = [];
  readonly rejections: RubyFileRejection[][] = [];
  readonly validate = (f: File) => {
    if (f.name.startsWith('broken')) {
      throw new Error('Could not read the file.');
    }
    return f.name.startsWith('empty') ? 'This file is empty.' : null;
  };
}

function setup() {
  const fixture = TestBed.createComponent(DropzoneHost);
  fixture.detectChanges();
  const zone = fixtureHost(fixture).querySelector<HTMLElement>('ruby-dropzone')!;
  return { fixture, host: fixture.componentInstance, zone };
}

it('opens the file dialog on Enter and Space, and not while the form disables it', () => {
  const click = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => undefined);
  const { fixture, host, zone } = setup();
  zone.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  zone.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
  expect(click).toHaveBeenCalledTimes(2);

  host.files.disable();
  fixture.detectChanges();
  expect(zone.getAttribute('tabindex')).toBe('-1');
  expect(zone.getAttribute('aria-disabled')).toBe('true');
  zone.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  expect(click).toHaveBeenCalledTimes(2);
  click.mockRestore();
});

it('adds dropped files to the form value and keeps the files already there', () => {
  const { host, zone } = setup();
  const first = file('a.txt');
  host.files.setValue([first]);
  drop(zone, [file('b.txt')]);
  expect(host.files.value.map((f) => f.name)).toEqual(['a.txt', 'b.txt']);
  expect(host.files.dirty).toBe(true);
  expect(host.picked).toHaveLength(1);
});

it('rejects files past maxFiles with the count reason', async () => {
  const { fixture, host, zone } = setup();
  host.maxFiles.set(3);
  fixture.detectChanges();
  host.files.setValue([file('a.txt'), file('b.txt')]);
  drop(zone, [file('c.txt'), file('d.txt'), file('e.txt')]);
  await Promise.resolve();

  expect(host.files.value.map((f) => f.name)).toEqual(['a.txt', 'b.txt', 'c.txt']);
  expect(Array.from(host.picked[0] ?? [], (f) => f.name)).toEqual(['c.txt']);
  expect(host.rejections).toHaveLength(1);
  expect(host.rejections[0].map((r) => [r.file.name, r.reasons])).toEqual([
    ['d.txt', ['count']],
    ['e.txt', ['count']],
  ]);
});

it('takes nothing once the limit is reached, until the value shrinks', async () => {
  const { fixture, host, zone } = setup();
  host.maxFiles.set(1);
  fixture.detectChanges();
  drop(zone, [file('a.txt')]);
  drop(zone, [file('b.txt')]);
  await Promise.resolve();
  expect(host.files.value.map((f) => f.name)).toEqual(['a.txt']);
  expect(host.rejections.flat().map((r) => r.file.name)).toEqual(['b.txt']);

  host.files.setValue([]);
  drop(zone, [file('b.txt')]);
  expect(host.files.value.map((f) => f.name)).toEqual(['b.txt']);
});

it('reports custom and built-in rejections of one drop in a single event', async () => {
  const { host, zone } = setup();
  drop(zone, [file('ok.txt'), file('empty.txt'), file('photo.png', 'image/png')]);
  await Promise.resolve();

  expect(host.files.value.map((f) => f.name)).toEqual(['ok.txt']);
  expect(host.rejections).toHaveLength(1);
  expect(host.rejections[0].map((r) => [r.file.name, r.reasons, r.errors])).toEqual([
    ['photo.png', ['type'], []],
    ['empty.txt', [], ['This file is empty.']],
  ]);
});

it('emits custom rejections alone when no built-in rule failed', async () => {
  const { host, zone } = setup();
  drop(zone, [file('empty.txt')]);
  expect(host.rejections).toHaveLength(0);
  await Promise.resolve();
  expect(host.rejections).toHaveLength(1);
  expect(host.picked).toHaveLength(0);
  expect(host.files.value).toEqual([]);
});

it('rejects only the file whose validator throws and checks the rest', async () => {
  const { host, zone } = setup();
  drop(zone, [file('broken.txt'), file('ok.txt')]);
  await Promise.resolve();

  expect(host.files.value.map((f) => f.name)).toEqual(['ok.txt']);
  expect(host.rejections[0].map((r) => [r.file.name, r.errors])).toEqual([
    ['broken.txt', ['Could not read the file.']],
  ]);
});

it('stays focusable but takes no picks, drops or pastes while read only', async () => {
  const click = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => undefined);
  const { fixture, host, zone } = setup();
  host.readonly.set(true);
  fixture.detectChanges();

  expect(zone.getAttribute('tabindex')).toBe('0');
  expect(zone.hasAttribute('aria-disabled')).toBe(false);
  zone.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  zone.click();
  expect(click).not.toHaveBeenCalled();

  const over = new Event('dragover', { bubbles: true, cancelable: true });
  Object.defineProperty(over, 'dataTransfer', { value: { dropEffect: 'copy' } });
  zone.dispatchEvent(over);
  expect(over.defaultPrevented).toBe(true);

  drop(zone, [file('a.txt'), file('photo.png', 'image/png')]);
  await Promise.resolve();
  expect(host.picked).toHaveLength(0);
  expect(host.rejections).toHaveLength(0);

  host.files.setValue([file('b.txt')]);
  expect(host.files.value.map((f) => f.name)).toEqual(['b.txt']);
  click.mockRestore();
});

it('marks the form touched when focus leaves', () => {
  const { host, zone } = setup();
  zone.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  expect(host.files.touched).toBe(true);
});

@Component({
  imports: [RubyFileUploadImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-file-item
      name="report.pdf"
      [size]="2048"
      [progress]="progress()"
      [error]="error()"
      [retryable]="retryable()"
      (retry)="retries = retries + 1"
    >
      @if (custom()) {
        <ng-template
          rubyFileItemMeta
          let-name
          let-state="state"
          >{{ name }} is {{ state }}</ng-template
        >
        <ng-template rubyFileItemActions>
          <button class="preview">Preview</button>
        </ng-template>
      }
    </ruby-file-item>
  `,
})
class ItemHost {
  readonly progress = signal<number | null>(null);
  readonly error = signal<string | null>(null);
  readonly retryable = signal(false);
  readonly custom = signal(false);
  retries = 0;
}

function item() {
  const fixture = TestBed.createComponent(ItemHost);
  fixture.detectChanges();
  const root = fixtureHost(fixture);
  return {
    fixture,
    host: fixture.componentInstance,
    root,
    retry: () => root.querySelector<HTMLButtonElement>('.ruby-file-retry'),
    meta: () => root.querySelector('.ruby-file-meta')!.textContent.trim(),
  };
}

it('shows a retry button only for a retryable item with an error', () => {
  const { fixture, host, retry } = item();
  host.error.set('Upload failed');
  fixture.detectChanges();
  expect(retry()).toBeNull();

  host.retryable.set(true);
  fixture.detectChanges();
  const button = retry()!;
  expect(button.getAttribute('aria-label')).toBe('Retry');
  const nameId = button.getAttribute('aria-describedby')!;
  expect(fixtureHost(fixture).querySelector(`#${nameId}`)!.textContent).toBe('report.pdf');
  button.click();
  expect(host.retries).toBe(1);

  host.error.set(null);
  fixture.detectChanges();
  expect(retry()).toBeNull();
});

it('formats size and percent in the live locale', () => {
  const { fixture, host, meta } = item();
  expect(meta()).toBe('2 kB');
  host.progress.set(0.4);
  fixture.detectChanges();
  expect(meta()).toBe('40%');

  TestBed.inject(RubyLocaleState).locale.set('de');
  fixture.detectChanges();
  expect(meta()).toMatch(/^40\s%$/);
});

it('renders your meta and actions templates with the item context', () => {
  const { fixture, host, root, meta } = item();
  host.custom.set(true);
  host.progress.set(0.5);
  fixture.detectChanges();
  expect(meta()).toBe('report.pdf is uploading');
  const preview = root.querySelector('.ruby-file > .preview');
  expect(preview).not.toBeNull();
  expect(preview!.nextElementSibling!.classList).toContain('ruby-file-remove');
});
