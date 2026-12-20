import {
  afterNextRender,
  afterRenderEffect,
  DestroyRef,
  Directive,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  numberAttribute,
} from '@angular/core';

import { nonZeroOr } from '../../foundations/numeric';
import { nonEmpty } from '../../foundations/text';

/**
 * Shrinks the font so a line of text always fits: big while short, smaller as it grows, never
 * wrapping or scrolling. A growing size glides to its new value (give the element a `font-size`
 * transition); a shrinking one lands at once, since the text already overflows and gliding would
 * clip or scroll it. `data-fit` says which, `glide` or `snap` (shrinking, or the first fit), so
 * the transition can be turned off on `snap`. Inputs fit their own box; other elements fit their
 * parent's content box.
 *
 *   <input [rubyAutoFit]="text()" [rubyAutoFitMax]="44" [rubyAutoFitMin]="20" />
 *
 * The text is passed in rather than read from the DOM, so animated content (rolling digits) never
 * feeds its in-between widths back into the size.
 */
@Directive({
  selector: '[rubyAutoFit]',
})
export class RubyAutoFit {
  readonly text = input.required<string>({ alias: 'rubyAutoFit' });
  readonly max = input(44, { alias: 'rubyAutoFitMax', transform: numberAttribute });
  readonly min = input(18, { alias: 'rubyAutoFitMin', transform: numberAttribute });

  private readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private mirror: HTMLElement | null = null;
  /** The current size; 0 until the first fit. */
  private size = 0;

  constructor() {
    let observer: ResizeObserver | null = null;
    const onInput = () => {
      if (this.el instanceof HTMLInputElement) {
        this.fit(this.el.value);
      }
    };
    afterNextRender(() => {
      const box = this.box();
      if (!box) {
        return;
      }
      observer = new ResizeObserver(() => this.fit(this.text()));
      observer.observe(box);
      // An input shows a typed character before the next render: fit it in the same frame.
      if (this.el instanceof HTMLInputElement) {
        this.el.addEventListener('input', onInput);
      }
    });
    afterRenderEffect(() => this.fit(this.text()));
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      this.el.removeEventListener('input', onInput);
      this.mirror?.remove();
    });
  }

  /** The box the text has to fit in. */
  private box(): HTMLElement | null {
    return this.el instanceof HTMLInputElement ? this.el : this.el.parentElement;
  }

  private fit(text: string): void {
    const box = this.box();
    if (!box) {
      return;
    }
    const cs = getComputedStyle(box);
    // Firefox leaves an input's padding out of clientWidth, so an input is measured from its border box.
    const inner =
      box instanceof HTMLInputElement
        ? box.offsetWidth - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth)
        : box.clientWidth;
    const room = inner - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const max = this.max();
    const width = this.measure(nonEmpty(text) ?? '0', max);
    if (room === 0 || width === 0) {
      return;
    }
    // A hair of slack, so the caret after the last digit still fits.
    const next =
      Math.round(Math.max(this.min(), Math.min(max, (max * room * 0.97) / width)) * 4) / 4;
    if (next === this.size) {
      return;
    }
    // Written straight to the element, so the size changes in the frame the text does.
    this.el.dataset['fit'] = Boolean(this.size) && next > this.size ? 'glide' : 'snap';
    this.el.style.fontSize = `${next}px`;
    this.size = next;
  }

  /** The text's width at the largest size, in this element's font. */
  private measure(text: string, size: number): number {
    if (!this.mirror) {
      this.mirror = this.doc.createElement('span');
      this.mirror.setAttribute('aria-hidden', 'true');
      this.mirror.style.cssText =
        'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;pointer-events:none';
      this.doc.body.append(this.mirror);
    }
    const cs = getComputedStyle(this.el);
    Object.assign(this.mirror.style, {
      fontFamily: cs.fontFamily,
      fontWeight: cs.fontWeight,
      fontStyle: cs.fontStyle,
      letterSpacing: `${nonZeroOr(parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize), 0)}em`,
      fontVariantNumeric: cs.fontVariantNumeric,
      fontFeatureSettings: cs.fontFeatureSettings,
      fontSize: `${size}px`,
    });
    this.mirror.textContent = text;
    const width = this.mirror.getBoundingClientRect().width;
    this.mirror.textContent = '';
    return width;
  }
}
