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
/* 波波隆果凍島・答題解救（老師 2026-12-25：每救一隻小果凍，要答對三題）。單機版、航海學院版共用
   - 碰到小果凍就跳出答題卡，累計答對 3 題才救得走；答錯不扣東西，看完正解和解析再換一題
   - 答錯的題目過 4 題會再出現一次；同一場不重複出題；各科輪流出
   - 題目來源：勇者RPG 目前啟用中的題庫（單機版由 js/jelly3d.js 送進來；連線版由老師頁放進房間）。沒有題庫時改出五年級數學計算題
   - 隊友先救走同一隻時會自動關閉，已經答對的題數留到下一隻 */
window.JELLY_QUIZ = G => {
  const { S, SND, say } = G, NEED = 3, $ = s => document.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), LT = 'ABCD', BG = { 國語: '#e8553d', 數學: '#2a7fd0', 社會: '#c77a12', 健康: '#25a55f', 品德素養: '#d9488f', 生活常識: '#8a55d6' };
  document.head.insertAdjacentHTML('beforeend', `<style>
#qz{position:fixed;inset:0;z-index:20;display:none;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,#0a2c5a88,#071c3fd9)}#qz.on{display:flex}body.quiz #dock,body.quiz .hud,body.quiz #joy,body.quiz #ics,body.quiz #msg{visibility:hidden}
#qz .qc{position:relative;width:min(94vw,calc(var(--u)*74));max-height:96vh;display:grid;grid-template-columns:calc(var(--u)*17) 1fr;gap:calc(var(--u)*1.2) calc(var(--u)*1.8);background:linear-gradient(#fffdf6,#e6f5ff);border-radius:calc(var(--u)*2.6);padding:calc(var(--u)*1.8) calc(var(--u)*2.2);box-shadow:0 0 0 .35em #fff,0 0 0 .7em var(--jc),0 1.4em 3em #04163399;animation:qin .34s cubic-bezier(.2,1.5,.4,1) both}@keyframes qin{from{transform:scale(.7) translateY(8vh);opacity:0}}
#qz .ql{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*.7);text-align:center}
#qz .bb{position:relative;width:calc(var(--u)*14.5);height:calc(var(--u)*14.5);border-radius:50%;background:radial-gradient(circle at 32% 26%,#fff 0 5%,#ffffffb0 9%,transparent 24%),radial-gradient(circle,#d9f3ff66 45%,#8fd6ffb0 78%,#5fb8f5 100%);box-shadow:inset 0 0 1.6em #fff,0 .5em 1.4em #1c74d644;animation:qfl 2.6s ease-in-out infinite}@keyframes qfl{50%{transform:translateY(-.45em) rotate(2deg)}}
#qz .bb img{position:absolute;left:13%;top:12%;width:74%;filter:drop-shadow(0 .3em .4em #0a2c5a44)}#qz .bb.pop{animation:none;background:none;box-shadow:none}#qz .bb.pop img{animation:qjoy .5s ease-in-out infinite alternate}@keyframes qjoy{from{transform:translateY(8%) scale(1.08,.92)}to{transform:translateY(-16%) scale(.95,1.1)}}
#qz .bb.pop::after{content:'';position:absolute;inset:-12%;border-radius:50%;border:.5em solid #fff;animation:qrg .5s ease-out both}@keyframes qrg{from{transform:scale(.6);opacity:1}to{transform:scale(1.5);opacity:0}}
#qz .nm{font-size:calc(var(--u)*1.75);font-weight:900;color:#123a75;line-height:1.35}#qz .nm b{color:var(--jd)}
#qz .ks{display:flex;gap:calc(var(--u)*.7)}#qz .ks i{width:calc(var(--u)*4.3);height:calc(var(--u)*4.3);background:#c9d8ea;clip-path:polygon(50% 2%,62% 36%,98% 37%,69% 58%,80% 93%,50% 72%,20% 93%,31% 58%,2% 37%,38% 36%)}#qz .ks i.on{background:linear-gradient(#ffe26b,#ff9d1c)}#qz .ks i.nw{animation:pop .6s both}
#qz .qr{min-width:0;display:flex;flex-direction:column;gap:calc(var(--u)*1)}#qz .hd{display:flex;align-items:center;gap:calc(var(--u)*1);font-weight:900;font-size:calc(var(--u)*1.6);color:#4a6a94}#qz .hd b{background:var(--sc);color:#fff;border-radius:99px;padding:.18em 1em}
#qz .qq{flex:1;display:flex;align-items:center;background:#fff;border-radius:calc(var(--u)*1.5);padding:calc(var(--u)*.9) calc(var(--u)*1.5);font-size:calc(var(--u)*2.45);font-weight:900;line-height:1.45;color:#123a75;min-height:calc(var(--u)*10.5);box-shadow:inset 0 0 0 .1em #cfe3f7;text-align:left}#qz .qq.l{font-size:calc(var(--u)*2.05)}
#qz .os{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*1)}#qz .os button{position:relative;display:flex;align-items:center;gap:.6em;text-align:left;min-height:calc(var(--u)*6.2);background:linear-gradient(#fff,#eef7ff);border-radius:calc(var(--u)*1.5);padding:.35em .9em .35em .5em;font-size:calc(var(--u)*2.15);font-weight:900;line-height:1.25;color:#123a75;box-shadow:0 .25em 0 #a9c9ea,0 .4em 1em #0a2c5a22,inset 0 0 0 .1em #cfe3f7;transition:transform .1s}
#qz .os button.l{font-size:calc(var(--u)*1.75)}#qz .os i{flex:none;display:grid;place-items:center;width:1.75em;height:1.75em;border-radius:50%;font-style:normal;color:#fff;background:var(--k)}#qz .os button:nth-child(1){--k:#ef5a2a}#qz .os button:nth-child(2){--k:#1c7fe6}#qz .os button:nth-child(3){--k:#2ea556}#qz .os button:nth-child(4){--k:#8a55d6}
#qz .os button:active{transform:translateY(.15em) scale(.98)}#qz.dn .os button{pointer-events:none}#qz .os .ok{background:linear-gradient(#d9ffd9,#a6f0ae);box-shadow:0 .25em 0 #41a854,inset 0 0 0 .18em #2ea556;animation:qok .45s}@keyframes qok{40%{transform:scale(1.06)}}#qz .os .no{background:#ffe6df;box-shadow:inset 0 0 0 .16em #ef8a6a;opacity:.85;animation:qno .35s}@keyframes qno{25%{transform:translateX(-.5em)}50%{transform:translateX(.5em)}75%{transform:translateX(-.25em)}}#qz .os .dm{opacity:.45}
#qz .ft{grid-column:1/-1;display:flex;align-items:center;gap:calc(var(--u)*1.4);min-height:calc(var(--u)*7);border-radius:calc(var(--u)*1.5);padding:calc(var(--u)*.7) calc(var(--u)*.8) calc(var(--u)*.7) calc(var(--u)*1.5);background:#dcecfb;font-size:calc(var(--u)*1.7);font-weight:700;line-height:1.45;color:#23507f;text-align:left}#qz .ft>div{flex:1;min-width:0}#qz .ft b{font-weight:900;font-size:1.12em}#qz .ft.g{background:#d3f5d8;color:#17592a}#qz .ft.r{background:#fff0cf;color:#6b4300}
#qz .ft button{flex:none;font-size:calc(var(--u)*1.9);padding:.5em 1.2em}#qz .ft button:disabled{opacity:.45}#qz .big.sm{font-size:calc(var(--u)*1.55)!important}
#qz .cf{position:absolute;left:50%;top:42%;width:0;height:0;pointer-events:none}#qz .cf i{position:absolute;width:calc(var(--u)*1.3);height:calc(var(--u)*1.3);border-radius:30%;background:var(--c);animation:qcf .85s cubic-bezier(.1,.7,.4,1) both}@keyframes qcf{to{transform:translate(var(--x),var(--y)) rotate(400deg) scale(.2);opacity:0}}
@media (max-aspect-ratio:1/1){#qz .qc{grid-template-columns:1fr;width:94vw}#qz .ql{flex-direction:row;justify-content:center;gap:calc(var(--u)*2)}#qz .bb{width:calc(var(--u)*11);height:calc(var(--u)*11)}#qz .nm{font-size:calc(var(--u)*2.1)}#qz .os button{min-height:calc(var(--u)*7.4)}}
@media (max-height:480px) and (min-aspect-ratio:1/1){#qz{--u:min(1.12vw,2.25vh)}#qz .qq{min-height:calc(var(--u)*8)}}</style>`);
  document.body.insertAdjacentHTML('beforeend', '<div id="qz" role="dialog"></div>');
  const E = $('#qz'); let bank = [], used = new Set(), retry = [], asked = 0, last = '', ok = 0, n = 0, have = 0, m = null, q = null, st = '', t0 = 0, tid = 0, fresh = false;

  /* 沒有題庫時的備用題：3d/lib/mathgen.js（和快艇共用） */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), P = L => L[R(0, L.length - 1)];
  const spare = () => { let x; for (let i = 0; i < 30; i++) { x = MATHGEN(); if (!used.has(x.k)) break; } return x; };
  /* 抽題：到期的錯題優先 → 換一個科目 → 這一科還沒出過的題目 */
  function pickQ() {
    const i = retry.findIndex(r => r.at <= asked); if (i >= 0) { const r = retry.splice(i, 1)[0]; return { ...r.q, again: 1 }; } if (!bank.length) return spare();
    let F = bank.filter(x => !used.has(x.k)); if (!F.length) { used.clear(); F = bank; } const sub = [...new Set(F.map(x => x.s))], L = sub.length > 1 ? sub.filter(s => s !== last) : sub, s = P(L); return P(F.filter(x => x.s === s));
  }

  /* ---------- 畫面 ---------- */
  const now = () => performance.now();
  function next() { q = pickQ(); used.add(q.k); last = q.s; asked++; st = 'ask'; t0 = now(); draw(); }
  function draw(nw) {
    const F = G.FL[m.i], left = NEED - have, a = q.a, done = st !== 'ask'; E.style.setProperty('--jc', F[1]); E.style.setProperty('--jd', '#c2410c'); E.classList.toggle('dn', done);
    const f = st === 'ask' ? ['', `<b>再答對 ${left} 題</b>，就能救出${F[0]}小果凍！${q.again ? '<br>這題剛剛答錯過，再試一次！' : ''}`, '<button class="big alt sm" data-qz="later">等一下再答</button>'] : a === q.c ? ['g', `<b>${st === 'win' ? `答對三題，${F[0]}小果凍得救了！` : `答對了！還差 ${left} 題`}</b>${q.e ? '<br>' + esc(q.e) : ''}`, st === 'win' ? '' : '<button class="big" data-qz="next">下一題</button>'] : ['r', `<b>正解是 ${LT[q.c]}：${esc(q.o[q.c])}</b>${q.e ? '<br>' + esc(q.e) : ''}`, '<button class="big" data-qz="next" disabled>換一題</button>'];
    E.innerHTML = `<div class="qc" ${fresh ? '' : 'style="animation:none"'}><div class="ql"><div class="bb ${st === 'win' ? 'pop' : ''}"><img alt="" src="${G.icon(m.i)}"></div><div><div class="nm"><b>${F[0]}小果凍</b><br>${st === 'win' ? '自由了！' : '困在泡泡裡'}</div></div><div class="ks">${[0, 1, 2].map(i => `<i class="${i < have ? 'on' : ''} ${nw && i === have - 1 ? 'nw' : ''}"></i>`).join('')}</div></div>
<div class="qr"><div class="hd"><b style="--sc:${BG[q.s] || '#4a6a94'}">${esc(q.s)}</b><span>第 ${Math.min(NEED, have + (done && a === q.c ? 0 : 1))} 題／共 ${NEED} 題</span></div><div class="qq ${q.p.length > 46 ? 'l' : ''}"><span>${esc(q.p)}</span></div></div>
<div class="os">${q.o.map((o, i) => `<button data-qk="${i}" class="${String(o).length > 14 ? 'l' : ''} ${done ? i === q.c ? 'ok' : i === a ? 'no' : 'dm' : ''}"><i>${LT[i]}</i><span>${esc(o)}</span></button>`).join('')}</div><div class="ft ${f[0]}"><div>${f[1]}</div>${f[2]}</div>${done && a === q.c ? `<div class="cf">${Array.from({ length: st === 'win' ? 34 : 16 }, (_, i) => { const w = i * 2.4, r = (st === 'win' ? 26 : 15) + i % 5 * 3; return `<i style="--c:${['#ffd23a', '#ff7a94', '#5cc8ff', '#8fce4b', '#b58bff'][i % 5]};--x:calc(var(--u)*${(Math.cos(w) * r * 1.4).toFixed(1)});--y:calc(var(--u)*${(Math.sin(w) * r).toFixed(1)})"></i>`; }).join('')}</div>` : ''}</div>`;
  }
  function answer(k) {
    if (st !== 'ask' || now() - t0 < 450 || !q.o[k]) return; q.a = k; n++; clearTimeout(tid); const good = k === q.c; if (good) { ok++; have++; } else retry.push({ q: { ...q, a: undefined }, at: asked + 4 }); st = good ? have >= NEED ? 'win' : 'right' : 'wrong'; if (G.answered && bank.length) G.answered(q, k, Math.round((now() - t0) / 100) / 10); t0 = now(); draw(good);
    if (st === 'win') { SND.play('burst'); SND.play('ready'); tid = setTimeout(free, 1900); } else if (good) { SND.play('right', have); tid = setTimeout(go, 2200 + Math.min(60, (q.e || '').length) * 55); } else { SND.play('wrong'); tid = setTimeout(() => { const b = E.querySelector('[data-qz=next]'); if (b) b.disabled = false; }, 1400); }
  }
  function go() { if (st === 'right' || (st === 'wrong' && now() - t0 > 1350)) { clearTimeout(tid); SND.play('ui'); next(); } }
  const hide = () => { clearTimeout(tid); E.classList.remove('on'); document.body.classList.remove('quiz'); E.innerHTML = ''; m = null; st = ''; if (S.mode === 'quiz') { S.mode = 'play'; S.grace = Math.max(S.grace || 0, 4); } };
  function free() { const x = m; have = 0; hide(); if (x && x.st !== 'follow') G.find(x); }
  function later() { if (now() - t0 < 450) return; const x = m; x.qw = true; SND.play('ui'); hide(); say(`${G.FL[x.i][0]}小果凍還在等你，走遠一點再回來就能繼續答題`, 3.2); }
  E.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); SND.on(); const k = e.target.closest('[data-qk]'), z = e.target.closest('[data-qz]'); if (k) answer(+k.dataset.qk); else if (z && !z.disabled) z.dataset.qz === 'later' ? later() : go(); });
  return {
    open(x) { if (m || S.mode !== 'play' || x.qw || S.frz > 0) return; m = x; S.mode = 'quiz'; G.idle(); document.body.classList.add('quiz'); E.classList.add('on'); SND.play('pop'); fresh = true; next(); fresh = false; },
    key(e) { const k = /^(?:Digit|Numpad)([1-4])$/.exec(e.code); if (k) answer(k[1] - 1); else if (e.code === 'Enter') go(); else if (e.code === 'Escape' && st === 'ask') later(); else if (e.code === 'KeyM') G.DO.mute(); },
    taken(x) { if (m === x) hide(); },
    stop: hide, reset() { hide(); used.clear(); retry = []; asked = ok = n = have = 0; },
    set(L) { bank = (Array.isArray(L) ? L : []).filter(x => x && x.p && Array.isArray(x.o) && x.o.length > 1 && x.o.length < 5 && x.c >= 0 && x.c < x.o.length).map(x => ({ s: String(x.s || '題目'), p: String(x.p), o: x.o.map(String), c: +x.c, e: String(x.e || ''), k: String(x.p), id: x.id })); if (bank.length < 12) bank = []; },
    get on() { return !!m; }, get m() { return m; }, get st() { return st; }, get q() { return q; }, get ok() { return ok; }, get n() { return n; }, get have() { return have; }, get size() { return bank.length; }
  };
};
