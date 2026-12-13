import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubyIcon } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';

/** Imports shared by the Media pages. */
export const MEDIA_IMPORTS = [SC_KIT, RubyIcon, RubyButton, RubyIconButton] as const;

export interface DemoPhoto {
  readonly src: string;
  readonly alt: string;
}

/** Portrait covers (4:5), generated for the showcase. */
export const COVERS: readonly DemoPhoto[] = [1, 3, 6, 2, 4, 8].map((n, i) => ({
  src: `sig/cover-${n}.jpg`,
  alt: ['Red glow', 'Sunset disc', 'Rings', 'Stripes', 'Dot grid', 'Ruby line'][i],
}));

/** Landscape renders (3:2 and 16:10). */
export const SCENES: readonly DemoPhoto[] = [
  { src: 'demo/pixel-dunes.jpg', alt: 'Dunes at dusk' },
  { src: 'demo/pixel-orbs.jpg', alt: 'Three orbs' },
  { src: 'demo/pixel-ring.jpg', alt: 'Glass ring' },
  { src: 'media/wide-3.jpg', alt: 'Sunset disc' },
  { src: 'media/wide-6.jpg', alt: 'Rings' },
];

/** Demo copy styles shared by the Media pages. */
export const MEDIA_STYLES = `
  .demo { width: 100%; max-width: 340px; }
  .s { font-size: 12px; color: var(--fg-3); }
  .col { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; }
`;
