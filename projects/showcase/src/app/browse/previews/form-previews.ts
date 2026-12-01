import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild, viewChildren } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  RuAmountCurrency,
  RuAmountField,
  RuDescription,
  RuDropzone,
  RuError,
  RuField,
  RuFieldset,
  RuFileItem,
  RuFileList,
  RuFormField,
  RuIcon,
  RuInput,
  RuKbd,
  RuLabel,
  RuLayer,
  RuNumberField,
  RuPassword,
  RuPasswordInput,
  RuPasswordStrength,
  RuPasswordToggle,
  RuRadio,
  RuRadioGroup,
  RuRating,
  RuSearch,
  RuSearchClear,
  RuShape,
  RuSmoothCaret,
  RuTagInput,
  RuTextarea,
  ruAtSign,
  ruSearch,
} from '@reazndev/ruby-ui';
import { previewLoop, typing } from '../preview';
import { press, typeInto } from './sim';

/** The drawn caret smears along as a word types itself in. */
@Component({
  selector: 'sc-caret-preview',
  imports: [RuShape, RuLayer, RuIcon, RuSmoothCaret],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="field" ruShape ruLayer="-1">
      <ru-icon [icon]="at" />
      <input #input ruSmoothCaret="smear" value="smooth caret" aria-label="Caret" tabindex="-1" />
    </label>
  `,
  styles: `
    :host { min-width: 0; width: min(100%, 230px); }
    .field { display: flex; align-items: center; gap: 8px; height: 38px; padding: 0 14px; border-radius: var(--r); color: var(--fg-3); }
    input { flex: 1; min-width: 0; border: 0; background: none; outline: none; font: 500 14px var(--font); color: var(--fg); }
  `,
})
export class CaretPreview {
  protected readonly at = ruAtSign;
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  constructor() {
    const set = (v: string) => typeInto(this.input().nativeElement, v);
    previewLoop([() => set('smooth caret'), () => set(''), ...typing('smooth caret', set, 110)]);
  }
}

/** The ruby dot moves down the list and back. */
@Component({
  selector: 'sc-radio-preview',
  imports: [RuRadioGroup, RuRadio],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-radio-group [value]="digest()" aria-label="Digest">
      @for (o of options; track o.value) {
        <ru-radio [value]="o.value">{{ o.label }}</ru-radio>
      }
    </ru-radio-group>
  `,
  styles: ':host { font-size: 14px; }',
})
export class RadioPreview {
  protected readonly options = [
    { value: 'day', label: 'Daily' },
    { value: 'week', label: 'Weekly' },
    { value: 'month', label: 'Monthly' },
  ];
  protected readonly digest = signal('week');

  constructor() {
    previewLoop(['week', 'month', 'day'].map((v) => () => this.digest.set(v)), 1800);
  }
}

/** The filled pills fuse into one run that grows and shrinks. */
@Component({
  selector: 'sc-rating-preview',
  imports: [RuRating],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-rating [value]="stars()" aria-label="Rating" />`,
  styles: ':host { zoom: 1.5; }',
})
export class RatingPreview {
  protected readonly stars = signal(3);

  constructor() {
    previewLoop([3, 5, 1, 4, 2].map((n) => () => this.stars.set(n)), 1600);
  }
}

/** A wrong email swaps the help text for an error; fixing it brings the help back. */
@Component({
  selector: 'sc-form-field-preview',
  imports: [RuFormField, RuLabel, RuDescription, RuError, RuField, RuInput, RuIcon, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-form-field>
      <label ruLabel>Work email</label>
      <ru-field>
        <ru-icon [icon]="at" />
        <input ruInput type="email" [formControl]="email" placeholder="you@company.com" />
      </ru-field>
      <p ruDescription>We never share it.</p>
      <p ruError="email">Not an email address.</p>
    </ru-form-field>
  `,
  styles: ':host { min-width: 0; width: min(100%, 240px); }',
})
export class FormFieldPreview {
  protected readonly at = ruAtSign;
  protected readonly email = new FormControl('mia@ruby.dev', { nonNullable: true, validators: [Validators.email] });

  constructor() {
    const set = (v: string) => {
      this.email.setValue(v);
      if (v) this.email.markAsDirty();
      else this.email.markAsPristine();
    };
    const steps = typing('mia@ruby.dev', set, 130);
    // Pause on the unfinished address so the error has time to read.
    steps[2] = () => {
      set('mia');
      return 1800;
    };
    previewLoop([() => set('mia@ruby.dev'), () => set(''), ...steps]);
  }
}

