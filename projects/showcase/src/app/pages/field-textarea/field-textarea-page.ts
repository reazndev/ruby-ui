import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyTextarea } from '@reazndev/ruby-ui/fields';
import { rubyArrowUp, rubyAtSign, rubyPaperclip } from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { FIELD_IMPORTS, FIELD_STYLES } from '@showcase/pages/field-shared/field';

@Component({
  selector: 'sc-field-textarea-page',
  imports: [FIELD_IMPORTS, RubyTextarea, RubyIconButton, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Textarea"
      lede="Grows with its text. 20px corners instead of a pill."
    >
      <sc-versions>
        <sc-version
          name="well"
          label="Growing well, default"
        >
          <ruby-form-field class="col">
            <label rubyLabel>Description</label>
            <ruby-field>
              <textarea
                rubyTextarea
                rows="2"
                placeholder="What changed?"
              >
Moves the toast stack above sheets.</textarea>
            </ruby-field>
            <p rubyDescription>Markdown works here.</p>
          </ruby-form-field>
        </sc-version>
        <sc-version
          name="composer"
          label="Footer row with actions"
        >
          <ruby-form-field class="col">
            <label
              rubyLabel
              class="sr"
              >Comment</label
            >
            <ruby-field>
              <textarea
                rubyTextarea
                rows="2"
                placeholder="Leave a comment"
                (input)="comment.set($any($event.target).value)"
              ></textarea>
              <div class="ruby-field-footer">
                <button
                  rubyIconButton
                  size="sm"
                  round
                  [icon]="rubyPaperclip"
                  aria-label="Attach file"
                ></button>
                <button
                  rubyIconButton
                  size="sm"
                  round
                  [icon]="rubyAtSign"
                  aria-label="Mention someone"
                ></button>
                <span
                  class="count"
                  [class.over]="comment().length > max"
                  >{{ max - comment().length }}</span
                >
                <button
                  rubyIconButton
                  variant="primary"
                  size="sm"
                  round
                  [icon]="rubyArrowUp"
                  aria-label="Send"
                  [disabled]="!comment().trim()"
                ></button>
              </div>
            </ruby-field>
          </ruby-form-field>
        </sc-version>
      </sc-versions>

      <sc-section title="States">
        <ng-container *rubyLazy>
          <div class="states">
            <div class="state">
              <span class="cap">Empty</span>
              <ruby-field>
                <textarea
                  rubyTextarea
                  rows="3"
                  placeholder="Write something"
                  aria-label="Empty"
                ></textarea>
              </ruby-field>
            </div>
            <div class="state">
              <span class="cap">Capped at 5 lines</span>
              <ruby-field>
                <textarea
                  rubyTextarea
                  class="capped"
                  aria-label="Capped"
                  >{{ long }}</textarea>
              </ruby-field>
            </div>
            <div class="state">
              <span class="cap">Disabled</span>
              <ruby-field>
                <textarea
                  rubyTextarea
                  rows="2"
                  disabled
                  aria-label="Disabled"
                >
Locked while the review runs.</textarea>
              </ruby-field>
            </div>
          </div>
        </ng-container>
      </sc-section>
      <sc-section
        title="Playground"
        [values]="{ rows: rows(), readonly: readonly(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Rows
            <ruby-select
              [options]="rowOptions"
              [value]="rows()"
              (valueChange)="rows.set($event ?? 2)"
              aria-label="Minimum rows"
          /></label>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-form-field class="col">
            <label rubyLabel>Notes</label>
            <ruby-field>
              <textarea
                rubyTextarea
                [rows]="rows()"
                [readonly]="readonly()"
                [disabled]="disabled()"
                placeholder="Type, then press Enter for a new line"
              ></textarea>
            </ruby-field>
          </ruby-form-field>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    FIELD_STYLES,
    `
      .count {
        margin-left: auto;
        padding: 0 6px;
        color: var(--fg-3);
        font-size: 12px;
        font-variant-numeric: tabular-nums;
      }
      .count.over {
        color: var(--danger-fg);
      }
      .capped {
        max-height: calc(5 * 1.45em);
      }
    `,
  ],
})
export class FieldTextareaPage {
  protected readonly max = 280;
  protected readonly comment = signal('');
  protected readonly rows = signal(2);
  protected readonly rowOptions = [1, 2, 4].map((value) => ({ value, label: String(value) }));
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
  protected readonly long = Array.from(
    { length: 8 },
    (_, i) => `Line ${i + 1} of the release notes.`,
  ).join('\n');
  protected readonly rubyPaperclip = rubyPaperclip;
  protected readonly rubyAtSign = rubyAtSign;
  protected readonly rubyArrowUp = rubyArrowUp;
}
