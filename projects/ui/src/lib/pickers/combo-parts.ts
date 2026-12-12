import {
  NgpCombobox,
  NgpComboboxButton,
  NgpComboboxDropdown,
  NgpComboboxInput,
  NgpComboboxOption,
  NgpComboboxPortal,
} from 'ng-primitives/combobox';
import { RuAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RuField } from '../fields/field';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuInteractive } from '../foundations/interactions/interactive';
import { RuIcon } from '../icons/icon';
import { RuOptionContent, RuOptionEmpty, RuOptionList } from './option-list';
import { RuPickFloat } from './pick-float';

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
