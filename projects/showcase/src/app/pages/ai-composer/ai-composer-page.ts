import { ChangeDetectionStrategy, Component, effect, signal, untracked } from '@angular/core';
import {
  RubyAttachment,
  type RubyComposerLayout,
  type RubyComposerSubmitOn,
  RubyModelPicker,
  RubyPromptComposer,
} from '@reazndev/ruby-ui/ai';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyNumberField } from '@reazndev/ruby-ui/fields';
import { rubyPaperclip } from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { AI_IMPORTS } from '@showcase/pages/ai-shared/ai';
import { EFFORTS, MODELS, ScDemoChat } from '@showcase/pages/ai-shared/demo-chat';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const FAILED = { progress: null, error: 'Connection lost' };

@Component({
  selector: 'sc-ai-composer-page',
  imports: [
    AI_IMPORTS,
    ScDemoChat,
    RubyPromptComposer,
    RubyAttachment,
    RubyModelPicker,
    RubySwitch,
    RubySelect,
    RubyNumberField,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Prompt composer"
      lede="Enter sends, Shift+Enter adds a line. Send morphs into stop while it streams."
    >
      <sc-section title="Wide: tray">
        <div class="auto">
          <sc-demo-chat
            class="demo resizes"
            style="width: 640px"
          />
        </div>
      </sc-section>

      <sc-section title="Narrow: pill">
        <ng-container *rubyLazy>
          <div class="auto">
            <sc-demo-chat
              class="demo resizes"
              style="width: 360px"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-versions>
        <ng-container *rubyLazy>
          <sc-version
            name="tray"
            label="Notched tray, forced"
            ><sc-demo-chat
              class="demo"
              look="tray"
          /></sc-version>
          <sc-version
            name="pill"
            label="Growing pill, forced"
            ><sc-demo-chat
              class="demo"
              look="pill"
          /></sc-version>
        </ng-container>
      </sc-versions>

      <sc-section title="Dictating">
        <ng-container *rubyLazy>
          <div class="states">
            <ruby-prompt-composer
              look="tray"
              class="dictating"
            >
              <button
                rubyIconButton
                round
                [icon]="rubyPaperclip"
                aria-label="Attach a file"
              ></button>
              <ruby-model-picker
                [models]="models"
                [(model)]="model"
                [efforts]="efforts"
                [(effort)]="effort"
              />
            </ruby-prompt-composer>
            <ruby-prompt-composer
              look="pill"
              class="dictating"
            >
              <button
                rubyIconButton
                round
                [icon]="rubyPaperclip"
                aria-label="Attach a file"
              ></button>
            </ruby-prompt-composer>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Attached and streaming">
        <ng-container *rubyLazy>
          <div class="states">
            <ruby-prompt-composer
              look="tray"
              streaming
            >
              @for (f of files(); track f) {
                <ruby-attachment
                  [name]="f"
                  (removed)="drop(f)"
                />
              }
              <button
                rubyIconButton
                round
                [icon]="rubyPaperclip"
                aria-label="Attach a file"
                (click)="add()"
              ></button>
              <ruby-model-picker
                [models]="models"
                [(model)]="model"
                [efforts]="efforts"
                [(effort)]="effort"
              />
            </ruby-prompt-composer>
            <ruby-prompt-composer
              look="pill"
              streaming
            >
              <ruby-attachment name="screenshot.png" />
              <button
                rubyIconButton
                round
                [icon]="rubyPaperclip"
                aria-label="Attach a file"
              ></button>
            </ruby-prompt-composer>
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          look: look(),
          streaming: streaming(),
          dictation: dictation(),
          disabled: disabled(),
          clearOnSend: clearOnSend(),
          submitOn: submitOn(),
          maxLength: maxLength(),
          progress: progress(),
          loading: loading(),
          retryable: retryable(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'auto')"
              aria-label="Look"
          /></label>
          <label class="ctrl"
            >Submit on
            <ruby-select
              [options]="submitOnOptions"
              [value]="submitOn()"
              (valueChange)="submitOn.set($event ?? 'enter')"
              aria-label="Submit on"
          /></label>
          <label class="ctrl"
            >Maximum length
            <ruby-number-field
              [value]="maxLength() ?? null"
              (valueChange)="maxLength.set($event ?? undefined)"
              [min]="1"
              [step]="10"
              aria-label="Maximum length"
          /></label>
          <label class="ctrl"
            >Progress
            <ruby-number-field
              [(value)]="progress"
              [min]="0"
              [max]="1"
              [step]="0.1"
              [format]="percent"
              aria-label="Progress"
          /></label>
          <ruby-switch [(checked)]="streaming">Streaming</ruby-switch>
          <ruby-switch [(checked)]="dictation">Dictation</ruby-switch>
          <ruby-switch [(checked)]="clearOnSend">Clear on send</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="retryable">Retry on error</ruby-switch>
          @if (look() !== 'pill') {
            <ruby-switch [(checked)]="loading">Loading</ruby-switch>
          }
        </div>
        <ng-container *rubyLazy>
          <ruby-prompt-composer
            class="wide"
            [look]="look()"
            [streaming]="streaming()"
            [dictation]="dictation()"
            [disabled]="disabled()"
            [clearOnSend]="clearOnSend()"
            [submitOn]="submitOn()"
            [maxLength]="maxLength()"
          >
            @if (shotShown()) {
              <ruby-attachment
                name="screenshot.png"
                [progress]="progress()"
                [attr.inert]="disabled() ? '' : null"
                (removed)="shotShown.set(false)"
              />
            }
            @if (retryable() && briefShown()) {
              <ruby-attachment
                name="brief.pdf"
                [progress]="upload().progress"
                [error]="upload().error"
                [retryable]="retryable()"
                [attr.inert]="disabled() ? '' : null"
                (retry)="retry()"
                (removed)="briefShown.set(false)"
              />
            }
            <button
              rubyIconButton
              round
              [icon]="rubyPaperclip"
              aria-label="Attach a file"
              [disabled]="disabled()"
              (click)="restoreExamples()"
            ></button>
            @if (look() !== 'pill') {
              <ruby-model-picker
                [models]="models"
                [(model)]="model"
                [efforts]="efforts"
                [(effort)]="effort"
                [loading]="loading()"
              />
            }
          </ruby-prompt-composer>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo {
      height: 320px;
    }
    .auto {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      width: 100%;
    }
    .resizes {
      max-width: 100%;
    }
    .wide {
      width: 100%;
    }
    .states {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
      gap: 24px;
      width: 100%;
      align-items: end;
    }
  `,
})
export class AiComposerPage {
  protected readonly look = signal<RubyComposerLayout | 'auto'>('auto');
  protected readonly streaming = signal(false);
  protected readonly dictation = signal(true);
  protected readonly disabled = signal(false);
  protected readonly clearOnSend = signal(true);
  protected readonly submitOn = signal<RubyComposerSubmitOn>('enter');
  protected readonly maxLength = signal<number | undefined>(undefined);
  /** Unset leaves the attachment uploaded. */
  protected readonly progress = signal<number | null>(null);
  protected readonly percent: Intl.NumberFormatOptions = { style: 'percent' };
  protected readonly loading = signal(false);
  protected readonly retryable = signal(false);
  /** A failed upload that a retry runs again on a timer (demo data). */
  protected readonly upload = signal<{ progress: number | null; error: string | null }>(FAILED);
  protected readonly shotShown = signal(true);
  protected readonly briefShown = signal(true);
  protected readonly submitOnOptions = pickOptions<RubyComposerSubmitOn>(['enter', 'mod-enter']);
  protected readonly lookOptions = pickOptions<RubyComposerLayout | 'auto'>([
    'auto',
    'tray',
    'pill',
  ]);
  protected readonly models = MODELS;
  protected readonly model = signal('deep');
  protected readonly efforts = EFFORTS;
  protected readonly effort = signal('high');
  protected readonly files = signal(['brief.pdf', 'composer.ts']);
  protected readonly rubyPaperclip = rubyPaperclip;
  private n = 0;

  constructor() {
    // Turning Retry on error on starts the failed upload over, so the retry button has work to do.
    effect(() => {
      if (this.retryable()) {
        untracked(() => this.upload.set(FAILED));
      }
    });
    effect((onCleanup) => {
      const { progress } = this.upload();
      if (progress === null || progress >= 1) {
        return;
      }
      const timer = setTimeout(
        () => this.upload.set({ progress: Math.min(1, progress + 0.1), error: null }),
        160,
      );
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected retry(): void {
    this.upload.set({ progress: 0, error: null });
  }

  /** The paperclip brings back the examples the user removed. */
  protected restoreExamples(): void {
    this.shotShown.set(true);
    if (!this.briefShown()) {
      this.briefShown.set(true);
      this.upload.set(FAILED);
    }
  }

  protected add(): void {
    this.files.update((f) => [...f, `notes-${++this.n}.md`]);
  }
  protected drop(name: string): void {
    this.files.update((f) => f.filter((x) => x !== name));
  }
}
