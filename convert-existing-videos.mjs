/* One-off helper: convert existing HEVC/H.265 episode MP4 files to H.264/AAC (browser-compatible).
   Run: node convert-existing-videos.mjs
   Safe to re-run: H.264 files are skipped automatically. Uses 4 parallel workers. */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const FFMPEG = require('ffmpeg-static');
const ROOT = process.cwd();
const DB = path.join(ROOT, 'data', 'db.json');
const WORKERS = 4;

function probeHevc(p) {
  return new Promise(function (resolve) {
    const s = spawn(FFMPEG, ['-hide_banner', '-i', p]);
    let out = '';
    s.stderr.on('data', function (d) { out += d; });
    s.on('close', function () { resolve(/hev1|hvc1|hevc|h265/i.test(out)); });
  });
}
function transcode(p) {
  return new Promise(function (resolve) {
    const tmp = p + '.convert.mp4';
    const s = spawn(FFMPEG, ['-y', '-i', p,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart',
      '-map', '0:v:0', '-map', '0:a:0?', tmp]);
    s.on('close', function (code) {
      if (code === 0 && fs.existsSync(tmp) && fs.statSync(tmp).size > 1000) {
        try { fs.unlinkSync(p); } catch (e) {}
        fs.renameSync(tmp, p);
        resolve(true);
      } else {
        try { fs.unlinkSync(tmp); } catch (e) {}
        resolve(false);
      }
    });
  });
}

const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
const files = [];
for (const s of db.stories || []) {
  for (const ep of s.episodes || []) {
    if (ep.video) {
      const p = path.join(ROOT, 'uploads', ep.video.replace('/media/', ''));
      if (!files.includes(p)) files.push(p);
    }
  }
}
let done = 0, converted = 0, skipped = 0, failed = 0, cursor = 0;
async function worker(id) {
  while (cursor < files.length) {
    const idx = cursor++;
    const p = files[idx];
    if (!fs.existsSync(p)) { console.log(`[${idx + 1}/${files.length}] MISSING ${path.basename(p)}`); continue; }
    const need = await probeHevc(p);
    if (!need) { skipped++; done++; console.log(`[${done}/${files.length}] skip H.264 ${path.basename(p)}`); continue; }
    const ok = await transcode(p);
    done++;
    if (ok) { converted++; console.log(`[${done}/${files.length}] OK ${path.basename(p)}`); }
    else { failed++; console.log(`[${done}/${files.length}] FAILED ${path.basename(p)}`); }
  }
}
await Promise.all(Array.from({ length: WORKERS }, function (_, i) { return worker(i); }));
console.log(`\nDone. total=${files.length} converted=${converted} skipped=${skipped} failed=${failed}`);
