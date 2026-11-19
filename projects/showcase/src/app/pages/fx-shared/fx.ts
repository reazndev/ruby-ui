import { RuIcon, RuInteractive, RuLayer, RuShape } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

/** Imports shared by the Effects pages: the page kit plus the paint and states for demo controls. */
export const FX_IMPORTS = [SC_KIT, RuShape, RuLayer, RuInteractive, RuIcon] as const;
