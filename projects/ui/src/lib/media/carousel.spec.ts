import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  type RubyCarouselAutoplayPause,
  RubyCarouselControls,
  RubyCarouselImports,
  RubyCarouselIndicator,
} from './carousel';
import { fixtureHost } from '../../fixture-host';

@Component({
  imports: [RubyCarouselImports],
  template: `
    <ruby-carousel
      look="deck"
      label="Covers"
      [autoplay]="1000"
      [autoplayPause]="pause()"
      [(index)]="index"
      [loop]="loop()"
    >
      <div rubySlide>One</div>
      <div rubySlide>Two</div>
      <div rubySlide>Three</div>
      @if (indicator()) {
        <ng-template
          rubyCarouselIndicator
          let-i
          let-count="count"
          ><span class="custom-count">{{ i + 1 }} of {{ count }}</span></ng-template
        >
      }
      @if (controls()) {
        <ng-template
          rubyCarouselControls
          let-next="next"
          let-canGoPrevious="canGoPrevious"
          ><button
            class="custom-next"
            type="button"
            [attr.data-can-previous]="canGoPrevious"
            (click)="next()"
          >
            Next
          </button></ng-template
        >
      }
    </ruby-carousel>
  `,
})
class CarouselHost {
  readonly index = signal(0);
  readonly pause = signal<RubyCarouselAutoplayPause>('hover');
  readonly indicator = signal(false);
  readonly controls = signal(false);
  readonly loop = signal(true);
}

function flight(): Animation {
  const done: Partial<Animation> = {
    finished: new Promise(() => undefined),
    cancel: () => undefined,
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the deck reads only `finished`.
  return done as Animation;
}

function render(setup?: (app: CarouselHost) => void) {
  const fixture = TestBed.createComponent(CarouselHost);
  setup?.(fixture.componentInstance);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const carousel = host.querySelector<HTMLElement>('ruby-carousel')!;
  const settle = () => {
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
  };
  return { fixture, host, carousel, settle, app: fixture.componentInstance };
}

describe('Carousel', () => {
  // jsdom has no Web Animations; the deck only needs a flight that finishes.
  const element: Partial<Element> = Element.prototype;
  const animate = element.animate;
  beforeEach(() => {
    element.animate = flight;
  });
  afterEach(() => {
    element.animate = animate;
    vi.useRealTimers();
  });

  it('keeps the indicator and controls directives in the imports', () => {
    expect(RubyCarouselImports).toContain(RubyCarouselIndicator);
    expect(RubyCarouselImports).toContain(RubyCarouselControls);
  });

  it('pauses autoplay on hover by default', () => {
    vi.useFakeTimers();
    const { carousel, settle, app, fixture } = render();
    carousel.dispatchEvent(new Event('pointerenter'));
    fixture.detectChanges();
    settle();
    expect(app.index()).toBe(0);
    carousel.dispatchEvent(new Event('pointerleave'));
    fixture.detectChanges();
    settle();
    expect(app.index()).toBe(1);
  });

  it('keeps moving under the pointer with the focus policy, but pauses on focus', () => {
    vi.useFakeTimers();
    const { carousel, settle, app, fixture } = render((a) => a.pause.set('focus'));
    carousel.dispatchEvent(new Event('pointerenter'));
    fixture.detectChanges();
    settle();
    expect(app.index()).toBe(1);
    carousel.dispatchEvent(new Event('focusin'));
    fixture.detectChanges();
    settle();
    expect(app.index()).toBe(1);
  });

  it('stops for good after a press with the interaction policy', () => {
    vi.useFakeTimers();
    const { carousel, settle, app, fixture } = render((a) => a.pause.set('interaction'));
    carousel.dispatchEvent(new Event('pointerdown'));
    fixture.detectChanges();
    settle();
    settle();
    expect(app.index()).toBe(0);
  });

  it('renders a custom indicator between the default buttons', () => {
    const { host } = render((a) => a.indicator.set(true));
    expect(host.querySelector('.custom-count')?.textContent).toBe('1 of 3');
    expect(host.querySelector('.ruby-carousel-prev')).not.toBeNull();
    expect(host.querySelector('.ruby-carousel-count')).toBeNull();
  });

  it('keeps keyboard focus on a button that reaches the last slide', () => {
    const { host, app, fixture } = render((a) => a.loop.set(false));
    document.body.append(host);
    const next = host.querySelector<HTMLButtonElement>('.ruby-carousel-next')!;
    next.focus();
    next.click();
    fixture.detectChanges();
    next.click();
    fixture.detectChanges();
    expect(app.index()).toBe(2);
    expect(next.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(next);
  });

  it('ignores a second finger while a card is dragged', () => {
    const { host, app, fixture } = render();
    const card = host.querySelector<HTMLElement>('.ruby-slide')!;
    const track = host.querySelector<HTMLElement>('.ruby-carousel-track')!;
    track.setPointerCapture = () => undefined;
    const send = (type: string, pointerId: number, clientX: number) =>
      card.dispatchEvent(new PointerEvent(type, { pointerId, clientX, bubbles: true }));
    send('pointerdown', 1, 100);
    send('pointermove', 1, 110);
    send('pointermove', 2, 400);
    expect(card.style.transform).toContain('translateX(10px)');
    send('pointercancel', 1, 110);
    fixture.detectChanges();
    expect(app.index()).toBe(0);
  });

  it('replaces the bar with custom controls', () => {
    const { host, app, fixture } = render((a) => a.controls.set(true));
    expect(host.querySelector('.ruby-carousel-bar')).toBeNull();
    const next = host.querySelector<HTMLButtonElement>('.custom-next')!;
    expect(next.dataset['canPrevious']).toBe('true');
    next.click();
    fixture.detectChanges();
    expect(app.index()).toBe(1);
  });
});
