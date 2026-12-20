import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, expect, it } from 'vitest';

import { RubyAttachment } from './attachment';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

@Component({
  imports: [RubyAttachment],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-attachment
      [name]="name()"
      [thumbnail]="thumbnail()"
      [progress]="progress()"
      [error]="error()"
      [retryable]="retryable()"
      (retry)="retries = retries + 1"
    />
  `,
})
class AttachmentHost {
  readonly name = signal('notes.md');
  readonly thumbnail = signal<string | null>(null);
  readonly progress = signal<number | null>(null);
  readonly error = signal<string | null>(null);
  readonly retryable = signal(false);
  retries = 0;
}

function setup() {
  const fixture = TestBed.createComponent(AttachmentHost);
  fixture.detectChanges();
  const root = fixtureHost(fixture);
  const update = () => fixture.detectChanges();
  return {
    host: fixture.componentInstance,
    root,
    update,
    chip: () => root.querySelector<HTMLElement>('ruby-chip')!,
    lead: () => root.querySelector<HTMLElement>('[rubyLead]')!,
  };
}

it('keeps the quiet chip with the kind icon by default', () => {
  const { chip, lead, root } = setup();
  expect(chip().getAttribute('data-variant')).toBe('sunken');
  expect(lead().querySelector('ruby-icon')).not.toBeNull();
  expect(root.querySelector('img, ruby-progress, .ruby-attachment-retry')).toBeNull();
});

it('shows a thumbnail once the file is done and a ring while it uploads', () => {
  const { host, lead, update } = setup();
  host.thumbnail.set('blob:preview');
  host.progress.set(0.3);
  update();
  const ring = lead().querySelector('ruby-progress')!;
  expect(ring.getAttribute('role')).toBe('progressbar');
  expect(ring.getAttribute('aria-label')).toBe('notes.md');
  expect(lead().querySelector('img')).toBeNull();

  host.progress.set(1);
  update();
  const img = lead().querySelector('img')!;
  expect(img.getAttribute('src')).toBe('blob:preview');
  expect(img.getAttribute('alt')).toBe('');
  expect(img.getAttribute('referrerpolicy')).toBe('no-referrer');
});

it('tints a failed chip and gives screen readers the error', () => {
  const { host, chip, root, update } = setup();
  host.error.set('Too large');
  update();
  expect(chip().getAttribute('data-variant')).toBe('tint');
  expect(chip().getAttribute('data-tone')).toBe('danger');
  expect(root.querySelector('.cdk-visually-hidden')!.textContent).toBe('Too large');
  expect(root.querySelector('.ruby-attachment-retry')).toBeNull();
});

it('turns the icon of a retryable failed chip into a retry button', () => {
  const { host, root, update } = setup();
  host.error.set('Network error');
  host.retryable.set(true);
  update();
  const retry = root.querySelector<HTMLButtonElement>('button.ruby-attachment-retry')!;
  expect(retry.getAttribute('aria-label')).toBe('Retry');
  expect(root.querySelector(`#${retry.getAttribute('aria-describedby') ?? ''}`)!.textContent).toBe(
    'notes.md',
  );
  retry.click();
  expect(host.retries).toBe(1);

  host.error.set(null);
  update();
  expect(root.querySelector('.ruby-attachment-retry')).toBeNull();
});
