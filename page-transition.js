/* TeaGhiu · page-transition.js v2 (pt2) — Chuyển trang kiểu COMIC 🐾
   ─────────────────────────────────────────────────────────────
   • Hiện màn chuyển trang (~1.1s + mờ 0.3s) khi VỪA ĐẾN một trang mới từ trang khác trong web
     (bấm tab dưới, menu ☰, thẻ nhân vật, link, hoặc code location.href…).
   • KHÔNG hiện khi: mở tab mới / gõ link / F5 tải lại / nút Back-Forward / chạy trong iframe (Khu rừng).
   • Mèo hầu đứng trên đầu thanh tiến trình, chạy 0→100%, nhún nhảy; hoa hai bên lắc.
     Trên đầu mèo có loader "tia nan hoa" (12 tia tối dần quanh vòng).
   • Dùng 1 dòng trong <head> của mỗi trang:  <script src="page-transition.js?v=pt2"></script>
   • File này cũng cấp CSS "con mèo" (.tgc) cho màn chào ở index.html.
   • Chỉ dùng transform/opacity → mượt trên điện thoại. Tự tắt khi prefers-reduced-motion. */
(function () {
  'use strict';
  if (window.__PT2__) return;
  window.__PT2__ = true;

  var d = document, root = d.documentElement;
  var FLAG = 'teaghiu_pt_go';
  var DUR = 1100;   /* thanh chạy 0→100% (ms) */
  var FADE = 320;   /* mờ đi (ms) */
  var MAXMS = 2400; /* chốt chặn: tối đa, tự gỡ màn phủ dù trang chưa xong */
  var EASE = 'cubic-bezier(.45,.05,.4,1)';

  /* ============ CSS ============ */
  var CSS =
    /* ---- CON MÈO dùng chung (--w = bề rộng mèo, mặc định 112px) ---- */
    '.tgc{display:block;position:relative;width:var(--w,112px);height:calc(var(--w,112px)*.5553);pointer-events:none}' +
    '.tgc-hop{display:block;width:100%;height:100%;transform-origin:50% 100%;will-change:transform;' +
      'animation:tgcHop .56s cubic-bezier(.4,0,.6,1) infinite}' +
    '.tgc-in{display:block;position:relative;width:100%;height:100%;overflow:hidden;background:#fff;' +
      'border-radius:calc(var(--w,112px)*.17);isolation:isolate;-webkit-transform:translateZ(0);transform:translateZ(0);' +
      'box-shadow:0 0 0 2.5px #fff,0 8px 16px rgba(18,45,72,.30)}' +
    '.tgc-in img{position:absolute;display:block;max-width:none;height:auto;width:calc(var(--w,112px)*1.03018);' +
      'left:calc(var(--w,112px)*-.03018);top:calc(var(--w,112px)*-.24145);' +
      '-webkit-user-select:none;user-select:none;-webkit-user-drag:none}' +
    /* thân mèo: toàn ảnh TRỪ hai vùng hoa (khoét lỗ) */
    '.tgc-b{-webkit-clip-path:polygon(0 0,100% 0,100% 62.9%,69.5% 62.9%,69.5% 75.8%,100% 75.8%,100% 100%,0 100%,0 77.3%,36.3% 77.3%,36.3% 46.9%,0 46.9%);' +
      'clip-path:polygon(0 0,100% 0,100% 62.9%,69.5% 62.9%,69.5% 75.8%,100% 75.8%,100% 100%,0 100%,0 77.3%,36.3% 77.3%,36.3% 46.9%,0 46.9%)}' +
    /* hoa trái (bó hoa + hoa vàng) và hoa phải: lắc quanh bàn tay mèo */
    '.tgc-l{-webkit-clip-path:inset(46.9% 63.7% 22.7% 0);clip-path:inset(46.9% 63.7% 22.7% 0);' +
      'transform-origin:35.9% 64.5%;mix-blend-mode:multiply;animation:tgcL .56s ease-in-out infinite}' +
    '.tgc-r{-webkit-clip-path:inset(62.9% 0 24.2% 69.5%);clip-path:inset(62.9% 0 24.2% 69.5%);' +
      'transform-origin:69.5% 65.4%;mix-blend-mode:multiply;animation:tgcR .56s ease-in-out infinite}' +
    '@keyframes tgcHop{' +
      '0%{transform:translateY(0) scale(1.08,.9) rotate(-3deg)}' +
      '28%{transform:translateY(calc(var(--w,112px)*-.15)) scale(.92,1.1) rotate(3deg)}' +
      '52%{transform:translateY(0) scale(1.1,.88) rotate(-2deg)}' +
      '76%{transform:translateY(calc(var(--w,112px)*-.06)) scale(.97,1.03) rotate(2deg)}' +
      '100%{transform:translateY(0) scale(1.08,.9) rotate(-3deg)}}' +
    '@keyframes tgcL{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(7deg)}}' +
    '@keyframes tgcR{0%,100%{transform:rotate(7deg)}50%{transform:rotate(-6deg)}}' +
    '@keyframes tgcLift{0%,52%,100%{transform:translateY(0)}' +
      '28%{transform:translateY(calc(var(--w,112px)*-.15))}76%{transform:translateY(calc(var(--w,112px)*-.06))}}' +

    /* đặt SAU các rule animation (shorthand sẽ reset play-state): màn chào index tạm dừng đến khi bấm GHÉ VÔ */
    '.tgc,.tgc *{animation-play-state:var(--tgc-ps,running)}' +

    /* ---- MÀN PHỦ CHUYỂN TRANG ---- */
    '#pt-veil{--w:104px;position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;display:grid;place-items:center;' +
      'background:radial-gradient(rgba(255,255,255,.16) 1.6px,transparent 1.9px) 0 0/16px 16px,' +
      'linear-gradient(178deg,#4774AE 0%,#5B87BF 26%,#9AC9CF 58%,#F3D7C6 82%,#EDA082 100%);' +
      'opacity:1;transition:opacity ' + FADE + 'ms ease}' +
    '#pt-veil.pt-night{background:radial-gradient(rgba(255,255,255,.06) 1.6px,transparent 1.9px) 0 0/16px 16px,' +
      'linear-gradient(180deg,#1D3556 0,#0E1B2E 55%,#0A1422 100%)}' +
    '#pt-veil.pt-bye{opacity:0;pointer-events:none}' +
    '.pt-stage{width:min(88vw,400px)}' +
    '.pt-lane{padding:0 calc(var(--w)/2)}' +
    '.pt-run{position:relative;height:calc(var(--w)*.5553 + 50px)}' +
    '.pt-go{position:absolute;left:0;bottom:-3px;width:0;height:0;will-change:transform;' +
      'animation:ptRun ' + DUR + 'ms ' + EASE + ' forwards}' +
    '.pt-pack{position:absolute;left:0;bottom:0;display:flex;flex-direction:column;align-items:center;' +
      '-webkit-transform:translateX(-50%);transform:translateX(-50%)}' +
    '#pt-veil .tgc-in{box-shadow:0 0 0 3px #1D2B45,4px 5px 0 3px #1D2B45}' +
    /* loader #16: 12 tia nan hoa, sáng → tối dần quanh vòng */
    '.pt-spin{position:relative;width:32px;height:32px;margin-bottom:8px;' +
      'filter:drop-shadow(0 2px 0 rgba(29,43,69,.55));animation:tgcLift .56s cubic-bezier(.4,0,.6,1) infinite}' +
    '.pt-spin i{position:absolute;left:50%;top:0;width:4px;height:10px;margin-left:-2px;border-radius:3px;background:#fff;' +
      'transform-origin:2px 16px;transform:rotate(calc(var(--k)*30deg));opacity:.15;' +
      'animation:ptSpoke .96s linear infinite;animation-delay:calc(var(--k)*.08s - .96s)}' +
    '#pt-veil.pt-night .pt-spin i{background:#CDE4EA}' +
    '.pt-track{position:relative;height:16px;border-radius:99px;background:rgba(255,255,255,.9);overflow:hidden;' +
      'box-shadow:0 0 0 3px #1D2B45,0 6px 0 3px rgba(29,43,69,.85)}' +
    '#pt-veil.pt-night .pt-track{background:rgba(255,255,255,.82)}' +
    '.pt-track i{display:block;width:100%;height:100%;-webkit-transform:scaleX(0);transform:scaleX(0);transform-origin:0 50%;' +
      'background:linear-gradient(90deg,#EDA082,#FFD9A0);animation:ptFill ' + DUR + 'ms ' + EASE + ' forwards}' +
    '.pt-cap{margin:26px 0 0;text-align:center;font:900 13px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
      'letter-spacing:.14em;color:#fff;text-shadow:0 2px 0 #1D2B45,0 0 8px rgba(29,43,69,.35)}' +
    '@keyframes ptRun{from{transform:translateX(0)}to{transform:translateX(var(--run,200px))}}' +
    '@keyframes ptFill{to{transform:scaleX(1)}}' +
    '@keyframes ptSpoke{0%{opacity:1}100%{opacity:.15}}' +

    /* người dùng bật "giảm chuyển động": tắt nhún nhảy (màn phủ cũng không hiện) */
    '@media (prefers-reduced-motion:reduce){.tgc-hop,.tgc-l,.tgc-r{animation:none!important}}';

  function addStyle() {
    if (d.getElementById('pt-style')) return;
    var st = d.createElement('style');
    st.id = 'pt-style';
    st.textContent = CSS;
    (d.head || root).appendChild(st);
  }
  addStyle();

  /* ============ Tiện ích ============ */
  function reduced() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function inFrame() { try { return window.top !== window.self; } catch (e) { return true; } }
  function isNight() {
    try { return localStorage.getItem('skyNight') === '1' || localStorage.getItem('pc_night') === '1'; }
    catch (e) { return false; }
  }
  function navType() {
    try { var e = performance.getEntriesByType('navigation')[0]; if (e && e.type) return e.type; } catch (x) {}
    try {
      var t = performance.navigation && performance.navigation.type;
      if (t === 1) return 'reload';
      if (t === 2) return 'back_forward';
    } catch (y) {}
    return 'navigate';
  }
  function fromSameSitePage() {
    try {
      if (!d.referrer) return false;
      var u = new URL(d.referrer);
      if (u.origin !== location.origin) return false;
      return !(u.pathname === location.pathname && u.search === location.search);
    } catch (e) { return false; }
  }
  function takeFlag() { /* cờ do cú bấm link nội bộ đặt (phòng khi trình duyệt không gửi referrer) */
    try {
      var t = +sessionStorage.getItem(FLAG) || 0;
      sessionStorage.removeItem(FLAG);
      return !!t && Date.now() - t < 15000;
    } catch (e) { return false; }
  }

  /* ============ Đánh dấu khi bấm link nội bộ (không chặn, không đổi hành vi link) ============ */
  d.addEventListener('click', function (e) {
    try {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      var h = a.getAttribute('href') || '';
      if (!h || h.charAt(0) === '#' || /^(javascript|mailto|tel|data|blob):/i.test(h)) return;
      var u = new URL(h, location.href);
      if (u.origin !== location.origin) return;
      if (u.pathname === location.pathname && u.search === location.search) return;
      sessionStorage.setItem(FLAG, String(Date.now()));
    } catch (x) {}
  }, true);

  /* ============ Dựng màn phủ ============ */
  function catHTML() {
    var s = 'icon-192.png';
    return '<span class="tgc"><span class="tgc-hop"><span class="tgc-in">' +
      '<img class="tgc-b" src="' + s + '" alt="" draggable="false">' +
      '<img class="tgc-l" src="' + s + '" alt="" draggable="false">' +
      '<img class="tgc-r" src="' + s + '" alt="" draggable="false">' +
      '</span></span></span>';
  }
  function spokes() {
    var h = '';
    for (var k = 0; k < 12; k++) h += '<i style="--k:' + k + '"></i>';
    return '<span class="pt-spin">' + h + '</span>';
  }

  function removeVeil() {
    var v = d.getElementById('pt-veil');
    if (v && v.parentNode) v.parentNode.removeChild(v);
  }

  function show() {
    var ov = d.createElement('div');
    ov.id = 'pt-veil';
    if (isNight()) ov.className = 'pt-night';
    ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML =
      '<div class="pt-stage">' +
        '<div class="pt-lane">' +
          '<div class="pt-run"><div class="pt-go"><div class="pt-pack">' + spokes() + catHTML() + '</div></div></div>' +
          '<div class="pt-track"><i></i></div>' +
        '</div>' +
        '<p class="pt-cap">MÈO HẦU ĐANG DẮT BẠN ĐI…</p>' +
      '</div>';
    root.appendChild(ov);

    /* quãng đường mèo chạy = bề rộng thanh */
    try {
      var tr = ov.querySelector('.pt-track');
      if (tr && tr.offsetWidth) ov.style.setProperty('--run', tr.offsetWidth + 'px');
    } catch (e) {}

    var t0 = Date.now(), done = false;
    function close() {
      if (done) return;
      done = true;
      ov.className += ' pt-bye';
      setTimeout(removeVeil, FADE + 100);
    }
    function ready() { setTimeout(close, Math.max(0, DUR - (Date.now() - t0))); }
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ready);
    else ready();
    setTimeout(close, MAXMS); /* không bao giờ kẹt */
  }

  /* Back/Forward (kể cả bfcache): luôn gỡ màn phủ, không để kẹt */
  window.addEventListener('pageshow', function (e) { if (e.persisted) removeVeil(); });
  window.addEventListener('pagehide', removeVeil);

  /* ============ Quyết định có hiện không ============ */
  var viaLink = takeFlag();
  if (reduced() || inFrame()) return;
  try { if (/(^|[?&])embedded=1(&|$)/.test(location.search)) return; } catch (e) {}
  if (navType() !== 'navigate') return;          /* F5, Back, Forward → vào bình thường */
  if (fromSameSitePage() || viaLink) show();     /* mở tab mới / gõ link → referrer rỗng → không hiện */
})();
