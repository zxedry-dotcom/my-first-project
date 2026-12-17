/* ============================================================
   រឿងខ្មែរ — Web App + PWA លក់វីដេអូរឿងខ្មែរ (រឿង AI / រឿងយាយខ្មែរ)
   v2: គណនីអតិថិជន · រឿងច្រើនភាគ (bulk upload) · ការបញ្ជាទិញ + ដោះសោ
   Backend: Node.js + Express + Multer + JSON database
   Run: npm start  →  http://localhost:3000  (Admin: /admin)
   ============================================================ */
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
let FFMPEG = process.env.FFMPEG_PATH || null;
if (!FFMPEG) {
  try { FFMPEG = require('ffmpeg-static'); } catch (e) { FFMPEG = 'ffmpeg'; }
}

const ROOT = __dirname;
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const UPLOAD_ROOT = process.env.UPLOAD_ROOT || path.join(ROOT, 'uploads');
const PUBLIC_DIR = path.join(ROOT, 'public');
['episodes', 'covers', 'qr', 'misc'].forEach(function (sub) {
  fs.mkdirSync(path.join(UPLOAD_ROOT, sub), { recursive: true });
});

/* ---------------- Database ---------------- */
function hashPassword(pw, salt) {
  return crypto.scryptSync(String(pw), salt, 64).toString('hex');
}
function makeSalt() { return crypto.randomBytes(16).toString('hex'); }

function defaultDb() {
  return {
    settings: {
      shopName: 'រឿងខ្មែរ',
      tagline: 'រឿង AI និងរឿងយាយខ្មែរ និទានជាវីដេអូ',
      currency: 'USD',
      contacts: { telegram: '', facebook: '', phone: '' },
      qr: { aba: '', wing: '', khqr: '' },
      bot: { token: '', chatId: '' }
    },
    admin: (function () { const salt = makeSalt(); return { username: 'admin', salt: salt, hash: hashPassword('admin123', salt) }; })(),
    users: [],
    stories: [],
    orders: [],
    seq: { user: 1, story: 1, episode: 1, order: 1 }
  };
}
let db;
function loadDb() {
  if (fs.existsSync(DB_FILE)) { db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  else { db = defaultDb(); saveDb(); }
}
function backupDb() {
  try {
    const backupDir = path.join(DATA_DIR, 'backups');
    fs.mkdirSync(backupDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14);
    const name = `db-${stamp}-${crypto.randomBytes(2).toString('hex')}.json`;
    fs.writeFileSync(path.join(backupDir, name), JSON.stringify(db, null, 2));
    const files = fs.readdirSync(backupDir).filter(function (f) { return f.endsWith('.json'); }).sort();
    while (files.length > 20) { fs.unlinkSync(path.join(backupDir, files.shift())); }
  } catch (e) { /* backup must never block saving */ }
}
function saveDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  backupDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
loadDb();

/* ---------------- Tokens ---------------- */
const adminTokens = new Map();
const userTokens = new Map();
function issueToken(map, key) {
  const t = crypto.randomBytes(24).toString('hex');
  map.set(t, { key: key, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 });
  return t;
}
function requireAdmin(req, res, next) {
  const t = (req.headers.authorization || '').replace(/^Bearer\s+/, '');
  const s = adminTokens.get(t);
  if (!s || s.exp < Date.now()) return res.status(401).json({ error: 'សូមចូលគណនី Admin ជាមុន' });
  req.adminUser = s.key; next();
}
function requireUser(req, res, next) {
  const t = (req.headers.authorization || '').replace(/^Bearer\s+/, '');
  const s = userTokens.get(t);
  if (!s || s.exp < Date.now()) return res.status(401).json({ error: 'សូមចុះឈ្មោះ/ចូលគណនីជាមុន' });
  req.userId = s.key; next();
}
function optionalUser(req, res, next) {
  const t = ((req.headers.authorization || '').replace(/^Bearer\s+/, '')) || (req.query.token || '');
  const s = userTokens.get(t);
  req.userId = (s && s.exp >= Date.now()) ? s.key : null;
  next();
}

/* ---------------- Helpers ---------------- */
function publicSettings() {
  const s = JSON.parse(JSON.stringify(db.settings));
  s.bot = { tokenSet: !!(s.bot && s.bot.token), chatId: s.bot ? s.bot.chatId : '' };
  return s;
}
function findStory(id) { return db.stories.find(function (x) { return String(x.id) === String(id); }); }
function findEpisode(eid) {
  for (const st of db.stories) {
    const ep = (st.episodes || []).find(function (e) { return String(e.id) === String(eid); });
    if (ep) return { story: st, episode: ep };
  }
  return null;
}
function hasPaidOrder(storyId, userId) {
  return db.orders.some(function (o) {
    return String(o.storyId) === String(storyId) && o.userId === userId && o.status === 'paid';
  });
}
function codeNow() {
  const d = new Date();
  const ymd = '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  return 'RG-' + ymd + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();
}
function unlinkSafe(p) {
  if (p && p.startsWith('/media/')) {
    const rel = p.replace('/media/', '');
    fs.unlink(path.join(UPLOAD_ROOT, rel), function () {});
  }
}
async function tgNotify(text) {
  const b = db.settings.bot || {};
  if (!b.token || !b.chatId) return;
  try {
    await fetch('https://api.telegram.org/bot' + b.token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: b.chatId, text: text, disable_web_page_preview: true })
    });
  } catch (e) { /* Telegram unreachable — ignore */ }
}

