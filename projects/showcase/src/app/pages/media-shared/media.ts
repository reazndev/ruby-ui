import { RuButton, RuIcon, RuIconButton } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

/** Imports shared by the Media pages. */
export const MEDIA_IMPORTS = [SC_KIT, RuIcon, RuButton, RuIconButton] as const;

export interface DemoPhoto {
  readonly src: string;
  readonly lqip: string;
  readonly alt: string;
}

/** Portrait covers (4:5), generated for the showcase. */
export const COVERS: readonly DemoPhoto[] = [1, 3, 6, 2, 4, 8].map((n, i) => ({
  src: `sig/cover-${n}.jpg`,
  lqip: `media/cover-${n}-lqip.jpg`,
  alt: ['Red glow', 'Sunset disc', 'Rings', 'Stripes', 'Dot grid', 'Ruby line'][i],
}));

/** Landscape renders (3:2 and 16:10). */
export const SCENES: readonly DemoPhoto[] = [
  { src: 'demo/pixel-dunes.jpg', lqip: 'media/pixel-dunes-lqip.jpg', alt: 'Dunes at dusk' },
  { src: 'demo/pixel-orbs.jpg', lqip: 'media/pixel-orbs-lqip.jpg', alt: 'Three orbs' },
  { src: 'demo/pixel-ring.jpg', lqip: 'media/pixel-ring-lqip.jpg', alt: 'Glass ring' },
  { src: 'media/wide-3.jpg', lqip: 'media/wide-3-lqip.jpg', alt: 'Sunset disc' },
  { src: 'media/wide-6.jpg', lqip: 'media/wide-6-lqip.jpg', alt: 'Rings' },
];

/** Demo copy styles shared by the Media pages. */
export const MEDIA_STYLES = `
  .demo { width: 100%; max-width: 340px; }
  .s { font-size: 12px; color: var(--fg-3); }
  .col { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; }
`;
