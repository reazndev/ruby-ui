import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuOption, RuSelectableList, RuSelectableLook } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { FILES } from '../data-shared/demo-data';

const VERSIONS: { name: string; label: string; look: RuSelectableLook; picked: string[] }[] = [
  { name: 'A', label: 'Check rows', look: 'check', picked: ['b', 'c'] },
  { name: 'B', label: 'Merged fill', look: 'merge', picked: ['b', 'c', 'e'] },
  { name: 'C', label: 'Raised pick', look: 'raised', picked: ['c'] },
];

@Component({
  selector: 'sc-data-selectable-list-page',
  imports: [SC_KIT, RuSelectableList, RuOption],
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
    </sc-page>
  `,
  styles: `.demo { width: 100%; max-width: 320px; }`,
})
export class DataSelectableListPage {
  protected readonly files = FILES;
  protected readonly versions = VERSIONS.map((v) => ({ ...v, picked: signal(v.picked) }));
}
