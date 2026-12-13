import {
  NgpCombobox,
  NgpComboboxButton,
  NgpComboboxDropdown,
  NgpComboboxInput,
  NgpComboboxOption,
  NgpComboboxPortal,
  provideComboboxConfig,
} from 'ng-primitives/combobox';
import { RuAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RuField } from '../fields/field';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuInteractive } from '../foundations/interactions/interactive';
import { RuIcon } from '../icons/icon';
import { RuOptionContent, RuOptionEmpty, RuOptionList } from './option-list';
import { PICK_OFFSET, RuPickFloat } from './pick-float';

/** The parts every combobox-like picker imports. */
export const RU_COMBO_IMPORTS = [
  RuField,
  RuIcon,
  RuShape,
  RuLayer,
  NgpCombobox,
  NgpComboboxInput,
  NgpComboboxButton,
  NgpComboboxPortal,
  NgpComboboxDropdown,
  NgpComboboxOption,
  RuOptionList,
  RuOptionContent,
  RuOptionEmpty,
  RuPickFloat,
  RuAutoSkeleton,
  RuInteractive,
] as const;

/** The dropdown placement every combobox-like picker provides: the well tucks under the field. */
export const RU_COMBO_PROVIDERS = provideComboboxConfig({ placement: 'bottom-start', offset: PICK_OFFSET });
