// Joins two recordings of `take`. The light one opens as a circle from the theme button when the
// film presses it. Usage:
//   node tools/media/film.mjs take dark dark.mp4 --to 27
//   node tools/media/film.mjs take light light.mp4 --from 25.5
//   node tools/media/flood.mjs dark.mp4 light.mp4 <out.mp4>
// It reads the lossless .master.mkv that film.mjs leaves beside each recording.
import { ffmpeg, H264, TO_VIDEO } from './ffmpeg.mjs';

const [dark, light, out] = process.argv.slice(2);
const FPS = 60;
/** The first frame of the light recording. */
const LIGHT = 25.5 * FPS;
/** The frame of the press, how long the circle grows, and where the button is, in pixels. */
const START = 1534;
const FRAMES = 84;
const CENTRE = { x: 958, y: 647 };
/** Past the frame's far corner, soft edge included. */
const RADIUS = 1230;
const EDGE = 48;

const end = START + FRAMES;
const progress = `(1-cos(PI*N/${FRAMES}))/2`;
const mask = `255*clip((${RADIUS}*${progress}-hypot(X-${CENTRE.x}\\,Y-${CENTRE.y}))/${EDGE}\\,0\\,1)`;
/** Matroska rounds its times to a millisecond. Counted frames keep the inputs in step. */
const part = (input, range, name) =>
  `[${input}:v]trim=${range},settb=1/${FPS},setpts=N,format=gbrp[${name}]`;
const filter = [
  part(0, `end_frame=${START}`, 'before'),
  part(0, `start_frame=${START}:end_frame=${end}`, 'under'),
  part(1, `start_frame=${START - LIGHT}:end_frame=${end - LIGHT}`, 'over'),
  part(1, `start_frame=${end - LIGHT}`, 'after'),
  `color=black:s=1920x1080:r=${FPS}:d=${FRAMES / FPS},format=gray,geq=lum='${mask}',format=gbrp[mask]`,
  `[under][over][mask]maskedmerge,trim=end_frame=${FRAMES}[between]`,
  `[before][between][after]concat=n=3,${TO_VIDEO}[v]`,
].join(';');

await ffmpeg([
  ...['-i', `${dark}.master.mkv`, '-i', `${light}.master.mkv`],
  ...['-filter_complex', filter, '-map', '[v]', '-r', String(FPS)],
  ...H264,
  out,
]);
