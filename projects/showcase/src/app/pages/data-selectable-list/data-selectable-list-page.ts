import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAvatar, RuOption, RuSegmented, RuSelectableList, RuSelectableLook, RuSwitch, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { FILES } from '../data-shared/demo-data';

const VERSIONS: { name: string; label: string; look: RuSelectableLook; picked: string[] }[] = [
  { name: 'Check rows', label: 'look="check", default', look: 'check', picked: ['b', 'c', 'e'] },
  { name: 'Raised pick', label: 'look="raised"', look: 'raised', picked: ['b', 'c', 'e'] },
];

@Component({
  selector: 'sc-data-selectable-list-page',
  imports: [SC_KIT, RuSelectableList, RuOption, RuAvatar, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Selectable list" lede="Click, Shift-click, arrows.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-selectable-list class="demo" [look]="v.look" [(value)]="v.picked" aria-label="Files">
              @for (f of files; track f.id) {
                <div ruOption [value]="f.id">{{ f.name }}<span ruMeta>{{ f.size }}</span></div>
              }
            </ru-selectable-list>
          </sc-version>
        }
      </sc-versions>
      <sc-section title="Playground">
        <div class="controls">
          <ru-segmented [value]="look()" (valueChange)="look.set($event ?? 'check')" aria-label="Look">
            <button ruToggle="check">Check</button>
            <button ruToggle="raised">Raised</button>
          </ru-segmented>
          <ru-switch [(checked)]="multiple">Multiple</ru-switch>
        </div>
        <ru-selectable-list class="demo" [look]="look()" [multiple]="multiple()" [(value)]="played" aria-label="Playground files">
          @for (f of files; track f.id) {
            <div ruOption [value]="f.id">{{ f.name }}<span ruMeta>{{ f.size }}</span></div>
          }
        </ru-selectable-list>
      </sc-section>
      <sc-section title="Disabled row">
        <ru-selectable-list class="demo" [(value)]="withDisabled" aria-label="Files with a locked one">
          @for (f of files.slice(0, 4); track f.id) {
            <div ruOption [value]="f.id" [disabled]="f.id === 'b'">{{ f.name }}<span ruMeta>{{ f.size }}</span></div>
          }
        </ru-selectable-list>
      </sc-section>
      <sc-section title="Single pick, two lines">
        <ru-selectable-list class="demo" [multiple]="false" [(value)]="person" aria-label="Owner">
          @for (p of people; track p.id) {
            <div ruOption [value]="p.id">
              <ru-avatar ruOptionLead [name]="p.name" [size]="28" />
              <span ruOptionLabel>{{ p.name }}</span>
              <span ruOptionHint>{{ p.role }}</span>
            </div>
          }
        </ru-selectable-list>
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
    { id: 'ada', name: 'Ada Lovelace', role: 'Owner' },
    { id: 'grace', name: 'Grace Hopper', role: 'Reviewer' },
    { id: 'alan', name: 'Alan Turing', role: 'Guest' },
  ];
  protected readonly person = signal(['grace']);
  protected readonly withDisabled = signal(['a']);
  protected readonly look = signal<RuSelectableLook>('check');
  protected readonly multiple = signal(true);
  protected readonly played = signal(['a', 'b']);
  protected readonly versions = VERSIONS.map((v) => ({ ...v, picked: signal(v.picked) }));
}
