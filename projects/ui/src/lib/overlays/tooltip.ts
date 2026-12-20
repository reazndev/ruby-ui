import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  effect,
  type ElementRef,
  inject,
  input,
  output,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  injectTooltipContext,
  injectTooltipTriggerState,
  NgpTooltip,
  NgpTooltipTrigger,
  provideTooltipConfig,
} from 'ng-primitives/tooltip';

import { floatConfig, floatMotion, watchFloatOpen } from './float';
import { RubyFloatGlide } from './float-glide';
import { RubyKbd } from './kbd';
import { RubyShape } from '../foundations/shape/shape';

export interface RubyTooltipContent {
  readonly label: string;
  readonly kbd: string;
  readonly description: string;
}

/** How long a long-pressed tooltip stays after the finger lifts. */
const TOUCH_LINGER = 1500;

/**
 * A short label on hover or keyboard focus, with an optional key hint. Add a description for the
 * rich form: a bold title over a quieter line that wraps at `--tooltip-max` (220px).
 *
 *   <button rubyTooltip="Archive" rubyTooltipKbd="e">…</button>
 *   <button rubyTooltip="Snooze" rubyTooltipDescription="Hides the thread until the time you pick.">…</button>
 *
 * Triggers form one delay group: after the first tooltip shows, moving to another trigger within
 * the cooldown shows its tooltip at once, and the tooltip glides over from the previous trigger.
 */
@Directive({
  selector: '[rubyTooltip]',
  exportAs: 'rubyTooltip',
  providers: [
    floatConfig(provideTooltipConfig, ({ tooltip }) => ({
      showDelay: 450,
      hideDelay: 60,
      cooldown: 450,
      ...tooltip,
      offset: 8,
    })),
  ],
  hostDirectives: [
    {
      directive: NgpTooltipTrigger,
      inputs: [
        'ngpTooltipTriggerPlacement: rubyTooltipPlacement',
        'ngpTooltipTriggerShowDelay: rubyTooltipShowDelay',
        'ngpTooltipTriggerHideDelay: rubyTooltipHideDelay',
        'ngpTooltipTriggerOffset: rubyTooltipOffset',
        'ngpTooltipTriggerAnchor: rubyTooltipAnchor',
        'ngpTooltipTriggerContainer: rubyTooltipContainer',
        'ngpTooltipTriggerShowOnOverflow: rubyTooltipShowOnOverflow',
        'ngpTooltipTriggerFlip: rubyTooltipFlip',
        'ngpTooltipTriggerShift: rubyTooltipShift',
        'ngpTooltipTriggerTrackPosition: rubyTooltipTrackPosition',
        'ngpTooltipTriggerScrollBehavior: rubyTooltipScrollBehavior',
        'ngpTooltipTriggerCooldown: rubyTooltipCooldown',
        'ngpTooltipTriggerHoverableContent: rubyTooltipHoverableContent',
      ],
    },
  ],
  host: {
    '(pointerdown)': 'press($event)',
    '(pointerup)': 'release($event)',
    '(pointercancel)': 'release($event)',
    '(mouseenter)': 'enter($event)',
  },
})
export class RubyTooltipTrigger {
  readonly disabled = input(false, { alias: 'rubyTooltipDisabled', transform: booleanAttribute });
  readonly label = input.required<string>({ alias: 'rubyTooltip' });
  /** Shortcut shown after the label, in `ruby-kbd` syntax (`mod+k`, `e`). */
  readonly kbd = input('', { alias: 'rubyTooltipKbd' });
  /** A second, quieter line under the label; switches to the rich form. */
  readonly description = input('', { alias: 'rubyTooltipDescription' });

  readonly openChange = output<boolean>({ alias: 'rubyTooltipOpenChange' });
  private readonly state = injectTooltipTriggerState<RubyTooltipContent>();
  /** When the last touch lifted, to tell the mouse events a phone sends after a tap from a real pointer. */
  private touchEnd = -Infinity;
  private lift: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const state = this.state;
    state().setTooltip(RubyTooltip);
    effect(() => {
      const disabled =
        this.disabled() || (this.label().trim() === '' && this.description().trim() === '');
      state().setDisabled(disabled);
      if (disabled) {
        state().hide(true);
      }
    });
    watchFloatOpen(() => state().open(), this.openChange);
    effect(() =>
      state().setContext({ label: this.label(), kbd: this.kbd(), description: this.description() }),
    );
    inject(DestroyRef).onDestroy(() => clearTimeout(this.lift));
  }

  show(): void {
    this.state().show();
  }

  hide(): void {
    this.state().hide(true);
  }

  // Touch has no hover: a long press shows the tooltip (after the usual delay) and it stays a moment
  // after the finger lifts; a tap or a scroll shows nothing.
  protected press(e: PointerEvent): void {
    if (e.pointerType !== 'touch') {
      return;
    }
    clearTimeout(this.lift);
    this.state().show();
  }

  protected release(e: PointerEvent): void {
    if (e.pointerType !== 'touch') {
      return;
    }
    this.touchEnd = e.timeStamp;
    if (e.type === 'pointerup' && this.state().open()) {
      this.lift = setTimeout(() => this.state().hide(), TOUCH_LINGER);
    } else {
      this.state().hide(true);
    }
  }

  /** The mouseenter a phone sends after a tap would open the tooltip on hover's delay; cancel it. */
  protected enter(e: MouseEvent): void {
    if (e.timeStamp - this.touchEnd < 1000 && !this.state().open()) {
      this.state().hide(true);
    }
  }
}

/** The tooltips of the delay group are one box that glides between triggers. */
const glide = new RubyFloatGlide();

@Component({
  selector: 'ruby-tooltip',
  imports: [RubyShape, RubyKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpTooltip],
  host: {
    class: 'ruby-tooltip ruby-float',
    '[class.ruby-tooltip-rich]': '!!content().description',
  },
  template: `
    <div
      #surface
      class="ruby-float-surface"
      rubyShape
    >
      <span
        #clip
        class="ruby-float-clip ruby-tooltip-clip"
      >
        <span
          #body
          class="ruby-tooltip-body"
        >
          <span class="ruby-tooltip-text">
            <span class="ruby-tooltip-label">{{ content().label }}</span>
            @if (content().description) {
              <span class="ruby-tooltip-description">{{ content().description }}</span>
            }
          </span>
          @if (content().kbd) {
            <ruby-kbd [keys]="content().kbd" />
          }
        </span>
      </span>
    </div>
  `,
  styleUrl: './tooltip.scss',
})
export class RubyTooltip {
  protected readonly content = injectTooltipContext<RubyTooltipContent>();
  private readonly surface = viewChild.required<ElementRef<HTMLElement>>('surface');
  private readonly clip = viewChild.required<ElementRef<HTMLElement>>('clip');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');

  constructor() {
    floatMotion({
      from: 0.94,
      enter: glide.track({
        surface: () => this.surface().nativeElement,
        clip: () => this.clip().nativeElement,
        body: () => this.body().nativeElement,
      }),
    });
  }
}
