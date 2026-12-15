/* Test 3 trang: index (chuyển trang), thu-vien (chuyển trang), character.html (ảnh + hành động + bình luận) */
const { JSDOM, VirtualConsole } = require('/home/user/CharWLW/.testtmp/node_modules/jsdom');
const fs = require('fs');
const DIR = '/home/user/CharWLW/';
const charsData = fs.readFileSync(DIR + 'chars-data.js', 'utf-8');

function loadPage(file, url) {
  let html = fs.readFileSync(DIR + file, 'utf-8');
  html = html.replace('<script src="chars-data.js">', '<script>' + charsData + '</script><script src="chars-data.js">');
  const errors = [], nav = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => {
    const m = String(e.message || e);
    if (/Not implemented/.test(m)) {          // jsdom không hỗ trợ API trình duyệt (scrollIntoView, điều hướng…) — bỏ qua
      if (/navigation/i.test(m)) nav.push('NAV:' + ((e.detail && e.detail.url) || m));
      return;
    }
    errors.push(m + (e.detail ? ' | ' + e.detail : ''));
  });
  const dom = new JSDOM(html, { url: url || ('https://teaghiu.test/' + file), runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
  dom.window.onerror = msg => errors.push(String(msg));
  return { dom, errors, nav };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✔ ' + m); } else { fail++; console.log('  ✘ ' + m); } };

(async () => {
  /* ─── 1. index: bấm thẻ → chuyển trang, KHÔNG mở khung nổi ─── */
  console.log('TRANG index');
  {
    const { dom, errors, nav } = loadPage('index.html');
    const w = dom.window, d = w.document;
    await sleep(600);
    ok(errors.length === 0, 'không lỗi runtime' + (errors.length ? ' → ' + errors.join(';;') : ''));
    const card = d.querySelector('#pcGrid .card');
    const navBefore = nav.length;
    card.querySelector('.meta').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    ok(!d.getElementById('csSheet').classList.contains('on'), 'không mở khung nổi nữa');
    ok(nav.length > navBefore, 'bấm thẻ → trình duyệt điều hướng sang trang nhân vật');
    ok(fs.readFileSync(DIR + 'index.html', 'utf-8').includes("character.html?i="), 'index.html dùng character.html?i=');
    dom.window.close();
  }

  /* ─── 2. thu-vien: bấm thẻ + 🎲 → chuyển trang ─── */
  console.log('TRANG thu-vien');
  {
    const { dom, errors, nav } = loadPage('thu-vien.html');
    const w = dom.window, d = w.document;
    await sleep(700);
    ok(errors.length === 0, 'không lỗi runtime' + (errors.length ? ' → ' + errors.join(';;') : ''));
    const card = d.querySelector('#grid .card');
    card.querySelector('.avatar').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    ok(!d.getElementById('csSheet').classList.contains('on'), 'không mở khung nổi nữa');
    ok(nav.length >= 1, 'bấm thẻ → trình duyệt điều hướng sang trang nhân vật');
    const more = card.querySelector('[data-more]');
    more.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    ok(nav.length >= 2, 'bấm ⋯ → cũng điều hướng sang trang nhân vật');
    dom.window.close();
  }

  /* ─── 3. character.html: hiển thị + hành động + BÌNH LUẬN (chế độ máy) ─── */
  console.log('TRANG character.html (?i=2 → Lạc An)');
  {
    const { dom, errors } = loadPage('character.html', 'https://teaghiu.test/character.html?i=2');
    const w = dom.window, d = w.document;
    await sleep(700);
    ok(errors.length === 0, 'không lỗi runtime' + (errors.length ? ' → ' + errors.join(';;') : ''));
    ok(d.getElementById('pvName').textContent === 'Lạc An', 'tên nhân vật: ' + d.getElementById('pvName').textContent);
    ok(d.getElementById('pvQuote').textContent.length > 5, 'có mô tả/slogan');
    ok(d.querySelectorAll('#pvTags span').length >= 3, 'có tags: ' + d.getElementById('pvTags').textContent);
    ok(/aistudio\.google\.com/.test(d.getElementById('pvOpen').href), 'nút Mở Character dẫn AI Studio');
    ok(/Bình luận/.test(d.getElementById('cmtCard').textContent), 'mục Bình luận hiện');
    ok(d.getElementById('cmtOffline').hidden === false || /máy này|máy/.test(d.getElementById('cmtCloud').textContent), 'không có đám mây trong test → báo chế độ máy, không crash');

    /* gửi bình luận gốc */
    d.getElementById('cmtName').value = 'Meo Meo';
    d.getElementById('cmtText').value = 'Nhân vật này tuyệt vời!';
    d.getElementById('cmtSend').click();
    await sleep(200);
    let lis = d.querySelectorAll('#cmtList > li');
    ok(lis.length === 1, 'gửi bình luận → hiện 1 cmt');
    ok(/Meo Meo/.test(lis[0].textContent) && /tuyệt vời/.test(lis[0].textContent), 'cmt đúng tên + nội dung');
    ok(/của bạn/.test(lis[0].textContent), 'gắn nhãn "của bạn"');
    const cid = lis[0].id.replace('c-', '');

    /* tim bình luận */
    d.querySelector('#c-' + cid + ' [data-hrt]').click();
    await sleep(150);
    ok(/❤️/.test(d.querySelector('#c-' + cid + ' [data-hrt]').textContent) && /1/.test(d.querySelector('#c-' + cid + ' [data-hrt]').textContent), 'tim cmt → ❤️ đếm 1');
    d.querySelector('#c-' + cid + ' [data-hrt]').click();
    await sleep(150);
    ok(/🤍/.test(d.querySelector('#c-' + cid + ' [data-hrt]').textContent), 'bỏ tim → về 🤍 (toggle)');

    /* trả lời bình luận */
    d.querySelector('#c-' + cid + ' [data-rep]').click();
    ok(d.getElementById('cmtReplyBar').classList.contains('on'), 'bấm Trả lời → hiện thanh đang trả lời');
    d.getElementById('cmtText').value = 'Đồng ý nha!';
    d.getElementById('cmtSend').click();
    await sleep(200);
    const allLis = d.querySelectorAll('#cmtList > li');
    ok(allLis.length === 2, 'trả lời → thêm 1 DÒNG MỚI (tổng 2 dòng, kiểu phẳng như MXH)');
    const qchip = allLis[1].querySelector('.cmt-quote');
    ok(qchip && /Trả lời/.test(qchip.textContent) && /Meo Meo/.test(qchip.textContent) && /tuyệt vời/.test(qchip.textContent), 'dòng phản hồi có nhãn ↩ Trả lời @Meo Meo + trích dẫn câu gốc');
    ok(/Đồng ý/.test(allLis[1].textContent), 'nội dung phản hồi đúng');

    /* tim + xoá phản hồi của mình */
    const repId = allLis[1].id.replace('c-', '');
    d.querySelector('#c-' + repId + ' [data-hrt]').click();
    await sleep(120);
    ok(/1/.test(d.querySelector('#c-' + repId + ' [data-hrt]').textContent), 'tim phản hồi → đếm 1');
    w.confirm = () => true;
    d.querySelector('#c-' + repId + ' [data-del]').click();
    delete w.confirm;
    await sleep(150);
    ok(d.getElementById('c-' + repId) === null, 'xoá phản hồi của mình → biến mất');

    /* tim nhân vật + ghim */
    d.getElementById('pvHeart').click();
    ok(/❤️/.test(d.getElementById('pvHeart').textContent), 'tim nhân vật → ❤️');
    d.getElementById('pvPin').click();
    ok(w.localStorage.getItem('pinnedChars').includes('Lạc An'), 'ghim nhân vật → lưu pinnedChars');
    ok(errors.filter(e => /exception|TypeError|ReferenceError/i.test(e)).length === 0, 'không lỗi runtime sau toàn bộ tương tác');
    dom.window.close();
  }

  console.log('\nKẾT QUẢ: ' + pass + ' pass · ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('TEST CRASH:', e); process.exit(1); });
