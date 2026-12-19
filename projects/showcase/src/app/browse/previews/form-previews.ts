import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyRadio, RubyRadioGroup, RubyRating } from '@reazndev/ruby-ui/choice';
import { RubyTagInput } from '@reazndev/ruby-ui/extras';
import {
  RubyDescription,
  RubyDropzone,
  RubyError,
  RubyField,
  RubyFieldset,
  RubyFileItem,
  RubyFileList,
  RubyFormField,
  RubyInput,
  RubyKbd,
  RubyLabel,
  RubyNumberField,
  RubyPassword,
  RubyPasswordInput,
  RubyPasswordStrength,
  RubyPasswordToggle,
  RubySearch,
  RubySearchClear,
  RubyTextarea,
} from '@reazndev/ruby-ui/fields';
import { rubyAtSign, RubyIcon, rubySearch } from '@reazndev/ruby-ui/icons';
import { RubySmoothCaret } from '@reazndev/ruby-ui/signature';
import { previewLoop, typing } from '@showcase/browse/preview';
import { ScCurrencyConversion } from '@showcase/pages/blocks/currency-conversion';
import { GUEST } from '@showcase/pages/demo-people';

import { press, typeInto } from './sim';

/** The drawn caret smears along as a word types itself in. */
@Component({
  selector: 'sc-caret-preview',
  imports: [RubyShape, RubyLayer, RubyIcon, RubySmoothCaret],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label
      class="field"
      rubyShape
      rubyLayer="-1"
    >
      <ruby-icon [icon]="at" />
      <input
        #input
        rubySmoothCaret="smear"
        value="smooth caret"
        aria-label="Caret"
      />
    </label>
  `,
  styles: `
    :host {
      min-width: 0;
      width: min(100%, 230px);
    }
    .field {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 38px;
      padding: 0 14px;
      border-radius: var(--r);
      color: var(--fg-3);
    }
    input {
      flex: 1;
      min-width: 0;
      border: 0;
      background: none;
      outline: none;
      font: 500 14px var(--font);
      color: var(--fg);
    }
  `,
})
export class CaretPreview {
  protected readonly at = rubyAtSign;
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  constructor() {
    const set = (v: string) => typeInto(this.input().nativeElement, v);
    previewLoop([() => set('smooth caret'), () => set(''), ...typing('smooth caret', set, 110)]);
  }
}

/** The ruby dot moves down the list and back. */
@Component({
  selector: 'sc-radio-preview',
  imports: [RubyRadioGroup, RubyRadio],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-radio-group
      [(value)]="digest"
      aria-label="Digest"
    >
      @for (o of options; track o.value) {
        <ruby-radio [value]="o.value">{{ o.label }}</ruby-radio>
      }
    </ruby-radio-group>
  `,
  styles: ':host { font-size: 14px; }',
})
export class RadioPreview {
  protected readonly options = [
    { value: 'day', label: 'Daily' },
    { value: 'week', label: 'Weekly' },
    { value: 'month', label: 'Monthly' },
  ];
  protected readonly digest = signal<string | null>('week');

  constructor() {
    previewLoop(
      ['week', 'month', 'day'].map((v) => () => this.digest.set(v)),
      1800,
    );
  }
}

/** The filled pills fuse into one run that grows and shrinks. */
@Component({
  selector: 'sc-rating-preview',
  imports: [RubyRating],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-rating
    [(value)]="stars"
    aria-label="Rating"
  />`,
  styles: ':host { zoom: 1.5; }',
})
export class RatingPreview {
  protected readonly stars = signal(3);

  constructor() {
    previewLoop(
      [3, 5, 1, 4, 2].map((n) => () => this.stars.set(n)),
      1600,
    );
  }
}

/** A wrong email swaps the help text for an error; fixing it brings the help back. */
@Component({
  selector: 'sc-form-field-preview',
  imports: [
    RubyFormField,
    RubyLabel,
    RubyDescription,
    RubyError,
    RubyField,
    RubyInput,
    RubyIcon,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-form-field>
      <label rubyLabel>Work email</label>
      <ruby-field>
        <ruby-icon [icon]="at" />
        <input
          rubyInput
          type="email"
          [formControl]="email"
          placeholder="you@company.com"
        />
      </ruby-field>
      <p rubyDescription>We never share it.</p>
      <p rubyError="email">Not an email address.</p>
    </ruby-form-field>
  `,
  styles: ':host { min-width: 0; width: min(100%, 240px); }',
})
export class FormFieldPreview {
  protected readonly at = rubyAtSign;
  protected readonly email = new FormControl(GUEST.email, {
    nonNullable: true,
    validators: [Validators.email],
  });

  constructor() {
    const set = (v: string) => {
      this.email.setValue(v);
      if (v !== '') {
        this.email.markAsDirty();
      } else {
        this.email.markAsPristine();
      }
    };
    const steps = typing(GUEST.email, set, 130);
    // Pause on the unfinished address so the error has time to read.
    steps[GUEST.id.length - 1] = () => {
      set(GUEST.id);
      return 1800;
    };
    previewLoop([() => set(GUEST.email), () => set(''), ...steps]);
  }
}

