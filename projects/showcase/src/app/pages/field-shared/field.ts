import { ReactiveFormsModule } from '@angular/forms';
import {
  RubyDescription,
  RubyError,
  RubyField,
  RubyFormField,
  RubyInput,
  RubyLabel,
} from '@reazndev/ruby-ui/fields';
import { RubyIcon } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '@showcase/kit/kit';

/** Imports shared by the text-entry pages: the page kit, forms and the field building blocks. */
export const FIELD_IMPORTS = [
  SC_KIT,
  ReactiveFormsModule,
  RubyFormField,
  RubyLabel,
  RubyDescription,
  RubyError,
  RubyField,
  RubyInput,
  RubyIcon,
] as const;

/** Shared demo styles: a column of fields, a captioned state grid and a visually hidden label. */
export const FIELD_STYLES = `
  .col { display: grid; gap: 16px; width: 100%; max-width: 320px; }
  .states { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px 16px; width: 100%; }
  .state { display: grid; gap: 8px; align-content: start; min-width: 0; }
  .cap { font-size: 12px; color: var(--fg-3); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`;
