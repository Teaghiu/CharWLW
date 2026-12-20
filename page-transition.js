/* TeaGhiu · Chuyển trang kiểu COMIC v1 — mèo hầu chạy trên đầu thanh tiến trình 🐾
   - Chỉ hiện khi BẤM LINK chuyển trang trong web (cùng tên miền, file .html)
   - Mở tab mới / F5 / mở thẳng đường dẫn → vào bình thường, KHÔNG hiện
   - Bấm link → màn phủ: mèo nhún nhảy chạy dọc đầu thanh 0→100% (~1.1s) + bụi nhỏ → sang trang mới
   - Trang mới mở xong → màn phủ mờ dần đi
   Tự contain (CSS + HTML nằm trong file này) — chỉ cần 1 dòng <script src="page-transition.js"></script> */
(function () {
  'use strict';
  if (window.__PT__) return;
  window.__PT__ = true;

  var FLAG = 'teaghiu_pt_v1';
  var REDUCED = false;
  try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function getFlag() { try { return sessionStorage.getItem(FLAG); } catch (e) { return null; } }
  function setFlag() { try { sessionStorage.setItem(FLAG, String(Date.now())); } catch (e) {} }
  function clearFlag() { try { sessionStorage.removeItem(FLAG); } catch (e) {} }

  var CSS =
    '#pt-veil{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;' +
    'background:linear-gradient(180deg,#A9C8EC 0%,#D9E6EF 55%,#F3DFD2 100%);opacity:0;transition:opacity .32s}' +
    '#pt-veil.pt-on{opacity:1}#pt-veil.pt-bye{opacity:0;pointer-events:none}' +
    '.pt-stage{width:min(76vw,340px)}' +
    '.pt-runner{position:relative;width:100%;height:78px;margin-bottom:-6px;pointer-events:none}' +
    '.pt-paw{position:absolute;left:0;bottom:0;display:block;will-change:left}' +
    '.pt-run .pt-paw{animation:ptSlide 1.05s cubic-bezier(.55,.1,.45,.9) forwards}' +
    '.pt-full .pt-paw{left:calc(100% - 64px)}' +
    '.pt-cat{display:block;width:64px;height:64px;border-radius:20px;background:#fff;overflow:hidden;' +
    'box-shadow:0 10px 22px rgba(18,45,72,.22);transform-origin:50% 92%;' +
    'animation:ptBounce .55s cubic-bezier(.4,0,.6,1) infinite}' +
    '.pt-cat img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.pt-dust{position:absolute;bottom:-3px;width:10px;height:10px;border-radius:50%;' +
    'background:rgba(255,255,255,.95);opacity:0;animation:ptDust .55s ease-out infinite}' +
    '.pt-dust.d1{left:-9px}.pt-dust.d2{right:-9px;animation-delay:.16s}' +
    '.pt-track{width:100%;height:12px;border-radius:99px;background:rgba(255,255,255,.78);' +
    'box-shadow:inset 0 1px 3px rgba(60,140,200,.25);overflow:hidden}' +
    '.pt-track i{display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,#EDA082,#FFF3D8)}' +
    '.pt-run .pt-track i{animation:ptFill 1.05s cubic-bezier(.55,.1,.45,.9) forwards}' +
    '.pt-full .pt-track i{width:100%}' +
    '.pt-cap{margin:12px 0 0;font:800 12px/1 system-ui,-apple-system,sans-serif;color:#fff;' +
    'letter-spacing:.14em;text-align:center;text-shadow:0 1px 4px rgba(20,45,80,.28)}' +
    '@keyframes ptFill{to{width:100%}}' +
    '@keyframes ptSlide{to{left:calc(100% - 64px)}}' +
    '@keyframes ptBounce{0%{transform:translateY(0) scale(1.05,.92) rotate(-2deg)}' +
    '30%{transform:translateY(-10px) scale(.92,1.1) rotate(2deg)}' +
    '55%{transform:translateY(0) scale(1.12,.86) rotate(-1deg)}' +
    '75%{transform:translateY(-4px) scale(.97,1.03) rotate(1deg)}' +
    '100%{transform:translateY(0) scale(1.05,.92) rotate(-2deg)}}' +
    '@keyframes ptDust{0%{opacity:.9;transform:translate(0,0) scale(.6)}' +
    '100%{opacity:0;transform:translate(-4px,-6px) scale(1.3)}}' +
    '@media(prefers-reduced-motion:reduce){.pt-cat,.pt-dust{animation:none}}';

  function build(full) {
    if (!document.getElementById('pt-style')) {
      var st = document.createElement('style');
      st.id = 'pt-style';
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    var ov = document.createElement('div');
    ov.id = 'pt-veil';
    ov.setAttribute('aria-label', 'Đang chuyển trang');
    ov.innerHTML =
      '<div class="pt-stage ' + (full ? 'pt-full' : 'pt-run') + '">' +
        '<div class="pt-runner">' +
          '<span class="pt-paw">' +
            '<span class="pt-dust d1"></span><span class="pt-dust d2"></span>' +
            '<span class="pt-cat"><img src="icon.jpg" alt=""></span>' +
          '</span>' +
        '</div>' +
        '<div class="pt-track"><i></i></div>' +
        '<p class="pt-cap">MÈO HẦU ĐANG DẮT BẠN ĐI…</p>' +
      '</div>';
    return ov;
  }

  /* —— PHA 2: trang mới vừa mở (chỉ khi đến từ một cú bấm link có gắn cờ) —— */
  function showArrival() {
    if (getFlag() === null) return;
    clearFlag();
    var ov = build(true);
    document.documentElement.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('pt-on'); });
    var done = false;
    function close() {
      if (done) return;
      done = true;
      ov.classList.add('pt-bye');
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 380);
    }
    if (document.readyState === 'complete') setTimeout(close, 450);
    else {
      window.addEventListener('load', function () { setTimeout(close, 200); });
      setTimeout(close, 1100); /* trang load quá 1.1s vẫn tự mờ đi, không chặn người dùng */
    }
  }

  /* —— PHA 1: bấm link nội bộ → chặn, mở màn phủ, chạy xong mới nhảy trang —— */
  function internalLink(a) {
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return false;
    var h = a.getAttribute('href') || '';
    if (!h || h.charAt(0) === '#' || /^(javascript|mailto|tel|data):/i.test(h)) return false;
    var u;
    try { u = new URL(h, location.href); } catch (e) { return false; }
    if (u.origin !== location.origin) return false;
    if (!/\.html?$/i.test(u.pathname)) return false;
    if (u.pathname === location.pathname && u.search === location.search) return false; /* tải lại trang đó */
    return true;
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; /* mở tab mới — để tự nhiên */
    var t = e.target;
    var a = (t && t.closest) ? t.closest('a') : null;
    if (!internalLink(a)) return;
    e.preventDefault();
    setFlag();
    var ov = build(false);
    document.documentElement.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('pt-on'); });
    var go = function () {
      var nav = window.__ptNavigate || function (h) { location.href = h; };
      nav(a.href);
    };
    if (REDUCED) setTimeout(go, 260);
    else setTimeout(go, 1200);
  });

  showArrival();
})();
