import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyToaster } from '@reazndev/ruby-ui/feedback';
import { RubyField, RubyInput } from '@reazndev/ruby-ui/fields';
import { RubySaveBar, RubySettingsImports } from '@reazndev/ruby-ui/patterns';
import { SC_KIT } from '@showcase/kit/kit';

interface Prefs {
  readonly name: string;
  readonly digest: boolean;
  readonly mentions: boolean;
}

const SAVED: Prefs = { name: 'Ruby Labs', digest: true, mentions: false };

@Component({
  selector: 'sc-pat-save-bar-page',
  imports: [SC_KIT, RubySettingsImports, RubyField, RubyInput, RubySaveBar, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Save bar"
      lede="Change a setting. ⌘S saves, Esc twice discards."
    >
      <sc-section>
        <div class="scroller">
          <ruby-settings-section heading="Workspace">
            <ruby-settings-row label="Name">
              <ruby-field class="text"
                ><input
                  rubyInput
                  aria-label="Name"
                  [value]="draft().name"
                  (input)="set('name', $any($event.target).value)"
              /></ruby-field>
            </ruby-settings-row>
            <ruby-settings-row
              label="Daily digest"
              description="Usage and spend, every morning."
            >
              <ruby-switch
                aria-label="Daily digest"
                [checked]="draft().digest"
                (checkedChange)="set('digest', $event)"
              />
            </ruby-settings-row>
            <ruby-settings-row label="Mentions">
              <ruby-switch
                aria-label="Mentions"
                [checked]="draft().mentions"
                (checkedChange)="set('mentions', $event)"
              />
            </ruby-settings-row>
          </ruby-settings-section>
          <ruby-save-bar
            [dirty]="dirty()"
            [saving]="saving()"
            (save)="save()"
            (discard)="draft.set(saved())"
          />
        </div>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          barDirty: barDirty(),
          barSaving: barSaving(),
          barFailed: barFailed(),
          barConfirm: barConfirm(),
          barSaveDisabled: barSaveDisabled(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="barDirty">Dirty</ruby-switch>
          <ruby-switch [(checked)]="barSaving">Saving</ruby-switch>
          <ruby-switch [(checked)]="barFailed">Save failed</ruby-switch>
          <ruby-switch [(checked)]="barConfirm">Ask before discarding</ruby-switch>
          @if (barDirty()) {
            <ruby-switch [(checked)]="barSaveOff">Disable save</ruby-switch>
          }
        </div>
        <ng-container *rubyLazy>
          <div class="scroller short">
            <ruby-save-bar
              [dirty]="barDirty()"
              [saving]="barSaving()"
              [failed]="barFailed()"
              [confirmDiscard]="barConfirm()"
              [saveDisabled]="barSaveDisabled()"
              (save)="barDirty.set(false)"
              (discard)="barDirty.set(false)"
            />
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .scroller {
      box-sizing: border-box;
      width: min(560px, 100%);
      height: 340px;
      padding: 4px 4px 24px;
      overflow-y: auto;
    }
    .short {
      height: 140px;
    }
    .text {
      width: 200px;
      max-width: 100%;
    }
  `,
})
export class PatSaveBarPage {
  private readonly toaster = inject(RubyToaster);
  protected readonly saved = signal(SAVED);
  protected readonly draft = signal(SAVED);
  protected readonly saving = signal(false);
  protected readonly barDirty = signal(true);
  protected readonly barSaving = signal(false);
  protected readonly barFailed = signal(false);
  protected readonly barConfirm = signal(true);
  protected readonly barSaveOff = signal(false);
  // The bar hides while clean, so the code drops the setting until it shows.
  protected readonly barSaveDisabled = computed(() => this.barDirty() && this.barSaveOff());
  protected readonly dirty = computed(
    () => JSON.stringify(this.saved()) !== JSON.stringify(this.draft()),
  );

  protected set<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }

  protected async save(): Promise<void> {
    this.saving.set(true);
    await new Promise((r) => setTimeout(r, 700));
    this.saved.set(this.draft());
    this.saving.set(false);
    this.toaster.show({ title: 'Saved', status: 'success' });
  }
}
