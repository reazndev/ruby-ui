import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubyIcon } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '@showcase/kit/kit';

/** Imports shared by the Media pages. */
export const MEDIA_IMPORTS = [SC_KIT, RubyIcon, RubyButton, RubyIconButton] as const;

export interface DemoPhoto {
  readonly src: string;
  readonly alt: string;
}

/** Alt text of `sig/cover-1.jpg` to `sig/cover-8.jpg`, Unsplash photos (see docs/research/demo-photos.md). */
export const COVER_ALTS = [
  'Dolomite ridge at sunrise',
  'Peak above the clouds',
  'Snow peak at dusk',
  'Pine forest in fog',
  'Sunset over a sea of clouds',
  'Glacier lake in a valley',
  'Mountain road through pines',
  'Hills fading into haze',
] as const;

/** Portrait covers (4:5). */
export const COVERS: readonly DemoPhoto[] = [1, 3, 6, 2, 4, 8].map((n) => ({
  src: `sig/cover-${n}.jpg`,
  alt: COVER_ALTS[n - 1],
}));

/** Landscape renders (3:2 and 16:10). */
export const SCENES: readonly DemoPhoto[] = [
  { src: 'media/wide-1.jpg', alt: 'Peaks above the fog' },
  { src: 'media/hills-after.jpg', alt: 'Valley in evening light' },
  { src: 'media/lake-after.jpg', alt: 'Boat on a glacier lake' },
  { src: 'media/wide-3.jpg', alt: 'Alpine valley' },
  { src: 'media/wide-6.jpg', alt: 'Snow peak over golden grass' },
];

/** Demo copy styles shared by the Media pages. */
export const MEDIA_STYLES = `
  .demo { width: 100%; max-width: 340px; }
  .s { font-size: 12px; color: var(--fg-3); }
  .col { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; }
`;
