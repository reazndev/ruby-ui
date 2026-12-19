import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubyIcon } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '@showcase/kit/kit';

/** Imports shared by the second set of Showpieces pages: the page kit, paint and buttons. */
export const SHOW2_IMPORTS = [
  SC_KIT,
  RubyShape,
  RubyLayer,
  RubyIcon,
  RubyButton,
  RubyIconButton,
] as const;
