import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  type TemplateRef,
  viewChild,
} from '@angular/core';
import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyField, RubyInput } from '@reazndev/ruby-ui/fields';
import { rubyPencil, rubySettings, rubyTrash2 } from '@reazndev/ruby-ui/icons';
import { RubyDialogImports } from '@reazndev/ruby-ui/overlays';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { OVL_STYLES } from '@showcase/pages/ovl-shared/ovl-shared';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';
import { type NgpDialogContext, NgpDialogManager } from 'ng-primitives/dialog';

@Component({
  selector: 'sc-ovl-dialog-page',
  imports: [
    SC_KIT,
    RubyDialogImports,
    RubyButton,
    RubyField,
    RubyInput,
    RubyIconButton,
    RubySwitch,
    RubySelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Dialog"
      lede="A modal +1 panel with 20px corners over a blurred page. It grows out of its trigger and shrinks back into it."
    >
      <sc-section title="Dialog">
        <div class="row spread">
          <button
            rubyButton
            [icon]="pencil"
            [rubyDialogTrigger]="dialog"
            >Rename</button
          >
          <button
            rubyIconButton
            variant="secondary"
            [icon]="settings"
            aria-label="Rename"
            [rubyDialogTrigger]="dialog"
          ></button>
          <button
            rubyButton
            variant="ghost"
            [rubyDialogTrigger]="dialog"
            >Rename from here</button
          >
        </div>
      </sc-section>

      <sc-section title="Open from code">
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="ghost"
            (click)="openFromCode()"
            >Open from code</button
          >
        </ng-container>
      </sc-section>

      <sc-section title="Long content">
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="ghost"
            [rubyDialogTrigger]="longDialog"
            >Release notes</button
          >
        </ng-container>
      </sc-section>

      <sc-section title="Outside click stays open">
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="ghost"
            [rubyDialogTrigger]="dialog"
            [rubyDialogTriggerCloseOnOutsideClick]="false"
            >Rename</button
          >
        </ng-container>
      </sc-section>

      <sc-section title="Alert dialog">
        <ng-container *rubyLazy>
          <div class="row">
            <button
              rubyButton
              variant="danger"
              [icon]="trash"
              [rubyDialogTrigger]="confirm"
              [rubyDialogTriggerCloseOnOutsideClick]="false"
              >Delete project</button
            >
            <button
              rubyButton
              variant="ghost"
              (click)="openAlert()"
              >From code</button
            >
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Neutral alert dialog">
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="ghost"
            [rubyDialogTrigger]="discard"
            [rubyDialogTriggerCloseOnOutsideClick]="false"
            >Discard draft</button
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          closeOnOutside: closeOnOutside(),
          closeOnEscape: closeOnEscape(),
          tone: tone(),
          modal: modal(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="closeOnOutside">Outside click closes</ruby-switch>
          <ruby-switch [(checked)]="closeOnEscape">Escape closes</ruby-switch>
          <ruby-switch [(checked)]="modal">Modal</ruby-switch>
          <label class="ctrl"
            >Tone
            <ruby-select
              [options]="toneOptions"
              [value]="tone()"
              (valueChange)="tone.set($event ?? 'neutral')"
              aria-label="Tone"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <button
            rubyButton
            [rubyDialogTrigger]="playDialog"
            [rubyDialogTriggerCloseOnOutsideClick]="closeOnOutside()"
            [rubyDialogTriggerCloseOnEscape]="closeOnEscape()"
            [rubyDialogTriggerModal]="modal()"
            >Rename</button
          >
          <ng-template #playDialog>
            <ruby-dialog [tone]="tone()">
              <h2 rubyDialogTitle>Rename project</h2>
              <p rubyDialogDescription>The new name lasts until you leave this example.</p>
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
                  rubyDialogClose
                  >Save</button
                >
              </footer>
            </ruby-dialog>
          </ng-template>
        </ng-container>
      </sc-section>
    </sc-page>

    <ng-template
      #dialog
      let-close="close"
    >
      <ruby-dialog>
        <h2 rubyDialogTitle>Rename project</h2>
        <p rubyDialogDescription>The new name lasts until you leave this example.</p>
        <form
          id="rename-project"
          (submit)="$event.preventDefault(); projectName.set(name.value.trim()); close()"
        >
          <ruby-field>
            <input
              #name
              rubyInput
              aria-label="Project name"
              [value]="projectName()"
              required
              pattern=".*\\S.*"
            />
          </ruby-field>
        </form>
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
            type="submit"
            form="rename-project"
            >Save</button
          >
        </footer>
      </ruby-dialog>
    </ng-template>

    <ng-template #longDialog>
      <ruby-dialog>
        <h2 rubyDialogTitle>Release notes</h2>
        @for (p of notes; track $index) {
          <p class="muted">{{ p }}</p>
        }
        <footer rubyDialogActions>
          <button
            rubyButton
            variant="primary"
            rubyDialogClose
            >Close</button
          >
        </footer>
      </ruby-dialog>
    </ng-template>

    <ng-template #discard>
      <ruby-dialog
        role="alertdialog"
        tone="neutral"
      >
        <h2 rubyDialogTitle>Discard draft?</h2>
        <p rubyDialogDescription>Your changes are not saved yet.</p>
        <footer rubyDialogActions>
          <button
            rubyButton
            variant="ghost"
            rubyDialogClose
            >Keep editing</button
          >
          <button
            rubyButton
            variant="primary"
            rubyDialogClose
            >Discard</button
          >
        </footer>
      </ruby-dialog>
    </ng-template>

    <ng-template #confirm>
      <ruby-dialog
        role="alertdialog"
        tone="danger"
      >
        <h2 rubyDialogTitle>Delete Pesto?</h2>
        <p rubyDialogDescription>Its 48 issues and files go with it. This can't be undone.</p>
        <footer rubyDialogActions>
          <button
            rubyButton
            variant="ghost"
            rubyDialogClose
            >Cancel</button
          >
          <button
            rubyButton
            variant="danger"
            rubyDialogClose
            >Delete</button
          >
        </footer>
      </ruby-dialog>
    </ng-template>
  `,
  styles: `
    ${OVL_STYLES}
    .spread {
      justify-content: space-between;
      width: 100%;
    }
  `,
})
export class OvlDialogPage {
  protected readonly projectName = signal('Pesto redesign');
  protected readonly trash = rubyTrash2;
  private readonly confirm = viewChild.required<TemplateRef<NgpDialogContext>>('confirm');
  protected readonly pencil = rubyPencil;
  protected readonly settings = rubySettings;
  protected readonly closeOnOutside = signal(true);
  protected readonly closeOnEscape = signal(true);
  protected readonly modal = signal(true);
  protected readonly tone = signal<'neutral' | 'danger'>('neutral');
  protected readonly toneOptions = pickOptions<'neutral' | 'danger'>(['neutral', 'danger']);
  protected readonly notes = Array.from(
    { length: 14 },
    (_, i) =>
      `Note ${i + 1}: links, exports and the issue tracker all pick up the new name within a minute.`,
  );
  private readonly dialog = viewChild.required<TemplateRef<NgpDialogContext>>('dialog');
  private readonly dialogs = inject(NgpDialogManager);

  protected openAlert(): void {
    this.dialogs.open(this.confirm(), { role: 'alertdialog', closeOnOutsideClick: false });
  }

  /** No trigger element: the dialog comes from the centre. */
  protected openFromCode(): void {
    this.dialogs.open(this.dialog());
  }
}
