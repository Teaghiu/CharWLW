/* Test bản thử SLOT REQ "Mèo gom xu" (req-slot-test.html) */
const { JSDOM, VirtualConsole } = require('/home/user/CharWLW/.testtmp/node_modules/jsdom');
const fs = require('fs');
const DIR = '/home/user/CharWLW/';
const HTML = fs.readFileSync(DIR + 'req-slot-test.html', 'utf-8');

function loadPage(url, seed) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = String(e.message || e); if (/Not implemented|Could not load/i.test(m)) return; errors.push(m); });
  const dom = new JSDOM(HTML, {
    url: 'https://teaghiu.test/req-slot-test.html' + (url || ''), runScripts: 'dangerously',
    pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(win) { if (seed) seed(win); },
  });
  dom.window.onerror = m => errors.push(String(m));
  return { dom, errors };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✔ ' + m); } else { fail++; console.log('  ✘ ' + m); } };

(async () => {
  console.log('A) MÈO + NỀN CHẠY (SVG + CSS, không GIF)');
  {
    const { dom, errors } = loadPage('');
    const w = dom.window, d = w.document;
    await sleep(300);
    const stage = d.getElementById('catStage');
    ok(!!stage, 'có sân khấu mèo (#catStage)');
    ok(stage.querySelectorAll('svg.cat').length === 1, 'mèo là SVG (1 svg.cat)');
    ok(!!stage.querySelector('.cat-bg') && !!stage.querySelector('.cat-paws'), 'nền chạy: sọc + vết chân 🐾');
    ok(d.querySelectorAll('svg.cat').length === 2, 'mèo xuất hiện 2 chỗ (thẻ + popup mini)');
    ok(d.querySelector('svg.cat').getAttribute('class').includes('st1'), 'mặc định = mức 1 XU');
    ok(!/\.gif/i.test(HTML), 'không dùng GIF');
    ok(/@keyframes run/.test(HTML) && /@keyframes chew/.test(HTML), 'có animation chạy nền + gặm xu');
    ok(stage.querySelector('.stage-cap').textContent.length > 5, 'có dòng chú thích mức tiền');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  console.log('B) BẤM MÈO → POPUP HỎI MUỐN THÊM SLOT');
  {
    const { dom, errors } = loadPage('');
    const w = dom.window, d = w.document;
    await sleep(250);
    d.getElementById('catStage').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(60);
    ok(!d.getElementById('pop').hidden, 'bấm mèo → popup hiện');
    ok(/Liệu bạn có muốn thêm 1 slot\?/.test(d.getElementById('popAsk').textContent), 'đúng câu hỏi mockup');
    ok(/Để sau/.test(d.body.textContent) && /Tôi muốn thêm/.test(d.getElementById('btnWant').textContent), 'có 2 nút Để sau / Tôi muốn thêm');
    d.getElementById('btnLater').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(40);
    ok(d.getElementById('pop').hidden, '"Để sau" → popup đóng');
    const o1raw = w.localStorage.getItem('req_slot_test_v1');
    const o1 = o1raw ? JSON.parse(o1raw) : { wishes: 0 };
    ok(o1.wishes === 0, '"Để sau" không ghi lượt muốn');
    d.getElementById('catStage').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    d.getElementById('btnWant').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(60);
    const o2 = JSON.parse(w.localStorage.getItem('req_slot_test_v1'));
    ok(o2.wishes === 1, '"Tôi muốn thêm" → ghi nhận 1 lượt');
    ok(/Đã ghi nhận/.test(d.getElementById('popDone').textContent), 'popup chuyển sang trạng thái cảm ơn');
    d.getElementById('popDoneX').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    d.getElementById('catStage').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(40);
    ok(/Bạn đã chọn rồi/.test(d.getElementById('popAlready').textContent), 'bấm lại lần nữa → "mỗi thiết bị 1 lượt" (không cộng thêm)');
    const o3 = JSON.parse(w.localStorage.getItem('req_slot_test_v1'));
    ok(o3.wishes === 1, 'lượt muốn vẫn là 1 (chống spam cùng thiết bị)');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  console.log('C) THANG TIỀN: 1 XU → VÀI XU → TIỀN GIẤY → CUỘN NHỎ');
  {
    const { dom } = loadPage('');
    const w = dom.window, d = w.document;
    await sleep(250);
    const st = () => d.querySelector('#catWrapBig svg.cat').getAttribute('class');
    ok(/st1/.test(st()), '0 lượt muốn → mức 1 xu');
    d.getElementById('tPlus1').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(40);
    ok(/st1/.test(st()), '1 lượt muốn → vẫn 1 xu');
    d.getElementById('tPlus1').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(40);
    ok(/st2/.test(st()), '2 lượt muốn → VÀI XU');
    d.getElementById('tPlus5').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(40);
    ok(/st3/.test(st()), '7 lượt muốn → TIỀN GIẤY');
    ok(/TIỀN GIẤY|tiền giấy/i.test(d.getElementById('stageCap').textContent), 'chú thích đổi theo mức');
    d.getElementById('tPlus5').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(40);
    ok(/st4/.test(st()), '12 lượt muốn → CUỘN TIỀN NHỎ');
  }

  console.log('D) #ADMIN: tổng lượt muốn là SỠ XX (KHÔNG XX/XX) + mở slot tự cập nhật');
  {
    const { dom, errors } = loadPage('#admin');
    const w = dom.window, d = w.document;
    await sleep(250);
    ok(!d.getElementById('v-admin').hidden && d.getElementById('v-user').hidden, 'link #admin → vào phía quản trị');
    ok(!d.getElementById('admGate').hidden, 'có cổng mật khẩu quản trị');
    d.getElementById('admPass').value = 'admin';
    d.getElementById('admGo').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(50);
    ok(!d.getElementById('admCard').hidden, 'đúng mật khẩu (admin) → vào thẻ #ADMIN');
    /* giả lập số lượt muốn do thiết bị khác gửi: ghi dữ liệu đúng kỳ tháng hiện tại */
    const now = new Date();
    const vn = new Date(now.getTime() + (7*60 + now.getTimezoneOffset())*60000);
    const period = vn.getFullYear() + '-' + String(vn.getMonth()+1).padStart(2,'0');
    w.localStorage.setItem('req_slot_test_v1', JSON.stringify({ period, wishes: 7, extra: 0, wished: [] }));
    w.dispatchEvent(new w.StorageEvent('storage', { key: 'req_slot_test_v1' }));
    await sleep(80);
    ok(/Tổng lượt muốn tháng này/.test(d.getElementById('admCard').textContent), 'có nhãn "Tổng lượt muốn tháng này"');
    const total = d.getElementById('wishTotal').textContent;
    ok(total === '7', 'tổng hiển thị SỐ TRẦN TRỤI "7" (không phải "7 / 1")');
    ok(!/\d+\s*\/\s*\d+/.test(d.getElementById('admCard').textContent), 'không tồn tại dạng XX/XX trong thẻ ADMIN');
    ok(/Đã hết slot/.test(d.getElementById('admPill').textContent), 'trạng thái = Đã hết slot');
    d.getElementById('btnOpenSlot').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(50);
    ok(/Còn slot/.test(d.getElementById('admPill').textContent), 'bấm "Mở thêm slot" → trạng thái Còn slot');
    const o = JSON.parse(w.localStorage.getItem('req_slot_test_v1'));
    ok(o.extra === 1, 'dữ liệu ghi extra=1');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  console.log('E) TỰ CẬP NHẬT KHÔNG TẢI LẠI (tab người dùng nhận thay đổi)');
  {
    const { dom } = loadPage('');
    const w = dom.window, d = w.document;
    await sleep(250);
    ok(!/Có slot mới/.test(d.getElementById('openbox').textContent) || d.getElementById('openbox').hidden, 'ban đầu: chưa có slot mới');
    /* như thể thiết bị khác vừa mở slot → storage event */
    const now2 = new Date();
    const vn2 = new Date(now2.getTime() + (7*60 + now2.getTimezoneOffset())*60000);
    const per2 = vn2.getFullYear() + '-' + String(vn2.getMonth()+1).padStart(2,'0');
    w.localStorage.setItem('req_slot_test_v1', JSON.stringify({ period: per2, wishes: 3, extra: 1, wished: [] }));
    w.dispatchEvent(new w.StorageEvent('storage', { key: 'req_slot_test_v1' }));
    await sleep(80);
    ok(!d.getElementById('openbox').hidden, 'tab người dùng đổi sang "🎉 Có slot mới" NGAY (không tải lại)');
    ok(/Còn slot|Đã hết slot/.test(d.body.textContent), 'trạng thái render lại đúng');
  }

  console.log('F) TIỆN ÍCH PHỤ');
  {
    const { dom } = loadPage('');
    const w = dom.window, d = w.document;
    await sleep(250);
    ok(HTML.includes('prefers-reduced-motion'), 'có tôn trọng prefers-reduced-motion');
    ok(/BroadcastChannel/.test(HTML) && /addEventListener\('storage'/.test(HTML), 'đồng bộ đa tab: BroadcastChannel + storage event');
    d.getElementById('btnCardX').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(40);
    ok(d.getElementById('reqCard').hidden && !d.getElementById('btnReopen').hidden, 'đóng thẻ REQ → có nút mở lại');
  }

  console.log('\nKẾT QUẢ: ' + pass + ' pass · ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('TEST CRASH:', e); process.exit(1); });
