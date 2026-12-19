import { LiveAnnouncer } from '@angular/cdk/a11y';
import { inject, Injectable } from '@angular/core';

export type RubyPoliteness = 'polite' | 'assertive';

/** A repeat of the same message inside this window is dropped. */
const REPEAT_MS = 1000;

/**
 * Screen reader announcements on the CDK LiveAnnouncer. `polite` waits for the reader to finish;
 * `assertive` interrupts it. The same message announced again within a second is dropped, so a
 * counter ticking or a button pressed twice does not read out twice.
 *
 *   announcer.polite('Copied');
 *   announcer.assertive('Upload failed');
 */
@Injectable({ providedIn: 'root' })
export class RubyAnnouncer {
  private readonly live = inject(LiveAnnouncer);
  private last = { key: '', at: 0 };

  polite(message: string): Promise<void> {
    return this.announce(message, 'polite');
  }

  assertive(message: string): Promise<void> {
    return this.announce(message, 'assertive');
  }

  announce(message: string, politeness: RubyPoliteness = 'polite'): Promise<void> {
    const key = `${politeness}:${message}`;
    const now = Date.now();
    if (message === '' || (key === this.last.key && now - this.last.at < REPEAT_MS)) {
      return Promise.resolve();
    }
    this.last = { key, at: now };
    return this.live.announce(message, politeness);
  }

  clear(): void {
    this.last = { key: '', at: 0 };
    this.live.clear();
  }
}
