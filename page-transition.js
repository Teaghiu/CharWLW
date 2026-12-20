/* TeaGhiu · page-transition.js v3 (pt3) — Chuyển trang kiểu COMIC 🐾
   ─────────────────────────────────────────────────────────────
   • Hiện màn chuyển trang (~1.1s + mờ 0.3s) khi VỪA ĐẾN một trang mới từ trang khác trong web
     (bấm tab dưới, menu ☰, thẻ nhân vật, link, hoặc code location.href…).
   • KHÔNG hiện khi: mở tab mới / gõ link / F5 tải lại / nút Back-Forward / chạy trong iframe (Khu rừng).
   • Mèo hầu đứng trên đầu thanh tiến trình, chạy 0→100%, nhún nhảy; hoa hai bên lắc.
     Trên đầu mèo có loader "tia nan hoa" (12 tia tối dần quanh vòng).
   • Dùng 1 dòng trong <head> của mỗi trang:  <script src="page-transition.js?v=pt3"></script>
   • Mèo được VẼ BẰNG SVG (không dùng ảnh, không có khung). File này cũng vẽ mèo cho màn chào index.html
     (chỗ nào có <span class="tgc" data-tgc></span> sẽ được điền mèo).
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
    /* ---- CON MÈO vẽ bằng SVG (không ảnh, không khung). --w = bề rộng mèo ---- */
    '.tgc{display:block;position:relative;width:var(--w,120px);height:calc(var(--w,120px)*.6);pointer-events:none}' +
    '.tgc-hop{display:block;width:100%;height:100%;transform-origin:50% 100%;will-change:transform;' +
      'animation:tgcHop .56s cubic-bezier(.4,0,.6,1) infinite}' +
    '.tgc-svg{display:block;width:100%;height:100%;overflow:visible}' +
    '.tgc-svg .al,.tgc-svg .ar,.tgc-svg .eL,.tgc-svg .eR,.tgc-svg .f1,.tgc-svg .f2,.tgc-svg .ln{transform-box:view-box}' +
    '.tgc-svg .al{transform-origin:78px 80px;animation:tgcAL .56s ease-in-out infinite}' +
    '.tgc-svg .ar{transform-origin:122px 80px;animation:tgcAR .56s ease-in-out infinite}' +
    '.tgc-svg .eL{transform-origin:76px 32px;animation:tgcEar .28s ease-in-out infinite alternate}' +
    '.tgc-svg .eR{transform-origin:124px 32px;animation:tgcEar .28s ease-in-out infinite alternate-reverse}' +
    '.tgc-svg .f1{animation:tgcFt .28s ease-in-out infinite alternate}' +
    '.tgc-svg .f2{animation:tgcFt .28s ease-in-out infinite alternate-reverse}' +
    '.tgc-svg .ln{animation:tgcLn .28s ease-in-out infinite alternate}' +
    '@keyframes tgcHop{' +
      '0%{transform:translateY(0) scale(1.08,.9) rotate(-3deg)}' +
      '28%{transform:translateY(calc(var(--w,120px)*-.12)) scale(.92,1.1) rotate(3deg)}' +
      '52%{transform:translateY(0) scale(1.1,.88) rotate(-2deg)}' +
      '76%{transform:translateY(calc(var(--w,120px)*-.05)) scale(.97,1.03) rotate(2deg)}' +
      '100%{transform:translateY(0) scale(1.08,.9) rotate(-3deg)}}' +
    '@keyframes tgcAL{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(10deg)}}' +
    '@keyframes tgcAR{0%,100%{transform:rotate(10deg)}50%{transform:rotate(-9deg)}}' +
    '@keyframes tgcEar{from{transform:rotate(-7deg)}to{transform:rotate(6deg)}}' +
    '@keyframes tgcFt{from{transform:translateY(0)}to{transform:translateY(-5px)}}' +
    '@keyframes tgcLn{from{opacity:.15}to{opacity:1}}' +
    '@keyframes tgcLift{0%,52%,100%{transform:translateY(0)}' +
      '28%{transform:translateY(calc(var(--w,120px)*-.12))}76%{transform:translateY(calc(var(--w,120px)*-.05))}}' +

    /* đặt SAU các rule animation (shorthand sẽ reset play-state): màn chào index tạm dừng đến khi bấm GHÉ VÔ */
    '.tgc,.tgc .tgc-hop,.tgc .tgc-svg *{animation-play-state:var(--tgc-ps,running)}' +

    /* ---- MÀN PHỦ CHUYỂN TRANG ---- */
    '#pt-veil{--w:116px;position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;display:grid;place-items:center;' +
      'background:radial-gradient(rgba(255,255,255,.16) 1.6px,transparent 1.9px) 0 0/16px 16px,' +
      'linear-gradient(178deg,#4774AE 0%,#5B87BF 26%,#9AC9CF 58%,#F3D7C6 82%,#EDA082 100%);' +
      'opacity:1;transition:opacity ' + FADE + 'ms ease}' +
    '#pt-veil.pt-night{background:radial-gradient(rgba(255,255,255,.06) 1.6px,transparent 1.9px) 0 0/16px 16px,' +
      'linear-gradient(180deg,#1D3556 0,#0E1B2E 55%,#0A1422 100%)}' +
    '#pt-veil.pt-bye{opacity:0;pointer-events:none}' +
    '.pt-stage{width:min(88vw,400px)}' +
    '.pt-lane{padding:0 calc(var(--w)/2)}' +
    '.pt-run{position:relative;height:calc(var(--w)*.6 + 46px)}' +
    '.pt-go{position:absolute;left:0;bottom:-3px;width:0;height:0;will-change:transform;' +
      'animation:ptRun ' + DUR + 'ms ' + EASE + ' forwards}' +
    '.pt-pack{position:absolute;left:0;bottom:0;display:flex;flex-direction:column;align-items:center;' +
      '-webkit-transform:translateX(-50%);transform:translateX(-50%)}' +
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
    '@media (prefers-reduced-motion:reduce){.tgc-hop,.tgc-svg *{animation:none!important}}';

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
  /* ---------- MÈO HẦU vẽ bằng SVG (comic: nét viền đậm, màu phẳng) ---------- */
  var L = '#1D2B45';
  function yflower(x, y, k) { /* hoa vàng nhiều cánh */
    var r = 6.5 * k, p = 4.2 * k, o = '', v = [[-1, 0], [1, 0], [0, -1], [0, 1]], i;
    for (i = 0; i < 4; i++)
      o += '<circle cx="' + (x + v[i][0] * r) + '" cy="' + (y + v[i][1] * r) + '" r="' + p + '" fill="#FFD84D" stroke="' + L + '" stroke-width="2.4"/>';
    return o + '<circle cx="' + x + '" cy="' + y + '" r="' + (r + .6 * k) + '" fill="#FFD84D" stroke="none"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (1.8 * k) + '" fill="#F2A900" stroke="none"/>';
  }
  function rose(x, y, r, c) { /* hoa hồng */
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" stroke-width="3"/>' +
      '<path d="M' + (x - r * .45) + ' ' + y + 'Q' + x + ' ' + (y - r * .6) + ' ' + (x + r * .45) + ' ' + y +
      'Q' + x + ' ' + (y + r * .45) + ' ' + (x - r * .1) + ' ' + (y + r * .1) + '" fill="none" stroke-width="2"/>';
  }
  function catSVG() {
    return '<svg class="tgc-svg" viewBox="0 0 200 120" aria-hidden="true" focusable="false">' +
      '<g stroke="' + L + '" stroke-linejoin="round" stroke-linecap="round" stroke-width="4">' +
      '<ellipse cx="100" cy="113" rx="40" ry="5" fill="rgba(29,43,69,.22)" stroke="none"/>' +
      /* giày (chạy luân phiên) */
      '<ellipse class="f1" cx="86" cy="108" rx="10" ry="5.5" fill="' + L + '"/>' +
      '<ellipse class="f2" cx="114" cy="108" rx="10" ry="5.5" fill="' + L + '"/>' +
      /* tai */
      '<g class="eL"><path d="M66 36L62 10Q78 14 90 28Z" fill="#fff"/><path d="M69 31L67 19Q74 21 81 28Z" fill="#FFB8C8" stroke="none"/></g>' +
      '<g class="eR"><path d="M134 36L138 10Q122 14 110 28Z" fill="#fff"/><path d="M131 31L133 19Q126 21 119 28Z" fill="#FFB8C8" stroke="none"/></g>' +
      /* váy hầu + tạp dề + nơ */
      '<path d="M74 76Q100 70 126 76L137 106Q100 113 63 106Z" fill="#2B3350"/>' +
      '<path d="M86 78Q100 83 114 78L119 106Q100 111 81 106Z" fill="#fff" stroke-width="3"/>' +
      '<path d="M100 82L89 75L89 89Z M100 82L111 75L111 89Z" fill="' + L + '" stroke-width="2.5"/>' +
      '<circle cx="100" cy="82" r="3.4" fill="#fff" stroke-width="2"/>' +
      /* tay trái cầm bó hồng + hoa vàng */
      '<g class="al">' +
        '<path d="M78 80Q66 82 58 89" fill="none" stroke-width="13"/><path d="M78 80Q66 82 58 89" fill="none" stroke="#2B3350" stroke-width="6.5"/>' +
        '<ellipse cx="38" cy="98" rx="6" ry="3" fill="#4FB26A" transform="rotate(-25 38 98)" stroke-width="2.5"/>' +
        rose(40, 82, 11, '#E8547A') + rose(27, 90, 8, '#FF8FA8') + rose(45, 69, 7.5, '#FFB3C6') +
        '<circle cx="57" cy="89" r="6.5" fill="#fff" stroke-width="3"/>' +
        yflower(22, 104, 1) + yflower(36, 106, 1) + yflower(50, 105, .9) +
      '</g>' +
      /* tay phải cầm hoa vàng */
      '<g class="ar">' +
        '<path d="M122 80Q134 82 142 89" fill="none" stroke-width="13"/><path d="M122 80Q134 82 142 89" fill="none" stroke="#2B3350" stroke-width="6.5"/>' +
        yflower(160, 94, 1.05) + yflower(176, 102, 1) + yflower(190, 96, .9) + yflower(150, 104, .85) +
        '<circle cx="143" cy="89" r="6.5" fill="#fff" stroke-width="3"/>' +
      '</g>' +
      /* đầu */
      '<ellipse cx="100" cy="49" rx="38" ry="27" fill="#fff"/>' +
      /* băng đô hầu gái */
      '<path d="M69 36Q100 14 131 36Q100 27 69 36Z" fill="#fff" stroke-width="3"/>' +
      '<circle cx="85" cy="25" r="4.2" fill="#fff" stroke-width="2.5"/><circle cx="100" cy="21.5" r="4.2" fill="#fff" stroke-width="2.5"/><circle cx="115" cy="25" r="4.2" fill="#fff" stroke-width="2.5"/>' +
      /* mặt: mắt to tròn kiểu ngốc */
      '<circle cx="84" cy="52" r="9.5" fill="' + L + '"/><circle cx="116" cy="52" r="9.5" fill="' + L + '"/>' +
      '<circle cx="80.8" cy="48.6" r="3.2" fill="#fff" stroke="none"/><circle cx="112.8" cy="48.6" r="3.2" fill="#fff" stroke="none"/>' +
      '<circle cx="87" cy="55" r="1.4" fill="#fff" stroke="none"/><circle cx="119" cy="55" r="1.4" fill="#fff" stroke="none"/>' +
      '<ellipse cx="68" cy="61" rx="6" ry="3.4" fill="#FF9DB4" stroke="none" opacity=".6"/><ellipse cx="132" cy="61" rx="6" ry="3.4" fill="#FF9DB4" stroke="none" opacity=".6"/>' +
      '<path d="M97 59L103 59L100 63Z" fill="#FF8FA8" stroke-width="1.8"/>' +
      '<path d="M92 65Q96 69 100 65Q104 69 108 65" fill="none" stroke-width="2.4"/>' +
      '</g>' +
      /* vạch chuyển động trên đầu */
      '<g class="ln" fill="none" stroke="' + L + '" stroke-width="2.6" stroke-linecap="round">' +
        '<path d="M52 22Q60 8 76 5"/><path d="M48 31Q55 17 70 12"/><path d="M148 22Q140 8 124 5"/><path d="M152 31Q145 17 130 12"/>' +
      '</g>' +
      '</svg>';
  }
  function catHTML() { return '<span class="tgc"><span class="tgc-hop">' + catSVG() + '</span></span>'; }

  /* điền mèo vào mọi chỗ đánh dấu data-tgc (màn chào index.html) */
  function fillCats() {
    try {
      var n = d.querySelectorAll('[data-tgc]'), i;
      for (i = 0; i < n.length; i++) if (!n[i].firstChild) n[i].innerHTML = '<span class="tgc-hop">' + catSVG() + '</span>';
    } catch (e) {}
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', fillCats); else fillCats();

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
