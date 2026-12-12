import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  RU_DIALOG,
  RU_SETTINGS,
  RuAppearanceSettings,
  RuAvatar,
  RuButton,
  RuDropzone,
  RuField,
  RuIconButton,
  RuInput,
  RuPickOption,
  RuSaveBar,
  RuSection,
  RuSegmented,
  RuSelect,
  RuSidebarTrigger,
  RuSlider,
  RuSwitch,
  RuToaster,
  RuToggle,
  ruMenu,
  ruRefreshCw,
  ruTrash2,
} from '@reazndev/ruby-ui';
import { OWNER } from '../demo-people';
import { ScExShell } from '../ex-shared/ex-shell';

interface Prefs {
  readonly name: string;
  readonly email: string;
  readonly photo: string | null;
  readonly model: string;
  readonly weekStart: 'mon' | 'sun';
  readonly limit: number;
  readonly digest: boolean;
  readonly mentions: boolean;
  readonly weekly: boolean;
}

const SAVED: Prefs = {
  name: OWNER.name,
  email: OWNER.email,
  photo: null,
  model: 'sonnet',
  weekStart: 'mon',
  limit: 120,
  digest: true,
  mentions: true,
  weekly: false,
};

const MODELS: RuPickOption[] = [
  { value: 'opus', label: 'Opus 5.5' },
  { value: 'sonnet', label: 'Sonnet 5.5' },
  { value: 'haiku', label: 'Haiku 5.5' },
  { value: 'fable', label: 'Fable 5.2' },
];

