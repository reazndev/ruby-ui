// Runs ffmpeg and holds the settings every film is encoded with.
import { spawn } from 'node:child_process';
import { once } from 'node:events';

export async function ffmpeg(args) {
  const child = spawn('ffmpeg', ['-v', 'error', '-y', ...args], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const [code] = await once(child, 'close');
  if (code !== 0) {
    throw new Error(`ffmpeg failed with ${code}`);
  }
}

/** Without exact rounding, the dark ground loses its warm tint. */
export const TO_VIDEO =
  'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p,' +
  'setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv';
export const H264 = '-c:v libx264 -preset slow -crf 14 -movflags +faststart'.split(' ');
