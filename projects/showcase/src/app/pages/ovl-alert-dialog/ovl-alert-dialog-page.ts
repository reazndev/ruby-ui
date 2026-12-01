import { ChangeDetectionStrategy, Component, TemplateRef, inject, signal, viewChild } from '@angular/core';
import { NgpDialogContext, NgpDialogManager } from 'ng-primitives/dialog';
import { RU_DIALOG, RuButton, RuSegmented, RuSwitch, RuToggle, ruTrash2 } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { OVL_STYLES } from '../ovl-shared/ovl-shared';

@Component({
  selector: 'sc-ovl-alert-dialog-page',
  imports: [SC_KIT, RU_DIALOG, RuButton, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Alert dialog" lede="Asks before a risky action. It grows out of its trigger; opened from code, it comes from the centre.">
      <sc-section title="Plain danger">
        <button ruButton variant="danger" [icon]="trash" [ruDialogTrigger]="confirm" [ruDialogTriggerCloseOnOutsideClick]="false">Delete project</button>
      </sc-section>

      <sc-section title="Live">
        <div class="controls">
          <ru-segmented [value]="tone()" (valueChange)="tone.set($event ?? 'danger')" aria-label="Tone">
            <button ruToggle="danger">danger</button>
            <button ruToggle="neutral">neutral</button>
          </ru-segmented>
          <ru-switch [(checked)]="outsideCloses">Outside click closes</ru-switch>
        </div>
        <div class="row">
          <button ruButton [ruDialogTrigger]="confirm" [ruDialogTriggerCloseOnOutsideClick]="outsideCloses()">From the trigger</button>
          <button ruButton variant="ghost" (click)="openFromCode()">From code</button>
        </div>
      </sc-section>
    </sc-page>

    <ng-template #confirm>
      <ru-dialog role="alertdialog" [tone]="tone()">
        <h2 ruDialogTitle>Delete Aurora?</h2>
        <p ruDialogDescription>Its 48 issues and files go with it. This can't be undone.</p>
        <footer ruDialogActions>
          <button ruButton variant="ghost" ruDialogClose>Cancel</button>
          <button ruButton [variant]="tone() === 'danger' ? 'danger' : 'primary'" ruDialogClose>Delete</button>
        </footer>
      </ru-dialog>
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; width: 100%; }
    .row { justify-content: flex-start; width: 100%; margin-top: 12px; }
  `,
})
export class OvlAlertDialogPage {
  protected readonly trash = ruTrash2;
  protected readonly tone = signal<'danger' | 'neutral'>('danger');
  protected readonly outsideCloses = signal(false);
  private readonly confirm = viewChild.required<TemplateRef<NgpDialogContext>>('confirm');
  private readonly dialogs = inject(NgpDialogManager);

  /** No trigger element, as a dialog opened by a timer or a shortcut would have. */
  protected openFromCode(): void {
    this.dialogs.open(this.confirm(), { role: 'alertdialog', closeOnOutsideClick: this.outsideCloses() });
  }
}
