/* Test widget giờ cố định: hòm thư chim (7–10h & 21–23h) + hộp cơm (11–13h) + nút xem thử menu ☰ */
const { JSDOM, VirtualConsole } = require('/home/user/CharWLW/.testtmp/node_modules/jsdom');
const fs = require('fs');
const DIR = '/home/user/CharWLW/';

function buildPage(ts, seed) {
  let html = fs.readFileSync(DIR + 'thu-vien.html', 'utf-8');
  html = html.replace('<script src="chars-data.js"></script>', '<script>' + fs.readFileSync(DIR + 'chars-data.js', 'utf-8') + '</script>');
  html = html.replace('<script src="click-sound.js"></script>', '');
  html = html.replace('<script src="music-player-v4.js"></script>', '');
  html = html.replace('<script src="greeting-mail.js"></script>', '<script>' + fs.readFileSync(DIR + 'greeting-mail.js', 'utf-8') + '</script>');
  html = html.replace('<script src="bento-lunch.js"></script>', '<script>' + fs.readFileSync(DIR + 'bento-lunch.js', 'utf-8') + '</script>');
  html = html.replace(/<script src="notifs\.js[^"]*"[^>]*><\/script>/, '');
  html = html.replace(/<script src="chrome\.js[^"]*"[^>]*><\/script>/, '');
  html = html.replace(/<script src="[^"]+"[^>]*><\/script>/g, ''); // mọi script ngoài còn lại: bỏ (jsdom không tải được)
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = String(e.message || e); if (/Not implemented|Could not load/.test(m)) return; errors.push(m); });
  const dom = new JSDOM(html, {
    url: 'https://teaghiu.test/thu-vien.html', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(win) {
      const Real = Date;
      class FakeDate extends Real { constructor(...a) { a.length ? super(...a) : super(ts); } }
      FakeDate.now = () => ts; FakeDate.parse = Real.parse; FakeDate.UTC = Real.UTC;
      win.Date = FakeDate;
      if (seed) for (const [k, v] of Object.entries(seed)) { try { win.localStorage.setItem(k, v); } catch (e) {} }
    },
  });
  dom.window.onerror = m => errors.push(String(m));
  return { dom, errors };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✔ ' + m); } else { fail++; console.log('  ✘ ' + m); } };
const mail = d => d.getElementById('teaghiu-greeting-host').shadowRoot;
const bento = d => d.getElementById('teaghiu-bento-host').shadowRoot;
const VN = (h, m = 0) => Date.UTC(2026, 11, 15, h - 7, m); // 15/12/2026 giờ VN (UTC+7)

