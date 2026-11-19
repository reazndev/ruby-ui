import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuIconButton, RuTextarea, ruArrowUp, ruAtSign, ruPaperclip } from '@ruby/ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-textarea-page',
  imports: [FIELD_IMPORTS, RuTextarea, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Textarea" lede="Grows with its text. 20px corners instead of a pill.">
      <sc-versions>
        <sc-version name="A" label="Growing well">
          <ru-form-field class="col">
            <label ruLabel>Description</label>
            <ru-field>
              <textarea ruTextarea rows="2" placeholder="What changed?">Moves the toast stack above sheets.</textarea>
            </ru-field>
            <p ruDescription>Markdown works here.</p>
          </ru-form-field>
        </sc-version>
        <sc-version name="B" label="Composer">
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
        <sc-version name="C" label="Inline note">
          <ru-form-field class="col">
            <label ruLabel class="sr">Note</label>
            <ru-field variant="inline">
              <textarea ruTextarea placeholder="Add a note…">Ship after the Safari fix lands. Check the tabs join at 390px.</textarea>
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
    `,
  ],
})
export class FieldTextareaPage {
  protected readonly max = 280;
  protected readonly comment = signal('');
  protected readonly long = Array.from({ length: 8 }, (_, i) => `Line ${i + 1} of the release notes.`).join('\n');
  protected readonly ruPaperclip = ruPaperclip;
  protected readonly ruAtSign = ruAtSign;
  protected readonly ruArrowUp = ruArrowUp;
}