/** The well grows a line at a time as a note is written, then clears. */
@Component({
  selector: 'sc-textarea-preview',
  imports: [RuField, RuTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-field><textarea #area ruTextarea rows="1" placeholder="What changed?" [value]="notes.join('\\n')" aria-label="Description" tabindex="-1"></textarea></ru-field>`,
  styles: ':host { min-width: 0; width: min(100%, 230px); }',
})
export class TextareaPreview {
  protected readonly notes = ['Moves the toast stack', 'above sheets.', 'Fixes the focus ring.'];
  private readonly area = viewChild.required<ElementRef<HTMLTextAreaElement>>('area');

  constructor() {
    const lines = this.notes;
    const write = (n: number) => () => {
      typeInto(this.area().nativeElement, lines.slice(0, n).join('\n'));
      return n === lines.length ? 2400 : 1400;
    };
    previewLoop([write(3), write(0), write(1), write(2)]);
  }
}

/** A query types in; the clear button fades in as the key hint fades out. */
@Component({
  selector: 'sc-search-preview',
  imports: [RuField, RuSearch, RuSearchClear, RuInput, RuIcon, RuKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-field ruSearch>
      <ru-icon [icon]="search" />
      <input #input ruInput type="search" value="segmented" placeholder="Search" aria-label="Search" tabindex="-1" />
      <button ruSearchClear tabindex="-1"></button>
      <ru-kbd keys="mod+k" />
    </ru-field>
  `,
  styles: ':host { min-width: 0; width: min(100%, 240px); }',
})
export class SearchPreview {
  protected readonly search = ruSearch;
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  constructor() {
    const set = (v: string) => typeInto(this.input().nativeElement, v);
    previewLoop([() => set('segmented'), () => set(''), ...typing('segmented', set, 110)]);
  }
}

/** The strength meter climbs as the password gets longer; the eye shows it, then hides it. */
@Component({
  selector: 'sc-password-preview',
  imports: [RuFormField, RuLabel, RuField, RuPassword, RuPasswordInput, RuPasswordToggle, RuPasswordStrength],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-form-field>
      <label ruLabel>New password</label>
      <ru-field ruPassword [visible]="shown()">
        <input ruPasswordInput type="password" [value]="pw()" tabindex="-1" />
        <button ruPasswordToggle tabindex="-1"></button>
      </ru-field>
      <ru-password-strength [value]="pw()" />
    </ru-form-field>
  `,
  styles: ':host { min-width: 0; width: min(100%, 240px); }',
})
export class PasswordPreview {
  protected readonly pw = signal('Ruby-2026!north');
  protected readonly shown = signal(false);

  constructor() {
    const set = (pw: string, shown = false) => () => {
      this.pw.set(pw);
      this.shown.set(shown);
    };
    previewLoop([set('Ruby-2026!north'), set(''), set('ruby'), set('ruby2026'), set('Ruby-2026!'), set('Ruby-2026!', true)], 1500);
  }
}

/** Both fields step their values; the digits roll and the pressed button goes down. */
@Component({
  selector: 'sc-number-preview',
  imports: [RuNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-number-field [value]="qty()" [min]="0" [max]="99" aria-label="Quantity" />
    <ru-number-field buttons="end" [value]="opacity()" [min]="0" [max]="100" aria-label="Opacity" />
  `,
  styles: ':host { display: grid; gap: 12px; min-width: 0; width: min(100%, 180px); }',
})
export class NumberPreview {
  protected readonly qty = signal(2);
  protected readonly opacity = signal(80);
  private readonly fields = viewChildren(RuNumberField, { read: ElementRef });

  constructor() {
    const buttons = () => this.fields().flatMap((f) => [...f.nativeElement.querySelectorAll('[ngpNumberFieldDecrement], [ngpNumberFieldIncrement]')]);
    const release = () => {
      buttons().forEach((b) => press(b, false));
      return 1000;
    };
    // Presses the field's decrease (0) or increase (1) button while the value steps.
    const bump = (field: number, up: boolean, value: () => void) => () => {
      press(this.fields()[field].nativeElement.querySelector(up ? '[ngpNumberFieldIncrement]' : '[ngpNumberFieldDecrement]'));
      value();
      return 260;
    };
    previewLoop([
      () => {
        release();
        this.qty.set(2);
        this.opacity.set(80);
      },
      bump(0, true, () => this.qty.set(3)),
      release,
      bump(0, true, () => this.qty.set(4)),
      release,
      bump(1, true, () => this.opacity.set(90)),
      release,
      bump(0, false, () => this.qty.set(3)),
      release,
      bump(1, true, () => this.opacity.set(100)),
      release,
    ], 1200);
  }
}

/** A file is dragged over the well, dropped, uploads and turns into a check. */
@Component({
  selector: 'sc-upload-preview',
  imports: [RuDropzone, RuFileItem, RuFileList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dropzone variant="row" />
    <ru-file-list>
      @if (progress() !== null) {
        <ru-file-item name="brief.pdf" [size]="482000" [progress]="progress()" />
      }
    </ru-file-list>
  `,
  styles: ':host { display: grid; align-content: start; gap: 10px; min-width: 0; width: min(100%, 250px); min-height: 112px; }',
})
export class UploadPreview {
  protected readonly progress = signal<number | null>(1);
  private readonly zone = viewChild.required(RuDropzone, { read: ElementRef });

  constructor() {
    const drag = (type: string) => this.zone().nativeElement.dispatchEvent(new DragEvent(type, { bubbles: true }));
    previewLoop([
      () => this.progress.set(1),
      () => {
        this.progress.set(null);
        return 900;
      },
      () => drag('dragenter'),
      () => {
        drag('dragleave');
        this.progress.set(0.05);
        return 900;
      },
      () => this.progress.set(0.4),
      () => {
        this.progress.set(0.85);
        return 900;
      },
    ], 1300);
  }
}

/** A billing group of fields fills in. */
@Component({
  selector: 'sc-fieldset-preview',
  imports: [RuFieldset, RuFormField, RuLabel, RuField, RuInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-fieldset legend="Billing" hint="Shown on every invoice.">
      <ru-form-field>
        <label ruLabel>Company</label>
        <ru-field><input ruInput [value]="company()" placeholder="Company name" tabindex="-1" /></ru-field>
      </ru-form-field>
      <ru-form-field>
        <label ruLabel>VAT number</label>
        <ru-field><input ruInput [value]="vat()" placeholder="CH-123.456.789" tabindex="-1" /></ru-field>
      </ru-form-field>
    </ru-fieldset>
  `,
  styles: ':host { width: 300px; zoom: 0.72; }',
})
export class FieldsetPreview {
  protected readonly company = signal('Ruby Labs');
  protected readonly vat = signal('CH-104.882.310');

  constructor() {
    previewLoop([
      () => {
        this.company.set('Ruby Labs');
        this.vat.set('CH-104.882.310');
      },
      () => {
        this.company.set('');
        this.vat.set('');
        return 600;
      },
      ...typing('Ruby Labs', (v) => this.company.set(v), 90),
      ...typing('CH-104.882.310', (v) => this.vat.set(v), 70),
    ]);
  }
}

/** Raised keycaps go down as a shortcut is pressed, one shortcut after another. */
@Component({
  selector: 'sc-kbd-preview',
  imports: [RuKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-kbd [keys]="keys()" platform="apple" />`,
  styles: ':host { zoom: 1.6; }',
})
export class KbdPreview {
  private readonly shortcuts = ['mod+k', 'shift+mod+p', 'alt+enter'];
  protected readonly keys = signal(this.shortcuts[0]);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    // Keycaps go down one after another as a hand would press them, then come up together.
    const caps = () => [...host.querySelectorAll('.ru-kbd-key')];
    const down = (n: number) => () => {
      caps().forEach((c, i) => press(c, i < n));
      return 220;
    };
    previewLoop(
      this.shortcuts.flatMap((s) => [
        () => {
          caps().forEach((c) => press(c, false));
          this.keys.set(s);
          return 1200;
        },
        down(1),
        down(2),
        down(3),
        () => {
          caps().forEach((c) => press(c, true));
          return 700;
        },
      ]),
    );
  }
}

const EUR: RuAmountCurrency = { code: 'EUR', symbol: '€', rate: 1.08, balance: 2480, hue: 'indigo' };
const USD: RuAmountCurrency = { code: 'USD', symbol: '$', rate: 1, balance: 920, hue: 'green' };

/** The amount shrinks to fit as it grows, and the pair swaps sides. */
@Component({
  selector: 'sc-amount-preview',
  imports: [RuAmountField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-amount-field [pair]="pair()" [amount]="amount()" />`,
  styles: ':host { width: 340px; zoom: 0.66; }',
})
export class AmountPreview {
  protected readonly pair = signal<readonly [RuAmountCurrency, RuAmountCurrency]>([EUR, USD]);
  protected readonly amount = signal<number | null>(250);

  constructor() {
    previewLoop([
      () => {
        this.pair.set([EUR, USD]);
        this.amount.set(250);
      },
      () => this.amount.set(1250),
      () => this.amount.set(84500),
      () => this.pair.set([USD, EUR]),
      () => this.amount.set(48),
    ]);
  }
}

/** Tags arrive as chips one by one and leave again. */
@Component({
  selector: 'sc-tag-input-preview',
  imports: [RuTagInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-tag-input [value]="tags()" aria-label="Tags" />`,
  styles: ':host { min-width: 0; width: min(100%, 250px); }',
})
export class TagInputPreview {
  protected readonly tags = signal(['design', 'motion']);

  constructor() {
    previewLoop([
      () => this.tags.set(['design', 'motion']),
      () => this.tags.set(['design', 'motion', 'a11y']),
      () => this.tags.set(['design', 'motion', 'a11y', 'docs']),
      () => this.tags.set(['design', 'a11y', 'docs']),
      () => this.tags.set(['design']),
    ], 1600);
  }
}
