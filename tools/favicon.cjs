// Run node tools/favicon.cjs after replacing the transparent Blender render.
const fs = require('node:fs');
const path = require('node:path');

const { chromium } = require('playwright-core');

const { light } = require('./tokens/palette.json');

const out = path.resolve(__dirname, '../projects/showcase/public');
const mark = fs.readFileSync(path.join(out, 'brand', 'ruby-ui.png')).toString('base64');

function ico(sizes, pngs) {
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((size, i) => {
    const entry = 6 + 16 * i;
    head.writeUInt8(size, entry);
    head.writeUInt8(size, entry + 1);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(pngs[i].length, entry + 8);
    head.writeUInt32LE(offset, entry + 12);
    offset += pngs[i].length;
  });
  return Buffer.concat([head, ...pngs]);
}

async function build() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(`<img src="data:image/png;base64,${mark}">`);
    const png = async (size, inset = 0, background) => {
      const data = await page.evaluate(
        async ({ size, inset, background }) => {
          const image = document.images[0];
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (background) {
            ctx.fillStyle = background;
            ctx.fillRect(0, 0, size, size);
          }
          ctx.imageSmoothingQuality = 'high';
          const width = size - 2 * inset;
          ctx.drawImage(image, inset, inset, width, width);
          return canvas.toDataURL().split(',')[1];
        },
        { size, inset, background },
      );
      return Buffer.from(data, 'base64');
    };

    const sizes = [16, 32, 48];
    const pngs = await Promise.all(sizes.map((size) => png(size)));
    fs.writeFileSync(path.join(out, 'favicon.ico'), ico(sizes, pngs));
    fs.writeFileSync(path.join(out, 'favicon.png'), await png(64));
    // iOS masks the corners, so leave padding around the mark on the light ground.
    fs.writeFileSync(path.join(out, 'apple-touch-icon.png'), await png(180, 22, light['--bg-200']));
  } finally {
    await browser.close();
  }
}

build();
