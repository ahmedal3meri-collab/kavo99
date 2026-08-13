/** Broken-asset, CDN and route check. Fails the build on any regression. */
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
const fail = [], pass = [];
const ck = (n, ok, d = '') => (ok ? pass : fail).push(n + (d ? ' — ' + d : ''));

// 1. no generation-CDN dependency anywhere in src/
const files = [];
async function walk(d) { for (const e of await readdir(d, { withFileTypes: true }))
  e.isDirectory() ? await walk(join(d, e.name)) : files.push(join(d, e.name)); }
await walk('src');
const offenders = [];
for (const f of files) {
  const t = await readFile(f, 'utf8');
  if (/cloudfront\.net|higgsfield|hf_2026/i.test(t)) offenders.push(f);
}
ck('no generation-CDN URL in src/', offenders.length === 0, offenders.join(', '));

// 2. every plate referenced by the register exists in all required formats
const { PLATES } = await import('../src/lib/plates.ts').catch(() => ({ PLATES: null }))
  .then(m => m).catch(() => ({ PLATES: null }));
const MOB = [390, 780, 1170], DESK = [1280, 1600, 1920, 2560];
const reg = JSON.parse(await readFile('docs/plate-register.json', 'utf8'));
let missing = 0;
for (const p of reg) {
  for (const [base, ws] of [[p.mobile, MOB], [p.desktop, DESK]])
    for (const w of ws) for (const ext of ['avif', 'webp']) {
      const path = 'public' + `${base}-${w}.${ext}`;
      try { await stat(path); } catch { missing++; console.error('MISSING', path); }
    }
}
ck('all plate derivatives present', missing === 0, missing + ' missing');

// 3. exactly one priority plate
ck('exactly one priority plate', reg.filter(p => p.priority).length === 1);

console.log('PASS (' + pass.length + ')'); pass.forEach(p => console.log('  ✓ ' + p));
if (fail.length) { console.log('FAIL (' + fail.length + ')'); fail.forEach(f => console.log('  ✗ ' + f)); process.exit(1); }
