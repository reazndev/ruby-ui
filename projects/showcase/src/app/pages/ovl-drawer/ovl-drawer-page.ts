import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import {
  RubyIcon,
  rubyCalendar,
  rubyClock,
  rubyFilter,
  rubyMapPin,
} from '@reazndev/ruby-ui/icons';
import { RubyDialogImports, RubyDrawer, RubyDrawerSide } from '@reazndev/ruby-ui/overlays';
import { SC_KIT } from '../../kit/kit';
import { OVL_STYLES } from '../ovl-shared/ovl-shared';

const SNAPS = { full: [1], half: [0.45, 1], thirds: [0.3, 0.6, 1] } as const;

@Component({
  selector: 'sc-ovl-drawer-page',
  imports: [SC_KIT, RubyDialogImports, RubyDrawer, RubyButton, RubyIcon, RubySegmented, RubyToggle, RubySwitch, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Drawer" lede="A sheet that follows the finger and snaps. Drag it down to close.">
      <sc-versions>
        <sc-version name="Snap points" label='side="bottom" [snapPoints], default'>
          <button rubyButton [icon]="mapPin" [rubyDialogTrigger]="snapping">Details</button>
        </sc-version>
        <sc-version name="Side sheet" label='side="right"'>
          <button rubyButton [icon]="filter" [rubyDialogTrigger]="sideSheet">Filters</button>
        </sc-version>
      </sc-versions>

      <sc-section title="Live">
        <div class="controls">
          <ruby-segmented [value]="side()" (valueChange)="side.set($event ?? 'bottom')" aria-label="Side">
            <button rubyToggle="bottom">bottom</button>
            <button rubyToggle="right">right</button>
          </ruby-segmented>
          <ruby-segmented [value]="snaps()" (valueChange)="snaps.set($event ?? 'half')" aria-label="Snap points">
            <button rubyToggle="full">[1]</button>
            <button rubyToggle="half">[0.45, 1]</button>
            <button rubyToggle="thirds">[0.3, 0.6, 1]</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="long">Long content</ruby-switch>
        </div>
        <div class="row start">
          <button rubyButton [rubyDialogTrigger]="live">Open</button>
          <button rubyButton variant="ghost" [rubyDialogTrigger]="host">From a dialog</button>
        </div>
      </sc-section>
    </sc-page>

    <ng-template #snapping>
      <ruby-drawer [snapPoints]="[0.45, 1]" label="Studio Pesto">
        <ng-container *ngTemplateOutlet="studio" />
        <!-- Here, not in the shared template: rubyDialogClose finds its drawer where it is written. -->
        <div class="row end"><button rubyButton variant="primary" rubyDialogClose>Book</button></div>
      </ruby-drawer>
    </ng-template>

    <ng-template #sideSheet>
      <ruby-drawer side="right" label="Filters">
        <p class="title">Filters</p>
        <p class="muted">Swipe right or press Escape to close.</p>
        @for (r of rows; track r.label) {
          <div class="item"><ruby-icon [icon]="r.icon" /><span>{{ r.label }}</span></div>
        }
        <div class="row end"><button rubyButton variant="primary" rubyDialogClose>Apply</button></div>
      </ruby-drawer>
    </ng-template>

    <ng-template #live>
      <ruby-drawer [side]="side()" [snapPoints]="snapPoints()" label="Studio Pesto">
        <ng-container *ngTemplateOutlet="studio" />
        <!-- Here, not in the shared template: rubyDialogClose finds its drawer where it is written. -->
        <div class="row end"><button rubyButton variant="primary" rubyDialogClose>Book</button></div>
      </ruby-drawer>
    </ng-template>

    <ng-template #host>
      <ruby-dialog>
        <h2 rubyDialogTitle>Book a slot</h2>
        <p rubyDialogDescription>Pick a studio first; the details open in a drawer over this dialog.</p>
        <footer rubyDialogActions>
          <button rubyButton variant="ghost" rubyDialogClose>Cancel</button>
          <button rubyButton variant="primary" [rubyDialogTrigger]="live">Studio details</button>
        </footer>
      </ruby-dialog>
    </ng-template>

    <ng-template #studio>
      <p class="title">Studio Pesto</p>
      <p class="muted">Drag up for the full sheet, down to close.</p>
      @for (r of rows; track r.label) {
        <div class="item"><ruby-icon [icon]="r.icon" /><span>{{ r.label }}</span></div>
      }
      @if (long()) {
        @for (n of notes; track $index) {
          <p class="muted">{{ n }}</p>
        }
      }
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .item { display: flex; align-items: center; gap: 10px; padding: 10px 2px; border-bottom: 1px solid var(--row-line); font-size: 14px; }
    .item ruby-icon { font-size: 18px; color: var(--fg-3); }
    .end { justify-content: flex-end; margin-top: 8px; }
    .start { justify-content: flex-start; width: 100%; margin-top: 12px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; width: 100%; }
  `,
})
export class OvlDrawerPage {
  protected readonly mapPin = rubyMapPin;
  protected readonly filter = rubyFilter;
  protected readonly side = signal<RubyDrawerSide>('bottom');
  protected readonly snaps = signal<keyof typeof SNAPS>('half');
  protected readonly snapPoints = computed(() => SNAPS[this.snaps()]);
  protected readonly long = signal(true);
  protected readonly rows = [
    { icon: rubyMapPin, label: 'Langstrasse 12, Zürich' },
    { icon: rubyClock, label: 'Open until 22:00' },
    { icon: rubyCalendar, label: 'Next free slot Thursday' },
  ];
  protected readonly notes = Array.from(
    { length: 10 },
    (_, i) => `Room ${i + 1}: daylight, a grey backdrop, two strobes and a tethering desk.`,
  );
}
