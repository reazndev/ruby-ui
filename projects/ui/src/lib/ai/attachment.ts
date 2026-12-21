import {
  afterNextRender,
  type AnimationCallbackEvent,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { uniqueId } from 'ng-primitives/utils';

import { foldChip, RubyChip } from '../display/chip';
import { RubyProgress } from '../display/progress';
import { rubyFileState } from '../fields/file-state';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { nonZeroOr } from '../foundations/numeric';
import {
  rubyCircleAlert,
  rubyCode,
  rubyFileText,
  RubyIcon,
  type RubyIconData,
  rubyImage,
  rubyRefreshCw,
} from '../icons';
import { RubyTooltipTrigger } from '../overlays/tooltip';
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
 * Your code reads and uploads the file. Pass `thumbnail` for a preview, `progress` while it uploads
 * and `error` when it fails; with `retryable` the failed chip's icon turns into a retry button.
 *
 *   @for (f of files(); track f.id) { <ruby-attachment [name]="f.name" (removed)="drop(f)" /> }
 */
@Component({
  selector: 'ruby-attachment',
  imports: [RubyChip, RubyIcon, RubyProgress, RubyTooltipTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-state]': 'state()',
    '(animate.leave)': 'leave($event)',
  },
  template: `
    <ruby-chip
      #chip
      class="ruby-attachment"
      [variant]="state() === 'error' ? 'tint' : 'sunken'"
      tone="danger"
      removable
      [removeLabel]="labels.removeItem(name())"
      [rubyTooltip]="error() ?? ''"
      (removed)="removed.emit()"
    >
      @if (state() === 'error' && retryable()) {
        <button
          rubyLead
          type="button"
          class="ruby-attachment-retry"
          [attr.aria-label]="labels.retry"
          [attr.aria-describedby]="nameId"
          (click)="retry.emit()"
        >
          <ruby-icon [icon]="retryIcon" />
        </button>
      } @else {
        <span rubyLead>
          @switch (state()) {
            @case ('uploading') {
              <ruby-progress
                variant="ring"
                [size]="20"
                [max]="1"
                [value]="progress()"
                [attr.aria-label]="name()"
              />
            }
            @case ('error') {
              <ruby-icon [icon]="alertIcon" />
            }
            @default {
              @if (thumbnail(); as src) {
                <img
                  class="ruby-attachment-thumb"
                  alt=""
                  referrerpolicy="no-referrer"
                  [src]="src"
                />
              } @else {
                <ruby-icon [icon]="icon()" />
              }
            }
          }
        </span>
      }
      <span [id]="nameId">{{ name() }}</span>
      @if (error(); as e) {
        <span class="cdk-visually-hidden">{{ e }}</span>
      }
    </ruby-chip>
  `,
  styles: `
    :host {
      display: contents;
    }
    .ruby-attachment {
      max-width: 220px;
    }
    .ruby-attachment-thumb {
      width: 100%;
      height: 100%;
      border-radius: inherit;
      object-fit: cover;
    }
    .ruby-attachment-retry {
      position: relative;
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      cursor: pointer;
      transition: background-color var(--t-hover) var(--ease-out);
    }
    /* A 24px pointer target around the 20px mark, the same as the remove button. */
    .ruby-attachment-retry::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 24px;
      height: 24px;
      translate: -50% -50%;
    }
    @media (hover: hover) and (pointer: fine) {
      .ruby-attachment-retry:hover {
        background-color: var(--hover-fill);
      }
    }
    .ruby-attachment-retry:focus-visible {
      outline: var(--focus-width) solid var(--focus);
      outline-offset: var(--focus-offset);
    }
  `,
})
export class RubyAttachment {
  protected readonly labels = injectRubyLabels();
  readonly name = input.required<string>();
  /**
   * A preview image URL, such as an object URL you made for the file. Shown in place of the icon.
   * The chip never revokes it: call `URL.revokeObjectURL()` when you remove the file.
   */
  readonly thumbnail = input<string | null>(null);
  /** Upload progress from 0 to 1; left out = done. A ring fills in place of the icon. */
  readonly progress = input<number | null>(null);
  /** An error message; tints the chip red and shows on hover. */
  readonly error = input<string | null>(null);
  /** Turn the icon of a failed chip into a retry button. */
  readonly retryable = input(false, { transform: booleanAttribute });
  readonly removed = output<void>();
  /** The retry button was pressed. Start the upload again and clear `error`. */
  readonly retry = output<void>();

  protected readonly state = computed(() => rubyFileState(this.progress(), this.error()));
  protected readonly icon = computed(
    () => KIND_ICONS.find(([re]) => re.test(this.name()))?.[1] ?? rubyFileText,
  );
  protected readonly alertIcon = rubyCircleAlert;
  protected readonly retryIcon = rubyRefreshCw;
  protected readonly nameId = uniqueId('ruby-attachment-name');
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
            marginInlineEnd: `${-gap}px`,
            opacity: 0,
            transform: 'scale(0.85)',
            filter: 'blur(1.2px)',
            overflow: 'clip',
          },
          {
            width: `${width}px`,
            marginInlineEnd: '0px',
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