/* ---------------- Express + Uploads ---------------- */
const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.static(PUBLIC_DIR));
app.use('/media', express.static(UPLOAD_ROOT));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let sub = 'misc';
    if (file.fieldname === 'videos' || file.fieldname === 'video') sub = 'episodes';
    else if (file.fieldname === 'cover') sub = 'covers';
    else if (['abaQr', 'wingQr', 'khqrQr'].includes(file.fieldname)) sub = 'qr';
    cb(null, path.join(UPLOAD_ROOT, sub));
  },
  filename: function (req, file, cb) {
    const ext = (path.extname(file.originalname) || '').toLowerCase().replace(/[^.a-z0-9]/g, '');
    cb(null, Date.now() + '-' + crypto.randomBytes(6).toString('hex') + ext);
  }
});
const allowedVideo = ['.mp4', '.webm', '.mov', '.m4v'];
const VIDEO_MIME = { '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime' };
const allowedImage = ['.jpg', '.jpeg', '.png', '.webp'];

/* Convert HEVC/H.265 (iPhone default) to browser-friendly H.264/AAC MP4 */
function ensureH264(filePath) {
  if (!FFMPEG || !fs.existsSync(filePath)) return false;
  const probe = spawnSync(FFMPEG, ['-hide_banner', '-i', filePath], { encoding: 'utf8' });
  if (!/hev1|hvc1|hevc|h265/i.test(probe.stderr || '')) return false;
  const tmp = filePath + '.convert.mp4';
  const r = spawnSync(FFMPEG, ['-y', '-i', filePath,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart',
    '-map', '0:v:0', '-map', '0:a:0?', tmp], { maxBuffer: 16 * 1024 * 1024 });
  if (r.status === 0 && fs.existsSync(tmp) && fs.statSync(tmp).size > 1000) {
    try { fs.unlinkSync(filePath); } catch (e) {}
    fs.renameSync(tmp, filePath);
    return true;
  }
  try { fs.unlinkSync(tmp); } catch (e) {}
  return false;
}
function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (file.fieldname === 'videos' || file.fieldname === 'video') {
    if (allowedVideo.includes(ext)) return cb(null, true);
    return cb(new Error('ទម្រង់វីដេអូមិនគាំទ្រ — គាំទ្រ MP4, WebM, MOV, M4V'));
  }
  if (['cover', 'abaQr', 'wingQr', 'khqrQr'].includes(file.fieldname)) {
    if (allowedImage.includes(ext)) return cb(null, true);
    return cb(new Error('ទម្រង់រូបភាពមិនគាំទ្រ — គាំទ្រ JPG, PNG, WebP'));
  }
  cb(null, false);
}
const upload = multer({ storage: storage, fileFilter: fileFilter, limits: { fileSize: 500 * 1024 * 1024 } });

