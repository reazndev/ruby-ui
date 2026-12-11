import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RuAttachment,
  RuButton,
  RuProgress,
  RuIcon,
  RuIconButton,
  RuIsland,
  RuIslandState,
  RuLineChart,
  RuMorphPopover,
  RuPromptComposer,
  RuWaveform,
  ruCopy,
  ruLink,
  ruMail,
  ruMessageCircle,
  ruPaperclip,
  ruPhone,
  ruShare,
  ruUpload,
} from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';

/** The island hangs from the top edge and morphs between a call, an upload and rest. */
@Component({
  selector: 'sc-island-preview',
  imports: [RuIsland, RuIslandState, RuIcon, RuWaveform, RuProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-island [state]="state()">
      <ng-template ruIslandState="live">
        <span class="row"><ru-icon class="ok" [icon]="phone" /><span class="time">0:42</span><ru-waveform class="ok" [bars]="5" /></span>
      </ng-template>
      <ng-template ruIslandState="progress">
        <span class="row">
          <ru-progress variant="ring" [value]="upload()" [size]="27" aria-label="Upload" />
          <span>Uploading</span>
          <span class="time">{{ upload() }}%</span>
        </span>
      </ng-template>
    </ru-island>
  `,
  styles: `
    :host { position: absolute; inset: 0 0 auto; display: flex; justify-content: center; }
    .row { display: inline-flex; align-items: center; gap: 10px; font-size: 13px; white-space: nowrap; }
    .time { font-variant-numeric: tabular-nums; opacity: 0.7; }
    .ok { color: var(--success); }
    .rec { color: var(--danger); }
  `,
})
export class IslandPreview {
  protected readonly phone = ruPhone;
  protected readonly uploadIcon = ruUpload;
  protected readonly state = signal('idle');
  protected readonly upload = signal(24);

  constructor() {
    previewLoop([
      () => this.state.set('idle'),
      () => this.state.set('live'),
      () => {
        this.upload.set(24);
        this.state.set('progress');
        return 1100;
      },
      () => this.upload.set(68),
    ]);
  }
}

/** The Share button grows into its popover and folds back. */
@Component({
  selector: 'sc-morph-popover-preview',
  imports: [RuMorphPopover, RuButton, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-morph-popover label="Share" [icon]="share" [open]="open()">
      <div class="share">
        <div class="targets">
          <button ruIconButton round variant="secondary" [icon]="mail" aria-label="Email"></button>
          <button ruIconButton round variant="secondary" [icon]="message" aria-label="Message"></button>
          <button ruIconButton round variant="secondary" [icon]="link" aria-label="Link"></button>
        </div>
        <button ruButton size="sm" variant="primary" [icon]="copy">Copy link</button>
      </div>
    </ru-morph-popover>
  `,
  // The card opens from the trigger's left edge and grows right: start the trigger at the left of a
  // box as wide as the open card, so the open card stays inside the preview stage.
  styles: ':host { width: 300px; display: flex; } .share { display: grid; gap: 12px; padding: 4px; } .targets { display: flex; gap: 8px; }',
})
export class MorphPopoverPreview {
  protected readonly share = ruShare;
  protected readonly mail = ruMail;
  protected readonly message = ruMessageCircle;
  protected readonly link = ruLink;
  protected readonly copy = ruCopy;
  protected readonly open = signal(false);

  constructor() {
    previewLoop([() => this.open.set(false), () => this.open.set(true)]);
  }
}

/** A file attaches, the answer streams, and the send button turns into stop and back. */
@Component({
  selector: 'sc-composer-preview',
  imports: [RuPromptComposer, RuAttachment, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-prompt-composer [streaming]="streaming()">
      @if (attached()) {
        <ru-attachment name="brief.pdf" />
      }
      <button ruIconButton round [icon]="clip" aria-label="Attach a file"></button>
    </ru-prompt-composer>
  `,
  styles: ':host { width: min(100%, 340px); }',
})
export class ComposerPreview {
  protected readonly clip = ruPaperclip;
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
  imports: [RuLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-line-chart [labels]="days" [series]="series()" aria-label="Requests per day" />`,
  styles: ':host { position: absolute; inset: 12px 12px 8px; display: block; container-type: size; } ru-line-chart { height: 100%; --chart-h: 100cqh; }',
})
export class LineChartPreview {
  protected readonly days = DAYS;
  private readonly week = signal(0);
  protected readonly series = computed(() => [{ name: 'Requests', values: WEEKS[this.week()] }]);

  constructor() {
    previewLoop(WEEKS.map((_, i) => () => this.week.set(i)));
  }
}
