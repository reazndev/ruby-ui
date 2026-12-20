import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RubyCheckbox, RubySwitch } from '@reazndev/ruby-ui/choice';
import { SC_KIT } from '@showcase/kit/kit';
import { ScReadout } from '@showcase/pages/choice-shared/readout';
import { map } from 'rxjs';

@Component({
  selector: 'sc-choice-checkbox-page',
  imports: [SC_KIT, RubyCheckbox, RubySwitch, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Checkbox"
      lede="The box turns ruby and the check draws in at the motion speed."
    >
      <sc-section title="States">
        <div class="col">
          <ruby-checkbox>Email</ruby-checkbox>
          <ruby-checkbox [checked]="true">Push</ruby-checkbox>
          <ruby-checkbox [indeterminate]="true">Some</ruby-checkbox>
          <ruby-checkbox disabled>Off and locked</ruby-checkbox>
          <ruby-checkbox
            [checked]="true"
            disabled
            >On and locked</ruby-checkbox
          >
        </div>
      </sc-section>

      <sc-section title="Long label">
        <ng-container *rubyLazy>
          <ruby-checkbox>{{ longLabel }}</ruby-checkbox>
        </ng-container>
      </sc-section>

      <sc-section title="Select all">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-checkbox
              [checked]="all()"
              [indeterminate]="some()"
              (checkedChange)="setAll($event)"
              >All files</ruby-checkbox
            >
            @for (f of files; track f; let i = $index) {
              <ruby-checkbox
                class="child"
                [checked]="picked()[i]"
                (checkedChange)="pick(i, $event)"
                >{{ f }}</ruby-checkbox
              >
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Reactive form">
        <ng-container *rubyLazy>
          <form
            class="col"
            [formGroup]="form"
          >
            <ruby-checkbox formControlName="terms">Accept terms</ruby-checkbox>
            <ruby-checkbox formControlName="news">Newsletter</ruby-checkbox>
            <sc-readout [value]="value()" />
          </form>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled form">
        <ng-container *rubyLazy>
          <form
            class="col"
            [formGroup]="locked"
          >
            <ruby-checkbox formControlName="terms">Accept terms</ruby-checkbox>
            <ruby-checkbox formControlName="news">Newsletter</ruby-checkbox>
          </form>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ on: on(), mixed: mixed(), readonly: readonly(), off: off() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="on">Checked</ruby-switch>
          <ruby-switch [(checked)]="mixed">Indeterminate</ruby-switch>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="off">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-checkbox
            [(checked)]="on"
            [(indeterminate)]="mixed"
            [readonly]="readonly()"
            [disabled]="off()"
            >Email</ruby-checkbox
          >
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
  styles: `
    .child {
      margin-left: 28px;
    }
  `,
})
export class ChoiceCheckboxPage {
  protected readonly on = signal(true);
  protected readonly mixed = signal(false);
  protected readonly readonly = signal(false);
  protected readonly off = signal(false);
  protected readonly longLabel =
    'Email me a weekly summary of new comments, mentions and review requests';

  protected readonly files = ['brief.pdf', 'logo.svg', 'notes.md'];
  protected readonly picked = signal([true, false, true]);
  protected readonly all = computed(() => this.picked().every(Boolean));
  protected readonly some = computed(() => this.picked().some(Boolean) && !this.all());

  protected readonly form = new FormGroup({
    terms: new FormControl(false),
    news: new FormControl(true),
  });
  protected readonly value = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    {
      initialValue: this.form.getRawValue(),
    },
  );
  protected readonly locked = new FormGroup({
    terms: new FormControl(false),
    news: new FormControl(true),
  });
  constructor() {
    this.locked.disable();
  }
  protected setAll(on: boolean): void {
    this.picked.set(this.files.map(() => on));
  }
  protected pick(i: number, on: boolean): void {
    this.picked.update((p) => p.map((v, j) => (j === i ? on : v)));
  }
}
