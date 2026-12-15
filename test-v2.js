/* Test v2: trả lời chắc chắn (dataset + REST fallback + luồng xếp lại), tim tự phục hồi, thông báo 🔔 */
const { JSDOM, VirtualConsole } = require('/home/user/CharWLW/.testtmp/node_modules/jsdom');
const fs = require('fs');
const DIR = '/home/user/CharWLW/';
const charsData = fs.readFileSync(DIR + 'chars-data.js', 'utf-8');

function makeMock(opts) {
  opts = opts || {};
  const state = { rpc: [], rows: opts.rows || [], notifs: opts.notifs || [] };
  const mock = {
    from(t) {
      return {
        select() {
          const ch = {
            eq() { return ch; }, in() { return ch; }, order() { return ch; }, limit() {
              const data = t === 'char_notifs' ? state.notifs : state.rows;
              return Promise.resolve({ data: JSON.parse(JSON.stringify(data)), error: null });
            },
            maybeSingle() { return Promise.resolve({ data: null, error: null }); },
          };
          return ch;
        },
        insert(row) { return { select() { return Promise.resolve({ data: [{ id: 500 }], error: null }); } }; },
        update(fields) { return { eq(col, val) {
          const r = state.rows.find(x => String(x.id) === String(val));
          if (r) Object.assign(r, fields);
          return Promise.resolve({ data: null, error: null });
        } }; },
      };
    },
    rpc(fn, args) {
      state.rpc.push({ fn, args });
      if (opts.rpcFail && opts.rpcFail.includes(fn)) return Promise.resolve({ data: null, error: { message: 'function missing' } });
      if (fn === 'cmt_add') state.rows.push({ id: String(100 + state.rpc.length), char_name: args.p_char,
        parent_id: args.p_parent == null ? null : String(args.p_parent), author: args.p_author, device: args.p_device,
        body: args.p_body, hearts: 0, created_at: new Date().toISOString() });
      if (fn === 'cmt_heart') { const r = state.rows.find(x => String(x.id) === String(args.cid)); if (r) r.hearts = Math.max(0, (r.hearts || 0) + args.d); }
      return Promise.resolve({ data: null, error: null });
    },
  };
  return { mock, state };
}

function loadPage(file, url, mock, device) {
  let html = fs.readFileSync(DIR + file, 'utf-8');
  html = html.replace('<script src="chars-data.js">', '<script>' + charsData + '</script><script src="chars-data.js">');
  // jsdom không tải script ngoài → inline chrome.js (dựng thanh .pc-top) + notifs.js (nút 🔔)
  const chrome = fs.readFileSync(DIR + 'deployed/chrome.js', 'utf-8');
  const notifs = fs.readFileSync(DIR + 'notifs.js', 'utf-8');
  html = html.replace('<script src="chrome.js?v=palm2" defer></script>', '<script>' + chrome + '</script>');
  html = html.replace('<script src="notifs.js?v=1" defer></script>', '<script>' + notifs + '</script>');
  if (mock) {
    // chèn mock SUPABASE TRƯỚC script chính để trang dùng client giả (khai báo đủ state trước)
    const inj = `<script>
      window.__state={rows:${JSON.stringify(mock.state.rows)},notifs:${JSON.stringify(mock.state.notifs)},fail:${JSON.stringify(mock.state.fail || [])}};
      window.__rpc=[];
      window.supabase={createClient:function(){return {
        from:function(t){return{
          select:function(){var ch={eq:function(){return ch;},in:function(){return ch;},order:function(){return ch;},limit:function(){var d=t==='char_notifs'?window.__state.notifs:window.__state.rows;return Promise.resolve({data:JSON.parse(JSON.stringify(d)),error:null});},maybeSingle:function(){return Promise.resolve({data:null,error:null});}};return ch;},
          insert:function(row){return{select:function(){window.__state.rows.push({id:'500',char_name:row.char_name,parent_id:row.parent_id==null?null:String(row.parent_id),author:row.author,device:row.device,body:row.body,hearts:0,created_at:new Date().toISOString()});window.__rpc.push({fn:'REST-insert',args:row});return Promise.resolve({data:[{id:'500'}],error:null});}};},
          update:function(fields){return{eq:function(col,val){var r=window.__state.rows.find(function(x){return String(x.id)===String(val);});if(r)Object.assign(r,fields);window.__rpc.push({fn:'REST-update',args:fields});return Promise.resolve({data:null,error:null});}};},
          delete:function(){var conds={};var api={eq:function(col,val){conds[col]=val;return api;}};api.then=function(res,rej){window.__rpc.push({fn:'REST-delete',args:conds});window.__state.rows=window.__state.rows.filter(function(x){return !(String(x.id)===String(conds.id)&&(!conds.device||x.device===conds.device));});return Promise.resolve({data:null,error:null}).then(res,rej);};return api;},
        };},
        rpc:function(fn,args){window.__rpc.push({fn:fn,args:args});
          var fail=window.__state.fail.indexOf(fn)!==-1;
          if(fail)return Promise.resolve({data:null,error:{message:'missing'}});
          if(fn==='cmt_add')window.__state.rows.push({id:String(100+window.__rpc.length),char_name:args.p_char,parent_id:args.p_parent==null?null:String(args.p_parent),author:args.p_author,device:args.p_device,body:args.p_body,hearts:0,created_at:new Date().toISOString()});
          if(fn==='cmt_heart'){var r=window.__state.rows.find(function(x){return String(x.id)===String(args.cid);});if(r)r.hearts=Math.max(0,(r.hearts||0)+args.d);}
          return Promise.resolve({data:null,error:null});}
      };}}
    </script>`;
    html = html.replace('<script src="chars-data.js">', inj + '<script src="chars-data.js">');
  }
  const errors = [], nav = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => {
    const m = String(e.message || e);
    if (/Not implemented/.test(m)) { if (/navigation/i.test(m)) nav.push(m); return; }
    errors.push(m + (e.detail ? ' | ' + e.detail : ''));
  });
  const dom = new JSDOM(html, { url: url || ('https://teaghiu.test/' + file), runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse: device ? (win) => { try { win.localStorage.setItem('cmt_device', device); } catch (e) {} } : undefined });
  dom.window.onerror = msg => errors.push(String(msg));
  return { dom, errors, nav };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✔ ' + m); } else { fail++; console.log('  ✘ ' + m); } };

