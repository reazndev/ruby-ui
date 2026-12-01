import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuIconButton, RuSegmented, RuSwitch, RuTextarea, RuToggle, ruArrowUp, ruAtSign, ruPaperclip } from '@reazndev/ruby-ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-textarea-page',
  imports: [FIELD_IMPORTS, RuTextarea, RuIconButton, RuSegmented, RuSwitch, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Textarea" lede="Grows with its text. 20px corners instead of a pill.">
      <sc-section title="Playground">
        <div class="controls">
          <ru-segmented [(value)]="rows" aria-label="Minimum rows">
            <button [ruToggle]="1">1 row</button>
            <button [ruToggle]="2">2 rows</button>
            <button [ruToggle]="4">4 rows</button>
          </ru-segmented>
          <ru-switch [(checked)]="footer">Footer</ru-switch>
          <ru-switch [(checked)]="disabled">Disabled</ru-switch>
        </div>
        <ru-form-field class="col">
          <label ruLabel>Notes</label>
          <ru-field>
            <textarea ruTextarea [rows]="rows()" [disabled]="disabled()" placeholder="Type, then press Enter for a new line"></textarea>
            @if (footer()) {
              <div class="ru-field-footer">
                <button ruIconButton size="sm" round [icon]="ruPaperclip" aria-label="Attach file" [disabled]="disabled()"></button>
                <button ruIconButton variant="primary" size="sm" round [icon]="ruArrowUp" aria-label="Send" class="send" [disabled]="disabled()"></button>
              </div>
            }
          </ru-field>
        </ru-form-field>
      </sc-section>

      <sc-versions>
        <sc-version name="well" label="Growing well, default">
          <ru-form-field class="col">
            <label ruLabel>Description</label>
            <ru-field>
              <textarea ruTextarea rows="2" placeholder="What changed?">Moves the toast stack above sheets.</textarea>
            </ru-field>
            <p ruDescription>Markdown works here.</p>
          </ru-form-field>
        </sc-version>
        <sc-version name="composer" label="Footer row with actions">
          <ru-form-field class="col">
            <label ruLabel class="sr">Comment</label>
            <ru-field>
              <textarea ruTextarea rows="2" placeholder="Leave a comment" (input)="comment.set($any($event.target).value)"></textarea>
              <div class="ru-field-footer">
                <button ruIconButton size="sm" round [icon]="ruPaperclip" aria-label="Attach file"></button>
                <button ruIconButton size="sm" round [icon]="ruAtSign" aria-label="Mention someone"></button>
                <span class="count" [class.over]="comment().length > max">{{ max - comment().length }}</span>
                <button ruIconButton variant="primary" size="sm" round [icon]="ruArrowUp" aria-label="Send" [disabled]="!comment().trim()"></button>
              </div>
            </ru-field>
          </ru-form-field>
        </sc-version>
      </sc-versions>

      <sc-section title="States">
        <div class="states">
          <div class="state">
            <span class="cap">Empty</span>
            <ru-field><textarea ruTextarea rows="3" placeholder="Write something" aria-label="Empty"></textarea></ru-field>
          </div>
          <div class="state">
            <span class="cap">Capped at 5 lines</span>
            <ru-field>
              <textarea ruTextarea class="capped" aria-label="Capped">{{ long }}</textarea>
            </ru-field>
          </div>
          <div class="state">
            <span class="cap">Disabled</span>
            <ru-field><textarea ruTextarea rows="2" disabled aria-label="Disabled">Locked while the review runs.</textarea></ru-field>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [
    FIELD_STYLES,
    `
      .count { margin-left: auto; padding: 0 6px; color: var(--fg-3); font-size: 12px; font-variant-numeric: tabular-nums; }
      .count.over { color: var(--danger-fg); }
      .capped { max-height: calc(5 * 1.45em); }
      .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }
      .send { margin-left: auto; }
    `,
  ],
})
export class FieldTextareaPage {
  protected readonly max = 280;
  protected readonly comment = signal('');
  protected readonly rows = signal(2);
  protected readonly footer = signal(false);
  protected readonly disabled = signal(false);
  protected readonly long = Array.from({ length: 8 }, (_, i) => `Line ${i + 1} of the release notes.`).join('\n');
  protected readonly ruPaperclip = ruPaperclip;
  protected readonly ruAtSign = ruAtSign;
  protected readonly ruArrowUp = ruArrowUp;
}