(async () => {
  console.log('A) GIỜ 14:39 — ngoài khung: cả 2 ẩn, nhưng có nút xem thử');
  {
    const { dom, errors } = buildPage(VN(14, 39));
    const d = dom.window.document;
    await sleep(500);
    ok(mail(d).querySelector('#widget').hidden === true, '14:39 → hòm thư chim ẨN (đúng khung 7–10h & 21–23h)');
    ok(bento(d).querySelector('#launcher').hidden === true, '14:39 → hộp cơm ẨN (đúng khung 11–13h)');
    ok(!!d.getElementById('tgMailBtn') && !!d.getElementById('tgBentoBtn'), 'menu ☰ có 2 nút "Xem thư chào (thử)" + "Xem hộp cơm (thử)"');
    d.getElementById('tgMailBtn').click();
    ok(mail(d).querySelector('#letter').classList.contains('visible'), 'bấm "Xem thư chào (thử)" → lá thư mở NGAY không kể giờ');
    ok(/Bản xem thử/.test(mail(d).querySelector('#dayLabel').textContent), 'thư có dấu "Bản xem thử ♡"');
    ok(/Chào ngày mới|tối bình yên/.test(mail(d).querySelector('#heading').textContent), 'nội dung lời chào đúng định dạng');
    d.getElementById('tgBentoBtn').click();
    ok(bento(d).querySelector('#card').hidden === false, 'bấm "Xem hộp cơm (thử)" → thẻ hộp cơm mở NGAY');
    ok(bento(d).querySelector('#name').textContent.length > 0, 'thẻ có tên nhân vật hôm nay');
    d.getElementById('tgMailBtn').click();
    await sleep(60);
    ok(mail(d).querySelector('#letter').classList.contains('visible'), 'mở lại thư xem thử sau khi mở thẻ cơm — vẫn chạy được');
    ok(errors.length === 0, 'không lỗi runtime' + (errors.length ? ' → ' + errors.join(';;') : ''));
  }

  console.log('B) XEM THỬ KHÔNG ĂN CỜ "ĐÃ ĐỌC" — giờ thật vẫn hoạt động');
  {
    const { dom } = buildPage(VN(14, 39));
    const w = dom.window, d = w.document;
    await sleep(400);
    d.getElementById('tgMailBtn').click();
    await sleep(80);
    mail(d).querySelector('#close').click();           // đóng thư xem thử
    await sleep(80);
    const rec = w.localStorage.getItem('teaghiu_greeting_read_v1');
    ok(rec === null || rec === '{}', 'xem thử thư KHÔNG ghi cờ đã đọc (localStorage sạch)');
    d.getElementById('tgBentoBtn').click();
    await sleep(80);
    bento(d).querySelector('#close').click();          // đóng thẻ xem thử
    await sleep(80);
    const rec2 = JSON.parse(w.localStorage.getItem('teaghiu_bento_daily_v1') || '{}');
    ok(rec2.read !== true, 'xem thử hộp cơm KHÔNG ghi cờ "đã dùng bữa"');
  }

  console.log('C) ĐÚNG KHUNG GIỜ — widget hiện như cũ');
  {
    const { dom } = buildPage(VN(12));
    const d = dom.window.document;
    await sleep(500);
    ok(bento(d).querySelector('#launcher').hidden === false, '12h trưa → hộp cơm HIỆN (khung 11–13h)');
    ok(mail(d).querySelector('#widget').hidden === true, '12h trưa → hòm thư vẫn ẩn (hết khung sáng, chưa tới tối)');
    const { dom: d2 } = buildPage(VN(8));
    await sleep(500);
    ok(mail(d2.window.document).querySelector('#widget').hidden === false, '8h sáng → hòm thư chim HIỆN (khung 7–10h)');
    const { dom: d3 } = buildPage(VN(22));
    await sleep(500);
    ok(mail(d3.window.document).querySelector('#widget').hidden === false, '22h tối → hòm thư chim HIỆN (khung 21–23h)');
  }

  console.log('D) CỜ "ĐÃ ĐỌC/ĐÃ ĂN" — đọc rồi thì ẩn (giữ nguyên thiết kế 1 lần/ngày)');
  {
    const day = '2026-12-15';
    /* lấy record THẬT (đủ link+name) từ lần chạy đầu rồi mới gắn cờ đã đọc */
    const first = buildPage(VN(12));
    await sleep(500);
    const raw = JSON.parse(first.dom.window.localStorage.getItem('teaghiu_bento_daily_v1'));
    raw.read = true;
    const { dom } = buildPage(VN(12), { teaghiu_bento_daily_v1: JSON.stringify(raw) });
    await sleep(500);
    ok(bento(dom.window.document).querySelector('#launcher').hidden === true, 'hộp cơm: đã mở hôm nay → ẩn cả ngày');
    const { dom: m2 } = buildPage(VN(8), { teaghiu_greeting_read_v1: JSON.stringify({ date: day, morning: true }) });
    await sleep(500);
    ok(mail(m2.window.document).querySelector('#widget').hidden === true, 'hòm thư: đã đọc thư sáng → ẩn đến buổi tối');
  }

  console.log('\nKẾT QUẢ: ' + pass + ' pass · ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('TEST CRASH:', e); process.exit(1); });
