{
// ---------- Kết cấu đề: số câu theo học phần × mức 1, 2, 3 (sheet "Ket cau de thi") ----------
const EXAM = [[6, 1, 0], [6, 1, 0], [8, 1, 1], [6, 2, 1], [7, 2, 1], [4, 1, 2], [5, 4, 1]];
const PASS = 70; // ngưỡng đạt, % số câu đúng
const MINUTES = 60, TOTAL = EXAM.flat().reduce((a, b) => a + b, 0);
const HP = ['Tổng quan Quy chế và các nguyên tắc chung', 'Vai trò, trách nhiệm của các bên', 'Lập, trình phê duyệt Kế hoạch lựa chọn nhà thầu', 'Lập HSMT/HSYC/HSMCG', 'Tiếp nhận, đánh giá HSDT/HSĐX/HSCG', 'Thẩm định HSMT/HSYC/HSMCG và kết quả lựa chọn nhà thầu', 'Xử lý tình huống và giải quyết kiến nghị'];
const LV = ['Nhận biết (What)', 'Vận dụng (How)', 'Phân tích (Why)'];
const GAP = [0, 1, 3, 7, 14, 30]; // khoảng ôn lại theo ngày, ứng với hộp 0..5
const KEY = 'ltdt.v1', DAY = 864e5;

// ---------- Tiện ích ----------
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app'), dlg = $('#dlg');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const mmss = s => pad(Math.floor(s / 60)) + ':' + pad(s % 60);
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const vn = n => String(n).replace('.', ',');
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
const dayOf = iso => { const [y, m, d] = iso.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY); };
const when = t => { const d = new Date(t); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (arr, r = Math.random) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const say = t => { $('#live').textContent = t; };
const icon = {
  star: on => `<svg class="i" viewBox="0 0 24 24" ${on ? 'style="fill:var(--pen);stroke:var(--pen)"' : ''}><path d="M6 3h12v18l-6-5-6 5z"/></svg>`,
  x: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};

// ---------- Trạng thái, lưu trên máy ----------
const blank = () => ({v: 1, p: {}, days: {}, set: {date: '', mix: true, fs: 0, t: 0}, ex: [], cur: null, ses: null, reset: 0});
let S = blank(), Q = [], ID = {}, noteOf = {}, resId = null, exNo = 0, rvF = 'sai', tabNote = 'han', hide = false;
let comp = {src: 'smart', hp: [], lv: [], ty: '', n: 20, how: 'quiz'};
let find = {q: '', hp: '', lv: '', st: '', n: 30};
let live = {on: false, msg: 'Tiến độ lưu trên trình duyệt của máy này. Đổi máy, đổi trình duyệt hoặc xóa dữ liệu duyệt web thì học lại từ đầu.'};
let tick = null, view = '';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const touch = () => { save(); push(); };

// ---------- Đồng bộ giữa các thiết bị (chỉ khi mở qua claude.ai và đã đăng nhập) ----------
let ref = null, col = null, seen = null, busy = false, timer = 0, ro = false, exSeen = null;
function merge(r) {
  if ((r.reset || 0) > S.reset) wipe(r.reset);
  for (const [k, x] of Object.entries(r.p || {})) if (x.t > S.reset && x.t > (S.p[k]?.t || 0)) S.p[k] = {...x};
  for (const [k, n] of Object.entries(r.days || {})) S.days[k] = Math.max(S.days[k] || 0, n);
  if ((r.set?.t || 0) > S.set.t) S.set = {...S.set, ...r.set};
}
const ahead = r => !r ? Object.keys(S.p).length > 0 || S.set.t > 0 || S.reset > 0
  : S.reset > (r.reset || 0) || S.set.t > (r.set?.t || 0) || Object.entries(S.p).some(([k, x]) => x.t > (r.p?.[k]?.t || 0)) || Object.entries(S.days).some(([k, n]) => n > (r.days?.[k] || 0));
function wipe(t) { S.reset = t; for (const k in S.p) if (S.p[k].t <= t) delete S.p[k]; S.ex = S.ex.filter(e => e.at > t); S.days = {}; }
function push() { if (!ref || ro || seen === null) return; clearTimeout(timer); timer = setTimeout(flush, 1800); }
async function flush() {
  if (busy || ro || seen === null) return;
  busy = true;
  try {
    if (ahead(seen || null)) { const doc = JSON.parse(JSON.stringify({p: S.p, days: S.days, set: S.set, reset: S.reset})); await ref.set(doc); seen = doc; }
    if (exSeen) {
      for (const e of S.ex) if (!exSeen.has(e.id)) { await col.doc(e.id).set(JSON.parse(JSON.stringify(e))); exSeen.set(e.id, e.at); }
      for (const [id, at] of [...exSeen]) if (at <= S.reset) { await col.doc(id).delete(); exSeen.delete(id); }
    }
    live = {on: true, msg: 'Tiến độ được đồng bộ theo tài khoản, mở trên máy khác vẫn thấy.'};
  } catch (e) {
    if (e?.code === 'invalid_argument') { ro = true; live = {on: false, msg: 'Quyền của bạn chỉ cho phép xem, nên tiến độ lưu trên trình duyệt này.'}; }
    else { clearTimeout(timer); timer = setTimeout(flush, 20000); }
  }
  busy = false;
}
async function sync() {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = db && user && await user.id();
    if (!id) return;
    ref = db.doc(`data/users/${id}/progress`); col = db.collection(`data/users/${id}/lists/exams`);
    const dead = () => { ref = null; live = {on: false, msg: 'Mất kết nối đồng bộ. Tiến độ vẫn lưu trên trình duyệt này.'}; };
    ref.onSnapshot(s => {
      if (s.metadata.hasPendingWrites) return;
      if (s.exists) merge(s.data());
      if (!s.metadata.fromCache) { seen = s.exists ? s.data() : false; live = {on: true, msg: 'Tiến độ được đồng bộ theo tài khoản, mở trên máy khác vẫn thấy.'}; if (ahead(seen || null)) push(); }
      save(); refresh();
    }, dead);
    col.onSnapshot(s => {
      if (s.metadata.hasPendingWrites) return;
      for (const d of s.docs) { const e = d.data(); if (e.at > S.reset && !S.ex.some(x => x.id === e.id)) S.ex.push(JSON.parse(JSON.stringify(e))); }
      S.ex.sort((a, b) => a.at - b.at);
      if (!s.metadata.fromCache) { exSeen = new Map(s.docs.map(d => [d.id, d.data().at])); if (S.ex.some(e => !exSeen.has(e.id)) || [...exSeen.values()].some(at => at <= S.reset)) push(); }
      save(); refresh();
    }, dead);
  } catch {}
}
const refresh = () => { document.documentElement.dataset.fs = S.set.fs; if (['tong-quan', 'thi-thu'].includes(view) && !dlg.open && !/INPUT|SELECT/.test(document.activeElement?.tagName)) render(true); };
addEventListener('storage', e => { // mở cùng lúc nhiều tab trên một máy
  if (e.key !== KEY || !e.newValue) return;
  try { const r = JSON.parse(e.newValue); merge(r); for (const x of r.ex) if (x.at > S.reset && !S.ex.some(y => y.id === x.id)) S.ex.push(x); if (view !== 'lam-bai') S.cur = r.cur; if (view !== 'phien-hoc') S.ses = r.ses; refresh(); } catch {}
});
addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(timer); flush(); } });

