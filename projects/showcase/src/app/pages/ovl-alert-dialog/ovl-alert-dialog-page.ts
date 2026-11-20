import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RU_DIALOG, RuButton, ruTrash2 } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-ovl-alert-dialog-page',
  imports: [SC_KIT, RU_DIALOG, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Alert dialog" lede="Asks before a risky action. The primary action sits on the right; a click outside does not dismiss it.">
      <sc-section title="Alert dialog">
        <button ruButton variant="danger" [icon]="trash" [ruDialogTrigger]="confirm" [ruDialogTriggerCloseOnOutsideClick]="false">Delete project</button>
      </sc-section>
    </sc-page>

    <ng-template #confirm>
      <ru-dialog role="alertdialog" tone="danger">
        <h2 ruDialogTitle>Delete Aurora?</h2>
        <p ruDialogDescription>Its 48 issues and files go with it. This can't be undone.</p>
        <footer ruDialogActions>
          <button ruButton variant="ghost" ruDialogClose>Cancel</button>
          <button ruButton variant="danger" ruDialogClose>Delete</button>
        </footer>
      </ru-dialog>
    </ng-template>
  `,
})
export class OvlAlertDialogPage {
  protected readonly trash = ruTrash2;
}
