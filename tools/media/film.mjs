// Records a scene of the media app to video. Usage:
//   node tools/media/film.mjs <scene> <light|dark> <out.mp4> [--from s] [--to s]
//   node tools/media/film.mjs <scene> <light|dark> <out.mp4> --stills [--every s]
// Time in the page only moves when this script steps it, so every frame is exact however long it
// takes to draw. While the camera or the cursor moves, each frame blends several moments of its
// shutter, which gives real motion blur.
// --stills writes a PNG every --every seconds to a folder instead, for a quick look.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { launchFilm, openScene, serve } from './browser.mjs';
import { ffmpeg, H264, TO_VIDEO } from './ffmpeg.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    from: { type: 'string', default: '0' },
    to: { type: 'string' },
    stills: { type: 'boolean', default: false },
    every: { type: 'string', default: '1' },
    scale: { type: 'string', default: '1.5' },
    workers: { type: 'string', default: '8' },
  },
});
const [scene, theme, out] = positionals;
/** Stills are for a quick look, so they are smaller. */
const FRAME = { width: 640, height: 360, scale: values.stills ? Number(values.scale) : 3 };
const FPS = 60;
/** Moments in a blurred frame, and how much of the frame the shutter is open for. */
const MOMENTS = 8;
const SHUTTER = 0.72;
/** Frames a part plays in full before it records. */
const LEAD = 90;

/** Opens the scene, starts it, and returns functions that move it on in time and photograph it. */
async function start(browser, url) {
  const { page, errors } = await openScene(browser, url, { scene, theme });
  const session = await page.context().newCDPSession(page);
  await page.evaluate(() => window.film.play());
  let last = null;
  /** Steps up to `count` times and moves the real mouse along. A press or release ends it early. */
  const advance = async (count, ms, draw) => {
    const { steps, pointer } = await page.evaluate(
      async ([most, time, wait]) => {
        const down = () => window.film.pointer()?.down ?? false;
        const before = down();
        let done = 0;
        while (done < most && down() === before) {
          done++;
          await window.rubyClock.step(time, wait && done === most);
        }
        return { steps: done, pointer: window.film.pointer() };
      },
      [count, ms, draw],
    );
    if (pointer && (pointer.x !== last?.x || pointer.y !== last?.y)) {
      await page.mouse.move(pointer.x, pointer.y);
    }
    if (pointer && pointer.down !== (last?.down ?? false)) {
      await (pointer.down ? page.mouse.down() : page.mouse.up());
    }
    last = pointer;
    if (errors.length > 0) {
      throw new Error(errors.join(' | '));
    }
    return steps;
  };
  const step = (ms, draw) => advance(1, ms, draw);
  const moving = () => page.evaluate(() => window.film.moving());
  const shoot = async () => {
    const { data } = await session.send('Page.captureScreenshot', {
      format: 'png',
      optimizeForSpeed: true,
    });
    return Buffer.from(data, 'base64');
  };
  /** Plays whole frames without photographing them. */
  const skip = async (frames) => {
    for (let left = frames; left > 0;) {
      left -= await advance(Math.min(left, 6), 1000 / FPS, true);
    }
  };
  const duration = await page.evaluate(() => window.film.duration);
  return { step, shoot, skip, moving, duration };
}

/** Splits the shots over the browsers. Each one plays the scene from its start to its own shots. */
async function stills(browsers, url, duration) {
  const every = Number(values.every);
  const from = Number(values.from);
  const count = Math.floor((Number(values.to ?? duration) - from) / every) + 1;
  const times = Array.from({ length: count }, (_, i) => from + i * every);
  const folder = out.replace(/\.\w+$/, '');
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  const share = Math.ceil(count / browsers.length);
  await Promise.all(
    browsers.map(async (browser, i) => {
      const mine = times.slice(i * share, (i + 1) * share);
      if (mine.length === 0) {
        return;
      }
      const { shoot, skip } = await start(browser, url);
      let frame = 0;
      for (const time of mine) {
        const target = Math.round(time * FPS);
        await skip(target - frame);
        frame = target;
        await writeFile(
          path.join(folder, `${time.toFixed(2).padStart(5, '0')}.png`),
          await shoot(),
        );
      }
    }),
  );
}

/** Records frames [first, end) to a lossless file, after playing the scene up to them. */
async function segment(browser, url, first, end, file) {
  const { step, shoot, skip, moving } = await start(browser, url);
  const encoder = spawn(
    'ffmpeg',
    [
      ...'-v error -y -f image2pipe -c:v png'.split(' '),
      '-framerate',
      String(FPS * MOMENTS),
      ...'-i - -vf'.split(' '),
      `tmix=frames=${MOMENTS},select=eq(mod(n\\,${MOMENTS})\\,${MOMENTS - 1}),setpts=N/${FPS}/TB`,
      ...`-r ${FPS} -c:v libx264rgb -preset ultrafast -qp 0`.split(' '),
      file,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  );
  const write = async (image) => {
    if (!encoder.stdin.write(image)) {
      await once(encoder.stdin, 'drain');
    }
  };
  const frame = 1000 / FPS;
  // Popups wait for real frames, which a skip mostly leaves out. Playing the last stretch frame by
  // frame brings this part in step with the one before it.
  const lead = Math.min(first, LEAD);
  await skip(first - lead);
  for (let i = 0; i < lead; i++) {
    await step(frame, true);
  }
  for (let i = first; i < end; i++) {
    if (await moving()) {
      for (let moment = 0; moment < MOMENTS; moment++) {
        await step((frame * SHUTTER) / MOMENTS, false);
        await write(await shoot());
      }
      await step(frame * (1 - SHUTTER), true);
    } else {
      await step(frame, false);
      const image = await shoot();
      for (let moment = 0; moment < MOMENTS; moment++) {
        await write(image);
      }
    }
  }
  encoder.stdin.end();
  await once(encoder, 'close');
}

async function film(browsers, url, duration) {
  const from = Number(values.from);
  const to = Number(values.to ?? duration);
  const first = Math.round(from * FPS);
  const total = Math.round(to * FPS) - first;
  const folder = `${out}.parts`;
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  const parts = browsers.map((browser, i) => ({
    browser,
    first: first + Math.round((total * i) / browsers.length),
    end: first + Math.round((total * (i + 1)) / browsers.length),
    file: path.join(folder, `${i}.mkv`),
  }));
  await Promise.all(parts.map((p) => segment(p.browser, url, p.first, p.end, p.file)));
  const list = path.join(folder, 'list.txt');
  await writeFile(list, parts.map((p) => `file '${path.resolve(p.file)}'`).join('\n'));
  const master = `${out}.master.mkv`;
  await ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', master]);
  await ffmpeg(['-i', master, '-vf', TO_VIDEO, ...H264, out]);
  await rm(folder, { recursive: true });
}

const server = await serve();
const browsers = await Promise.all(
  Array.from({ length: Number(values.workers) }, () => launchFilm(FRAME)),
);
try {
  const { duration } = await start(browsers[0], server.url);
  await (values.stills ? stills : film)(browsers, server.url, duration);
} finally {
  await Promise.all(browsers.map((browser) => browser.close()));
  server.close();
}
