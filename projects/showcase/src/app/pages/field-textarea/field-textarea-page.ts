import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyTextarea } from '@reazndev/ruby-ui/fields';
import { rubyArrowUp, rubyAtSign, rubyPaperclip } from '@reazndev/ruby-ui/icons';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-textarea-page',
  imports: [FIELD_IMPORTS, RubyTextarea, RubyIconButton, RubySegmented, RubySwitch, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Textarea" lede="Grows with its text. 20px corners instead of a pill.">
      <sc-section title="Playground">
        <div class="controls">
          <ruby-segmented [(value)]="rows" aria-label="Minimum rows">
            <button [rubyToggle]="1">1 row</button>
            <button [rubyToggle]="2">2 rows</button>
            <button [rubyToggle]="4">4 rows</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="footer">Footer</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ruby-form-field class="col">
          <label rubyLabel>Notes</label>
          <ruby-field>
            <textarea rubyTextarea [rows]="rows()" [disabled]="disabled()" placeholder="Type, then press Enter for a new line"></textarea>
            @if (footer()) {
              <div class="ruby-field-footer">
                <button rubyIconButton size="sm" round [icon]="rubyPaperclip" aria-label="Attach file" [disabled]="disabled()"></button>
                <button rubyIconButton variant="primary" size="sm" round [icon]="rubyArrowUp" aria-label="Send" class="send" [disabled]="disabled()"></button>
              </div>
            }
          </ruby-field>
        </ruby-form-field>
      </sc-section>

      <sc-versions>
        <sc-version name="well" label="Growing well, default">
          <ruby-form-field class="col">
            <label rubyLabel>Description</label>
            <ruby-field>
              <textarea rubyTextarea rows="2" placeholder="What changed?">Moves the toast stack above sheets.</textarea>
            </ruby-field>
            <p rubyDescription>Markdown works here.</p>
          </ruby-form-field>
        </sc-version>
        <sc-version name="composer" label="Footer row with actions">
          <ruby-form-field class="col">
            <label rubyLabel class="sr">Comment</label>
            <ruby-field>
              <textarea rubyTextarea rows="2" placeholder="Leave a comment" (input)="comment.set($any($event.target).value)"></textarea>
              <div class="ruby-field-footer">
                <button rubyIconButton size="sm" round [icon]="rubyPaperclip" aria-label="Attach file"></button>
                <button rubyIconButton size="sm" round [icon]="rubyAtSign" aria-label="Mention someone"></button>
                <span class="count" [class.over]="comment().length > max">{{ max - comment().length }}</span>
                <button rubyIconButton variant="primary" size="sm" round [icon]="rubyArrowUp" aria-label="Send" [disabled]="!comment().trim()"></button>
              </div>
            </ruby-field>
          </ruby-form-field>
        </sc-version>
      </sc-versions>

      <sc-section title="States">
        <div class="states">
          <div class="state">
            <span class="cap">Empty</span>
            <ruby-field><textarea rubyTextarea rows="3" placeholder="Write something" aria-label="Empty"></textarea></ruby-field>
          </div>
          <div class="state">
            <span class="cap">Capped at 5 lines</span>
            <ruby-field>
              <textarea rubyTextarea class="capped" aria-label="Capped">{{ long }}</textarea>
            </ruby-field>
          </div>
          <div class="state">
            <span class="cap">Disabled</span>
            <ruby-field><textarea rubyTextarea rows="2" disabled aria-label="Disabled">Locked while the review runs.</textarea></ruby-field>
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
  protected readonly rubyPaperclip = rubyPaperclip;
  protected readonly rubyAtSign = rubyAtSign;
  protected readonly rubyArrowUp = rubyArrowUp;
}
