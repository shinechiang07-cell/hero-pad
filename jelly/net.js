/* 波波隆果凍島・航海學院連線版（學生平板）。遊戲本體是同一份 game.js，這裡只管：找房間 → 選座號 → 選角色 → 等老師開始 → 回報找到幾隻
   三種玩法：class＝全班合作找（各自一座島、看不到彼此、數量加總）；team＝同組同島（看得到彼此）；solo＝自己玩（各玩各的、可以重玩，不加總、不排名）。由老師開房間時決定
   隊友位置：同一個 Wi-Fi 內平板直接互傳（WebRTC，約 0.3 秒）；連不起來就改走 Supabase 廣播（約 2 秒），移動一樣是平滑的
   資料只有座號、稱號、組別、角色、找到哪幾隻，沒有姓名 */
(() => {
  const SB_URL = 'https://zabwwnugehripvoysgkg.supabase.co', SB_KEY = 'sb_publishable_tE0bFfXDSdd_zvLfxesq-Q__QwRv9BR', Q = new URLSearchParams(location.search);
  const $ = s => document.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), now = () => performance.now() / 1000;
  const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false }, realtime: { params: { eventsPerSecond: 20 } }, global: { fetch: (u, o = {}) => fetch(u, { ...o, signal: o.signal || (AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined) }) } });
  const store = Q.get('dev') ? sessionStorage : localStorage, device = () => { let d = store.getItem('jelly-dev'); if (!d) { d = Math.random().toString(36).slice(2) + Date.now().toString(36); store.setItem('jelly-dev', d); } return d; };
  async function rpc(fn, a) { try { const { data, error } = await sb.rpc(fn, a); $('#nw').classList.toggle('on', !!error); return error ? null : data; } catch (e) { $('#nw').classList.add('on'); return null; } }
  const TC = ['#8aa', '#e8553d', '#2a7fd0', '#25a55f', '#e59a12', '#8a55d6', '#d9488f'], tt = s => { if (+s === 15) return '帥峰船長'; const v = room && room.titles[s]; return typeof v === 'string' ? v : (v && v.t) || ''; };
  const pet = s => { const v = room && room.titles[s], p = (v && v.p) || (+s === 15 ? 'captain' : ''); return p && /^[\w.-]+$/.test(p) ? `<img alt="" src="pets/${p.replace(/\.\w+$/, '')}.webp" onerror="this.remove()">` : ''; };
  const solo = () => room && room.mode === 'solo';
  let g, room = null, me = null, st = { phase: '', round: 0, total: 0, stars: 0, mine: 0, n: 0, mates: [] }, begun = 0, pend = new Set(), tm = 0, chan = null, busy = false, again = false;
  const CFG = window.JELLY_CFG = { audio: './audio/', ult: ['./ult/', '.webp'], count: 12, grass: matchMedia('(pointer: coarse)').matches ? .55 : .9, songs: [['寵物小店大冒險', 'pet-1.mp3'], ['歡迎來到港灣', 'lobby-1.mp3'], ['星空港灣', 'starry.mp3'], ['雪花港灣聖誕夜', 'xmas-1.mp3'], ['燈塔接力衝刺', 'tower-1.mp3'], ['像素浪潮對決', 'boss-5.mp3']],
    onPick: h => join(h, false), spawn: () => { if (!me || room.mode !== 'team') return 0; const L = Object.keys(room.teams).filter(s => room.teams[s] === me.team).map(Number).sort((a, b) => a - b); return (L.indexOf(me.seat) - (L.length - 1) / 2) * 2.4; },
    /* 躲藏點的亂數：同組同島＝同一組算出一樣的位置；其他玩法＝每個座號不同；自己玩重玩時也會換 */
    rng: roll => { if (!room) return Math.random; const T = room.mode === 'team'; let x = ((+room.code || 7) * 2654435 + st.round * 7919 + (T ? 500 + (me ? me.team : 0) : me ? me.seat : 1) * 104729 + (T ? 0 : roll * 15485863)) >>> 0; const r = () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); r(); r(); return r; } };

  /* ---------- 畫面 ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style>#p-seat,#p-wait{align-items:center;justify-content:center;background:#0a2c5a99}#p-seat .card{max-height:94vh;overflow:auto}#seats{display:grid;grid-template-columns:repeat(7,1fr);gap:min(calc(var(--u)*.8),1.3vh);margin:min(calc(var(--u)*1.2),1.6vh) 0 0}#seats button{background:#fff;border-radius:1em;border:.22em solid var(--c);padding:.35em .2em;color:#123a75;font-weight:900;font-size:min(calc(var(--u)*1.35),1.95vh);min-width:calc(var(--u)*10.4);line-height:1.25}#seats img{height:min(calc(var(--u)*4.6),6.8vh);display:block;margin:0 auto;pointer-events:none}#seats b{display:block;font-size:1.7em;color:var(--c)}#seats .in{opacity:.5}
#isl{display:none!important}#p-wait .card{text-align:center;min-width:calc(var(--u)*46)}#p-wait img{width:calc(var(--u)*17);display:block;margin:0 auto}#p-wait p{font-size:calc(var(--u)*2);font-weight:900;color:#123a75;margin:.4em 0}#wpt{display:inline-flex;align-items:center;gap:.4em}#wpt img{width:auto;height:2.6em;display:inline;margin:0}#wm{display:flex;flex-wrap:wrap;gap:.5em;justify-content:center;margin:.7em 0}#wm span{background:#fff;border-radius:99px;padding:.3em 1em;font-weight:900;color:#123a75;font-size:calc(var(--u)*1.5)}
body.solo #cls,body.solo #ecl{display:none!important}body:not(.solo) #eag{display:none}#nw{position:fixed;left:50%;bottom:1.2em;transform:translateX(-50%);background:#a32718;color:#fff;font-weight:900;padding:.45em 1.2em;border-radius:99px;z-index:90;display:none}#nw.on{display:block}#nst{display:inline-block;background:#ffffffe6;color:#123a75;font-weight:900;border-radius:1em;padding:.5em 1em;font-size:calc(var(--u)*1.8);margin:.2em 0 1em}#ask{position:fixed;inset:0;z-index:95;background:#0a2c5ab0;display:none;align-items:center;justify-content:center}#ask.on{display:flex}#ask .card{text-align:center}#ask p{font-size:calc(var(--u)*2.1);font-weight:900;color:#123a75;margin:0 0 1em}
#tl{position:fixed;right:calc(var(--u)*1.2);top:calc(var(--u)*1);background:#ffffffd6;border-radius:99px;padding:.25em .9em;font-size:calc(var(--u)*2.1);font-weight:900;color:#123a75;display:none;pointer-events:none}.playing #tl.on{display:block}#tl.hot{background:#ffe0d6;color:#c2280c}#cls{display:none}.playing #cls{display:inline}#ics{top:calc(var(--u)*15.6)!important}@media (max-height:480px){#ics{left:calc(var(--u)*17)!important;top:calc(var(--u)*6.5)!important}}.nomusic [data-do=music]{display:none!important}#turn{display:none;color:#ffe9a8;font-weight:900}@media (max-aspect-ratio:1/1){#turn{display:block}#seats{grid-template-columns:repeat(5,1fr)}#seats button{font-size:1.95vw;min-width:16vw}#seats img{height:6vw}}</style>`);
  document.body.insertAdjacentHTML('beforeend', `<section class="pg" id="p-seat"><div class="card"><h2>點自己的座號</h2><div id="seats"></div><div class="row c"><button class="big alt" data-do="home">返回</button></div></div></section><section class="pg" id="p-wait"><div class="card"><h2 id="wh"></h2><img data-king alt=""><p id="wp"></p><div id="wm"></div><div class="row c"><button class="big alt" data-do="repick">換角色</button><button class="big alt" data-do="reseat">換座號</button></div></div></section><div id="ask"><div class="card"><p></p><div class="row c"><button class="big" data-do="askYes">對，是我</button><button class="big alt" data-do="askNo">不是，重選</button></div></div></div><div id="tl"></div><div id="nw">網路忙碌中，自動重試……</div>`);
  $('#p-title p').innerHTML = '果凍大王的小果凍走散了！<br>和全班同學一起，答對三題就能把牠們救回來。<span id="turn">平板轉成橫的，會更好玩</span>'; $('#p-title p').insertAdjacentHTML('afterend', '<div id="nst">正在找老師開的房間……</div>'); $('#p-title [data-do=start]').textContent = '加入'; $('#p-title [data-do=start]').style.display = 'none';
  $('#num').insertAdjacentHTML('beforeend', '<span id="cls"><br>全班 <b id="nt">0</b> 隻・星星糖 <b id="ns">0</b></span>'); $('#p-end .row').innerHTML = '<p id="ecl" style="font-weight:900;color:#123a75;margin:0">全班找到 <b id="et">0</b> 隻小果凍、<b id="es">0</b> 顆星星糖！</p><button class="big" data-do="look" id="more" data-main>繼續找星星糖、勇者幣</button><button class="big alt" data-do="again" id="eag">再玩一次</button>';
  document.querySelectorAll('.how span,.how p,.how small').forEach(e => { if (/WASD|<kbd>/.test(e.innerHTML)) e.innerHTML = e.innerHTML.replace(/或 ?<kbd>[^<]*<\/kbd> ?/g, ''); });
  ['gesturestart', 'dblclick'].forEach(k => document.addEventListener(k, e => e.preventDefault(), { passive: false }));

  /* ---------- 找房間、選座號、加入 ---------- */
  /* 老師選的島和這台平板載入的不一樣：帶著 isle 重新載入一次（載入後會自動接回同一個座號） */
  const isle = r => { const k = r.titles && r.titles._isle === 1 ? 1 : 0; if (k === g.ISLE || (k && Q.get('isle') === '1')) return false; const u = new URL(location.href); if (k) u.searchParams.set('isle', 1); else u.searchParams.delete('isle'); $('#nst').textContent = '正在前往' + g.ISLES[k] + '……'; location.replace(u.href); return true; };
  async function look() {
    if (me || !$('#p-title.on')) return; const r = await rpc('jelly_open_room', Q.get('r') ? { p_code: Q.get('r') } : {}), b = $('#p-title [data-do=start]');
    if (r && isle(r)) return; if (r) { room = r; $('#nst').innerHTML = `找到房間 <b>${esc(r.code)}</b>・${{ team: '同組同島', solo: '自己玩' }[r.mode] || '全班合作找'}・${g.ISLES[g.ISLE]}`; b.style.display = ''; const o = JSON.parse(store.getItem('jelly-me') || 'null'); if (o && o.code === r.code && r.teams[o.seat]) { me = { seat: o.seat, team: r.teams[o.seat] }; if (await join(o.hero, false, true)) return; me = null; } }
    else { room = null; $('#nst').textContent = '老師還沒開房間，請等一下……'; b.style.display = 'none'; }
  }
  function seats() { const used = new Set((room.players || []).map(p => p.s)); $('#seats').innerHTML = Object.keys(room.teams).map(Number).sort((a, b) => room.mode === 'team' ? room.teams[a] - room.teams[b] || a - b : a - b).map(s => `<button data-seat="${s}" class="${used.has(s) ? 'in' : ''}" style="--c:${room.mode === 'team' ? TC[room.teams[s]] || '#2a7fd0' : '#2a7fd0'}">${pet(s)}<b>${s}</b>${esc(tt(s))}${room.mode === 'team' ? `<br>第 ${room.teams[s]} 組` : ''}</button>`).join(''); g.show('seat'); }
  // 選座號、等待開始時，每 6 秒更新一次：誰已經加入、稱號和出戰寵物換了沒
  setInterval(async () => { const a = !!$('#p-seat.on'), w = !!$('#p-wait.on'); if (!room || !(a || w) || ask) return; const n = await rpc('jelly_open_room', { p_code: room.code }); if (!n || !room || n.code !== room.code) return; const k = JSON.stringify([n.titles, n.players.map(p => p.s)]); if (k === room._k) return; room.titles = n.titles; room.players = n.players; room.teams = n.teams; room._k = k; if ($('#p-seat.on')) seats(); else if (me && $('#p-wait.on')) wait(); }, 6000);
  let ask = null; const confirm2 = t => new Promise(r => { $('#ask p').innerHTML = t; $('#ask').classList.add('on'); ask = v => { $('#ask').classList.remove('on'); r(v); }; });
  async function join(h, force, silent) {
    const r = await rpc('jelly_join', { p_code: room.code, p_seat: me.seat, p_device: device(), p_hero: h, p_force: force }); if (!r) return false;
    if (!r.ok) { if (silent) return false;
      if (r.why === 'taken') { if (await confirm2(`${me.seat} 號已經在別台平板加入了。<br>你就是 ${me.seat} 號，要換成這台嗎？`)) return join(h, true); return again2(); }
      const n = await rpc('jelly_open_room', { p_code: room.code }); if (!n) { me = null; g.show('title'); return false; } room = n; again2(); return false; }
    me.team = r.team; me.hero = h; if (silent) { g.setHero(h); g.picks(); } store.setItem('jelly-me', JSON.stringify({ code: room.code, seat: me.seat, hero: h })); g.S.goal = room.mode === 'team' ? 24 : 12; begun = 0; st.re = 0; st.round = r.round; document.body.classList.toggle('solo', solo()); link(); quiz(); snd(r.snd); if (!silent) { DO.fromPlay = false; g.show('how'); } else g.show('wait'); wait(); clearTimeout(tm); sync(); try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => { }); } catch (e) { } return true;
  }
  /* 這一場的題目：老師頁開房間時放進來（勇者RPG 啟用中的題庫） */
  async function quiz() { const my = me, L = me && await rpc('jelly_get_quiz', { p_code: room.code, p_seat: me.seat, p_device: device() }); if (L && me === my) g.QZ.set(L); else if (!L && me && me === my) setTimeout(quiz, 4000); }
  async function again2() { unlink(); me = null; const n = await rpc('jelly_open_room', { p_code: room.code }); if (n) { room = n; seats(); } else g.show('title'); return false; }
  const snd = v => { if (snd.v === v) return; snd.v = v; g.SND.setLock(v !== 'all'); g.SND.sfx(v !== 'off'); document.body.classList.toggle('nomusic', v !== 'all'); };
  function wait() { $('#wh').textContent = st.phase === 'end' ? '這一場結束囉！' : '準備好了！'; $('#wp').innerHTML = st.phase === 'end' ? solo() ? '玩得開心嗎？等老師再開一場' : `全班一共找到 <b>${st.total}</b> 隻小果凍、<b>${st.stars}</b> 顆星星糖` : `<span id="wpt">${pet(me.seat)}${me.seat} 號　${esc(tt(me.seat))}</span><br>等老師按「開始」就出發`; $('#wm').innerHTML = room.mode === 'team' ? `<span>第 ${me.team} 組</span>` + st.mates.map(m => `<span>${m.s} 號 ${g.HN[m.h]}</span>`).join('') : `<span>已經有 ${st.n || 1} 人加入</span>`; }

  /* ---------- 每 3 秒和伺服器對一次 ---------- */
  const candy = () => g.candy.L.filter(c => c.got).length, coins = () => g.coin.L.filter(c => c.got).length, stars = () => { const v = st.stars + (begun ? Math.max(0, candy() - st.mine) : 0); $('#ns').textContent = $('#es').textContent = v; };   // 自己剛撿到的先加上去，不用等下一次回報
  setInterval(() => me && begun && stars(), 400);
  async function sync() {
    if (!me) return; if (busy) { again = true; return; } busy = true; clearTimeout(tm); const S = g.S, my = me, sent = [...pend], mine = begun ? candy() : 0;
    const r = await rpc('jelly_sync', { p_code: room.code, p_seat: me.seat, p_device: device(), p_round: st.round, p_x: +S.x.toFixed(1), p_z: +S.z.toFixed(1), p_stars: mine, p_coins: begun ? coins() : 0, p_finds: begun ? sent : [] }); busy = false; if (me !== my) return;
    if (r && !r.ok) { unlink(); me = null; begun = 0; S.mode = 'title'; g.show('title'); $('#nst').textContent = r.why === 'kicked' ? '這個座號換到別台平板了' : '房間已經關閉'; store.removeItem('jelly-me'); setTimeout(look, 2500); return; }
    if (r) {
      const nr = r.round !== st.round; if (nr) { begun = 0; pend.clear(); quiz(); } Object.assign(st, { phase: r.phase, round: r.round, total: r.total, stars: r.stars || 0, mine, n: r.n, mates: r.mates || [], till: r.left == null ? 0 : Date.now() + r.left * 1000 }); snd(r.snd); $('#nt').textContent = $('#et').textContent = st.total; stars();
      if (r.phase === 'play') { if (solo() && st.re) r.finds = []; if (!begun) { begun = 1; st.re = 0; g.S.goal = room.mode === 'team' ? 24 : 12; g.S.roll = 1; g.count(); peers(); (r.finds || []).forEach(f => got(f, true)); } else { peers(); (r.finds || []).forEach(f => { pend.delete(f[0]); got(f, false); }); if (S.found >= S.goal && S.mode === 'play' && !S.fin) g.finale(); } }
      else { peers(); if (begun || nr) { begun = 0; pend.clear(); clearTimeout(g.count.t); S.mode = 'title'; g.show('wait'); } if ($('#p-wait.on')) wait(); }
    }
    tm = setTimeout(sync, again ? 300 : 2700 + Math.random() * 600); again = false;
  }
  /* 限時：伺服器給剩餘秒數，平板自己倒數；最後 10 秒有滴答聲。時間到由伺服器結束，畫面會自動跳到結束頁 */
  setInterval(() => { const e = $('#tl'), on = !!(me && begun && st.till); e.classList.toggle('on', on); if (!on) return; const s = Math.max(0, Math.ceil((st.till - Date.now()) / 1000)); if (e._s === s) return; e._s = s; e.textContent = `剩下 ${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; e.classList.toggle('hot', s <= 30); if (s === 60) g.say('剩下最後 <b>1 分鐘</b>！'); if (s <= 10 && s > 0) g.SND.play('tick'); }, 250);
  const mini = i => g.minis().find(m => m.i === i), got = ([i, s], quiet) => { const m = mini(i); if (!m) return; if (s === me.seat) { if (m.st !== 'follow') g.find(m, undefined, true); } else g.find(m, g.peers.get(s) || g.addPeer(s, `${s} 號 ${tt(s)}`, 0), quiet); };
  function peers() { const on = new Set(st.mates.map(m => m.s)); st.mates.forEach(m => { const R = g.addPeer(m.s, `${m.s} 號 ${tt(m.s)}`, m.h); R.gone = 0; if (R.lag === undefined) R.lag = 2; }); g.peers.forEach((R, s) => { if (!on.has(s) && (R.gone = (R.gone || 0) + 1) > 3 && !R.cnt) { g.dropPeer(s); close(s); } }); }

  /* ---------- 隊友位置 ---------- */
  const PC = new Map(); let smp = [], acts = [], tk = 0, lastB = 0, lastP = null;
  function link() { unlink(); if (room.mode !== 'team') return; const my = me; chan = sb.channel(`jelly-${room.code}-${me.team}`, { config: { broadcast: { self: false } } });
    chan.on('broadcast', { event: 'p' }, ({ payload: p }) => { if (!(PC.get(p.s) || {}).ok) feed(p, 2.1); }).on('broadcast', { event: 'g' }, ({ payload: p }) => { if (p.to && p.to !== me.seat) return; sig(p); }).subscribe(s => { if (s === 'SUBSCRIBED') setTimeout(() => me === my && bc('g', { k: 'hi', s: me.seat }), 300 + Math.random() * 1500); });
    tk = setInterval(tick, 100); }
  function unlink() { clearInterval(tk); PC.forEach((_, s) => close(s)); [...g.peers.keys()].forEach(s => g.dropPeer(s)); if (chan) { sb.removeChannel(chan); chan = null; } smp = []; acts = []; }
  const bc = (event, payload) => chan && chan.send({ type: 'broadcast', event, payload }), close = s => { const c = PC.get(s); if (c) { PC.delete(s); clearTimeout(c.w); try { c.pc.close(); } catch (e) { } } };
  function feed(p, lag) { const R = g.peers.get(p.s); if (!R) return; const n = now(); if (p.d && p.d.length) { const L = p.d.map(q => [q[0] / 100, q[1] / 100, q[2] / 100, q[3] / 100, q[4] / 100, q[5]]), o = n - L[L.length - 1][0]; if (R.off === undefined || o < R.off || o > R.off + 4) R.off = o; else R.off += .002; const last = R.buf.length ? R.buf[R.buf.length - 1][0] : -1; if (L[0][0] < last - 5) R.buf.length = 0; L.forEach(q => { if (!R.buf.length || q[0] > R.buf[R.buf.length - 1][0]) R.buf.push(q); }); R.lag = lag; }
    (p.a || []).forEach(q => (R.acts = R.acts || []).push([q[0] / 100, q[1]])); if (p.f !== undefined && begun) { const m = mini(p.f); if (m && m.st !== 'follow') g.find(m, R); } }
  async function sig(p) {
    if (!me) return; const s = p.s;
    if (p.k === 'hi') { if (me.seat < s) offer(s); else if (!p.to) bc('g', { k: 'hi', s: me.seat, to: s }); return; }
    if (p.k === 'of') { const c = peer(s); await c.pc.setRemoteDescription(p.d).catch(() => { }); await c.pc.setLocalDescription(await c.pc.createAnswer()).catch(() => { }); await ice(c.pc); bc('g', { k: 'an', s: me.seat, to: s, d: c.pc.localDescription }); }
    if (p.k === 'an') { const c = PC.get(s); if (c && c.pc.signalingState === 'have-local-offer') c.pc.setRemoteDescription(p.d).catch(() => { }); }
  }
  const ice = pc => pc.iceGatheringState === 'complete' ? 0 : new Promise(r => { const t = setTimeout(r, 1500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
  function peer(s) { const old = PC.get(s), c = { try: old ? old.try : 0 }; close(s); c.pc = new RTCPeerConnection({ iceServers: [] }); PC.set(s, c); const hook = ch => { c.ch = ch; ch.onopen = () => { c.ok = true; }; ch.onclose = () => { c.ok = false; }; ch.onmessage = e => { try { feed(JSON.parse(e.data), .28); } catch (_) { } }; }; c.hook = hook; c.pc.ondatachannel = e => hook(e.channel);
    c.pc.onconnectionstatechange = () => { if (/failed|disconnected/.test(c.pc.connectionState)) { c.ok = false; if (PC.get(s) === c && me && me.seat < s && c.try < 3) { c.try++; clearTimeout(c.w); c.w = setTimeout(() => PC.get(s) === c && !c.ok && offer(s), 4000 * c.try); } } }; return c; }
  async function offer(s) { if (!window.RTCPeerConnection || Q.get('p2p') === '0') return; const c = peer(s); c.hook(c.pc.createDataChannel('m', { ordered: true })); try { await c.pc.setLocalDescription(await c.pc.createOffer()); await ice(c.pc); bc('g', { k: 'of', s: me.seat, to: s, d: c.pc.localDescription }); } catch (e) { } }
  const p2p = o => { const t = JSON.stringify({ s: me.seat, ...o }); PC.forEach(c => { if (c.ok && c.ch.readyState === 'open') try { c.ch.send(t); } catch (e) { } }); };
  function tick() {   // 每 0.1 秒取樣一次；直連每次送，廣播 1.7 秒打包送一次（免費方案每秒 100 則的上限內）
    if (!me || !begun || document.hidden) return; const S = g.S, n = now(), q = [n, S.x, S.y, S.z, S.yaw].map(v => Math.round(v * 100)); q.push(S.sit ? 1 : 0);
    const mv = !lastP || Math.abs(q[1] - lastP[1]) + Math.abs(q[2] - lastP[2]) + Math.abs(q[3] - lastP[3]) + Math.abs(q[4] - lastP[4]) * .3 > 3 || q[5] !== lastP[5], beat = !lastP || q[0] - lastP[0] > 150; if (mv || beat || acts.length) { if (lastP && q[0] - lastP[0] > 25) { const h = [q[0] - 12, ...lastP.slice(1)]; smp.push(h); p2p({ d: [h] }); } p2p({ d: [q], a: acts.length ? acts : undefined }); if (!smp.length || q[0] - smp[smp.length - 1][0] >= 19) smp.push(q); lastP = q; }
    if (acts.length) { tick.a = (tick.a || []).concat(acts); acts = []; }
    if (n - lastB > 1.7) { const need = st.mates.some(m => !(PC.get(m.s) || {}).ok); if (need && (smp.length || tick.a)) { bc('p', { s: me.seat, d: smp, a: tick.a || undefined }); lastB = n; } smp = []; tick.a = null; if (!need) lastB = n; }
  }

  /* ---------- 接到遊戲 ---------- */
  let DO;
  window.JELLY_NET = {
    init(G) { g = G; DO = g.DO; const ready = DO.ready;
      Object.assign(DO, { start: () => { if (room) seats(); }, home: () => { if ($('#p-pick.on') || me) again2(); else { g.S.mode = 'title'; g.show('title'); look(); } }, ready: () => { if (DO.fromPlay) return ready(); if (begun) { g.show('play'); return; } g.show('wait'); wait(); }, again: () => { if (solo() && begun) { st.re = 1; pend.clear(); g.S.roll++; g.count(); } }, repick: async () => { const n = await rpc('jelly_open_room', { p_code: room.code }); if (n) room = n; g.show('pick'); }, reseat: () => again2(), askYes: () => ask(true), askNo: () => ask(false) });
      document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-seat]'); if (!b) return; const s = +b.dataset.seat; me = { seat: s, team: room.teams[s] }; if (s === 15 && g.ME.k !== 7) { g.setHero(7); g.picks(); } g.SND.play('ui'); g.show('pick'); }, true);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (me) sync(); else look(); } }); look(); setInterval(look, 4000 + Math.random() * 1500); },
    onFind(i) { if (st.re) return; pend.add(i); if (room.mode === 'team') { p2p({ f: i }); if (st.mates.some(m => !(PC.get(m.s) || {}).ok)) bc('p', { s: me.seat, f: i }); } sync(); }, act(k) { if (begun && room.mode === 'team') acts.push([Math.round(now() * 100), k]); }, onDone() { sync(); },
    onAnswer(q, k, sec) { if (me && room) rpc('jelly_answer', { p_code: room.code, p_seat: me.seat, p_device: device(), p_p: q.p, p_k: k, p_sec: sec }); },
    get dbg() { return { me, room, st, begun, pc: [...PC].map(([s, c]) => [s, !!c.ok, c.pc.connectionState]), mates: st.mates.length }; }
  };
})();
