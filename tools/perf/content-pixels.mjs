// The pinned Playwright distribution already bundles pngjs. Decode after input/paint.
import { createRequire } from 'node:module';
const { PNG } = createRequire(import.meta.url)('playwright-core/lib/utilsBundle');

function changedEdges(a, b, rect) {
  const { width, height } = b;
  // Only score distinctive new edges inside the settled real element. A blank card
  // or area of matching background cannot pass. Unchanged pixels are not evidence.
  const mask = [];
  for (
    let y = Math.max(1, Math.ceil(rect.top));
    y < Math.min(height - 1, Math.floor(rect.bottom));
    y++
  ) {
    for (
      let x = Math.max(1, Math.ceil(rect.left));
      x < Math.min(width - 1, Math.floor(rect.right));
      x++
    ) {
      const i = 4 * (y * width + x);
      for (let channel = 0; channel < 3; channel++) {
        const k = i + channel;
        if (Math.abs(a.data[k] - b.data[k]) < 45) {
          continue;
        }
        if (
          Math.max(
            Math.abs(b.data[k] - b.data[k + 4]),
            Math.abs(b.data[k] - b.data[k + 4 * width]),
          ) < 35
        ) {
          continue;
        }
        mask.push(k);
        break;
      }
    }
  }
  return mask;
}

function edgeMatch(mask, frame, b) {
  let count = 0;
  for (const i of mask) {
    if (Math.abs(frame.data[i] - b.data[i]) <= 24) {
      count++;
    }
  }
  return count / mask.length;
}

export function identify(before, after, rect, frames, epoch) {
  const a = PNG.sync.read(before);
  const b = PNG.sync.read(after);
  const { width, height } = b;
  if (a.width !== width || a.height !== height) {
    throw Error('Viewport changed');
  }
  const mask = changedEdges(a, b, rect);
  const audit = { edgePixels: mask.length, frames: frames.length, scores: [] };
  if (mask.length < 25) {
    return { audit, time: null };
  }
  for (const { data, stamp } of frames.sort((a, b) => a.stamp - b.stamp)) {
    if (!Number.isFinite(stamp) || stamp < epoch || stamp > epoch + 15000) {
      continue;
    }
    const image = Buffer.from(data, 'base64');
    const frame = PNG.sync.read(image);
    if (frame.width !== width || frame.height !== height) {
      continue;
    }
    const ratio = edgeMatch(mask, frame, b);
    audit.scores.push([stamp - epoch, ratio]);
    if (ratio >= 0.75) {
      return { image, time: stamp - epoch, audit };
    }
  }
  return { time: null, audit };
}
