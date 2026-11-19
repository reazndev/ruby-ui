import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RU_DIALOG, RuButton, RuIcon, ruTrash2, ruTriangleAlert } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-ovl-alert-dialog-page',
  imports: [SC_KIT, RU_DIALOG, RuButton, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Alert dialog" lede="Asks before a risky action. The primary action sits on the right.">
      <sc-versions>
        <sc-version name="A" label="Plain danger">
          <button ruButton variant="danger" [icon]="trash" [ruDialogTrigger]="plain" [ruDialogTriggerCloseOnOutsideClick]="false">Delete project</button>
        </sc-version>
        <sc-version name="B" label="Notched badge">
          <button ruButton variant="danger" [icon]="trash" [ruDialogTrigger]="badged" [ruDialogTriggerCloseOnOutsideClick]="false">Delete project</button>
        </sc-version>
      </sc-versions>
    </sc-page>

    <ng-template #plain>
      <ru-dialog role="alertdialog" tone="danger">
        <h2 ruDialogTitle>Delete Aurora?</h2>
        <p ruDialogDescription>Its 48 issues and files go with it. This can't be undone.</p>
        <footer ruDialogActions>
          <button ruButton variant="ghost" ruDialogClose>Cancel</button>
          <button ruButton variant="danger" ruDialogClose>Delete</button>
        </footer>
      </ru-dialog>
    </ng-template>

    <ng-template #badged>
      <ru-dialog role="alertdialog" tone="danger">
        <span ruDialogBadge><ru-icon [icon]="alert" /></span>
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
  protected readonly alert = ruTriangleAlert;
}
