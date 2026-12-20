/* Test chuyển trang comic (page-transition.js) + splash mèo nhún nhảy */
const { JSDOM, VirtualConsole } = require('/home/user/CharWLW/.testtmp/node_modules/jsdom');
const fs = require('fs');
const DIR = '/home/user/CharWLW/';
const PT = fs.readFileSync(DIR + 'page-transition.js', 'utf-8');
const FLAG = 'teaghiu_pt_v1';

function loadPage(file, seedFlag) {
  let html = fs.readFileSync(DIR + file, 'utf-8');
  html = html.replace('<script src="page-transition.js"></script>', '<script>' + PT + '</script>');
  html = html.replace('<script src="chars-data.js"></script>', '<script>' + fs.readFileSync(DIR + 'chars-data.js', 'utf-8') + '</script>');
  html = html.replace(/<script src="click-sound\.js"><\/script>/, '');
  html = html.replace(/<script src="music-player-v4\.js"><\/script>/, '');
  html = html.replace(/<script src="greeting-mail\.js"><\/script>/, '');
  html = html.replace(/<script src="bento-lunch\.js"><\/script>/, '');
  html = html.replace(/<script src="[^"]+"[^>]*><\/script>/g, '');
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = String(e.message || e); if (/Not implemented|Could not load/.test(m)) return; errors.push(m); });
  const dom = new JSDOM(html, {
    url: 'https://teaghiu.test/' + file, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(win) {
      if (seedFlag) { try { win.sessionStorage.setItem(FLAG, String(Date.now())); } catch (e) {} }
      win.__ptNavigate = win.__ptNavigate || null;
    },
  });
  dom.window.onerror = m => errors.push(String(m));
  return { dom, errors };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✔ ' + m); } else { fail++; console.log('  ✘ ' + m); } };

(async () => {
  console.log('A) BẤM LINK NỘI BỘ → mèo chạy thanh tiến trình rồi mới chuyển trang');
  {
    const { dom, errors } = loadPage('thu-vien.html');
    const w = dom.window, d = w.document;
    await sleep(400);
    let navTo = null; w.__ptNavigate = h => { navTo = h; };
    ok(!d.getElementById('pt-veil'), 'ban đầu không có màn phủ');
    const link = Array.from(d.querySelectorAll('a[href="index.html"]'))[0];
    ok(!!link, 'có link nội bộ (tab Thư viện → index.html)');
    link.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
    await sleep(120);
    const veil = d.getElementById('pt-veil');
    ok(!!veil, 'bấm link → màn phủ hiện NGAY');
    ok(!!veil.querySelector('.pt-cat img'), 'màn phủ có MÈO (img icon.jpg)');
    ok(/pt-run/.test(veil.querySelector('.pt-stage').className), 'mèo + thanh đang chạy (pt-run)');
    ok(/MÈO HẦU/.test(veil.textContent), 'có dòng chú thích vui');
    ok(w.sessionStorage.getItem(FLAG) !== null, 'đã gắn cờ chuyển trang cho trang kế tiếp');
    await sleep(1250);
    ok(navTo !== null && /index\.html$/.test(navTo), 'sau ~1.2s mới CHUYỂN TRANG (không nhảy vội)');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  console.log('B) F5 / MỞ TAB MỚI / LINK NGOÀI → KHÔNG hiện màn phủ');
  {
    const { dom } = loadPage('thu-vien.html'); // không cờ
    const w = dom.window, d = w.document;
    await sleep(400);
    let navTo = null; w.__ptNavigate = h => { navTo = h; };
    ok(!d.getElementById('pt-veil'), 'mở trang thường (không cờ) → không màn phủ');
    /* link ngoài */
    const ext = d.createElement('a'); ext.href = 'https://aistudio.google.com/'; d.body.appendChild(ext);
    ext.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
    await sleep(100);
    ok(!d.getElementById('pt-veil') && navTo === null, 'link ngoài trang → không màn phủ');
    /* target=_blank */
    const blank = d.createElement('a'); blank.href = 'index.html'; blank.target = '_blank'; d.body.appendChild(blank);
    blank.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
    await sleep(100);
    ok(!d.getElementById('pt-veil'), 'link mở tab mới → không màn phủ');
    /* Ctrl+click */
    const lnk = d.createElement('a'); lnk.href = 'req.html'; d.body.appendChild(lnk);
    lnk.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }));
    await sleep(100);
    ok(!d.getElementById('pt-veil'), 'Ctrl+click → không màn phủ');
    /* link cùng trang (reload) */
    const same = d.createElement('a'); same.href = 'thu-vien.html'; d.body.appendChild(same);
    same.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
    await sleep(100);
    ok(!d.getElementById('pt-veil'), 'link về chính trang đó → không màn phủ');
  }

  console.log('C) TRANG MỚI MỞ XONG → màn phủ mờ dần, xoá cờ');
  {
    const { dom, errors } = loadPage('index.html', true);
    const w = dom.window, d = w.document;
    await sleep(300);
    ok(!!d.getElementById('pt-veil'), 'đến trang mới có cờ → màn phủ hiện liền (không chớp trắng)');
    ok(/pt-full/.test(d.querySelector('.pt-stage').className), 'thanh đã đầy 100% + mèo đứng cuối thanh (pt-full)');
    ok(w.sessionStorage.getItem(FLAG) === null, 'cờ đã bị xoá ngay (F5 sau đó sẽ bình thường)');
    await sleep(1500);
    ok(!d.getElementById('pt-veil'), 'màn phủ tự MỜ ĐI và bị gỡ khỏi trang');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  console.log('D) MÀN CHÀO (splash) — mèo nhún nhảy kiểu comic');
  {
    const css = fs.readFileSync(DIR + 'style.css', 'utf-8');
    const idx = fs.readFileSync(DIR + 'index.html', 'utf-8');
    ok(/@keyframes spSquish/.test(css) && /splash-icon{[^}]*spSquish/.test(css), 'icon màn chào đổi float → spSquish (co giãn nghiêng lắc comic)');
    ok(/@keyframes spHop/.test(idx) && /sp-bird img{[^}]*spHop/.test(idx), 'mèo bay theo thanh có spHop (nhún nhảy, nghiêng ±4°)');
    ok(idx.includes('<script src="page-transition.js"></script>'), 'index.html đã gắn page-transition.js');
  }

  console.log('\nKẾT QUẢ: ' + pass + ' pass · ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('TEST CRASH:', e); process.exit(1); });
