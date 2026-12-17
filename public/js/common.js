/* ================= រឿងខ្មែរ — shared helpers ================= */
const ADMIN_TOKEN_KEY = 'rorng_admin_token';
const USER_TOKEN_KEY = 'rorng_user_token';

function getToken(key) { return localStorage.getItem(key); }
function setToken(key, t) { if (t) localStorage.setItem(key, t); else localStorage.removeItem(key); }

async function api(path, opts) {
  opts = opts || {};
  const headers = {};
  const tokenKey = opts.kind === 'admin' ? ADMIN_TOKEN_KEY : (opts.kind === 'user' ? USER_TOKEN_KEY : null);
  const tok = tokenKey ? getToken(tokenKey) : null;
  if (tok) headers['Authorization'] = 'Bearer ' + tok;
  let body;
  if (opts.body instanceof FormData) body = opts.body;
  else if (opts.body !== undefined && opts.body !== null) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(opts.body); }
  const res = await fetch(path, { method: opts.method || 'GET', headers: headers, body: body });
  let data = null;
  try { data = await res.json(); } catch (e) { /* ignore */ }
  if (!res.ok) throw new Error((data && data.error) ? data.error : ('កំហុស HTTP ' + res.status));
  return data;
}
const apiAdmin = function (path, opts) { opts = opts || {}; opts.kind = 'admin'; return api(path, opts); };
const apiUser = function (path, opts) { opts = opts || {}; opts.kind = 'user'; return api(path, opts); };

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

const CATS = {
  ai: { label: 'រឿង AI', cls: 'cat-ai' },
  yeay: { label: 'រឿងយាយខ្មែរ', cls: 'cat-yeay' },
  other: { label: 'ផ្សេងៗ', cls: 'cat-other' }
};
function catLabel(c) { return (CATS[c] && CATS[c].label) || c || 'ផ្សេងៗ'; }

function fmtPrice(story) {
  if (!story) return '';
  if (story.free) return 'ឥតគិតថ្លៃ';
  const cur = story.currency || 'USD';
  const n = Number(story.price) || 0;
  if (cur === 'KHR') return n.toLocaleString('en-US') + ' ៛';
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

function fmtTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

let toastTimer = null;
function toast(msg, isErr) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg;
  el.classList.toggle('err', !!isErr);
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2800);
}

function lockSvg(size) {
  size = size || 26;
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
}

/* Telegram deep link with prefilled text */
function tgDeepLink(handle, message) {
  if (!handle) return '';
  let base;
  if (/^https?:\/\/[\w.]*t\.me/i.test(handle)) base = handle.split('?')[0];
  else if (/^https?:\/\//i.test(handle)) return handle;
  else base = 'https://t.me/' + handle.replace(/^@/, '');
  return base + '?text=' + encodeURIComponent(message || '');
}

if ('serviceWorker' in navigator && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
  window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
}
