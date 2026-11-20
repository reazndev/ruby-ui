import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RU_DIALOG, RuButton, RuDrawer, RuIcon, ruCalendar, ruClock, ruFilter, ruMapPin, ruSlidersHorizontal } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { OVL_STYLES } from '../ovl-shared/ovl-shared';

@Component({
  selector: 'sc-ovl-drawer-page',
  imports: [SC_KIT, RU_DIALOG, RuDrawer, RuButton, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Drawer" lede="A sheet that follows the finger and snaps. Drag it down to close.">
      <sc-versions>
        <sc-version name="A" label="Snap points">
          <button ruButton [icon]="mapPin" [ruDialogTrigger]="snapping">Details</button>
        </sc-version>
        <sc-version name="B" label="Side sheet">
          <button ruButton [icon]="filter" [ruDialogTrigger]="side">Filters</button>
        </sc-version>
        <sc-version name="C" label="Fit content">
          <button ruButton [icon]="sliders" [ruDialogTrigger]="fit">Options</button>
        </sc-version>
      </sc-versions>
    </sc-page>

    <ng-template #snapping>
      <ru-drawer [snapPoints]="[0.45, 1]" label="Studio Aurora">
        <p class="title">Studio Aurora</p>
        <p class="muted">Drag up for the full sheet, down to close.</p>
        @for (r of rows; track r.label) {
          <div class="item"><ru-icon [icon]="r.icon" /><span>{{ r.label }}</span></div>
        }
        <p class="muted">The rest of the content shows once the sheet is fully open. Scroll inside it; drag from the top edge to move the sheet.</p>
        <div class="tall"></div>
      </ru-drawer>
    </ng-template>

    <ng-template #side>
      <ru-drawer side="right" label="Filters">
        <p class="title">Filters</p>
        <p class="muted">Swipe right or press Escape to close.</p>
        @for (r of rows; track r.label) {
          <div class="item"><ru-icon [icon]="r.icon" /><span>{{ r.label }}</span></div>
        }
        <div class="row end"><button ruButton variant="primary" ruDialogClose>Apply</button></div>
      </ru-drawer>
    </ng-template>

    <ng-template #fit>
      <ru-drawer label="Options">
        <p class="title">Options</p>
        <p class="muted">Sized to its content.</p>
        <div class="row end">
          <button ruButton variant="ghost" ruDialogClose>Cancel</button>
          <button ruButton variant="primary" ruDialogClose>Done</button>
        </div>
      </ru-drawer>
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .item { display: flex; align-items: center; gap: 10px; padding: 10px 2px; border-bottom: 1px solid var(--row-line); font-size: 14px; }
    .item ru-icon { font-size: 18px; color: var(--fg-3); }
    .end { justify-content: flex-end; margin-top: 8px; }
    .tall { height: 360px; flex: none; }
  `,
})
export class OvlDrawerPage {
  protected readonly mapPin = ruMapPin;
  protected readonly filter = ruFilter;
  protected readonly sliders = ruSlidersHorizontal;
  protected readonly rows = [
    { icon: ruMapPin, label: 'Langstrasse 12, Zürich' },
    { icon: ruClock, label: 'Open until 22:00' },
    { icon: ruCalendar, label: 'Next free slot Thursday' },
  ];
}
