/* ================= រឿងខ្មែរ — storefront SPA (v2) ================= */
(function () {
  let settings = { contacts: {}, qr: {} };
  let me = null;
  let stories = [];
  const state = { view: 'home', id: null, cat: 'all', q: '', next: '' };

  function parseHash() {
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('?');
    return { path: parts[0] || '', params: new URLSearchParams(parts[1] || '') };
  }

  async function boot() {
    try { settings = await api('/api/settings'); } catch (e) { settings = { contacts: {}, qr: {} }; }
    try { me = await apiUser('/api/me'); } catch (e) { me = null; }
    applySettings();
    await loadStories();
    route();
    window.addEventListener('hashchange', route);
  }
  async function loadStories() {
    try { stories = await api('/api/stories'); } catch (e) { stories = []; }
  }

  function route() {
    const p = parseHash();
    if (p.path.indexOf('story/') === 0) { state.view = 'detail'; state.id = decodeURIComponent(p.path.split('/')[1]); renderDetail(); }
    else if (p.path === 'login') { state.view = 'login'; renderAuth('login'); }
    else if (p.path === 'register') { state.view = 'register'; renderAuth('register'); }
    else if (p.path === 'orders') { state.view = 'orders'; renderOrders(); }
    else {
      state.view = 'home'; state.cat = p.params.get('cat') || 'all'; state.q = p.params.get('q') || '';
      renderHome();
    }
    renderUserBox();
  }

  /* ---------- nav user box ---------- */
  function renderUserBox() {
    const box = document.getElementById('userBox');
    if (me) {
      box.innerHTML = '<a class="btn ghost sm" href="#/orders">លំដាប់របស់ខ្ញុំ</a>'
        + '<button class="btn sm" id="logoutBtn">' + esc(me.name || me.phone) + ' · ចេញ</button>';
      $('#logoutBtn').addEventListener('click', async function () {
        try { await apiUser('/api/auth/logout', { method: 'POST' }); } catch (e) {}
        setToken(USER_TOKEN_KEY, null); me = null; location.hash = '#/'; toast('ចេញពីគណនីរួចហើយ');
      });
    } else {
      box.innerHTML = '<a class="btn ghost sm" href="#/register">ចុះឈ្មោះ</a>'
        + '<a class="btn sm" href="#/login">ចូលគណនី</a>';
    }
  }
  function $(sel, root) { return (root || document).querySelector(sel); }

  /* ---------- settings/footer ---------- */
  function applySettings() {
    document.title = (settings.shopName || 'រឿងខ្មែរ') + ' — រឿង AI និងរឿងយាយខ្មែរ';
    const bn = $('#brandName'); if (bn) bn.textContent = settings.shopName || 'រឿងខ្មែរ';
    const fb = $('#footBrand'); if (fb) fb.textContent = settings.shopName || 'រឿងខ្មែរ';
    const ft = $('#footTagline'); if (ft) ft.textContent = settings.tagline || '';
    $('#year').textContent = new Date().getFullYear();
    const c = settings.contacts || {};
    const lines = [];
    if (c.telegram) lines.push('Telegram: ' + c.telegram);
    if (c.facebook) lines.push('Facebook: ' + c.facebook);
    if (c.phone) lines.push('ទូរសព្ទ: ' + c.phone);
    $('#contactLines').innerHTML = lines.map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('') || '<div>មិនទាន់បានបញ្ជាក់ព័ត៌មានទំនាក់ទំនង</div>';
  }

  /* ---------- home ---------- */
  function chip(c, label) {
    return '<button class="chip' + (state.cat === c ? ' active' : '') + '" data-cat="' + c + '">' + label + '</button>';
  }
  function cardHTML(s) {
    const badges = '<span class="badge">' + esc(catLabel(s.category)) + '</span>'
      + (s.free ? '<span class="badge free">ឥតគិតថ្លៃ</span>' : '')
      + (s.featured ? '<span class="badge featured">ណែនាំ</span>' : '');
    const poster = s.cover ? '<img src="' + esc(s.cover) + '" alt="" loading="lazy">'
      : '<div class="ph"><svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor"><path d="M8 5.14v13.72c0 .8.87 1.3 1.56.88l10.5-6.86a1.03 1.03 0 0 0 0-1.76L9.56 4.26A1.03 1.03 0 0 0 8 5.14z"/></svg></div>';
    const eps = s.episodesCount ? '<span class="meta">ភាគ ' + s.episodesCount + (s.freeCount ? ' · ឥតគិតថ្លៃ ' + s.freeCount : '') + '</span>' : '';
    return '<a class="card" href="#/story/' + encodeURIComponent(s.id) + '">'
      + '<div class="poster">' + poster + badges + '</div>'
      + '<div class="body"><h3>' + esc(s.title) + '</h3>'
      + (s.description ? '<p class="desc">' + esc(s.description) + '</p>' : '')
      + '<div class="foot"><span class="price' + (s.free ? ' free' : '') + '">' + fmtPrice(s) + '</span>' + eps + '</div></div></a>';
  }
  function emptyHTML() {
    return '<div class="empty"><svg viewBox="0 0 24 24" width="70" height="70" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 5h6a2 2 0 0 1 2 2v12a1 1 0 0 0-1-1H4z"/><path d="M20 5h-6a2 2 0 0 0-2 2v12a1 1 0 0 1 1-1h7z"/></svg>'
      + '<p>មិនទាន់មានរឿងនៅក្នុងក្រុមនេះទេ។<br>សូមត្រឡប់មើលពេលក្រោយ ឬទាក់ទង Admin។</p></div>';
  }
  function renderHome() {
    const q = state.q.trim().toLowerCase();
    let list = stories.filter(function (s) { return state.cat === 'all' || s.category === state.cat; });
    if (q) list = list.filter(function (s) { return ((s.title || '') + ' ' + (s.description || '')).toLowerCase().indexOf(q) >= 0; });
    const featured = stories.filter(function (s) { return s.featured && (state.cat === 'all' || s.category === state.cat); });
    let html = '<section class="hero"><div class="container">'
      + '<h1>' + esc(settings.shopName || 'រឿងខ្មែរ') + '</h1>'
      + '<p class="tag">' + esc(settings.tagline || '') + '</p>'
      + '<div class="searchbar"><input id="searchInput" type="search" placeholder="ស្វែងរកចំណងជើងរឿង…" value="' + esc(state.q) + '"></div>'
      + '<div class="chips">' + chip('all', 'ទាំងអស់') + chip('ai', 'រឿង AI') + chip('yeay', 'រឿងយាយខ្មែរ') + chip('other', 'ផ្សេងៗ') + '</div>'
      + '</div></section>';
    if (featured.length) html += '<section class="section"><div class="container"><div class="section-head"><h2>ណែនាំ</h2></div><div class="grid">' + featured.map(cardHTML).join('') + '</div></div></section>';
    html += '<section class="section"><div class="container"><div class="section-head"><h2>រឿងថ្មីៗ</h2></div>';
    html += list.length ? '<div class="grid">' + list.map(cardHTML).join('') + '</div>' : emptyHTML();
    html += '</div></section>';
    $('#app').innerHTML = html;
    document.querySelectorAll('[data-cat]').forEach(function (b) {
      b.addEventListener('click', function () { state.cat = b.getAttribute('data-cat'); renderHome(); });
    });
    const si = $('#searchInput');
    if (si) si.addEventListener('input', function () {
      state.q = si.value; const v = si.value; renderHome();
      const ni = $('#searchInput'); if (ni) { ni.value = v; ni.focus(); ni.setSelectionRange(v.length, v.length); }
    });
    markNav(); window.scrollTo(0, 0);
  }
  function markNav() {
    document.querySelectorAll('#navLinks a').forEach(function (a) {
      const key = a.getAttribute('data-nav');
      let on = false;
      if (state.view === 'home') on = (key === 'home' && state.cat === 'all') || key === state.cat;
      a.classList.toggle('active', on);
    });
  }

  /* ---------- auth ---------- */
  function renderAuth(mode) {
    const isLogin = mode === 'login';
    $('#app').innerHTML = '<div class="auth-wrap"><div class="auth-card">'
      + '<h1 style="margin-top:0">' + (isLogin ? 'ចូលគណនី' : 'ចុះឈ្មោះថ្មី') + '</h1>'
      + '<p class="hint-line">រាល់ការទិញរឿងត្រូវមានគណនីផ្ទាល់ខ្លួន ដើម្បីរក្សាសិទ្ធិមើលភាគទាំងអស់។</p>'
      + '<form id="authForm">'
      + (isLogin ? '' : '<div class="field"><label>ឈ្មោះដែលបង្ហាញ</label><input name="name" placeholder="ឧ. សុខា" autocomplete="name"></div>')
      + '<div class="field"><label>លេខទូរសព្ទ</label><input name="phone" inputmode="tel" placeholder="ឧ. 012345678" required autocomplete="tel"></div>'
      + '<div class="field"><label>ពាក្យសម្ងាត់</label><input name="password" type="password" required minlength="6" placeholder="យ៉ាងតិច ៦ តួអក្សរ" autocomplete="' + (isLogin ? 'current-password' : 'new-password') + '"></div>'
      + (isLogin ? '' : '<div class="field"><label>បញ្ជាក់ពាក្យសម្ងាត់</label><input name="confirm" type="password" required minlength="6" autocomplete="new-password"></div>')
      + '<div id="authError" class="form-error"></div>'
      + '<button class="btn" type="submit" style="width:100%">' + (isLogin ? 'ចូលគណនី' : 'បង្កើតគណនី') + '</button>'
      + '</form>'
      + '<div class="auth-alt">' + (isLogin
          ? 'មិនទាន់មានគណនីទេ? <a href="#/register">ចុះឈ្មោះ</a>'
          : 'មានគណនីរួចហើយ? <a href="#/login">ចូល</a>')
        + ' · <a href="#/">ត្រឡប់ទំព័រដើម</a></div>'
      + '</div></div>';

    $('#authForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const f = e.target;
      const body = { phone: f.phone.value.trim(), password: f.password.value };
      if (!isLogin) {
        body.name = f.name.value.trim();
        if (f.password.value !== f.confirm.value) { $('#authError').textContent = 'ពាក្យសម្ងាត់ទាំងពីរមិនត្រូវគ្នា'; return; }
      }
      try {
        const r = isLogin ? await apiUser('/api/auth/login', { method: 'POST', body: body })
                          : await apiUser('/api/auth/register', { method: 'POST', body: body });
        setToken(USER_TOKEN_KEY, r.token); me = r.user;
        toast(isLogin ? 'ស្វាគមន៍វិញ!' : 'បង្កើតគណនីជោគជ័យ!');
        const next = state.next || '';
        state.next = '';
        location.hash = next ? ('#/' + next) : '#/';
      } catch (err) { $('#authError').textContent = err.message; }
    });
    markNav(); window.scrollTo(0, 0);
  }

  /* ---------- my orders ---------- */
  const STATUS = {
    pending: { label: 'រង់ចាំ Admin បញ្ជាក់', cls: 'pending' },
    paid: { label: 'បានបង់ប្រាក់ — មើលបាន', cls: 'paid' },
    cancelled: { label: 'បានបោះបង់', cls: 'cancelled' }
  };
  async function renderOrders() {
    if (!me) { state.next = 'orders'; location.hash = '#/login'; return; }
    let list = [];
    try { list = await apiUser('/api/orders/mine'); } catch (e) {}
    let html = '<div class="detail-wrap"><h1 style="margin:14px 0">លំដាប់ទិញរបស់ខ្ញុំ</h1>';
    if (!list.length) html += '<div class="empty"><p>អ្នកមិនទាន់មានលំដាប់ទិញទេ។<br>ទៅ <a href="#/">ទំព័រដើម</a> រើសរឿងដែលចូលចិត្តបាន។</p></div>';
    else html += '<div class="order-list">' + list.map(function (o) {
      const st = STATUS[o.status] || STATUS.pending;
      const price = o.currency === 'KHR' ? o.amount.toLocaleString('en-US') + ' ៛' : '$' + o.amount;
      let action = '';
      if (o.status === 'paid') action = '<a class="btn sm" href="#/story/' + encodeURIComponent(o.storyId) + '">មើលរឿងនេះ</a>';
      else if (o.status === 'pending') {
        const tg = tgDeepLink((settings.contacts || {}).telegram, 'លំដាប់ទិញ #' + o.code + '\nរឿង: ' + o.storyTitle + '\nតម្លៃ: ' + price + '\nសូមផ្ញើភស្តុតាងផ្ទេរមកទីនេះ។');
        action = (tg ? '<a class="btn sm gold" href="' + esc(tg) + '" target="_blank" rel="noopener">ផ្ញើភស្តុតាងតាម Telegram</a>' : '')
          + '<span class="hint-line">បន្ទាប់ពីផ្ទេររួច Admin នឹងបញ្ជាក់ ហើយរឿងនឹងបើកឱ្យមើលភ្លាម។</span>';
      }
      return '<div class="order-card"><div class="order-head"><strong>' + esc(o.storyTitle) + '</strong>'
        + '<span class="order-status ' + st.cls + '">' + st.label + '</span></div>'
        + '<div class="order-meta">កូដ <b>' + esc(o.code) + '</b> · តម្លៃ <b>' + price + '</b> · ' + fmtTime(o.createdAt) + '</div>'
        + '<div class="row-actions" style="margin-top:10px">' + action + '</div></div>';
    }).join('') + '</div>';
    html += '</div>';
    $('#app').innerHTML = html;
    markNav(); window.scrollTo(0, 0);
  }

  /* ---------- story detail with episodes ---------- */
  async function renderDetail() {
    let s = null;
    try { s = await apiUser('/api/stories/' + encodeURIComponent(state.id)); } catch (e) { s = null; }
    const app = $('#app');
    if (!s) {
      app.innerHTML = '<div class="container" style="padding:30px 16px"><a class="backlink" href="#/">← ត្រឡប់បញ្ជីរឿង</a><div class="empty"><p>រកមិនឃើញរឿងនេះទេ ឬនៅមិនទាន់បោះពុម្ព។</p></div></div>';
      return;
    }
    const unlocked = s.unlocked || s.free;
    const eps = s.episodes || [];
    const playable = eps.filter(function (ep) { return ep.free || unlocked; });
    let playingId = playable.length ? playable[0].id : null;

    function epUrl(ep) {
      if (!ep.video) return '';
      const tok = getToken(USER_TOKEN_KEY);
      return ep.video + (tok ? '?token=' + encodeURIComponent(tok) : '');
    }
    function currentPlayableIndex() {
      return playable.findIndex(function (e) { return String(e.id) === String(playingId); });
    }

    let buyPanel = '';
    if (!unlocked) {
      buyPanel = '<div class="buy-panel"><div class="price" style="font-size:22px">' + fmtPrice(s) + '</div>'
        + '<p class="hint-line">ទិញម្តង — មើលបានគ្រប់ភាគ (' + eps.length + ' ភាគ) ចាក់ផ្ទាល់ក្នុងកម្មវិធីនេះ។ ភាគដំបូងអាចមើលសាកល្បងបានឥតគិតថ្លៃ។</p>'
        + (me ? '<button class="btn" id="buyBtn">ទិញរឿងនេះឥឡូវនេះ</button>'
              : '<a class="btn" href="#/login">ចូលគណនីដើម្បីទិញ</a>')
        + '</div>';
    } else {
      buyPanel = '<div class="buy-panel ok"><span class="badge-status on">សិទ្ធិបានដោះសោ — ចាក់វីដេអូគ្រប់ភាគបានផ្ទាល់ក្នុង App នេះ</span></div>';
    }

    function playerHTML() {
      const cur = eps.find(function (e) { return String(e.id) === String(playingId); });
      let frame;
      if (cur && (cur.free || unlocked)) {
        frame = '<video id="mainVideo" controls playsinline preload="metadata" src="' + esc(epUrl(cur)) + '"></video>';
      } else {
        frame = '<div class="player-lock">' + lockSvg(42)
          + '<div><b>ភាគវីដេអូបង់ប្រាក់</b></div>'
          + '<div class="hint-line" style="color:#f3e2bd;margin:2px 0 0;max-width:360px">ទិញរឿងនេះរួច សូមចាក់មើលគ្រប់ភាគបានផ្ទាល់ក្នុងវេបសាយ / App នេះ — មិនត្រូវបើកកម្មវិធីផ្សេងទេ។</div>'
          + (me ? '<button class="btn gold" id="lockBuyBtn">ទិញដើម្បីដោះសោភ្លាម</button>'
                : '<a class="btn gold" href="#/login">ចូលគណនីដើម្បីទិញ</a>')
          + '</div>';
      }
      const meta = cur ? ('ភាគ ' + cur.no + ' · ' + esc(cur.title || ('ភាគ ' + cur.no))) : 'ជ្រើសរើសភាគខាងក្រោមដើម្បីចាក់មើល';
      const idx = currentPlayableIndex();
      return '<div class="player-wrap"><div class="player-frame">' + frame + '</div>'
        + '<div class="player-bar">'
        + '<button class="btn sm ghost" id="prevEp"' + (idx > 0 ? '' : ' disabled') + '>← ភាគមុន</button>'
        + '<div class="player-meta" id="playerMeta">' + meta + '</div>'
        + '<button class="btn sm ghost" id="nextEp"' + (idx >= 0 && idx < playable.length - 1 ? '' : ' disabled') + '>ភាគបន្ទាប់ →</button>'
        + '</div></div>';
    }

    let epHtml;
    if (!eps.length) {
      epHtml = '<div class="empty"><p>Admin មិនទាន់បានដាក់ភាគវីដេអូសម្រាប់រឿងនេះទេ។</p></div>';
    } else {
      epHtml = '<div class="ep-list">' + eps.map(function (ep) {
        const canPlay = ep.free || unlocked;
        const active = String(ep.id) === String(playingId);
        const badge = ep.free ? '<span class="badge-status free">ឥតគិតថ្លៃ</span>'
          : (unlocked ? '<span class="badge-status on">បានដោះសោ</span>' : '<span class="badge-status off">បង់ប្រាក់</span>');
        const lock = canPlay ? '' : '<span class="lock-mini">' + lockSvg(18) + '</span>';
        const buyBtnRow = (!canPlay && !unlocked) ? '<div class="ep-buy-row"><button class="btn sm gold" data-buy="1">ទិញដើម្បីមើលភាគនេះ</button></div>' : '';
        return '<div class="ep-row' + (active ? ' playing' : '') + '">'
          + '<button class="ep-head" data-ep="' + ep.id + '"' + (canPlay ? '' : ' disabled') + '>'
          + '<span class="ep-no">ភាគ ' + ep.no + '</span>'
          + '<span class="ep-title">' + esc(ep.title || ('ភាគ ' + ep.no)) + '</span>'
          + badge + lock
          + '</button>' + buyBtnRow + '</div>';
      }).join('') + '</div>';
    }

    app.innerHTML = '<div class="detail-wrap"><a class="backlink" href="#/">← ត្រឡប់បញ្ជីរឿង</a>'
      + (s.cover ? '<img class="detail-cover" src="' + esc(s.cover) + '" alt="">' : '')
      + '<div class="detail-info">'
      + '<div style="margin-bottom:8px"><span class="badge-status on">' + esc(catLabel(s.category)) + '</span></div>'
      + '<h1>' + esc(s.title) + '</h1>'
      + '<div class="meta">សរុប ' + eps.length + ' ភាគ' + (s.createdAt ? ' · បង្ហោះ ' + fmtTime(s.createdAt) : '') + '</div>'
      + (s.description ? '<div class="desc-block" style="margin-top:12px">' + esc(s.description) + '</div>' : '')
      + buyPanel
      + '</div>'
      + '<div class="section-head" style="margin-top:22px"><h2>កម្មវិធីចាក់វីដេអូ</h2><span class="meta">មើលផ្ទាល់ក្នុង App នេះ</span></div>'
      + playerHTML()
      + '<div class="section-head" style="margin-top:22px"><h2>បញ្ជីភាគ</h2><span class="meta">' + eps.length + ' ភាគ</span></div>'
      + epHtml
      + '</div>';

    function bindBuy(btn) { if (btn) btn.addEventListener('click', function () { openBuy(s); }); }
    bindBuy($('#buyBtn')); bindBuy($('#lockBuyBtn'));
    document.querySelectorAll('[data-buy]').forEach(function (b) { b.addEventListener('click', function () { openBuy(s); }); });

    function playEp(epId) {
      const ep = eps.find(function (x) { return String(x.id) === String(epId); });
      if (!ep) return;
      if (!(ep.free || unlocked)) { toast('ភាគនេះត្រូវទិញរឿងជាមុន', true); return; }
      playingId = epId;
      const v = $('#mainVideo');
      if (v) { v.src = epUrl(ep); v.play().catch(function () {}); }
      const meta = $('#playerMeta');
      if (meta) meta.textContent = 'ភាគ ' + ep.no + ' · ' + (ep.title || ('ភាគ ' + ep.no));
      document.querySelectorAll('.ep-row').forEach(function (r) { r.classList.remove('playing'); });
      const head = document.querySelector('[data-ep="' + CSS.escape(epId) + '"]');
      if (head) head.closest('.ep-row').classList.add('playing');
      const idx = currentPlayableIndex();
      const p = $('#prevEp'), n = $('#nextEp');
      if (p) p.disabled = !(idx > 0);
      if (n) n.disabled = !(idx >= 0 && idx < playable.length - 1);
    }
    document.querySelectorAll('[data-ep]').forEach(function (b) {
      b.addEventListener('click', function () { playEp(b.getAttribute('data-ep')); });
    });
    $('#prevEp') && $('#prevEp').addEventListener('click', function () {
      const idx = currentPlayableIndex(); if (idx > 0) playEp(playable[idx - 1].id);
    });
    $('#nextEp') && $('#nextEp').addEventListener('click', function () {
      const idx = currentPlayableIndex(); if (idx >= 0 && idx < playable.length - 1) playEp(playable[idx + 1].id);
    });
    markNav(); window.scrollTo(0, 0);
  }

  /* ---------- buy modal with order code + Telegram ---------- */
  async function openBuy(s) {
    if (!me) { state.next = 'story/' + s.id; location.hash = '#/login'; return; }
    let order;
    try { order = await apiUser('/api/orders', { method: 'POST', body: { storyId: s.id } }); }
    catch (e) { toast(e.message, true); return; }

    const price = order.currency === 'KHR' ? order.amount.toLocaleString('en-US') + ' ៛' : '$' + order.amount;
    const qrs = [['aba', 'ABA Pay'], ['wing', 'Wing Money'], ['khqr', 'KHQR (ធនាគារផ្សេងៗ)']];
    const avail = qrs.filter(function (q) { return settings.qr && settings.qr[q[0]]; });
    let qrHtml = avail.length ? '<div class="qr-grid">' + avail.map(function (q) {
      return '<div class="qr-card"><img src="' + esc(settings.qr[q[0]]) + '" alt="QR"><div class="qr-label">' + q[1] + '</div></div>';
    }).join('') + '</div>'
      : '<p class="hint-line">Admin មិនទាន់បង្ហោះ QR នៅឡើយ — សូមទាក់ទងតាម Telegram ខាងក្រោមដើម្បីទទួលលេខគណនីផ្ទេរ។</p>';

    const message = 'លំដាប់ទិញ #' + order.code + '\nរឿង: ' + s.title + '\nតម្លៃ: ' + price + '\nសូមផ្ញើភស្តុតាងផ្ទេរមកទីនេះ។';
    const tg = tgDeepLink((settings.contacts || {}).telegram, message);

    $('#buyModalBody').innerHTML = '<h3>បង្កើតលំដាប់ទិញ</h3>'
      + '<div class="order-code">កូដបញ្ជាទិញ <b>' + esc(order.code) + '</b> <button class="btn sm ghost" id="copyCode">ចម្លងកូដ</button></div>'
      + '<div class="price" style="font-size:22px;margin:8px 0">' + price + '</div>'
      + qrHtml
      + '<ol class="steps">'
      + '<li>ស្កែន QR ផ្ទេរតម្លៃខាងលើតាម ABA / Wing / KHQR</li>'
      + '<li>ថតអេក្រង់បង្ហាញផ្ទេរជោគជ័យ</li>'
      + '<li>ចុះប៊ូតុង Telegram ខាងក្រោម — កូដលំដាប់នឹងបញ្ជូនជូន Admin ដោយស្វ័យប្រវត្តិ រួចភ្ជាប់អេក្រង់ផ្ទេរ</li>'
      + '<li>Admin បញ្ជាក់ប្រាក់ ភ្លាមនោះរឿងនឹងដោះសោឱ្យមើលគ្រប់ភាគ</li>'
      + '</ol>'
      + '<div class="contact-row">'
      + (tg ? '<a class="btn gold" href="' + esc(tg) + '" target="_blank" rel="noopener">បើក Telegram ផ្ញើកូដ #' + esc(order.code) + '</a>' : '')
      + ((settings.contacts || {}).phone ? '<a class="btn ghost" href="tel:' + esc((settings.contacts).phone) + '">ទូរសព្ទ</a>' : '')
      + '</div>'
      + '<div class="contact-row" style="justify-content:flex-end;margin-top:14px">'
      + '<a class="btn ghost" href="#/orders">មើលលំដាប់របស់ខ្ញុំ</a>'
      + '<button class="btn ghost" data-close="1">បិទ</button></div>';

    const mask = $('#buyModal'); mask.classList.add('open');
    mask.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { mask.classList.remove('open'); }); });
    $('#copyCode').addEventListener('click', function () {
      navigator.clipboard && navigator.clipboard.writeText(order.code).then(function () { toast('ចម្លងកូដរួចហើយ'); });
    });
  }
  $('#buyModal').addEventListener('click', function (e) { if (e.target === this) this.classList.remove('open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('#buyModal').classList.remove('open'); });

  boot();
})();
