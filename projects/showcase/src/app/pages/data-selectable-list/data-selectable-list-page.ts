import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { RubyOption, RubySelectableList, RubySelectableLook } from '@reazndev/ruby-ui/data';
import { RubyAvatar } from '@reazndev/ruby-ui/display';
import { GUEST, OWNER, REVIEWER } from '../demo-people';
import { SC_KIT } from '../../kit/kit';
import { FILES } from '../data-shared/demo-data';

const VERSIONS: { name: string; label: string; look: RubySelectableLook; picked: string[] }[] = [
  { name: 'Tint rows', label: 'look="tint", default', look: 'tint', picked: ['b', 'c', 'e'] },
];

@Component({
  selector: 'sc-data-selectable-list-page',
  imports: [SC_KIT, RubySelectableList, RubyOption, RubyAvatar, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Selectable list" lede="Click, Shift-click, arrows.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ruby-selectable-list
              class="demo"
              [look]="v.look"
              [(value)]="v.picked"
              aria-label="Files">
              @for (f of files; track f.id) {
                <div rubyOption [value]="f.id">{{ f.name }}<span rubyMeta>{{ f.size }}</span></div>
              }
            </ruby-selectable-list>
          </sc-version>
        }
      </sc-versions>
            <sc-section title="Disabled row">
        <ng-container *rubyLazy>
          <ruby-selectable-list class="demo" [(value)]="withDisabled" aria-label="Files with a locked one">
            @for (f of files.slice(0, 4); track f.id) {
              <div rubyOption [value]="f.id" [disabled]="f.id === 'b'">{{ f.name }}<span rubyMeta>{{ f.size }}</span></div>
            }
          </ruby-selectable-list>
        </ng-container>
      </sc-section>
      <sc-section title="Single pick, two lines">
        <ng-container *rubyLazy>
          <ruby-selectable-list
            class="demo"
            [multiple]="false"
            [(value)]="person"
            aria-label="Owner">
            @for (p of people; track p.id) {
              <div rubyOption [value]="p.id">
                <ruby-avatar rubyOptionLead [name]="p.name" [size]="28" />
                <span rubyOptionLabel>{{ p.name }}</span>
                <span rubyOptionHint>{{ p.role }}</span>
              </div>
            }
          </ruby-selectable-list>
        </ng-container>
      </sc-section>
      <sc-section title="Playground" [values]="{ multiple: multiple(), look: look() }">
        <div *rubyLazy class="controls">
          <ruby-switch [(checked)]="multiple">Multiple</ruby-switch>
          <label class="ctrl">Look <ruby-select
            [options]="looks"
            [value]="look()"
            (valueChange)="look.set($event ?? 'tint')"
            aria-label="Look" /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-selectable-list
            class="demo"
            [multiple]="multiple()"
            [look]="look()"
            [(value)]="played"
            aria-label="Playground files">
            @for (f of files; track f.id) {
              <div rubyOption [value]="f.id">{{ f.name }}<span rubyMeta>{{ f.size }}</span></div>
            }
          </ruby-selectable-list>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; max-width: 320px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 16px; }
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
  protected readonly look = signal<RubySelectableLook>('tint');
  protected readonly looks = (['tint', 'thumb'] as const).map((value) => ({ value, label: value }));
  protected readonly played = signal(['a', 'b']);
  protected readonly versions = VERSIONS.map((v) => ({ ...v, picked: signal(v.picked) }));
}
