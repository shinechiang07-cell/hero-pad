/* 沒有題庫時的備用題：五年級上學期數學，數字隨機。波波隆果凍島、港灣極速快艇共用（兩邊的 build_html.py 會一起包進去） */
window.MATHGEN = (() => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), P = L => L[R(0, L.length - 1)], gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
  const mk = (p, a, W, e) => { const o = [String(a)]; W.map(String).forEach(w => { if (!o.includes(w) && o.length < 4) o.push(w); }); for (let k = 1; o.length < 4; k++) { const w = String((parseFloat(a) || 1) + k); if (!o.includes(w)) o.push(w); } for (let i = 3; i > 0; i--) { const j = R(0, i); [o[i], o[j]] = [o[j], o[i]]; } return { s: '數學', p, o, c: o.indexOf(String(a)), e, k: p }; }, fr = (a, b) => { const g = gcd(a, b); return b / g === 1 ? `${a / g}` : `${a / g}/${b / g}`; };
  const GEN = [
    () => { const g = P([4, 6, 8, 9, 12]), a = P([2, 3, 4]), b = P([5, 7]); return mk(`${g * a} 和 ${g * b} 的最大公因數是多少？`, g, [g / (g % 2 ? 3 : 2), g * a, g * 2, g + 1], `${g * a}＝${g}×${a}，${g * b}＝${g}×${b}，所以最大公因數是 ${g}。`); },
    () => { const [a, b] = P([[4, 6], [6, 8], [6, 9], [8, 12], [9, 12], [10, 15], [5, 8]]), l = lcm(a, b); return mk(`${a} 和 ${b} 的最小公倍數是多少？`, l, [a * b === l ? l * 2 : a * b, l / 2, l + a, gcd(a, b)], `${a} 和 ${b} 都能整除的最小整數是 ${l}。`); },
    () => { const [b, d] = P([[2, 3], [3, 4], [4, 6], [2, 5], [3, 5]]), a = 1, c = R(1, d - 1), l = lcm(b, d), x = a * l / b + c * l / d; return mk(`${a}/${b} ＋ ${c}/${d} ＝？`, fr(x, l), [`${a + c}/${b + d}`, `${a + c}/${l}`, fr(x + 1, l), fr(Math.max(1, x - 1), l)], `先通分成分母 ${l}：${a * l / b}/${l} ＋ ${c * l / d}/${l} ＝ ${x}/${l}${fr(x, l) === `${x}/${l}` ? '' : `，約分後是 ${fr(x, l)}`}。`); },
    () => { const [a, b] = P([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6]]), k = P([3, 4, 6, 8]); return mk(`把 ${a * k}/${b * k} 約成最簡分數，是多少？`, `${a}/${b}`, [`${a}/${b * 2}`, `${a + 1}/${b + 1}`, `${b}/${a}`, `${a * k}/${b}`], `分子和分母同時除以 ${k}，得到 ${a}/${b}。`); },
    () => { const b = 2 * R(3, 9), h = R(5, 12); return mk(`三角形的底是 ${b} 公分、高是 ${h} 公分，面積是多少平方公分？`, b * h / 2, [b * h, b + h, b * h / 2 + h, (b + h) * 2], `底×高÷2＝${b}×${h}÷2＝${b * h / 2}（平方公分）。`); },
    () => { const a = R(4, 9), b = a + 2 * R(1, 4), h = 2 * R(2, 6); return mk(`梯形的上底 ${a} 公分、下底 ${b} 公分、高 ${h} 公分，面積是多少平方公分？`, (a + b) * h / 2, [(a + b) * h, a * b, b * h, (a + b) * h / 2 + a], `（上底＋下底）×高÷2＝（${a}＋${b}）×${h}÷2＝${(a + b) * h / 2}（平方公分）。`); },
    () => { const a = R(12, 38), b = R(4, 9), c = R(3, 8); return mk(`${a} ＋ ${b} × ${c} ＝？`, a + b * c, [(a + b) * c, a + b + c, a * b + c, a + b * c + 10], `先乘後加：${b}×${c}＝${b * c}，${a}＋${b * c}＝${a + b * c}。`); },
    () => { const s = P([15, 20, 25, 40]), k = R(4, 6), mi = R(2, 4), T = (mi * 60 + s) * k; const f = x => `${Math.floor(x / 60)} 分 ${x % 60} 秒`; return mk(`跑操場一圈要 ${mi} 分 ${s} 秒，用同樣的速度跑 ${k} 圈，要多久？`, f(T), [f(T + 60), f(T - 60), f(T + 20), f(T - 40)], `${mi} 分 ${s} 秒×${k}＝${mi * k} 分 ${s * k} 秒，再換算成 ${f(T)}。`); }];
  return () => P(GEN)();
})();
/* 港灣極速快艇・賽前答題（老師 2026-12-25；12-26 改 2 題）：出發前答 2 題，答對一題帶一個道具、兩題都對帶兩個（四人組隊：舵手、動力手各 1 題），答錯看完正解照樣出發，不會打斷比賽。單機版、航海學院版共用
   題目：勇者RPG 目前啟用中的題庫（單機由 js/boat3d.js 送進來；連線由老師頁放進房間）。沒有題庫時用 3d/lib/mathgen.js 的五年級數學
   兩個人玩時左右各答各的 */
