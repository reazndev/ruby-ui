import { AnimationCallbackEvent, ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, input, output, viewChild } from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuChip, foldChip } from '../display/chip';
import { RuIcon, RuIconData, ruCode, ruFileText, ruImage } from '../icons';

const KIND_ICONS: [RegExp, RuIconData][] = [
  [/\.(png|jpe?g|gif|webp|avif|svg|heic)$/i, ruImage],
  [/\.(ts|js|tsx|jsx|json|html|s?css|py|rs|go|sh|md)$/i, ruCode],
];

/**
 * A file attached to a prompt: a quiet chip with the file's kind icon (from its name) and a remove
 * button. It grows in from nothing when added and shrinks away when removed, then emits `removed`
 * so the parent can drop it. Dropped by the parent in any other way (sent with the prompt), it
 * shrinks away too.
 *
 *   @for (f of files(); track f.id) { <ru-attachment [name]="f.name" (removed)="drop(f)" /> }
 */
@Component({
  selector: 'ru-attachment',
  imports: [RuChip, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents', '(animate.leave)': 'leave($event)' },
  template: `
    <ru-chip #chip class="ru-attachment" variant="sunken" removable [removeLabel]="'Remove ' + name()" (removed)="removed.emit()">
      <span ruLead><ru-icon [icon]="icon()" /></span>
      {{ name() }}
    </ru-chip>
  `,
  styles: `
    .ru-attachment { max-width: 220px; }
  `,
})
export class RuAttachment {
  readonly name = input.required<string>();
  readonly removed = output<void>();

  protected readonly icon = computed(() => KIND_ICONS.find(([re]) => re.test(this.name()))?.[1] ?? ruFileText);
  private readonly chip = viewChild.required('chip', { read: ElementRef<HTMLElement> });
  private readonly motion = inject(RuMotion);

  constructor() {
    afterNextRender(() => {
      if (this.motion.instant()) return;
      const el: HTMLElement = this.chip().nativeElement;
      const width = el.getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(el.parentElement ?? el).columnGap) || 0;
      el.animate(
        [
          { width: '0px', paddingLeft: '0px', paddingRight: '0px', marginRight: `${-gap}px`, opacity: 0, transform: 'scale(0.85)', filter: 'blur(1.2px)', overflow: 'clip' },
          { width: `${width}px`, marginRight: '0px', opacity: 1, transform: 'none', filter: 'blur(0)', overflow: 'clip' },
        ],
        { duration: this.motion.ms(RU_DURATION.enter), easing: RU_EASE.out },
      );
    });
  }

  /** A chip removed with its own button has folded away already. */
  protected leave(event: AnimationCallbackEvent): void {
    const chip: HTMLElement = this.chip().nativeElement;
    if (this.motion.instant() || chip.getBoundingClientRect().width < 1) return event.animationComplete();
    foldChip(chip, this.motion.ms(RU_DURATION.hover)).finished.then(event.animationComplete, event.animationComplete);
  }
}
