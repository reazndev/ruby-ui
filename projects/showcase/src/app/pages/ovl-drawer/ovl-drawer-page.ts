import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, linkedSignal, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { rubyCalendar, rubyClock, rubyFilter, RubyIcon, rubyMapPin } from '@reazndev/ruby-ui/icons';
import { RubyDialogImports, RubyDrawer, type RubyDrawerSide } from '@reazndev/ruby-ui/overlays';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { OVL_STYLES } from '@showcase/pages/ovl-shared/ovl-shared';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const SNAPS = { full: [1], half: [0.45, 1], thirds: [0.3, 0.6, 1] } as const;

@Component({
  selector: 'sc-ovl-drawer-page',
  imports: [
    SC_KIT,
    RubyDialogImports,
    RubyDrawer,
    RubyButton,
    RubyIcon,
    RubySelect,
    RubySwitch,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Drawer"
      lede="A sheet that follows the finger and snaps. Drag it down to close."
    >
      <sc-versions>
        <sc-version
          name="Snap points"
          label='side="bottom" [snapPoints], default'
        >
          <button
            rubyButton
            [icon]="mapPin"
            [rubyDialogTrigger]="snapping"
            >Details</button
          >
        </sc-version>
        <sc-version
          name="Side sheet"
          label='side="right"'
        >
          <button
            rubyButton
            [icon]="filter"
            [rubyDialogTrigger]="sideSheet"
            >Filters</button
          >
        </sc-version>
      </sc-versions>

      <sc-section title="Long content">
        <ng-container *rubyLazy>
          <button
            rubyButton
            [icon]="mapPin"
            [rubyDialogTrigger]="longSheet"
            >Rooms</button
          >
        </ng-container>
      </sc-section>

      <sc-section title="From a dialog">
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="ghost"
            [rubyDialogTrigger]="host"
            >Book a slot</button
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          side: side(),
          snapPoints: snapPoints(),
          snap: snap(),
          dismissible: dismissible(),
          handleOnly: handleOnly(),
          modal: modal(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Side
            <ruby-select
              [options]="sideOptions"
              [value]="side()"
              (valueChange)="side.set($event ?? 'bottom')"
              aria-label="Side"
          /></label>
          <label class="ctrl"
            >Snap points
            <ruby-select
              [options]="snapOptions"
              [value]="snaps()"
              (valueChange)="snaps.set($event ?? 'full')"
              aria-label="Snap points"
          /></label>
          <label class="ctrl"
            >Opens at
            <ruby-select
              [options]="snapIndexOptions()"
              [value]="snap()"
              (valueChange)="snap.set($event ?? 0)"
              aria-label="Opens at"
          /></label>
          <ruby-switch [(checked)]="dismissible">Dismissible</ruby-switch>
          <ruby-switch [(checked)]="handleOnly">Drag by handle only</ruby-switch>
          <ruby-switch [(checked)]="modal">Modal</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <button
            rubyButton
            [rubyDialogTrigger]="live"
            [rubyDialogTriggerModal]="modal()"
            >Open</button
          >
          <ng-template #live>
            <ruby-drawer
              [side]="side()"
              [snapPoints]="snapPoints()"
              [(snap)]="snap"
              [dismissible]="dismissible()"
              [handleOnly]="handleOnly()"
              label="Studio Pesto"
            >
              <p class="title">Studio Pesto</p>
              <p class="muted">Drag up for the full sheet, down to close.</p>
              <div class="row end"
                ><button
                  rubyButton
                  variant="primary"
                  rubyDialogClose
                  >Book</button
                ></div
              >
            </ruby-drawer>
          </ng-template>
        </ng-container>
      </sc-section>
    </sc-page>

    <ng-template #snapping>
      <ruby-drawer
        [snapPoints]="[0.45, 1]"
        label="Studio Pesto"
      >
        <ng-container *ngTemplateOutlet="studio" />
        <!-- Here, not in the shared template: rubyDialogClose finds its drawer where it is written. -->
        <div class="row end"
          ><button
            rubyButton
            variant="primary"
            rubyDialogClose
            >Book</button
          ></div
        >
      </ruby-drawer>
    </ng-template>

    <ng-template #sideSheet>
      <ruby-drawer
        side="right"
        label="Filters"
      >
        <p class="title">Filters</p>
        <p class="muted">Swipe right or press Escape to close.</p>
        @for (r of rows; track r.label) {
          <div class="item"
            ><ruby-icon [icon]="r.icon" /><span>{{ r.label }}</span></div
          >
        }
        <div class="row end"
          ><button
            rubyButton
            variant="primary"
            rubyDialogClose
            >Apply</button
          ></div
        >
      </ruby-drawer>
    </ng-template>

    <ng-template #longSheet>
      <ruby-drawer
        [snapPoints]="[0.45, 1]"
        label="Rooms"
      >
        <ng-container *ngTemplateOutlet="studio" />
        @for (n of notes; track $index) {
          <p class="muted">{{ n }}</p>
        }
        <div class="row end"
          ><button
            rubyButton
            variant="primary"
            rubyDialogClose
            >Book</button
          ></div
        >
      </ruby-drawer>
    </ng-template>

    <ng-template #host>
      <ruby-dialog>
        <h2 rubyDialogTitle>Book a slot</h2>
        <p rubyDialogDescription
          >Pick a studio first; the details open in a drawer over this dialog.</p
        >
        <footer rubyDialogActions>
          <button
            rubyButton
            variant="ghost"
            rubyDialogClose
            >Cancel</button
          >
          <button
            rubyButton
            variant="primary"
            [rubyDialogTrigger]="snapping"
            >Studio details</button
          >
        </footer>
      </ruby-dialog>
    </ng-template>

    <ng-template #studio>
      <p class="title">Studio Pesto</p>
      <p class="muted">Drag up for the full sheet, down to close.</p>
      @for (r of rows; track r.label) {
        <div class="item"
          ><ruby-icon [icon]="r.icon" /><span>{{ r.label }}</span></div
        >
      }
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 2px;
      border-bottom: 1px solid var(--row-line);
      font-size: 14px;
    }
    .item ruby-icon {
      font-size: 18px;
      color: var(--fg-3);
    }
    .end {
      justify-content: flex-end;
      margin-top: 8px;
    }
  `,
})
export class OvlDrawerPage {
  protected readonly mapPin = rubyMapPin;
  protected readonly filter = rubyFilter;
  protected readonly side = signal<RubyDrawerSide>('bottom');
  protected readonly snaps = signal<keyof typeof SNAPS>('full');
  protected readonly snapPoints = computed(() => SNAPS[this.snaps()]);
  protected readonly snap = linkedSignal({ source: this.snaps, computation: () => 0 });
  protected readonly snapIndexOptions = computed(() =>
    this.snapPoints().map((point, value) => ({ value, label: `${point}` })),
  );
  protected readonly dismissible = signal(true);
  protected readonly handleOnly = signal(false);
  protected readonly modal = signal(true);
  protected readonly sideOptions = pickOptions<RubyDrawerSide>(['bottom', 'right']);
  protected readonly snapOptions: Array<RubyPickOption<keyof typeof SNAPS>> = [
    { value: 'full', label: '[1]' },
    { value: 'half', label: '[0.45, 1]' },
    { value: 'thirds', label: '[0.3, 0.6, 1]' },
  ];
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
