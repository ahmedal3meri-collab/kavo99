#!/usr/bin/env node
/**
 * KAVO — B13 plate fetcher.
 *
 * Downloads the selected Higgsfield masters straight into source/plates/
 * under the exact production filenames, then hands off to the optimiser.
 * Run this on YOUR machine: the generation CDN answers you, not the build box.
 *
 *   node scripts/fetch-plates.mjs 2 1 3 1 3 2
 *                                 P1 P2 P3 P4 P5 P6   ← mobile picks (1-3)
 *
 *   node scripts/fetch-plates.mjs 2 1 3 1 3 2 --desktop 1 2 1 2 1 1
 *                                                      P1 P2 P3 P4 P5 P6 (1-2)
 *
 * Omit the picks to be prompted for each one.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { spawnSync } from 'node:child_process';

const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_3HpTxAjwm5D7ifv6L2yLoL6VPrH';
const u = f => `${CDN}/${f}.png`;

/** Candidate manifest. Order matches the chat widgets exactly. */
const PLATES = [
  { id: 'sealed', label: 'P1 SEALED',
    mobile: ['hf_20260813_081726_8335750d-ab4e-4daa-8440-fe437cc574eb',
             'hf_20260813_081726_e64a2e06-b0b0-4ef5-a768-9ef7a7b26aa8',
             'hf_20260813_081726_7b5f7d05-c613-44a5-a17f-fa8a03cc9e69'],
    desktop: ['hf_20260813_141555_6dc9a3ed-1a6b-4d6c-bee3-3349b539b25b',
              'hf_20260813_141555_89fefc18-6363-483b-97c2-3d9dd9a6fe7b'] },
  { id: 'threshold-partial', label: 'P2 THRESHOLD PARTIAL',
    mobile: ['hf_20260813_081737_1d8819c7-c4a8-47b7-b9d0-d8e2ca513d3c',
             'hf_20260813_081737_4039946d-7058-4585-b08e-06ac16158d8e',
             'hf_20260813_081737_8b0aa2f5-36ec-4c9c-9e2a-b99ac56cd471'],
    desktop: ['hf_20260813_141608_be1e8b5a-b830-4149-b02d-4ddf22078811',
              'hf_20260813_141607_ad4dd6b7-a11f-47c8-aa9d-6e2c5c68defc'] },
  { id: 'installation', label: 'P3 INSTALLATION',
    mobile: ['hf_20260813_081749_546259df-c17e-42b0-bbfb-77697e3839ba',
             'hf_20260813_081749_cab834a7-8d6e-4375-b259-e57e3eaae12a',
             'hf_20260813_081749_a0deccd8-b575-4b28-876a-fef19226e333'],
    desktop: ['hf_20260813_141622_ba7eaff3-356b-4820-885d-3e6df76e60d3',
              'hf_20260813_141622_4d62dc14-8cc1-47a5-bf1c-b66285e15df4'] },
  { id: 'record', label: 'P4 RECORD',
    mobile: ['hf_20260813_081801_bb19f470-9c59-4de4-a3e5-a8336ec5a3fa',
             'hf_20260813_081801_a38dcec3-552e-4a5e-80dd-e920cdbf1776',
             'hf_20260813_081801_6200b8ce-74d6-4217-868a-04101bf77688'],
    desktop: ['hf_20260813_141633_a73aac81-f953-46b4-9b4b-4367da29cc38',
              'hf_20260813_141633_e7c5adce-30bb-4d4b-b897-4a477f35ad8c'] },
  { id: 'foundation', label: 'P5 FOUNDATION',
    mobile: ['hf_20260813_081814_dbfec56a-5492-47fa-8b40-508f2c0377fe',
             'hf_20260813_081814_d57164cd-5e48-4294-a989-103314f6e70a',
             'hf_20260813_081814_db5a7bb2-ee10-4068-bc4b-15edbcf2ede4'],
    desktop: ['hf_20260813_141655_23fda54c-8b3c-4350-8500-912f8ecf0722',
              'hf_20260813_141655_09c41c62-a923-4c76-9b44-bf527c9013c3'] },
  { id: 'threshold-deep', label: 'P6 THRESHOLD DEEP',
    mobile: ['hf_20260813_081826_e18d0771-b2b7-4e44-bafa-5703ad178e12',
             'hf_20260813_081826_3f9f158d-fd8e-4d3d-9ca7-852a8a4d84f8',
             'hf_20260813_081826_8f22674a-cd6a-4e1b-b608-697620df782a'],
    desktop: ['hf_20260813_141706_92d59431-a9c3-4e85-9916-77ef2517216c',
              'hf_20260813_141706_c2d5880d-7d9f-4f02-903d-f263e0d3d60e'] }
];

const args = process.argv.slice(2);
const cut = args.indexOf('--desktop');
const mobPicks = (cut === -1 ? args : args.slice(0, cut)).map(Number).filter(Boolean);
const deskPicks = cut === -1 ? [] : args.slice(cut + 1).map(Number).filter(Boolean);

async function ask(rl, label, orientation, max) {
  const a = await rl.question(`${label} — ${orientation} candidate (1-${max}): `);
  const n = Number(a);
  return n >= 1 && n <= max ? n : 1;
}

const OUT = 'source/plates';
await mkdir(OUT, { recursive: true });

let rl = null;
if (mobPicks.length < 6 || deskPicks.length < 6) {
  rl = createInterface({ input: process.stdin, output: process.stdout });
}

let total = 0;
for (let i = 0; i < PLATES.length; i++) {
  const p = PLATES[i];
  const m = mobPicks[i] ?? await ask(rl, p.label, 'MOBILE', p.mobile.length);
  const d = deskPicks[i] ?? await ask(rl, p.label, 'DESKTOP', p.desktop.length);
  for (const [orient, pick, list] of [['mobile', m, p.mobile], ['desktop', d, p.desktop]]) {
    const src = u(list[pick - 1]);
    const dest = `${OUT}/kavo-light-cut-${p.id}-${orient}-master.png`;
    process.stdout.write(`↓ ${p.label} ${orient} #${pick} → ${dest} `);
    const res = await fetch(src);
    if (!res.ok) { console.error(`\n  FAILED ${res.status} ${src}`); process.exitCode = 1; continue; }
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(dest, buf);
    total += buf.length;
    console.log(`(${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
  }
}
rl?.close();
console.log(`\nfetched ${(total / 1024 / 1024).toFixed(1)} MB into ${OUT}`);
console.log('running the optimiser…\n');
spawnSync('node', ['scripts/optimize-assets.mjs'], { stdio: 'inherit' });
console.log('\nnow run:  npm run build && node scripts/check-assets.mjs');
