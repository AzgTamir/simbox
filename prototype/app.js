/* SimBox prototype: the UI. Plain JS so the page runs without a build step.
   In the real app each block below is its own small file (see Plan → Code layout). */
(function () {
  'use strict';
  const SB = window.SB;
  const R = window.SBRules;
  const { Role, RoleName, RoomType, ObjectKind, RackFace } = SB.enums;
  const U_PX = 17; // one rack unit on screen; matches --u in the stylesheet
  const INITIAL = JSON.stringify(SB);

  /* ---------- state ---------- */
  const EMPTY_FILTERS = { q: '', site: '', room: '', project: '', center: '', tag: '', network: '', kind: '', model: '', placement: '', connected: '' };
  const state = {
    signedIn: false, loginNotice: '',
    view: 'sites', viewError: null, siteId: 's1', roomId: 'r1', face: RackFace.Front,
    drawer: null, tips: true, carry: null, accessProjectId: null,
    selected: new Set(), apiLog: [], failNext: '', navCollapsed: false,
    filters: Object.assign({}, EMPTY_FILTERS),
  };

  /* ---------- small helpers ---------- */
  const $ = (sel, el) => (el || document).querySelector(sel);
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ESC[c]);
  const user = () => SB.me; // your API's me endpoint, from the JWT
  const nameOf = (list, id) => { const x = id ? R.byId(list, id) : null; return x ? x.name : '—'; };
  const names = (list, ids) => (ids && ids.length ? ids.map((id) => nameOf(list, id)).join(', ') : '—');
  const uid = (prefix) => prefix + Math.random().toString(36).slice(2, 7);
  const today = () => new Date().toISOString().slice(0, 10);
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const range = (lowU, h) => (h > 1 ? `U${lowU}–U${lowU + h - 1}` : `U${lowU}`);
  const devices = () => SB.objects.filter((o) => o.kind === ObjectKind.Device);
  const nameTaken = (name, exceptId) => SB.objects.some((o) => o.id !== exceptId && o.name.toLowerCase() === name.toLowerCase());
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (_) { /* storage blocked: lasts for this visit */ } },
  };

  /* ---------- icons + logo (real app: brand/Logo.tsx, ui/icons.tsx) ---------- */
  const ICONS = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    rack: '<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M8 7.5h8M8 12h8M8 16.5h8"/>',
    floating: '<rect x="4" y="9" width="16" height="11" rx="1.5" stroke-dasharray="3 2.4"/><path d="M12 2.5v6M9 5.5l3-3 3 3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8.7-8.7M16.5 6.5l2.5 2.5M14 9l2 2"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    alert: '<path d="M12 3.5 2.5 20h19L12 3.5Z"/><path d="M12 10v4.5M12 17.2v.1"/>',
    grip: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>',
  };
  const icon = (name) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
  /* Cube: one brand color per face, rack slots and LEDs on the front. */
  const LOGO = `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <path class="lf-top" d="M16 2 28 9 16 16 4 9Z"/><path class="lf-left" d="M4 9 16 16V30L4 23Z"/><path class="lf-right" d="M28 9V23L16 30V16Z"/>
    <path class="lf-slots" d="M6.5 14.46 11.5 17.38M6.5 18.46 11.5 21.38M6.5 22.46 11.5 25.38"/>
    <circle class="lf-led" cx="13.6" cy="18.6" r="1.1"/><circle class="lf-led blink" cx="13.6" cy="22.6" r="1.1"/><circle class="lf-led off" cx="13.6" cy="26.6" r="1.1"/>
    <path class="lf-edge" d="M4 9 16 16 28 9M16 16V30"/></svg>`;

  /* ---------- object kind registry (real app: object-kinds/registry.tsx) ---------- */
  const kindRegistry = {
    [ObjectKind.Device]: { label: 'Device', path: '/devices', drawer: (o) => deviceDrawer(o) },
    [ObjectKind.OfficeSwitch]: { label: 'Office switch', path: '/office-switches', drawer: (o) => switchDrawer(o) },
    [ObjectKind.DcSwitch]: { label: 'DC switch', path: '/dc-switches', drawer: (o) => switchDrawer(o) },
    [ObjectKind.SerialSwitch]: { label: 'Serial switch', path: '/serial-switches', drawer: (o) => switchDrawer(o) },
    [ObjectKind.Pdu]: { label: 'PDU', path: '/pdus', drawer: (o) => pduDrawer(o) },
  };
  const kindLabel = (k) => (kindRegistry[k] ? kindRegistry[k].label : k); // unknown kinds still render
  const roomTypeLabel = { [RoomType.Office]: 'Office', [RoomType.Dc]: 'DC', [RoomType.Storage]: 'Storage' };
  const placementLabel = { racked: 'Racked', office: 'Office', floating: 'Floating', room: 'In a room', unplaced: 'Not placed' };
  const modelLabel = (m) => (m ? `${m.manufacturer} ${m.model}` : 'No model');
  const roomOptionLabel = (r) => `${nameOf(SB.sites, r.siteId)} · ${r.name} (${roomTypeLabel[r.roomType]})`;
  const rackOptionLabel = (k) => `${nameOf(SB.rooms, k.roomId)} · ${k.name} (${k.uHeight}U)`;

  /* ---------- what your API returns (packages/contracts/src/viewable.ts) ---------- */
  function viewable(u, o) {
    if (R.isVisible(u, o)) return { access: 'full', data: o };
    return {
      access: 'restricted',
      data: {
        id: o.id, kind: o.kind, owner: o.creator || null,
        centers: (o.centers || []).map((c) => R.byId(SB.centers, c)),
        tags: (o.tags || []).filter((t) => SB.allowedRestrictedTags.includes(t)).map((t) => R.byId(SB.tags, t)),
      },
    };
  }
  const restrictedText = (r) => [r.owner, r.centers.map((c) => c.name).join(', '), r.tags.map((t) => t.name).join(', ')].filter(Boolean).join(' · ');

  /* ---------- API client (real app: api/http.ts; SimBox API's exception filter shapes every error as ApiError) ---------- */
  const SAMPLE_ERRORS = {
    401: { code: 'SESSION_EXPIRED', message: 'Your session ended. Sign in again.' },
    403: { code: 'FORBIDDEN', message: "You don't have permission to do that." },
    409: { code: 'VERSION_CONFLICT', message: 'Someone changed this a moment ago. Refresh to get the latest, then try again.' },
    500: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our side. Nothing was saved. Try again in a moment.' },
    0: { code: 'NETWORK_ERROR', message: "Can't reach SimBox. Check your connection and try again." },
  };
  const STATUS_TEXT = { 0: 'No response', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not found', 409: 'Conflict', 422: 'Invalid', 500: 'Server error' };
  const requestId = () => `req_${Math.random().toString(36).slice(2, 10)}`;

  /* Returns null on success, or an ApiError { status, code, message, requestId, method, path }.
     `answer` is a refusal your API would send; the demo bar can also force the next call to fail. */
  function call(service, method, path, body, answer) {
    let err = answer || null;
    if (!err && state.failNext !== '') {
      const status = Number(state.failNext);
      err = Object.assign({ status }, SAMPLE_ERRORS[status]);
      state.failNext = '';
    }
    const id = requestId();
    if (err) err = Object.assign({ requestId: id, method, path }, err);
    state.apiLog.unshift({ id, service, method, path, body: body || null, status: err ? err.status : 200, code: err ? err.code : null, at: new Date().toLocaleTimeString() });
    paintDemoBar();
    if (err && err.status === 401 && state.signedIn) endSession(err.message);
    return err;
  }

  /* Your API makes this call. The prototype fakes one of its answers so you can see SimBox pass it on. */
  function privateRelease(d, nextProjectId) {
    const releasing = d.projectId && nextProjectId !== d.projectId;
    return releasing && d.isPrivate && d.creator !== user().id
      ? { status: 403, code: 'PRIVATE_DEVICE', message: 'Only the owner can release a private device from its project.' }
      : null;
  }

  /* ---------- how API errors look: inline in forms, a toast for background actions, a panel for pages ---------- */
  const statusLine = (e) => `${e.status} ${STATUS_TEXT[e.status] || ''}`.trim();
  const errorText = (e) => `${statusLine(e)} · ${e.code} · ${e.method} ${e.path} · ${e.requestId}`;
  const errorDetails = (e) => `<details class="err-details"><summary>Details for support</summary>
    <dl><div><dt>Status</dt><dd>${esc(statusLine(e))}</dd></div><div><dt>Code</dt><dd>${esc(e.code)}</dd></div>
    <div><dt>Request</dt><dd>${esc(e.method)} ${esc(e.path)}</dd></div><div><dt>Request ID</dt><dd>${esc(e.requestId)}</dd></div></dl>
    ${btn('copy-error', 'Copy details', `data-text="${esc(errorText(e))}"`, 'sm')}</details>`;
  const errorBox = (title, e) => `<div class="api-err" role="alert">${icon('alert')}<div><b>${esc(title)}</b><p>${esc(e.message)}</p>${errorDetails(e)}</div></div>`;
  function formError(f, msg) { f.querySelector('.form-msg').innerHTML = `<p class="form-err" role="alert">${esc(msg)}</p>`; }
  function formApiError(f, e, title) { f.querySelector('.form-msg').innerHTML = errorBox(title || "Couldn't save", e); }
  function toastApiError(title, e) {
    if (e.status === 401) return; // the sign-in page explains it
    toast(e.message, { bad: true, title, action: { label: 'Details', fn: () => openLog(e.requestId) } });
  }
  const viewErrorPanel = (e) => `<div class="err-panel" role="alert">${icon('alert')}<h1>Couldn't load ${esc(VIEWS[e.view].title)}</h1>
    <p>${esc(e.message)}</p><div class="tools">${btn('retry-view', 'Try again', '', 'primary')}</div>${errorDetails(e)}</div>`;

  /* ---------- toasts, modal, small UI pieces ---------- */
  function toast(msg, opt) {
    opt = opt || {};
    const box = $('#toasts');
    const el = document.createElement('div');
    const act = opt.undo ? { label: 'Undo', fn: opt.undo } : opt.action;
    el.className = 'toast' + (opt.bad ? ' bad' : '');
    el.setAttribute('role', opt.bad ? 'alert' : 'status');
    el.innerHTML = `<span>${opt.title ? `<b>${esc(opt.title)}</b>` : ''}${esc(msg)}</span>${act ? `<button class="btn sm" type="button">${esc(act.label)}</button>` : ''}`;
    if (act) el.querySelector('button').addEventListener('click', () => { el.remove(); act.fn(); });
    box.appendChild(el);
    while (box.children.length > 3) box.firstElementChild.remove();
    setTimeout(() => el.remove(), act ? 10000 : 5000);
  }

  function openModal(title, body) {
    $('#modal-root').innerHTML = `<div class="backdrop" data-action="close-modal"></div>
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-head"><h2 id="modal-title">${esc(title)}</h2><button class="icon-btn" data-action="close-modal" type="button" aria-label="Close">×</button></div>
        ${body}</div>`;
    const first = $('#modal-root .modal input:not([type=radio]):not([type=checkbox]), #modal-root .modal select');
    if (first) first.focus();
  }
  const closeModal = () => { $('#modal-root').innerHTML = ''; };
  const formFoot = (label, cls) => `<div class="form-msg"></div>
    <div class="form-foot"><button class="btn" data-action="close-modal" type="button">Cancel</button><button class="btn ${cls || 'primary'}" type="submit">${esc(label)}</button></div>`;
  const options = (list, selected, label) => list.map((x) => `<option value="${esc(x.id)}"${x.id === selected ? ' selected' : ''}>${esc(label ? label(x) : x.name)}</option>`).join('');
  const btn = (action, label, attrs, cls) => `<button class="btn ${cls || ''}" data-action="${action}" type="button" ${attrs || ''}>${esc(label)}</button>`;
  const openLink = (o, cls) => `<button class="linkish mono ${cls || ''}" data-action="open" data-id="${esc(o.id)}" type="button">${esc(o.name)}</button>`;
  const table = (heads, rows) => `<div class="tbl-wrap"><table class="tbl"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const drawerHead = (eyebrow, title) => `<div class="dr-head"><div><p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(title)}</h2></div><button class="icon-btn" data-action="close-drawer" type="button" aria-label="Close">×</button></div>`;
  const meta = (rows) => `<dl class="meta">${rows.map(([k, v, wide]) => `<div${wide ? ' class="wide"' : ''}><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  /* Text for you, the reviewer. It never ships. */
  const bpNote = (html) => `<p class="bp-note"><span class="bp-tag">Blueprint note</span>${html}</p>`;

  /* ---------- placement and connection helpers ---------- */
  function takenU(rackId, face) {
    const set = new Set();
    SB.elevations.forEach((e) => {
      if (e.rackId !== rackId || e.face === RackFace.Side) return;
      if (face && e.face !== face && !R.isFullDepth(R.obj(e.objectId))) return;
      for (let x = e.u; x < e.u + e.h; x++) set.add(x);
    });
    return set;
  }
  const officePort = (d) => (d.ports || []).find((p) => p.conn && R.obj(p.conn.switchId).kind === ObjectKind.OfficeSwitch);
  const roomHasRacks = (r) => r.roomType !== RoomType.Office && SB.racks.some((k) => k.roomId === r.id);
  const floatingDevices = () => devices().filter((d) => R.placementOf(d) === 'floating' && R.isVisible(user(), d));

  function whereText(o) {
    const e = R.elevationOf(o.id);
    if (e) {
      const rack = R.byId(SB.racks, e.rackId);
      const spot = e.face === RackFace.Side ? '0U side strip' : `${range(e.u, e.h)} ${e.face}`;
      return `${nameOf(SB.rooms, rack.roomId)} · ${rack.name} · ${spot}`;
    }
    if (o.kind === ObjectKind.OfficeSwitch) return nameOf(SB.rooms, o.roomId);
    const p = o.kind === ObjectKind.Device ? officePort(o) : null;
    if (p) { const sw = R.obj(p.conn.switchId); return `${nameOf(SB.rooms, sw.roomId)} · ${sw.name} port ${p.conn.port}`; }
    return '—';
  }

  const connectedDevices = (sw) => devices().filter((d) => d.ports.some((p) => p.conn && p.conn.switchId === sw.id));
  function disconnectAll(sw) {
    devices().forEach((d) => d.ports.forEach((p) => {
      if (p.conn && p.conn.switchId === sw.id) { p.conn = null; p.connectedTime = null; }
    }));
  }
  /* Floating devices may only join an office switch. Everything else stays in its own room. */
  function switchesFor(d) {
    const all = SB.objects.filter((o) => o.kind === ObjectKind.DcSwitch || o.kind === ObjectKind.OfficeSwitch);
    if (R.placementOf(d) === 'floating') return all.filter((o) => o.kind === ObjectKind.OfficeSwitch);
    const room = R.roomOf(d);
    return all.filter((o) => { const r = R.roomOf(o); return r && room && r.id === room.id; });
  }
  const freePortOptions = (sw) => R.switchPorts(sw).filter((p) => !p.link).map((p) => `<option value="${p.n}">Port ${p.n} · ${p.type.toUpperCase()}</option>`).join('') || '<option value="">No free ports</option>';
  const modelOptions = (kind) => options(SB.hardwareModels.filter((m) => m.kind === kind), null, modelLabel) || '<option value="">No model of this kind yet</option>';

  /* ---------- rack moves: SimBox API /api/rack-elevations ---------- */
  function place(item, to) {
    const from = R.elevationOf(item.id);
    const h = R.heightOf(item);
    const check = R.checkPlacement({ user: user(), item, from, to, h });
    if (!check.ok) return check;
    const before = from ? Object.assign({}, from) : null;
    const apiError = commitPlacement(item, from, to, h);
    if (apiError) return { ok: false, reason: apiError.message, apiError };
    if (state.carry === item.id) state.carry = null;
    toast(placeMessage(item, to, h), { undo: () => undoPlacement(item, before) });
    render();
    return { ok: true };
  }
  function commitPlacement(item, from, to, h) {
    let err;
    if (!to) {
      err = call('simbox', 'DELETE', `/api/rack-elevations/${from.id}`, { version: from.version });
      if (!err) SB.elevations.splice(SB.elevations.indexOf(from), 1);
    } else if (from) {
      err = call('simbox', 'PATCH', `/api/rack-elevations/${from.id}`, { rackId: to.rackId, uPosition: to.u, face: to.face, version: from.version });
      if (!err) Object.assign(from, { rackId: to.rackId, u: to.u, face: to.face, version: from.version + 1 });
    } else {
      err = call('simbox', 'POST', '/api/rack-elevations', { rackId: to.rackId, objectKind: item.kind, objectId: item.id, uPosition: to.u, uHeight: h, face: to.face });
      if (!err) SB.elevations.push({ id: uid('e'), rackId: to.rackId, objectId: item.id, u: to.u, h, face: to.face, version: 1 });
    }
    return err;
  }
  function undoPlacement(item, before) {
    const from = R.elevationOf(item.id);
    const to = before ? { rackId: before.rackId, u: before.u, face: before.face } : null;
    if (!from && !to) return;
    const check = R.checkPlacement({ user: user(), item, from, to, h: R.heightOf(item) });
    if (!check.ok) { toast(check.reason, { bad: true, title: "Couldn't undo" }); return; }
    const err = commitPlacement(item, from, to, R.heightOf(item));
    if (err) { toastApiError("Couldn't undo", err); return; }
    toast('Move undone.');
    render();
  }
  function placeMessage(item, to, h) {
    if (!to) return item.kind === ObjectKind.Device ? `${item.name} is out of the rack. Find it in Floating devices.` : `${item.name} is out of the rack.`;
    const rack = R.byId(SB.racks, to.rackId);
    const spot = to.face === RackFace.Side ? 'side strip' : `${range(to.u, h)}${to.face === RackFace.Rear ? ' rear' : ''}`;
    return `${item.name} moved to ${rack.name} ${spot}.`;
  }
  function placeFailed(item, res) {
    if (res.apiError) toastApiError(`Couldn't move ${item.name}`, res.apiError);
    else toast(res.reason, { bad: true });
  }
  /* "Put in a rack": open the racks with the device in a tray, ready to drag. */
  function startPlacing(o) {
    if (R.heightOf(o) === 0) { moveModal(o); return; }
    state.carry = o.id;
    state.drawer = null;
    const cur = R.byId(SB.rooms, state.roomId);
    if (!cur || !roomHasRacks(cur)) {
      const pick = SB.rooms.find((r) => r.siteId === state.siteId && roomHasRacks(r)) || SB.rooms.find(roomHasRacks);
      if (pick) { state.siteId = pick.siteId; state.roomId = pick.id; }
    }
    goTo('sites');
  }

  /* ---------- sign in / sign out ---------- */
  function loginHtml() {
    return `<div class="login-scheme">${schemeSeg()}</div>
      <div class="login-wrap">
        <form class="login-card form" data-submit="login" novalidate>
          <div class="login-brand">${LOGO}<div><b>SimBox</b><span>Racks, ports and power for your lab</span></div></div>
          ${state.loginNotice ? `<p class="callout">${esc(state.loginNotice)}</p>` : ''}
          <label>Username<input name="username" autocomplete="username" value="${esc(SB.me.id)}" maxlength="100"></label>
          <label>Password<input name="password" type="password" autocomplete="current-password" maxlength="200"></label>
          <div class="form-msg"></div>
          <button class="btn primary login-btn" type="submit">Sign in</button>
          <p class="hint">Use your lab account.</p>
        </form>
        ${bpNote('Sign in as <b>noa.s</b> with any password. Nothing you type here is sent or stored. The real page calls your API\'s login and gets the same JWT your system already uses. Any other username shows the "wrong password" error.')}
      </div>`;
  }
  function showLogin(notice) {
    Object.assign(state, { signedIn: false, loginNotice: notice || '', drawer: null, carry: null });
    closeModal();
    render();
    const pw = $('#login input[name=password]');
    if (pw) pw.focus();
  }
  const endSession = (message) => showLogin(message);

  /* ---------- shell: the top bar shows who you are, never your roles ---------- */
  const initials = (name) => name.split(/[.\s_-]+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
  function renderMe() {
    const u = user();
    $('#me-avatar').textContent = initials(u.label);
    $('#me-name').textContent = u.label;
  }

  const NAV = [
    { view: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { view: 'sites', label: 'Sites & racks', icon: 'rack' },
    { view: 'floating', label: 'Floating devices', icon: 'floating', count: () => floatingDevices().length },
    { view: 'search', label: 'Search', icon: 'search' },
    { view: 'models', label: 'Hardware models', icon: 'layers' },
    { view: 'access', label: 'Permissions', icon: 'key', show: (u) => R.accessProjects(u).length > 0 },
    { view: 'admin', label: 'Admin', icon: 'sliders', show: (u) => u.isSysAdmin },
  ];
  function navHtml() {
    const u = user();
    return `<ul class="nav-list">${NAV.filter((n) => !n.show || n.show(u)).map((n) => {
      const on = state.view === n.view;
      const c = n.count ? n.count() : 0;
      return `<li><button class="nav-btn${on ? ' on' : ''}" data-action="view" data-view="${n.view}" type="button" title="${esc(n.label)}" aria-label="${esc(n.label)}${c ? `, ${c}` : ''}"${on ? ' aria-current="page"' : ''}>`
        + `${icon(n.icon)}<span class="nav-label">${esc(n.label)}</span>${c ? `<span class="count">${c}</span>` : ''}</button></li>`;
    }).join('')}</ul>`;
  }
  function applyNav() {
    document.body.classList.toggle('nav-collapsed', state.navCollapsed);
    const t = $('#nav-toggle');
    const label = state.navCollapsed ? 'Expand menu' : 'Collapse menu';
    t.setAttribute('aria-expanded', String(!state.navCollapsed));
    t.setAttribute('aria-label', label);
    t.title = label;
  }
  function paintDemoBar() {
    const sel = $('#fail-next');
    if (sel) sel.value = state.failNext;
    const c = $('#log-count');
    if (c) c.textContent = String(state.apiLog.length);
  }

  function render() {
    paintDemoBar();
    $('#login').hidden = state.signedIn;
    $('#app').hidden = !state.signedIn;
    if (!state.signedIn) { $('#login').innerHTML = loginHtml(); paintScheme(); return; }
    if (!VIEWS[state.view] || (VIEWS[state.view].show && !VIEWS[state.view].show(user()))) state.view = 'sites';
    renderMe();
    applyNav();
    $('#nav').innerHTML = navHtml();
    $('#work').innerHTML = state.viewError ? viewErrorPanel(state.viewError) : VIEWS[state.view].render();
    renderDrawer();
  }
  /* Page loads are reads. The prototype only sends one through the API client when a failure is asked for. */
  function goTo(view) {
    state.view = view;
    state.viewError = null;
    if (state.failNext !== '') {
      const err = call('simbox', 'GET', VIEWS[view].path());
      if (err) state.viewError = Object.assign({ view }, err);
      if (!state.signedIn) return;
    }
    render();
    $('#work').scrollTop = 0;
  }

  /* ---------- sites, rooms, racks ---------- */
  const roomBadge = (t) => `<span class="badge rt-${t}">${roomTypeLabel[t] || t}</span>`;
  const DRAG_IDLE = 'Drag a device to move it. U1 is at the bottom. Hatched U belong to a project.';

  function sitesView() {
    const u = user();
    const site = R.byId(SB.sites, state.siteId) || SB.sites[0];
    state.siteId = site.id;
    const rooms = SB.rooms.filter((r) => r.siteId === site.id);
    let room = R.byId(SB.rooms, state.roomId);
    if (!room || room.siteId !== site.id) { room = rooms[0] || null; state.roomId = room ? room.id : null; }
    const head = `<div class="work-head"><div><p class="eyebrow">Site</p><h1>${esc(site.name)}</h1></div>
      <div class="head-actions">
        <div class="seg" role="group" aria-label="Sites">${SB.sites.map((s) => `<button class="seg-btn${s.id === site.id ? ' on' : ''}" data-action="site" data-id="${esc(s.id)}" type="button">${esc(s.name)}</button>`).join('')}</div>
        ${R.canCreate(u, 'site') ? btn('new-site', '+ Site') : ''}
        ${R.allowedRoomTypes(u).length ? btn('new-room', '+ Room') : ''}
      </div></div>`;
    const chips = rooms.length
      ? `<div class="room-chips">${rooms.map((r) => `<button class="room-chip${room && r.id === room.id ? ' on' : ''}" data-action="room" data-id="${esc(r.id)}" type="button"><span class="room-name">${esc(r.name)}</span>${roomBadge(r.roomType)}</button>`).join('')}</div>`
      : '<p class="hint">No rooms in this site yet.</p>';
    return head + tipsHtml() + carryBar(room) + chips + (room ? roomHtml(room) : '');
  }

  function tipsHtml() {
    if (!state.tips) return '';
    return `<div class="bp-note tips"><span class="bp-tag">Try this</span>${btn('hide-tips', 'Hide', '', 'sm')}
      <ul class="plain">
        <li>Drag <span class="mono">sim-atlas-03</span> down to U32. It stays in your project's space.</li>
        <li>Now drag it to U24. That space isn't assigned to your project, so it's blocked.</li>
        <li>Drag <span class="mono">sim-atlas-01</span> to R02. It's cabled, so it can't leave R01.</li>
        <li>Open <b>Floating devices</b>, pick <span class="mono">sim-atlas-05</span> → <b>Put in a rack</b>, then drag it into R01 at U38.</li>
        <li>See an API error: in the Blueprint bar at the top, set <b>Next API call</b> to a failure. Then drag a device, save a form or open a page.</li>
      </ul></div>`;
  }

  function carryBar(room) {
    const d = state.carry ? R.obj(state.carry) : null;
    if (!d || R.elevationOf(d.id)) { state.carry = null; return ''; }
    const ready = room && roomHasRacks(room);
    return `<div class="carry" role="region" aria-label="Putting a device in a rack">
      <span class="eyebrow">Putting in a rack</span>
      <div class="carry-item" draggable="true" data-drag="${esc(d.id)}" title="Drag into a rack">${icon('grip')}<span class="mono">${esc(d.name)}</span><span class="muted">${R.heightOf(d)}U</span></div>
      <span class="hint">${ready ? 'Drag it into a rack below.' : 'Pick a DC or storage room to see its racks.'}</span>
      <span class="tools">${btn('move-form', 'Type a position…', `data-id="${esc(d.id)}"`, 'sm')}${btn('cancel-carry', 'Cancel', '', 'sm')}</span></div>`;
  }

  function roomHtml(room) {
    const u = user();
    const hasRacks = room.roomType !== RoomType.Office;
    const racks = SB.racks.filter((k) => k.roomId === room.id);
    const infraKinds = [ObjectKind.DcSwitch, ObjectKind.SerialSwitch, ObjectKind.Pdu].filter((k) => R.canCreate(u, k));
    const tools = [];
    if (hasRacks) tools.push(faceSeg());
    if (hasRacks && R.canCreate(u, 'rack') && R.creationRules.rack.roomTypes.includes(room.roomType)) tools.push(btn('new-rack', '+ Rack'));
    if (racks.length && infraKinds.length) tools.push(btn('new-infra', '+ Switch or PDU'));
    if (R.creationRules.officeSwitch.roomTypes.includes(room.roomType) && R.canCreate(u, 'officeSwitch')) tools.push(btn('new-office-switch', '+ Office switch'));
    if (R.canCreate(u, 'device')) tools.push(btn('new-device', '+ Device', '', 'primary'));
    const bar = `<div class="room-bar"><div class="room-title"><h2>${esc(room.name)}</h2>${roomBadge(room.roomType)}</div><div class="tools">${tools.join('')}</div></div>`;
    let body = '';
    if (hasRacks) body += rackZone(racks);
    if (room.roomType !== RoomType.Dc) body += officeSection(room);
    return bar + body;
  }
  const faceSeg = () => `<div class="seg" role="group" aria-label="Rack face">${[RackFace.Front, RackFace.Rear].map((f) => `<button class="seg-btn${state.face === f ? ' on' : ''}" data-action="face" data-face="${f}" type="button">${f === RackFace.Front ? 'Front' : 'Rear'}</button>`).join('')}</div>`;

  function rackZone(racks) {
    const list = racks.length ? racks.map(rackHtml).join('') : '<p class="hint">No racks in this room yet.</p>';
    return `<p class="hint" id="drag-msg" aria-live="polite">${DRAG_IDLE}</p><div class="racks">${list}</div>${legendHtml()}`;
  }

  function rackHtml(rack) {
    const u = user();
    const H = rack.uHeight;
    const top = (lowU, h) => (H - (lowU + h - 1)) * U_PX;
    const els = SB.elevations.filter((e) => e.rackId === rack.id);
    const spaces = SB.rackSpace.filter((s) => s.rackId === rack.id);
    const rail = Array.from({ length: H }, (_, i) => `<div class="u-num">${H - i}</div>`).join('');
    const bands = spaces.map((s) => `<div class="band ${R.isMember(u, s.projectId) ? 'mine' : 'other'}" style="top:${top(s.startU, s.height)}px;height:${s.height * U_PX}px"></div>`).join('');
    const brackets = spaces.map((s) => {
      const mine = R.isMember(u, s.projectId);
      return `<div class="bracket ${mine ? 'mine' : 'other'}" style="top:${top(s.startU, s.height) + 1}px;height:${s.height * U_PX - 2}px" title="${esc(R.spaceLabel(u, s))} · ${range(s.startU, s.height)}"><span>${mine ? 'Yours' : 'Reserved'}</span></div>`;
    }).join('');
    const items = els.filter((e) => e.face !== RackFace.Side).map((e) => itemHtml(e, rack)).join('');
    const zero = els.filter((e) => e.face === RackFace.Side).map((e) => {
      const o = R.obj(e.objectId);
      return `<button class="zero-item" data-action="open" data-id="${esc(o.id)}" type="button" title="${esc(o.name)} · 0U">${esc(o.name)}</button>`;
    }).join('');
    const free = H - takenU(rack.id, state.face).size;
    return `<figure class="rack">
      <figcaption class="rack-head"><b>${esc(rack.name)}</b><span>${H}U · ${free} free on the ${state.face}</span></figcaption>
      <div class="rack-frame" style="--h:${H}">
        <div class="rail" aria-hidden="true">${rail}</div>
        <div class="rack-body" data-drop-rack="${esc(rack.id)}">${bands}${items}</div>
        <div class="space-col">${brackets}</div>
        <div class="zero-u">${zero}</div>
      </div></figure>`;
  }

  /* Rack items show the name only. Model, ports and the rest open on click. */
  function itemHtml(e, rack) {
    const u = user();
    const o = R.obj(e.objectId);
    const onFace = e.face === state.face;
    if (!onFace && !R.isFullDepth(o)) return '';
    const style = `top:${(rack.uHeight - (e.u + e.h - 1)) * U_PX}px;height:${e.h * U_PX - 2}px`;
    const v = viewable(u, o);
    if (v.access === 'restricted') {
      const who = restrictedText(v.data);
      return `<div class="item restricted${e.h >= 2 ? ' tall' : ''}" style="${style}" title="Restricted. ${esc(who)}"><span class="lbl">Restricted</span>${e.h >= 2 ? `<span class="item-sub">${esc(who)}</span>` : ''}</div>`;
    }
    const cls = `item k-${o.kind}`;
    const where = `${range(e.u, e.h)} ${e.face}`;
    if (!onFace) return `<div class="${cls} back" style="${style}" title="${esc(o.name)} · ${where}, full depth"><span class="lbl">${esc(o.name)}</span></div>`;
    const canDrag = R.canEdit(u, o);
    return `<div class="${cls}" style="${style}" role="button" tabindex="0" data-action="open" data-id="${esc(o.id)}"${canDrag ? ` draggable="true" data-drag="${esc(o.id)}"` : ''} title="${esc(o.name)} · ${where}${canDrag ? ' · drag to move' : ' · view only'}">`
      + `<span class="led${R.connectionCount(o) ? ' on' : ''}"></span><span class="lbl">${esc(o.name)}</span></div>`;
  }

  const legendHtml = () => `<div class="legend">
    <span><i class="sw-k k-device"></i>Device</span><span><i class="sw-k k-dcSwitch"></i>DC switch</span><span><i class="sw-k k-serialSwitch"></i>Serial switch</span>
    <span><i class="sw-k k-pdu"></i>PDU (0U strip)</span><span><i class="sw-restricted"></i>Restricted</span>
    <span><i class="sw-mine"></i>Your project's space</span><span><i class="sw-other"></i>Reserved</span><span><span class="led on legend-led"></span>Has connections</span></div>`;

  /* ---------- office rooms ---------- */
  function officeSection(room) {
    const list = SB.objects.filter((o) => o.kind === ObjectKind.OfficeSwitch && o.roomId === room.id);
    if (room.roomType === RoomType.Storage && !list.length) return '';
    const head = room.roomType === RoomType.Storage
      ? '<h3 class="sub">Office switches stored here</h3>'
      : '<p class="hint">Office devices hang off an office switch. Office switches never go in a rack.</p>';
    return head + (list.length ? `<div class="office-list">${list.map(officeCard).join('')}</div>` : '<p class="hint">No office switches in this room yet.</p>');
  }

  function officeCard(sw) {
    const u = user();
    const ports = R.switchPorts(sw);
    const used = ports.filter((p) => p.link);
    const can = R.canEdit(u, sw);
    const rows = used.map((p) => {
      const v = viewable(u, p.link.device);
      if (v.access === 'restricted') return `<tr><td class="num">${p.n}</td><td><span class="restricted-tag">Restricted · ${esc(restrictedText(v.data))}</span></td><td>—</td><td>—</td><td>—</td></tr>`;
      const port = p.link.port;
      return `<tr><td class="num">${p.n}</td><td>${openLink(v.data)}</td><td class="mono">${esc(port.name)}</td><td>${esc(nameOf(SB.networks, port.networkId))}</td><td class="mono">${esc(port.mac || '—')}</td></tr>`;
    }).join('');
    const tools = `<span class="count" title="Ports in use">${used.length}/${ports.length}</span>`
      + (can ? btn('move-office', 'Move to room…', `data-id="${esc(sw.id)}"`, 'sm') : '')
      + (can && used.length ? btn('disconnect-all', 'Disconnect all', `data-id="${esc(sw.id)}"`, 'sm danger') : '');
    return `<article class="sw-card"><div class="sw-head"><div><button class="linkish h" data-action="open" data-id="${esc(sw.id)}" type="button">${esc(sw.name)}</button>
      <p class="muted">${esc(sw.ip || 'no IP')} · owner ${esc(sw.owner || '—')} · ${esc(names(SB.centers, sw.centers))}</p></div>
      <div class="tools">${tools}</div></div>
      ${used.length ? table(['Port', 'Device', 'Device port', 'Network', 'MAC annotation'], rows) : '<p class="hint">Nothing connected.</p>'}</article>`;
  }

  /* ---------- floating devices: their own page ---------- */
  function floatingView() {
    const u = user();
    const list = floatingDevices();
    const rows = list.map((d) => {
      const can = R.canEdit(u, d);
      return `<tr><td>${openLink(d)}</td><td>${d.projectId ? esc(nameOf(SB.projects, d.projectId)) : '<span class="muted">—</span>'}</td>
        <td>${esc(modelLabel(R.modelOf(d)))}</td><td class="num">${R.heightOf(d)}U</td><td class="mono">${esc(d.creator || '—')}</td>
        <td class="num">${esc(d.claimedTime || '—')}</td>
        <td>${can ? btn('place', 'Put in a rack', `data-id="${esc(d.id)}"`, 'sm primary') : '<span class="hint">View only</span>'}</td></tr>`;
    }).join('');
    return `<div class="work-head"><div><p class="eyebrow">Not placed yet</p><h1>Floating devices</h1></div>
      <div class="head-actions">${R.canCreate(u, 'device') ? btn('new-device', '+ Device', '', 'primary') : ''}</div></div>
      <p class="hint">Devices that aren't in a rack and aren't wired to an office switch. Put one in a rack, or open it and connect a port to an office switch.</p>
      ${list.length ? table(['Name', 'Project', 'Hardware model', 'Size', 'Owner', 'Claimed', ''], rows) : '<p class="hint">No floating devices. Everything has a place.</p>'}`;
  }

  /* ---------- dashboard (one widget per file in dashboard/widgets) ---------- */
  const widget = (title, body, hint) => `<section class="widget"><h3>${esc(title)}</h3>${hint ? `<p class="hint">${esc(hint)}</p>` : ''}${body}</section>`;
  const bar = (label, val, frac, cls) => `<li class="bar-row"><span class="lab" title="${esc(label)}">${esc(label)}</span><div class="track"><div class="fill ${cls || ''}" style="width:${Math.round(Math.min(1, frac || 0) * 100)}%"></div></div><span class="val">${esc(val)}</span></li>`;
  const big = (n, unit) => `<p class="big">${n}${unit ? `<small>${esc(unit)}</small>` : ''}</p>`;
  const deviceList = (list, extra) => `<ul class="plain">${list.map((d) => `<li>${openLink(d)} ${extra(d)}</li>`).join('')}</ul>`;

  function dashboardView() {
    const u = user();
    const mine = new Set(R.myProjectIds(u));
    const projects = SB.projects.filter((p) => mine.has(p.id));
    const myDev = devices().filter((d) => d.projectId && mine.has(d.projectId));
    const head = `<div class="work-head"><div><p class="eyebrow">Your projects · ${esc(projects.map((p) => p.name).join(' · ') || 'none')}</p><h1>Dashboard</h1></div></div>`;
    if (!projects.length) return head + '<p class="hint">You are not in any project yet.</p>';
    const roomIds = new Set(myDev.map((d) => R.roomOf(d)).filter(Boolean).map((r) => r.id));
    const rackIds = new Set(myDev.map((d) => R.elevationOf(d.id)).filter(Boolean).map((e) => e.rackId));
    return head + `<div class="widgets">${[
      devicesWidget(projects, myDev), spaceWidget(mine), portsWidget(roomIds), outletsWidget(rackIds),
      unconnectedWidget(myDev), networksWidget(myDev), claimedWidget(myDev),
    ].join('')}</div>`;
  }
  function devicesWidget(projects, myDev) {
    const rows = projects.map((p) => { const n = myDev.filter((d) => d.projectId === p.id).length; return bar(p.name, n, myDev.length ? n / myDev.length : 0); }).join('');
    return widget('Devices', big(myDev.length, 'in your projects') + `<ul class="bars">${rows}</ul>`);
  }
  function spaceWidget(mine) {
    const spaces = SB.rackSpace.filter((s) => mine.has(s.projectId));
    if (!spaces.length) return widget('Rack space', '<p class="hint">Your projects own no rack space.</p>');
    let free = 0;
    const rows = spaces.map((s) => {
      const rack = R.byId(SB.racks, s.rackId);
      const taken = takenU(rack.id);
      let used = 0;
      for (let x = s.startU; x < s.startU + s.height; x++) if (taken.has(x)) used++;
      free += s.height - used;
      return bar(`${rack.name} ${range(s.startU, s.height)}`, `${used}/${s.height}`, used / s.height, 'c2');
    }).join('');
    return widget('Rack space', big(free, 'U free') + `<ul class="bars">${rows}</ul>`, 'Space your projects own. The bar shows U in use.');
  }
  function portsWidget(roomIds) {
    const sws = SB.objects.filter((o) => (o.kind === ObjectKind.DcSwitch || o.kind === ObjectKind.OfficeSwitch) && R.roomOf(o) && roomIds.has(R.roomOf(o).id));
    if (!sws.length) return widget('Free switch ports', '<p class="hint">No switches where your devices are.</p>');
    let free = 0;
    const rows = sws.map((sw) => {
      const ports = R.switchPorts(sw);
      const used = ports.filter((p) => p.link).length;
      free += ports.length - used;
      return bar(sw.name, `${ports.length - used} free`, ports.length ? used / ports.length : 0, 'c3');
    }).join('');
    return widget('Free switch ports', big(free, 'ports') + `<ul class="bars">${rows}</ul>`, 'Switches in the rooms your devices are in.');
  }
  function outletsWidget(rackIds) {
    const pdus = SB.elevations.filter((e) => e.face === RackFace.Side && rackIds.has(e.rackId)).map((e) => R.obj(e.objectId)).filter((o) => o.kind === ObjectKind.Pdu);
    if (!pdus.length) return widget('Free PDU outlets', '<p class="hint">No PDUs in the racks your devices are in.</p>');
    let free = 0;
    const rows = pdus.map((pdu) => {
      const outs = R.pduOutlets(pdu);
      const used = outs.filter((x) => x.device).length;
      free += outs.length - used;
      return bar(pdu.name, `${outs.length - used} free`, outs.length ? used / outs.length : 0, 'c2');
    }).join('');
    return widget('Free PDU outlets', big(free, 'outlets') + `<ul class="bars">${rows}</ul>`, 'PDUs in the racks your devices are in.');
  }
  function unconnectedWidget(myDev) {
    const list = myDev.filter((d) => R.connectionCount(d) === 0);
    const body = list.length
      ? big(list.length, 'devices') + deviceList(list, (d) => `<span class="chip pl-${R.placementOf(d)}">${placementLabel[R.placementOf(d)]}</span>`)
      : '<p class="hint">Every device has at least one connection.</p>';
    return widget('Unconnected devices', body, 'No network, power or serial link yet.');
  }
  function networksWidget(myDev) {
    const rows = SB.networks.map((n) => [n, myDev.filter((d) => d.ports.some((p) => p.networkId === n.id)).length]).filter(([, c]) => c > 0);
    const max = Math.max(1, ...rows.map(([, c]) => c));
    return widget('Devices per network', rows.length ? `<ul class="bars">${rows.map(([n, c]) => bar(n.name, c, c / max)).join('')}</ul>` : '<p class="hint">No device has a network yet.</p>');
  }
  function claimedWidget(myDev) {
    const list = myDev.filter((d) => d.claimedTime).sort((a, b) => b.claimedTime.localeCompare(a.claimedTime)).slice(0, 5);
    return widget('Recently claimed', list.length ? deviceList(list, (d) => `<span class="muted num">${esc(d.claimedTime)}</span>`) : '<p class="hint">Nothing claimed yet.</p>');
  }

  /* ---------- search + bulk edit ---------- */
  function searchView() {
    const u = user();
    const f = state.filters;
    const sel = (key, label, pairs) => `<select data-filter="${key}" id="filter-${key}" aria-label="${label}"><option value="">${label}: any</option>${pairs.map(([v, l]) => `<option value="${esc(v)}"${f[key] === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const pairs = (list, label) => list.map((x) => [x.id, label ? label(x) : x.name]);
    const filters = [
      sel('site', 'Site', pairs(SB.sites)),
      sel('room', 'Room', pairs(SB.rooms, (r) => `${nameOf(SB.sites, r.siteId)} · ${r.name}`)),
      sel('project', 'Project', pairs(SB.projects).concat([['none', 'No project']])),
      sel('center', 'Center', pairs(SB.centers)),
      sel('tag', 'Tag', pairs(SB.tags)),
      sel('network', 'Network', pairs(SB.networks)),
      sel('kind', 'Kind', Object.values(ObjectKind).map((k) => [k, kindLabel(k)])),
      sel('model', 'Model', pairs(SB.hardwareModels, modelLabel)),
      sel('placement', 'Placement', Object.entries(placementLabel)),
      sel('connected', 'Connected', [['yes', 'Has connections'], ['no', 'No connections']]),
    ].join('');
    return `<div class="work-head"><div><p class="eyebrow">Devices, switches and PDUs you can see</p><h1>Search</h1></div>
      <div class="head-actions">${R.canCreate(u, 'device') ? btn('new-device', '+ Device', '', 'primary') : ''}</div></div>
      <div class="filters"><input class="q" id="filter-q" type="search" data-filter="q" value="${esc(f.q)}" placeholder="Name, description, IP, MAC, tag, network or Mandalab ID" aria-label="Search">${filters}</div>
      <div id="results">${resultsHtml()}</div>`;
  }

  function matches(o, f) {
    const room = R.roomOf(o);
    const ports = o.ports || [];
    if (f.site && (!room || room.siteId !== f.site)) return false;
    if (f.room && (!room || room.id !== f.room)) return false;
    if (f.project && (f.project === 'none' ? !!o.projectId : o.projectId !== f.project)) return false;
    if (f.center && !(o.centers || []).includes(f.center)) return false;
    if (f.tag && !(o.tags || []).includes(f.tag)) return false;
    if (f.network && !ports.some((p) => p.networkId === f.network)) return false;
    if (f.kind && o.kind !== f.kind) return false;
    if (f.model && o.modelId !== f.model) return false;
    if (f.placement && R.placementOf(o) !== f.placement) return false;
    if (f.connected && (R.connectionCount(o) > 0) !== (f.connected === 'yes')) return false;
    const q = f.q.trim().toLowerCase();
    if (!q) return true;
    const hay = [o.name, o.description, o.mandalabId, o.ip, o.mac]
      .concat(ports.map((p) => p.mac), ports.map((p) => p.networkId && nameOf(SB.networks, p.networkId)), (o.tags || []).map((t) => nameOf(SB.tags, t)));
    return hay.filter(Boolean).join(' ').toLowerCase().includes(q);
  }
  /* Restricted items never show up here: your API's search leaves them out. */
  const searchResults = (u) => SB.objects.filter((o) => R.isVisible(u, o) && matches(o, state.filters));

  function shareQuery() {
    const params = new URLSearchParams();
    Object.entries(state.filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    const s = params.toString();
    return s ? `?${s}` : '';
  }

  function resultsHtml() {
    const u = user();
    const list = searchResults(u);
    const ids = new Set(list.map((o) => o.id));
    [...state.selected].forEach((id) => { if (!ids.has(id)) state.selected.delete(id); });
    const editable = list.filter((o) => o.kind === ObjectKind.Device && R.canEdit(u, o));
    const allOn = editable.length > 0 && editable.every((o) => state.selected.has(o.id));
    const n = state.selected.size;
    const rows = list.map((o) => searchRow(o, u)).join('') || '<tr><td colspan="9" class="muted">Nothing matches these filters.</td></tr>';
    const head = [`<input type="checkbox" id="select-all" data-change="select-all" aria-label="Select every device you can edit"${allOn ? ' checked' : ''}${editable.length ? '' : ' disabled'}>`, 'Name', 'Kind', 'Model', 'Project', 'Placement', 'Where', 'Networks', 'Tags'];
    return `<div class="share"><span class="muted">${plural(list.length, 'result')} · link to this search</span><code id="share-link">/search${esc(shareQuery())}</code>${btn('copy-link', 'Copy link', '', 'sm')}</div>
      ${table(head, rows)}
      ${n ? `<div class="bulkbar"><span>${plural(n, 'device')} selected</span><span class="tools">${btn('bulk-edit', 'Bulk edit…', '', 'sm')}${btn('clear-selection', 'Clear', '', 'sm')}</span></div>` : ''}`;
  }

  function searchRow(o, u) {
    const isDevice = o.kind === ObjectKind.Device;
    const can = isDevice && R.canEdit(u, o);
    const on = state.selected.has(o.id);
    const pl = R.placementOf(o);
    const nets = [...new Set((o.ports || []).map((p) => p.networkId).filter(Boolean))].map((id) => nameOf(SB.networks, id));
    const box = isDevice ? `<input type="checkbox" data-change="select-row" data-id="${esc(o.id)}" aria-label="Select ${esc(o.name)}"${on ? ' checked' : ''}${can ? '' : ' disabled title="View only"'}>` : '';
    return `<tr${on ? ' class="sel"' : ''}><td>${box}</td><td>${openLink(o)}</td><td>${esc(kindLabel(o.kind))}</td><td>${esc(modelLabel(R.modelOf(o)))}</td>
      <td>${o.projectId ? esc(nameOf(SB.projects, o.projectId)) : '<span class="muted">—</span>'}</td>
      <td><span class="chip pl-${pl}">${placementLabel[pl]}</span></td><td>${esc(whereText(o))}</td>
      <td>${esc(nets.join(', ') || '—')}</td><td>${esc(names(SB.tags, o.tags))}</td></tr>`;
  }

  /* ---------- hardware models: one catalog for devices, switches and PDUs ---------- */
  function modelsView() {
    const u = user();
    const inUse = (m) => SB.objects.filter((o) => o.modelId === m.id).length;
    const rows = SB.hardwareModels.map((m) => `<tr><td>${esc(m.manufacturer)}</td><td class="mono">${esc(m.model)}</td><td>${esc(kindLabel(m.kind))}</td>
      <td class="num">${m.uHeight}U</td><td>${m.isFullDepth ? 'Yes' : 'No'}</td>
      <td class="num">${m.kind === ObjectKind.Pdu ? `${m.outletCount} outlets` : `${m.portCount || 0} ports`}</td><td class="num">${inUse(m)}</td>
      <td>${m.kind === ObjectKind.Device && R.canCreate(u, 'device') ? btn('new-device', 'New device', `data-model="${esc(m.id)}"`, 'sm') : ''}</td></tr>`).join('');
    return `<div class="work-head"><div><p class="eyebrow">Catalog</p><h1>Hardware models</h1></div>
      <div class="head-actions">${R.canCreate(u, 'hardwareModel') ? btn('new-model', '+ Hardware model', '', 'primary') : ''}</div></div>
      <p class="hint">One catalog for devices, switches and PDUs. A model sets the height, the depth and how many ports or outlets a new item gets.</p>
      ${table(['Make', 'Model', 'Used for', 'Height', 'Full depth', 'Ports', 'In use', ''], rows)}`;
  }

  /* ---------- permissions (Admin on at least one project; your API stores and checks them) ---------- */
  const ACCESS_KIND = { User: 'User', LdapGroup: 'LDAP group' };
  const GRANTABLE_ROLES = [Role.Viewer, Role.Developer, Role.Admin];
  const accessList = (projectId) => SB.projectAccess[projectId] || (SB.projectAccess[projectId] = []);
  const isMe = (a) => a.objectType === 'User' && a.objectName === user().id;

  function accessView() {
    const projects = R.accessProjects(user());
    if (!projects.some((p) => p.id === state.accessProjectId)) state.accessProjectId = projects[0].id;
    const project = R.byId(SB.projects, state.accessProjectId);
    const rows = accessList(project.id).map((a) => `<tr><td class="mono">${esc(a.objectName)}${isMe(a) ? ' <span class="chip">you</span>' : ''}</td>
      <td>${esc(ACCESS_KIND[a.objectType] || a.objectType)}</td><td>${RoleName[a.role]}</td>
      <td>${btn('remove-access', 'Remove', `data-id="${esc(a.id)}"${isMe(a) ? ' disabled title="Ask another Admin to remove you."' : ''}`, 'sm danger')}</td></tr>`).join('');
    const seg = projects.length > 1
      ? `<div class="seg" role="group" aria-label="Project">${projects.map((p) => `<button class="seg-btn${p.id === project.id ? ' on' : ''}" data-action="access-project" data-id="${esc(p.id)}" type="button">${esc(p.name)}</button>`).join('')}</div>`
      : '';
    return `<div class="work-head"><div><p class="eyebrow">Projects you admin</p><h1>Permissions</h1></div>
      <div class="head-actions">${seg}${btn('new-access', '+ Add user or group', '', 'primary')}</div></div>
      <p class="hint">Who can use each project you're Admin on, and with which role.</p>
      <h2 class="sub">${esc(project.name)}</h2>
      ${table(['User or group', 'Kind', 'Role', ''], rows || '<tr><td colspan="4" class="muted">Nobody has access yet.</td></tr>')}
      ${bpNote('Your API saves every change and checks that the caller may make it. SimBox stores no permissions.')}`;
  }

  function accessModal() {
    const project = R.byId(SB.projects, state.accessProjectId);
    openModal(`Give access to ${project.name}`, `<form class="form" data-submit="access" data-id="${esc(project.id)}">
      <label>User name or LDAP group<input name="objectName" maxlength="100" placeholder="dana.r or lab-atlas-devs" autocomplete="off"></label>
      <div class="row2"><label>Kind<select name="objectType">${Object.entries(ACCESS_KIND).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>
        <label>Role<select name="role">${GRANTABLE_ROLES.map((r) => `<option value="${r}"${r === Role.Developer ? ' selected' : ''}>${RoleName[r]}</option>`).join('')}</select></label></div>
      <p class="callout">Viewer sees the project's devices. Developer can also create, edit and move them. Admin can also manage this list.</p>
      ${formFoot('Add')}</form>`);
  }

  function removeAccess(id) {
    const pid = state.accessProjectId;
    const list = accessList(pid);
    const i = list.findIndex((a) => a.id === id);
    if (i < 0 || isMe(list[i])) return;
    const a = list[i];
    const err = call('yours', 'DELETE', `/projects/${pid}/permissions/${a.id}`);
    if (err) { toastApiError(`Couldn't remove ${a.objectName}`, err); return; }
    list.splice(i, 1);
    render();
    toast(`${a.objectName} no longer has access to ${nameOf(SB.projects, pid)}.`, {
      undo: () => {
        const again = call('yours', 'POST', `/projects/${pid}/permissions`, { objectName: a.objectName, objectType: a.objectType, role: a.role });
        if (again) { toastApiError("Couldn't undo", again); return; }
        list.splice(Math.min(i, list.length), 0, a);
        toast('Access restored.');
        render();
      },
    });
  }

  /* ---------- admin (same endpoints as everywhere else) ---------- */
  function adminView() {
    const spaceRows = SB.rackSpace.map((s) => `<tr><td>${esc(nameOf(SB.racks, s.rackId))}</td><td class="num">${range(s.startU, s.height)}</td>
      <td>${esc(nameOf(SB.projects, s.projectId))}</td><td>${esc(s.note || '—')}</td>
      <td><span class="tools">${btn('edit-space', 'Edit', `data-id="${esc(s.id)}"`, 'sm')}${btn('delete-space', 'Delete', `data-id="${esc(s.id)}"`, 'sm danger')}</span></td></tr>`).join('');
    const roomRows = SB.rooms.map((r) => {
      const empty = R.roomIsEmpty(r.id);
      return `<tr><td>${esc(r.name)}</td><td>${esc(nameOf(SB.sites, r.siteId))}</td><td>${roomBadge(r.roomType)}</td>
        <td class="num">${SB.racks.filter((k) => k.roomId === r.id).length}</td><td class="num">${SB.objects.filter((o) => o.roomId === r.id).length}</td>
        <td>${btn('delete-room', 'Delete', `data-id="${esc(r.id)}"${empty ? '' : ' disabled title="Only empty rooms can be deleted"'}`, 'sm danger')}</td></tr>`;
    }).join('');
    const rackRows = SB.racks.map((k) => {
      const empty = R.rackIsEmpty(k.id);
      return `<tr><td>${esc(k.name)}</td><td>${esc(nameOf(SB.rooms, k.roomId))}</td><td class="num">${k.uHeight}U</td>
        <td class="num">${SB.elevations.filter((e) => e.rackId === k.id).length}</td>
        <td>${btn('delete-rack', 'Delete', `data-id="${esc(k.id)}"${empty ? '' : ' disabled title="Only empty racks can be deleted"'}`, 'sm danger')}</td></tr>`;
    }).join('');
    return `<div class="work-head"><div><p class="eyebrow">Lab setup</p><h1>Admin</h1></div>
      <div class="head-actions">${btn('new-site', '+ Site')}${btn('new-room', '+ Room')}${btn('new-rack', '+ Rack')}${btn('new-space', '+ Rack space', '', 'primary')}</div></div>
      <p class="hint">The only screen that shows which project owns rack space.</p>
      <h2 class="sub">Rack space</h2>${table(['Rack', 'Range', 'Project', 'Note', ''], spaceRows || '<tr><td colspan="5" class="muted">No rack space is owned yet.</td></tr>')}
      <h2 class="sub">Rooms</h2>${table(['Room', 'Site', 'Type', 'Racks', 'Office switches', ''], roomRows)}
      <h2 class="sub">Racks</h2>${table(['Rack', 'Room', 'Height', 'Items', ''], rackRows)}`;
  }

  /* ---------- detail drawer ---------- */
  function renderDrawer() {
    const el = $('#drawer');
    let html = '';
    if (state.drawer) {
      const o = R.obj(state.drawer.id);
      if (o && R.isVisible(user(), o)) html = kindRegistry[o.kind].drawer(o);
    }
    if (!html) state.drawer = null;
    el.innerHTML = html;
    el.hidden = !html;
    document.body.classList.toggle('has-drawer', !!html);
  }
  const tagChips = (ids) => (ids && ids.length ? ids.map((id) => `<span class="chip">${esc(nameOf(SB.tags, id))}</span>`).join(' ') : '—');
  function placeActions(o) {
    const e = R.elevationOf(o.id);
    return e
      ? btn('move-form', 'Move…', `data-id="${esc(o.id)}"`, 'sm') + btn('unrack', 'Take out of rack', `data-id="${esc(o.id)}"`, 'sm')
      : btn('place', 'Put in a rack', `data-id="${esc(o.id)}"`, 'sm');
  }

  function deviceDrawer(d) {
    const u = user();
    const can = R.canEdit(u, d);
    const pl = R.placementOf(d);
    const acts = can
      ? btn('edit-item', 'Edit', `data-id="${esc(d.id)}"`, 'sm') + (pl === 'office' ? '' : placeActions(d))
      : '<span class="hint">View only.</span>';
    const ports = d.ports.map((p) => {
      const sw = p.conn ? R.obj(p.conn.switchId) : null;
      const link = sw ? `${openLink(sw)} · ${p.conn.port}` : '<span class="muted">—</span>';
      const act = !can ? '' : p.conn
        ? btn('disconnect-port', 'Unplug', `data-id="${esc(d.id)}" data-n="${p.n}"`, 'sm')
        : btn('connect-port', 'Connect…', `data-id="${esc(d.id)}" data-n="${p.n}"`, 'sm');
      return `<tr><td class="num">${p.n}</td><td class="mono">${esc(p.name)}</td><td>${esc(nameOf(SB.networks, p.networkId))}</td><td class="mono">${esc(p.mac || '—')}</td><td>${link}</td><td>${act}</td></tr>`;
    }).join('') || '<tr><td colspan="6" class="muted">No ports.</td></tr>';
    const power = d.outlets.length
      ? `<ul class="plain">${d.outlets.map((x) => `<li>${openLink(R.obj(x.pduId))} · outlet ${x.outlet}</li>`).join('')}</ul>`
      : '<p class="hint">Not powered from a PDU.</p>';
    const serial = d.serial
      ? `<p>${openLink(R.obj(d.serial.switchId))} · port ${d.serial.port} · ${d.serial.speed} baud</p>`
      : '<p class="hint">No serial console.</p>';
    return drawerHead(kindLabel(d.kind), d.name)
      + `<div class="dr-actions">${acts}</div>`
      + meta([
        ['Hardware model', esc(modelLabel(R.modelOf(d))), true],
        ['Placement', `<span class="chip pl-${pl}">${placementLabel[pl]}</span>`],
        ['Where', esc(whereText(d))],
        ['Project', d.projectId ? esc(nameOf(SB.projects, d.projectId)) : 'No project'],
        ['Owner', `<span class="mono">${esc(d.creator || '—')}</span>`],
        ['Centers', esc(names(SB.centers, d.centers))],
        ['Tags', tagChips(d.tags)],
        ['Size', `${R.heightOf(d)}U${R.isFullDepth(d) ? ', full depth' : ', half depth'}`],
        ['Connections', String(R.connectionCount(d))],
        ['Claimed', esc(d.claimedTime || '—')],
        ['Mandalab ID', `<span class="mono">${esc(d.mandalabId || '—')}</span>`],
      ])
      + (d.description ? `<p class="desc">${esc(d.description)}</p>` : '')
      + `<section><h3 class="sub">Ports</h3>${table(['#', 'Port', 'Network', 'MAC annotation', 'Switch · port', ''], ports)}</section>`
      + `<section><h3 class="sub">Power</h3>${power}</section>`
      + `<section><h3 class="sub">Serial</h3>${serial}</section>`;
  }

  function portCell(p) {
    const sfp = p.type === 'sfp' ? ' sfp' : '';
    if (!p.link) return `<span class="port${sfp}" title="Port ${p.n} · ${p.type.toUpperCase()} · free">${p.n}</span>`;
    const v = viewable(user(), p.link.device);
    if (v.access === 'restricted') return `<span class="port restricted${sfp}" title="Port ${p.n} · Restricted · ${esc(restrictedText(v.data))}">${p.n}</span>`;
    const far = p.link.port ? ` ${p.link.port.name}` : '';
    return `<button class="port on${sfp}" data-action="open" data-id="${esc(v.data.id)}" type="button" title="Port ${p.n} → ${esc(v.data.name)}${esc(far)}">${p.n}</button>`;
  }

  function switchDrawer(sw) {
    const u = user();
    const can = R.canEdit(u, sw);
    const ports = R.switchPorts(sw);
    const used = ports.filter((p) => p.link);
    const isOffice = sw.kind === ObjectKind.OfficeSwitch;
    const isSerial = sw.kind === ObjectKind.SerialSwitch;
    let acts = '<span class="hint">View only.</span>';
    if (can) {
      acts = btn('edit-item', 'Edit', `data-id="${esc(sw.id)}"`, 'sm') + (isOffice
        ? btn('move-office', 'Move to room…', `data-id="${esc(sw.id)}"`, 'sm') + (used.length ? btn('disconnect-all', 'Disconnect all devices', `data-id="${esc(sw.id)}"`, 'sm danger') : '')
        : placeActions(sw));
    }
    const rows = used.map((p) => {
      const v = viewable(u, p.link.device);
      if (v.access === 'restricted') return `<tr><td class="num">${p.n}</td><td colspan="3"><span class="restricted-tag">Restricted · ${esc(restrictedText(v.data))}</span></td></tr>`;
      const devPort = isSerial ? `console · ${p.link.speed} baud` : p.link.port.name;
      const net = isSerial ? '—' : nameOf(SB.networks, p.link.port.networkId);
      return `<tr><td class="num">${p.n}</td><td>${openLink(v.data)}</td><td class="mono">${esc(devPort)}</td><td>${esc(net)}</td></tr>`;
    }).join('');
    const info = [
      ['Hardware model', esc(modelLabel(R.modelOf(sw))), true],
      ['Where', esc(whereText(sw))],
      ['Ports in use', `${used.length} of ${ports.length}`],
      ['Tags', tagChips(sw.tags)],
    ];
    if (sw.ip) info.push(['IP', `<span class="mono">${esc(sw.ip)}</span>`]);
    if (sw.mac) info.push(['MAC', `<span class="mono">${esc(sw.mac)}</span>`]);
    if (isOffice) info.push(['Owner', `<span class="mono">${esc(sw.owner || '—')}</span>`], ['Centers', esc(names(SB.centers, sw.centers))]);
    if (sw.mandalabId) info.push(['Mandalab ID', `<span class="mono">${esc(sw.mandalabId)}</span>`]);
    return drawerHead(kindLabel(sw.kind), sw.name)
      + `<div class="dr-actions">${acts}</div>` + meta(info)
      + `<section><h3 class="sub">Ports</h3><p class="hint">Odd ports on top, even below. Hatched means a device you can't see.</p>
        <div class="faceplate"><div class="ports">${ports.map(portCell).join('')}</div></div></section>`
      + `<section><h3 class="sub">Port map</h3>${used.length ? table(['Port', 'Device', 'Device port', 'Network'], rows) : '<p class="hint">Nothing connected.</p>'}</section>`;
  }

  function pduDrawer(pdu) {
    const u = user();
    const can = R.canEdit(u, pdu);
    const outs = R.pduOutlets(pdu);
    const used = outs.filter((x) => x.device);
    const acts = can ? placeActions(pdu) : '<span class="hint">View only.</span>';
    const cell = (x) => {
      if (!x.device) return `<span class="port" title="Outlet ${x.n} · free">${x.n}</span>`;
      const v = viewable(u, x.device);
      if (v.access === 'restricted') return `<span class="port restricted" title="Outlet ${x.n} · Restricted · ${esc(restrictedText(v.data))}">${x.n}</span>`;
      return `<button class="port on" data-action="open" data-id="${esc(v.data.id)}" type="button" title="Outlet ${x.n} → ${esc(v.data.name)}">${x.n}</button>`;
    };
    const rows = used.map((x) => {
      const v = viewable(u, x.device);
      return `<tr><td class="num">${x.n}</td><td>${v.access === 'full' ? openLink(v.data) : `<span class="restricted-tag">Restricted · ${esc(restrictedText(v.data))}</span>`}</td></tr>`;
    }).join('');
    return drawerHead('PDU', pdu.name)
      + `<div class="dr-actions">${acts}</div>`
      + meta([['Hardware model', esc(modelLabel(R.modelOf(pdu))), true], ['Where', esc(whereText(pdu))], ['Outlets in use', `${used.length} of ${outs.length}`], ['Mandalab ID', `<span class="mono">${esc(pdu.mandalabId || '—')}</span>`]])
      + `<section><h3 class="sub">Outlets</h3><div class="faceplate k-pdu-plate"><div class="ports">${outs.map(cell).join('')}</div></div></section>`
      + `<section><h3 class="sub">Outlet map</h3>${used.length ? table(['Outlet', 'Device'], rows) : '<p class="hint">Nothing plugged in.</p>'}</section>`;
  }

  /* ---------- API log (blueprint tool) ---------- */
  function openLog(highlight) {
    const rows = state.apiLog.map((l) => {
      const bad = l.status === 0 || l.status >= 400;
      return `<li id="log-${esc(l.id)}"${l.id === highlight ? ' class="hl"' : ''}><span class="t">${esc(l.at)}</span><span class="m">${esc(l.method)}</span> <b>${l.service === 'simbox' ? 'SimBox API' : 'Your API'}</b>
        <span class="chip ${bad ? 'st-bad' : 'st-ok'}">${l.status}${l.code ? ` ${esc(l.code)}` : ''}</span>
        <div class="mono">${esc(l.path)}</div><div class="hint mono">${esc(l.id)}</div>${l.body ? `<pre>${esc(JSON.stringify(l.body, null, 1))}</pre>` : ''}</li>`;
    }).join('');
    openModal('API calls', `<p class="hint">Every write this prototype makes, and every failed call. SimBox API owns rooms, racks, rack positions, rack space and hardware models. Everything else goes to your API.</p>
      ${rows ? `<ul class="log">${rows}</ul>` : '<p class="hint">Nothing yet. Move a device or create something.</p>'}
      <div class="form-foot"><button class="btn primary" data-action="close-modal" type="button">Close</button></div>`);
    const el = highlight ? document.getElementById(`log-${highlight}`) : null;
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' });
  }

  /* ---------- tags: pick existing ones or add new ones; new tags are created in your API on save ---------- */
  const tagBox = (value, label, on, isNew) => `<label><input type="checkbox" name="tags" value="${esc(value)}"${on ? ' checked' : ''}> ${esc(label)}${isNew ? ' <span class="chip new">new</span>' : ''}</label>`;
  const tagPicker = (selected) => `<fieldset class="tag-picker"><legend>Tags</legend>
    <div class="tag-boxes" id="tag-boxes">${SB.tags.map((t) => tagBox(t.id, t.name, selected.includes(t.id))).join('')}</div>
    <div class="tag-new"><input id="new-tag" maxlength="40" placeholder="New tag" aria-label="New tag name" autocomplete="off">${btn('add-tag', 'Add tag', '', 'sm')}</div></fieldset>`;
  const findTag = (name) => SB.tags.find((t) => t.name.toLowerCase() === name.toLowerCase());

  function addTagFromInput() {
    const input = $('#new-tag');
    const name = input ? input.value.trim() : '';
    if (!name) return;
    const known = findTag(name);
    const value = known ? known.id : `new:${name}`;
    const boxes = [...document.querySelectorAll('#tag-boxes input[name="tags"]')];
    const box = boxes.find((b) => b.value === value || b.value.toLowerCase() === `new:${name.toLowerCase()}`);
    if (box) box.checked = true;
    else $('#tag-boxes').insertAdjacentHTML('beforeend', tagBox(value, name, true, true));
    input.value = '';
    input.focus();
  }
  /* Returns { ids } or { error }. */
  function resolveTags(values) {
    const ids = [];
    for (const v of values) {
      if (!v.startsWith('new:')) { ids.push(v); continue; }
      const name = v.slice(4);
      const known = findTag(name);
      if (known) { ids.push(known.id); continue; }
      const error = call('yours', 'POST', '/tags', { name });
      if (error) return { error };
      const tag = { id: uid('g'), name };
      SB.tags.push(tag);
      ids.push(tag.id);
    }
    return { ids: [...new Set(ids)] };
  }

  /* ---------- create and edit forms ---------- */
  function deviceModal(presetModel) {
    const u = user();
    const projects = R.projectsForNewDevice(u);
    const models = SB.hardwareModels.filter((m) => m.kind === ObjectKind.Device);
    openModal('New device', `<form class="form" data-submit="device">
      <label>Name<input name="name" maxlength="100" placeholder="sim-atlas-12"></label>
      <fieldset><legend>Start from</legend>
        <label><input type="radio" name="mode" value="model" data-change="device-mode" checked> A hardware model</label>
        <label><input type="radio" name="mode" value="scratch" data-change="device-mode"> Scratch</label></fieldset>
      <label data-mode="model">Hardware model<select name="modelId">${options(models, presetModel || null, modelLabel)}</select></label>
      <div class="row2" data-mode="scratch" hidden><label>Height (U)<input type="number" name="uHeight" min="1" max="10" value="1"></label><label>Ports<input type="number" name="portCount" min="0" max="64" value="1"></label></div>
      <div class="row2"><label>Project<select name="projectId">${options(projects, projects[0] && projects[0].id)}<option value="">No project</option></select></label>
        <label>Center<select name="center"><option value="">None</option>${options(SB.centers)}</select></label></div>
      <label>Description<input name="description" maxlength="500" placeholder="Taken from the model when empty"></label>
      <p class="hint">New devices wait in Floating devices until you put them in a rack.</p>
      ${formFoot('Create device')}</form>`);
  }

  function editItemModal(o) {
    const isDevice = o.kind === ObjectKind.Device;
    const boxes = (list, name, on) => list.map((x) => `<label><input type="checkbox" name="${name}" value="${esc(x.id)}"${on.includes(x.id) ? ' checked' : ''}> ${esc(x.name)}</label>`).join('');
    const projects = R.projectsForNewDevice(user());
    openModal(`Edit ${o.name}`, `<form class="form" data-submit="edit-item" data-id="${esc(o.id)}">
      <label>Name<input name="name" value="${esc(o.name)}" maxlength="100"></label>
      ${isDevice ? `<label>Description<textarea name="description" rows="2" maxlength="500">${esc(o.description)}</textarea></label>
        <label>Project<select name="projectId">${options(projects, o.projectId)}<option value=""${o.projectId ? '' : ' selected'}>No project</option></select></label>` : ''}
      ${tagPicker(o.tags || [])}
      ${o.centers ? `<fieldset><legend>Centers</legend>${boxes(SB.centers, 'centers', o.centers)}</fieldset>` : ''}
      ${formFoot('Save')}</form>`);
  }

  function moveModal(o) {
    const e = R.elevationOf(o.id);
    const racks = SB.racks.filter((k) => R.creationRules.rack.roomTypes.includes(R.byId(SB.rooms, k.roomId).roomType));
    const side = R.heightOf(o) === 0;
    const pos = side
      ? '<p class="hint">0U: it mounts on the side strip.</p>'
      : `<div class="row2"><label>Lowest U<input type="number" name="u" min="1" max="60" value="${e && e.u ? e.u : 1}"></label>
         <label>Face<select name="face"><option value="front">Front</option><option value="rear"${e && e.face === RackFace.Rear ? ' selected' : ''}>Rear</option></select></label></div>`;
    const now = whereText(o);
    openModal(`${e ? 'Move' : 'Put in a rack:'} ${o.name}`, `<form class="form" data-submit="move" data-id="${esc(o.id)}">
      <p class="callout">Now: ${esc(now === '—' ? 'not in a rack' : now)}.</p>
      <label>Rack<select name="rackId">${options(racks, e ? e.rackId : (racks.find((k) => k.roomId === state.roomId) || {}).id, rackOptionLabel)}</select></label>
      ${pos}${formFoot(e ? 'Move' : 'Put in rack')}</form>`);
  }

  function connectModal(d, n) {
    const port = d.ports.find((p) => p.n === n);
    const sws = switchesFor(d);
    if (!sws.length) { toast('There is no switch in this room to connect to.', { bad: true }); return; }
    const note = R.placementOf(d) === 'floating'
      ? 'Floating devices can only connect to an office switch. This makes it an office device.'
      : 'Only switches in the same room are listed.';
    openModal(`Connect ${d.name} ${port.name}`, `<form class="form" data-submit="connect" data-id="${esc(d.id)}" data-n="${n}">
      <p class="callout">${esc(note)}</p>
      <label>Switch<select name="switchId" data-change="connect-switch">${options(sws, null, (s) => `${s.name} · ${kindLabel(s.kind)} · ${nameOf(SB.rooms, (R.roomOf(s) || {}).id)}`)}</select></label>
      <div class="row2"><label>Switch port<select name="port" id="connect-port-list">${freePortOptions(sws[0])}</select></label>
        <label>Network<select name="networkId"><option value="">None</option>${options(SB.networks, port.networkId)}</select></label></div>
      ${formFoot('Connect')}</form>`);
  }

  function officeMoveModal(sw) {
    const n = connectedDevices(sw).length;
    const rooms = SB.rooms.filter((r) => R.creationRules.officeSwitch.roomTypes.includes(r.roomType) && r.id !== sw.roomId);
    if (!rooms.length) { toast('There is no other office or storage room to move it to.', { bad: true }); return; }
    const buttons = n
      ? `<button class="btn danger" type="submit" value="disconnectFirst">Disconnect all, move switch alone</button><button class="btn primary" type="submit" value="withDevices">Move with its ${plural(n, 'device')}</button>`
      : '<button class="btn primary" type="submit" value="withDevices">Move switch</button>';
    openModal(`Move ${sw.name}`, `<form class="form" data-submit="office-move" data-id="${esc(sw.id)}">
      <label>To room<select name="roomId">${options(rooms, null, roomOptionLabel)}</select></label>
      ${n ? `<p class="callout">${plural(n, 'device')} ${n === 1 ? 'is' : 'are'} plugged into this switch. They can move with it, or you can unplug them all and move the switch alone.</p>` : ''}
      <div class="form-msg"></div>
      <div class="form-foot"><button class="btn" data-action="close-modal" type="button">Cancel</button>${buttons}</div></form>`);
  }

  function spaceModal(s) {
    openModal(s ? 'Edit rack space' : 'New rack space', `<form class="form" data-submit="space" data-id="${s ? esc(s.id) : ''}">
      <label>Rack<select name="rackId">${options(SB.racks, s && s.rackId, rackOptionLabel)}</select></label>
      <div class="row2"><label>From U<input type="number" name="startU" min="1" max="60" value="${s ? s.startU : 1}"></label>
        <label>Height (U)<input type="number" name="height" min="1" max="60" value="${s ? s.height : 4}"></label></div>
      <label>Project<select name="projectId">${options(SB.projects, s && s.projectId)}</select></label>
      <label>Note<input name="note" maxlength="200" value="${esc(s ? s.note : '')}"></label>
      <p class="callout">Only this form shows the project. Everyone else sees "Your project's space" or "Reserved".</p>
      ${formFoot('Save')}</form>`);
  }

  function toggleInfraKind(kind) {
    const side = kind === ObjectKind.Pdu;
    $('#infra-pos').hidden = side;
    $('#infra-side').hidden = !side;
  }

  /* ---------- click actions ---------- */
  const byData = (el) => R.obj(el.dataset.id);
  function copyText(text, okMsg, onBlocked) {
    try { navigator.clipboard.writeText(text).then(() => toast(okMsg), onBlocked); } catch (_) { onBlocked(); }
  }
  const actions = {
    tab(el) {
      const tab = el.dataset.tab;
      $('#proto').hidden = tab !== 'proto';
      $('#plan').hidden = tab !== 'plan';
      document.querySelectorAll('[data-action="tab"]').forEach((b) => { const on = b.dataset.tab === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
      $('#demo-tools').hidden = tab !== 'proto';
    },
    scheme(el) { setScheme(el.dataset.scheme, true); },
    'toggle-nav'() { state.navCollapsed = !state.navCollapsed; store.set(NAV_KEY, state.navCollapsed ? '1' : '0'); applyNav(); },
    'sign-out'() { call('yours', 'POST', '/auth/logout'); showLogin("You're signed out."); },
    view(el) {
      if (isPhone()) state.navCollapsed = true; // the open menu covers the page on phones
      goTo(el.dataset.view);
    },
    'retry-view'() { goTo(state.view); },
    site(el) { state.siteId = el.dataset.id; state.roomId = null; render(); },
    room(el) { state.roomId = el.dataset.id; render(); },
    face(el) { state.face = el.dataset.face; render(); },
    open(el) { state.drawer = { id: el.dataset.id }; renderDrawer(); },
    'close-drawer'() { state.drawer = null; renderDrawer(); },
    log: () => openLog(null),
    'hide-tips'() { state.tips = false; render(); },
    'close-modal': () => closeModal(),
    reset() {
      Object.assign(SB, JSON.parse(INITIAL));
      Object.assign(state, { view: 'sites', viewError: null, siteId: 's1', roomId: 'r1', face: RackFace.Front, drawer: null, tips: true, carry: null, accessProjectId: null, apiLog: [], failNext: '', filters: Object.assign({}, EMPTY_FILTERS) });
      state.selected.clear();
      closeModal();
      render();
      toast('Demo data is back to the start.');
    },
    'copy-error'(el) { copyText(el.dataset.text, 'Details copied.', () => toast('Copying is blocked here. Select the details and copy them.')); },
    'copy-link'() {
      copyText(`/search${shareQuery()}`, 'Link copied.', () => {
        const code = $('#share-link');
        if (code) { const r = document.createRange(); r.selectNodeContents(code); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
        toast('Copying is blocked here. The link is selected, so press Ctrl+C or Cmd+C.');
      });
    },

    'new-site': () => openModal('New site', `<form class="form" data-submit="site"><label>Name<input name="name" maxlength="100" placeholder="Jerusalem Lab"></label>${formFoot('Create site')}</form>`),
    'new-room'() {
      const types = R.allowedRoomTypes(user());
      openModal('New room', `<form class="form" data-submit="room">
        <label>Site<select name="siteId">${options(SB.sites, state.siteId)}</select></label>
        <div class="row2"><label>Name<input name="name" maxlength="100" placeholder="Office 4F"></label>
          <label>Type<select name="roomType">${types.map((t) => `<option value="${t}">${roomTypeLabel[t]}</option>`).join('')}</select></label></div>
        ${formFoot('Create room')}</form>`);
    },
    'new-rack'() {
      const rooms = SB.rooms.filter((r) => R.creationRules.rack.roomTypes.includes(r.roomType));
      const pre = rooms.some((r) => r.id === state.roomId) ? state.roomId : rooms[0] && rooms[0].id;
      openModal('New rack', `<form class="form" data-submit="rack">
        <label>Room<select name="roomId">${options(rooms, pre, roomOptionLabel)}</select></label>
        <div class="row2"><label>Name<input name="name" maxlength="100" placeholder="R03"></label>
          <label>Height (U)<input type="number" name="uHeight" min="1" max="60" value="42"></label></div>
        <label>Description<input name="description" maxlength="500"></label>
        ${formFoot('Create rack')}</form>`);
    },
    'new-infra'() {
      const u = user();
      const kinds = [ObjectKind.DcSwitch, ObjectKind.SerialSwitch, ObjectKind.Pdu].filter((k) => R.canCreate(u, k));
      const racks = SB.racks.filter((k) => k.roomId === state.roomId);
      openModal('New switch or PDU', `<form class="form" data-submit="infra">
        <div class="row2"><label>Kind<select name="kind" data-change="infra-kind">${kinds.map((k) => `<option value="${k}">${kindLabel(k)}</option>`).join('')}</select></label>
          <label>Hardware model<select name="modelId" id="infra-model">${modelOptions(kinds[0])}</select></label></div>
        <label>Name<input name="name" maxlength="100" placeholder="dc-sw-r03"></label>
        <label>Rack<select name="rackId">${options(racks, null, rackOptionLabel)}</select></label>
        <div class="row2" id="infra-pos"><label>Lowest U<input type="number" name="u" min="1" max="60" value="1"></label>
          <label>Face<select name="face"><option value="front">Front</option><option value="rear">Rear</option></select></label></div>
        <p class="hint" id="infra-side" hidden>PDUs mount on the 0U side strip.</p>
        ${bpNote('Your API creates it with all its ports or outlets. SimBox records where it sits.')}
        ${formFoot('Create')}</form>`);
      toggleInfraKind(kinds[0]);
    },
    'new-office-switch'() {
      const rooms = SB.rooms.filter((r) => R.creationRules.officeSwitch.roomTypes.includes(r.roomType));
      const models = SB.hardwareModels.filter((m) => m.kind === ObjectKind.OfficeSwitch);
      const pre = rooms.some((r) => r.id === state.roomId) ? state.roomId : rooms[0] && rooms[0].id;
      openModal('New office switch', `<form class="form" data-submit="office-switch">
        <div class="row2"><label>Name<input name="name" maxlength="100" placeholder="mk-3f-02"></label><label>IP<input name="ip" maxlength="45" placeholder="10.60.3.3"></label></div>
        <label>Hardware model<select name="modelId">${options(models, null, modelLabel)}</select></label>
        <label>Room<select name="roomId">${options(rooms, pre, roomOptionLabel)}</select></label>
        <p class="hint">Office switches live in office or storage rooms, never in a rack.</p>
        ${bpNote('Your API creates all the ports and records you as the owner.')}
        ${formFoot('Create switch')}</form>`);
    },
    'new-device': (el) => deviceModal(el.dataset.model),
    'new-model': () => openModal('New hardware model', `<form class="form" data-submit="model">
      <div class="row2"><label>Make<input name="manufacturer" maxlength="100" placeholder="Dell"></label><label>Model<input name="model" maxlength="100" placeholder="PowerEdge R660"></label></div>
      <div class="row2"><label>Used for<select name="kind" data-change="model-kind">${Object.values(ObjectKind).map((k) => `<option value="${k}">${esc(kindLabel(k))}</option>`).join('')}</select></label>
        <label>Height (U)<input type="number" name="uHeight" min="0" max="10" value="1"></label></div>
      <div class="row2"><label id="mdl-ports">Ports<input type="number" name="portCount" min="0" max="96" value="2"></label>
        <label id="mdl-outlets" hidden>Outlets<input type="number" name="outletCount" min="0" max="96" value="24"></label>
        <fieldset><legend>Depth</legend><label><input type="checkbox" name="isFullDepth" checked> Full depth</label></fieldset></div>
      <label>Description<input name="description" maxlength="500"></label>
      ${bpNote('The "Used for" list comes from the ObjectKind enum, so a new kind shows up here on its own.')}
      ${formFoot('Add model')}</form>`),
    'new-space': () => spaceModal(null),
    'edit-space': (el) => spaceModal(R.byId(SB.rackSpace, el.dataset.id)),
    'access-project'(el) { state.accessProjectId = el.dataset.id; render(); },
    'new-access': () => accessModal(),
    'remove-access'(el) { removeAccess(el.dataset.id); },
    'add-tag': () => addTagFromInput(),

    'edit-item': (el) => editItemModal(byData(el)),
    'move-form': (el) => moveModal(byData(el)),
    place: (el) => startPlacing(byData(el)),
    'cancel-carry'() { state.carry = null; render(); },
    unrack(el) { const o = byData(el); const res = place(o, null); if (!res.ok) placeFailed(o, res); },
    'connect-port': (el) => connectModal(byData(el), Number(el.dataset.n)),
    'disconnect-port'(el) {
      const d = byData(el);
      const port = d.ports.find((p) => p.n === Number(el.dataset.n));
      const err = call('yours', 'DELETE', '/connections', { deviceId: d.id, devicePort: port.n, switchId: port.conn.switchId, switchPort: port.conn.port });
      if (err) { toastApiError(`Couldn't unplug ${port.name}`, err); return; }
      port.conn = null;
      port.connectedTime = null;
      toast(`${d.name} ${port.name} unplugged.`);
      render();
    },
    'move-office': (el) => officeMoveModal(byData(el)),
    'disconnect-all'(el) {
      const sw = byData(el);
      const n = connectedDevices(sw).length;
      openModal(`Disconnect all from ${sw.name}`, `<form class="form" data-submit="disconnect-all" data-id="${esc(sw.id)}">
        <p>${plural(n, 'device')} will lose ${n === 1 ? 'its' : 'their'} link to this switch. A device with no other link becomes floating.</p>
        ${formFoot('Disconnect all', 'danger')}</form>`);
    },

    'bulk-edit'() {
      const keep = '<option value="">Keep as is</option>';
      const devModels = SB.hardwareModels.filter((m) => m.kind === ObjectKind.Device);
      openModal(`Bulk edit ${plural(state.selected.size, 'device')}`, `<form class="form" data-submit="bulk">
        <div class="row2"><label>Add tag<input name="addTag" list="tag-options" maxlength="40" placeholder="Pick one or type a new one" autocomplete="off"></label>
          <label>Remove tag<select name="removeTag">${keep}${options(SB.tags)}</select></label></div>
        <datalist id="tag-options">${SB.tags.map((t) => `<option value="${esc(t.name)}"></option>`).join('')}</datalist>
        <div class="row2"><label>Add center<select name="addCenter">${keep}${options(SB.centers)}</select></label><label>Hardware model<select name="modelId">${keep}${options(devModels, null, modelLabel)}</select></label></div>
        <label>Project<select name="projectId">${keep}${options(R.projectsForNewDevice(user()))}<option value="none">No project</option></select></label>
        <label>Description<input name="description" maxlength="500" placeholder="Keep as is"></label>
        ${formFoot('Apply')}</form>`);
    },
    'clear-selection'() { state.selected.clear(); $('#results').innerHTML = resultsHtml(); },

    'delete-room'(el) {
      const r = R.byId(SB.rooms, el.dataset.id);
      if (!R.roomIsEmpty(r.id)) { toast('Only empty rooms can be deleted.', { bad: true }); return; }
      const err = call('simbox', 'DELETE', `/api/rooms/${r.id}`);
      if (err) { toastApiError(`Couldn't delete ${r.name}`, err); return; }
      SB.rooms.splice(SB.rooms.indexOf(r), 1);
      toast(`Room ${r.name} deleted.`);
      render();
    },
    'delete-rack'(el) {
      const k = R.byId(SB.racks, el.dataset.id);
      if (!R.rackIsEmpty(k.id)) { toast('Only empty racks can be deleted.', { bad: true }); return; }
      const err = call('simbox', 'DELETE', `/api/racks/${k.id}`);
      if (err) { toastApiError(`Couldn't delete ${k.name}`, err); return; }
      SB.racks.splice(SB.racks.indexOf(k), 1);
      for (let i = SB.rackSpace.length - 1; i >= 0; i--) if (SB.rackSpace[i].rackId === k.id) SB.rackSpace.splice(i, 1);
      toast(`Rack ${k.name} deleted, with its rack space.`);
      render();
    },
    'delete-space'(el) {
      const s = R.byId(SB.rackSpace, el.dataset.id);
      const err = call('simbox', 'DELETE', `/api/rack-space/${s.id}`);
      if (err) { toastApiError("Couldn't delete the rack space", err); return; }
      SB.rackSpace.splice(SB.rackSpace.indexOf(s), 1);
      toast(`${nameOf(SB.racks, s.rackId)} ${range(s.startU, s.height)} no longer belongs to a project.`);
      render();
    },
  };

  /* ---------- form submits: validate, call the API, change state only when it says yes ---------- */
  const required = (fd, key) => String(fd.get(key) || '').trim();
  function done(msg) { closeModal(); toast(msg); render(); }

  const submits = {
    login(f, fd) {
      const username = required(fd, 'username');
      if (!username) return formError(f, 'Enter your username.');
      if (!String(fd.get('password') || '')) return formError(f, 'Enter your password.');
      const wrong = username === SB.me.id ? null : { status: 401, code: 'BAD_CREDENTIALS', message: 'Wrong username or password.' };
      const err = call('yours', 'POST', '/auth/login', { username }, wrong);
      if (err) return formApiError(f, err, "Couldn't sign in");
      Object.assign(state, { signedIn: true, loginNotice: '', viewError: null });
      render();
    },
    site(f, fd) {
      const name = required(fd, 'name');
      if (!name) return formError(f, 'Enter a name.');
      const err = call('yours', 'POST', '/sites', { name });
      if (err) return formApiError(f, err);
      const s = { id: uid('s'), name };
      SB.sites.push(s);
      Object.assign(state, { siteId: s.id, roomId: null, view: 'sites' });
      done(`Site ${name} created.`);
    },
    room(f, fd) {
      const name = required(fd, 'name');
      const roomType = fd.get('roomType');
      if (!name) return formError(f, 'Enter a name.');
      const body = { name, siteId: fd.get('siteId'), roomType };
      const err = call('simbox', 'POST', '/api/rooms', body);
      if (err) return formApiError(f, err);
      const r = Object.assign({ id: uid('r') }, body);
      SB.rooms.push(r);
      Object.assign(state, { siteId: r.siteId, roomId: r.id, view: 'sites' });
      done(`Room ${name} created.`);
    },
    rack(f, fd) {
      const name = required(fd, 'name');
      const uHeight = parseInt(fd.get('uHeight'), 10);
      if (!name) return formError(f, 'Enter a name.');
      if (!(uHeight >= 1 && uHeight <= 60)) return formError(f, 'Height must be between 1 and 60 U.');
      const room = R.byId(SB.rooms, fd.get('roomId'));
      const body = { name, roomId: room.id, uHeight, description: required(fd, 'description') };
      const err = call('simbox', 'POST', '/api/racks', body);
      if (err) return formApiError(f, err);
      SB.racks.push(Object.assign({ id: uid('k') }, body));
      Object.assign(state, { siteId: room.siteId, roomId: room.id, view: 'sites' });
      done(`Rack ${name} added to ${room.name}.`);
    },
    'office-switch'(f, fd) {
      const name = required(fd, 'name');
      const m = R.byId(SB.hardwareModels, fd.get('modelId'));
      if (!name) return formError(f, 'Enter a name.');
      if (nameTaken(name)) return formError(f, 'Another item already has that name.');
      if (!m) return formError(f, 'Add an office switch hardware model first.');
      const o = { id: uid('sw-of-'), kind: ObjectKind.OfficeSwitch, name, modelId: m.id, tags: [], ip: required(fd, 'ip') || null, mac: null, owner: user().id, centers: [], roomId: fd.get('roomId'), portCount: m.portCount || 0 };
      const err = call('yours', 'POST', '/office-switches', { name, ip: o.ip, roomId: o.roomId, hardwareModelId: m.id, ports: o.portCount });
      if (err) return formApiError(f, err);
      SB.objects.push(o);
      state.drawer = { id: o.id };
      done(`${name} created in ${nameOf(SB.rooms, o.roomId)} with ${o.portCount} ports.`);
    },
    infra(f, fd) {
      const kind = fd.get('kind');
      const m = R.byId(SB.hardwareModels, fd.get('modelId'));
      const name = required(fd, 'name');
      if (!m) return formError(f, `Add a hardware model for ${kindLabel(kind)} first.`);
      if (!name) return formError(f, 'Enter a name.');
      if (nameTaken(name)) return formError(f, 'Another item already has that name.');
      const isPdu = kind === ObjectKind.Pdu;
      const o = { id: uid(isPdu ? 'pdu-' : 'sw-'), kind, name, modelId: m.id, mandalabId: null };
      if (isPdu) o.outletsAmount = m.outletCount || 0; else Object.assign(o, { portCount: m.portCount || 0, tags: [] });
      const to = m.uHeight === 0
        ? { rackId: fd.get('rackId'), u: null, face: RackFace.Side }
        : { rackId: fd.get('rackId'), u: parseInt(fd.get('u'), 10), face: fd.get('face') };
      if (to.face !== RackFace.Side && !Number.isFinite(to.u)) return formError(f, 'Enter the lowest U.');
      const check = R.checkPlacement({ user: user(), item: o, from: null, to, h: m.uHeight });
      if (!check.ok) return formError(f, check.reason);
      const err = call('yours', 'POST', kindRegistry[kind].path, { name, hardwareModelId: m.id, [isPdu ? 'outlets' : 'ports']: isPdu ? o.outletsAmount : o.portCount });
      if (err) return formApiError(f, err);
      SB.objects.push(o);
      const placeErr = commitPlacement(o, null, to, m.uHeight);
      if (placeErr) return formApiError(f, placeErr, `${name} was created, but couldn't be placed`);
      done(`${name} created in ${nameOf(SB.racks, to.rackId)}.`);
    },
    device(f, fd) {
      const u = user();
      const name = required(fd, 'name');
      const projectId = fd.get('projectId') || null;
      if (!name) return formError(f, 'Enter a name.');
      if (nameTaken(name)) return formError(f, 'Another item already has that name.');
      if (!R.canCreate(u, 'device', projectId || undefined)) return formError(f, "You can't create devices in that project.");
      const scratch = fd.get('mode') === 'scratch';
      const m = scratch ? null : R.byId(SB.hardwareModels, fd.get('modelId'));
      if (!scratch && !m) return formError(f, 'Pick a hardware model, or start from scratch.');
      const portCount = scratch ? Math.max(0, Math.min(64, parseInt(fd.get('portCount'), 10) || 0)) : m.portCount || 0;
      const d = {
        id: uid('d'), kind: ObjectKind.Device, name, projectId, creator: u.id, centers: fd.get('center') ? [fd.get('center')] : [], tags: [],
        modelId: m ? m.id : null, isPrivate: false, claimedTime: projectId ? today() : null, mandalabId: null,
        description: required(fd, 'description') || (m ? m.description : ''),
        ports: Array.from({ length: portCount }, (_, i) => ({ n: i + 1, name: `eth${i}`, networkId: null, conn: null, connectedTime: null, creator: null, mac: null })),
        outlets: [], serial: null,
      };
      if (scratch) d.uHeight = Math.max(1, Math.min(10, parseInt(fd.get('uHeight'), 10) || 1));
      const err = call('yours', 'POST', '/devices', { name, projectId, hardwareModelId: d.modelId, uHeight: d.uHeight, ports: portCount, description: d.description });
      if (err) return formApiError(f, err);
      SB.objects.push(d);
      state.drawer = { id: d.id };
      done(`${name} created. It waits in Floating devices until you put it in a rack.`);
    },
    model(f, fd) {
      const kind = fd.get('kind');
      const isPdu = kind === ObjectKind.Pdu;
      const manufacturer = required(fd, 'manufacturer');
      const model = required(fd, 'model');
      const uHeight = parseInt(fd.get('uHeight'), 10);
      const count = parseInt(fd.get(isPdu ? 'outletCount' : 'portCount'), 10);
      if (!manufacturer || !model) return formError(f, 'Enter the make and the model.');
      if (!(uHeight >= 0 && uHeight <= 10)) return formError(f, 'Height must be between 0 and 10 U.');
      if (uHeight === 0 && !isPdu) return formError(f, 'Only PDUs can be 0U.');
      if (!(count >= 0 && count <= 96)) return formError(f, `${isPdu ? 'Outlets' : 'Ports'} must be between 0 and 96.`);
      const m = { manufacturer, model, kind, uHeight, isFullDepth: fd.get('isFullDepth') === 'on', description: required(fd, 'description'), portCount: isPdu ? null : count, outletCount: isPdu ? count : null };
      const err = call('simbox', 'POST', '/api/hardware-models', m);
      if (err) return formApiError(f, err);
      SB.hardwareModels.push(Object.assign({ id: uid('t') }, m));
      done(`Hardware model ${manufacturer} ${model} added.`);
    },
    'edit-item'(f, fd) {
      const o = R.obj(f.dataset.id);
      const name = required(fd, 'name');
      if (!name) return formError(f, 'Enter a name.');
      if (nameTaken(name, o.id)) return formError(f, 'Another item already has that name.');
      const tags = resolveTags(fd.getAll('tags'));
      if (tags.error) return formApiError(f, tags.error, "Couldn't create the new tag");
      const patch = { name, tags: tags.ids };
      if (o.kind === ObjectKind.Device) Object.assign(patch, { description: required(fd, 'description'), projectId: fd.get('projectId') || null });
      if (o.centers) patch.centers = fd.getAll('centers');
      const refusal = o.kind === ObjectKind.Device ? privateRelease(o, patch.projectId) : null;
      const err = call('yours', 'PATCH', `${kindRegistry[o.kind].path}/${o.id}`, patch, refusal);
      if (err) return formApiError(f, err);
      Object.assign(o, patch);
      done(`${name} saved.`);
    },
    bulk(f, fd) {
      const patch = {};
      ['addTag', 'removeTag', 'addCenter', 'modelId', 'projectId', 'description'].forEach((k) => { const v = required(fd, k); if (v) patch[k] = v; });
      if (!Object.keys(patch).length) return formError(f, 'Pick at least one change.');
      if (patch.addTag) {
        const tags = resolveTags([findTag(patch.addTag) ? findTag(patch.addTag).id : `new:${patch.addTag}`]);
        if (tags.error) return formApiError(f, tags.error, "Couldn't create the new tag");
        patch.addTag = tags.ids[0];
      }
      const ids = [...state.selected];
      const err = call('yours', 'PATCH', '/devices/bulk', { ids, patch });
      if (err) return formApiError(f, err);
      const refused = [];
      const heightChange = [];
      let changed = 0;
      ids.map((id) => R.obj(id)).forEach((d) => {
        const nextProject = patch.projectId ? (patch.projectId === 'none' ? null : patch.projectId) : d.projectId;
        if (privateRelease(d, nextProject)) { refused.push(d.name); return; }
        const nm = patch.modelId ? R.byId(SB.hardwareModels, patch.modelId) : null;
        if (nm && R.elevationOf(d.id) && nm.uHeight !== R.heightOf(d)) { heightChange.push(d.name); return; }
        if (patch.addTag && !d.tags.includes(patch.addTag)) d.tags.push(patch.addTag);
        if (patch.removeTag) d.tags = d.tags.filter((t) => t !== patch.removeTag);
        if (patch.addCenter && !d.centers.includes(patch.addCenter)) d.centers.push(patch.addCenter);
        if (nm) d.modelId = nm.id;
        if (patch.projectId) d.projectId = nextProject;
        if (patch.description) d.description = patch.description;
        changed++;
      });
      if (refused.length || heightChange.length) state.apiLog[0].status = 207; // some items refused
      state.selected.clear();
      closeModal();
      let msg = `Updated ${plural(changed, 'device')}.`;
      if (refused.length) msg += ` Not changed: ${refused.join(', ')}. Only the owner can release a private device from its project.`;
      if (heightChange.length) msg += ` Skipped ${heightChange.join(', ')}: the new model has a different height and it's in a rack.`;
      toast(msg, { bad: refused.length + heightChange.length > 0 });
      render();
    },
    move(f, fd) {
      const o = R.obj(f.dataset.id);
      const side = R.heightOf(o) === 0;
      const to = side
        ? { rackId: fd.get('rackId'), u: null, face: RackFace.Side }
        : { rackId: fd.get('rackId'), u: parseInt(fd.get('u'), 10), face: fd.get('face') };
      if (!side && !Number.isFinite(to.u)) return formError(f, 'Enter the lowest U.');
      const res = place(o, to);
      if (!res.ok) return res.apiError ? formApiError(f, res.apiError, "Couldn't move it") : formError(f, res.reason);
      closeModal();
    },
    connect(f, fd) {
      const d = R.obj(f.dataset.id);
      const port = d.ports.find((p) => p.n === Number(f.dataset.n));
      const sw = R.obj(fd.get('switchId'));
      const n = Number(fd.get('port'));
      if (!n) return formError(f, 'That switch has no free port. Pick another switch.');
      if (R.switchPorts(sw).find((p) => p.n === n).link) return formError(f, 'That port was just taken. Pick another.');
      const networkId = fd.get('networkId') || null;
      const err = call('yours', 'POST', '/connections', { deviceId: d.id, devicePort: port.n, switchId: sw.id, switchPort: n, networkId });
      if (err) return formApiError(f, err, "Couldn't connect");
      Object.assign(port, { conn: { switchId: sw.id, port: n }, networkId, connectedTime: today(), creator: user().id });
      done(`${d.name} ${port.name} is on ${sw.name} port ${n}.`);
    },
    'office-move'(f, fd, submitter) {
      const sw = R.obj(f.dataset.id);
      const roomId = fd.get('roomId');
      const mode = (submitter && submitter.value) || 'withDevices';
      const n = connectedDevices(sw).length;
      const err = call('yours', 'PATCH', `/office-switches/${sw.id}/room`, { roomId, mode });
      if (err) return formApiError(f, err, "Couldn't move the switch");
      if (mode === 'disconnectFirst') disconnectAll(sw);
      sw.roomId = roomId;
      const room = nameOf(SB.rooms, roomId);
      done(mode === 'disconnectFirst' && n
        ? `${sw.name} moved alone to ${room}. ${plural(n, 'device')} unplugged.`
        : `${sw.name} moved to ${room}${n ? ` with ${plural(n, 'device')}` : ''}.`);
    },
    'disconnect-all'(f) {
      const sw = R.obj(f.dataset.id);
      const n = connectedDevices(sw).length;
      const err = call('yours', 'POST', `/office-switches/${sw.id}/disconnect-all`);
      if (err) return formApiError(f, err, "Couldn't disconnect");
      disconnectAll(sw);
      done(`${plural(n, 'device')} unplugged from ${sw.name}.`);
    },
    space(f, fd) {
      const id = f.dataset.id || null;
      const rack = R.byId(SB.racks, fd.get('rackId'));
      const startU = parseInt(fd.get('startU'), 10);
      const height = parseInt(fd.get('height'), 10);
      if (!(startU >= 1 && height >= 1 && startU + height - 1 <= rack.uHeight)) return formError(f, `The range must fit inside U1–U${rack.uHeight}.`);
      const clash = SB.rackSpace.find((s) => s.id !== id && s.rackId === rack.id && R.overlaps(s.startU, s.height, startU, height));
      if (clash) return formError(f, `It overlaps ${range(clash.startU, clash.height)}, which another row already owns.`);
      const row = { rackId: rack.id, startU, height, projectId: fd.get('projectId'), note: required(fd, 'note') };
      const err = id ? call('simbox', 'PATCH', `/api/rack-space/${id}`, row) : call('simbox', 'POST', '/api/rack-space', row);
      if (err) return formApiError(f, err);
      if (id) Object.assign(R.byId(SB.rackSpace, id), row);
      else SB.rackSpace.push(Object.assign({ id: uid('o') }, row));
      done(`Rack space saved: ${rack.name} ${range(startU, height)}.`);
    },
    access(f, fd) {
      const pid = f.dataset.id;
      const objectName = required(fd, 'objectName');
      const objectType = fd.get('objectType');
      const role = Number(fd.get('role'));
      if (!objectName) return formError(f, 'Enter a user name or an LDAP group.');
      const list = accessList(pid);
      const same = list.find((a) => a.objectType === objectType && a.objectName.toLowerCase() === objectName.toLowerCase());
      if (same) return formError(f, `${same.objectName} already has ${RoleName[same.role]} access. Remove it first to change the role.`);
      const entry = { objectName, objectType, role };
      const err = call('yours', 'POST', `/projects/${pid}/permissions`, entry);
      if (err) return formApiError(f, err);
      list.push(Object.assign({ id: uid('a') }, entry));
      done(`${objectName} is now ${RoleName[role]} on ${nameOf(SB.projects, pid)}.`);
    },
  };

  /* ---------- change handlers ---------- */
  function refreshResults() { const box = $('#results'); if (box) box.innerHTML = resultsHtml(); }
  const FAIL_LABEL = { 401: 'session ended (401)', 403: 'not allowed (403)', 409: 'changed by someone else (409)', 500: 'server error (500)', 0: "can't reach the server" };
  const onChange = {
    'fail-next'(el) {
      state.failNext = el.value;
      if (el.value !== '') toast(`The next API call will fail: ${FAIL_LABEL[el.value]}.`);
    },
    'select-row'(el) { if (el.checked) state.selected.add(el.dataset.id); else state.selected.delete(el.dataset.id); refreshResults(); },
    'select-all'(el) {
      const u = user();
      searchResults(u).filter((o) => o.kind === ObjectKind.Device && R.canEdit(u, o)).forEach((o) => { if (el.checked) state.selected.add(o.id); else state.selected.delete(o.id); });
      refreshResults();
    },
    'infra-kind'(el) { $('#infra-model').innerHTML = modelOptions(el.value); toggleInfraKind(el.value); },
    'device-mode'(el) { document.querySelectorAll('#modal-root [data-mode]').forEach((n) => { n.hidden = n.dataset.mode !== el.value; }); },
    'model-kind'(el) { const pdu = el.value === ObjectKind.Pdu; $('#mdl-ports').hidden = pdu; $('#mdl-outlets').hidden = !pdu; },
    'connect-switch'(el) { $('#connect-port-list').innerHTML = freePortOptions(R.obj(el.value)); },
  };

  /* ---------- drag and drop (real app: racks/useRackDrag.ts on dnd-kit) ---------- */
  let drag = null;

  function dragStatus(text, cls) {
    const el = $('#drag-msg');
    if (!el) return;
    el.className = cls ? `drop-msg ${cls}` : 'hint';
    el.textContent = text;
  }
  function removeGhost() { const g = $('#drag-ghost'); if (g) g.remove(); }
  function endDrag() {
    removeGhost();
    if (drag && drag.el) drag.el.classList.remove('dragging');
    drag = null;
    dragStatus(DRAG_IDLE, null);
  }

  function drawGhost(body, rack) {
    let g = $('#drag-ghost');
    if (!g) { g = document.createElement('div'); g.id = 'drag-ghost'; }
    if (g.parentElement !== body) body.appendChild(g);
    const max = Math.max(0, (rack.uHeight - drag.h) * U_PX);
    const top = (rack.uHeight - (drag.to.u + drag.h - 1)) * U_PX;
    const good = drag.check.ok || drag.check.same;
    g.className = `ghost ${good ? 'ok' : 'bad'}`;
    g.style.top = `${Math.min(Math.max(top, 0), max)}px`;
    g.style.height = `${drag.h * U_PX}px`;
    g.textContent = drag.check.same ? 'Current spot' : drag.check.ok ? range(drag.to.u, drag.h) : drag.check.reason;
  }

  function overRack(ev, body) {
    const rack = R.byId(SB.racks, body.dataset.dropRack);
    const rect = body.getBoundingClientRect();
    const cursorU = rack.uHeight - Math.floor((ev.clientY - rect.top) / U_PX);
    const lowU = cursorU + drag.grab - drag.h + 1;
    const key = `${rack.id}:${lowU}`;
    if (key === drag.key) return;
    drag.key = key;
    drag.to = { rackId: rack.id, u: lowU, face: state.face };
    const f = drag.from;
    drag.check = f && f.rackId === rack.id && f.u === lowU && f.face === state.face
      ? { ok: false, same: true, reason: 'Current spot' }
      : R.checkPlacement({ user: user(), item: drag.item, from: f, to: drag.to, h: drag.h });
    drawGhost(body, rack);
    if (drag.check.same) dragStatus(`${drag.item.name} is here now.`, 'ok');
    else if (drag.check.ok) dragStatus(`${rack.name} ${range(lowU, drag.h)}: drop to place it here.`, 'ok');
    else dragStatus(drag.check.reason, 'bad');
  }

  document.addEventListener('dragstart', (ev) => {
    const el = ev.target.closest ? ev.target.closest('[data-drag]') : null;
    if (!el) return;
    const item = R.obj(el.dataset.drag);
    const from = R.elevationOf(item.id);
    const h = R.heightOf(item);
    const box = el.getBoundingClientRect();
    const grab = from ? Math.min(h - 1, Math.max(0, Math.floor((ev.clientY - box.top) / U_PX))) : 0;
    drag = { item, from, h, grab, key: null, to: null, check: null, el };
    ev.dataTransfer.effectAllowed = 'move';
    ev.dataTransfer.setData('text/plain', item.name);
    setTimeout(() => { if (drag && drag.el === el) el.classList.add('dragging'); }, 0);
    dragStatus(`Moving ${item.name}. Drop it on a rack.`, 'ok');
  });

  document.addEventListener('dragover', (ev) => {
    if (!drag) return;
    const t = ev.target.nodeType === 1 ? ev.target : ev.target.parentElement;
    const body = t && t.closest('[data-drop-rack]');
    if (!body) {
      if (drag.key) { drag.key = null; drag.check = null; removeGhost(); dragStatus(`Moving ${drag.item.name}. Drop it on a rack.`, 'ok'); }
      return;
    }
    ev.preventDefault();
    overRack(ev, body);
    ev.dataTransfer.dropEffect = drag.check && drag.check.ok ? 'move' : 'none';
  });

  document.addEventListener('drop', (ev) => {
    if (!drag) return;
    ev.preventDefault();
    const d = drag;
    endDrag();
    if (d.check && d.check.ok) {
      const res = place(d.item, d.to);
      if (!res.ok) placeFailed(d.item, res); // the item stays where it was
    } else if (d.check && !d.check.same) toast(d.check.reason, { bad: true });
  });

  document.addEventListener('dragend', () => {
    if (!drag) return; // a drop already handled it
    const d = drag;
    endDrag();
    if (d.check && !d.check.ok && !d.check.same) toast(d.check.reason, { bad: true });
  });

  /* ---------- light / dark ----------
     The 3 brand colors are consts in code (palette.ts; here the :root block of the stylesheet).
     Users can only pick light or dark. Their choice is kept in this browser. */
  const SCHEME_KEY = 'simbox.scheme';
  const NAV_KEY = 'simbox.nav';
  const isPhone = () => !!(window.matchMedia && window.matchMedia('(max-width: 820px)').matches);
  const schemeSeg = () => `<div class="seg" role="group" aria-label="Light or dark">${['light', 'dark'].map((m) => `<button class="seg-btn scheme-btn" data-action="scheme" data-scheme="${m}" type="button" aria-pressed="false">${m === 'light' ? 'Light' : 'Dark'}</button>`).join('')}</div>`;
  function currentScheme() {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') return attr;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function paintScheme() {
    const on = currentScheme();
    document.querySelectorAll('.scheme-btn').forEach((b) => { const pressed = b.dataset.scheme === on; b.classList.toggle('on', pressed); b.setAttribute('aria-pressed', String(pressed)); });
  }
  function setScheme(scheme, save) {
    document.documentElement.setAttribute('data-theme', scheme);
    if (save) store.set(SCHEME_KEY, scheme);
    paintScheme();
  }
  function initPrefs() {
    const saved = store.get(SCHEME_KEY);
    if (saved === 'light' || saved === 'dark') setScheme(saved, false);
    if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintScheme);
    const savedNav = store.get(NAV_KEY);
    state.navCollapsed = savedNav === null ? isPhone() : savedNav === '1';
    document.querySelectorAll('.logo-slot').forEach((el) => { el.innerHTML = LOGO; });
    $('#nav-toggle').innerHTML = icon('menu');
  }

  /* ---------- pages ---------- */
  const VIEWS = {
    dashboard: { title: 'the dashboard', path: () => '/api/dashboard', render: dashboardView },
    sites: { title: 'this site', path: () => `/api/sites/${state.siteId}/rooms`, render: sitesView },
    floating: { title: 'floating devices', path: () => '/api/devices/floating', render: floatingView },
    search: { title: 'search', path: () => '/api/search', render: searchView },
    models: { title: 'hardware models', path: () => '/api/hardware-models', render: modelsView },
    access: { title: 'permissions', path: () => `/api/projects/${state.accessProjectId || 'p2'}/permissions`, render: accessView, show: (u) => R.accessProjects(u).length > 0 },
    admin: { title: 'lab setup', path: () => '/api/rack-space', render: adminView, show: (u) => u.isSysAdmin },
  };

  /* ---------- wiring ---------- */
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.action];
    if (!fn) return;
    ev.preventDefault();
    fn(el, ev);
  });
  document.addEventListener('submit', (ev) => {
    const f = ev.target;
    const fn = f.dataset && submits[f.dataset.submit];
    if (!fn) return;
    ev.preventDefault();
    fn(f, new FormData(f), ev.submitter || null);
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (!el.dataset) return;
    if (el.dataset.filter) {
      // The search box already updated on input. Redrawing again on blur would swallow the click on a result.
      if (state.filters[el.dataset.filter] !== el.value) { state.filters[el.dataset.filter] = el.value; refreshResults(); }
      return;
    }
    const fn = onChange[el.dataset.change];
    if (fn) fn(el);
  });
  document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.dataset && el.dataset.filter === 'q') { state.filters.q = el.value; refreshResults(); }
  });
  document.addEventListener('keydown', (ev) => {
    const el = ev.target;
    if (ev.key === 'Escape') {
      if ($('#modal-root').innerHTML) closeModal();
      else if (state.drawer) { state.drawer = null; renderDrawer(); }
      return;
    }
    if (ev.key === 'Enter' && el.id === 'new-tag') { ev.preventDefault(); addTagFromInput(); return; }
    if ((ev.key === 'Enter' || ev.key === ' ') && el.getAttribute && el.getAttribute('role') === 'button' && el.dataset.action) {
      ev.preventDefault();
      el.click();
    }
  });

  initPrefs();
  render();
})();