// ---------- Ghi nhớ theo khoảng cách ----------
const stat = id => { const r = S.p[id]; return !r || !r.n ? 0 : !r.l ? 'x' : r.b >= 3 ? 2 : 1; }; // 0 chưa làm, x sai, 1 đang nhớ, 2 đã thuộc
const due = id => { const r = S.p[id]; return !!r?.n && r.d <= today(); };
function grade(id, ok) {
  const T = today(), r = S.p[id] ||= {b: 0, d: T, n: 0, w: 0, l: 0, t: 0, s: 0};
  if (ok) { if (!r.n) r.b = 2; else if (!r.l) r.b = 1; else if (r.d <= T) r.b = Math.min(5, r.b + 1); r.l = 1; }
  else { r.b = 0; r.w++; r.l = 0; }
  r.n++; r.d = T + GAP[r.b];
  if (S.set.date) { const e = dayOf(S.set.date); if (e > T && r.d >= e) r.d = Math.max(T + (r.b ? 1 : 0), e - 1); }
  r.t = Date.now();
  const k = new Date().toLocaleDateString('sv'); S.days[k] = (S.days[k] || 0) + 1;
  return r;
}
const star = id => { const r = S.p[id] ||= {b: 0, d: 0, n: 0, w: 0, l: 0, t: 0, s: 0}; r.s = r.s ? 0 : 1; r.t = Date.now(); touch(); return r.s; };
const smart = pool => { const d = pool.filter(q => due(q.id)), n = pool.filter(q => !S.p[q.id]?.n); d.sort((a, b) => S.p[a.id].l - S.p[b.id].l || S.p[a.id].d - S.p[b.id].d); return [...d, ...n]; };
function poolOf(c) {
  let a = Q.filter(q => (!c.hp.length || c.hp.includes(q.h)) && (!c.lv.length || c.lv.includes(q.m)) && (!c.ty || c.ty === q.t));
  if (c.src === 'smart') a = smart(a);
  if (c.src === 'wrong') a = a.filter(q => stat(q.id) === 'x' || (S.p[q.id]?.w >= 2 && S.p[q.id].b < 3));
  if (c.src === 'star') a = a.filter(q => S.p[q.id]?.s);
  return a;
}

// ---------- Sinh đề ----------
// Ba đề liên tiếp 3k+1, 3k+2, 3k+3 lấy ba phần rời nhau của cùng một lần xáo, nên không trùng câu nào.
function paper(no) {
  const g = Math.floor((no - 1) / 3), k = (no - 1) % 3, out = [];
  EXAM.forEach((row, h) => row.forEach((need, m) => {
    if (!need) return;
    const pool = mix(Q.filter(q => q.h === h + 1 && q.m === m + 1).map(q => q.id), rng(g * 7919 + h * 31 + m * 7 + 101));
    out.push(...pool.slice(k * need, (k + 1) * need));
  }));
  const qs = mix(out, rng(no * 104729 + 17)), ord = {};
  for (const id of qs) ord[id] = S.set.mix ? mix([0, 1, 2, 3], rng(no * 15485863 + id)) : [0, 1, 2, 3];
  return {no, qs, ord};
}
const going = () => !!S.ses && S.ses.i < S.ses.list.length;
const nextNo = () => { const done = new Set(S.ex.map(e => e.no)); let n = 1; while (done.has(n)) n++; return n; };

// ---------- Mảnh giao diện ----------
const hot = s => esc(s).replace(/(?<![\p{L}/])(KHÔNG|SAI SÓT|SAI|ĐÚNG|BẮT BUỘC|TỐI THIỂU|TẤT CẢ|CẢ|CƠ BẢN|KHÁC)(?![\p{L}/])/gu, '<mark>$1</mark>');
const kind = q => q.t === 'MC' ? 'Chọn <b>nhiều</b> đáp án' : 'Chọn 1 đáp án';
const A = 'ABCD';
function opts(q, ord, pick, done) {
  return `<div class="ops" role="group" aria-label="Phương án trả lời">` + ord.map((o, i) => {
    const on = pick.includes(o), good = q.a.includes(o);
    const c = done ? (good ? 'ok' : on ? 'no' : '') : on ? 'on' : '';
    const note = done ? (good ? (on ? 'Bạn chọn đúng' : pick.length ? 'Đáp án đúng, bạn chưa chọn' : 'Đáp án đúng') : on ? 'Bạn chọn, không đúng' : '') : '';
    const tag = done ? 'div' : 'button';
    return `<${tag} class="op ${q.t === 'MC' ? 'mc' : ''} ${c}" ${done ? '' : `data-act="pick" data-o="${o}" aria-pressed="${on}"`}><i>${A[i]}</i><span>${esc(q.o[o])}${note ? `<small>${note}</small>` : ''}</span></${tag}>`;
  }).join('') + '</div>';
}
const src = q => `<p class="sm"><b>Căn cứ:</b> ${esc(q.ref)}</p><p class="sm mut">${esc(q.doc)}</p>`;
const memo = q => (noteOf[q.id] || []).map(n => `<div class="nt"><b>${esc(n[0])}</b><span class="sm">${esc(n[1])}</span></div>`).join('');
const starB = (id, cls = 'ic') => `<button class="${cls}" data-act="star" data-id="${id}" aria-pressed="${!!S.p[id]?.s}" aria-label="Lưu câu này" title="Lưu câu này">${icon.star(S.p[id]?.s)}</button>`;
const bar = (name, val, w, extra = '', mark = '') => `<div class="bar"><span>${name}</span><b>${val}</b><div class="t"><i style="width:${w}%"></i>${mark}</div>${extra}</div>`;
const chip = (g, v, on, t, dis = '') => `<button class="chip" data-act="chip" data-g="${g}" data-v="${v}" aria-pressed="${on}" ${dis}>${t}</button>`;
const passOf = e => e.score >= Math.ceil(e.qs.length * PASS / 100);

