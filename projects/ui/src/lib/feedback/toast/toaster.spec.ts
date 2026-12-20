import { ApplicationRef, ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgpToastManager } from 'ng-primitives/toast';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type RubyToastContext } from './toast';
import { RubyToastCard } from './toast-card';
import { RubyToaster, type RubyToastRef } from './toaster';
import { fixtureHost } from '../../../fixture-host';
import { RubyMotion } from '../../foundations/motion/motion';
import { RubyAnnouncer } from '../../services/announcer';

function setup() {
  const update = vi.fn<(options: { context: RubyToastContext }) => void>();
  const dismiss = vi.fn();
  const show = vi.fn((_component: unknown, options: { context: RubyToastContext }) => ({
    update,
    dismiss: () => {
      dismiss();
      options.context.dismissed();
      return Promise.resolve();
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

  it('reuses the open toast for a stable id and stacks a new one after dismissal', async () => {
    const { toaster, show, update } = setup();
    const first = toaster.show({ id: 'sync', title: 'Syncing', description: 'Inbox' });
    const again = toaster.show({ id: 'sync', title: 'Synced', status: 'success' });
    expect(again).toBe(first);
    expect(show).toHaveBeenCalledOnce();
    expect(update.mock.calls[0][0].context.data).toEqual({ title: 'Synced', status: 'success' });
    first.dismiss();
    await first.dismissed;
    first.update({ title: 'Late' });
    expect(update).toHaveBeenCalledOnce();
    expect(toaster.show({ id: 'sync', title: 'Syncing' })).not.toBe(first);
    expect(show).toHaveBeenCalledTimes(2);
  });

  it('lets only the latest task settle a shared toast', async () => {
    const { toaster, update } = setup();
    let finishOld!: (value: string) => void;
    const old = new Promise<string>((done) => {
      finishOld = done;
    });
    const latest = Promise.resolve('new');
    const messages = { loading: 'Saving', success: (v: string) => `Saved ${v}`, error: 'Failed' };
    const superseded = toaster.promise(old, messages, { id: 'save' });
    await toaster.promise(latest, messages, { id: 'save' });
    finishOld('old');
    await superseded;
    const titles = update.mock.calls.map(([options]) => options.context.data.title);
    expect(titles).toEqual(['Saving', 'Saved new']);
  });
});

describe('RubyToaster danger announcements', () => {
  it('announces each new danger message and stays quiet for unrelated updates', () => {
    const { toaster } = setup();
    const assertive = vi
      .spyOn(TestBed.inject(RubyAnnouncer), 'assertive')
      .mockResolvedValue(undefined);
    const ref = toaster.show({ id: 'save', title: 'Could not save', status: 'danger' });
    toaster.show({ id: 'save', title: 'Could not save', status: 'danger' });
    ref.update({ description: 'Draft kept' });
    ref.update({ closable: false });
    ref.update({ title: 'Still offline' });
    expect(assertive.mock.calls.map(([message]) => message)).toEqual([
      'Could not save',
      'Could not save',
      'Still offline',
    ]);
  });
});

/** The real manager and RubyToast, so every exit route runs as it does in an app. */
describe('RubyToaster exit routes', () => {
  // Instant motion keeps the loading spinner off Web Animations, which jsdom lacks.
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));
  const render = () => TestBed.inject(ApplicationRef).tick();
  const button = (selector: string): HTMLButtonElement => {
    const found = [...document.querySelectorAll<HTMLButtonElement>(`ruby-toast ${selector}`)].at(
      -1,
    );
    if (!found) {
      throw new Error(`No ${selector} button`);
    }
    return found;
  };
  const texts = () =>
    [...document.querySelectorAll('ruby-toast .text')].map((el) => el.textContent.trim());

  /** The toasts on screen once the first one is gone. */
  async function textsAfter(first: RubyToastRef): Promise<string[]> {
    await first.dismissed;
    render();
    return texts();
  }

  it('stacks a new toast for the same id once the close button starts the exit', async () => {
    const toaster = TestBed.inject(RubyToaster);
    const first = toaster.show({ id: 'sync', title: 'Syncing' });
    render();
    button('.close').click();
    const next = toaster.show({ id: 'sync', title: 'Synced' });
    expect(next).not.toBe(first);
    expect(await textsAfter(first)).toEqual(['Synced']);
    next.dismiss();
    await next.dismissed;
  });

  it('stacks a new toast for the same id once the timer starts the exit', async () => {
    vi.useFakeTimers();
    try {
      const toaster = TestBed.inject(RubyToaster);
      const first = toaster.show({ id: 'sync', title: 'Syncing', duration: 50 });
      render();
      vi.advanceTimersByTime(60);
      const next = toaster.show({ id: 'sync', title: 'Synced', duration: 10_000 });
      expect(next).not.toBe(first);
      expect(await textsAfter(first)).toEqual(['Synced']);
      next.dismiss();
      await next.dismissed;
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps the toast a retry action shows with the same id', async () => {
    const toaster = TestBed.inject(RubyToaster);
    let next!: RubyToastRef;
    const retry = () => {
      next = toaster.show({ id: 'save', title: 'Saving again', status: 'loading' });
    };
    const first = toaster.show({
      id: 'save',
      title: 'Could not save',
      status: 'danger',
      action: { label: 'Retry', run: retry },
    });
    render();
    button('.action').click();
    expect(next).not.toBe(first);
    expect(await textsAfter(first)).toEqual(['Saving again']);
    next.dismiss();
    await next.dismissed;
  });

  it('settles the promise a retry action starts with the same id', async () => {
    const toaster = TestBed.inject(RubyToaster);
    let finish!: (value: string) => void;
    const task = new Promise<string>((done) => {
      finish = done;
    });
    const messages = { loading: 'Saving', success: 'Saved', error: 'Failed' };
    const first = toaster.show({
      id: 'save',
      title: 'Failed',
      status: 'danger',
      action: { label: 'Retry', run: () => void toaster.promise(task, messages, { id: 'save' }) },
    });
    render();
    button('.action').click();
    await first.dismissed;
    render();
    expect(texts()).toEqual(['Saving']);
    finish('ok');
    await task;
    render();
    expect(texts()).toEqual(['Saved']);
    toaster.dismissAll();
    render();
  });
});

@Component({
  imports: [RubyToastCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-toast-card heading="Shared" />
    <ruby-toast-card heading="Shared"><b>Shared with Ana</b></ruby-toast-card>
  `,
})
class CardHost {}

it('replaces the card text with projected content and keeps the heading otherwise', () => {
  const fixture = TestBed.createComponent(CardHost);
  fixture.detectChanges();
  const texts = [...fixtureHost(fixture).querySelectorAll('.text')];
  expect(texts[0].textContent.trim()).toBe('Shared');
  expect(texts[1].textContent.trim()).toBe('Shared with Ana');
});
