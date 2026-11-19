import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuIconButton, ruBell, ruCopy, ruHeart, ruMoreHorizontal, ruPlus, ruSettings, ruTrash2 } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-icon-button-page',
  imports: [SC_KIT, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Icon button" lede="Square or round, always with an accessible name.">
      <sc-versions>
        <sc-version name="A" label="Ghost square">
          @for (i of icons; track i.label) {
            <button ruIconButton [icon]="i.icon" [aria-label]="i.label"></button>
          }
        </sc-version>
        <sc-version name="B" label="Raised round">
          @for (i of icons; track i.label) {
            <button ruIconButton variant="secondary" round [icon]="i.icon" [aria-label]="i.label"></button>
          }
          <button ruIconButton variant="primary" round [icon]="plus" aria-label="New"></button>
        </sc-version>
        <sc-version name="C" label="Flat tint">
          <div class="row ru-look-tint">
            @for (i of icons; track i.label) {
              <button ruIconButton variant="secondary" [icon]="i.icon" [aria-label]="i.label"></button>
            }
            <button ruIconButton variant="primary" [icon]="plus" aria-label="New"></button>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Sizes">
        <button ruIconButton size="sm" variant="secondary" [icon]="settings" aria-label="Settings"></button>
        <button ruIconButton variant="secondary" [icon]="settings" aria-label="Settings"></button>
        <button ruIconButton size="lg" variant="secondary" [icon]="settings" aria-label="Settings"></button>
        <button ruIconButton size="sm" variant="primary" round [icon]="plus" aria-label="New"></button>
        <button ruIconButton variant="primary" round [icon]="plus" aria-label="New"></button>
        <button ruIconButton size="lg" variant="primary" round [icon]="plus" aria-label="New"></button>
      </sc-section>

      <sc-section title="Loading and disabled">
        <button ruIconButton variant="secondary" [icon]="copy" aria-label="Copy" [loading]="busy()" (click)="run()"></button>
        <button ruIconButton variant="danger" round [icon]="trash" aria-label="Delete" [loading]="busy()" (click)="run()"></button>
        <button ruIconButton [icon]="bell" aria-label="Notifications" disabled></button>
        <button ruIconButton variant="secondary" [icon]="bell" aria-label="Notifications" disabled></button>
      </sc-section>
    </sc-page>
  `,
  styles: `.row { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; }`,
})
export class ActIconButtonPage {
  protected readonly icons = [
    { icon: ruCopy, label: 'Copy' },
    { icon: ruHeart, label: 'Like' },
    { icon: ruBell, label: 'Notifications' },
    { icon: ruMoreHorizontal, label: 'More' },
  ];
  protected readonly plus = ruPlus;
  protected readonly settings = ruSettings;
  protected readonly copy = ruCopy;
  protected readonly trash = ruTrash2;
  protected readonly bell = ruBell;
  protected readonly busy = signal(false);

  protected run(): void {
    this.busy.set(true);
    setTimeout(() => this.busy.set(false), 1800);
  }
}
