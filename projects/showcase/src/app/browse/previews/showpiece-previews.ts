import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyCopyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubyAttachment, RubyPromptComposer } from '@reazndev/ruby-ui/ai';
import { RubyLineChart } from '@reazndev/ruby-ui/charts';
import {
  rubyLink,
  rubyMail,
  rubyMessageCircle,
  rubyPaperclip,
  rubyShare,
} from '@reazndev/ruby-ui/icons';
import { RubyMorphPopover } from '@reazndev/ruby-ui/showpiece';
import { previewLoop } from '@showcase/browse/preview';

/** The Share button grows into its popover and folds back. */
@Component({
  selector: 'sc-morph-popover-preview',
  imports: [RubyMorphPopover, RubyCopyButton, RubyIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-morph-popover
      label="Share"
      [icon]="share"
      [open]="open()"
    >
      <div class="share">
        <div class="targets">
          <button
            rubyIconButton
            round
            variant="secondary"
            [icon]="mail"
            aria-label="Email"
          ></button>
          <button
            rubyIconButton
            round
            variant="secondary"
            [icon]="message"
            aria-label="Message"
          ></button>
          <button
            rubyIconButton
            round
            variant="secondary"
            [icon]="link"
            aria-label="Link"
          ></button>
        </div>
        <button
          rubyCopyButton
          size="sm"
          value="https://ruby.design/p/pesto"
          >Copy link</button
        >
      </div>
    </ruby-morph-popover>
  `,
  // The card opens from the trigger's left edge and grows right: start the trigger at the left of a
  // box as wide as the open card, so the open card stays inside the preview stage.
  styles:
    ':host { width: min(100%, 300px); display: flex; } .share { display: grid; gap: 12px; padding: 4px; } .targets { display: flex; gap: 8px; }',
})
export class MorphPopoverPreview {
  protected readonly share = rubyShare;
  protected readonly mail = rubyMail;
  protected readonly message = rubyMessageCircle;
  protected readonly link = rubyLink;
  protected readonly open = signal(false);

  constructor() {
    previewLoop([() => this.open.set(false), () => this.open.set(true)]);
  }
}

/** A file attaches, the answer streams, and the send button turns into stop and back. */
@Component({
  selector: 'sc-composer-preview',
  imports: [RubyPromptComposer, RubyAttachment, RubyIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-prompt-composer
      [streaming]="streaming()"
      (send)="streaming.set(true)"
      (stop)="streaming.set(false)"
    >
      @if (attached()) {
        <ruby-attachment
          name="brief.pdf"
          (removed)="attached.set(false)"
        />
      }
      <button
        rubyIconButton
        round
        [icon]="clip"
        aria-label="Attach a file"
        (click)="attached.set(true)"
      ></button>
    </ruby-prompt-composer>
  `,
  styles: ':host { width: min(100%, 340px); }',
})
export class ComposerPreview {
  protected readonly clip = rubyPaperclip;
  protected readonly attached = signal(false);
  protected readonly streaming = signal(false);

  constructor() {
    previewLoop([
      () => {
        this.attached.set(false);
        this.streaming.set(false);
      },
      () => this.attached.set(true),
      () => this.streaming.set(true),
      () => this.streaming.set(false),
    ]);
  }
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKS = [
  [42, 58, 51, 74, 69, 88, 80],
  [60, 49, 66, 58, 81, 72, 95],
  [35, 44, 70, 62, 55, 64, 59],
];

/** The line morphs from one week's data to the next. */
@Component({
  selector: 'sc-line-chart-preview',
  imports: [RubyLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-line-chart
    [labels]="days"
    [series]="series()"
    aria-label="Requests per day"
  />`,
  styles:
    ':host { position: absolute; inset: 12px 12px 8px; display: block; container-type: size; } ruby-line-chart { height: 100%; --chart-h: 100cqh; }',
})
export class LineChartPreview {
  protected readonly days = DAYS;
  private readonly week = signal(0);
  protected readonly series = computed(() => [{ name: 'Requests', values: WEEKS[this.week()] }]);

  constructor() {
    previewLoop(WEEKS.map((_, i) => () => this.week.set(i)));
  }
}
