import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RuCheckbox, RuSwitch } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-checkbox-page',
  imports: [SC_KIT, RuCheckbox, RuSwitch, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Checkbox" lede="The box turns ruby and the check draws in at the motion speed.">
      <sc-section title="States">
        <div class="col">
          <ru-checkbox>Email</ru-checkbox>
          <ru-checkbox [checked]="true">Push</ru-checkbox>
          <ru-checkbox [indeterminate]="true">Some</ru-checkbox>
          <ru-checkbox disabled>Off and locked</ru-checkbox>
          <ru-checkbox [checked]="true" disabled>On and locked</ru-checkbox>
        </div>
      </sc-section>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <ru-checkbox [(checked)]="on" [(indeterminate)]="mixed" [disabled]="off()">{{ long() ? longLabel : 'Email' }}</ru-checkbox>
          </div>
          <div class="controls">
            <ru-switch [(checked)]="mixed">Indeterminate</ru-switch>
            <ru-switch [(checked)]="off">Disabled</ru-switch>
            <ru-switch [(checked)]="long">Long label</ru-switch>
          </div>
        </div>
      </sc-section>

      <sc-section title="Select all">
        <div class="col">
          <ru-checkbox [checked]="all()" [indeterminate]="some()" (checkedChange)="setAll($event)">All files</ru-checkbox>
          @for (f of files; track f; let i = $index) {
            <ru-checkbox class="child" [checked]="picked()[i]" (checkedChange)="pick(i, $event)">{{ f }}</ru-checkbox>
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
  protected readonly on = signal(true);
  protected readonly mixed = signal(false);
  protected readonly off = signal(false);
  protected readonly long = signal(false);
  protected readonly longLabel = 'Email me a weekly summary of new comments, mentions and review requests';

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
