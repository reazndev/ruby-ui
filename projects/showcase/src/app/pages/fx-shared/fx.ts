import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubyIcon } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '@showcase/kit/kit';

/** Imports shared by the Effects pages: the page kit, demo buttons and the paint for demo cards. */
export const FX_IMPORTS = [
  SC_KIT,
  RubyButton,
  RubyIconButton,
  RubyShape,
  RubyLayer,
  RubyIcon,
] as const;
