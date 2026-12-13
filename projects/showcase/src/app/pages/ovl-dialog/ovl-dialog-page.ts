import { ChangeDetectionStrategy, Component, TemplateRef, inject, signal, viewChild } from '@angular/core';
import { NgpDialogContext, NgpDialogManager } from 'ng-primitives/dialog';
import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyField, RubyInput } from '@reazndev/ruby-ui/fields';
import { rubyPencil, rubySettings, rubyTrash2 } from '@reazndev/ruby-ui/icons';
import { RubyDialogImports } from '@reazndev/ruby-ui/overlays';
import { SC_KIT } from '../../kit/kit';
import { OVL_STYLES } from '../ovl-shared/ovl-shared';

@Component({
  selector: 'sc-ovl-dialog-page',
  imports: [SC_KIT, RubyDialogImports, RubyButton, RubyField, RubyInput, RubyIconButton, RubySegmented, RubySwitch, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dialog" lede="A modal +1 panel with 20px corners over a blurred page. It grows out of its trigger and shrinks back into it.">
      <sc-section title="Dialog">
        <div class="row spread">
          <button rubyButton [icon]="pencil" [rubyDialogTrigger]="dialog" [rubyDialogTriggerCloseOnOutsideClick]="outsideCloses()">Rename</button>
          <button rubyIconButton variant="secondary" [icon]="settings" aria-label="Rename" [rubyDialogTrigger]="dialog"></button>
          <button rubyButton variant="ghost" [rubyDialogTrigger]="dialog">Rename from here</button>
        </div>
      </sc-section>

      <sc-section title="Dialog options">
        <div class="controls">
          <ruby-switch [(checked)]="long">Long content</ruby-switch>
          <ruby-switch [(checked)]="outsideCloses">Outside click closes</ruby-switch>
        </div>
        <button rubyButton variant="ghost" (click)="openFromCode()">Open from code</button>
      </sc-section>

      <sc-section title="Alert dialog">
        <div class="controls">
          <ruby-segmented [value]="tone()" (valueChange)="tone.set($event ?? 'danger')" aria-label="Tone">
            <button rubyToggle="danger">danger</button>
            <button rubyToggle="neutral">neutral</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="alertOutsideCloses">Outside click closes</ruby-switch>
        </div>
        <div class="row">
          <button rubyButton variant="danger" [icon]="trash" [rubyDialogTrigger]="confirm" [rubyDialogTriggerCloseOnOutsideClick]="alertOutsideCloses()">Delete project</button>
          <button rubyButton variant="ghost" (click)="openAlert()">From code</button>
        </div>
      </sc-section>
    </sc-page>

    <ng-template #dialog let-close="close">
      <ruby-dialog>
        <h2 rubyDialogTitle>Rename project</h2>
        <p rubyDialogDescription>The new name lasts until you leave this example.</p>
        <form id="rename-project" (submit)="$event.preventDefault(); projectName.set(name.value.trim()); close()">
          <ruby-field>
            <input #name rubyInput aria-label="Project name" [value]="projectName()" required pattern=".*\\S.*" />
          </ruby-field>
        </form>
        @if (long()) {
          @for (p of notes; track $index) {
            <p class="muted">{{ p }}</p>
          }
        }
        <footer rubyDialogActions>
          <button rubyButton variant="ghost" rubyDialogClose>Cancel</button>
          <button rubyButton variant="primary" type="submit" form="rename-project">Save</button>
        </footer>
      </ruby-dialog>
    </ng-template>

    <ng-template #confirm>
      <ruby-dialog role="alertdialog" [tone]="tone()">
        <h2 rubyDialogTitle>Delete Pesto?</h2>
        <p rubyDialogDescription>Its 48 issues and files go with it. This can't be undone.</p>
        <footer rubyDialogActions>
          <button rubyButton variant="ghost" rubyDialogClose>Cancel</button>
          <button rubyButton [variant]="tone() === 'danger' ? 'danger' : 'primary'" rubyDialogClose>Delete</button>
        </footer>
      </ruby-dialog>
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .spread { justify-content: space-between; width: 100%; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; width: 100%; }
  `,
})
export class OvlDialogPage {
  protected readonly projectName = signal('Pesto redesign');
  protected readonly trash = rubyTrash2;
  protected readonly tone = signal<'danger' | 'neutral'>('danger');
  protected readonly alertOutsideCloses = signal(false);
  private readonly confirm = viewChild.required<TemplateRef<NgpDialogContext>>('confirm');
  protected readonly pencil = rubyPencil;
  protected readonly settings = rubySettings;
  protected readonly long = signal(false);
  protected readonly outsideCloses = signal(true);
  protected readonly notes = Array.from(
    { length: 14 },
    (_, i) => `Note ${i + 1}: links, exports and the issue tracker all pick up the new name within a minute.`,
  );
  private readonly dialog = viewChild.required<TemplateRef<NgpDialogContext>>('dialog');
  private readonly dialogs = inject(NgpDialogManager);

  protected openAlert(): void {
    this.dialogs.open(this.confirm(), { role: 'alertdialog', closeOnOutsideClick: this.alertOutsideCloses() });
  }

  /** No trigger element: the dialog comes from the centre. */
  protected openFromCode(): void {
    this.dialogs.open(this.dialog(), { closeOnOutsideClick: this.outsideCloses() });
  }
}