@Component({
  selector: 'sc-ex-settings-page',
  imports: [
    ScExShell,
    RU_DIALOG,
    RU_SETTINGS,
    RuAppearanceSettings,
    RuAvatar,
    RuButton,
    RuDropzone,
    RuField,
    RuIconButton,
    RuInput,
    RuSaveBar,
    RuSection,
    RuSegmented,
    RuSelect,
    RuSidebarTrigger,
    RuSlider,
    RuSwitch,
    RuToggle,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-ex-shell active="Settings">
      <div class="screen">
        <header class="head">
          <button ruIconButton ruSidebarTrigger [icon]="menu" aria-label="Open navigation"></button>
          <h1>Settings</h1>
          <button ruIconButton [icon]="reloadIcon" aria-label="Reload" [disabled]="loading()" (click)="load()"></button>
        </header>

        <ru-settings-section heading="Profile" [loading]="loading()">
          <ru-settings-row label="Photo">
            <div class="photo">
              <ru-avatar [name]="draft().name" [src]="draft().photo ?? undefined" [size]="48" />
              <ru-dropzone variant="row" [accept]="['image/*']" label="Upload photo" (selected)="photo($event)" />
            </div>
          </ru-settings-row>
          <ru-settings-row label="Name">
            <ru-field class="text"><input ruInput aria-label="Name" [value]="draft().name" (input)="set('name', $any($event.target).value)" /></ru-field>
          </ru-settings-row>
          <ru-settings-row label="Email" description="Sign-in links go here.">
            <ru-field class="text"><input ruInput type="email" aria-label="Email" [value]="draft().email" (input)="set('email', $any($event.target).value)" /></ru-field>
          </ru-settings-row>
        </ru-settings-section>

        <ru-settings-section heading="Workspace" [loading]="loading()">
          <ru-settings-row label="Default model">
            <ru-select [options]="models" [value]="draft().model" (valueChange)="set('model', $event)" aria-label="Default model" />
          </ru-settings-row>
          <ru-settings-row label="Week starts on">
            <ru-segmented [value]="draft().weekStart" (valueChange)="set('weekStart', $event ?? 'mon')" aria-label="Week starts on">
              <button ruToggle="mon">Monday</button>
              <button ruToggle="sun">Sunday</button>
            </ru-segmented>
          </ru-settings-row>
          <ru-settings-row label="Monthly limit" [description]="draft().limit + ' €'">
            <ru-slider class="limit" [min]="20" [max]="500" [step]="10" label="Monthly limit" [value]="draft().limit" (valueChange)="set('limit', $event)" />
          </ru-settings-row>
        </ru-settings-section>

        <ru-settings-section heading="Notifications" [loading]="loading()">
          <ru-settings-row label="Daily digest" description="Usage and spend, every morning.">
            <ru-switch aria-label="Daily digest" [checked]="draft().digest" (checkedChange)="set('digest', $event)" />
          </ru-settings-row>
          <ru-settings-row label="Mentions">
            <ru-switch aria-label="Mentions" [checked]="draft().mentions" (checkedChange)="set('mentions', $event)" />
          </ru-settings-row>
          <ru-settings-row label="Weekly report">
            <ru-switch aria-label="Weekly report" [checked]="draft().weekly" (checkedChange)="set('weekly', $event)" />
          </ru-settings-row>
        </ru-settings-section>

        <ru-section heading="Appearance" size="sm"><ru-appearance-settings /></ru-section>

        <ru-settings-section heading="Danger zone">
          <ru-settings-row label="Delete workspace" description="Removes keys, usage and members.">
            <button ruButton variant="danger" [icon]="trash" [ruDialogTrigger]="confirm" [ruDialogTriggerCloseOnOutsideClick]="false">Delete</button>
          </ru-settings-row>
        </ru-settings-section>
      </div>

      <ru-save-bar [dirty]="dirty()" [saving]="saving()" (save)="save()" (discard)="discard()" />
    </sc-ex-shell>

    <ng-template #confirm>
      <ru-dialog role="alertdialog" tone="danger">
        <h2 ruDialogTitle>Delete Ruby Labs?</h2>
        <p ruDialogDescription>6 keys and 90 days of usage go with it. This can't be undone.</p>
        <footer ruDialogActions>
          <button ruButton variant="ghost" ruDialogClose>Cancel</button>
          <button ruButton variant="danger" ruDialogClose (click)="deleted()">Delete</button>
        </footer>
      </ru-dialog>
    </ng-template>
  `,
  styles: `
    :host { display: block; }
    .screen { display: flex; flex-direction: column; gap: 32px; max-width: 720px; }
    .head { display: flex; align-items: center; gap: 8px; }
    h1 { flex: 1; margin: 0; font-size: 22px; font-weight: 650; letter-spacing: -0.01em; }
    .photo { display: flex; align-items: center; gap: 14px; width: 100%; }
    .photo ru-dropzone { flex: 1; min-width: 0; }
    .text { width: 260px; max-width: 100%; }
    .limit { width: 220px; max-width: 100%; }
  `,
})
export class ExSettingsPage {
  private readonly toaster = inject(RuToaster);
  protected readonly trash = ruTrash2;
  protected readonly menu = ruMenu;
  protected readonly models = MODELS;
  private readonly saved = signal<Prefs>(SAVED);
  protected readonly draft = signal<Prefs>(SAVED);
  protected readonly saving = signal(false);
  protected readonly dirty = computed(() => {
    const a = this.saved();
    const b = this.draft();
    return (Object.keys(a) as (keyof Prefs)[]).some((k) => a[k] !== b[k]);
  });
  protected readonly reloadIcon = ruRefreshCw;
  protected readonly loading = signal(false);
  private photoUrl: string | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.load();
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      if (this.photoUrl) URL.revokeObjectURL(this.photoUrl);
    });
  }

  /** A fake fetch of the saved settings. */
  protected load(): void {
    this.loading.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.loading.set(false), 900);
  }

  protected set<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }

  protected photo(files: FileList | null): void {
    const file = files?.[0];
    if (!file) return;
    this.photoUrl = URL.createObjectURL(file);
    this.set('photo', this.photoUrl);
  }

  protected discard(): void {
    this.draft.set(this.saved());
  }

  protected async save(): Promise<void> {
    this.saving.set(true);
    await new Promise((r) => setTimeout(r, 700));
    this.saved.set(this.draft());
    this.saving.set(false);
    this.toaster.show({ title: 'Settings saved', status: 'success' });
  }

  protected deleted(): void {
    this.toaster.show({ title: 'Workspace scheduled for deletion', status: 'danger', action: { label: 'Undo', run: () => this.toaster.show('Deletion cancelled') } });
  }
}