window.BOAT_QUIZ = G => {
  const { $, esc, ic, SND } = G, BG = { 國語: '#d8432c', 數學: '#1d6fc4', 社會: '#b0670a', 健康: '#1c8a4d', 品德素養: '#c03a78', 生活常識: '#7446c2' }, LT = 'ABCD', P = L => L[Math.floor(Math.random() * L.length)];
  document.head.insertAdjacentHTML('beforeend', `<style>
#qzb{width:min(1240px,95vw);--f:min(2.05vw,3.7vh)}#qzb.two{width:min(1700px,97vw);--f:min(1.55vw,3.5vh)}#qzb h2{margin:0;font-size:calc(var(--f)*1.35)}#qzb h2 small{display:block;font-size:.62em;font-weight:700;color:#bcd6ef;margin-top:.15em}
.qg{display:grid;gap:calc(var(--f)*1);grid-template-columns:1fr;min-height:0}.two .qg{grid-template-columns:1fr 1fr}.qc{--sc:#ff7a14;display:flex;flex-direction:column;gap:calc(var(--f)*.5);background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.16);border-top:5px solid var(--pc,#ff7a14);border-radius:18px;padding:calc(var(--f)*.7) calc(var(--f)*.9);min-width:0;text-align:left}
.qh{display:flex;align-items:center;gap:.6em;font-size:calc(var(--f)*.8);font-weight:900}.qh img{width:2em;height:2em;object-fit:contain}.qh .qi{margin-left:auto;display:flex;gap:.35em}.qh .qi u{display:grid;place-items:center;width:2.1em;height:2.1em;border-radius:.6em;border:2px dashed rgba(255,255,255,.42);text-decoration:none}.qh .qi u.h{border:2px solid #ffd24a;background:rgba(255,176,40,.35)}.qh .qi img{width:1.75em;height:1.75em}.qh em{font-style:normal;background:var(--sc);border-radius:99px;padding:.14em .95em}
.qp{background:#f7fbff;color:#0d2c4c;border-radius:14px;padding:.55em .8em;font-size:var(--f);font-weight:900;line-height:1.42;min-height:4.4em;display:flex;align-items:center}.qp.l{font-size:calc(var(--f)*.82);min-height:5.3em}
.qo{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--f)*.45)}.qo button{display:flex;align-items:center;gap:.6em;text-align:left;min-height:2.9em;padding:.3em .7em;border-radius:13px;background:linear-gradient(#1f5c94,#123f6c);border:2px solid #4d90cf;font-size:calc(var(--f)*.9);font-weight:900;line-height:1.25;transition:transform .1s}.qo button.l{font-size:calc(var(--f)*.72)}.qo i{flex:none;display:grid;place-items:center;width:1.7em;height:1.7em;border-radius:50%;background:#ff7a14;font-style:normal}.qo button:active{transform:scale(.97)}
.qc.dn .qo button{pointer-events:none}.qo .ok{background:linear-gradient(#2fae5f,#1c7f42);border-color:#9dffbf;animation:qk .45s}.qo .no{background:#7c3428;border-color:#ff9a7a}.qo .dm{opacity:.42}@keyframes qk{40%{transform:scale(1.05)}}
.qf{display:flex;align-items:center;gap:.7em;min-height:calc(var(--f)*3.5);font-size:calc(var(--f)*.76);font-weight:700;line-height:1.4;color:#cfe3f6}.qf b{font-size:1.15em;color:#fff}.qf img{height:calc(var(--f)*3.2);width:calc(var(--f)*3.2);object-fit:contain;flex:none;animation:qi .6s cubic-bezier(.2,1.7,.4,1) both}@keyframes qi{from{transform:scale(0) rotate(-160deg)}}.qf.g b{color:#ffe04a}
#qzb .bt{margin-top:calc(var(--f)*.55)}#qzb h2{padding-bottom:calc(var(--f)*.35)}#qzb .bt .go[disabled]{opacity:.35}
@media (max-aspect-ratio:1/1){#qzb{--f:min(3.5vw,2.35vh)}#qzb.two{--f:min(2.2vw,2.2vh)}}
</style>`);
  document.body.insertAdjacentHTML('beforeend', '<div id="qz" class="scr dim"><div class="box" id="qzb"></div></div>');
  let bank = [], C = [], O = null, t0 = 0, last = ''; const used = new Set();
  function pick() {
    if (!bank.length) { let q; for (let i = 0; i < 30; i++) { q = MATHGEN(); if (!used.has(q.k)) break; } used.add(q.k); return q; }
    let F = bank.filter(q => !used.has(q.k)); if (!F.length) { used.clear(); F = bank; } const S = [...new Set(F.map(q => q.s))], s = P(S.length > 1 ? S.filter(x => x !== last) : S), q = P(F.filter(x => x.s === s)); last = s; used.add(q.k); return q;
  }
  const done = () => C.every(c => c.a != null), more = () => O.no < O.n;
  function draw() {
    const two = C.length > 1, all = done(); $('#qzb').className = 'box' + (two ? ' two' : ''); $('#qzb').innerHTML = `<h2>${O.title || `賽前答題　第 ${O.at + O.no}／${O.at + O.n} 題`}<small>${O.sub || '答對一題拿一個道具，兩題都對就帶兩個出發！'}</small></h2><div class="qg">${C.map((c, i) => { const q = c.q, on = c.a == null, ok = c.a === q.c, it = c.its[c.its.length - 1], w = it && G.WP[it]; return `<section class="qc ${on ? '' : 'dn'}" style="--sc:${BG[q.s] || '#4a6a94'};--pc:${c.col || '#ff7a14'}"><div class="qh">${c.img ? `<img src="${esc(c.img)}" alt="">` : ''}<span>${esc(c.name)}</span><span class="qi">${[0, 1].map(j => c.its[j] ? `<u class="h"><img src="${G.icon(c.its[j])}" alt="${G.WP[c.its[j]].n}"></u>` : '<u></u>').join('')}</span><em>${esc(q.s)}</em></div><div class="qp ${q.p.length > (two ? 40 : 62) ? 'l' : ''}"><span>${esc(q.p)}</span></div>
<div class="qo">${q.o.map((o, k) => `<button data-qk="${i}:${k}" class="${String(o).length > (two ? 11 : 17) ? 'l' : ''} ${on ? '' : k === q.c ? 'ok' : k === c.a ? 'no' : 'dm'}"><i>${LT[k]}</i><span>${esc(o)}</span></button>`).join('')}</div>
<div class="qf ${!on && ok ? 'g' : ''}">${on ? '' : ok ? `<img src="${G.icon(it)}" alt=""><div><b>答對了！拿到「${w.n}」</b><br>${esc(w.d)}${q.e ? `<br>${esc(q.e)}` : ''}</div>` : `<div><b>正解是 ${LT[q.c]}：${esc(q.o[q.c])}</b><br>${q.e ? esc(q.e) : '記住這一題，下次就會了！'}</div>`}</div></section>`; }).join('')}</div><div class="bt">${all ? '' : `<button data-qz="skip">${O.no > 1 && !O.lob ? '不答了，直接出發' : O.skip}</button>`}<button class="go" data-qz="go" ${all ? '' : 'disabled'}>${all && more() ? '下一題' : (O.lob ? '' : ic('flag')) + O.ok}</button></div>`;
  }
  function answer(i, k) { const c = C[i]; if (!c || c.a != null || performance.now() - t0 < 400 || !c.q.o[k]) return; c.a = k; const ok = k === c.q.c; if (ok) c.its.push(O.item(i, c.its)); SND.play(ok ? 'sup' : 'empty'); if (ok) SND.play('got'); O.rec && O.rec(i, c.q, k, Math.round((performance.now() - t0) / 100) / 10); if (O.lob && O.got) O.got([...c.its]); draw(); }
  const close = () => { const o = O, L = C.map(c => c.its); O = null; C = []; return [o, L]; };
  function next() { C.forEach(c => { c.q = pick(); c.a = null; }); O.no++; t0 = performance.now(); draw(); }
  function end() { if (!O) return; if (done() && more()) return next(); const full = done(), [o, L] = close(); o.done(L, full); }
  document.addEventListener('pointerdown', e => { if (!O) return; const b = e.target.closest('[data-qk]'); if (b) { e.preventDefault(); SND.on(); const [i, k] = b.dataset.qk.split(':'); answer(+i, +k); } });
  document.addEventListener('click', e => { const b = O && e.target.closest('[data-qz]'); if (!b || b.disabled) return; e.stopPropagation(); SND.on(); SND.play('click'); end(); }, true);
  /* 鍵盤：一個人按 1～4；兩個人時左邊按 1～4、右邊按數字鍵盤 1～4 */
  addEventListener('keydown', e => { if (!O || e.repeat) return; const k = /^(Digit|Numpad)([1-4])$/.exec(e.code); if (k) answer(C.length > 1 && k[1] === 'Numpad' ? 1 : 0, k[2] - 1); else if (e.code === 'Enter' && done()) end(); else return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  return {
    /* o：who [{name,img,col}]、n 要答幾題、at 之前已經答過幾題、item(i, 已經有的道具) 答對給哪個道具、rec(i,q,k,sec) 記錄作答、done(每個人的道具清單)、lob＝在連線等待畫面 */
    ask(o) { O = Object.assign({ ok: '出發！', skip: '不答題，直接出發', n: 2, at: 0 }, o, { no: 1 }); C = o.who.map(w => ({ ...w, q: pick(), a: null, its: [...(w.have || [])] })); t0 = performance.now(); draw(); G.show('qz'); },
    set(L) { bank = (Array.isArray(L) ? L : []).filter(x => x && x.p && Array.isArray(x.o) && x.o.length > 1 && x.o.length < 5 && x.c >= 0 && x.c < x.o.length).map(x => ({ id: x.id, s: String(x.s || '題目'), p: String(x.p), o: x.o.map(String), c: +x.c, e: String(x.e || ''), k: String(x.p) })); if (bank.length < 12) bank = []; },
    cancel() { if (O) close(); }, get on() { return !!O; }, get cur() { return C; }, get size() { return bank.length; }
  };
};
