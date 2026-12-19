import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';

/**
 * Locks page scroll under modal overlays. Locks are counted: the page scrolls again when the last
 * holder releases. While locked the root stops scrolling but keeps its scrollbar gutter, so the
 * page does not shift sideways, and the scroll position stays where it was (no jump on release).
 *
 *   const release = scrollLock.lock();
 *   …
 *   release();
 */
@Injectable({ providedIn: 'root' })
export class RubyScrollLock {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly count = signal(0);
  private saved = { overflow: '', gutter: '' };

  readonly locked = computed(() => this.count() > 0);

  /** Takes one lock. The returned function releases it; calling it again does nothing. */
  lock(): () => void {
    if (this.count() === 0) {
      this.apply();
    }
    this.count.update((n) => n + 1);
    let held = true;
    return () => {
      if (!held) {
        return;
      }
      held = false;
      this.count.update((n) => n - 1);
      if (this.count() === 0) {
        this.restore();
      }
    };
  }

  private apply(): void {
    const style = this.root.style;
    this.saved = { overflow: style.overflow, gutter: style.scrollbarGutter };
    // A stable gutter only where a scrollbar was showing; adding one to a short page would shift it.
    const win = this.root.ownerDocument.defaultView;
    if (win && win.innerWidth > this.root.clientWidth) {
      style.scrollbarGutter = 'stable';
    }
    style.overflow = 'hidden';
    this.root.setAttribute('data-scroll-locked', '');
  }

  private restore(): void {
    const style = this.root.style;
    style.overflow = this.saved.overflow;
    style.scrollbarGutter = this.saved.gutter;
    this.root.removeAttribute('data-scroll-locked');
  }
}