/** The well grows a line at a time as a note is written, then clears. */
@Component({
  selector: 'sc-textarea-preview',
  imports: [RubyField, RubyTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-field>
    <textarea
      #area
      rubyTextarea
      rows="1"
      placeholder="What changed?"
      [value]="notes.join('\\n')"
      aria-label="Description"
    ></textarea>
  </ruby-field>`,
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
  imports: [RubyField, RubySearch, RubySearchClear, RubyInput, RubyIcon, RubyKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-field rubySearch>
      <ruby-icon [icon]="search" />
      <input
        #input
        rubyInput
        type="search"
        value="segmented"
        placeholder="Search"
        aria-label="Search"
      />
      <button rubySearchClear></button>
      <ruby-kbd keys="mod+k" />
    </ruby-field>
  `,
  styles: ':host { min-width: 0; width: min(100%, 240px); }',
})
export class SearchPreview {
  protected readonly search = rubySearch;
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  constructor() {
    const set = (v: string) => typeInto(this.input().nativeElement, v);
    previewLoop([() => set('segmented'), () => set(''), ...typing('segmented', set, 110)]);
  }
}

/** The strength meter climbs as the password gets longer; the eye shows it, then hides it. */
@Component({
  selector: 'sc-password-preview',
  imports: [
    RubyFormField,
    RubyLabel,
    RubyField,
    RubyPassword,
    RubyPasswordInput,
    RubyPasswordToggle,
    RubyPasswordStrength,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-form-field>
      <label rubyLabel>New password</label>
      <ruby-field
        rubyPassword
        [visible]="shown()"
      >
        <input
          rubyPasswordInput
          #password
          type="password"
          [value]="pw()"
          (input)="pw.set(password.value)"
        />
        <button rubyPasswordToggle></button>
      </ruby-field>
      <ruby-password-strength [value]="pw()" />
    </ruby-form-field>
  `,
  styles: ':host { min-width: 0; width: min(100%, 240px); }',
})
export class PasswordPreview {
  protected readonly pw = signal('Ruby-2026!north');
  protected readonly shown = signal(false);

  constructor() {
    const set =
      (pw: string, shown = false) =>
      () => {
        this.pw.set(pw);
        this.shown.set(shown);
      };
    previewLoop(
      [
        set('Ruby-2026!north'),
        set(''),
        set('ruby'),
        set('ruby2026'),
        set('Ruby-2026!'),
        set('Ruby-2026!', true),
      ],
      1500,
    );
  }
}

@Component({
  selector: 'sc-number-preview',
  imports: [RubyNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-number-field
      [(value)]="qty"
      [min]="0"
      [max]="99"
      aria-label="Quantity"
    />
    <ruby-number-field
      buttons="end"
      [(value)]="opacity"
      [min]="0"
      [max]="100"
      aria-label="Opacity"
    />
  `,
  styles: ':host { display: grid; gap: 12px; min-width: 0; width: min(100%, 180px); }',
})
export class NumberPreview {
  protected readonly qty = signal(2);
  protected readonly opacity = signal(80);

  constructor() {
    previewLoop([2, 3, 4, 3].map((n) => () => this.qty.set(n)));
  }
}

@Component({
  selector: 'sc-upload-preview',
  imports: [RubyDropzone, RubyFileItem, RubyFileList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-dropzone
      variant="row"
      (selected)="file.set($event?.item(0) ?? null)"
    />
    <ruby-file-list>
      @if (file(); as item) {
        <ruby-file-item
          [name]="item.name"
          [size]="item.size"
          (remove)="file.set(null)"
        />
      }
    </ruby-file-list>
  `,
  styles:
    ':host { display: grid; align-content: start; gap: 10px; min-width: 0; width: min(100%, 250px); min-height: 112px; }',
})
export class UploadPreview {
  protected readonly file = signal<Pick<File, 'name' | 'size'> | null>({
    name: 'brief.pdf',
    size: 482000,
  });
}

/** A billing group of fields fills in. */
@Component({
  selector: 'sc-fieldset-preview',
  imports: [RubyFieldset, RubyFormField, RubyLabel, RubyField, RubyInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-fieldset
      legend="Billing"
      hint="Shown on every invoice."
    >
      <ruby-form-field>
        <label rubyLabel>Company</label>
        <ruby-field
          ><input
            rubyInput
            [value]="company()"
            placeholder="Company name"
        /></ruby-field>
      </ruby-form-field>
      <ruby-form-field>
        <label rubyLabel>VAT number</label>
        <ruby-field
          ><input
            rubyInput
            [value]="vat()"
            placeholder="CH-123.456.789"
        /></ruby-field>
      </ruby-form-field>
    </ruby-fieldset>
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
  imports: [RubyKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-kbd
    [keys]="keys()"
    platform="apple"
  />`,
  styles: ':host { zoom: 1.6; }',
})
export class KbdPreview {
  private readonly shortcuts = ['mod+k', 'shift+mod+p', 'alt+enter'];
  protected readonly keys = signal(this.shortcuts[0]);

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Keycaps go down one after another as a hand would press them, then come up together.
    const caps = () => [...host.querySelectorAll('.ruby-kbd-key')];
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

@Component({
  selector: 'sc-amount-preview',
  imports: [ScCurrencyConversion],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<sc-currency-conversion />`,
})
export class AmountPreview {}

/** Tags arrive as chips one by one and leave again. */
@Component({
  selector: 'sc-tag-input-preview',
  imports: [RubyTagInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-tag-input
    [(value)]="tags"
    aria-label="Tags"
  />`,
  styles: ':host { min-width: 0; width: min(100%, 250px); }',
})
export class TagInputPreview {
  protected readonly tags = signal(['design', 'motion']);

  constructor() {
    previewLoop(
      [
        () => this.tags.set(['design', 'motion']),
        () => this.tags.set(['design', 'motion', 'a11y']),
        () => this.tags.set(['design', 'motion', 'a11y', 'docs']),
        () => this.tags.set(['design', 'a11y', 'docs']),
        () => this.tags.set(['design']),
      ],
      1600,
    );
  }
}
