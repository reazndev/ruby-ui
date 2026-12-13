import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySlider, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyAvatar } from '@reazndev/ruby-ui/display';
import { RubyToaster } from '@reazndev/ruby-ui/feedback';
import { RubyDropzone, RubyField, RubyInput } from '@reazndev/ruby-ui/fields';
import { rubyMenu, rubyRefreshCw, rubyTrash2 } from '@reazndev/ruby-ui/icons';
import { RubySection } from '@reazndev/ruby-ui/layout';
import { RubySidebarTrigger } from '@reazndev/ruby-ui/navigation';
import { RubyDialogImports } from '@reazndev/ruby-ui/overlays';
import { RubySettingsImports, RubyAppearanceSettings, RubySaveBar } from '@reazndev/ruby-ui/patterns';
import { RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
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

const MODELS: RubyPickOption[] = [
  { value: 'opus', label: 'Opus 5.5' },
  { value: 'sonnet', label: 'Sonnet 5.5' },
  { value: 'haiku', label: 'Haiku 5.5' },
  { value: 'fable', label: 'Fable 5.2' },
];

@Component({
  selector: 'sc-ex-settings-page',
  imports: [
    ScExShell,
    RubyDialogImports,
    RubySettingsImports,
    RubyAppearanceSettings,
    RubyAvatar,
    RubyButton,
    RubyDropzone,
    RubyField,
    RubyIconButton,
    RubyInput,
    RubySaveBar,
    RubySection,
    RubySegmented,
    RubySelect,
    RubySidebarTrigger,
    RubySlider,
    RubySwitch,
    RubyToggle,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-ex-shell active="Settings">
      <div class="screen">
        <header class="head">
          <button
            rubyIconButton
            rubySidebarTrigger
            [icon]="menu"
            aria-label="Open navigation"></button>
          <h1>Settings</h1>
          <button
            rubyIconButton
            [icon]="reloadIcon"
            aria-label="Reload"
            [disabled]="loading()"
            (click)="load()"></button>
        </header>

        <ruby-settings-section heading="Profile" [loading]="loading()">
          <ruby-settings-row label="Photo">
            <div class="photo">
              <ruby-avatar [name]="draft().name" [src]="draft().photo ?? undefined" [size]="48" />
              <ruby-dropzone
                variant="row"
                [accept]="['image/*']"
                label="Upload photo"
                (selected)="photo($event)" />
            </div>
          </ruby-settings-row>
          <ruby-settings-row label="Name">
            <ruby-field class="text"><input
              rubyInput
              aria-label="Name"
              [value]="draft().name"
              (input)="set('name', $any($event.target).value)" /></ruby-field>
          </ruby-settings-row>
          <ruby-settings-row label="Email" description="Sign-in links go here.">
            <ruby-field class="text"><input
              rubyInput
              type="email"
              aria-label="Email"
              [value]="draft().email"
              (input)="set('email', $any($event.target).value)" /></ruby-field>
          </ruby-settings-row>
        </ruby-settings-section>

        <ruby-settings-section heading="Workspace" [loading]="loading()">
          <ruby-settings-row label="Default model">
            <ruby-select
              [options]="models"
              [value]="draft().model"
              (valueChange)="$event && set('model', $event)"
              aria-label="Default model" />
          </ruby-settings-row>
          <ruby-settings-row label="Week starts on">
            <ruby-segmented [value]="draft().weekStart" (valueChange)="set('weekStart', $event ?? 'mon')" aria-label="Week starts on">
              <button rubyToggle="mon">Monday</button>
              <button rubyToggle="sun">Sunday</button>
            </ruby-segmented>
          </ruby-settings-row>
          <ruby-settings-row label="Monthly limit" [description]="draft().limit + ' €'">
            <ruby-slider
              class="limit"
              [min]="20"
              [max]="500"
              [step]="10"
              label="Monthly limit"
              [value]="draft().limit"
              (valueChange)="set('limit', $event)" />
          </ruby-settings-row>
        </ruby-settings-section>

        <ruby-settings-section heading="Notifications" [loading]="loading()">
          <ruby-settings-row label="Daily digest" description="Usage and spend, every morning.">
            <ruby-switch aria-label="Daily digest" [checked]="draft().digest" (checkedChange)="set('digest', $event)" />
          </ruby-settings-row>
          <ruby-settings-row label="Mentions">
            <ruby-switch aria-label="Mentions" [checked]="draft().mentions" (checkedChange)="set('mentions', $event)" />
          </ruby-settings-row>
          <ruby-settings-row label="Weekly report">
            <ruby-switch aria-label="Weekly report" [checked]="draft().weekly" (checkedChange)="set('weekly', $event)" />
          </ruby-settings-row>
        </ruby-settings-section>

        <ruby-section heading="Appearance" size="sm"><ruby-appearance-settings /></ruby-section>

        <ruby-settings-section heading="Danger zone">
          <ruby-settings-row label="Delete workspace" description="Removes keys, usage and members.">
            <button
              rubyButton
              variant="danger"
              [icon]="trash"
              [rubyDialogTrigger]="confirm"
              [rubyDialogTriggerCloseOnOutsideClick]="false">Delete</button>
          </ruby-settings-row>
        </ruby-settings-section>
      </div>

      <ruby-save-bar
        [dirty]="dirty()"
        [saving]="saving()"
        (save)="save()"
        (discard)="discard()" />
    </sc-ex-shell>

    <ng-template #confirm>
      <ruby-dialog role="alertdialog" tone="danger">
        <h2 rubyDialogTitle>Delete Ruby Labs?</h2>
        <p rubyDialogDescription>6 keys and 90 days of usage go with it. This can't be undone.</p>
        <footer rubyDialogActions>
          <button rubyButton variant="ghost" rubyDialogClose>Cancel</button>
          <button
            rubyButton
            variant="danger"
            rubyDialogClose
            (click)="deleted()">Delete</button>
        </footer>
      </ruby-dialog>
    </ng-template>
  `,
  styles: `
    :host { display: block; }
    .screen { display: flex; flex-direction: column; gap: 32px; max-width: 720px; }
    .head { display: flex; align-items: center; gap: 8px; }
    h1 { flex: 1; margin: 0; font-size: 22px; font-weight: 650; letter-spacing: -0.01em; }
    .photo { display: flex; align-items: center; gap: 14px; width: 100%; }
    .photo ruby-dropzone { flex: 1; min-width: 0; }
    .text { width: 260px; max-width: 100%; }
    .limit { width: 220px; max-width: 100%; }
  `,
})
export class ExSettingsPage {
  private readonly toaster = inject(RubyToaster);
  protected readonly trash = rubyTrash2;
  protected readonly menu = rubyMenu;
  protected readonly models = MODELS;
  private readonly saved = signal<Prefs>(SAVED);
  protected readonly draft = signal<Prefs>(SAVED);
  protected readonly saving = signal(false);
  protected readonly dirty = computed(() => {
    const a = this.saved();
    const b = this.draft();
    return (Object.keys(a) as (keyof Prefs)[]).some((k) => a[k] !== b[k]);
  });
  protected readonly reloadIcon = rubyRefreshCw;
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
