/* 港灣極速快艇・航海學院版（平板）。同一個網頁有兩種玩法：
   1. 自己玩：和單機版一樣，隨時可以玩
   2. 加入班級比賽：老師開房間 → 選座號 → 選快艇 → 老師按「隨機分組」（一組 5～6 人）→ 同組同場競速 → 全部到齊後一次公布名次
   隊友位置：同一個 Wi-Fi 內平板直接互傳（WebRTC，每 0.1 秒）；連不起來就改走 Supabase 廣播（每 1.2 秒），畫面都用速度推算補平滑
   資料只有座號、稱號、寵物圖、快艇、進度、完賽時間，沒有姓名 */
(() => {
  const SB_URL = 'https://zabwwnugehripvoysgkg.supabase.co', SB_KEY = 'sb_publishable_tE0bFfXDSdd_zvLfxesq-Q__QwRv9BR', Q = new URLSearchParams(location.search), coarse = matchMedia('(pointer: coarse)').matches;
  window.BOAT_CFG = { audio: './audio/', home: '../', lite: coarse }; window.BOAT_HOW = ['how/1.webp', 'how/2.webp', 'how/3.webp', 'how/4.webp'];
  const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false }, realtime: { params: { eventsPerSecond: 20 } }, global: { fetch: (u, o = {}) => fetch(u, { ...o, signal: o.signal || (AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined) }) } });
  const store = Q.get('dev') ? sessionStorage : localStorage, device = () => { let d = store.getItem('boat-dev'); if (!d) { d = Math.random().toString(36).slice(2) + Date.now().toString(36); store.setItem('boat-dev', d); } return d; };
  const TC = ['#8aa', '#e8553d', '#2a7fd0', '#25a55f', '#d98706', '#8a55d6', '#d9488f', '#0f9a9a', '#7b8794', '#a8622a', '#4b5fc4'];
  let g, $, esc, room = null, st = null, fails = 0, t0 = 0, best = 1e9, run = 0, myFin = null, state = 'title', tm = 0, busy = false, again = false, chan = null, tk = 0, seq = 0;
  const N = window.BOAT_NET = { me: null };
  async function rpc(fn, a) { try { const { data, error } = await sb.rpc(fn, a); fails = error ? fails + 1 : 0; net(); return error ? null : data; } catch (e) { fails++; net(); return null; } }
  const net = () => $('#nw').classList.toggle('on', fails > 1 && !!N.me);
  const tt = s => { const v = room && room.titles[s]; return typeof v === 'string' ? v : (v && v.t) || ''; }, src = s => { const v = room && room.titles[s], p = v && v.p; return p && /^[\w.-]+$/.test(p) ? `../jelly/pets/${p.replace(/\.\w+$/, '')}.webp` : ''; };
  const pet = s => src(s) ? `<img alt="" src="${src(s)}" onerror="this.onerror=()=>this.remove();this.src='../../math5-area/pets/${esc((room.titles[s] || {}).p || '')}'">` : '', nm = s => `${s} 號 ${tt(s)}`;

  document.head.insertAdjacentHTML('beforeend', `<style>#nj{height:clamp(50px,9vh,78px);font-size:clamp(18px,min(1.55vw,3.4vh),30px);background:linear-gradient(180deg,#37b3ff,#1672d8);box-shadow:0 8px 24px rgba(22,114,216,.5),inset 0 1px 0 rgba(255,255,255,.5);display:none}#nj.on{display:flex}.lob #nj,.lob #st,.lob #trk button,.lob .dots{display:none!important}.lob #trk>div{justify-content:center}
#np{display:none}.lob #np{display:grid;gap:clamp(8px,1.4vh,14px)}#np .who2{display:flex;align-items:center;gap:12px;background:rgba(8,32,56,.8);border:2px solid var(--c,#ff7a14);border-radius:14px;padding:6px 14px;font-weight:900;font-size:clamp(18px,min(1.6vw,3.4vh),30px)}#np .who2 img{height:clamp(44px,8.4vh,76px)}#np .who2 em{margin-left:auto;font-style:normal;background:var(--c);border-radius:99px;padding:.1em .7em;white-space:nowrap}
#np .stt{background:linear-gradient(180deg,#ff8f2a,#f4600a);border-radius:12px;padding:.5em .8em;text-align:center;font-weight:900;font-size:clamp(17px,min(1.5vw,3.2vh),28px)}#np .mem{display:grid;grid-template-columns:1fr 1fr;gap:6px}#np .mem div{display:flex;align-items:center;gap:7px;background:rgba(8,32,56,.72);border-radius:10px;border-left:5px solid var(--c);padding:2px 8px;font-weight:900;font-size:clamp(14px,min(1.1vw,2.4vh),20px);min-width:0}#np .mem img{height:clamp(28px,5.2vh,46px)}#np .mem span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#np .mem .me2{outline:2px solid #ffd27a}
#seat .box{width:min(97vw,1300px)}#seat .ros{grid-template-columns:repeat(7,1fr)}#seat .ros button{height:clamp(78px,17.4vh,150px)}#seat .ros img{height:clamp(44px,10.4vh,100px)}#seat .ros .in{opacity:.5}@media (max-aspect-ratio:1/1){#seat .ros{grid-template-columns:repeat(5,1fr)}#seat .ros button{height:clamp(78px,11vh,150px)}}
#ask p{font-size:clamp(20px,2vw,32px);font-weight:900;text-align:center;line-height:1.5}#ask .bt{justify-content:center}#nw{position:fixed;left:50%;bottom:1em;transform:translateX(-50%);background:#a32718;color:#fff;font-weight:900;padding:.4em 1.2em;border-radius:99px;z-index:60;display:none;pointer-events:none}#nw.on{display:block}.net #end .bt{display:none}.fw{background:rgba(8,32,56,.86);border-radius:16px;padding:clamp(12px,3vh,34px) clamp(24px,5vw,80px);text-align:center;font-weight:900;font-size:clamp(18px,1.7vw,30px)}.fw b{display:block;font-size:2.6em;font-style:italic;line-height:1.15;color:#ffd27a;font-variant-numeric:tabular-nums}
.net .res li{grid-template-columns:1.5em 1.9em 1fr auto}.net .res li img{height:1.75em;max-width:1.9em;object-fit:contain}.net .res li s{color:inherit}.nx3{font-weight:900;font-size:clamp(16px,1.4vw,24px);background:rgba(8,32,56,.8);border-radius:99px;padding:.3em 1.4em;margin:0}</style>`);

  /* ---------- 標題：有房間就出現「加入班級比賽」 ---------- */
  async function look() {
    if (N.me || g.race || !/^(menu)$/.test(g.mode) || document.hidden) return; const r = await rpc('boat_open_room', Q.get('r') ? { p_code: Q.get('r') } : {}); if (N.me || g.race) return; room = r; const b = $('#nj'); b.classList.toggle('on', !!r); if (!r) { if ($('#seat').classList.contains('on')) g.show('menu'); return; }
    b.lastChild.textContent = `加入班級比賽（房間 ${r.code}）`; if ($('#seat').classList.contains('on')) seats();
    const o = JSON.parse(store.getItem('boat-me') || 'null'); if (o && o.code === r.code && r.seats.includes(o.seat)) join(o.seat, false, true);
  }
  function seats() { const used = new Set(room.used), k = JSON.stringify([room.titles, room.used, room.seats]), e = $('#seatb'); if (e._k !== k) { e._k = k; e.innerHTML = `<h2>點自己的座號</h2><div class="ros">${[...room.seats].sort((a, b) => a - b).map(s => `<button data-seat="${s}" class="${used.has(s) ? 'in' : ''}">${pet(s)}<b>${s}</b><span class="${[...tt(s)].length > 4 ? 'lg' : ''}">${esc(tt(s))}</span></button>`).join('')}</div><div class="bt"><button data-n="back">返回</button></div>`; } g.show('seat'); }
  let ans = null; const ask = t => new Promise(r => { $('#askb').innerHTML = `<p>${t}</p><div class="bt"><button data-n="no">不是，重選</button><button class="go" data-n="yes">對，是我</button></div>`; g.show('ask'); ans = v => { ans = null; r(v); }; });
  async function join(s, force, silent) {
    const c = g.cfg, r = await rpc('boat_join', { p_code: room.code, p_seat: s, p_device: device(), p_boat: c.b[0], p_col: c.c[0], p_force: force }); if (!r) return;
    if (!r.ok) { store.removeItem('boat-me'); if (silent) return; if (r.why === 'taken') { if (await ask(`${s} 號已經在別台平板加入了。<br>你就是 ${s} 號，要換成這台嗎？`)) return join(s, true); } return seats(); }
    N.me = { seat: s }; store.setItem('boat-me', JSON.stringify({ code: room.code, seat: s })); st = null; best = 1e9; run = 0; c.n = 1; g.toMenu(); state = 'lobby'; lobby(); if (!silent && !g.mem('seen')) g.help(false); clearTimeout(tm); sync(); try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => { }); } catch (e) { }
  }
  function leave(msg) { unlink(); clearTimeout(tm); N.me = null; st = null; run = 0; state = 'title'; store.removeItem('boat-me'); $('#nj').classList.remove('on'); vol('all'); g.leaveNet(); if (msg) { $('#nm').textContent = msg; $('#nm').style.display = 'block'; setTimeout(() => { $('#nm').style.display = 'none'; }, 5000); } setTimeout(look, 1500); }
  /* 老師統一控制平板聲音：全部靜音／只有音效／音樂＋音效 */
  let V0 = null, vs = 'all'; function vol(v) { if (v === vs) return; const S = g.SND; if (vs === 'all') V0 = { ...S.vol }; vs = v; S.set('s', v === 'off' ? 0 : V0.s || .8); S.set('b', v === 'all' ? V0.b : 0); if (v !== 'all') S.stopBg(); }
  function lobby() {
    if (!N.me || state !== 'lobby') return; const s = N.me.seat, gp = st ? st.grp : 0, c = TC[gp % TC.length], M = st ? st.mates : [], txt = !st ? '連線中……' : st.phase === 'play' ? '比賽進行中，下一場一起比！' : st.phase === 'end' ? '這一場結束囉，等老師開下一場' : gp ? '分好組了！等老師按「開始比賽」' : `已經有 ${st.n} 人加入，等老師隨機分組`;
    const h = `<div class="who2" style="--c:${gp ? c : '#ff7a14'}">${pet(s)}<span>${s} 號　${esc(tt(s))}</span>${gp ? `<em>第 ${gp} 組</em>` : ''}</div>${gp ? `<div class="mem">${M.map(m => `<div class="${m.s === s ? 'me2' : ''}" style="--c:${g.COLS[m.c][1]}">${pet(m.s)}<span>${m.s} ${esc(tt(m.s))}</span></div>`).join('')}</div>` : ''}<div class="stt">${txt}</div>`, e = $('#np'); if (e._h !== h) { e._h = h; e.innerHTML = h; }
  }

  /* ---------- 和伺服器對時、回報進度 ---------- */
  const clock = () => (performance.now() - t0) / 1000, meB = () => g.G && g.G.P[0];
  async function sync() {
    if (!N.me) return; if (busy) { again = true; return; } busy = true; clearTimeout(tm); const my = N.me, c = g.cfg, b = run && g.race ? meB() : null, a = performance.now();
    const r = await rpc('boat_sync', { p_code: room.code, p_seat: my.seat, p_device: device(), p_round: st ? st.round : 0, p_boat: c.b[0], p_col: c.c[0], p_prog: b ? +Math.min(1, Math.max(0, 1 - (g.G.fin - b.s) / g.G.L)).toFixed(3) : 0, p_fin: myFin }); busy = false; if (N.me !== my) return; const z = performance.now();
    if (r && !r.ok) return leave(r.why === 'kicked' ? '這個座號換到別台平板了' : '老師把房間關閉了');
    if (r) {
      const nr = st && r.round !== st.round; if (nr) { myFin = null; run = 0; best = 1e9; } if (r.at != null && z - a < best) { best = z - a; t0 = z - (z - a) / 2 + r.at; } const was = st; st = r; vol(r.snd);
      if (r.grp) link(`${room.code}-${r.round}-${r.grp}`); else unlink();
      if (state === 'lobby' && r.phase === 'open') { if (g.cfg.tr !== r.track || g.cfg.len !== r.len) { g.cfg.tr = r.track; g.cfg.len = r.len; if (g.mode === 'menu') { $('#load').classList.add('on'); await new Promise(q => setTimeout(q, 40)); g.refresh(); $('#load').classList.remove('on'); } } }
      if (r.phase === 'play' && r.grp && !run && r.fin == null && r.left > 12) go(r);
      if (run) { r.mates.forEach(m => { if (m.f != null) done(m.s, m.f); }); if (r.phase === 'end') result(r); else if (state === 'over') waitEnd(); else if (r.phase === 'open') back(); } else if (state !== 'lobby' && r.phase === 'open') back();
      if (state === 'lobby') { if (!was || nr) g.menu(); lobby(); }
    }
    tm = setTimeout(sync, again ? 250 : (!st || st.phase === 'open' ? (st && st.grp ? 1300 : 2300) : st.phase === 'play' ? 2200 : 2600) + Math.random() * 400); again = false;
  }
  const back = () => { state = 'lobby'; run = 0; myFin = null; g.leaveNet(); g.cfg.tr = st.track; g.cfg.len = st.len; g.refresh(); g.show('menu'); lobby(); };
  function go(r) { run = r.round; myFin = null; state = 'race'; const L = [...r.mates].sort((a, b) => a.s - b.s).map(m => ({ s: m.s, b: m.b, c: m.c, name: nm(m.s) })), m = L.find(x => x.s === N.me.seat); g.cfg.b[0] = m.b; g.cfg.c[0] = m.c; g.startNet({ tr: r.track, len: r.len, seat: N.me.seat, members: L, clock, pick: { img: src(N.me.seat) || '../img/ico_anchor.png', name: nm(N.me.seat) } }); $('#hud .h').insertAdjacentHTML('beforeend', `<div id="rd" style="position:absolute;left:0;right:0;top:30%;text-align:center;font-size:2.4em;font-weight:900;font-style:italic">第 ${r.grp} 組，準備出發！</div>`); setTimeout(() => $('#rd') && $('#rd').remove(), Math.max(1500, -clock() * 1000 - 3300)); }
  N.fin = t => { myFin = Math.round(t * 100) / 100; p2p({ s: N.me.seat, f: myFin }); bc('p', { s: N.me.seat, f: myFin }); sync(); };
  N.over = () => { if (st && st.phase === 'end') return result(st); state = 'over'; waitEnd(); g.show('end'); g.confetti(true); };
  function waitEnd() { const L = st ? st.mates.filter(m => m.f == null && m.on && m.s !== N.me.seat).length : 0; $('#endb').innerHTML = `<div class="rib" style="animation:none"><h2>抵達終點！</h2></div><div class="fw">完賽時間<b>${g.fmt(myFin || 0)}</b>${L ? `同組還有 ${L} 位正在衝刺` : '同組都到齊了，等其他組跑完'}</div><p class="nx3">全部到齊後，一起公布名次</p>`; }
  function done(s, t) { const b = g.boats.find(x => x.net && x.seat === s); if (b && b.t !== t) { b.fin = 1; b.t = t; } }
  function result(r) {
    if (state === 'res') return; if (g.mode === 'race') { state = 'res'; g.finish.call(null); } state = 'res'; const L = [...r.mates].sort((a, b) => (a.f == null) - (b.f == null) || (a.f || 0) - (b.f || 0) || b.p - a.p), i = L.findIndex(m => m.s === N.me.seat), m = L[i], pl = i + 1, len = g.G.L;
    $('#endb').innerHTML = `<div class="rib">${g.ic('trophy')}<h2>${m.f == null ? '比賽結束！' : pl === 1 && L.length > 1 ? `第 ${r.grp} 組冠軍！` : pl <= 3 && L.length > 3 ? '登上頒獎台！' : '完成比賽！'}</h2><p>${m.f == null ? '差一點就到了，下一場再衝！' : pl <= 3 ? '一路衝到底，太帥了！' : '每一次都比上一次更快，再接再厲！'}</p></div><div class="res"><div class="rc" style="--pc:${g.COLS[m.c][1]}"><div class="med m${Math.min(4, pl)}"><b>${pl}</b><small>第 ${pl} 名</small></div><div class="ri"><div class="nm">${pet(m.s)}${esc(nm(m.s))}</div><dl><dt>完賽時間</dt><dd>${m.f == null ? '未完賽' : g.fmt(m.f)}</dd><dt>平均時速</dt><dd>${m.f == null ? '－' : Math.round(len / m.f * g.KMH) + ' km/h'}</dd><dt>駕駛</dt><dd>${g.BOATS[m.b].name}</dd></dl></div></div><ol>${L.map((q, k) => `<li class="${q.s === m.s ? 'me' : ''}"><b>${k + 1}</b>${pet(q.s) || '<i></i>'}<span>${esc(nm(q.s))}</span><s>${q.f == null ? '未完賽' : g.fmt(q.f)}</s></li>`).join('')}</ol></div><p class="nx3">等老師開下一場</p>`;
    g.show('end'); if (m.f != null) { g.confetti(pl <= 3); g.SND.play('fin'); }
  }

  /* ---------- 同組快艇的位置：平板直連，連不起來改廣播 ---------- */
  const PC = new Map(); let lkey = '', lastB = 0;
  function link(k) { if (k === lkey) return; unlink(); lkey = k; const my = N.me; chan = sb.channel('boat-' + k, { config: { broadcast: { self: false } } });
    chan.on('broadcast', { event: 'p' }, ({ payload: p }) => { if (p.f || !(PC.get(p.s) || {}).ok) feed(p); }).on('broadcast', { event: 'g' }, ({ payload: p }) => { if (p.to && p.to !== N.me.seat) return; sig(p); }).subscribe(s => { if (s === 'SUBSCRIBED') setTimeout(() => N.me === my && lkey === k && bc('g', { k: 'hi', s: my.seat }), 200 + Math.random() * 900); }); tk = setInterval(tick, 100); }
  function unlink() { lkey = ''; clearInterval(tk); [...PC.keys()].forEach(close); if (chan) { sb.removeChannel(chan); chan = null; } }
  const bc = (event, payload) => chan && chan.send({ type: 'broadcast', event, payload }), close = s => { const c = PC.get(s); if (c) { PC.delete(s); clearTimeout(c.w); try { c.pc.close(); } catch (e) { } } };
  function feed(p) { if (!run || !g.race) return; const b = g.boats.find(x => x.net && x.seat === p.s); if (!b) return; if (p.f) return done(p.s, p.f); const d = p.d; if (!Array.isArray(d) || d.length < 7 || !d.every(Number.isFinite)) return; const q = { t: d[0] / 100, s: d[1] / 10, d: d[2] / 100, v: d[3] / 10, p: d[4] / 1000, st: d[5] / 10, f: d[6] }; if (!b.nb || q.t > b.nb.t) b.nb = q; }
  async function sig(p) { if (!N.me) return; const s = p.s, k = lkey;
    if (p.k === 'hi') { if (N.me.seat < s) offer(s); else if (!p.to) bc('g', { k: 'hi', s: N.me.seat, to: s }); return; }
    if (p.k === 'of') { const o = PC.get(s); if (o && o.n === p.n) return; const c = peer(s); c.n = p.n; await c.pc.setRemoteDescription(p.d).catch(() => { }); await c.pc.setLocalDescription(await c.pc.createAnswer()).catch(() => { }); await ice(c.pc); if (k === lkey) bc('g', { k: 'an', n: p.n, s: N.me.seat, to: s, d: c.pc.localDescription }); }
    if (p.k === 'an') { const c = PC.get(s); if (c && c.n === p.n && c.pc.signalingState === 'have-local-offer') c.pc.setRemoteDescription(p.d).catch(() => { }); } }
  const ice = pc => pc.iceGatheringState === 'complete' ? 0 : new Promise(r => { const t = setTimeout(r, 1500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
  function peer(s) { const old = PC.get(s), c = { try: old ? old.try : 0, at: performance.now() }; close(s); c.pc = new RTCPeerConnection({ iceServers: [] }); PC.set(s, c); const hook = ch => { c.ch = ch; ch.onopen = () => { c.ok = true; }; ch.onclose = () => { c.ok = false; }; ch.onmessage = e => { try { feed(JSON.parse(e.data)); } catch (_) { } }; }; c.hook = hook; c.pc.ondatachannel = e => hook(e.channel);
    c.pc.onconnectionstatechange = () => { if (/failed|disconnected/.test(c.pc.connectionState)) { c.ok = false; if (PC.get(s) === c && N.me && N.me.seat < s && c.try < 3) { c.try++; clearTimeout(c.w); c.w = setTimeout(() => PC.get(s) === c && !c.ok && offer(s, 1), 3000 * c.try); } } }; return c; }
  async function offer(s, force) { if (!window.RTCPeerConnection || Q.get('p2p') === '0') return; const old = PC.get(s); if (old && !force && (old.ok || performance.now() - old.at < 5000)) return; const c = peer(s), k = lkey; c.n = Math.random(); c.w = setTimeout(() => PC.get(s) === c && !c.ok && c.try++ < 3 && offer(s, 1), 7000); c.hook(c.pc.createDataChannel('m', { ordered: false, maxRetransmits: 1 })); try { await c.pc.setLocalDescription(await c.pc.createOffer()); await ice(c.pc); if (k === lkey) bc('g', { k: 'of', n: c.n, s: N.me.seat, to: s, d: c.pc.localDescription }); } catch (e) { } }
  const p2p = o => { const t = JSON.stringify(o); PC.forEach(c => { if (c.ok && c.ch.readyState === 'open') try { c.ch.send(t); } catch (e) { } }); };
  function tick() { if (!N.me || !run || !g.race || document.hidden) return; const b = meB(), t = clock(); if (!b || t < -1) return; const m = { s: N.me.seat, d: [t * 100, b.s * 10, b.d * 100, b.v * 10, b.vp * 1000, b.st * 10, b.sup > 0 ? 2 : b.bst ? 1 : 0].map(Math.round) }; p2p(m); if (t - lastB > 1.2 || t < lastB) { lastB = t; if (st && st.mates.some(q => q.s !== N.me.seat && !(PC.get(q.s) || {}).ok)) bc('p', m); } }

  /* ---------- 接到遊戲 ---------- */
  N.init = G => { g = G; $ = G.$; esc = G.esc;
    $('#st').insertAdjacentHTML('beforebegin', `<button id="nj" class="go" data-n="join">${G.ic('two')}<span></span>加入班級比賽</button><div id="np"></div>`); $('#st').lastChild.textContent = '自己玩';
    document.body.insertAdjacentHTML('beforeend', '<div id="seat" class="scr dim"><div class="box" id="seatb"></div></div><div id="ask" class="scr dim"><div class="box" id="askb"></div></div><div id="nw">網路忙碌中，自動重試……</div><div id="nm" style="position:fixed;left:50%;bottom:5%;transform:translateX(-50%);background:#123a5c;border:2px solid #ffb347;border-radius:14px;padding:.6em 1.4em;font-weight:900;font-size:24px;z-index:61;display:none"></div>');
    document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset; if (D.a === 'quit' && N.me) { e.stopImmediatePropagation(); return leave(); } if (D.n === 'join') room && seats(); if (D.n === 'back') g.show('menu'); if (D.n === 'yes' && ans) ans(true); if (D.n === 'no' && ans) ans(false); if (D.seat) join(+D.seat, false); }, true);
    ['gesturestart', 'dblclick'].forEach(k => document.addEventListener(k, e => e.preventDefault(), { passive: false })); document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (N.me) { best = 1e9; sync(); } else look(); });
    look(); setInterval(look, 4500 + Math.random() * 1500); };
  Object.defineProperty(N, 'dbg', { get: () => ({ me: N.me, room, st, state, run, myFin, clock: clock(), rtt: best, pc: [...PC].map(([s, c]) => [s, !!c.ok, c.pc.connectionState]) }) });
})();
