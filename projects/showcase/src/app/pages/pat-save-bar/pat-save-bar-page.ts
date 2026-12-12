import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RU_SETTINGS, RuField, RuInput, RuSaveBar, RuSwitch, RuToaster } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

interface Prefs {
  readonly name: string;
  readonly digest: boolean;
  readonly mentions: boolean;
}

const SAVED: Prefs = { name: 'Ruby Labs', digest: true, mentions: false };

@Component({
  selector: 'sc-pat-save-bar-page',
  imports: [SC_KIT, RU_SETTINGS, RuField, RuInput, RuSaveBar, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Save bar" lede="Change a setting. ⌘S saves, Esc twice discards.">
      <sc-section title="Live">
        <ru-switch [(checked)]="confirm">Ask before discarding</ru-switch>
      </sc-section>
      <sc-section title="Floating pill">
        <div class="scroller">
          <ru-settings-section heading="Workspace">
            <ru-settings-row label="Name">
              <ru-field class="text"><input ruInput aria-label="Name" [value]="draft().name" (input)="set('name', $any($event.target).value)" /></ru-field>
            </ru-settings-row>
            <ru-settings-row label="Daily digest" description="Usage and spend, every morning.">
              <ru-switch aria-label="Daily digest" [checked]="draft().digest" (checkedChange)="set('digest', $event)" />
            </ru-settings-row>
            <ru-settings-row label="Mentions">
              <ru-switch aria-label="Mentions" [checked]="draft().mentions" (checkedChange)="set('mentions', $event)" />
            </ru-settings-row>
          </ru-settings-section>
          <ru-save-bar [confirmDiscard]="confirm()" [dirty]="dirty()" [saving]="saving()" (save)="save()" (discard)="draft.set(saved())" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .scroller { box-sizing: border-box; width: min(560px, 100%); height: 340px; padding: 4px 4px 24px; overflow-y: auto; }
    .text { width: 200px; max-width: 100%; }
  `,
})
export class PatSaveBarPage {
  private readonly toaster = inject(RuToaster);
  protected readonly saved = signal(SAVED);
  protected readonly draft = signal(SAVED);
  protected readonly saving = signal(false);
  protected readonly confirm = signal(true);
  protected readonly dirty = computed(() => JSON.stringify(this.saved()) !== JSON.stringify(this.draft()));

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
