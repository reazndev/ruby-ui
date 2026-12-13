import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAttachment, RubyModelPicker, RubyPromptComposer } from '@reazndev/ruby-ui/ai';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { rubyPaperclip } from '@reazndev/ruby-ui/icons';
import { AI_IMPORTS } from '../ai-shared/ai';
import { EFFORTS, MODELS, ScDemoChat } from '../ai-shared/demo-chat';

@Component({
  selector: 'sc-ai-composer-page',
  imports: [AI_IMPORTS, ScDemoChat, RubyPromptComposer, RubyAttachment, RubyModelPicker, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Prompt composer" lede="Enter sends, Shift+Enter adds a line. Send morphs into stop while it streams.">
      <sc-section title="Auto: tray when wide, pill below 440px (default)">
        <div class="controls">
          <ruby-segmented [value]="width()" (valueChange)="width.set($event ?? 640)" aria-label="Container width">
            <button [rubyToggle]="360">360px</button>
            <button [rubyToggle]="640">640px</button>
          </ruby-segmented>
        </div>
        <div class="auto">
          <sc-demo-chat class="demo resizes" [style.width.px]="width()" />
        </div>
      </sc-section>

      <sc-versions>
        <sc-version name="tray" label="Notched tray, forced"><sc-demo-chat class="demo" look="tray" /></sc-version>
        <sc-version name="pill" label="Growing pill, forced"><sc-demo-chat class="demo" look="pill" /></sc-version>
      </sc-versions>

      <sc-section title="Dictating">
        <div class="states">
          <ruby-prompt-composer look="tray" class="dictating">
            <button rubyIconButton round [icon]="rubyPaperclip" aria-label="Attach a file"></button>
            <ruby-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />
          </ruby-prompt-composer>
          <ruby-prompt-composer look="pill" class="dictating">
            <button rubyIconButton round [icon]="rubyPaperclip" aria-label="Attach a file"></button>
          </ruby-prompt-composer>
        </div>
      </sc-section>

      <sc-section title="Attached and streaming">
        <div class="states">
          <ruby-prompt-composer look="tray" streaming>
            @for (f of files(); track f) {
              <ruby-attachment [name]="f" (removed)="drop(f)" />
            }
            <button rubyIconButton round [icon]="rubyPaperclip" aria-label="Attach a file" (click)="add()"></button>
            <ruby-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />
          </ruby-prompt-composer>
          <ruby-prompt-composer look="pill" streaming>
            <ruby-attachment name="screenshot.png" />
            <button rubyIconButton round [icon]="rubyPaperclip" aria-label="Attach a file"></button>
          </ruby-prompt-composer>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { height: 320px; }
    .auto { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
    .resizes { max-width: 100%; transition: width var(--t-morph) var(--ease-io); }
    .states { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; width: 100%; align-items: end; }
  `,
})
export class AiComposerPage {
  protected readonly width = signal(640);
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
