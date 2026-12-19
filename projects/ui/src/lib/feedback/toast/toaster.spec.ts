import { TestBed } from '@angular/core/testing';
import { NgpToastManager } from 'ng-primitives/toast';
import { describe, expect, it, vi } from 'vitest';

import { type RubyToastContext } from './toast';
import { RubyToaster } from './toaster';

function setup() {
  const update = vi.fn<(options: { context: RubyToastContext }) => void>();
  const dismiss = vi.fn();
  const show = vi.fn((_component: unknown, options: { context: RubyToastContext }) => ({
    update,
    dismiss: () => {
      dismiss();
      options.context.dismissed();
    },
  }));
  TestBed.configureTestingModule({ providers: [{ provide: NgpToastManager, useValue: { show } }] });
  return { toaster: TestBed.inject(RubyToaster), show, update, dismiss };
}

describe('RubyToaster', () => {
  it('dismisses the loading toast if a formatter throws without changing the task result', async () => {
    const { toaster, dismiss } = setup();
    const result = toaster.promise(Promise.resolve(42), {
      loading: 'Saving',
      success: () => {
        throw new Error('formatter');
      },
      error: 'Save failed',
    });
    await expect(result).resolves.toBe(42);
    expect(dismiss).toHaveBeenCalledOnce();
  });

  it('keeps the heading and description together and forgets dismissed toasts', async () => {
    const { toaster, show, update, dismiss } = setup();
    const first = toaster.show({ heading: 'Saving', description: 'Project', closable: false });
    expect(show.mock.calls[0][1].context.data).toMatchObject({
      title: 'Saving',
      description: 'Project',
      closable: false,
    });
    first.update({ heading: 'Saved' });
    expect(update.mock.calls[0][0].context.data).toMatchObject({
      title: 'Saved',
      description: 'Project',
    });
    first.dismiss();
    await first.dismissed;
    const second = toaster.show('Sent');
    toaster.dismissAll();
    await second.dismissed;
    expect(dismiss).toHaveBeenCalledTimes(2);
  });
});
