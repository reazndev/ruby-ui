import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RU_SETTINGS, RuField, RuInput, RuSaveBar, RuSaveBarLook, RuSwitch, RuToaster } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

interface Prefs {
  readonly name: string;
  readonly digest: boolean;
  readonly mentions: boolean;
}

const SAVED: Prefs = { name: 'Acme', digest: true, mentions: false };

/** One demo form with its own saved and draft state. */
function form(look: RuSaveBarLook, name: string, label: string) {
  const saved = signal(SAVED);
  const draft = signal(SAVED);
  return {
    look,
    name,
    label,
    draft,
    saving: signal(false),
    saved,
    dirty: computed(() => JSON.stringify(saved()) !== JSON.stringify(draft())),
  };
}

@Component({
  selector: 'sc-pat-save-bar-page',
  imports: [SC_KIT, RU_SETTINGS, RuField, RuInput, RuSaveBar, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Save bar" lede="Change a setting. ⌘S saves, Esc twice discards.">
      <sc-versions>
        @for (f of forms; track f.name) {
          <sc-version [name]="f.name" [label]="f.label">
            <div class="scroller">
              <ru-settings-section heading="Workspace">
                <ru-settings-row label="Name">
                  <ru-field class="text"><input ruInput aria-label="Name" [value]="f.draft().name" (input)="set(f, 'name', $any($event.target).value)" /></ru-field>
                </ru-settings-row>
                <ru-settings-row label="Daily digest" description="Usage and spend, every morning.">
                  <ru-switch aria-label="Daily digest" [checked]="f.draft().digest" (checkedChange)="set(f, 'digest', $event)" />
                </ru-settings-row>
                <ru-settings-row label="Mentions">
                  <ru-switch aria-label="Mentions" [checked]="f.draft().mentions" (checkedChange)="set(f, 'mentions', $event)" />
                </ru-settings-row>
              </ru-settings-section>
              <ru-save-bar [look]="f.look" [dirty]="f.dirty()" [saving]="f.saving()" (save)="save(f)" (discard)="f.draft.set(f.saved())" />
            </div>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .scroller { box-sizing: border-box; width: 100%; height: 340px; padding: 4px 4px 24px; overflow-y: auto; }
    .text { width: 200px; max-width: 100%; }
  `,
})
export class PatSaveBarPage {
  private readonly toaster = inject(RuToaster);
  protected readonly forms = [form('pill', 'A', 'Floating pill'), form('bar', 'B', 'Context bar')];

  protected set<K extends keyof Prefs>(f: ReturnType<typeof form>, key: K, value: Prefs[K]): void {
    f.draft.update((d) => ({ ...d, [key]: value }));
  }

  protected async save(f: ReturnType<typeof form>): Promise<void> {
    f.saving.set(true);
    await new Promise((r) => setTimeout(r, 700));
    f.saved.set(f.draft());
    f.saving.set(false);
    this.toaster.show({ title: 'Saved', status: 'success' });
  }
}
