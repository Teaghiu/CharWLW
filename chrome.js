/* ═══════════════════════════════════════════════════════════════
   TeaGhiu · PALM CITY  ·  chrome.js  10/12/2026
   Gắn thanh trên + menu ☰ + 3 sọc ngang + đổi sáng/tối cho MỌI trang.
   Trang nào đã có nút ☰ cũ thì tự tắt nút mới (tránh 2 nút trùng).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__PC_CHROME__) return;
  window.__PC_CHROME__ = true;

  var PAGES = [
    { id: 'thu-vien', href: 'index.html#thu-vien', icon: '📚', label: 'Thư viện' },
    { id: 'nhan-vat', href: 'index.html',    icon: '⭐', label: 'Nhân vật' },
    { id: 'lenh',     href: 'commands.html', icon: '📜', label: 'Lệnh' },
    { id: 'cam-nang', href: 'isekai-guide.html', icon: '🌀', label: 'Cẩm nang' },
    { id: 'req',      href: 'req.html',      icon: '💌', label: 'REQ' },
    { id: 'rung',     href: 'khu-rung.html', icon: '🌲', label: 'Khu rừng' }
  ];

  var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (here === '') here = 'index.html';

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* ── 1. chế độ tối: đọc localStorage TRƯỚC khi vẽ để không nháy sáng ── */
  var night = false;
  try { night = localStorage.getItem('pc_night') === '1'; } catch (e) {}
  if (night) document.body.classList.add('pc-night');

  function applyNight(on) {
    document.body.classList.toggle('pc-night', on);
    /* dùng luôn hệ "night" có sẵn của style.css để mọi component cũ
       (chip, field, sk-more, card…) đổi màu đồng bộ, không còn mảng trắng */
    document.body.classList.toggle('night', on);
    try { localStorage.setItem('pc_night', on ? '1' : '0'); } catch (e) {}
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', on ? '#0E1B28' : '#4774AE');
    var btn = document.getElementById('pcNightBtn');
    if (btn) { btn.textContent = on ? '☀️' : '🌙'; btn.classList.toggle('on', on); }
  }

  /* ── 2. thanh trên cùng ───────────────────────────────────────── */
  function buildTop() {
    var bar = el('header', 'pc-top');
    bar.innerHTML =
      '<a class="pc-brand" href="index.html" aria-label="TeaGhiu — Trang chủ">' +
        '<img src="icon-512.png" alt="" width="34" height="34" onerror="this.style.display=\'none\'">' +
        '<b>TeaGhiu</b>' +
      '</a>' +
      '<button class="pc-icon-btn" id="pcMusicBtn" type="button" aria-label="Hộp nhạc">🎵</button>' +
      '<button class="pc-icon-btn" id="pcNightBtn" type="button" aria-label="Chuyển sáng / tối">' + (night ? '☀️' : '🌙') + '</button>' +
      '<button class="pc-icon-btn" id="pcMenuBtn" type="button" aria-label="Mở menu" aria-expanded="false" aria-controls="pcMenu">☰</button>';

    var menu = el('nav', 'pc-menu');
    menu.id = 'pcMenu';
    menu.setAttribute('aria-label', 'Điều hướng TeaGhiu');
    var html = '';
    PAGES.forEach(function (p) {
      var on = (p.href.toLowerCase() === here) ? ' pc-on' : '';
      html += '<a href="' + p.href + '" class="' + on.trim() + '">' + p.icon + ' ' + p.label + '</a>';
    });
    html += '<div class="pc-sep" role="separator"></div>' +
            '<a href="prompt-template.html">📝 Khung tạo nhân vật</a>' +
            '<a href="system-support-guide.html">🧰 Hướng dẫn hệ thống</a>' +
            '<a href="https://aistudio.google.com/" target="_blank" rel="noopener">🎈 Google AI Studio ↗</a>' +
            '<div class="pc-sep" role="separator"></div>' +
            '<button type="button" id="pcMenuTop">⬆️ Về đầu trang</button>';
    menu.innerHTML = html;

    document.body.insertBefore(bar, document.body.firstChild);
    document.body.appendChild(menu);

    var btn = bar.querySelector('#pcMenuBtn');
    function close() { menu.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); }
    function toggle() {
      var on = menu.classList.toggle('on');
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('on')) return;
      if (menu.contains(e.target) || btn.contains(e.target)) return;
      close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    menu.querySelector('#pcMenuTop').addEventListener('click', function () {
      close(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });

    bar.querySelector('#pcNightBtn').addEventListener('click', function () { applyNight(!document.body.classList.contains('pc-night')); });
    bar.querySelector('#pcMusicBtn').addEventListener('click', function () {
      var d = document.getElementById('bgmDisc');
      if (d) d.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
  }

  /* ── 3. lớp nền gradient (giữ cho mọi trang cùng "không khí") ── */
  function buildSky() {
    if (document.querySelector('.pc-skyline')) return;
    var s = el('div', 'pc-skyline');
    s.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(s, document.body.firstChild);
  }

  var OWN_HEADER = (here === 'khu-rung.html');   /* trang rừng có header + ☰ riêng */

  function init() {
    buildSky();
    if (!OWN_HEADER) buildTop();
    applyNight(document.body.classList.contains('pc-night'));

    /* trang còn nút ☰ riêng (thu-vien) → dọn nút cũ cho khỏi trùng */
    var old = document.getElementById('tgMenuBtn');
    if (old) old.remove();
    var oldPanel = document.getElementById('tgMenuPanel');
    if (oldPanel) oldPanel.remove();

    /* đồng bộ công tắc theme sẵn có của trang (nếu có) để JS cũ không ghi đè màu */
    var t = document.getElementById('themeToggle') || document.getElementById('skyMoon');
    if (t) {
      var wantLight = !document.body.classList.contains('pc-night');
      var isLight = document.body.classList.contains('light');
      if (wantLight !== isLight) { try { t.click(); } catch (e) {} }
    }

    /* đĩa nhạc: giữ nguyên vị trí người dùng đã kéo, nhưng nếu nó nằm dưới đáy thì đẩy lên */
    setTimeout(function () {
      var d = document.querySelector('.bgm-dock');
      if (!d) return;
      var r = d.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 8) {
        d.style.left = ''; d.style.right = '14px'; d.style.top = ''; d.style.bottom = 'calc(26px + env(safe-area-inset-bottom,0px))';
      }
    }, 600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
