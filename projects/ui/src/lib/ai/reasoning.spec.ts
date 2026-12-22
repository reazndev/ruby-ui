import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';

import { RubyToolCall, type RubyToolStatus } from './reasoning';
import { RubyAnnouncer } from '../services/announcer';

@Component({
  imports: [RubyToolCall],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-tool-call [status]="status()">Read notes</ruby-tool-call>`,
})
class Host {
  readonly status = signal<RubyToolStatus>('done');
}

it('announces a tool call that finishes, not one that was already done', () => {
  const polite = vi.spyOn(TestBed.inject(RubyAnnouncer), 'polite').mockResolvedValue();
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  expect(polite).not.toHaveBeenCalled();

  fixture.componentInstance.status.set('running');
  fixture.detectChanges();
  fixture.componentInstance.status.set('done');
  fixture.detectChanges();
  expect(polite).toHaveBeenCalledOnce();
});
