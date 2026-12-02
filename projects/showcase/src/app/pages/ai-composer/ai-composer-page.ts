import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAttachment, RuModelPicker, RuPromptComposer, RuSegmented, RuToggle, ruPaperclip } from '@reazndev/ruby-ui';
import { AI_IMPORTS } from '../ai-shared/ai';
import { EFFORTS, MODELS, ScDemoChat } from '../ai-shared/demo-chat';

@Component({
  selector: 'sc-ai-composer-page',
  imports: [AI_IMPORTS, ScDemoChat, RuPromptComposer, RuAttachment, RuModelPicker, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Prompt composer" lede="Enter sends, Shift+Enter adds a line. Send morphs into stop while it streams.">
      <sc-section title="Auto: tray when wide, pill below 440px (default)">
        <div class="auto">
          <ru-segmented [value]="width()" (valueChange)="width.set($event ?? 640)" aria-label="Container width">
            <button [ruToggle]="360">360px</button>
            <button [ruToggle]="640">640px</button>
          </ru-segmented>
          <sc-demo-chat class="demo resizes" [style.width.px]="width()" />
        </div>
      </sc-section>

      <sc-versions>
        <sc-version name="tray" label="Notched tray, forced"><sc-demo-chat class="demo" look="tray" /></sc-version>
        <sc-version name="pill" label="Growing pill, forced"><sc-demo-chat class="demo" look="pill" /></sc-version>
      </sc-versions>

      <sc-section title="Dictating">
        <div class="states">
          <ru-prompt-composer look="tray" class="dictating">
            <button ruIconButton round [icon]="ruPaperclip" aria-label="Attach a file"></button>
            <ru-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />
          </ru-prompt-composer>
          <ru-prompt-composer look="pill" class="dictating">
            <button ruIconButton round [icon]="ruPaperclip" aria-label="Attach a file"></button>
          </ru-prompt-composer>
        </div>
      </sc-section>

      <sc-section title="Attached and streaming">
        <div class="states">
          <ru-prompt-composer look="tray" streaming>
            @for (f of files(); track f) {
              <ru-attachment [name]="f" (removed)="drop(f)" />
            }
            <button ruIconButton round [icon]="ruPaperclip" aria-label="Attach a file" (click)="add()"></button>
            <ru-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />
          </ru-prompt-composer>
          <ru-prompt-composer look="pill" streaming>
            <ru-attachment name="screenshot.png" />
            <button ruIconButton round [icon]="ruPaperclip" aria-label="Attach a file"></button>
          </ru-prompt-composer>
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
  protected readonly ruPaperclip = ruPaperclip;
  private n = 0;

  protected add(): void {
    this.files.update((f) => [...f, `notes-${++this.n}.md`]);
  }
  protected drop(name: string): void {
    this.files.update((f) => f.filter((x) => x !== name));
  }
}