/* ================= Public: settings / auth ================= */
app.get('/api/settings', function (req, res) { res.json(publicSettings()); });

app.post('/api/auth/register', function (req, res) {
  const b = req.body || {};
  const phone = String(b.phone || '').replace(/[\s\-()]/g, '');
  const name = String(b.name || '').trim();
  const password = String(b.password || '');
  if (!/^[0-9]{6,15}$/.test(phone)) return res.status(400).json({ error: 'លេខទូរសព្ទមិនត្រឹមត្រូវ (៦–១៥ខ្ទង់)' });
  if (password.length < 6) return res.status(400).json({ error: 'ពាក្យសម្ងាត់ត្រូវយ៉ាងតិច ៦ តួអក្សរ' });
  if (db.users.some(function (u) { return u.phone === phone; })) return res.status(400).json({ error: 'លេខទូរសព្ទនេះបានចុះឈ្មោះរួចហើយ' });
  const salt = makeSalt();
  const user = { id: String(db.seq.user++), phone: phone, name: name || ('អ្នកប្រើ ' + phone.slice(-4)), salt: salt, hash: hashPassword(password, salt), createdAt: Date.now() };
  db.users.push(user); saveDb();
  const token = issueToken(userTokens, user.id);
  res.json({ ok: true, token: token, user: { id: user.id, phone: user.phone, name: user.name } });
});

app.post('/api/auth/login', function (req, res) {
  const b = req.body || {};
  const phone = String(b.phone || '').replace(/[\s\-()]/g, '');
  const user = db.users.find(function (u) { return u.phone === phone; });
  if (!user || hashPassword(b.password || '', user.salt) !== user.hash) {
    return res.status(401).json({ error: 'លេខទូរសព្ទ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ' });
  }
  const token = issueToken(userTokens, user.id);
  res.json({ ok: true, token: token, user: { id: user.id, phone: user.phone, name: user.name } });
});

app.post('/api/auth/logout', function (req, res) {
  const t = (req.headers.authorization || '').replace(/^Bearer\s+/, '');
  userTokens.delete(t); res.json({ ok: true });
});

app.get('/api/me', optionalUser, function (req, res) {
  if (!req.userId) return res.json(null);
  const u = db.users.find(function (x) { return x.id === req.userId; });
  if (!u) return res.json(null);
  res.json({ id: u.id, phone: u.phone, name: u.name });
});

/* ================= Public: stories ================= */
function storySummary(s) {
  const eps = s.episodes || [];
  return {
    id: s.id, title: s.title, category: s.category, description: s.description || '',
    price: s.price, currency: s.currency, free: !!s.free, featured: !!s.featured,
    cover: s.cover || '', createdAt: s.createdAt,
    episodesCount: eps.length,
    freeCount: eps.filter(function (e) { return e.free; }).length
  };
}
app.get('/api/stories', function (req, res) {
  let list = db.stories.filter(function (s) { return s.published; });
  const category = req.query.category;
  const q = (req.query.q || '').toString().toLowerCase();
  if (category && category !== 'all') list = list.filter(function (s) { return s.category === category; });
  if (req.query.featured === '1') list = list.filter(function (s) { return s.featured; });
  if (q) list = list.filter(function (s) { return ((s.title || '') + ' ' + (s.description || '')).toLowerCase().indexOf(q) >= 0; });
  list = list.slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  res.json(list.map(storySummary));
});

