/**
 * KAVO asset pipeline (B10).
 * Input : source/  — original plates and garment photography
 * Output: public/assets/ — responsive AVIF + WebP derivatives
 *
 * Rules
 *  - Environment plates: AVIF + WebP only. No PNG fallback: they are opaque.
 *  - Garment photography: AVIF + WebP + JPEG fallback. Never resized above
 *    source, never re-cropped, never colour-managed away from the original.
 *  - Anything with real transparency (cutouts, the K. mark) keeps PNG.
 *  - Every derivative records its exact byte weight into assets-report.json.
 */
import sharp from 'sharp';
import { readdir, mkdir, writeFile, stat } from 'node:fs/promises';
import { join, parse } from 'node:path';

const SRC = 'source';
const OUT = 'public/assets';

/** Mobile-first widths. 390 is the reference viewport; 1920 covers wide desktop. */
/* Derived from the implemented layout:
   mobile masters serve  390 / 780 / 1170  (1x, 2x, 3x of the 390 reference)
   desktop masters serve 1280 / 1600 / 1920 / 2560 (grid recompose ≥1024px) */
const PLATE_WIDTHS_MOBILE  = [390, 780, 1170];
const PLATE_WIDTHS_DESKTOP = [1280, 1600, 1920, 2560];
const GARMENT_WIDTHS = [342, 684, 1026, 1440];

const NEEDS_ALPHA = /(cutout|mark|logo|k-mark)/i;

async function derive(file, widths, dir, withJpeg) {
  const { name } = parse(file);
  const src = sharp(join(SRC, file), { failOn: 'none' });
  const meta = await src.metadata();
  const out = [];

  for (const w of widths) {
    if (meta.width && w > meta.width) continue;         // never upscale
    const base = src.clone().resize({ width: w, withoutEnlargement: true });
    const targets = [
      ['avif', base.clone().avif({ quality: 52, effort: 3 })],
      ['webp', base.clone().webp({ quality: 76, effort: 4 })]
    ];
    if (withJpeg) targets.push(['jpg', base.clone().jpeg({ quality: 82, mozjpeg: true })]);
    if (NEEDS_ALPHA.test(name)) targets.push(['png', base.clone().png({ compressionLevel: 9 })]);

    for (const [ext, pipe] of targets) {
      const path = join(dir, `${name}-${w}.${ext}`);
      await pipe.toFile(path);
      const { size } = await stat(path);
      out.push({ file: path.replace('public/', '/'), width: w, format: ext, bytes: size });
    }
  }
  return { name, intrinsic: { width: meta.width, height: meta.height }, derivatives: out };
}

const report = { generated: new Date().toISOString(), assets: [] };
for (const [sub, widths, jpeg] of [['plates', null, false], ['piece-01', GARMENT_WIDTHS, true]]) {
  const dir = join(OUT, sub);
  await mkdir(dir, { recursive: true });
  let files = [];
  try { files = (await readdir(join(SRC, sub))).filter(f => /\.(png|jpe?g|webp)$/i.test(f)); } catch { }
  for (const f of files) {
    const w = widths ?? (/-desktop-/.test(f) ? PLATE_WIDTHS_DESKTOP : PLATE_WIDTHS_MOBILE);
    report.assets.push(await derive(join(sub, f), w, dir, jpeg));
  }
}
await writeFile('docs/assets-report.json', JSON.stringify(report, null, 2));
console.log(`derived ${report.assets.reduce((n, a) => n + a.derivatives.length, 0)} files`);
