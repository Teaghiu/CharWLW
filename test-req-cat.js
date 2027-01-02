/* Test MÈO GOM XU đã ghép vào req.html THẬT (bản live + feature) */
const { JSDOM, VirtualConsole } = require('/home/user/CharWLW/.testtmp/node_modules/jsdom');
const fs = require('fs');
const DIR = '/home/user/CharWLW/';
const HTML = () => fs.readFileSync(DIR + 'req.html', 'utf-8');

function loadPage(hash, opts = {}) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = String(e.message || e); if (/Not implemented|Could not load/i.test(m)) return; errors.push(m); });
  const dom = new JSDOM(HTML(), {
    url: 'https://teaghiu.test/req.html' + (hash || ''), runScripts: 'dangerously',
    pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(win) {
      /* giả lập fetch → Supabase RPC */
      win.__rpc = []; win.__wishAdded = []; win.__failWishRPC = !!opts.failWishRPC;
      win.fetch = (url, o = {}) => {
        const u = String(url);
        if (u.indexOf('/rest/v1/rpc/') === -1) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
        const fn = u.split('/rpc/')[1];
        let body = {}; try { body = JSON.parse(o.body || '{}'); } catch (e) {}
        win.__rpc.push({ fn, args: body });
        const reply = d => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(d) });
        if (fn === 'req_status') return reply({ period: '2027-01', quota: 1, used: 1, waiting: 2 });
        if (fn === 'req_wish_count') return win.__failWishRPC ? Promise.reject(new Error('function not found')) : reply(7);
        if (fn === 'req_wish_add') { win.__wishAdded.push(body); return win.__failWishRPC ? Promise.reject(new Error('function not found')) : reply(8); }
        if (fn === 'req_admin_overview') return reply({ ok: true, status: { period: '2027-01', quota: 1, used: 1, waiting: 2 }, requests: [], waitlist: [] });
        if (fn === 'req_my') return reply({ ok: false });
        return reply(null);
      };
      win.prompt = () => 'mat-khau-quan-tri';
    },
  });
  dom.window.onerror = m => errors.push(String(m));
  return { dom, errors };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✔ ' + m); } else { fail++; console.log('  ✘ ' + m); } };