app.get('/api/stories/:id', optionalUser, function (req, res) {
  const s = findStory(req.params.id);
  if (!s || !s.published) return res.status(404).json({ error: 'រឿងមិនត្រូវបានរកឃើញ ឬមិនទាន់បោះពុម្ព' });
  const unlocked = !!s.free || (req.userId ? hasPaidOrder(s.id, req.userId) : false);
  const eps = (s.episodes || []).slice().sort(function (a, b) { return a.no - b.no; }).map(function (e) {
    return {
      id: e.id, no: e.no, title: e.title, free: !!e.free,
      video: (e.free || unlocked) ? '/api/episodes/' + e.id + '/stream' : null
    };
  });
  res.json({
    id: s.id, title: s.title, category: s.category, description: s.description || '',
    price: s.price, currency: s.currency, free: !!s.free, featured: !!s.featured,
    cover: s.cover || '', createdAt: s.createdAt, unlocked: unlocked, episodes: eps
  });
});

/* ================= Public: orders (customer) ================= */
app.post('/api/orders', requireUser, function (req, res) {
  const s = findStory((req.body || {}).storyId);
  if (!s || !s.published) return res.status(404).json({ error: 'រឿងមិនត្រូវបានរកឃើញ' });
  if (s.free) return res.status(400).json({ error: 'រឿងនេះឥតគិតថ្លៃ មិនចាំបាច់ទិញ' });
  const existing = db.orders.find(function (o) {
    return o.userId === req.userId && String(o.storyId) === String(s.id) && (o.status === 'pending' || o.status === 'paid');
  });
  if (existing) return res.json(orderPublic(existing));
  const order = {
    id: String(db.seq.order++), code: codeNow(), userId: req.userId, storyId: s.id,
    amount: Number(s.price) || 0, currency: s.currency || db.settings.currency,
    status: 'pending', note: '', createdAt: Date.now(), paidAt: null
  };
  db.orders.push(order); saveDb();
  tgNotify('លំដាប់ទិញថ្មី\nកូដ: ' + order.code + '\nរឿង: ' + s.title + '\nតម្លៃ: ' + order.amount + ' ' + order.currency);
  res.json(orderPublic(order));
});

app.get('/api/orders/mine', requireUser, function (req, res) {
  const list = db.orders.filter(function (o) { return o.userId === req.userId; })
    .slice().sort(function (a, b) { return b.createdAt - a.createdAt; })
    .map(function (o) {
      const s = findStory(o.storyId);
      return Object.assign(orderPublic(o), { storyTitle: s ? s.title : '(រឿងដែលលុបហើយ)', storyId: o.storyId });
    });
  res.json(list);
});

function orderPublic(o) {
  return { id: o.id, code: o.code, storyId: o.storyId, amount: o.amount, currency: o.currency, status: o.status, createdAt: o.createdAt, paidAt: o.paidAt };
}

/* ================= Public: episode stream (free unlocked) ================= */
app.get('/api/episodes/:eid/stream', optionalUser, function (req, res) {
  const found = findEpisode(req.params.eid);
  if (!found) return res.status(404).json({ error: 'រកមិនឃើញភាគ' });
  const { story, episode } = found;
  const unlocked = episode.free || story.free || (req.userId && hasPaidOrder(story.id, req.userId));
  if (!unlocked) return res.status(403).json({ error: 'ភាគនេះត្រូវទិញរឿងជាមុន' });
  const rel = episode.video.replace('/media/', '');
  const full = path.join(UPLOAD_ROOT, rel);
  if (!fs.existsSync(full)) return res.status(404).json({ error: 'ឯកសារវីដេអូបាត់' });
  const stat = fs.statSync(full);
  const mime = VIDEO_MIME[path.extname(full).toLowerCase()] || 'video/mp4';
  const range = req.headers.range;
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    let start = m && m[1] ? parseInt(m[1], 10) : 0;
    let end = m && m[2] ? parseInt(m[2], 10) : stat.size - 1;
    if (start >= stat.size) start = 0;
    if (end >= stat.size) end = stat.size - 1;
    res.writeHead(206, {
      'Content-Range': 'bytes ' + start + '-' + end + '/' + stat.size,
      'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1,
      'Content-Type': mime
    });
    fs.createReadStream(full, { start: start, end: end }).pipe(res);
  } else {
    res.writeHead(200, { 'Content-Length': stat.size, 'Content-Type': mime, 'Accept-Ranges': 'bytes' });
    fs.createReadStream(full).pipe(res);
  }
});

