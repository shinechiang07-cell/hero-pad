/* 港灣極速快艇：場景（河道、岸壁、樹石、水面、天空）。模型＝Blender（build_models.py → models.js），地形與水面用程式產生 */
const BW = (() => {
  const T = THREE, C = h => new T.Color(h).convertSRGBToLinear(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
  const sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  let seed = 7; const srand = s => { seed = s; }, rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + rnd() * (b - a);

  /* ---------- 讀 Blender 模型 ---------- */
  const M = {};   // M.bt0 = { p: geometry, w: … }
  ['BOAT_PK', 'BOAT_DR'].forEach(nm => {
    const K = window[nm], b = atob(K.d), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); window[nm] = null;
    K.h.forEach(h => { const g = new T.BufferGeometry(), n = h.v * 3, P = new Uint16Array(u.buffer, h.o[0], n), N = new Int8Array(u.buffer, h.o[1], n), Q = new Uint8Array(u.buffer, h.o[2], n), p = new Float32Array(n), q = new Float32Array(n), c = new Float32Array(n);
      for (let i = 0; i < n; i++) { p[i] = h.lo[i % 3] + P[i] * h.s[i % 3]; q[i] = N[i] / 127; c[i] = (Q[i] / 255) ** 2; }
      g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setIndex(new T.BufferAttribute(h.b ? new Uint32Array(u.buffer, h.o[3], h.i) : new Uint16Array(u.buffer, h.o[3], h.i), 1));
      const [a, m] = h.n.split('__'); (M[a] = M[a] || {})[m] = g; });
  });

  /* ---------- 無縫雜訊貼圖 ---------- */
  const SZ = 256;
  const lattice = (f, sd) => { srand(sd); const a = new Float32Array(f * f); for (let i = 0; i < a.length; i++) a[i] = rnd(); return (x, y) => { x *= f; y *= f; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const g = (p, q) => a[((q % f + f) % f) * f + (p % f + f) % f]; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v); }; };
  const fbm = (f0, o, sd) => { const L = []; for (let i = 0; i < o; i++) L.push(lattice(f0 * 2 ** i, sd + i * 17)); return (x, y) => { let s = 0, a = .5, w = 0; L.forEach(l => { s += l(x, y) * a; w += a; a *= .52; }); return s / w; }; };
  const dtex = (fn, srgb) => { const d = new Uint8Array(SZ * SZ * 4); for (let j = 0; j < SZ; j++) for (let i = 0; i < SZ; i++) { const v = fn(i / SZ, j / SZ), k = (j * SZ + i) * 4; for (let q = 0; q < 4; q++) d[k + q] = clamp(v[q] === undefined ? 1 : v[q], 0, 1) * 255; } const t = new T.DataTexture(d, SZ, SZ, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const f1 = fbm(4, 5, 11), f2 = fbm(8, 4, 91), f3 = fbm(16, 3, 201);
  const TEX = {};
  TEX.noise = dtex((x, y) => [f1(x, y), f2(x, y), f3(x, y), 1 - Math.abs(f2(x, y) * 2 - 1) * 2.2]);
  (() => {   // 水波法線
    const h = new Float32Array(SZ * SZ), W = []; srand(33); for (let i = 0; i < 34; i++) { const k = 2 + Math.floor(rnd() * 11), a = rnd() * TAU; W.push([Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k), rnd() * TAU, 1 / Math.pow(k, 1.05)]); }
    for (let j = 0; j < SZ; j++) for (let i = 0; i < SZ; i++) { let s = 0; for (const w of W) s += Math.sin((w[0] * i + w[1] * j) / SZ * TAU + w[2]) * w[3]; h[j * SZ + i] = s; }
    TEX.wave = dtex((x, y) => { const i = Math.round(x * SZ), j = Math.round(y * SZ), g = (p, q) => h[((q + SZ) % SZ) * SZ + (p + SZ) % SZ]; return [.5 + (g(i - 1, j) - g(i + 1, j)) * .75, .5 + (g(i, j - 1) - g(i, j + 1)) * .75, .5 + h[j * SZ + i] * .12, 1]; });
  })();
  TEX.rock = dtex((x, y) => { const n = f1(x, y), r = 1 - Math.abs(f2(x, y * 1) * 2 - 1), st = .5 + .5 * Math.sin((y * 9 + n * 1.6) * TAU), v = .42 + .34 * st * n * 1.6 + .34 * (f3(x, y) - .5) - .2 * Math.pow(r, 14); return [v, v, v, 1].map(q => clamp(q * 1.25, .12, 1)); });
  TEX.grass = dtex((x, y) => { const v = .55 + .5 * (f3(x, y) - .5) + .4 * (f1(x, y) - .5); return [v, v, v]; });

  /* ---------- 三條賽道 ---------- */
  const TRACKS = [
    { id: 'jade', name: '翡翠峽谷', wx: '晴朗', R: 610, a2: .17, p2: .4, a3: .075, p3: 1.2, a5: .042, p5: 2.1, a7: .012, p7: 1,
      top: '#1f5fb4', mid: '#6fb0e4', hor: '#d6ecf5', fog: '#b7d3df', deep: '#0b4a56', shal: '#2f9d96', refl: '#28482c', sun: [.42, .46, .78], sunc: '#fff1d8', sunI: 2.5, hemi: ['#cfe8ff', '#4d5c3a', .95], trees: ['pine0', 'pine1', 'pine2'], lo: 'pinelo', rocks: ['rock0', 'rock1', 'rock2', 'rock3'], cA: ['#6f675a', '#a2937c', '#4f6f2f', '#7f9a45', '#5c5142'], cloud: .62, mount: ['#6b86a5', '#eaf4ff'], exp: 1.06 },
    { id: 'dusk', name: '夕陽港灣', wx: '黃昏', R: 600, a2: .1, p2: 2.2, a3: .11, p3: .3, a5: .036, p5: .6, a7: .013, p7: 2.4,
      top: '#33539f', mid: '#e58f78', hor: '#ffc27a', fog: '#efb08a', deep: '#173a63', shal: '#4b9aa0', refl: '#5d4436', sun: [-.55, .2, .8], sunc: '#ffc27d', sunI: 2.7, hemi: ['#ffd9bd', '#6a4a3a', .9], trees: ['palm0', 'palm1'], lo: '', low: 1, dens: .3, houses: 1, light: 1, sails: .75, rocks: ['rockw0', 'rockw1'], cA: ['#a06a45', '#dba670', '#7d8a3c', '#b7a34e', '#e9cb93'], cloud: .7, mount: ['#8a6a86', '#ffcf9a'], exp: 1.02 },
    { id: 'aurora', name: '極光冰河', wx: '極光夜', R: 620, a2: .13, p2: 1.1, a3: .06, p3: 2.6, a5: .05, p5: 1.3, a7: .014, p7: .2,
      top: '#0a1744', mid: '#1c4a86', hor: '#5fb0c6', fog: '#4c83a6', deep: '#0a2f55', shal: '#2f8fb4', refl: '#355a78', sun: [.3, .55, -.7], sunc: '#cfe4ff', sunI: 1.9, hemi: ['#a8d4ff', '#41627e', 1.05], trees: ['pines0', 'pines1'], lo: 'pineslo', rocks: ['ice0', 'ice1', 'ice2'], ice: 1, night: 1, fall: 'snow', cA: ['#5f86a3', '#a5c9de', '#dcecf6', '#ffffff', '#8fb8d2'], cloud: .2, mount: ['#3c648c', '#e8f6ff'], exp: 1.12 },
    { id: 'sakura', name: '櫻花水鄉', wx: '花瓣飄飄', R: 590, a2: .06, p2: .9, a3: .14, p3: 2.3, a5: .03, p5: 3.1, a7: .012, p7: 4,
      top: '#4a92dc', mid: '#a8d0f2', hor: '#fde6ee', fog: '#f1dbe6', deep: '#15586c', shal: '#62b8b0', refl: '#a8708a', sun: [.5, .5, .6], sunc: '#fff0e4', sunI: 2.4, hemi: ['#ffeaf4', '#5f6a48', 1], trees: ['sakura0', 'sakura1'], lo: 'sakuralo', rocks: ['rock0', 'rock1', 'rock2'], low: 1, dens: .5, houses: .6, sails: .3, lamps: 1, fall: 'petal', cA: ['#8d8377', '#c4b8a4', '#5b8f3c', '#9cc455', '#bfb39b'], cloud: .55, mount: ['#8fa6c8', '#fff2f8'], exp: 1.04 },
    { id: 'lava', name: '火山熔岩灣', wx: '火星飛舞', R: 605, a2: .15, p2: 3.4, a3: .05, p3: .4, a5: .058, p5: .2, a7: .013, p7: 5,
      top: '#24121c', mid: '#7d2c22', hor: '#ff9040', fog: '#83402e', deep: '#14202c', shal: '#6a4238', refl: '#3c1812', sun: [-.35, .17, .85], sunc: '#ffa05a', sunI: 2.6, hemi: ['#ffb892', '#4a2620', 1.05], trees: ['dead0', 'dead1'], lo: '', dens: .3, rocks: ['obsid0', 'obsid1', 'obsid2'], lava: 1, fall: 'ember', cA: ['#29252a', '#5c5358', '#3b3336', '#6e5a50', '#1f1b1e'], cloud: .85, mount: ['#3a1e24', '#ff7a30'], exp: 1.12 },
    { id: 'night', name: '星夜燈港', wx: '滿天星斗', R: 600, a2: .12, p2: 5, a3: .09, p3: 1.9, a5: .04, p5: 4.4, a7: .012, p7: 3,
      top: '#060c2c', mid: '#1a2f6c', hor: '#5674b4', fog: '#2c4580', deep: '#0a1e44', shal: '#2a6c96', refl: '#14203e', sun: [.42, .3, .8], sunc: '#dfe9ff', sunI: 1.5, hemi: ['#8fabf0', '#343a60', .95], trees: ['pine0', 'pine2'], lo: 'pinelo', rocks: ['rock0', 'rock1', 'rock2'], low: 1, dens: .3, houses: 1, light: 1, sails: .6, lamps: 2, night: 1, cA: ['#55536a', '#8e8a9c', '#35584a', '#5a7c60', '#a89c90'], cloud: .3, mount: ['#1e2f60', '#7f97cc'], exp: 1.22 }];

  const STEP = 4;
  function path(D) {   // 封閉河道：等距取樣
    const raw = [], n = 4000, r = t => D.R * (1 + D.a2 * Math.cos(2 * t + D.p2) + D.a3 * Math.cos(3 * t + D.p3) + D.a5 * Math.cos(5 * t + D.p5) + D.a7 * Math.cos(9 * t + D.p7));
    for (let i = 0; i <= n; i++) { const t = -i / n * TAU; raw.push([Math.cos(t) * r(t), Math.sin(t) * r(t)]); }
    const ac = [0]; for (let i = 1; i <= n; i++) ac.push(ac[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    const L0 = ac[n], N = Math.round(L0 / STEP), L = L0, st = L / N, X = new Float32Array(N), Z = new Float32Array(N), A = new Float32Array(N), K = new Float32Array(N), W = new Float32Array(N); let j = 0;
    for (let i = 0; i < N; i++) { const s = i * st; while (ac[j + 1] < s) j++; const f = (s - ac[j]) / (ac[j + 1] - ac[j]); X[i] = lerp(raw[j][0], raw[j + 1][0], f); Z[i] = lerp(raw[j][1], raw[j + 1][1], f); }
    let pa = 0; for (let i = 0; i < N; i++) { const a = (i + N - 1) % N, b = (i + 1) % N; let q = Math.atan2(X[b] - X[a], Z[b] - Z[a]); if (i) { while (q - pa > Math.PI) q -= TAU; while (q - pa < -Math.PI) q += TAU; } A[i] = pa = q; }
    const turn = A[N - 1] - A[0] > 0 ? TAU : -TAU; for (let i = 0; i < N; i++) { const b = (i + 1) % N, a = (i + N - 1) % N; K[i] = (A[b] + (b < i ? turn : 0) - A[a] + (a > i ? turn : 0)) / (2 * st); const u = i / N * TAU; W[i] = 31 + 5 * Math.sin(3 * u + D.p2) + 3.5 * Math.sin(7 * u + 1); }
    for (let i = 0; i < 26; i++) { const f = sm(26, 8, i); W[i] = lerp(W[i], 36, f); W[(N - i) % N] = lerp(W[(N - i) % N], 36, f); }
    const at = (s, o = {}) => { let q = (s / st) % N; if (q < 0) q += N; const i = Math.floor(q) % N, b = (i + 1) % N, f = q - Math.floor(q); let a1 = A[b]; if (b < i) a1 += turn; o.x = lerp(X[i], X[b], f); o.z = lerp(Z[i], Z[b], f); o.a = lerp(A[i], a1, f); o.k = lerp(K[i], K[b], f); o.w = lerp(W[i], W[b], f); return o; };
    return { L, N, st, X, Z, A, K, W, at, pos: (s, d, o = {}) => { at(s, o); o.px = o.x - Math.cos(o.a) * d; o.pz = o.z + Math.sin(o.a) * d; return o; } };   // d 正＝右邊
  }

  /* ---------- 岸壁高度 ---------- */
  const nv = lattice(64, 777), N2 = (x, z) => nv(x / 640, z / 640);   // 約 10 公尺一格
  const wavy = (u, s, L) => { let v = 0; L.forEach(([k, a, p]) => { v += a * Math.sin(k * u * TAU + p + s * 2.1); }); return v; };
  function bank(D, P) {
    const H = [[3, .5, 1], [5, .35, 2], [8, .3, .5], [13, .22, 3], [21, .14, 1.4]];
    return (s, side, off, x, z) => {
      const u = s / P.L, w = clamp(.5 + .5 * wavy(u, side, H), 0, 1), n = N2(x, z) - .5, n2 = N2(x * 2.7 + 90, z * 2.7) - .5;
      if (off < 0) return off * .42;
      if (D.low) { const h = lerp(4, 24, w); return .15 * off * (off < 9 ? 1 : 0) + (off >= 9 ? 1.35 : 0) + h * sm(9, 85, off) + n * 3.4 * sm(4, 20, off); }
      const cl = sm(.42, .66, w), lo = D.ice ? 26 : 30, h = lerp(lo, D.ice ? 58 : 82, w), slope = h * sm(4, 115, off) * .92, cliff = h * (sm(9, 19, off) * .5 + sm(21, 33, off) * .3 + sm(36, 110, off) * .2);
      return Math.min(off, 5) * .42 + lerp(slope, cliff, cl) + (n * 7 + n2 * 3) * sm(3, 22, off); };
  }

  function build(sc, D, q) {   // q：畫質 0 省電 1 一般
    const G = new T.Group(), P = path(D), hb = bank(D, P), own = []; const keep = x => { own.push(x); return x; }; sc.add(G); srand(503 + D.R);
    const SUN = new T.Vector3(...D.sun).normalize(), time = { value: 0 }, FOGC = C(D.fog);
    sc.fog = new T.Fog(FOGC, 170, D.id === 'jade' ? 1050 : 950); sc.background = null;
    const sun = new T.DirectionalLight(C(D.sunc), D.sunI); sun.position.copy(SUN).multiplyScalar(100); G.add(sun, sun.target); const hm = new T.HemisphereLight(C(D.hemi[0]), C(D.hemi[1]), D.hemi[2]); G.add(hm);

    /* 天空 */
    const U = { t: time, top: { value: C(D.top) }, mid: { value: C(D.mid) }, hor: { value: C(D.hor) }, sun: { value: SUN }, sc: { value: C(D.sunc) }, nz: { value: TEX.noise }, wv: { value: TEX.wave }, cl: { value: D.cloud }, au: { value: D.ice ? 1 : 0 }, ni: { value: D.night ? 1 : 0 }, fc: { value: FOGC }, ff: { value: new T.Vector2(sc.fog.near, sc.fog.far) } };
    const SKYF = `uniform vec3 top, mid, hor, sun, sc; uniform float cl, au, ni, t; uniform sampler2D nz;
      vec3 skyc(vec3 d){ float y = max(d.y, 0.); vec3 c = mix(hor, mid, smoothstep(0., .2, y)); c = mix(c, top, smoothstep(.14, .68, y)); float k = max(dot(d, sun), 0.); c += sc * (pow(k, 6.) * .16 + pow(k, 90.) * .5); return c; }`;
    const sky = new T.Mesh(keep(new T.SphereGeometry(1900, 40, 24)), keep(new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 d; ${SKYF}
      void main(){ vec3 n = normalize(d); vec3 c = skyc(n); float y = n.y;
        if (y > .015) { vec2 p = n.xz / (y + .16); vec2 q = p * .11 + t * .0011; float a = texture2D(nz, q).r * .62 + texture2D(nz, q * 2.7 + .3).g * .38; float m = smoothstep(1. - cl * .82, 1. - cl * .82 + .26, a + .12) * smoothstep(.015, .2, y) * (1. - au * .75); float l = texture2D(nz, q + sun.xz * .018).r; vec3 cc = mix(hor * 1.02 + sc * .1, mix(vec3(1.), sc, .45) * 1.05, clamp(.55 + (a - l) * 5., 0., 1.)); c = mix(c, cc, m * .9); }
        if (ni > .5) { vec2 f = floor(n.xz / (abs(y) + .3) * 90.); float s = fract(sin(dot(f, vec2(12.98, 78.23))) * 43758.5); c += step(.9965, s) * smoothstep(.12, .5, y) * vec3(.9, .95, 1.) * (.6 + .4 * sin(t * 2. + s * 900.)); }
        if (au > .5) {
          for (int i = 0; i < 3; i++) { float fi = float(i); vec2 q = normalize(n.xz); float w = texture2D(nz, q * .17 + vec2(fi * .31 + t * .004, fi * .2)).r; float b = .2 + fi * .13 + (w - .5) * .42; float r = texture2D(nz, q * 1.5 + vec2(fi, t * .01)).g; float v = smoothstep(b - .015, b + .02, y) * exp(-(y - b) * (7. - fi)) * (.35 + r * .95); c += v * mix(vec3(.12, 1., .55), vec3(.45, .3, 1.), clamp((y - b) * 3.4 + fi * .16, 0., 1.)) * .62; } }
        float k = max(dot(n, sun), 0.); c += sc * (ni > .5 ? smoothstep(.9983, .9987, k) * 1.5 * (.75 + .25 * texture2D(nz, n.xy * 9.).r) : smoothstep(.9992, .9996, k) * 4.); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` }))); sky.renderOrder = -10; sky.frustumCulled = false; G.add(sky);

    /* 遠山 */
    [[1500, 330, 5, .0], [1250, 210, 9, .35]].forEach(([R, H, f, near], k) => { const n = 220, g = keep(new T.BufferGeometry()), p = [], c = [], ix = [], A = C(D.mount[0]), S = C(D.mount[1]), hz = C(D.hor), rows = 6, ns = fbm(f, 5, 300 + k * 50);
      for (let i = 0; i <= n; i++) { const a = i / n * TAU, h = H * (.28 + 1.05 * Math.pow(ns((i % n) / n, .37), 1.5) * 1.35) * (.72 + .5 * f2((i % n) / n * 1.0, .63)); for (let j = 0; j < rows; j++) { const t = j / (rows - 1), rj = R - (1 - t) * 60 + (ns((i % n) / n, t * .4) - .5) * 80; p.push(Math.cos(a) * rj, h * t - 12, Math.sin(a) * rj); const q = A.clone().multiplyScalar(.82 + .36 * ns((i % n) / n * 1, .1 + t * .5)); q.lerp(S, sm(.45, .72, t * h / H + (ns((i % n) / n, .8) - .5) * .7)); q.lerp(hz, (1 - t) * .62 + .22 - near * .3); c.push(q.r, q.g, q.b); if (i < n && j < rows - 1) { const b = i * rows + j; ix.push(b, b + rows, b + 1, b + 1, b + rows, b + rows + 1); } } }
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); const m = new T.Mesh(g, keep(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }))); m.renderOrder = -9 + k; m.frustumCulled = false; sky.add(m); });

    /* 岸壁地形：整條河兩岸，分段顯示 */
    const LV = { p: [], u: [], i: [] }, OFF = [-10, -3, 0, 2, 5, 9, 13, 18, 24, 32, 42, 56, 74, 96, 118], rs = 2, NR = Math.floor(P.N / rs), hAt = (s, side, off) => { const o = P.pos(s, side * (P.at(s).w + off)); return hb(s, side, off, o.px, o.pz); }, TL = [[], []];
    const cA = D.cA.map(C);
    const mR = keep(new T.MeshLambertMaterial({ vertexColors: true, map: TEX.rock, side: T.DoubleSide }));
    [1, -1].forEach((side, si) => { const nc = OFF.length, p = new Float32Array((NR + 1) * nc * 3), c = new Float32Array(p.length), uv = new Float32Array((NR + 1) * nc * 2), o = {};
      for (let i = 0; i <= NR; i++) { const s = (i % NR) * rs * P.st, w = P.at(s).w; for (let j = 0; j < nc; j++) { const k = i * nc + j, jt = (OFF[j] > 1 ? (N2(s * 1.7 + 11, j * 37) - .5) * 3 : 0); P.pos(s, side * (w + OFF[j] + jt), o); const y = hb(s, side, OFF[j], o.px, o.pz); p[k * 3] = o.px; p[k * 3 + 1] = y; p[k * 3 + 2] = o.pz; uv[k * 2] = i * rs * P.st / 44; uv[k * 2 + 1] = (y + OFF[j] * .45) / 30; } }
      const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.BufferAttribute(p, 3)); g0.setAttribute('uv', new T.BufferAttribute(uv, 2)); const ix = []; for (let i = 0; i < NR; i++) for (let j = 0; j < nc - 1; j++) { const a = i * nc + j, b = a + nc; side > 0 ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1); }
      g0.setIndex(ix); g0.computeVertexNormals(); const nr = g0.attributes.normal; for (let j = 0; j < nc; j++) { const a = j, b = NR * nc + j; const v = new T.Vector3(nr.getX(a) + nr.getX(b), nr.getY(a) + nr.getY(b), nr.getZ(a) + nr.getZ(b)).normalize(); nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(b, v.x, v.y, v.z); }
      const col = new T.Color(), q2 = new T.Color(); for (let k = 0; k < (NR + 1) * nc; k++) { const y = p[k * 3 + 1], ny = Math.abs(nr.getY(k)), x = p[k * 3], z = p[k * 3 + 2], n = N2(x * 1.6, z * 1.6), j = k % nc; col.copy(cA[0]).lerp(cA[1], n); q2.copy(cA[2]).lerp(cA[3], N2(x * .7 + 50, z * .7)); col.lerp(q2, sm(D.ice ? .5 : .6, D.ice ? .74 : .82, ny + (n - .5) * .2) * sm(1, 4.5, y)); if (y < 3.2) col.lerp(cA[4], D.low ? sm(3.2, 1.6, y) : .55 * sm(3.2, .6, y)); if (y < .5) col.multiplyScalar(D.low ? .72 : .5); col.multiplyScalar(1.5); c[k * 3] = col.r; c[k * 3 + 1] = col.g; c[k * 3 + 2] = col.b; }
      g0.setAttribute('color', new T.BufferAttribute(c, 3)); if (D.lava) for (let i = 6 + si * 9; i < NR - 4; i += 17 + Math.floor(rnd() * 9)) { const b0 = LV.p.length / 3; let dn = 0; for (let j = 1; j < nc; j++) for (let e = -1; e <= 1; e++) { const k = ((i + e) * nc + j) * 3; if (j > 1 && !e) dn += Math.hypot(p[k] - p[k - 3], p[k + 1] - p[k - 2], p[k + 2] - p[k - 1]); LV.p.push(p[k] + nr.array[k] * .35, p[k + 1] + nr.array[k + 1] * .35 + .1, p[k + 2] + nr.array[k + 2] * .35); LV.u.push(e, dn); } for (let j = 0; j < nc - 2; j++) for (let e = 0; e < 2; e++) { const a = b0 + j * 3 + e; LV.i.push(a, a + 1, a + 3, a + 3, a + 1, a + 4); } }
      const CH = 24;
      for (let i0 = 0; i0 < NR; i0 += CH) { const g = keep(new T.BufferGeometry()), i1 = Math.min(NR, i0 + CH); ['position', 'normal', 'uv', 'color'].forEach(a => g.setAttribute(a, g0.attributes[a])); g.setIndex(ix.slice(i0 * (nc - 1) * 6, i1 * (nc - 1) * 6)); const m0 = P.at((i0 + i1) / 2 * rs * P.st), ctr = new T.Vector3(m0.x, 20, m0.z); let R = 0; for (let i = i0; i <= i1; i++) for (const j of [0, nc - 1]) { const k = (i * nc + j) * 3; R = Math.max(R, Math.hypot(p[k] - ctr.x, p[k + 2] - ctr.z)); } g.boundingSphere = new T.Sphere(ctr, Math.hypot(R, 80)); const m = new T.Mesh(g, mR); G.add(m); }
      for (let i = 0; i < P.N; i++) { const s = i * P.st; TL[si].push(Math.max(hAt(s, side, 40), hAt(s, side, 18) * .9) + (D.low ? 5 : 13)); } });

    /* 水面：跟著河道的帶子，倒影用算的（岸邊樹線＋天空） */
    (() => { const nx = [-1.32, -1, -.6, 0, .6, 1, 1.32], nc = nx.length, p = [], a = [], ix = [], o = {};
      for (let i = 0; i <= P.N; i++) { const s = (i % P.N) * P.st, w = P.at(s).w; nx.forEach(x => { P.pos(s, x * w, o); p.push(o.px, 0, o.pz); a.push(x * w, w, TL[0][i % P.N], TL[1][i % P.N]); }); }
      const an = []; for (let i = 0; i <= P.N; i++) { const t = P.at((i % P.N) * P.st); nx.forEach(() => an.push(-Math.cos(t.a), Math.sin(t.a), i * P.st)); }
      for (let i = 0; i < P.N; i++) for (let j = 0; j < nc - 1; j++) { const b = i * nc + j; ix.push(b, b + nc, b + 1, b + 1, b + nc, b + nc + 1); }
      const g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aw', new T.Float32BufferAttribute(a, 4)); g.setAttribute('an', new T.Float32BufferAttribute(an, 3)); g.setIndex(ix);
      const m = new T.Mesh(g, keep(new T.ShaderMaterial({ side: T.DoubleSide, uniforms: Object.assign({ fm: { value: D.lava ? .5 : D.night && !D.ice ? .55 : 1 }, deep: { value: C(D.deep) }, shal: { value: C(D.shal) }, rf: { value: C(D.refl) }, rk: { value: cA[0].clone().multiplyScalar(.55) } }, U), vertexShader: 'attribute vec4 aw; attribute vec3 an; varying vec4 q; varying vec3 n, w; void main(){ q = aw; n = an; w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `varying vec4 q; varying vec3 n, w; uniform sampler2D wv; uniform float fm; uniform vec3 deep, shal, rf, rk, fc; uniform vec2 ff; ${SKYF}
        void main(){ vec3 V = w - cameraPosition; float D = length(V); V /= D; float fd = 1. / (1. + D * .012); vec2 p = w.xz;
          vec3 a = texture2D(wv, p * .021 + vec2(t * .012, t * .02)).xyz, b = texture2D(wv, p * .057 - vec2(t * .026, t * .011)).xyz, c = texture2D(wv, p * .0061 + t * .003).xyz;
          vec2 s = (a.xy - .5) * .5 + (b.xy - .5) * .42 * fd + (c.xy - .5) * .3; vec3 N = normalize(vec3(s.x * (.3 + .5 * fd), 1., s.y * (.3 + .5 * fd)));
          vec3 R = reflect(V, N); R.y = abs(R.y) + .015; float lat = dot(R.xz, normalize(n.xy)), side = lat > 0. ? 1. : -1.; float dist = (q.y + 14. - side * q.x) / max(abs(lat), .02), hit = dist * R.y, along = n.z + dist * sqrt(max(0., dot(R.xz, R.xz) - lat * lat)) * .8;
          float jag = texture2D(nz, vec2(along * .021, .3 + side * .2)).b, H = (side > 0. ? q.z : q.w) * (.72 + .56 * jag); float bk = smoothstep(H + 2.5, H - 2.5, hit) * smoothstep(1500., 260., dist);
          vec3 bc = mix(rk, rf, smoothstep(.06, .32, hit / H + (jag - .5) * .3)) * (.62 + .7 * texture2D(nz, vec2(along * .05, hit * .03)).g); bc = mix(bc, fc, smoothstep(120., 1100., dist) * .8); vec3 rc = mix(skyc(R), bc, bk);
          float fr = .05 + .82 * pow(1. - max(dot(-V, N), 0.), 4.2), sh = smoothstep(16., 1., q.y - abs(q.x)); vec3 body = mix(deep, shal, sh * .75 + .14 * (a.z + b.z)); body *= .85 + .5 * max(dot(N, sun), 0.); vec3 col = mix(body, rc, fr);
          float sp = pow(max(dot(normalize(sun - V), N), 0.), 340.); col += sc * sp * 2.6 * (1. - bk);
          float e = q.y - abs(q.x) + 1.5 * sin(n.z * .22) + (a.z - .5) * 5., fo = smoothstep(3.4, .2, e + sin(t * 1.1 + n.z * .05) * .9) * smoothstep(.34, .7, texture2D(nz, p * .07 + t * .01).g + .16); fo += smoothstep(.71, .8, a.z * .6 + b.z * .42) * .16 * fd; col = mix(col, vec3(.93, .97, 1.) * (sc * .3 + .62) * fm, clamp(fo, 0., .85));
          col = mix(col, fc, smoothstep(ff.x, ff.y, D)); gl_FragColor = vec4(col, 1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` }))); m.frustumCulled = false; G.add(m);
      const far = new T.Mesh(keep(new T.CircleGeometry(1850, 48)), keep(new T.MeshBasicMaterial({ color: C(D.deep).lerp(C(D.mid), .35) }))); far.rotation.x = -Math.PI / 2; far.position.y = -4; G.add(far); })();

    /* 樹、岩石、房子（一段一段的整批物件，遠的換低面數） */
    const CL = 96, NC = Math.ceil(P.L / CL), chunks = [], lam = keep(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })), stdv = keep(new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0, side: T.DoubleSide })), glow = keep(new T.MeshBasicMaterial({ vertexColors: true })), icem = keep(new T.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: 0 })), dmy = new T.Object3D(), tc = new T.Color();
    const inst = (name, L, mat) => { const R = []; for (const k in M[name]) { const m = new T.InstancedMesh(M[name][k], k === 'x' ? glow : mat || lam, L.length); L.forEach((e, i) => { dmy.position.set(e.x, e.y, e.z); dmy.rotation.set(e.rx || 0, e.r || 0, e.rz || 0); dmy.scale.set(e.s * (e.sx || 1), e.s * (e.sy || 1), e.s * (e.sx || 1)); dmy.updateMatrix(); m.setMatrixAt(i, dmy.matrix); if (k !== 'x') m.setColorAt(i, tc.setScalar(e.c || 1)); }); m.frustumCulled = false; G.add(m); own.push(m); R.push(m); } return R; };
    const extra = []; const dens = (D.dens || 1) * (q || D.low ? 1 : .62), lampL = [];
    for (let ci = 0; ci < NC; ci++) { const by = {}, rk = {}, add = (o, k, e) => (o[k] = o[k] || []).push(e), s0 = ci * CL, len = Math.min(CL, P.L - s0), o = {};
      for (const side of [1, -1]) {
        for (let i = 0; i < 78 * dens; i++) { const s = s0 + rnd() * len, off = i < 26 * dens ? rr(5, 17) : 14 + Math.pow(rnd(), 1.25) * 98, w = P.at(s).w; P.pos(s, side * (w + off), o); const y = hb(s, side, off, o.px, o.pz), y2 = hAt(s, side, off + 2); if (y < 1.1 || (Math.abs(y2 - y) > 3.6 && rnd() < .8)) continue; const c = rr(.72, 1.25); add(by, D.trees[Math.floor(rnd() * D.trees.length)], { x: o.px, y: y - .3, z: o.pz, s: rr(.62, 1.35) * (off > 40 ? 1.15 : 1), r: rnd() * TAU, c }); }
        for (let s = s0 + 2; s < s0 + len; s += D.low ? rr(9, 20) : D.lava ? rr(6, 11) : rr(4.5, 9)) { const w = P.at(s).w, off = rr(-1.5, 4.5); P.pos(s, side * (w + off), o); add(rk, D.rocks[Math.floor(rnd() * D.rocks.length)], { x: o.px, y: hb(s, side, off, o.px, o.pz) - .2, z: o.pz, s: rr(1.5, D.id === 'jade' ? 4.6 : 3.8) * (off > 1.5 ? 1.25 : .8), r: rnd() * TAU, sy: rr(.7, 1.15), c: rr(.8, 1.2) }); }
        if (!D.low) for (let i = 0; i < 5; i++) { const s = s0 + rnd() * len, off = rr(12, 46), w = P.at(s).w; if (Math.abs(hAt(s, side, off + 5) - hAt(s, side, off - 5)) > 7) continue; P.pos(s, side * (w + off), o); add(rk, D.rocks[Math.floor(rnd() * D.rocks.length)], { x: o.px, y: hb(s, side, off, o.px, o.pz) - 1.5, z: o.pz, s: rr(4, 9), r: rnd() * TAU, sy: rr(.8, 1.5), c: rr(.75, 1.1) }); }
        else { if (D.lamps) for (let s = s0 + 10; s < s0 + len; s += 72 / D.lamps) { const w = P.at(s).w; P.pos(s, side * (w + 7), o); const y = hb(s, side, 7, o.px, o.pz) - .1; add(rk, 'lamp', { x: o.px, y, z: o.pz, s: 1.15, r: o.a, c: 1 }); lampL.push(o.px, y + 3.6, o.pz); }
          for (let i = 0; i < 7; i++) { const s = s0 + (i + rnd() * .5) / 7 * len, off = rr(17, 62), w = P.at(s).w; if (rnd() > .75 * D.houses) continue; P.pos(s, side * (w + off), o); add(rk, 'house' + Math.floor(rnd() * 3), { x: o.px, y: hb(s, side, off, o.px, o.pz) - .5, z: o.pz, s: rr(1.1, 1.6), r: o.a + Math.PI / 2 + rr(-.25, .25), c: 1 }); }
          if (rnd() < D.sails) { const s = s0 + rnd() * len; P.pos(s, side * (P.at(s).w - 1.5), o); extra.push({ k: 'sail', x: o.px, z: o.pz, y: -.1, r: o.a + rr(-.6, .6), s: 1.15, c: 1 }); } } }
      const mid = P.at(s0 + len / 2), hi = [], lo = [], rr2 = []; let all = []; for (const k in by) { hi.push(...inst(k, by[k])); all = all.concat(by[k]); } if (all.length && D.lo) lo.push(...inst(D.lo, all)); for (const k in rk) rr2.push(...inst(k, rk[k], D.ice ? icem : stdv));
      chunks.push({ x: mid.x, z: mid.z, hi, lo, rk: rr2 }); }
    const sails = extra.map(e => { const g = new T.Group(); for (const k in M.sail) g.add(new T.Mesh(M.sail[k], k === 'm' ? stdv : lam)); g.position.set(e.x, e.y, e.z); g.rotation.y = e.r; g.scale.setScalar(e.s); G.add(g); return g; });
    if (D.light) [.13, .47, .8].forEach((f, i) => { const s = f * P.L, sd = i % 2 ? 1 : -1, o = P.pos(s, sd * (P.at(s).w + 8)); inst('light', [{ x: o.px, y: 1, z: o.pz, s: 1.35, r: 0 }], stdv); });

    /* 燈籠光暈、岩漿、飄落物 */
    if (lampL.length) { const g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(lampL, 3)); const m = new T.Points(g, keep(new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: D.night ? 1.25 : .3 } }, vertexShader: 'varying float f; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); f = 1. - smoothstep(60., 420., -p.z); p.z += 2.4; gl_PointSize = clamp(9000. / max(1., -p.z), 4., 300.); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float f; uniform float k; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(1., .66, .28, 1.) * pow(max(0., 1. - d), 2.6) * k * f; }' }))); m.frustumCulled = false; m.renderOrder = 4; G.add(m); }
    if (D.lava) { const g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(LV.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(LV.u, 2)); g.setIndex(LV.i); const m = new T.Mesh(g, keep(new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { t: time, nz: { value: TEX.noise } }, vertexShader: 'varying vec2 q; varying float D; void main(){ q = uv; vec4 p = modelViewMatrix * vec4(position, 1.); D = -p.z; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec2 q; varying float D; uniform sampler2D nz; uniform float t; void main(){ float a = texture2D(nz, vec2(q.x * .22, q.y * .022 + t * .02)).r, b = texture2D(nz, vec2(q.x * .5 + .3, q.y * .05 + t * .035)).g; float e = abs(q.x) + (b - .5) * .7; float al = smoothstep(.92, .6, e); float h = smoothstep(.34, .72, a * .6 + b * .5) ; vec3 c = mix(vec3(.75, .09, .02), vec3(1., .55, .1), h); c = mix(c, vec3(1., .9, .5), smoothstep(.78, 1., h) * .8); gl_FragColor = vec4(mix(c, vec3(.7, .25, .12), smoothstep(300., 1000., D) * .6), al); }' }))); m.frustumCulled = false; m.renderOrder = 1; G.add(m); }
    if (D.fall) { const K = { petal: ['#ffb3d1', '#ffe6f0', -1.5, .3], ember: ['#ff7a22', '#ffd05a', 3.4, .2], snow: ['#ffffff', '#dcefff', -2.6, .2] }[D.fall], N0 = q ? 900 : 450, p = [], g = keep(new T.BufferGeometry()); for (let i = 0; i < N0; i++) p.push(rnd() * 120, rnd() * 34, rnd() * 120); g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      const m = new T.Points(g, keep(new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: D.fall === 'ember' ? T.AdditiveBlending : T.NormalBlending, uniforms: { t: time, a: { value: new T.Color(K[0]) }, b: { value: new T.Color(K[1]) }, vy: { value: K[2] }, sz: { value: K[3] } }, vertexShader: 'uniform float t, vy, sz; varying float k, r; void main(){ vec3 B = vec3(120., 34., 120.), p = position; float s = fract(p.x * 7.13 + p.z * 3.7); p += vec3(sin(t * .9 + s * 40.) * 2. + t * 1.5, vy * t * (.6 + s * .8), cos(t * .7 + s * 60.) * 2.); vec3 c = vec3(cameraPosition.x, 17., cameraPosition.z); p = mod(p - c + B * .5, B) - B * .5 + c; vec4 q = viewMatrix * vec4(p, 1.); k = s; r = t * (1. + s * 3.) + s * 9.; gl_PointSize = -q.z < 3. ? 0. : clamp(sz * 900. / -q.z, 1.5, 26.); gl_Position = projectionMatrix * q; }', fragmentShader: 'varying float k, r; uniform vec3 a, b; void main(){ vec2 p = gl_PointCoord - .5; p = mat2(cos(r), -sin(r), sin(r), cos(r)) * p; p.y *= 1.7; float d = length(p) * 2.; if (d > .95) discard; gl_FragColor = vec4(mix(a, b, k), smoothstep(.95, .6, d) * .9); }' }))); m.frustumCulled = false; m.renderOrder = 7; G.add(m); }

    /* 浮標：每 60 公尺一對 */
    const bl = [], buoys = []; for (let s = 90; s < P.L - 20; s += 62) [1, -1].forEach(sd => { const o = P.pos(s, sd * (P.at(s).w - 3.2)); bl.push({ x: o.px, y: 0, z: o.pz, s: 1.05, r: 0 }); }); buoys.push(...inst('buoy', bl, stdv));
    /* 河中礁石 */
    const REEF = []; [.17, .29, .415, .56, .68, .79, .9].forEach((f, i) => { const s = f * P.L, w = P.at(s).w, d = (i % 2 ? 1 : -1) * w * rr(.28, .5); REEF.push({ s, d, r: 4.2 }); const o = P.pos(s, d); inst(D.rocks[i % Math.min(2, D.rocks.length)], [{ x: o.px, y: -.4, z: o.pz, s: 3.1, r: rnd() * TAU, sy: .85, c: 1 }, { x: o.px + 2.6, y: -.7, z: o.pz + 1.9, s: 1.7, r: rnd() * TAU, c: .95 }], D.ice ? icem : stdv); });

    const far0 = q ? 860 : 620, near = q ? 185 : 120;
    const cull = cam => { const e = cam.matrixWorld.elements, fx = -e[8], fz = -e[10], x = e[12], z = e[14]; chunks.forEach(c => { const dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz), f = d < 150 || (dx * fx + dz * fz) / d > .48, vis = f && d < far0, h = vis && (d < near || !c.lo.length); c.hi.forEach(m => { m.visible = h && d < (c.lo.length ? 1e9 : 560); }); c.lo.forEach(m => { m.visible = vis && !h; }); c.rk.forEach(m => { m.visible = f && d < (q ? 460 : 300); }); }); sky.position.set(x, 0, z); };
    return { G, P, D, SUN, time, REEF, cull, sun, fog: FOGC, update(t) { time.value = t; sails.forEach((g, i) => { g.rotation.z = Math.sin(t * .9 + i) * .04; g.rotation.x = Math.sin(t * .7 + i * 2) * .025; }); buoys.forEach(m => { m.position.y = Math.sin(t * 1.6) * .12; }); }, dispose() { sc.remove(G); own.forEach(x => x.dispose && x.dispose()); } };
  }
  return { T, C, M, TEX, TRACKS, build, path, clamp, lerp, sm, TAU, srand, rnd, rr };
})();