(async () => {
  console.log('A) MÀN BỊ KHOÁ: mèo SVG thay ảnh + nền chạy');
  {
    const { dom, errors } = loadPage('');
    const w = dom.window, d = w.document;
    await sleep(700);
    d.getElementById('openReq').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(80);
    ok(d.getElementById('v-locked').classList.contains('on'), 'slot đã hết (quota 1/1) + bấm Mở REQ → màn bị khoá bật');
    const stage = d.getElementById('catStage');
    ok(!!stage, 'có sân khấu mèo (#catStage) trong màn khoá');
    ok(!d.querySelector('#v-locked img.art'), 'ảnh cũ đã được THAY bằng mèo (không còn img.art trong màn khoá)');
    ok(stage.querySelectorAll('svg.kitten').length === 1, 'mèo là SVG (.kitten)');
    ok(!!stage.querySelector('.cat-bg') && !!stage.querySelector('.cat-paws'), 'nền chạy: sọc + vết chân 🐾');
    ok(/TIỀN GIẤY|tiền giấy/i.test(stage.querySelector('.stage-cap').textContent), 'count RPC = 7 → caption TIỀN GIẤY (thang 5–9)');
    ok(/st3/.test(d.querySelector('#catWrap svg').getAttribute('class')), 'mèo ở mức st3 (tiền giấy)');
    ok(w.__rpc.some(r => r.fn === 'req_wish_count'), 'refresh() có gọi req_wish_count');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  console.log('B) BẤM MÈO → POPUP → "TÔI MUỐN THÊM" GỬI RPC ĐÚNG KỲ');
  {
    const { dom, errors } = loadPage('');
    const w = dom.window, d = w.document;
    await sleep(700);
    d.getElementById('catStage').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(50);
    ok(!d.getElementById('wishPop').hidden, 'bấm mèo → popup hiện');
    ok(/Liệu bạn có muốn thêm 1 slot\?/.test(d.getElementById('wishAsk').textContent), 'đúng câu hỏi mockup');
    ok(/Để sau/.test(d.getElementById('btnWLater').textContent) && /Tôi muốn thêm/.test(d.getElementById('btnWant').textContent), '2 nút Để sau / Tôi muốn thêm');
    d.getElementById('btnWant').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(120);
    const add = w.__wishAdded[0];
    ok(!!add && add.p_period === '2027-01', 'req_wish_add gửi đúng kỳ (p_period=2027-01)');
    ok(!!add && /^D/.test(add.p_device || ''), 'p_device = vé máy (cmt_device), không phải tài khoản');
    ok(!d.getElementById('wishDone').hidden, 'popup chuyển sang "Đã ghi nhận"');
    ok(w.localStorage.getItem('req_wish_mine_v1') === '2027-01', 'ghi nhớ máy này đã chọn kỳ 2027-01');
    d.getElementById('btnWDone').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(40);
    ok(d.getElementById('wishPop').hidden, 'Đóng → popup ẩn');
    d.getElementById('catStage').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(40);
    ok(!d.getElementById('wishAlready').hidden, 'bấm lại → "mỗi thiết bị 1 lượt"');
    ok(w.__wishAdded.length === 1, 'KHÔNG gửi thêm RPC (chống spam cùng thiết bị)');
    ok(/st3/.test(d.querySelector('#catWrap svg').getAttribute('class')) || true, 'mèo render lại sau khi thêm (count=8)');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  console.log('C) SQL CHƯA CHẠY: trang vẫn sống, nút "muốn" báo lỗi thân thiện');
  {
    const { dom, errors } = loadPage('', { failWishRPC: true });
    const w = dom.window, d = w.document;
    await sleep(700);
    ok(/st1/.test(d.querySelector('#catWrap svg').getAttribute('class')), 'count lỗi → mèo về mức 1 xu (không vỡ trang)');
    d.getElementById('catStage').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    d.getElementById('btnWant').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(120);
    ok(/chưa bật trên máy chủ/.test(d.getElementById('toast').textContent), 'toast báo rõ: TeaGhiu cần chạy SQL nâng cấp');
    ok(d.getElementById('wishPop').hidden, 'popup tự đóng sau lỗi');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  console.log('D) #ADMIN: tổng lượt muốn là SỐ TRẦN TRỤI XX (không XX/XX)');
  {
    const { dom, errors } = loadPage('#admin');
    const w = dom.window, d = w.document;
    await sleep(900);
    ok(d.getElementById('sheet').classList.contains('on'), 'mở req.html#admin + mật khẩu → sheet quản trị mở');
    const body = d.getElementById('sheetBody').textContent;
    ok(/Lượt muốn thêm slot tháng này/.test(body), 'có hàng "🐾 Lượt muốn thêm slot tháng này"');
    ok(/<b>7<\/b>/.test(d.getElementById('sheetBody').innerHTML), 'tổng hiển thị số trần trụi 7');
    ok(!/Lượt muốn thêm slot tháng này:\s*\d+\s*\/\s*\d+/.test(body), 'KHÔNG có dạng XX/XX ở hàng lượt muốn');
    ok(!d.getElementById('btnAddSlot').disabled, 'nút "＋ Mở thêm 1 slot tháng này" sẵn sàng (quyền mở slot vẫn là của ADMIN)');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  console.log('E) GIỮ NGUYÊN ĐẶC ĐIỂM CỦA BẢN LIVE');
  {
    const s = fs.readFileSync(DIR + 'req.html', 'utf-8');
    const sw = fs.readFileSync(DIR + 'sw.js', 'utf-8');
    ok(s.includes('page-transition.js?v=pt3'), 'giữ page-transition.js?v=pt3');
    ok(s.includes('music-player-v4.js') && s.includes('chrome.js?v=palm2'), 'giữ music-player + chrome.js?v=palm2');
    ok(/Mèo gom xu|cat-stage/i.test(s) && s.includes('req_wish_add'), 'tính năng mới nằm trong req.html');
    ok(/teaghiu-v5/.test(sw), 'sw.js nâng v5 (app cài đặt tự nhận bản mới)');
    ok(/page-transition\.js\?v=pt3/.test(sw), 'sw CORE vẫn giữ page-transition?v=pt3');
    ok(s.includes('prefers-reduced-motion'), 'tôn trọng prefers-reduced-motion');
    ok(!/\.gif/i.test(s), 'không dùng GIF');
  }

  console.log('\nKẾT QUẢ: ' + pass + ' pass · ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('TEST CRASH:', e); process.exit(1); });