/* ================= Admin: auth ================= */
app.post('/api/admin/login', function (req, res) {
  const b = req.body || {};
  const a = db.admin;
  if (b.username === a.username && hashPassword(b.password || '', a.salt) === a.hash) {
    return res.json({ ok: true, token: issueToken(adminTokens, a.username), username: a.username });
  }
  res.status(401).json({ error: 'ឈ្មោះ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ' });
});
app.post('/api/admin/logout', requireAdmin, function (req, res) {
  adminTokens.delete((req.headers.authorization || '').replace(/^Bearer\s+/, '')); res.json({ ok: true });
});
app.get('/api/admin/me', requireAdmin, function (req, res) { res.json({ username: req.adminUser }); });

/* ================= Admin: stories ================= */
app.get('/api/admin/stories', requireAdmin, function (req, res) { res.json(db.stories); });

app.post('/api/admin/stories', requireAdmin,
  upload.fields([{ name: 'cover', maxCount: 1 }]),
  function (req, res) {
    const b = req.body;
    const story = {
      id: String(db.seq.story++), title: b.title || '', category: b.category || 'ai',
      description: b.description || '', price: Number(b.price) || 0, currency: b.currency || db.settings.currency,
      free: b.free === '1' || b.free === true,
      featured: b.featured === '1' || b.featured === true,
      published: b.published === '1' || b.published === true,
      cover: req.files && req.files.cover ? '/media/covers/' + req.files.cover[0].filename : '',
      episodes: [], createdAt: Date.now()
    };
    db.stories.push(story); saveDb(); res.json(story);
  });

app.put('/api/admin/stories/:id', requireAdmin,
  upload.fields([{ name: 'cover', maxCount: 1 }]),
  function (req, res) {
    const s = findStory(req.params.id);
    if (!s) return res.status(404).json({ error: 'រកមិនឃើញរឿង' });
    const b = req.body;
    ['title', 'category', 'description', 'currency'].forEach(function (k) { if (b[k] !== undefined) s[k] = b[k]; });
    if (b.price !== undefined) s.price = Number(b.price) || 0;
    ['free', 'featured', 'published'].forEach(function (k) { if (b[k] !== undefined) s[k] = (b[k] === '1' || b[k] === true); });
    if (req.files && req.files.cover) s.cover = '/media/covers/' + req.files.cover[0].filename;
    s.updatedAt = Date.now(); saveDb(); res.json(s);
  });

app.delete('/api/admin/stories/:id', requireAdmin, function (req, res) {
  const i = db.stories.findIndex(function (x) { return String(x.id) === req.params.id; });
  if (i < 0) return res.status(404).json({ error: 'រកមិនឃើញរឿង' });
  const [s] = db.stories.splice(i, 1);
  /* Safety: do not delete uploaded video/cover files when a story is removed from DB;
     files remain under uploads/ as recoverable backups. */
  db.orders = db.orders.filter(function (o) { return String(o.storyId) !== String(s.id); });
  saveDb(); res.json({ ok: true });
});

