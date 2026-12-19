import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubyIcon } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '@showcase/kit/kit';

/** Imports shared by the Layout, Disclosure and Data display pages. */
export const LAY_IMPORTS = [SC_KIT, RubyIcon, RubyButton, RubyIconButton] as const;

/** Demo copy styles shared by those pages. */
export const LAY_STYLES = `
  .demo { width: 100%; max-width: 340px; }
  .demo-wide { width: 100%; }
  .t { font-size: 15px; font-weight: 600; color: var(--fg); }
  .m { font-size: 13px; line-height: 1.45; color: var(--fg-2); }
  .s { font-size: 12px; color: var(--fg-3); }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .controls { display: flex; flex-wrap: wrap; gap: 8px; }
`;
