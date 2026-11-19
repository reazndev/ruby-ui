import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RU_DIALOG, RuButton, RuDialogMotion, ruPencil } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-ovl-dialog-page',
  imports: [SC_KIT, RU_DIALOG, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dialog" lede="A modal +2 panel with 20px corners over a blurred page.">
      <sc-versions>
        @for (v of versions; track v.motion) {
          <sc-version [name]="v.name" [label]="v.label">
            <button ruButton [icon]="pencil" [ruDialogTrigger]="dialog">Rename</button>
            <ng-template #dialog>
              <ru-dialog [motion]="v.motion">
                <h2 ruDialogTitle>Rename project</h2>
                <p ruDialogDescription>The new name shows up for everyone on the team.</p>
                <div class="name">Aurora redesign</div>
                <footer ruDialogActions>
                  <button ruButton variant="ghost" ruDialogClose>Cancel</button>
                  <button ruButton variant="primary" ruDialogClose>Save</button>
                </footer>
              </ru-dialog>
            </ng-template>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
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
  protected readonly versions: { name: string; label: string; motion: RuDialogMotion }[] = [
    { name: 'A', label: 'Centered scale', motion: 'scale' },
    { name: 'B', label: 'Morph from trigger', motion: 'morph' },
    { name: 'C', label: 'Sheet on mobile', motion: 'sheet' },
  ];
}