/* ================= Admin: episodes (bulk / edit / delete / reorder) ================= */
app.post('/api/admin/stories/:id/episodes/bulk', requireAdmin,
  upload.array('videos', 500),
  function (req, res) {
    const s = findStory(req.params.id);
    if (!s) return res.status(404).json({ error: 'រកមិនឃើញរឿង' });
    s.episodes = s.episodes || [];
    let nextNo = s.episodes.reduce(function (m, e) { return Math.max(m, e.no || 0); }, 0) + 1;
    const added = [];
    (req.files || []).forEach(function (f) {
      const ep = {
        id: String(db.seq.episode++), no: nextNo,
        title: s.title + ' ភាគ ' + nextNo,
        free: false, video: '/media/episodes/' + f.filename, addedAt: Date.now()
      };
      s.episodes.push(ep); added.push(ep); nextNo++;
    });
    let converted = 0;
    (req.files || []).forEach(function (f) {
      if (ensureH264(path.join(UPLOAD_ROOT, 'episodes', f.filename))) converted++;
    });
    saveDb(); res.json({ ok: true, added: added.length, converted: converted, episodes: s.episodes });
  });

app.put('/api/admin/episodes/:eid', requireAdmin, upload.single('video'), function (req, res) {
  const found = findEpisode(req.params.eid);
  if (!found) return res.status(404).json({ error: 'រកមិនឃើញភាគ' });
  const b = req.body;
  if (b.title !== undefined) found.episode.title = b.title;
  if (b.free !== undefined) found.episode.free = (b.free === '1' || b.free === true);
  if (b.no !== undefined) found.episode.no = Number(b.no) || found.episode.no;
  if (req.file) {
    unlinkSafe(found.episode.video);
    found.episode.video = '/media/episodes/' + req.file.filename;
    ensureH264(path.join(UPLOAD_ROOT, 'episodes', req.file.filename));
  }
  saveDb(); res.json(found.episode);
});

app.delete('/api/admin/episodes/:eid', requireAdmin, function (req, res) {
  const found = findEpisode(req.params.eid);
  if (!found) return res.status(404).json({ error: 'រកមិនឃើញភាគ' });
  /* Safety: keep the uploaded file; only remove the DB reference. */
  found.story.episodes = (found.story.episodes || []).filter(function (e) { return e.id !== found.episode.id; });
  saveDb(); res.json({ ok: true });
});

app.post('/api/admin/episodes/reorder', requireAdmin, function (req, res) {
  const ids = (req.body || {}).ids || [];
  const byId = {};
  db.stories.forEach(function (s) { (s.episodes || []).forEach(function (e) { byId[e.id] = e; }); });
  ids.forEach(function (id, idx) { if (byId[id]) byId[id].no = idx + 1; });
  saveDb(); res.json({ ok: true });
});

/* ================= Admin: orders / users / settings ================= */
app.get('/api/admin/orders', requireAdmin, function (req, res) {
  const list = db.orders.slice().sort(function (a, b) { return b.createdAt - a.createdAt; }).map(function (o) {
    const u = db.users.find(function (x) { return x.id === o.userId; });
    const s = findStory(o.storyId);
    return Object.assign(orderPublic(o), {
      buyerPhone: u ? u.phone : '?', buyerName: u ? u.name : '?',
      storyTitle: s ? s.title : '(លុបរួច)'
    });
  });
  res.json(list);
});
app.post('/api/admin/orders/:id/paid', requireAdmin, async function (req, res) {
  const o = db.orders.find(function (x) { return String(x.id) === req.params.id; });
  if (!o) return res.status(404).json({ error: 'រកមិនឃើញលំដាប់' });
  o.status = 'paid'; o.paidAt = Date.now(); saveDb();
  const s = findStory(o.storyId);
  await tgNotify('✅ បានបញ្ជាក់ប្រាក់កូដ ' + o.code + ' — «' + (s ? s.title : '') + '» អតិថិជនអាចមើលបានហើយ។');
  res.json(orderPublic(o));
});
app.post('/api/admin/orders/:id/cancel', requireAdmin, function (req, res) {
  const o = db.orders.find(function (x) { return String(x.id) === req.params.id; });
  if (!o) return res.status(404).json({ error: 'រកមិនឃើញលំដាប់' });
  o.status = 'cancelled'; saveDb(); res.json(orderPublic(o));
});