// ---------- Trang ----------
const V = {
  'tong-quan'() {
    const st = Q.map(q => stat(q.id)), c = s => st.filter(x => x === s).length;
    const nNew = c(0), nDue = Q.filter(q => due(q.id)).length, first = nNew === Q.length, T = today();
    const left = S.set.date ? dayOf(S.set.date) - T : null, did = S.days[new Date().toLocaleDateString('sv')] || 0;
    const plan = first ? `Ngân hàng có ${Q.length} câu chia 7 học phần. Làm sai câu nào, ứng dụng nhắc lại câu đó cho đến khi thuộc.`
      : `${nDue ? `Hôm nay có <b>${nDue} câu</b> đến hạn ôn lại` : 'Hôm nay không còn câu nào đến hạn ôn'}, còn <b>${nNew} câu</b> chưa làm.${did ? ` Đã làm ${did} lượt trong ngày.` : ''}`;
    const goal = left === null ? `<button class="b t" data-act="settings">Đặt ngày thi để chia lịch học</button>`
      : left > 0 ? `<p>Còn <b>${left} ngày</b> đến kỳ thi.${nNew ? ` Mỗi ngày học khoảng <b>${Math.ceil(nNew / left)} câu mới</b> là kịp hết ngân hàng.` : ' Bạn đã làm qua toàn bộ ngân hàng.'}</p>`
      : left === 0 ? '<p>Hôm nay là ngày thi. Chúc bạn làm bài tốt.</p>' : '<p class="mut">Ngày thi đã qua. Cập nhật ngày mới trong Cài đặt.</p>';
    const acc = HP.map((n, i) => { const a = Q.filter(q => q.h === i + 1 && S.p[q.id]?.n); return {n, i, seen: a.length, ok: a.filter(q => S.p[q.id].l).length, w: EXAM[i].reduce((x, y) => x + y)}; }).filter(x => x.seen).sort((a, b) => a.ok / a.seen - b.ok / b.seen);
    return `<div class="hero band"><div class="w"><div class="say"><h1>Luyện thi chứng chỉ đấu thầu</h1><p>${plan}</p>
      <div class="row">${going() ? '<a class="b p" href="#phien-hoc">Học tiếp phiên đang dở</a>' : `<button class="b p" data-act="quick">${first ? 'Học 20 câu đầu tiên' : 'Học 20 câu hôm nay'}</button>`}
      ${S.cur ? '<a class="b" href="#lam-bai">Quay lại bài thi đang làm</a>' : '<a class="b" href="#thi-thu">Thi thử 60 câu</a>'}</div>${goal}</div>
      <div class="om"><div class="hd"><span><b>${c(2)}</b> đã thuộc</span><span><b>${c(1)}</b> đang nhớ</span><span><b>${c('x')}</b> làm sai</span><span><b>${nNew}</b> chưa làm</span></div>
      ${HP.map((n, i) => { const a = Q.filter(q => q.h === i + 1); return `<button class="hp" data-act="hp" data-h="${i + 1}"><span class="n">${i + 1}. ${n}</span><span class="dots" aria-hidden="true">${a.map(q => `<i class="s${stat(q.id)}"></i>`).join('')}</span><span class="c">${a.filter(q => stat(q.id) === 2).length}/${a.length}</span></button>`; }).join('')}</div></div></div>
      <div class="w band two"><section><h2>Điểm thi thử</h2>${S.ex.length ? `<div class="bars" style="margin-top:8px">${S.ex.slice(-6).reverse().map(e => `<button class="bar" data-act="open" data-id="${esc(e.id)}"><span>Đề ${e.no} <span class="mut sm">${when(e.at)}</span></span><b>${e.score}/${e.qs.length}</b><div class="t"><i style="width:${pct(e.score, e.qs.length)}%"></i><u style="left:${PASS}%"></u></div></button>`).join('')}</div><p class="sm mut" style="margin-top:10px">Vạch đen là ngưỡng đạt ${PASS}%.</p>`
        : `<p class="mut" style="margin:8px 0 16px">Chưa có bài thi nào. Làm Đề 1 trước để biết mình đang ở mức nào, rồi quay lại luyện phần yếu.</p><a class="b" href="#thi-thu">Vào phòng thi thử</a>`}</section>
      <section><h2>Phần nên học trước</h2>${acc.length ? `<div class="bars" style="margin-top:8px">${acc.slice(0, 7).map(x => `<button class="bar" data-act="hp" data-h="${x.i + 1}"><span>${x.n} <span class="mut sm">${x.w} câu trong đề</span></span><b>${pct(x.ok, x.seen)}%</b><div class="t"><i style="width:${pct(x.ok, x.seen)}%"></i></div></button>`).join('')}</div><p class="sm mut" style="margin-top:10px">Tỷ lệ đúng ở lần làm gần nhất, thấp nhất xếp trên.</p>`
        : `<p class="mut" style="margin:8px 0 16px">Làm vài câu là có xếp hạng học phần yếu nhất ở đây. Trong lúc chờ, sổ tay gom sẵn các mốc thời hạn, tỷ lệ và thẩm quyền hay bị hỏi.</p><a class="b" href="#so-tay">Mở sổ tay</a>`}</section></div>`;
  },

  'luyen-tap'() {
    const base = {...comp}, cnt = s => poolOf({...comp, src: s}).length, pool = poolOf(base), n = comp.n ? Math.min(comp.n, pool.length) : pool.length;
    return `<div class="w band"><h1 style="font-size:clamp(28px,4vw,38px)">Luyện tập</h1>
    ${going() ? `<p class="row" style="margin-top:14px"><a class="b p" href="#phien-hoc">Học tiếp phiên đang dở</a><span class="mut">Bắt đầu phiên mới sẽ thay phiên này.</span></p>` : ''}
    <div class="set" style="margin-top:26px">
      <div><h3>Lấy câu từ đâu</h3><div class="chips">${[['smart', 'Đến hạn ôn và câu mới'], ['wrong', 'Câu hay sai'], ['star', 'Câu đã lưu'], ['all', 'Tất cả']].map(([v, t]) => { const k = cnt(v); return chip('src', v, comp.src === v, `${t} (${k})`, k || comp.src === v ? '' : 'disabled'); }).join('')}</div></div>
      <div><h3>Cách học</h3><div class="chips">${chip('how', 'quiz', comp.how === 'quiz', 'Trắc nghiệm, chấm ngay')}${chip('how', 'card', comp.how === 'card', 'Thẻ ghi nhớ, tự nhớ đáp án')}</div><p class="sm mut">${comp.how === 'quiz' ? 'Chọn xong biết đúng sai kèm căn cứ. Câu sai quay lại trong cùng phiên cho đến khi đúng.' : 'Chỉ hiện câu hỏi, không có phương án để đoán. Nhớ ra rồi mới lật xem đáp án.'}</p></div>
      <div><h3>Học phần</h3><div class="chips">${chip('hp', 0, !comp.hp.length, 'Cả 7 học phần')}${HP.map((t, i) => chip('hp', i + 1, comp.hp.includes(i + 1), `${i + 1}. ${t}`)).join('')}</div></div>
      <div><h3>Mức câu hỏi</h3><div class="chips">${chip('lv', 0, !comp.lv.length, 'Mọi mức')}${LV.map((t, i) => chip('lv', i + 1, comp.lv.includes(i + 1), `Mức ${i + 1}: ${t}`)).join('')}</div></div>
      <div><h3>Loại câu và số câu</h3><div class="chips">${[['', 'Cả hai loại'], ['SC', 'Một đáp án'], ['MC', 'Nhiều đáp án']].map(([v, t]) => chip('ty', v, comp.ty === v, t)).join('')}</div><div class="chips">${[10, 20, 30, 0].map(v => chip('n', v, comp.n === v, v ? v + ' câu' : 'Hết danh sách')).join('')}</div></div>
    </div></div>
    <div class="go"><div class="w row sp"><span>${pool.length ? `Phiên này: <b>${n} câu</b> trên ${pool.length} câu phù hợp` : comp.src === 'smart' ? 'Đã học hết phần đến hạn. Chọn "Tất cả" để ôn thêm.' : 'Không có câu nào phù hợp. Bớt điều kiện lọc.'}</span><button class="b p" data-act="start" ${pool.length ? '' : 'disabled'}>Bắt đầu học</button></div></div>`;
  },

  'phien-hoc'() {
    const s = S.ses; if (!s) return go('luyen-tap');
    if (s.i >= s.list.length) {
      const ids = Object.keys(s.first).map(Number), ok = ids.filter(id => s.first[id]).length, bad = ids.filter(id => !s.first[id]);
      return `<div class="w ses" style="max-width:860px"><h1 style="font-size:36px">${bad.length ? 'Xong phiên học' : 'Đúng hết cả phiên'}</h1><p><span class="big">${ok}<small>/${ids.length} đúng ngay lần đầu</small></span></p>
        <div class="row"><button class="b p" data-act="quick">Học 20 câu tiếp theo</button>${bad.length ? `<button class="b" data-act="again" data-ids="${bad.join()}">Luyện lại ${bad.length} câu sai</button>` : ''}<button class="b t" data-act="endses">Về Tổng quan</button></div>
        ${bad.length ? `<h2 style="margin-top:14px">Cần xem lại</h2><div>${bad.map(id => qa(ID[id])).join('')}</div>` : ''}</div>`;
    }
    const q = ID[s.list[s.i]], uniq = Object.keys(s.first).length, tot = new Set(s.list).size, done = s.done, ord = s.ord, ok = done && s.how === 'quiz' && same(s.pick, q.a), r = S.p[q.id];
    const head = `<div class="bar0"><div class="w"><button class="ic" data-act="quitses" aria-label="Thoát phiên học">${icon.x}</button><span class="num"><b>${Math.min(uniq + (done && s.how === 'quiz' ? 0 : 1), tot)}</b>/${tot} câu</span><span style="margin-left:auto"></span>${starB(q.id)}</div><div class="pg"><i style="width:${pct(uniq, tot)}%"></i></div></div>`;
    const tag = `<p class="tag">${s.how === 'quiz' ? kind(q) + ' · ' : ''}Học phần ${q.h}, mức ${q.m}${s.first[q.id] === 0 && !done ? ' · Gặp lại câu đã sai' : ''}</p>`;
    if (s.how === 'card') return head + `<div class="w ses">${tag}<div class="card"><h2 class="qt" tabindex="-1">${hot(q.q)}</h2>${done ? `<ul>${q.a.map(i => `<li class="op ok"><i>✓</i><span>${esc(q.o[i])}</span></li>`).join('')}</ul>` : `<p class="mut">${q.t === 'MC' ? `Có ${q.a.length} ý đúng. Thử kể đủ trước khi lật.` : 'Tự nói đáp án trước khi lật.'}</p>`}</div>${done ? `<div class="fb">${memo(q)}${src(q)}</div>` : ''}</div>
      <div class="foot"><div class="w" style="max-width:860px">${done ? '<button class="b" data-act="card" data-ok="0" style="flex:1">Chưa nhớ</button><button class="b p" data-act="card" data-ok="1" style="flex:1" id="next">Nhớ đúng</button>' : '<button class="b p" data-act="flip" style="flex:1" id="next">Lật xem đáp án</button>'}</div></div>`;
    const wait = r && r.d - today();
    return head + `<div class="w ses">${tag}<h2 class="qt" tabindex="-1">${hot(q.q)}</h2>${opts(q, ord, s.pick, done)}
      ${done ? `<div class="fb"><p class="r ${ok ? 'ok' : 'no'}">${ok ? 'Đúng' : 'Chưa đúng'}</p>${memo(q)}${src(q)}<p class="sm mut">${ok ? (wait > 0 ? `Gặp lại câu này sau ${wait} ngày.` : 'Câu này còn trong lượt ôn hôm nay.') : 'Câu này sẽ quay lại trong phiên học.'}</p></div>` : ''}</div>
      <div class="foot"><div class="w" style="max-width:860px"><span class="sm mut">${done ? '' : q.t === 'MC' ? `Đã chọn ${s.pick.length}` : ''}</span>${done ? '<button class="b p" data-act="next" id="next">Câu tiếp theo</button>' : q.t === 'MC' ? `<button class="b p" data-act="check" id="next" ${s.pick.length ? '' : 'disabled'}>Kiểm tra</button>` : '<span class="mut sm">Chạm vào phương án để trả lời</span>'}</div></div>`;
  },

  'thi-thu'() {
    exNo ||= nextNo();
    const sum = i => EXAM.reduce((a, r) => a + r[i], 0), done = S.ex.filter(e => e.no === exNo);
    return `<div class="w band"><h1 style="font-size:clamp(28px,4vw,38px)">Thi thử ${TOTAL} câu trong ${MINUTES} phút</h1>
    ${S.cur ? `<div class="fb" style="margin-top:20px"><h3>Đề ${S.cur.no} đang làm dở, đồng hồ vẫn chạy</h3><p>Còn <b class="num" id="left">${mmss(leftS())}</b>, đã trả lời ${Object.values(S.cur.ans).filter(a => a.length).length}/${S.cur.qs.length} câu.</p><p><a class="b p" href="#lam-bai">Vào làm tiếp</a></p></div>` : ''}
    <div class="two" style="margin-top:28px"><section style="display:grid;gap:22px;align-content:start">
      <div style="display:grid;gap:10px"><h2>Chọn đề</h2><div class="row"><button class="b" data-act="no" data-d="-1" aria-label="Đề trước">−</button><input class="exn" id="exno" type="number" inputmode="numeric" min="1" max="999" value="${exNo}" aria-label="Số đề"><button class="b" data-act="no" data-d="1" aria-label="Đề sau">+</button><button class="b t" data-act="rand">Chọn ngẫu nhiên</button></div>
      <p class="sm mut">${done.length ? `Bạn đã làm đề này ${done.length} lần, cao nhất ${Math.max(...done.map(e => e.score))}/${TOTAL}.` : 'Bạn chưa làm đề này.'} Cùng số đề thì cùng câu hỏi, nên đồng nghiệp có thể thi chung một đề. Đề 1, 2, 3 không trùng câu nào; các bộ 4 đến 6, 7 đến 9 cũng vậy.</p></div>
      <div style="display:grid;gap:8px"><h2>Cách thi</h2><p>Đồng hồ chạy liên tục kể cả khi bạn thoát ra. Hết giờ, bài tự nộp.</p><p>Không báo đúng sai trong lúc làm. Có thể đổi đáp án và đánh dấu câu cần xem lại.</p><p>Mỗi câu 1 điểm. Câu nhiều đáp án phải chọn đủ và đúng mới có điểm.</p><p>Đạt khi đúng từ ${PASS}%, tức ${Math.ceil(TOTAL * PASS / 100)}/${TOTAL} câu.</p></div>
      <div><button class="b p" data-act="exam" style="min-width:220px">${S.cur ? `Bỏ bài dở, thi Đề ${exNo}` : `Bắt đầu Đề ${exNo}`}</button></div></section>
    <section><h2>Kết cấu đề</h2><table style="margin-top:8px"><thead><tr><th>Học phần</th><th>Mức 1</th><th>Mức 2</th><th>Mức 3</th><th>Tổng</th></tr></thead><tbody>${EXAM.map((r, i) => `<tr><td>${i + 1}. ${HP[i]}</td>${r.map(n => `<td>${n || '–'}</td>`).join('')}<td><b>${r.reduce((a, b) => a + b)}</b></td></tr>`).join('')}</tbody><tfoot><tr><td>Tổng</td><td>${sum(0)}</td><td>${sum(1)}</td><td>${sum(2)}</td><td>${TOTAL}</td></tr></tfoot></table></section></div>
    ${S.ex.length ? `<section style="margin-top:44px"><h2>Các lần thi</h2><div class="bars" style="margin-top:8px">${S.ex.slice().reverse().slice(0, 30).map(e => `<button class="bar" data-act="open" data-id="${esc(e.id)}"><span>Đề ${e.no} <span class="mut sm">${when(e.at)}, làm trong ${mmss(e.used)}</span></span><b>${e.score}/${e.qs.length} ${passOf(e) ? 'Đạt' : 'Chưa đạt'}</b><div class="t"><i style="width:${pct(e.score, e.qs.length)}%"></i><u style="left:${PASS}%"></u></div></button>`).join('')}</div></section>` : ''}</div>`;
  },

  'lam-bai'() {
    const c = S.cur; if (!c) return go('thi-thu');
    const q = ID[c.qs[c.i]], n = Object.values(c.ans).filter(a => a.length).length, f = c.flag.includes(q.id);
    return `<div class="bar0"><div class="w"><button class="ic" data-act="quitex" aria-label="Thoát khỏi phòng thi">${icon.x}</button><span class="sm"><b>Đề ${c.no}</b></span><span class="tm" id="tm" role="timer" style="margin-inline:auto">${mmss(leftS())}</span><button class="b" data-act="ask">Nộp bài</button></div><div class="pg"><i style="width:${pct(n, c.qs.length)}%"></i></div></div>
    <div class="w ex"><div class="qq"><p class="tag num">Câu ${c.i + 1}/${c.qs.length} · ${kind(q)}</p><h2 class="qt" tabindex="-1">${esc(q.q)}</h2>${opts(q, c.ord[q.id], c.ans[q.id] || [], false)}<div><button class="b" data-act="flag" aria-pressed="${f}">${f ? 'Bỏ đánh dấu xem lại' : 'Đánh dấu xem lại'}</button></div></div>
    <aside>${palette()}</aside></div>
    <div class="foot"><div class="w"><button class="b" data-act="jump" data-i="${c.i - 1}" ${c.i ? '' : 'disabled'}>Câu trước</button><button class="b only-s num" data-act="pal">Phiếu ${n}/${c.qs.length}</button>${c.i < c.qs.length - 1 ? `<button class="b p" data-act="jump" data-i="${c.i + 1}" id="next">Câu sau</button>` : '<button class="b p" data-act="ask" id="next">Nộp bài</button>'}</div></div>`;
  },

  'ket-qua'() {
    const e = S.ex.find(x => x.id === resId) || S.ex.at(-1); if (!e) return go('thi-thu'); resId = e.id;
    const N = e.qs.length, good = id => same(e.ans[id] || [], ID[id].a), sai = e.qs.filter(id => !good(id)), bo = e.qs.filter(id => !(e.ans[id] || []).length), dau = e.qs.filter(id => (e.flag || []).includes(id));
    const by = (f, keys) => keys.map(k => { const a = e.qs.filter(id => f(ID[id]) === k); return [a.filter(good).length, a.length]; });
    const hp = by(q => q.h, [1, 2, 3, 4, 5, 6, 7]), lv = by(q => q.m, [1, 2, 3]), ty = by(q => q.t, ['SC', 'MC']);
    const lists = {sai, bo, dau, all: e.qs}, L = lists[rvF] || sai, need = Math.ceil(N * PASS / 100);
    return `<div class="hero band"><div class="w"><div class="say"><h1 style="font-size:32px">Kết quả Đề ${e.no}</h1><p class="big">${e.score}<small>/${N}</small></p><p style="font-size:19px"><b>${passOf(e) ? 'Đạt' : 'Chưa đạt'}</b>, ${passOf(e) ? (e.score > need ? `hơn ngưỡng ${e.score - need} câu` : 'vừa đủ ngưỡng') : `thiếu ${need - e.score} câu để đủ ${PASS}%`}. Làm trong ${mmss(e.used)}${e.auto ? ', hết giờ tự nộp' : ''}.</p><div class="row">${sai.length ? `<button class="b p" data-act="again" data-ids="${sai.join()}">Luyện lại ${sai.length} câu sai</button>` : ''}<a class="b" href="#thi-thu">Thi đề khác</a></div></div>
      <div class="om">${hp.map(([a, b], i) => bar(`${i + 1}. ${HP[i]}`, `${a}/${b}`, pct(a, b))).join('')}</div></div></div>
    <div class="w band"><div class="two"><section><h2>Theo mức câu hỏi</h2>${lv.map(([a, b], i) => bar(`Mức ${i + 1}: ${LV[i]}`, `${a}/${b}`, pct(a, b))).join('')}</section><section><h2>Theo loại câu</h2>${ty.map(([a, b], i) => bar(['Một đáp án', 'Nhiều đáp án'][i], `${a}/${b}`, pct(a, b))).join('')}</section></div>
    <h2 style="margin-top:44px">Xem lại bài làm</h2><div class="chips" style="margin-top:12px">${[['sai', 'Sai'], ['bo', 'Bỏ trống'], ['dau', 'Đã đánh dấu'], ['all', 'Tất cả']].map(([k, t]) => chip('rv', k, rvF === k, `${t} (${lists[k].length})`)).join('')}</div>
    ${L.length ? L.map(id => { const q = ID[id]; return `<article class="rv"><div class="row sp"><p class="tag num">Câu ${e.qs.indexOf(id) + 1} · Học phần ${q.h}, mức ${q.m} · ${(e.ans[id] || []).length ? (good(id) ? 'Đúng' : 'Sai') : 'Bỏ trống'}</p>${starB(id)}</div><h3>${hot(q.q)}</h3>${opts(q, e.ord[id], e.ans[id] || [], true)}<div>${memo(q)}${src(q)}</div></article>`; }).join('') : '<p class="mut" style="margin-top:18px">Không có câu nào trong nhóm này.</p>'}</div>`;
  },

  'so-tay'() {
    const link = a => `<button class="src" data-act="see" data-ids="${a.join()}">Câu ${a.join(', ')}</button>`;
    const tabs = [['han', 'Thời hạn'], ['so', 'Giá trị và tỷ lệ'], ['ai', 'Ai làm gì'], ['buoc', 'Trình tự'], ['pp', 'Đánh giá và hợp đồng'], ['vt', 'Viết tắt']];
    let body = '';
    if (NOTES[tabNote]) body = `<div class="row sp" style="margin-top:22px"><p class="mut">Che cột giá trị để tự kiểm tra, chạm vào từng ô để xem lại.</p><button class="b" data-act="hide" aria-pressed="${hide}">${hide ? 'Hiện tất cả' : 'Che để tự kiểm tra'}</button></div><div class="${hide ? 'hide' : ''}">${NOTES[tabNote].groups.map(([t, r]) => `<section class="grp"><h2>${t}</h2>${r.map(([v, m, a]) => `<div class="nr"><button class="v" data-act="peek">${v}</button><span>${m}</span>${link(a)}</div>`).join('')}</section>`).join('')}</div>`;
    if (tabNote === 'ai') body = `<div style="margin-top:14px">${ROLES.map(([w, r]) => `<section class="who"><h3>${w}</h3><ul>${r.map(([t, a]) => `<li class="row sp"><span style="flex:1 1 240px">${t}</span>${link(a)}</li>`).join('')}</ul></section>`).join('')}</div>`;
    if (tabNote === 'buoc') body = `<div class="two" style="margin-top:26px">${FLOWS.map(([t, id]) => { const q = ID[id]; return `<section style="display:grid;gap:14px;align-content:start"><div class="row sp"><h2 style="font-size:20px;flex:1 1 200px">${t}</h2>${link([id])}</div><ol class="steps">${q.o[q.a[0]].split('→').map(x => { x = x.trim(); return `<li><span>${esc(x[0].toUpperCase() + x.slice(1))}</span></li>`; }).join('')}</ol></section>`; }).join('')}<section style="display:grid;gap:14px;align-content:start"><div class="row sp"><h2 style="font-size:20px;flex:1 1 200px">Hai túi hồ sơ khác một túi ở đâu</h2>${link([122, 82])}</div><p>Mở thầu hai lần. Trước khi mở HSĐXTC có thêm bước thẩm định, phê duyệt danh sách nhà thầu đáp ứng yêu cầu về kỹ thuật.</p></section></div>`;
    if (tabNote === 'pp') body = `<section class="grp"><h2>Phương pháp đánh giá</h2>${METHODS.map(([n, w, k, a]) => `<div class="nr"><b>${n}</b><span>${w}<br><span class="mut">Xếp hạng nhất: </span>${k}</span>${link(a)}</div>`).join('')}</section><section class="grp"><h2>Loại hợp đồng</h2>${CONTRACTS.map(([n, w, a]) => `<div class="nr"><b>${n}</b><span>${w}</span>${link(a)}</div>`).join('')}</section>`;
    if (tabNote === 'vt') body = `<section class="grp">${ABBR.map(([n, w]) => `<div class="nr"><b>${n}</b><span>${w}</span></div>`).join('')}</section>`;
    return `<div class="w band"><h1 style="font-size:clamp(28px,4vw,38px)">Sổ tay ghi nhớ</h1><p class="mut" style="margin:10px 0 20px;max-width:64ch">Rút từ đáp án của ngân hàng câu hỏi. Số câu bên phải mở đúng câu gốc và căn cứ để đối chiếu.</p><div class="scroll"><div class="sec">${tabs.map(([k, t]) => chip('note', k, tabNote === k, t)).join('')}</div></div>${body}</div>`;
  },

  'tra-cuu'() {
    const o = (v, t, cur) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${t}</option>`;
    return `<div class="w band"><h1 style="font-size:clamp(28px,4vw,38px)">Tra cứu 300 câu</h1><div style="display:grid;gap:12px;margin-top:18px"><input class="find" id="fq" type="search" placeholder="Từ khóa, số câu hoặc điều khoản" value="${esc(find.q)}" aria-label="Tìm trong ngân hàng câu hỏi" autocomplete="off"><div class="row"><select id="fh" aria-label="Học phần">${o('', 'Mọi học phần', find.hp)}${HP.map((t, i) => o(i + 1, `Học phần ${i + 1}: ${t}`, find.hp)).join('')}</select><select id="fl" aria-label="Mức">${o('', 'Mọi mức', find.lv)}${[1, 2, 3].map(i => o(i, 'Mức ' + i, find.lv)).join('')}</select><select id="fs" aria-label="Trạng thái">${[['', 'Mọi trạng thái'], ['0', 'Chưa làm'], ['x', 'Làm sai'], ['1', 'Đang nhớ'], ['2', 'Đã thuộc'], ['s', 'Đã lưu']].map(([v, t]) => o(v, t, find.st)).join('')}</select></div></div><div id="res" style="margin-top:16px">${results()}</div></div>`;
  }
};
const qa = (q, open) => `<details class="qa" ${open ? 'open' : ''}><summary><span class="tag num">Câu ${q.id} · Học phần ${q.h}, mức ${q.m}</span><h3>${hot(q.q)}</h3></summary><div class="in">${opts(q, [0, 1, 2, 3], [], true)}<div>${memo(q)}${src(q)}</div><div>${starB(q.id)}</div></div></details>`;
function results() {
  const words = plain(find.q).split(/\s+/).filter(Boolean), one = /^\d{1,3}$/.test(find.q.trim()) ? +find.q : 0;
  const a = Q.filter(q => (!find.hp || q.h == find.hp) && (!find.lv || q.m == find.lv) && (!find.st || (find.st === 's' ? S.p[q.id]?.s : String(stat(q.id)) === find.st)) && (q.id === one || words.every(w => q.k.includes(w))));
  if (one) a.sort((x, y) => (y.id === one) - (x.id === one));
  return `<p class="mut num">${a.length} câu</p>${a.slice(0, find.n).map(q => qa(q, q.id === one)).join('')}${a.length > find.n ? '<p style="padding-top:18px"><button class="b" data-act="more">Xem thêm 30 câu</button></p>' : ''}${a.length ? '' : '<p style="padding-top:12px">Không tìm thấy. Thử từ ngắn hơn, gõ không dấu cũng được.</p>'}`;
}
function palette() {
  const c = S.cur, n = Object.values(c.ans).filter(a => a.length).length;
  return `<div class="row sp"><h3>Phiếu trả lời</h3><span class="num"><b>${n}</b>/${c.qs.length}</span></div><div class="pal">${c.qs.map((id, i) => `<button data-act="jump" data-i="${i}" class="${(c.ans[id] || []).length ? 'a' : ''} ${i === c.i ? 'c' : ''} ${c.flag.includes(id) ? 'f' : ''}" aria-label="Câu ${i + 1}${(c.ans[id] || []).length ? ', đã trả lời' : ', chưa trả lời'}${c.flag.includes(id) ? ', đánh dấu' : ''}">${i + 1}</button>`).join('')}</div><p class="sm mut">Ô đen đã trả lời. Góc xanh là câu đánh dấu xem lại.</p>`;
}

// ---------- Điều hướng ----------
function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; return ''; }
function render(keep) {
  let h = location.hash.slice(1); if (!V[h]) h = 'tong-quan';
  const y = scrollY, html = V[h](); if (html === '') return;
  view = h; app.innerHTML = html;
  document.body.classList.toggle('busy', h === 'phien-hoc' && going() || h === 'lam-bai');
  document.querySelectorAll('nav.tabs a').forEach(a => { const on = a.hash === '#' + h || (h === 'ket-qua' && a.hash === '#thi-thu') || (h === 'phien-hoc' && a.hash === '#luyen-tap'); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  scrollTo(0, keep ? y : 0);
}
addEventListener('hashchange', () => { if (dlg.open) dlg.close(); if (Q.length) render(); });

// ---------- Phiên học ----------
function begin(ids, how) {
  S.ses = {list: ids, i: 0, how, first: {}, pick: [], done: false, ord: null}; order(); save(); go('phien-hoc');
}
const order = () => { S.ses.ord = S.set.mix ? mix([0, 1, 2, 3]) : [0, 1, 2, 3]; };
function mark(ok) {
  const s = S.ses, id = s.list[s.i];
  if (s.first[id] === undefined) s.first[id] = ok ? 1 : 0;
  if (!ok) { const at = Math.min(s.list.length, s.i + 5); s.list.splice(at, 0, id); }
  grade(id, ok); touch();
}
function check() {
  const s = S.ses, q = ID[s.list[s.i]], ok = same(s.pick, q.a);
  s.done = true; mark(ok); render(true); say(ok ? 'Đúng' : 'Chưa đúng'); $('#next')?.focus({preventScroll: true});
  $('.fb')?.scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
function step() { const s = S.ses; s.i++; s.pick = []; s.done = false; order(); save(); render(); $('.qt')?.focus({preventScroll: true}); }

// ---------- Thi ----------
const leftS = () => Math.max(0, Math.ceil((S.cur.end - Date.now()) / 1000));
function submit(auto) {
  const c = S.cur; if (!c) return;
  const end = Math.min(Date.now(), c.end), e = {id: 'e' + c.start.toString(36) + Math.floor(Math.random() * 1e6).toString(36), no: c.no, at: end, used: Math.min(MINUTES * 60, Math.round((end - c.start) / 1000)), auto: !!auto, qs: c.qs, ord: c.ord, ans: c.ans, flag: c.flag, score: 0};
  for (const id of c.qs) { const a = c.ans[id] || [], ok = same(a, ID[id].a); if (ok) e.score++; if (a.length) grade(id, ok); } // câu bỏ trống không tính vào lịch ôn
  S.ex.push(e); S.cur = null; exNo = 0; resId = e.id; rvF = 'sai'; touch(); go('ket-qua');
}
setInterval(() => {
  if (!S.cur) return;
  const s = leftS();
  if (!s) { if (dlg.open) dlg.close(); return submit(true); }
  const el = $('#tm') || $('#left'); if (el) { el.textContent = mmss(s); if (el.id === 'tm') el.classList.toggle('hot', s <= 300); }
  if (view === 'lam-bai' && (s === 300 || s === 60) && tick !== s) { tick = s; say(`Còn ${s / 60} phút`); }
}, 500);

// ---------- Hộp thoại ----------
function box(html) { dlg.innerHTML = `<div class="dg">${html}</div>`; if (!dlg.open) dlg.showModal(); }
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
function settings() {
  const s = S.set;
  box(`<div class="row sp"><h2>Cài đặt</h2><button class="ic" data-act="close" aria-label="Đóng">${icon.x}</button></div>
  <label class="fld" for="sdate"><span>Ngày thi</span><input type="date" id="sdate" value="${esc(s.date)}"></label>
  <label class="fld" for="smix"><span>Xáo thứ tự phương án</span><input class="sw" type="checkbox" id="smix" ${s.mix ? 'checked' : ''}></label>
  <div class="fld"><span>Cỡ chữ câu hỏi</span><div class="chips">${['Vừa', 'Lớn', 'Rất lớn'].map((t, i) => chip('fs', i, s.fs === i, t)).join('')}</div></div>
  <p class="sm mut">${live.msg}</p><button class="b d" data-act="wipe">Xóa toàn bộ tiến độ</button>`);
}
const setv = (k, v) => { S.set[k] = v; S.set.t = Date.now(); document.documentElement.dataset.fs = S.set.fs; touch(); };
dlg.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'sdate') setv('date', t.value);
  if (t.id === 'smix') setv('mix', t.checked);
});
dlg.addEventListener('close', () => { if (['tong-quan', 'thi-thu', 'ket-qua'].includes(view) && location.hash.slice(1) !== 'lam-bai') render(true); });

// ---------- Thao tác ----------
const flip = (arr, v) => arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
const ACT = {
  settings, close: () => dlg.close(),
  quick() { const a = smart(Q); begin((a.length ? a : mix(Q)).slice(0, 20).map(q => q.id), 'quiz'); },
  hp(d) { comp = {...comp, src: 'all', hp: [+d.h]}; if (poolOf({...comp, src: 'smart'}).length) comp.src = 'smart'; go('luyen-tap'); },
  chip(d, el) {
    const {g, v} = d;
    if (g === 'fs') { setv('fs', +v); return settings(); }
    if (g === 'rv') rvF = v; else if (g === 'note') { tabNote = v; hide = false; }
    else if (g === 'hp' || g === 'lv') comp[g] = +v ? flip(comp[g], +v) : []; else comp[g] = g === 'n' ? +v : v;
    const x = $('.sec')?.parentElement.scrollLeft; render(true); if (x) $('.sec').parentElement.scrollLeft = x;
    document.querySelector(`[data-g="${g}"][data-v="${v}"]`)?.focus({preventScroll: true});
  },
  start() { const p = poolOf(comp), a = comp.src === 'smart' ? p : mix(p); begin((comp.n ? a.slice(0, comp.n) : a).map(q => q.id), comp.how); },
  again(d) { S.ses = null; begin(mix(d.ids.split(',').map(Number)), 'quiz'); },
  pick(d) {
    const o = +d.o;
    if (view === 'lam-bai') { const c = S.cur, id = c.qs[c.i], a = c.ans[id] || []; c.ans[id] = ID[id].t === 'MC' ? flip(a, o) : [o]; save(); render(true); }
    else { const s = S.ses; if (s.done) return; if (ID[s.list[s.i]].t === 'MC') { s.pick = flip(s.pick, o); save(); render(true); } else { s.pick = [o]; return check(); } }
    document.querySelector(`.op[data-o="${o}"]`)?.focus({preventScroll: true});
  },
  check, next: step,
  flip() { S.ses.done = true; save(); render(true); $('#next')?.focus({preventScroll: true}); },
  card(d) { mark(d.ok === '1'); step(); },
  quitses() { if (Object.keys(S.ses.first).length) box('<h2>Dừng phiên học?</h2><p>Kết quả các câu đã làm được giữ lại. Bạn có thể học tiếp phần còn lại sau.</p><div class="row"><button class="b p" data-act="pause">Để dành học sau</button><button class="b" data-act="endses">Kết thúc phiên</button><button class="b t" data-act="close">Học tiếp</button></div>'); else ACT.endses(); },
  pause() { dlg.close(); go('tong-quan'); },
  endses() { S.ses = null; save(); if (dlg.open) dlg.close(); go('tong-quan'); },
  star(d, el) { const on = star(+d.id); el.innerHTML = icon.star(on); el.setAttribute('aria-pressed', !!on); say(on ? 'Đã lưu câu' : 'Đã bỏ lưu'); },
  no(d) { exNo = Math.min(999, Math.max(1, exNo + +d.d)); render(true); document.querySelector(`[data-act="no"][data-d="${d.d}"]`)?.focus({preventScroll: true}); },
  rand() { exNo = 1 + Math.floor(Math.random() * 999); render(true); },
  exam() { if (S.cur) return box(`<h2>Bỏ bài Đề ${S.cur.no} đang làm?</h2><p>Bài dở sẽ bị xóa và không tính điểm.</p><div class="row"><button class="b d" data-act="exam2">Bỏ và thi Đề ${exNo}</button><button class="b" data-act="close">Quay lại</button></div>`); ACT.exam2(); },
  exam2() { const t = Date.now(); S.cur = {...paper(exNo), ans: {}, flag: [], i: 0, start: t, end: t + MINUTES * 6e4}; tick = null; save(); if (dlg.open) dlg.close(); go('lam-bai'); },
  jump(d) { const i = +d.i; if (i < 0 || i >= S.cur.qs.length) return; S.cur.i = i; save(); if (dlg.open) dlg.close(); render(); $('.qt')?.focus({preventScroll: true}); },
  flag() { const c = S.cur; c.flag = flip(c.flag, c.qs[c.i]); save(); render(true); $('[data-act=flag]')?.focus({preventScroll: true}); },
  pal() { box(palette() + '<div class="row"><button class="b p" data-act="ask">Nộp bài</button><button class="b" data-act="close">Đóng</button></div>'); },
  ask() { const c = S.cur, n = c.qs.filter(id => !(c.ans[id] || []).length).length, f = c.flag.length; box(`<h2>Nộp bài Đề ${c.no}?</h2><p>${n ? `Còn <b>${n} câu chưa trả lời</b>${f ? ` và ${f} câu đang đánh dấu` : ''}.` : f ? `Đã trả lời đủ ${c.qs.length} câu, còn ${f} câu đang đánh dấu.` : `Đã trả lời đủ ${c.qs.length} câu.`} Nộp rồi không sửa được nữa.</p><div class="row"><button class="b p" data-act="submit">Nộp bài</button><button class="b" data-act="close">Làm tiếp</button></div>`); },
  submit() { dlg.close(); submit(false); },
  quitex() { box('<h2>Rời phòng thi?</h2><p>Bài làm được giữ lại nhưng đồng hồ vẫn chạy. Hết giờ bài tự nộp.</p><div class="row"><button class="b" data-act="leave">Rời đi</button><button class="b p" data-act="close">Làm tiếp</button></div>'); },
  leave() { dlg.close(); go('thi-thu'); },
  open(d) { resId = d.id; rvF = 'sai'; go('ket-qua'); },
  hide() { hide = !hide; render(true); $('[data-act=hide]')?.focus({preventScroll: true}); },
  peek(d, el) { if (hide) el.classList.toggle('up'); },
  see(d) { box(`<div class="row sp"><h2>Câu gốc</h2><button class="ic" data-act="close" aria-label="Đóng">${icon.x}</button></div>${d.ids.split(',').map(id => qa(ID[id], !d.ids.includes(','))).join('')}`); },
  more() { find.n += 30; $('#res').innerHTML = results(); },
  wipe() { box('<h2>Xóa toàn bộ tiến độ?</h2><p>Mất kết quả luyện tập, câu đã lưu và lịch sử thi thử trên mọi thiết bị đã đồng bộ. Không khôi phục được.</p><div class="row"><button class="b d" data-act="wipe2">Xóa tiến độ</button><button class="b" data-act="settings">Quay lại</button></div>'); },
  wipe2() { wipe(Date.now()); S.ses = null; S.cur = null; exNo = 0; resId = null; touch(); dlg.close(); go('tong-quan'); },
  retry: () => boot()
};
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el && !el.disabled) ACT[el.dataset.act]?.(el.dataset, el); });
document.addEventListener('input', e => { if (e.target.id === 'fq') { find.q = e.target.value; find.n = 30; $('#res').innerHTML = results(); } });
document.addEventListener('change', e => {
  const t = e.target, k = {fh: 'hp', fl: 'lv', fs: 'st'}[t.id];
  if (k) { find[k] = t.value; find.n = 30; $('#res').innerHTML = results(); }
  if (t.id === 'exno') { exNo = Math.min(999, Math.max(1, Math.round(+t.value) || 1)); render(true); }
});
document.addEventListener('keydown', e => {
  if (dlg.open || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName)) return;
  const ex = view === 'lam-bai', se = view === 'phien-hoc' && going(); if (!ex && !se) return;
  const k = e.key.toLowerCase(), n = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k), op = document.querySelectorAll('button.op')[n];
  if (k.length === 1 && n >= 0 && op) { e.preventDefault(); op.click(); }
  else if (ex && k === 'arrowright') ACT.jump({i: S.cur.i + 1}); else if (ex && k === 'arrowleft') ACT.jump({i: S.cur.i - 1});
  else if (ex && k === 'f') ACT.flag();
  else if (k === 'enter' && !/^(BUTTON|A)$/.test(e.target.tagName) || k === 'enter' && e.target.matches('.op')) { const b = $('#next'); if (b && !b.disabled) { e.preventDefault(); b.click(); } }
});

// ---------- Khởi động ----------
async function boot(d) {
  const old = load() || d?.S; if (old?.v === 1) S = {...blank(), ...old, set: {...blank().set, ...old.set}};
  if (d?.resId) resId = d.resId;
  document.documentElement.dataset.fs = S.set.fs;
  try {
    const r = await fetch('questions.json'); if (!r.ok) throw 0; Q = await r.json();
  } catch {
    const p = $('#load'); if (p) p.innerHTML = 'Không tải được ngân hàng câu hỏi. Kiểm tra mạng rồi <button class="b" data-act="retry">Tải lại</button>'; return;
  }
  for (const q of Q) { ID[q.id] = q; q.k = plain(`cau ${q.id} ${q.q} ${q.o.join(' ')} ${q.ref} ${q.doc}`); }
  for (const g of [NOTES.han, NOTES.so]) for (const [, rows] of g.groups) for (const r of rows) for (const id of r[2]) (noteOf[id] ||= []).push(r);
  if (S.cur && !location.hash) location.hash = 'lam-bai'; else render();
  sync();
}
window.claude?.hot?.snapshot?.(() => ({S, resId}));
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
