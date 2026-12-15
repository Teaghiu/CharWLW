/* ═══════════════════════════════════════════════════════════════
   TeaGhiu · TRUNG TÂM THÔNG BÁO (notifs.js) · 15/12/2026
   🔔 gắn vào thanh trên Palm (mọi trang) — báo cho máy này biết:
   • Có người trả lời bình luận của bạn  • Có người tim bình luận của bạn
   • Thông báo hệ thống / cập nhật char (TeaGhiu đăng)
   Không cần tài khoản: nhận diện theo "vé" máy (localStorage cmt_device,
   cùng vé với mục Bình luận trong character.html) + thông báo công khai '*'.
   Đã đọc = lưu mốc thời gian trên máy (localStorage notif_seen).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__NF__) return; window.__NF__ = true;

  var SB_URL = 'https://xdgnufnlbdwtydfagxzi.supabase.co';
  var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhkZ251Zm5sYmR3dHlkZmFneHppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzNTA3OTAsImV4cCI6MjEwMDkyNjc5MH0.Jopm_TQwiaiPtPOTCTItV39HJ1TZCAIzOD-cFFmD0gU';

  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* vé máy — dùng chung với character.html (mục Bình luận) */
  var device = lsGet('cmt_device', '');
  if (!device) { device = 'D' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); lsSet('cmt_device', device); }

  var sb = null;
  try { if (window.supabase && window.supabase.createClient) sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false } }); } catch (e) { sb = null; }

  var items = [], filter = 'all', seen = parseInt(lsGet('notif_seen', '0'), 10) || 0, cloudOk = false;

  /* ── CSS riêng, không đụng palm.css ── */
  var css = document.createElement('style');
  css.textContent =
    '#nfBell{position:relative}' +
    '#nfBell .nf-badge{position:absolute;top:-4px;right:-4px;min-width:17px;height:17px;border-radius:999px;background:#e0475f;color:#fff;font:900 10px/17px Nunito,sans-serif;text-align:center;padding:0 4px;box-shadow:0 2px 6px rgba(0,0,0,.3)}' +
    '#nfPanel{position:fixed;top:calc(env(safe-area-inset-top,0px) + var(--pc-top-h, 58px) + 4px);right:8px;z-index:9701;width:min(340px,calc(100vw - 16px));max-height:min(70dvh,460px);overflow:auto;border-radius:18px;border:1px solid rgba(120,160,200,.35);background:var(--cloud,#12222F);color:var(--ink,#EAF2F8);box-shadow:0 18px 50px rgba(5,15,35,.4);display:none}' +
    '#nfPanel.on{display:block}' +
    '#nfPanel .nf-head{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 8px;font-weight:900;font-size:15px}' +
    '#nfPanel .nf-head button{border:0;background:none;color:var(--link,#8FD0F7);font:800 12px/1 inherit;font-family:inherit;cursor:pointer}' +
    '#nfPanel .nf-chips{display:flex;gap:6px;padding:0 14px 8px}' +
    '#nfPanel .nf-chips button{border:1px solid rgba(120,160,200,.3);background:transparent;color:inherit;border-radius:999px;padding:6px 12px;font:800 12px/1 inherit;font-family:inherit;cursor:pointer}' +
    '#nfPanel .nf-chips button.on{background:var(--sky-800,#5B87BF);color:#fff;border-color:transparent}' +
    '#nfPanel .nf-item{display:flex;gap:10px;padding:11px 14px;border-top:1px solid rgba(120,160,200,.18);cursor:pointer;align-items:flex-start}' +
    '#nfPanel .nf-item:hover{background:rgba(120,160,200,.1)}' +
    '#nfPanel .nf-item .nf-ico{flex:0 0 30px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:15px;background:rgba(120,160,200,.16)}' +
    '#nfPanel .nf-item .nf-txt{flex:1;min-width:0;font-size:13px;line-height:1.45}' +
    '#nfPanel .nf-item b{font-weight:900}' +
    '#nfPanel .nf-item .nf-time{display:block;font-size:11px;opacity:.65;margin-top:2px}' +
    '#nfPanel .nf-item.new .nf-txt b{color:var(--link,#8FD0F7)}' +
    '#nfPanel .nf-item.new .nf-ico{box-shadow:0 0 0 2px rgba(224,71,95,.55)}' +
    '#nfPanel .nf-empty{padding:26px 16px;text-align:center;font-size:13px;opacity:.7}' +
    '#nfPanel .nf-cloud{padding:0 14px 10px;font-size:11.5px;font-weight:700;opacity:.65}';
  document.head.appendChild(css);

  function ago(ts) {
    var s = (Date.now() - ts) / 1000;
    if (s < 60) return 'vừa xong';
    if (s < 3600) return Math.floor(s / 60) + ' phút trước';
    if (s < 86400) return Math.floor(s / 3600) + ' giờ trước';
    if (s < 7 * 86400) return Math.floor(s / 86400) + ' ngày trước';
    var d = new Date(ts); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
  }

  var ICONS = { reply: '↩', heart: '❤️', char: '📚', system: '📣' };

  function dead() { return typeof document === 'undefined' || !document || !document.body; }
  function build() {
    if (dead()) return false;
    var bar = document.querySelector('.pc-top');
    if (!bar || document.getElementById('nfBell')) return false;
    var menuBtn = bar.querySelector('#pcMenuBtn');
    var bell = document.createElement('button');
    bell.id = 'nfBell'; bell.type = 'button'; bell.className = 'pc-icon-btn';
    bell.setAttribute('aria-label', 'Thông báo'); bell.innerHTML = '🔔<span class="nf-badge" hidden>0</span>';
    if (menuBtn) bar.insertBefore(bell, menuBtn); else bar.appendChild(bell);

    var panel = document.createElement('section');
    panel.id = 'nfPanel'; panel.setAttribute('aria-label', 'Trung tâm thông báo');
    panel.innerHTML =
      '<div class="nf-head">🔔 Thông báo<button type="button" id="nfReadAll">Đánh dấu đã đọc</button></div>' +
      '<div class="nf-chips">' +
        '<button type="button" data-nff="all" class="on">Tất cả</button>' +
        '<button type="button" data-nff="mine">Tương tác</button>' +
        '<button type="button" data-nff="sys">Hệ thống</button>' +
      '</div>' +
      '<div class="nf-cloud" id="nfCloud"></div>' +
      '<div id="nfList"></div>';
    document.body.appendChild(panel);

    bell.addEventListener('click', function (e) { e.stopPropagation(); panel.classList.toggle('on'); sync(); if (panel.classList.contains('on')) load(); });
    document.addEventListener('click', function (e) { if (panel.classList.contains('on') && !panel.contains(e.target) && e.target !== bell && !bell.contains(e.target)) panel.classList.remove('on'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') panel.classList.remove('on'); });
    panel.addEventListener('click', function (e) { e.stopPropagation(); });

    panel.querySelectorAll('[data-nff]').forEach(function (b) {
      b.addEventListener('click', function () {
        filter = b.getAttribute('data-nff');
        panel.querySelectorAll('[data-nff]').forEach(function (x) { x.classList.toggle('on', x === b); });
        render();
      });
    });
    panel.querySelector('#nfReadAll').addEventListener('click', function () { seen = Date.now(); lsSet('notif_seen', String(seen)); sync(); render(); });

    /* bấm 1 thông báo → sang đúng trang nhân vật liên quan */
    panel.querySelector('#nfList').addEventListener('click', function (e) {
      var it = e.target.closest('.nf-item'); if (!it) return;
      var n = items[parseInt(it.getAttribute('data-i'), 10)];
      if (n && n.created_ts > seen) { seen = Date.now(); lsSet('notif_seen', String(seen)); sync(); }
      var idx = -1;
      if (n && n.char_name && typeof chars !== 'undefined') { for (var z = 0; z < chars.length; z++) { if (chars[z].name === n.char_name) { idx = z; break; } } }
      if (idx >= 0) location.href = 'character.html?i=' + idx;
      else render();
    });
    return true;
  }

  function kindGroup(n) { return (n.kind === 'reply' || n.kind === 'heart') ? 'mine' : 'sys'; }

  function render() {
    var box = document.getElementById('nfList'); if (!box) return;
    var rows = items.filter(function (n) { return filter === 'all' || kindGroup(n) === filter; });
    box.innerHTML = rows.length ? rows.map(function (n, i) {
      var txt;
      if (n.kind === 'reply') txt = '<b>' + esc(n.actor) + '</b> đã trả lời bình luận của bạn' + (n.char_name ? ' trên <b>' + esc(n.char_name) + '</b>' : '') + (n.body ? '<br>“' + esc(n.body) + '”' : '');
      else if (n.kind === 'heart') txt = '<b>' + esc(n.actor) + '</b> đã tim bình luận của bạn' + (n.char_name ? ' trên <b>' + esc(n.char_name) + '</b>' : '');
      else if (n.kind === 'char') txt = '<b>Cập nhật thư viện:</b> ' + esc(n.body);
      else txt = esc(n.body) + (n.actor && n.actor !== 'TeaGhiu' ? '<br><span style="opacity:.7">— ' + esc(n.actor) + '</span>' : '');
      return '<div class="nf-item' + (n.created_ts > seen ? ' new' : '') + '" data-i="' + items.indexOf(n) + '">' +
        '<span class="nf-ico">' + (ICONS[n.kind] || '🔔') + '</span>' +
        '<span class="nf-txt">' + txt + '<span class="nf-time">' + ago(n.created_ts) + '</span></span></div>';
    }).join('') : '<div class="nf-empty">' + (cloudOk ? 'Chưa có thông báo nào ✨' : 'Cần mạng để nhận thông báo 📴') + '</div>';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function sync() {
    if (dead()) return;
    var b = document.getElementById('nfBell'); if (!b) return;
    var unread = items.filter(function (n) { return n.created_ts > seen; }).length;
    var badge = b.querySelector('.nf-badge');
    badge.hidden = unread <= 0; badge.textContent = unread > 9 ? '9+' : unread;
    var cl = document.getElementById('nfCloud');
    if (cl) cl.textContent = cloudOk ? 'Nhận thông báo theo máy này · tự cập nhật' : '📴 Chưa nối được đám mây';
    render();
  }

  function load() {
    if (dead()) return;
    if (!sb) { cloudOk = false; sync(); return; }
    sb.from('char_notifs').select('*').in('target_device', [device, '*']).order('created_at', { ascending: false }).limit(50)
      .then(function (r) {
        if (r.error) throw r.error;
        cloudOk = true;
        items = (r.data || []).filter(function (n) { return n.actor_device !== device; }).map(function (n) {
          return { kind: n.kind, actor: n.actor, char_name: n.char_name, body: n.body, created_ts: new Date(n.created_at).getTime() || 0 };
        });
        sync();
      })
      .catch(function () { cloudOk = false; sync(); });
  }

  function boot() {
    if (!build()) { setTimeout(boot, 400); return; }   /* đợi chrome.js dựng thanh trên */
    sync(); load();
    setInterval(load, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