app.get('/api/admin/users', requireAdmin, function (req, res) {
  res.json(db.users.map(function (u) {
    return {
      id: u.id, phone: u.phone, name: u.name, createdAt: u.createdAt,
      orders: db.orders.filter(function (o) { return o.userId === u.id; }).length,
      paid: db.orders.filter(function (o) { return o.userId === u.id && o.status === 'paid'; }).length
    };
  }));
});
app.post('/api/admin/users/:id/reset-password', requireAdmin, function (req, res) {
  const u = db.users.find(function (x) { return String(x.id) === req.params.id; });
  if (!u) return res.status(404).json({ error: 'រកមិនឃើញអ្នកប្រើ' });
  const np = String((req.body || {}).newPassword || '');
  if (np.length < 6) return res.status(400).json({ error: 'ពាក្យសម្ងាត់ថ្មីយ៉ាងតិច ៦ តួ' });
  u.salt = makeSalt(); u.hash = hashPassword(np, u.salt); saveDb(); res.json({ ok: true });
});

app.put('/api/admin/settings', requireAdmin,
  upload.fields([{ name: 'abaQr', maxCount: 1 }, { name: 'wingQr', maxCount: 1 }, { name: 'khqrQr', maxCount: 1 }]),
  function (req, res) {
    const b = req.body; const s = db.settings;
    ['shopName', 'tagline', 'currency'].forEach(function (k) { if (b[k] !== undefined) s[k] = b[k]; });
    if (b.botToken !== undefined) s.bot.token = b.botToken;
    if (b.botChatId !== undefined) s.bot.chatId = b.botChatId;
    if (b.telegram !== undefined) s.contacts.telegram = b.telegram;
    if (b.facebook !== undefined) s.contacts.facebook = b.facebook;
    if (b.phone !== undefined) s.contacts.phone = b.phone;
    if (req.files && req.files.abaQr) s.qr.aba = '/media/qr/' + req.files.abaQr[0].filename;
    if (req.files && req.files.wingQr) s.qr.wing = '/media/qr/' + req.files.wingQr[0].filename;
    if (req.files && req.files.khqrQr) s.qr.khqr = '/media/qr/' + req.files.khqrQr[0].filename;
    saveDb(); res.json(publicSettings());
  });

app.post('/api/admin/password', requireAdmin, function (req, res) {
  const b = req.body || {}; const a = db.admin;
  if (hashPassword(b.oldPassword || '', a.salt) !== a.hash) return res.status(400).json({ error: 'ពាក្យសម្ងាត់ចាស់មិនត្រឹមត្រូវ' });
  if (!b.newPassword || String(b.newPassword).length < 6) return res.status(400).json({ error: 'ពាក្យសម្ងាត់ថ្មីត្រូវយ៉ាងតិច ៦ តួអក្សរ' });
  a.salt = makeSalt(); a.hash = hashPassword(b.newPassword, a.salt); saveDb(); res.json({ ok: true });
});

/* ---------------- Pages / errors ---------------- */
app.get('/admin', function (req, res) { res.sendFile(path.join(PUBLIC_DIR, 'admin.html')); });
app.use(function (err, req, res, next) { res.status(400).json({ error: err.message || 'បញ្ហាផ្ទុកឯកសារ' }); });

const PORT = process.env.PORT || 3000;
app.listen(PORT, function () {
  console.log('==================================================');
  console.log('  រឿងខ្មែរ v2 — ម៉ាស៊ីនមេកំពុងដំណើរការ');
  console.log('  ហាង (អតិថិជន) : http://localhost:' + PORT + '/');
  console.log('  Admin Panel    : http://localhost:' + PORT + '/admin');
  console.log('  Admin ដើម    : admin / admin123 (ត្រូវផ្លាស់ប្តូរ!)');
  console.log('==================================================');
});
