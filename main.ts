// FridayProof — a Black Friday deal finder (Node 22, standard library only).
// The site is this directory's app/ folder: plain static files a browser opens
// at app/index.html (ES modules, CSS, no build step), its 20 deals held in its
// own files (app/data.js). Nothing it runs, styles or shows loads over the
// network, and each deal links out to its store. The program hands it in: it
// copies app/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads (screenshots, the first
// load's files and bytes, and the source), with the vendored make.fun library.
// Leave vendor/makefun-frontend.ts as it is: the scorer requires dossier.json
// to be byte for byte what its own copy writes.
//
// Serve it locally with a static server, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// Validate the handoff before declaring success: the dossier the judge reads
// must describe files that really are in /output. A silent mismatch (a
// screenshot the dossier names but the copy missed, a cover index past the
// end, an empty first load) would hand the judge a broken entry, so check
// every reference against the bytes on disk and fail loudly instead.
const dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8')) as {
  schema?: unknown;
  cover?: unknown;
  text?: unknown;
  images?: Array<{ name?: unknown; media_type?: unknown; sha256?: unknown }>;
};
const images = Array.isArray(dossier.images) ? dossier.images : [];
const text = typeof dossier.text === 'string' ? dossier.text : '';
const problems: string[] = [];
if (dossier.schema !== 'makefun/dossier/v1') problems.push(`dossier schema is ${JSON.stringify(dossier.schema)}, not "makefun/dossier/v1"`);
if (images.length === 0) {
  problems.push('dossier lists no screenshots');
} else {
  images.forEach((image, i) => {
    if (typeof image.name !== 'string') return problems.push(`screenshot ${i} has no name`);
    const path = join(out, 'screenshots', image.name);
    if (!existsSync(path)) return problems.push(`dossier names screenshot ${image.name} but it is not in /output/screenshots`);
    const bytes = readFileSync(path);
    if (bytes.length === 0) problems.push(`screenshot ${image.name} is empty`);
    if (createHash('sha256').update(bytes).digest('hex') !== image.sha256) {
      problems.push(`screenshot ${image.name} on disk does not match the sha256 the dossier records`);
    }
    if (image.media_type !== 'image/png' && image.media_type !== 'image/jpeg') {
      problems.push(`screenshot ${image.name} has media_type ${JSON.stringify(image.media_type)}`);
    }
  });
  if (!Number.isInteger(dossier.cover) || (dossier.cover as number) < 0 || (dossier.cover as number) >= images.length) {
    problems.push(`cover index ${JSON.stringify(dossier.cover)} is outside 0..${images.length - 1}`);
  }
}
const firstLoad = text.match(/^First load: (\d+) files?, (\d+) bytes raw, (\d+) bytes gzip-9$/m);
if (firstLoad === null) {
  problems.push('dossier text has no "First load:" line');
} else {
  if (Number(firstLoad[1]) === 0) problems.push('first load is empty (0 files)');
  if (Number(firstLoad[2]) === 0 || Number(firstLoad[3]) === 0) {
    problems.push(`first load has 0 bytes (raw ${firstLoad[2]}, gzip ${firstLoad[3]})`);
  }
  // Each first-load file the dossier lists by name must exist in /output/app
  // with exactly the raw size the dossier claims for it.
  for (const match of text.matchAll(/^  app\/(\S+): (\d+) bytes raw, \d+ bytes gzip-9$/gm)) {
    const disk = join(out, 'app', match[1]);
    if (!existsSync(disk)) {
      problems.push(`first-load file app/${match[1]} is listed by the dossier but missing from /output/app`);
    } else if (statSync(disk).size === 0) {
      problems.push(`first-load file app/${match[1]} is empty`);
    } else if (statSync(disk).size !== Number(match[2])) {
      problems.push(`first-load file app/${match[1]} is ${statSync(disk).size} bytes on disk but the dossier says ${match[2]}`);
    }
  }
}
const dealCount = (readFileSync(join(out, 'app', 'data.js'), 'utf8').match(/^\s*id: "/gm) ?? []).length;
if (dealCount === 0) problems.push('app/data.js holds no deals');
if (problems.length > 0) throw new Error(`handoff validation failed:\n${problems.map((p) => `  - ${p}`).join('\n')}`);

console.log(
  `FridayProof handoff ok: ${dealCount} deals, ${images.length} screenshots (cover ${(images[dossier.cover as number] as { name: string }).name}), first load ${firstLoad![1]} files, ${firstLoad![2]} bytes raw`,
);
