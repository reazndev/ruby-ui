import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';

/** Imports shared by the disclosure and data display pages: the demo kit plus the live controls. */
export const DISP_IMPORTS = [LAY_IMPORTS, RubySegmented, RubyToggle, RubySwitch] as const;

/** Labelled controls in the settings row, on top of LAY_STYLES. */
const CONTROL_STYLES = `
  .controls { align-items: center; gap: 12px 20px; }
  .ctrl { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--fg-2); }
  .stack { display: grid; justify-items: start; gap: 20px; width: 100%; }
`;

export const DISP_STYLES = LAY_STYLES + CONTROL_STYLES;