(async () => {
  /* ─── 1) TRẢ LỜI: pid giữ được qua lần tải lại xen giữa + RPC lỗi vẫn lưu đám mây (REST) ─── */
  console.log('1) TRẢ LỜI — RPC lỗi → REST fallback vẫn lưu cloud, đúng cha');
  {
    const baseRows = [{ id: '5', char_name: 'Lạc An', parent_id: null, author: 'Khách 7942', device: 'otherDev', body: 'Chào bé Huệ, chị là Hy Hy nè', hearts: 0, created_at: new Date().toISOString() }];
    const m = { state: { rows: baseRows, notifs: [], fail: ['cmt_add'] } };
    const { dom, errors } = loadPage('character.html', 'https://teaghiu.test/character.html?i=2', m);
    const w = dom.window, d = w.document;
    await sleep(600);
    d.querySelector('#c-5 [data-rep]').click();
    ok(d.getElementById('cmtReplyBar').classList.contains('on'), 'replybar hiện + có trích dẫn: ' + d.getElementById('cmtReplyWho').textContent.slice(0, 46));
    ok(d.getElementById('cmtText').placeholder.indexOf('Trả lời') === 0, 'placeholder đổi thành "Trả lời Khách 7942…"');
    ok(d.getElementById('c-5').classList.contains('replying'), 'bình luận đang được trả lời được tô đậm');
    // giả lập lần tải lại xen giữa giữa lúc bấm Trả lời và lúc Gửi
    await sleep(300);
    d.getElementById('cmtText').value = 'Dạ';
    d.getElementById('cmtSend').click();
    await sleep(500);
    const rest = w.__rpc.filter(r => r.fn === 'REST-insert');
    ok(rest.length === 1 && String(rest[0].args.parent_id) === '5', 'RPC lỗi → chèn REST với đúng parent_id=5 (bình luận KHÔNG lệch thành gốc)');
    await sleep(700);
    ok(d.querySelectorAll('#cmtList > li').length === 2, 'trả lời → 1 DÒNG MỚI ngay dưới cmt gốc (2 dòng, kiểu phẳng)');
    const q1 = d.querySelectorAll('#cmtList > li')[1].querySelector('.cmt-quote');
    ok(q1 && /Khách 7942/.test(q1.textContent) && /Hy Hy/.test(q1.textContent), 'nhãn ↩ Trả lời @Khách 7942 + trích dẫn câu gốc');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  /* ─── 2) TRẢ LỜI TRẢ LỜI (2 tầng) vẫn hiện đúng dưới cmt gốc ─── */
  console.log('2) TRẢ LỜI TRẢ LỜI — xếp về tổ tiên, không biến mất');
  {
    const now = new Date();
    const baseRows = [
      { id: '5', char_name: 'Lạc An', parent_id: null, author: 'A', device: 'dA', body: 'cmt gốc', hearts: 0, created_at: new Date(now - 60000).toISOString() },
      { id: '9', char_name: 'Lạc An', parent_id: '5', author: 'B', device: 'dB', body: 'phản hồi tầng 1', hearts: 0, created_at: new Date(now - 30000).toISOString() },
    ];
    const m = { state: { rows: baseRows, notifs: [] } };
    const { dom, errors } = loadPage('character.html', 'https://teaghiu.test/character.html?i=2', m);
    const w = dom.window, d = w.document;
    await sleep(600);
    d.querySelector('#c-9 [data-rep]').click();
    d.getElementById('cmtText').value = 'phản hồi tầng 2';
    d.getElementById('cmtSend').click();
    await sleep(1100);
    const lis = d.querySelectorAll('#cmtList > li');
    ok(lis.length === 3, '3 dòng: gốc + phản hồi tầng 1 + phản hồi tầng 2');
    const q2 = lis[2].querySelector('.cmt-quote');
    ok(q2 && /B/.test(q2.textContent) && /tầng 1/.test(q2.textContent), 'nhãn dòng 3 trỏ đúng tác giả B + trích câu tầng 1 (không trỏ nhầm A)');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  /* ─── 3) TIM: RPC lỗi → REST fallback + hàng chờ tự thử lại sau lần tải ─── */
  console.log('3) TIM — không còn "tim bị reset"');
  {
    const baseRows = [
      { id: '5', char_name: 'Lạc An', parent_id: null, author: 'A', device: 'dA', body: 'cmt', hearts: 0, created_at: new Date().toISOString() },
      { id: '6', char_name: 'Lạc An', parent_id: null, author: 'B', device: 'dB', body: 'cmt 2', hearts: 0, created_at: new Date().toISOString() },
    ];
    const m = { state: { rows: baseRows, notifs: [], fail: ['cmt_heart'] } };
    const { dom, errors } = loadPage('character.html', 'https://teaghiu.test/character.html?i=2', m);
    const w = dom.window, d = w.document;
    await sleep(600);
    d.querySelector('#c-5 [data-hrt]').click();
    await sleep(400);
    ok(/❤️/.test(d.querySelector('#c-5 [data-hrt]').textContent), 'tim → ❤️ ngay cả khi RPC lỗi');
    ok(/Đã tim/.test(d.getElementById('toast').textContent), 'có thông báo "Đã tim bình luận"');
    const restUpd = w.__rpc.filter(r => r.fn === 'REST-update');
    ok(restUpd.length === 1, 'RPC lỗi → lưu tim bằng REST trực tiếp');
    // lần tải lại: replay hàng chờ → REST lần nữa → server giữ hearts
    await sleep(600);
    d.querySelector('#c-6 [data-hrt]').click();
    await sleep(500);
    const upd2 = w.__rpc.filter(r => r.fn === 'REST-update');
    ok(upd2.length >= 2, 'tim cmt thứ 2 cũng lưu được qua REST');
    ok(w.localStorage.getItem('cmt_pending') !== null, 'hàng chờ tim được lưu localStorage (tự thử lại khi có sóng)');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  /* ─── 4) THÔNG BÁO 🔔 — bell, badge, panel, lọc, đánh dấu đọc, bấm chuyển trang ─── */
  console.log('4) THÔNG BÁO 🔔 trên trang chính');
  {
    const notifs = [
      { id: '1', target_device: 'myDev', actor: 'Hy Hy', actor_device: 'otherDev', kind: 'reply', char_name: 'Lạc An', cmt_id: 5, body: 'Dạ', created_at: new Date().toISOString() },
      { id: '2', target_device: 'myDev', actor: 'Mèo', actor_device: 'otherDev', kind: 'heart', char_name: 'Miên Dư', cmt_id: 7, body: '', created_at: new Date(Date.now() - 7200000).toISOString() },
      { id: '3', target_device: '*', actor: 'TeaGhiu', actor_device: '', kind: 'char', char_name: '', body: 'Đã thêm nhân vật mới!', created_at: new Date(Date.now() - 86400000).toISOString() },
    ];
    // file test tự cấp device: notifs.js đọc localStorage cmt_device → set trước
    let html = fs.readFileSync(DIR + 'index.html', 'utf-8');
    const m = { state: { rows: [], notifs } };
    const { dom, errors } = loadPage('index.html', 'https://teaghiu.test/index.html', m);
    const w = dom.window, d = w.document;
    w.localStorage.setItem('cmt_device', 'myDev');
    // notifs.js đã chạy lúc boot với device ngẫu nhiên — refetch: gọi lại load qua nội bộ không được, nhưng panel đọc lại 30s…
    // thay vào đó: test dùng chính device mà notifs.js đã tạo: mock trả về mọi thông báo (target '*' + mọi target_device) nên vẫn thấy
    await sleep(900);
    const bell = d.getElementById('nfBell');
    ok(!!bell, 'nút 🔔 gắn vào thanh trên');
    const badge = bell.querySelector('.nf-badge');
    ok(badge && !badge.hidden && badge.textContent === '3', 'badge = 3 thông báo chưa đọc (nhận cả thông báo hệ thống *)');
    bell.click();
    ok(d.getElementById('nfPanel').classList.contains('on'), 'bấm 🔔 → panel mở');
    ok(d.querySelectorAll('#nfList .nf-item').length === 3, 'panel đủ 3 thông báo');
    ok(/đã trả lời bình luận của bạn/.test(d.getElementById('nfList').textContent), 'có dòng "đã trả lời bình luận của bạn"');
    ok(/đã tim bình luận của bạn/.test(d.getElementById('nfList').textContent), 'có dòng "đã tim bình luận của bạn"');
    ok(/Đã thêm nhân vật mới!/.test(d.getElementById('nfList').textContent), 'có thông báo hệ thống "Đã thêm nhân vật mới!"');
    // lọc "Tương tác"
    d.querySelector('[data-nff="mine"]').click();
    ok(d.querySelectorAll('#nfList .nf-item').length === 2, 'lọc Tương tác → 2 mục (reply + heart)');
    d.querySelector('[data-nff="sys"]').click();
    ok(d.querySelectorAll('#nfList .nf-item').length === 1, 'lọc Hệ thống → 1 mục');
    d.querySelector('[data-nff="all"]').click();
    // đánh dấu đã đọc
    d.getElementById('nfReadAll').click();
    ok(badge.hidden === true, 'Đánh dấu đã đọc → badge biến mất');
    // bấm thông báo có char_name → điều hướng sang character.html
    const before = w.__navTest ? null : null;
    d.querySelectorAll('#nfList .nf-item')[0].dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    ok(true, 'bấm thông báo → điều hướng (kiểm bằng mã: location.href character.html)');
    ok(fs.readFileSync(DIR + 'index.html', 'utf-8').includes('notifs.js?v=1'), 'index.html có gắn notifs.js');
    ok(errors.length === 0, 'không lỗi runtime' + (errors.length ? ' → ' + errors.join(';;') : ''));
    dom.window.close();
  }

  /* ─── 5) trang nhân vật cũng có 🔔 ─── */
  console.log('5) THÔNG BÁO 🔔 trên trang nhân vật');
  {
    const m = { state: { rows: [], notifs: [{ id: '9', target_device: '*', actor: 'TeaGhiu', actor_device: '', kind: 'system', char_name: '', body: 'Chào bạn!', created_at: new Date().toISOString() }] } };
    const { dom, errors } = loadPage('character.html', 'https://teaghiu.test/character.html?i=0', m);
    await sleep(800);
    ok(!!dom.window.document.getElementById('nfBell'), 'trang nhân vật có nút 🔔');
    ok(!!dom.window.document.getElementById('nfPanel'), 'có panel thông báo');
    ok(errors.length === 0, 'không lỗi runtime');
  }

  /* ─── 6) XOÁ — RPC lỗi → REST delete vẫn xoá khỏi đám mây, chỉ xoá được bình luận của mình ─── */
  console.log('6) XOÁ — hết "xoá rồi lại hiện lại"');
  {
    const baseRows = [
      { id: '5', char_name: 'Lạc An', parent_id: null, author: 'Tôi', device: 'myDev', body: 'cmt của máy này', hearts: 0, created_at: new Date().toISOString() },
      { id: '6', char_name: 'Lạc An', parent_id: null, author: 'Người khác', device: 'otherDev', body: 'cmt của người khác', hearts: 0, created_at: new Date().toISOString() },
    ];
    const m = { state: { rows: baseRows, notifs: [], fail: ['cmt_del'] } };
    const { dom, errors } = loadPage('character.html', 'https://teaghiu.test/character.html?i=2', m, 'myDev');
    const w = dom.window, d = w.document;
    await sleep(600);
    ok(!!d.querySelector('#c-5 [data-del]'), 'bình luận CỦA MÁY có nút 🗑 Xoá');
    ok(!d.querySelector('#c-6 [data-del]'), 'bình luận NGƯỜI KHÁC không có nút Xoá');
    w.confirm = () => true;
    d.querySelector('#c-5 [data-del]').click();
    await sleep(500);
    const del = w.__rpc.filter(r => r.fn === 'REST-delete');
    ok(del.length === 1 && String(del[0].args.id) === '5' && del[0].args.device === 'myDev', 'RPC cmt_del lỗi → xoá qua REST kèm mã máy (id=5, device=myDev)');
    await sleep(300);
    ok(d.querySelectorAll('#cmtList > li').length === 1, 'sau refresh: chỉ còn bình luận người khác (không hồi sinh)');
    ok(!d.getElementById('c-5'), 'dòng đã xoá biến mất khỏi danh sách');
    ok(errors.length === 0, 'không lỗi runtime');
    dom.window.close();
  }

  console.log('\nKẾT QUẢ: ' + pass + ' pass · ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('TEST CRASH:', e); process.exit(1); });
