/* ================= រឿងខ្មែរ — Admin Panel v2 ================= */
(function () {
  let settings = { contacts: {}, qr: {}, bot: {} };
  let stories = [], orders = [], users = [];
  let editStoryId = null, epStoryId = null;

  const $ = function (sel, root) { return (root || document).querySelector(sel); };

  async function boot() {
    if (getToken(ADMIN_TOKEN_KEY)) {
      try {
        await apiAdmin('/api/admin/me');
        await Promise.all([loadSettings(), loadStories(), loadOrders(), loadUsers()]);
        showApp(); route();
        window.addEventListener('hashchange', route);
        return;
      } catch (e) { setToken(ADMIN_TOKEN_KEY, null); }
    }
    showLogin();
  }
  function showLogin() { $('#loginView').style.display = 'flex'; $('#appView').style.display = 'none'; }
  function showApp() { $('#loginView').style.display = 'none'; $('#appView').style.display = 'grid'; }

  $('#loginForm').addEventListener('submit', async function (e) {
    e.preventDefault(); $('#loginError').textContent = '';
    try {
      const r = await apiAdmin('/api/admin/login', { method: 'POST', body: { username: $('#loginUser').value.trim(), password: $('#loginPass').value } });
      setToken(ADMIN_TOKEN_KEY, r.token);
      await Promise.all([loadSettings(), loadStories(), loadOrders(), loadUsers()]);
      showApp(); location.hash = '#/dash'; route();
      window.addEventListener('hashchange', route);
      toast('ស្វាគមន៍, ' + r.username);
    } catch (err) { $('#loginError').textContent = err.message; }
  });

  $('#logoutLink').addEventListener('click', async function (e) {
    e.preventDefault();
    try { await apiAdmin('/api/admin/logout', { method: 'POST' }); } catch (err) {}
    setToken(ADMIN_TOKEN_KEY, null); showLogin(); location.hash = '';
  });

  async function loadSettings() { try { settings = await apiAdmin('/api/settings'); } catch (e) {} }
  async function loadStories() { try { stories = await apiAdmin('/api/admin/stories'); } catch (e) { stories = []; } }
  async function loadOrders() { try { orders = await apiAdmin('/api/admin/orders'); } catch (e) { orders = []; } }
  async function loadUsers() { try { users = await apiAdmin('/api/admin/users'); } catch (e) { users = []; } }

  function route() {
    const v = (location.hash.replace(/^#\//, '') || 'dash').split('?')[0];
    document.querySelectorAll('.side-link[data-view]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-view') === v);
    });
    ({ dash: renderDash, stories: renderStories, orders: renderOrders, users: renderUsers, settings: renderSettings, password: renderPassword }[v] || renderDash)();
  }

  function priceText(s) {
    if (s.free) return 'ឥតគិតថ្លៃ';
    return s.currency === 'KHR' ? (Number(s.price) || 0).toLocaleString('en-US') + ' ៛' : '$' + (Number(s.price) || 0);
  }

  /* ---------- dashboard ---------- */
  function renderDash() {
    const totalEps = stories.reduce(function (a, s) { return a + (s.episodes || []).length; }, 0);
    const pending = orders.filter(function (o) { return o.status === 'pending'; }).length;
    const paid = orders.filter(function (o) { return o.status === 'paid'; }).length;
    $('#adminMain').innerHTML = '<h1>ផ្ទាំងគ្រប់គ្រង</h1>'
      + '<div class="stat-grid">'
      + stat(stories.length, 'សរុបរឿង') + stat(stories.filter(function (s) { return s.published; }).length, 'បានបោះពុម្ព')
      + stat(totalEps, 'សរុបភាគវីដេអូ') + stat(pending, 'លំដាប់រង់ចាំ') + stat(paid, 'លំដាប់បានបង់ប្រាក់') + stat(users.length, 'អតិថិជនចុះឈ្មោះ')
      + '</div>'
      + '<div class="panel"><h2>របៀបប្រើប្រាស់រហ័ស</h2><ol style="margin:0;padding-left:20px;line-height:2">'
      + '<li>ម៉ឺនុយ <b>រឿង + ភាគ</b> → <b>បន្ថែមរឿងថ្មី</b> ដាក់ចំណងជើង ក្រុម និងតម្លៃ</li>'
      + '<li>ចុះ <b>គ្រប់គ្រងភាគ</b> លើរឿងនោះ → ជ្រើសវីដេអូច្រើនឯកសារតែម្ដង <b>ផ្ទុកជាដុំ</b> ប្រព័ន្ធដាក់លេខភាគ (១, ២, ៣…) ឲ្យដោយស្វ័យប្រវត្តិ</li>'
      + '<li>ធីកភាគណាឱ្យ <b>ឥតគិតថ្លៃ</b> (មើលសាកល្បង) បានតាមភាគ</li>'
      + '<li>ធីក <b>បោះពុម្ពបង្ហាញហាង</b> រួចរក្សាទុក</li>'
      + '<li>ក្រុង <b>លំដាប់ទិញ</b>៖ ពេលអតិថិជនផ្ទេរ QR រួច ចុះ <b>បញ្ជាក់ប្រាក់</b> — គណនីអតិថិជនដោះសោមើលភាគទាំងអស់ភ្លាម</li>'
      + '<li>ម៉ឺនុយ <b>ការកំណត់ហាង</b>៖ បង្ហោះ QR ABA/Wing/KHQR, តំណ Telegram/Facebook និង (ជាជម្រើស) Telegram Bot Token សម្រាប់ផ្ញើដំណឹងលំដាប់ថ្មី</li>'
      + '</ol></div>'
      + '<div class="panel" style="border-left:4px solid var(--gold)"><h2>សុវត្ថិភាព</h2>'
      + '<p style="margin:0;color:var(--muted);font-size:14px">ផ្លាស់ប្តូរពាក្យ Admin ដើម (<b>admin123</b>) ភ្លាម។ មុនបង្ហោះអ៊ីនធឺណិត ត្រូវមាន HTTPS និងបម្រុងទុក <b>data/db.json</b> + <b>uploads/</b> ជាប្រចាំ។</p></div>';
  }
  function stat(n, lbl) { return '<div class="stat"><div class="num">' + n + '</div><div class="lbl">' + lbl + '</div></div>'; }

  /* ---------- stories + episodes ---------- */
  function guideHTML() {
    return '<div class="guide-card"><h2 style="margin-top:0">របៀបដាក់រឿង និងវីដេអូ (៣ ជំហាន)</h2><ol>'
      + '<li>ចុះ <b>+ បន្ថែមរឿងថ្មី</b> → ដាក់ចំណងជើង ប្រភេទ (រឿង AI / រឿងយាយខ្មែរ) តម្លៃ និងរូបគម្រប → <b>រក្សាទុករឿង</b>។</li>'
      + '<li>ប្រព័ន្ធនឹងបើក <b>គ្រប់គ្រងភាគ</b> ភ្លាមៗ — ក្នុងប្រអប់ <b>ផ្ទុកវីដេអូជាដុំ</b> ជ្រើសឯកសារ MP4 ច្រើនឯកសារ (១០០+ ឯកសារក៏បាន) → <b>ផ្ទុកជាដុំ</b>។ ប្រព័ន្ធរាប់លេខភាគ ១, ២, ៣… ស្វ័យប្រវត្តិ (ភាគនីមួយៗណែនាំ ១–៤ នាទី)។</li>'
      + '<li>ធីកភាគដំបូង <b>ឥតគិតថ្លៃ (សាកល្បង)</b> តាមការចង់បាន → ក្នុងរឿង ធីក <b>បោះពុម្ពបង្ហាញហាង</b> រួចរក្សាទុក។</li>'
      + '</ol><p class="hint-line" style="margin-bottom:0">កន្លែងផ្ទុកវីដេអូស្ថិតក្នុងផ្ទាំង <b>គ្រប់គ្រងភាគ</b> របស់រឿងនីមួយៗ (ប៊ូតុង <b>ភាគ (N)</b>) — ក្រោយបង្កើតរឿងរួច បើកផ្ទាំងនោះបានភ្លាម។</p></div>';
  }
  function renderStories() {
    let rows = stories.map(function (s) {
      const eps = s.episodes || [];
      const thumb = s.cover ? '<img class="thumb" src="' + esc(s.cover) + '" alt="">' : '<div class="thumb ph">គ្មានរូប</div>';
      const badges = '<span class="badge-status ' + (s.published ? 'on' : 'off') + '">' + (s.published ? 'បានបោះពុម្ព' : 'ព្រាង (លាក់)') + '</span>'
        + (s.free ? '<span class="badge-status free">រឿងឥតគិតថ្លៃ</span>' : '');
      const zeroNote = eps.length === 0 ? '<div class="zero-ep-note">នៅទទេ — ចុះ «ភាគ (០)» ខាងលើ ដើម្បីផ្ទុកវីដេអូជាដុំជាមុន</div>' : '';
      return '<div class="story-row">' + thumb
        + '<div><h3>' + esc(s.title || '(គ្មានចំណងជើង)') + '</h3><div>' + badges + '</div>'
        + '<div class="tagline">' + esc(catLabel(s.category)) + ' · ' + priceText(s) + ' · ' + eps.length + ' ភាគ</div>' + zeroNote + '</div>'
        + '<div class="row-actions">'
        + '<button class="btn sm ghost" data-edit="' + s.id + '">កែ</button>'
        + '<button class="btn sm gold" data-eps="' + s.id + '">ភាគ (' + eps.length + ')</button>'
        + '<button class="btn sm" data-toggle="' + s.id + '">' + (s.published ? 'លាក់' : 'បង្ហោះ') + '</button>'
        + '<button class="btn sm danger" data-del="' + s.id + '">លុប</button>'
        + '</div></div>';
    }).join('');

    $('#adminMain').innerHTML = '<h1>រឿង និងភាគ</h1>'
      + '<div class="panel" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">'
      + '<div style="color:var(--muted)">ចំនួន ' + stories.length + ' រឿង</div>'
      + '<button class="btn" id="addBtn">+ បន្ថែមរឿងថ្មី</button></div>'
      + '<div class="panel" id="formPanel" style="display:none"></div>'
      + '<div class="panel" id="epPanel" style="display:none"></div>'
      + '<div class="panel">' + (rows || guideHTML()) + '</div>';

    $('#addBtn').addEventListener('click', function () { openForm(null); });
    document.querySelectorAll('[data-edit]').forEach(function (b) { b.addEventListener('click', function () { openForm(b.getAttribute('data-edit')); }); });
    document.querySelectorAll('[data-eps]').forEach(function (b) { b.addEventListener('click', function () { openEpManager(b.getAttribute('data-eps')); }); });
    document.querySelectorAll('[data-toggle]').forEach(function (b) {
      b.addEventListener('click', async function () {
        const s = stories.find(function (x) { return String(x.id) === b.getAttribute('data-toggle'); });
        try { await apiAdmin('/api/admin/stories/' + s.id, { method: 'PUT', body: { published: !s.published } }); await loadStories(); renderStories(); toast(s.published ? 'បានលាក់រឿង' : 'បានបោះពុម្ពរឿង'); }
        catch (e) { toast(e.message, true); }
      });
    });
    document.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', async function () {
        const s = stories.find(function (x) { return String(x.id) === b.getAttribute('data-del'); });
        if (!confirm('លុបរឿង «' + (s.title || '') + '» និងភាគទាំងអស់ជាអចិន្ត្រៃយ៍?')) return;
        try { await apiAdmin('/api/admin/stories/' + s.id, { method: 'DELETE' }); await loadStories(); renderStories(); toast('បានលុបរឿង'); }
        catch (e) { toast(e.message, true); }
      });
    });
  }

  function storyFormHTML(s) {
    s = s || { title: '', category: 'ai', price: '', currency: settings.currency || 'USD', description: '', free: false, featured: false, published: false, cover: '' };
    const cur = s.currency || settings.currency || 'USD';
    return '<h2>' + (s.id ? 'កែសម្រួលរឿង' : 'បន្ថែមរឿងថ្មី') + '</h2>'
      + '<p class="hint-line">បន្ទាប់ពី <b>រក្សាទុករឿង</b> ប្រព័ន្ធនឹងបើកផ្ទាំង <b>ផ្ទុកវីដេអូជាដុំភាគ</b> ភ្លាមៗ។</p>'
      + '<form id="storyForm">'
      + '<div class="field"><label>ចំណងជើងរឿង *</label><input name="title" required value="' + esc(s.title) + '" placeholder="ឧ. ព្រះអង្គចង្កូមកន្ទេញ — រឿងភាគ"></div>'
      + '<div class="field-row">'
      + '<div class="field"><label>ប្រភេទ</label><select name="category">'
      + '<option value="ai"' + (s.category === 'ai' ? ' selected' : '') + '>រឿង AI</option>'
      + '<option value="yeay"' + (s.category === 'yeay' ? ' selected' : '') + '>រឿងយាយខ្មែរ</option>'
      + '<option value="other"' + (s.category === 'other' ? ' selected' : '') + '>ផ្សេងៗ</option></select></div>'
      + '<div class="field"><label>តម្លៃរឿងទាំងមូល (លេខ) *</label><input name="price" type="number" min="0" step="0.01" required value="' + (s.price || '') + '" placeholder="ឧ. 2.50"></div>'
      + '</div>'
      + '<div class="field-row">'
      + '<div class="field"><label>រូបិយប័ណ្ណ</label><select name="currency">'
      + '<option value="USD"' + (cur === 'USD' ? ' selected' : '') + '>USD ($)</option>'
      + '<option value="KHR"' + (cur === 'KHR' ? ' selected' : '') + '>KHR (រៀល ៛)</option></select></div>'
      + '<div class="field"><label>រូបគម្របរឿង (JPG/PNG)</label><input type="file" name="cover" accept="image/*">'
      + (s.cover ? '<div class="hint">រូបបច្ចុប្បន្ន៖ <img class="qr-thumb" src="' + esc(s.cover) + '"> — ទុកទំនេរដើម្បីរក្សាដើម</div>' : '') + '</div>'
      + '</div>'
      + '<div class="field"><label>ការពិពណ៌នារឿង</label><textarea name="description" rows="3" placeholder="និយាយពីខ្លឹមសាររឿង និងចំនួនភាគ...">' + esc(s.description) + '</textarea></div>'
      + '<div class="check-row"><input type="checkbox" name="free" id="sfFree"' + (s.free ? ' checked' : '') + '><label for="sfFree">រឿងទាំងមូលឥតគិតថ្លៃ (មិនគិតលុយ)</label></div>'
      + '<div class="check-row"><input type="checkbox" name="featured" id="sfFeat"' + (s.featured ? ' checked' : '') + '><label for="sfFeat">ដាក់ផ្ទាំង «ណែនាំ»</label></div>'
      + '<div class="check-row"><input type="checkbox" name="published" id="sfPub"' + (s.published ? ' checked' : '') + '><label for="sfPub">បោះពុម្ពបង្ហាញនៅហាង</label></div>'
      + '<div style="display:flex;gap:10px;margin-top:12px"><button class="btn" type="submit">រក្សាទុករឿង</button><button class="btn ghost" type="button" id="cancelForm">បោះបង់</button></div>'
      + '</form>';
  }
  function openForm(id) {
    editStoryId = id;
    const s = id ? stories.find(function (x) { return String(x.id) === id; }) : null;
    const panel = $('#formPanel'); panel.style.display = 'block'; panel.innerHTML = storyFormHTML(s);
    $('#cancelForm').addEventListener('click', function () { panel.style.display = 'none'; panel.innerHTML = ''; editStoryId = null; });
    $('#storyForm').addEventListener('submit', submitStory);
    panel.scrollIntoView({ behavior: 'smooth' });
  }
  async function submitStory(e) {
    e.preventDefault();
    const f = e.target;
    const fd = new FormData();
    ['title', 'category', 'price', 'currency', 'description'].forEach(function (k) { fd.append(k, f[k].value); });
    ['free', 'featured', 'published'].forEach(function (k) { fd.append(k, f[k].checked ? '1' : '0'); });
    if (f.cover.files[0]) fd.append('cover', f.cover.files[0]);
    try {
      let created = null;
      if (editStoryId) await apiAdmin('/api/admin/stories/' + editStoryId, { method: 'PUT', body: fd });
      else created = await apiAdmin('/api/admin/stories', { method: 'POST', body: fd });
      await loadStories(); renderStories();
      if (created) { openEpManager(created.id); toast('រក្សាទុករឿងរួច — ផ្ទុកវីដេអូជាដុំបានឥឡូវនេះ'); }
      else toast('រក្សាទុករឿងរួចរាល់');
    } catch (err) { toast(err.message, true); }
  }

  /* ----- episode manager ----- */
  function openEpManager(id) {
    epStoryId = id;
    const s = stories.find(function (x) { return String(x.id) === id; });
    const panel = $('#epPanel'); panel.style.display = 'block';
    const eps = (s.episodes || []).slice().sort(function (a, b) { return a.no - b.no; });
    const rows = eps.map(function (ep, idx) {
      return '<div class="epm-row" data-ep="' + ep.id + '">'
        + '<div class="ep-no"><b>ភាគ ' + ep.no + '</b></div>'
        + '<div><input type="text" data-field="title" value="' + esc(ep.title || '') + '">'
        + '<div class="check-row" style="margin-top:6px"><input type="checkbox" data-field="free" id="free-' + ep.id + '"' + (ep.free ? ' checked' : '') + '><label for="free-' + ep.id + '">ឥតគិតថ្លៃ (មើលសាកល្បងបាន)</label>'
        + ' <input type="file" data-field="video" accept="video/*" style="font-size:12px"></div></div>'
        + '<div class="row-actions">'
        + '<button class="btn sm ghost" data-up="' + ep.id + '"' + (idx === 0 ? ' disabled' : '') + '>↑</button>'
        + '<button class="btn sm ghost" data-down="' + ep.id + '"' + (idx === eps.length - 1 ? ' disabled' : '') + '>↓</button>'
        + '</div>'
        + '<div class="row-actions"><button class="btn sm danger" data-del-ep="' + ep.id + '">លុប</button></div>'
        + '</div>';
    }).join('');

    panel.innerHTML = '<h2>គ្រប់គ្រងភាគ — «' + esc(s.title) + '»</h2>'
      + '<div class="bulk-drop"><b>ផ្ទុកវីដេអូជាដុំ (ច្រើនភាគក្នុងពេលតែមួយ)</b>'
      + '<div class="hint-line">ជ្រើសឯកសារ MP4 ច្រើនឯកសារបានតែម្តង (១០០+ ភាគក៏បាន) — ប្រព័ន្ធនឹងរាប់លេខភាគ (បន្តពីភាគចុងក្រោយ) ដោយស្វ័យប្រវត្តិ។ រៀបលំដាប់ឯកសារតាមឈ្មោះ (ឧ. 01.mp4, 02.mp4…)។ ភាគនីមួយៗណែនាំប្រហែល ១–៤ នាទី។</div>'
      + '<input type="file" id="bulkVideos" accept="video/*" multiple style="margin:8px 0"><br>'
      + '<button class="btn gold" id="bulkBtn">ផ្ទុកជាដុំចាប់ពីភាគបន្ទាប់</button></div>'
      + '<div>' + (rows || '<p class="hint-line">មិនទាន់មានភាគទេ — ផ្ទុកវីដេអូជាដុំខាងលើ។</p>') + '</div>';

    $('#bulkBtn').addEventListener('click', async function () {
      const files = $('#bulkVideos').files;
      if (!files.length) return toast('សូមជ្រើសឯកសារវីដេអូជាមុន', true);
      const fd = new FormData();
      Array.from(files).forEach(function (f) { fd.append('videos', f); });
      try {
        const r = await apiAdmin('/api/admin/stories/' + s.id + '/episodes/bulk', { method: 'POST', body: fd });
        toast('ផ្ទុករួច ' + r.added + ' ភាគ' + (r.converted ? ' · បម្លែង ' + r.converted + ' ឯកសារទៅ H.264' : ''));
        await loadStories(); openEpManager(s.id);
      } catch (e) { toast(e.message, true); }
    });

    panel.querySelectorAll('[data-field="title"]').forEach(function (input) {
      input.addEventListener('change', async function () {
        const epId = input.closest('.epm-row').getAttribute('data-ep');
        try { await apiAdmin('/api/admin/episodes/' + epId, { method: 'PUT', body: { title: input.value } }); toast('រក្សាទុកចំណងជើងភាគ'); } catch (e) { toast(e.message, true); }
      });
    });
    panel.querySelectorAll('[data-field="free"]').forEach(function (cb) {
      cb.addEventListener('change', async function () {
        const epId = cb.closest('.epm-row').getAttribute('data-ep');
        try { await apiAdmin('/api/admin/episodes/' + epId, { method: 'PUT', body: { free: cb.checked ? '1' : '0' } }); toast('បានកំណត់ឥតគិតថ្លៃ'); } catch (e) { toast(e.message, true); }
      });
    });
    panel.querySelectorAll('[data-field="video"]').forEach(function (inp) {
      inp.addEventListener('change', async function () {
        if (!inp.files[0]) return;
        const epId = inp.closest('.epm-row').getAttribute('data-ep');
        const fd = new FormData(); fd.append('video', inp.files[0]);
        try { await apiAdmin('/api/admin/episodes/' + epId, { method: 'PUT', body: fd }); toast('ជំនួសវីដេអូភាគរួច'); await loadStories(); openEpManager(s.id); }
        catch (e) { toast(e.message, true); }
      });
    });
    panel.querySelectorAll('[data-up]').forEach(function (b) {
      b.addEventListener('click', function () { moveEp(b.getAttribute('data-up'), -1); });
    });
    panel.querySelectorAll('[data-down]').forEach(function (b) {
      b.addEventListener('click', function () { moveEp(b.getAttribute('data-down'), 1); });
    });
    panel.querySelectorAll('[data-del-ep]').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (!confirm('លុបភាគនេះ?')) return;
        try { await apiAdmin('/api/admin/episodes/' + b.getAttribute('data-del-ep'), { method: 'DELETE' }); await loadStories(); openEpManager(s.id); toast('លុបភាគរួច'); }
        catch (e) { toast(e.message, true); }
      });
    });
    panel.scrollIntoView({ behavior: 'smooth' });
  }
  async function moveEp(epId, delta) {
    const s = stories.find(function (x) { return String(x.id) === epStoryId; });
    const eps = (s.episodes || []).slice().sort(function (a, b) { return a.no - b.no; });
    const i = eps.findIndex(function (e) { return String(e.id) === epId; });
    const j = i + delta;
    if (j < 0 || j >= eps.length) return;
    [eps[i], eps[j]] = [eps[j], eps[i]];
    try {
      await apiAdmin('/api/admin/episodes/reorder', { method: 'POST', body: { ids: eps.map(function (e) { return e.id; }) } });
      await loadStories(); openEpManager(s.id);
    } catch (e) { toast(e.message, true); }
  }

  /* ---------- orders ---------- */
  const OST = { pending: ['រង់ចាំបញ្ជាក់', 'off'], paid: ['បានបង់ប្រាក់', 'on'], cancelled: ['បានបោះបង់', 'off'] };
  function renderOrders() {
    const pending = orders.filter(function (o) { return o.status === 'pending'; });
    const rest = orders.filter(function (o) { return o.status !== 'pending'; });
    const rows = pending.concat(rest).map(function (o) {
      const st = OST[o.status] || OST.pending;
      const price = o.currency === 'KHR' ? o.amount.toLocaleString('en-US') + ' ៛' : '$' + o.amount;
      const acts = o.status === 'pending'
        ? '<button class="btn sm" data-paid="' + o.id + '">បញ្ជាក់ទទួលប្រាក់</button> <button class="btn sm ghost" data-cancel="' + o.id + '">បោះបង់</button>'
        : (o.status === 'paid' ? '<span class="badge-status on">ដោះសោរួច</span>' : '<span class="badge-status off">បានបោះបង់</span>');
      return '<tr><td><b>' + esc(o.code) + '</b><div class="tagline">' + fmtTime(o.createdAt) + '</div></td>'
        + '<td>' + esc(o.buyerName) + '<div class="tagline">' + esc(o.buyerPhone) + '</div></td>'
        + '<td>' + esc(o.storyTitle) + '</td><td><b>' + price + '</b></td>'
        + '<td><span class="badge-status ' + st[1] + '">' + st[0] + '</span></td><td>' + acts + '</td></tr>';
    }).join('');
    $('#adminMain').innerHTML = '<h1>លំដាប់ទិញ</h1>'
      + '<div class="panel"><div class="hint-line">នីតិវិធី៖ អតិថិជនស្កែន QR ផ្ទេរ → ផ្ញើកូដ + ភស្តុតាងមក Telegram → ចុះ «បញ្ជាក់ទទួលប្រាក់» ភ្លាមនោះគណនីអតិថិជនមើលបានគ្រប់ភាគ។</div>'
      + (orders.length ? '<table class="table-plain"><thead><tr><th>កូដ/ពេល</th><th>អតិថិជន</th><th>រឿង</th><th>តម្លៃ</th><th>ស្ថានភាព</th><th>សកម្មភាព</th></tr></thead><tbody>' + rows + '</tbody></table>'
        : '<p style="color:var(--muted)">មិនទាន់មានលំដាប់ទិញទេ។</p>') + '</div>';
    document.querySelectorAll('[data-paid]').forEach(function (b) {
      b.addEventListener('click', async function () {
        try { await apiAdmin('/api/admin/orders/' + b.getAttribute('data-paid') + '/paid', { method: 'POST' }); await loadOrders(); renderOrders(); toast('បានបញ្ជាក់ប្រាក់ — អតិថិជនមើលបានហើយ'); }
        catch (e) { toast(e.message, true); }
      });
    });
    document.querySelectorAll('[data-cancel]').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (!confirm('បោះបង់លំដាប់នេះ?')) return;
        try { await apiAdmin('/api/admin/orders/' + b.getAttribute('data-cancel') + '/cancel', { method: 'POST' }); await loadOrders(); renderOrders(); }
        catch (e) { toast(e.message, true); }
      });
    });
  }

  /* ---------- users ---------- */
  function renderUsers() {
    const rows = users.map(function (u) {
      return '<tr><td><b>' + esc(u.name) + '</b></td><td>' + esc(u.phone) + '</td><td>' + fmtTime(u.createdAt) + '</td><td>' + u.orders + '</td><td>' + u.paid + '</td>'
        + '<td><button class="btn sm ghost" data-reset="' + u.id + '" data-name="' + esc(u.name) + '">កំណត់ពាក្យសម្ងាត់ឡើងវិញ</button></td></tr>';
    }).join('');
    $('#adminMain').innerHTML = '<h1>អតិថិជនចុះឈ្មោះ (' + users.length + ')</h1>'
      + '<div class="panel">' + (users.length ? '<table class="table-plain"><thead><tr><th>ឈ្មោះ</th><th>លេខទូរសព្ទ</th><th>ចុះឈ្មោះ</th><th>លំដាប់</th><th>បានបង់</th><th>សកម្មភាព</th></tr></thead><tbody>' + rows + '</tbody></table>'
        : '<p style="color:var(--muted)">មិនទាន់មានអតិថិជនចុះឈ្មោះទេ។</p>') + '</div>';
    document.querySelectorAll('[data-reset]').forEach(function (b) {
      b.addEventListener('click', async function () {
        const np = prompt('ពាក្យសម្ងាត់ថ្មីសម្រាប់ «' + b.getAttribute('data-name') + '» (យ៉ាងតិច ៦ តួអក្សរ)');
        if (!np) return;
        if (np.length < 6) return toast('ពាក្យខ្លីពេក', true);
        try { await apiAdmin('/api/admin/users/' + b.getAttribute('data-reset') + '/reset-password', { method: 'POST', body: { newPassword: np } }); toast('កំណត់ពាក្យសម្ងាត់រួច'); }
        catch (e) { toast(e.message, true); }
      });
    });
  }

  /* ---------- settings ---------- */
  function renderSettings() {
    const c = settings.contacts || {}; const q = settings.qr || {}; const b = settings.bot || {};
    $('#adminMain').innerHTML = '<h1>ការកំណត់ហាង</h1>'
      + '<div class="panel"><h2>ព័ត៌មានហាង + ទំនាក់ទំនង + Telegram Bot</h2><form id="settingsForm">'
      + '<div class="field"><label>ឈ្មោះហាង / App</label><input name="shopName" value="' + esc(settings.shopName || '') + '"></div>'
      + '<div class="field"><label>ពាក្យស្លោក</label><input name="tagline" value="' + esc(settings.tagline || '') + '"></div>'
      + '<div class="field-row">'
      + '<div class="field"><label>រូបិយប័ណ្ណលំនាំដើម</label><select name="currency"><option value="USD"' + (settings.currency === 'USD' ? ' selected' : '') + '>USD ($)</option><option value="KHR"' + (settings.currency === 'KHR' ? ' selected' : '') + '>KHR (រៀល ៛)</option></select></div>'
      + '<div class="field"><label>លេខទូរសព្ទ</label><input name="phone" value="' + esc(c.phone || '') + '" placeholder="012345678"></div>'
      + '</div>'
      + '<div class="field-row">'
      + '<div class="field"><label>Telegram (ឈ្មោះ ឬតំណ — ប្រើសម្រាប់ប៊ូតុងផ្ញើកូដទិញ)</label><input name="telegram" value="' + esc(c.telegram || '') + '" placeholder="@rangkhmer ឬ https://t.me/..."></div>'
      + '<div class="field"><label>Facebook Page</label><input name="facebook" value="' + esc(c.facebook || '') + '"></div>'
      + '</div>'
      + '<div class="field-row">'
      + '<div class="field"><label>Bot Token (ជាជម្រើស — ពី @BotFather)</label><input name="botToken" value="' + esc(b.token || '') + '" placeholder="123456:ABC..."></div>'
      + '<div class="field"><label>Chat ID ទទួលដំណឹង (ជាជម្រើស — ពី @userinfobot)</label><input name="botChatId" value="' + esc(b.chatId || '') + '" placeholder="ឧ. 987654321"></div>'
      + '</div>'
      + '<div class="hint-line">Bot Token + Chat ID នឹងធ្វើឱ្យហាងផ្ញើដំណឹងលំដាប់ទិញថ្មី និងសារបញ្ជាក់ប្រាក់មក Telegram អ្នកដោយស្វ័យប្រវត្តិ។ ទុកទំនេរបាន ប្រើតែតំណធម្មតាក៏បាន។</div>'
      + '<button class="btn" type="submit">រក្សាទុកការកំណត់</button></form></div>'
      + '<div class="panel"><h2>QR ទទួលប្រាក់ (ABA / Wing / KHQR)</h2><form id="qrForm"><div class="field-row">'
      + qrInput('abaQr', 'QR ABA', q.aba) + qrInput('wingQr', 'QR Wing', q.wing) + qrInput('khqrQr', 'QR KHQR', q.khqr)
      + '</div><button class="btn gold" type="submit">រក្សាទុក QR</button></form>'
      + '<p class="hint-line" style="margin-top:10px">ថត/ទាញយក QR ពីកម្មវិធីធនាគារ (QR ផ្ទាល់ខ្លួន ឬ QR អាជីវកម្ម) មកផ្ទុកទីនេះ។ អតិថិជនស្កែនបង់ផ្ទាល់ក្នុងទំព័រទិញ។</p></div>';

    $('#settingsForm').addEventListener('submit', async function (e) {
      e.preventDefault(); const f = e.target; const fd = new FormData();
      ['shopName', 'tagline', 'currency', 'phone', 'telegram', 'facebook', 'botToken', 'botChatId'].forEach(function (k) { fd.append(k, f[k].value); });
      try { await apiAdmin('/api/admin/settings', { method: 'PUT', body: fd }); await loadSettings(); toast('រក្សាទុកការកំណត់រួចរាល់'); } catch (err) { toast(err.message, true); }
    });
    $('#qrForm').addEventListener('submit', async function (e) {
      e.preventDefault(); const f = e.target; const fd = new FormData();
      ['abaQr', 'wingQr', 'khqrQr'].forEach(function (k) { if (f[k].files[0]) fd.append(k, f[k].files[0]); });
      try { await apiAdmin('/api/admin/settings', { method: 'PUT', body: fd }); await loadSettings(); renderSettings(); toast('រក្សាទុក QR រួចរាល់'); } catch (err) { toast(err.message, true); }
    });
  }
  function qrInput(name, label, src) {
    return '<div class="field"><label>' + label + '</label><input type="file" name="' + name + '" accept="image/*">'
      + (src ? '<div class="hint">បច្ចុប្បន្ន៖ <img class="qr-thumb" src="' + esc(src) + '"></div>' : '<div class="hint">មិនទាន់បង្ហោះទេ</div>') + '</div>';
  }

  function renderPassword() {
    $('#adminMain').innerHTML = '<h1>ផ្លាស់ពាក្យសម្ងាត់ Admin</h1>'
      + '<div class="panel" style="max-width:420px"><form id="pwdForm">'
      + '<div class="field"><label>ពាក្យសម្ងាត់ចាស់</label><input type="password" name="oldPassword" required autocomplete="current-password"></div>'
      + '<div class="field"><label>ពាក្យសម្ងាត់ថ្មី (យ៉ាងតិច ៦ តួ)</label><input type="password" name="newPassword" required minlength="6" autocomplete="new-password"></div>'
      + '<div class="field"><label>បញ្ជាក់ថ្មីម្តងទៀត</label><input type="password" name="confirm" required minlength="6" autocomplete="new-password"></div>'
      + '<button class="btn" type="submit">ផ្លាស់ប្តូរ</button></form></div>';
    $('#pwdForm').addEventListener('submit', async function (e) {
      e.preventDefault(); const f = e.target;
      if (f.newPassword.value !== f.confirm.value) return toast('ពាក្យថ្មីទាំងពីរមិនត្រូវគ្នា', true);
      try { await apiAdmin('/api/admin/password', { method: 'POST', body: { oldPassword: f.oldPassword.value, newPassword: f.newPassword.value } }); toast('ផ្លាស់រួច — សូមចូលវិញ'); setTimeout(function () { setToken(ADMIN_TOKEN_KEY, null); showLogin(); }, 900); }
      catch (err) { toast(err.message, true); }
    });
  }

  boot();
})();
