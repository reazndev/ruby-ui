import {
  NgpCombobox,
  NgpComboboxButton,
  NgpComboboxDropdown,
  NgpComboboxInput,
  NgpComboboxOption,
  NgpComboboxPortal,
} from 'ng-primitives/combobox';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RubyField } from '../fields/field';
import { RubyLayer, RubyShape } from '../foundations/shape';
import { RubyIcon } from '../icons/icon';
import { RubyOptionContent, RubyOptionEmpty, RubyOptionList } from './option-list';
import { RubyPickFloat } from './pick-float';

/** The parts every combobox-like picker imports. */
export const RUBY_COMBO_IMPORTS = [
  RubyField,
  RubyIcon,
  RubyShape,
  RubyLayer,
  NgpCombobox,
  NgpComboboxInput,
  NgpComboboxButton,
  NgpComboboxPortal,
  NgpComboboxDropdown,
  NgpComboboxOption,
  RubyOptionList,
  RubyOptionContent,
  RubyOptionEmpty,
  RubyPickFloat,
  RubyAutoSkeleton,
] as const;
