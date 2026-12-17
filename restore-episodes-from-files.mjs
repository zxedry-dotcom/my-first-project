/* Safe recovery helper: link MP4 files from uploads/episodes to the first story in db.json.
   - Skips files already referenced.
   - First four episodes are free by default.
   - Run: node restore-episodes-from-files.mjs
   Safe to run more than once. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');
const UPLOAD_ROOT = process.env.UPLOAD_ROOT || path.join(ROOT, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const EP_DIR = path.join(UPLOAD_ROOT, 'episodes');

const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
const story = db.stories && db.stories[0];
if (!story) throw new Error('No story found in db.json');

const backupDir = path.join(DATA_DIR, 'backups');
fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14);
fs.writeFileSync(path.join(backupDir, `restore-${stamp}-${process.pid}.json`), JSON.stringify(db, null, 2));

const existing = new Set((story.episodes || []).map(e => String(e.video || '').split('/').pop()));
const files = fs.readdirSync(EP_DIR)
  .filter(name => name.toLowerCase().endsWith('.mp4') && !name.endsWith('.convert.mp4'))
  .map(name => ({ name, prefix: Number((name.split('-')[0] || '0').replace(/\D/g, '')) || 0 }))
  .sort((a, b) => a.prefix - b.prefix || a.name.localeCompare(b.name));

let nextNo = (story.episodes || []).reduce((m, e) => Math.max(m, Number(e.no) || 0), 0) + 1;
let nextId = Number(db.seq && db.seq.episode) || 1;
let added = 0, skipped = 0;
for (const file of files) {
  if (existing.has(file.name)) { skipped++; continue; }
  const video = '/media/episodes/' + file.name;
  if (!fs.existsSync(path.join(EP_DIR, file.name))) throw new Error('Missing file: ' + file.name);
  story.episodes = story.episodes || [];
  story.episodes.push({
    id: String(nextId++),
    no: nextNo++,
    title: `${story.title || 'រឿង'} ភាគ ${nextNo - 1}`,
    free: (nextNo - 1) <= 4,
    video,
    addedAt: Date.now()
  });
  added++;
}
db.seq = db.seq || {};
db.seq.episode = nextId;
story.published = true;
story.episodes.sort((a, b) => Number(a.no) - Number(b.no));
fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
console.log(JSON.stringify({
  storyId: story.id,
  title: story.title,
  totalEpisodes: story.episodes.length,
  added,
  skipped,
  free: story.episodes.filter(e => e.free).length,
  files: files.length
}, null, 2));
