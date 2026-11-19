import { DOCUMENT, DestroyRef, Directive, ElementRef, afterNextRender, afterRenderEffect, inject, input, numberAttribute, signal } from '@angular/core';

/**
 * Shrinks the font so a line of text always fits: big while short, smaller as it grows, never
 * wrapping or scrolling. The size glides to its new value (give the element a `font-size`
 * transition). Inputs fit their own box; other elements fit their parent's content box.
 *
 *   <input [ruAutoFit]="text()" [ruAutoFitMax]="44" [ruAutoFitMin]="20" />
 *
 * The text is passed in rather than read from the DOM, so animated content (rolling digits) never
 * feeds its in-between widths back into the size.
 */
@Directive({
  selector: '[ruAutoFit]',
  host: { '[style.font-size.px]': 'size()' },
})
export class RuAutoFit {
  readonly text = input.required<string>({ alias: 'ruAutoFit' });
  readonly max = input(44, { alias: 'ruAutoFitMax', transform: numberAttribute });
  readonly min = input(18, { alias: 'ruAutoFitMin', transform: numberAttribute });

  protected readonly size = signal(44);
  private readonly el: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private mirror: HTMLElement | null = null;

  constructor() {
    let observer: ResizeObserver | null = null;
    afterNextRender(() => {
      const box = this.box();
      if (!box) return;
      observer = new ResizeObserver(() => this.fit(this.text()));
      observer.observe(box);
    });
    afterRenderEffect(() => this.fit(this.text()));
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      this.mirror?.remove();
    });
  }

  /** The box the text has to fit in. */
  private box(): HTMLElement | null {
    return this.el instanceof HTMLInputElement ? this.el : this.el.parentElement;
  }

  private fit(text: string): void {
    const box = this.box();
    if (!box) return;
    const cs = getComputedStyle(box);
    const room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const max = this.max();
    const width = this.measure(text || '0', max);
    if (!room || !width) return;
    // A hair of slack, so the caret after the last digit still fits.
    const next = Math.max(this.min(), Math.min(max, (max * room * 0.97) / width));
    this.size.set(Math.round(next * 4) / 4);
  }

  /** The text's width at the largest size, in this element's font. */
  private measure(text: string, size: number): number {
    if (!this.mirror) {
      this.mirror = this.doc.createElement('span');
      this.mirror.setAttribute('aria-hidden', 'true');
      this.mirror.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;pointer-events:none';
      this.doc.body.append(this.mirror);
    }
    const cs = getComputedStyle(this.el);
    Object.assign(this.mirror.style, {
      fontFamily: cs.fontFamily,
      fontWeight: cs.fontWeight,
      fontStyle: cs.fontStyle,
      letterSpacing: `${parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize) || 0}em`,
      fontVariantNumeric: cs.fontVariantNumeric,
      fontFeatureSettings: cs.fontFeatureSettings,
      fontSize: `${size}px`,
    });
    this.mirror.textContent = text;
    return this.mirror.getBoundingClientRect().width;
  }
}
