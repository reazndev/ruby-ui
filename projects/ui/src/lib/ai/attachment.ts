import {
  afterNextRender,
  type AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';

import { foldChip, RubyChip } from '../display/chip';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { nonZeroOr } from '../foundations/numeric';
import { rubyCode, rubyFileText, RubyIcon, type RubyIconData, rubyImage } from '../icons';
import { injectRubyLabels } from '../services/labels';

const KIND_ICONS: Array<[RegExp, RubyIconData]> = [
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
  host: { '(animate.leave)': 'leave($event)' },
  template: `
    <ruby-chip
      #chip
      class="ruby-attachment"
      variant="sunken"
      removable
      [removeLabel]="labels.removeItem(name())"
      (removed)="removed.emit()"
    >
      <span rubyLead><ruby-icon [icon]="icon()" /></span>
      {{ name() }}
    </ruby-chip>
  `,
  styles: `
    :host {
      display: contents;
    }
    .ruby-attachment {
      max-width: 220px;
    }
  `,
})
export class RubyAttachment {
  protected readonly labels = injectRubyLabels();
  readonly name = input.required<string>();
  readonly removed = output<void>();

  protected readonly icon = computed(
    () => KIND_ICONS.find(([re]) => re.test(this.name()))?.[1] ?? rubyFileText,
  );
  private readonly chip = viewChild.required<unknown, ElementRef<HTMLElement>>('chip', {
    read: ElementRef,
  });
  private readonly motion = inject(RubyMotion);

  constructor() {
    afterNextRender(() => {
      if (this.motion.instant()) {
        return;
      }
      const el: HTMLElement = this.chip().nativeElement;
      const width = el.getBoundingClientRect().width;
      const gap = nonZeroOr(parseFloat(getComputedStyle(el.parentElement ?? el).columnGap), 0);
      el.animate(
        [
          {
            width: '0px',
            paddingLeft: '0px',
            paddingRight: '0px',
            marginRight: `${-gap}px`,
            opacity: 0,
            transform: 'scale(0.85)',
            filter: 'blur(1.2px)',
            overflow: 'clip',
          },
          {
            width: `${width}px`,
            marginRight: '0px',
            opacity: 1,
            transform: 'none',
            filter: 'blur(0)',
            overflow: 'clip',
          },
        ],
        { duration: this.motion.ms(RUBY_DURATION.enter), easing: RUBY_EASE.out },
      );
    });
  }

  /** A chip removed with its own button has folded away already. */
  protected leave(event: AnimationCallbackEvent): void {
    const chip: HTMLElement = this.chip().nativeElement;
    if (this.motion.instant() || chip.getBoundingClientRect().width < 1) {
      event.animationComplete();
      return;
    }
    foldChip(chip, this.motion.ms(RUBY_DURATION.hover)).finished.then(
      event.animationComplete,
      event.animationComplete,
    );
  }
}
