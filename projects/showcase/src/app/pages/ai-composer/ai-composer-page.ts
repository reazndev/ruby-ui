import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RubyAttachment,
  type RubyComposerLayout,
  RubyModelPicker,
  RubyPromptComposer,
} from '@reazndev/ruby-ui/ai';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { rubyPaperclip } from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { AI_IMPORTS } from '@showcase/pages/ai-shared/ai';
import { EFFORTS, MODELS, ScDemoChat } from '@showcase/pages/ai-shared/demo-chat';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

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
        [values]="{ look: look(), streaming: streaming(), dictation: dictation() }"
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
          <ruby-switch [(checked)]="streaming">Streaming</ruby-switch>
          <ruby-switch [(checked)]="dictation">Dictation</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-prompt-composer
            class="wide"
            [look]="look()"
            [streaming]="streaming()"
            [dictation]="dictation()"
          >
            <button
              rubyIconButton
              round
              [icon]="rubyPaperclip"
              aria-label="Attach a file"
            ></button>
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

  protected add(): void {
    this.files.update((f) => [...f, `notes-${++this.n}.md`]);
  }
  protected drop(name: string): void {
    this.files.update((f) => f.filter((x) => x !== name));
  }
}
