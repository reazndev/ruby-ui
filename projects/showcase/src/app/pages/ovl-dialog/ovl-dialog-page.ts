import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RU_DIALOG, RuButton, RuIconButton, ruPencil, ruSettings } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { OVL_STYLES } from '../ovl-shared/ovl-shared';

@Component({
  selector: 'sc-ovl-dialog-page',
  imports: [SC_KIT, RU_DIALOG, RuButton, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dialog" lede="A modal +2 panel with 20px corners over a blurred page. It grows out of its trigger and shrinks back into it.">
      <sc-section title="Dialog">
        <div class="row spread">
          <button ruButton [icon]="pencil" [ruDialogTrigger]="dialog">Rename</button>
          <button ruIconButton variant="secondary" [icon]="settings" aria-label="Rename" [ruDialogTrigger]="dialog"></button>
          <button ruButton variant="ghost" [ruDialogTrigger]="dialog">Rename from here</button>
        </div>
      </sc-section>
    </sc-page>

    <ng-template #dialog>
      <ru-dialog>
        <h2 ruDialogTitle>Rename project</h2>
        <p ruDialogDescription>The new name shows up for everyone on the team.</p>
        <div class="name">Aurora redesign</div>
        <footer ruDialogActions>
          <button ruButton variant="ghost" ruDialogClose>Cancel</button>
          <button ruButton variant="primary" ruDialogClose>Save</button>
        </footer>
      </ru-dialog>
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .spread { justify-content: space-between; width: 100%; }
    .name {
      margin-top: 6px;
      padding: 9px 14px;
      border-radius: 999px;
      background: linear-gradient(var(--n1-top), var(--n1-bot));
      box-shadow: inset 0 0 0 1px var(--n1-ring), inset 0 1px 2px var(--n1-inset);
      font-size: 14px;
    }
  `,
})
export class OvlDialogPage {
  protected readonly pencil = ruPencil;
  protected readonly settings = ruSettings;
}
