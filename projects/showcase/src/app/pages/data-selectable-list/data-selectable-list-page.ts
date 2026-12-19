import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyAvatar } from '@reazndev/ruby-ui/display';
import {
  RubyListbox,
  type RubyListboxLook,
  RubyOption,
  RubySelect,
} from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { FILES } from '@showcase/pages/data-shared/demo-data';
import { GUEST, OWNER, REVIEWER } from '@showcase/pages/demo-people';

const VERSIONS: Array<{ name: string; label: string; look: RubyListboxLook; picked: string[] }> = [
  { name: 'Tint rows', label: 'look="pill"', look: 'pill', picked: ['b', 'c', 'e'] },
];

@Component({
  selector: 'sc-data-selectable-list-page',
  imports: [SC_KIT, RubyListbox, RubyOption, RubyAvatar, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Custom rows"
      lede="Use rubyOption to put your own content in a listbox."
    >
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version
            [name]="v.name"
            [label]="v.label"
          >
            <ruby-listbox
              class="demo"
              mode="multiple"
              bare
              [look]="v.look"
              [(value)]="v.picked"
              aria-label="Files"
            >
              @for (f of files; track f.id) {
                <div
                  rubyOption
                  [value]="f.id"
                  >{{ f.name }}<span rubyMeta>{{ f.size }}</span></div
                >
              }
            </ruby-listbox>
          </sc-version>
        }
      </sc-versions>
      <sc-section title="Disabled row">
        <ng-container *rubyLazy>
          <ruby-listbox
            mode="multiple"
            bare
            class="demo"
            [(value)]="withDisabled"
            aria-label="Files with a locked one"
          >
            @for (f of files.slice(0, 4); track f.id) {
              <div
                rubyOption
                [value]="f.id"
                [disabled]="f.id === 'b'"
                >{{ f.name }}<span rubyMeta>{{ f.size }}</span></div
              >
            }
          </ruby-listbox>
        </ng-container>
      </sc-section>
      <sc-section title="Single pick, two lines">
        <ng-container *rubyLazy>
          <ruby-listbox
            class="demo"
            bare
            [(value)]="person"
            aria-label="Owner"
          >
            @for (p of people; track p.id) {
              <div
                rubyOption
                [value]="p.id"
              >
                <ruby-avatar
                  rubyOptionLead
                  [name]="p.name"
                  [size]="28"
                />
                <span rubyOptionLabel>{{ p.name }}</span>
                <span rubyOptionHint>{{ p.role }}</span>
              </div>
            }
          </ruby-listbox>
        </ng-container>
      </sc-section>
      <sc-section
        title="Playground"
        [values]="{ multiple: multiple(), look: look(), disabledRow: disabledRow() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="multiple">Multiple</ruby-switch>
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="looks"
              [value]="look()"
              (valueChange)="look.set($event ?? 'pill')"
              aria-label="Look"
          /></label>
          <ruby-switch [(checked)]="disabledRow">Disabled row</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-listbox
            class="demo"
            bare
            [mode]="multiple() ? 'multiple' : 'single'"
            [look]="look()"
            [(value)]="played"
            aria-label="Playground files"
          >
            @for (f of files; track f.id) {
              <div
                rubyOption
                [value]="f.id"
                [disabled]="disabledRow() && f.id === 'b'"
                >{{ f.name }}<span rubyMeta>{{ f.size }}</span></div
              >
            }
          </ruby-listbox>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo {
      width: 100%;
      max-width: 320px;
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }
  `,
})
export class DataSelectableListPage {
  protected readonly files = FILES;
  protected readonly people = [
    { ...OWNER, role: 'Owner' },
    { ...REVIEWER, role: 'Reviewer' },
    { ...GUEST, role: 'Guest' },
  ];
  protected readonly person = signal([REVIEWER.id]);
  protected readonly withDisabled = signal(['a']);
  protected readonly multiple = signal(true);
  protected readonly look = signal<RubyListboxLook>('pill');
  protected readonly looks = (['pill', 'thumb'] as const).map((value) => ({ value, label: value }));
  protected readonly played = signal(['a', 'b']);
  protected readonly disabledRow = signal(false);
  protected readonly versions = VERSIONS.map((v) => ({ ...v, picked: signal(v.picked) }));
}
