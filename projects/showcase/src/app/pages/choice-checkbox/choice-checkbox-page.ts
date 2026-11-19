import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RuCheckbox, RuCheckboxLook, RuSwitch } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-checkbox-page',
  imports: [SC_KIT, RuCheckbox, RuSwitch, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Checkbox" lede="The check draws in at the motion speed.">
      <sc-versions>
        @for (v of versions; track v.look) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="col">
              <ru-checkbox [look]="v.look">Email</ru-checkbox>
              <ru-checkbox [look]="v.look" [checked]="true">Push</ru-checkbox>
              <ru-checkbox [look]="v.look" [indeterminate]="true">Some</ru-checkbox>
              <ru-checkbox [look]="v.look" [checked]="true" disabled>Locked</ru-checkbox>
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Select all">
        <div class="col">
          <ru-checkbox look="round" [checked]="all()" [indeterminate]="some()" (checkedChange)="setAll($event)">All files</ru-checkbox>
          @for (f of files; track f; let i = $index) {
            <ru-checkbox look="round" class="child" [checked]="picked()[i]" (checkedChange)="pick(i, $event)">{{ f }}</ru-checkbox>
          }
        </div>
      </sc-section>

      <sc-section title="Reactive form">
        <form class="col" [formGroup]="form">
          <ru-checkbox formControlName="terms">Accept terms</ru-checkbox>
          <ru-checkbox formControlName="news">Newsletter</ru-checkbox>
          <ru-switch [checked]="false" (checkedChange)="lock($event)">Disable form</ru-switch>
          <sc-readout [value]="value()" />
        </form>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
  styles: `.child { margin-left: 28px; }`,
})
export class ChoiceCheckboxPage {
  protected readonly versions: { name: string; label: string; look: RuCheckboxLook }[] = [
    { name: 'A', label: 'Ruby fill', look: 'fill' },
    { name: 'B', label: 'Round disc', look: 'round' },
    { name: 'C', label: 'Drawn check', look: 'draw' },
  ];

  protected readonly files = ['brief.pdf', 'logo.svg', 'notes.md'];
  protected readonly picked = signal([true, false, true]);
  protected readonly all = computed(() => this.picked().every(Boolean));
  protected readonly some = computed(() => this.picked().some(Boolean) && !this.all());
  protected setAll(on: boolean): void {
    this.picked.set(this.files.map(() => on));
  }
  protected pick(i: number, on: boolean): void {
    this.picked.update((p) => p.map((v, j) => (j === i ? on : v)));
  }

  protected readonly form = new FormGroup({ terms: new FormControl(false), news: new FormControl(true) });
  protected readonly value = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });
  protected lock(on: boolean): void {
    if (on) this.form.disable();
    else this.form.enable();
  }
}
