/* Test admin-cmt.html: cổng mật khẩu, thống kê, danh sách có char + phản hồi, lọc, xoá */
const { JSDOM, VirtualConsole } = require('/home/user/CharWLW/.testtmp/node_modules/jsdom');
const fs = require('fs');
const DIR = '/home/user/CharWLW/';
const charsData = fs.readFileSync(DIR + 'chars-data.js', 'utf-8');
const PASS = 'MAT_KHAU_XINH';

function loadPage(presetPass) {
  let html = fs.readFileSync(DIR + 'admin-cmt.html', 'utf-8');
  html = html.replace('<script src="chars-data.js">', '<script>' + charsData + '</script><script src="chars-data.js">');
  html = html.replace('<script src="chrome.js?v=palm2" defer></script>',
    '<script>' + fs.readFileSync(DIR + 'deployed/chrome.js', 'utf-8') + '</script>');
  const inj = `<script>
  window.__rpc = [];
  window.__rows = [
    { id: 1, char_name: 'Lạc An', parent_id: null, author: 'Meo Meo', device: 'Dabc123', body: 'Nhân vật dễ thương quá!', hearts: 3, created_at: new Date().toISOString(), parent_author: null, parent_body: null },
    { id: 2, char_name: 'Miên Dư', parent_id: 1, author: 'Hy Hy', device: 'Dxyz789', body: 'Chào bé Huệ, chị là Hy Hy nè', hearts: 1, created_at: new Date(Date.now() - 3600000).toISOString(), parent_author: 'Meo Meo', parent_body: 'Nhân vật dễ thương quá!' },
    { id: 3, char_name: 'Lâm Sơ Yến', parent_id: null, author: 'Khách 1111', device: 'Dqwe456', body: 'RP không nhạy cảm ạ', hearts: 0, created_at: new Date(Date.now() - 86400000).toISOString(), parent_author: null, parent_body: null }
  ];
  window.__delCalls = [];
  window.supabase = { createClient: function(){ return {
    from: function(){ return { select: function(){ var ch = { maybeSingle: function(){ return Promise.resolve({ data: null, error: null }); } }; return ch; } }; },
    rpc: function(fn, args){
      window.__rpc.push({ fn: fn, args: args });
      if (fn === 'cmt_admin_list') {
        if (args.p_pass !== 'MAT_KHAU_XINH') return Promise.resolve({ data: { ok: false, error: args.p_pass ? 'WRONG' : 'NO_PASS_SET' }, error: null });
        return Promise.resolve({ data: { ok: true, rows: JSON.parse(JSON.stringify(window.__rows)), total: 57, today: 2, top: [{ char_name: 'Lạc An', n: 12 }] }, error: null });
      }
      if (fn === 'cmt_admin_del') {
        window.__delCalls.push(args);
        window.__rows = window.__rows.filter(function(x){ return x.id !== args.cid; });
        return Promise.resolve({ data: { ok: true }, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    }
  };}};
  </script>`;
  html = html.replace('<script src="chars-data.js">', inj + '<script src="chars-data.js">');
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = String(e.message || e); if (/Not implemented/.test(m)) return; errors.push(m); });
  const dom = new JSDOM(html, {
    url: 'https://teaghiu.test/admin-cmt.html', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse: win => { if (presetPass) { try { win.sessionStorage.setItem('charwlw_cmt_admin', presetPass); } catch (e) {} } },
  });
  dom.window.onerror = msg => errors.push(String(msg));
  return { dom, errors };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✔ ' + m); } else { fail++; console.log('  ✘ ' + m); } };

(async () => {
  console.log('A) MẬT KHẨU');
  {
    const { dom, errors } = loadPage(null);
    const w = dom.window, d = w.document;
    await sleep(500);
    ok(d.getElementById('admGate').hidden === false && d.getElementById('admPanel').hidden === true, 'chưa nhập mật khẩu → chỉ thấy cổng khoá');
    d.getElementById('admPass').value = 'sai-biet';
    d.getElementById('admGo').click();
    await sleep(400);
    ok(/Sai mật khẩu/.test(d.getElementById('admErr').textContent), 'sai mật khẩu → báo "Sai mật khẩu."');
    ok(d.getElementById('admPanel').hidden === true, 'bảng điều khiển vẫn khoá');
    d.getElementById('admPass').value = PASS;
    d.getElementById('admGo').click();
    await sleep(500);
    ok(d.getElementById('admPanel').hidden === false, 'đúng mật khẩu → mở bảng điều khiển');
    ok(d.getElementById('stTotal').textContent === '57', 'thống kê tổng = 57');
    ok(d.getElementById('stToday').textContent === '2', 'thống kê hôm nay = 2');
    ok(/char sôi nổi: Lạc An/.test(d.getElementById('stTopChar').textContent), 'top char: Lạc An (12)');
    ok(d.querySelectorAll('#admList .adm-item').length === 3, 'danh sách 3 bình luận mới nhất');

    const first = d.querySelector('#admList .adm-item');
    ok(/📚 Lạc An/.test(first.textContent), 'bình luận đầu có nhãn char: Lạc An ↗');
    ok(/Meo Meo/.test(first.textContent) && /dễ thương/.test(first.textContent), 'đúng tác giả + nội dung');
    const second = d.querySelectorAll('#admList .adm-item')[1];
    ok(/trả lời/.test(second.textContent) && /Meo Meo/.test(second.textContent), 'bình luận thứ 2 có nhãn "trả lời @Meo Meo"');
    ok(d.querySelector('#admList .adm-item a').href.includes('character.html'), 'nhãn char dẫn sang trang nhân vật');

    /* lọc theo char */
    const sel = d.getElementById('admChar');
    sel.value = 'Miên Dư'; sel.dispatchEvent(new w.Event('change', { bubbles: true }));
    ok(d.querySelectorAll('#admList .adm-item').length === 1, 'lọc theo char Miên Dư → 1 bình luận');
    sel.value = ''; sel.dispatchEvent(new w.Event('change', { bubbles: true }));

    /* tìm theo nội dung */
    const s = d.getElementById('admSearch');
    s.value = 'RP không'; s.dispatchEvent(new w.Event('input', { bubbles: true }));
    ok(d.querySelectorAll('#admList .adm-item').length === 1, 'tìm "RP không" → 1 kết quả');
    s.value = ''; s.dispatchEvent(new w.Event('input', { bubbles: true }));

    /* xoá bình luận người khác */
    w.confirm = () => true;
    d.querySelector('#a-3 [data-del]').click();
    await sleep(400);
    ok(w.__delCalls.length === 1 && w.__delCalls[0].cid === 3, 'nút 🗑 gọi cmt_admin_del với id=3 (xoá cmt NGƯỜI KHÁC được)');
    ok(d.querySelectorAll('#admList .adm-item').length === 2, 'xoá xong → còn 2 dòng, khỏi danh sách');
    ok(errors.length === 0, 'không lỗi runtime' + (errors.length ? ' → ' + errors.join(';;') : ''));
  }

  console.log('B) VÉ PHIÊN — mở lại trang không phải gõ lại mật khẩu');
  {
    const { dom } = loadPage(PASS);
    await sleep(600);
    ok(dom.window.document.getElementById('admPanel').hidden === false, 'có vé phiên → vào thẳng bảng điều khiển');
    ok(dom.window.document.getElementById('admGate').hidden === true, 'ẩn cổng mật khẩu');
  }

  console.log('\nKẾT QUẢ: ' + pass + ' pass · ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('TEST CRASH:', e); process.exit(1); });
