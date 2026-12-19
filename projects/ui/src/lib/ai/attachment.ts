import { AnimationCallbackEvent, ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, input, output, viewChild } from '@angular/core';
import { layoutSize } from '../foundations/shape/box';
import { RUBY_DURATION, RUBY_EASE, RubyMotion } from '../foundations/motion/motion';
import { RubyChip, foldChip, unfoldChip } from '../display/chip';
import { RubyIcon, RubyIconData, rubyCode, rubyFileText, rubyImage } from '../icons';
import { injectRubyLabels } from '../services/labels';

const KIND_ICONS: [RegExp, RubyIconData][] = [
  [/\.(png|jpe?g|gif|webp|avif|svg|heic)$/i, rubyImage],
  [/\.(ts|js|tsx|jsx|json|html|s?css|py|rs|go|sh|md)$/i, rubyCode],
];

/**
 * A file attached to a prompt: a quiet chip with the file's kind icon (from its name) and a remove
 * button. It grows in from nothing when added and shrinks away when removed, then emits `removed`
 * so the parent can drop it. Dropped by the parent in any other way (sent with the prompt), it
 * shrinks away too.
 *
 *   @for (f of files(); track f.id) { <ruby-attachment [name]="f.name" (removed)="drop(f)" /> }
 */
@Component({
  selector: 'ruby-attachment',
  imports: [RubyChip, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents', '(animate.leave)': 'leave($event)' },
  template: `
    <ruby-chip
      #chip
      class="ruby-attachment"
      variant="sunken"
      removable
      [removeLabel]="labels.removeItem(name())"
      (removed)="removed.emit()">
      <span rubyLead><ruby-icon [icon]="icon()" /></span>
      {{ name() }}
    </ruby-chip>
  `,
  styles: `
    .ruby-attachment { max-width: 220px; }
  `,
})
export class RubyAttachment {
  protected readonly labels = injectRubyLabels();
  readonly name = input.required<string>();
  readonly removed = output<void>();

  protected readonly icon = computed(() => KIND_ICONS.find(([re]) => re.test(this.name()))?.[1] ?? rubyFileText);
  private readonly chip = viewChild.required('chip', { read: ElementRef<HTMLElement> });
  private readonly motion = inject(RubyMotion);

  constructor() {
    afterNextRender(() => {
      if (this.motion.instant()) return;
      const animation = unfoldChip(this.chip().nativeElement, this.motion.ms(RUBY_DURATION.enter));
      animation.effect?.updateTiming({ easing: RUBY_EASE.out });
    });
  }

  /** A chip removed with its own button has folded away already. */
  protected leave(event: AnimationCallbackEvent): void {
    const chip: HTMLElement = this.chip().nativeElement;
    if (this.motion.instant() || layoutSize(chip)[0] < 1) return event.animationComplete();
    foldChip(chip, this.motion.ms(RUBY_DURATION.hover)).finished.then(event.animationComplete, event.animationComplete);
  }
}
