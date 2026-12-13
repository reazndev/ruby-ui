import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RubyCheckbox, RubySwitch } from '@reazndev/ruby-ui/choice';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-checkbox-page',
  imports: [SC_KIT, RubyCheckbox, RubySwitch, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Checkbox" lede="The box turns ruby and the check draws in at the motion speed.">
      <sc-section title="States">
        <div class="col">
          <ruby-checkbox>Email</ruby-checkbox>
          <ruby-checkbox [checked]="true">Push</ruby-checkbox>
          <ruby-checkbox [indeterminate]="true">Some</ruby-checkbox>
          <ruby-checkbox disabled>Off and locked</ruby-checkbox>
          <ruby-checkbox [checked]="true" disabled>On and locked</ruby-checkbox>
        </div>
      </sc-section>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-switch [(checked)]="mixed">Indeterminate</ruby-switch>
          <ruby-switch [(checked)]="off">Disabled</ruby-switch>
          <ruby-switch [(checked)]="long">Long label</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
            <ruby-checkbox [(checked)]="on" [(indeterminate)]="mixed" [disabled]="off()">{{ long() ? longLabel : 'Email' }}</ruby-checkbox>
          </div>
        </div>
      </sc-section>

      <sc-section title="Select all">
        <div class="col">
          <ruby-checkbox [checked]="all()" [indeterminate]="some()" (checkedChange)="setAll($event)">All files</ruby-checkbox>
          @for (f of files; track f; let i = $index) {
            <ruby-checkbox class="child" [checked]="picked()[i]" (checkedChange)="pick(i, $event)">{{ f }}</ruby-checkbox>
          }
        </div>
      </sc-section>

      <sc-section title="Reactive form">
        <div class="controls">
          <ruby-switch [checked]="false" (checkedChange)="lock($event)">Disable form</ruby-switch>
        </div>
        <form class="col" [formGroup]="form">
          <ruby-checkbox formControlName="terms">Accept terms</ruby-checkbox>
          <ruby-checkbox formControlName="news">Newsletter</ruby-checkbox>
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
