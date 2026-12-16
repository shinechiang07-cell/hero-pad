/* 勇者平板學習：介面不用 emoji。網頁裡寫的 emoji 會自動換成 img/ico_*.png 手繪圖示（draw 技能畫的）。
   新增功能用到新的 emoji 時：在 MAP 加一筆（對到現有圖示），或補畫圖示放進 img/。對到 '' 的符號會直接拿掉。
   不想被換的地方加 data-noico（例如學生輸入的答案）。 */
(() => {
  const BASE = document.currentScript.src.replace(/ico\.js.*$/, 'img/');
  const MAP = {
    '🎨': 'palette', '🎲': 'dice', '💡': 'bulb', '📢': 'megaphone', '🔒': 'lock', '🏆': 'trophy', '🏁': 'flag', '🪙': 'coin',
    '🧽': 'eraser', '↶': 'undo', '↩️': 'undo', '↩': 'undo', '🗑️': 'trash', '🗑': 'trash', '📤': 'send', '📨': 'send', '✏️': 'pencil', '✏': 'pencil', '✍️': 'pencil', '✍': 'pencil',
    '✅': 'ok', '✔️': 'ok', '✔': 'ok', '❌': 'no', '📮': 'mailbox', '⚓': 'anchor', '📐': 'ruler', '🧭': 'compass', '👩‍🏫': 'captain', '🙋': 'hand',
    '▶️': 'play', '▶': 'play', '🙈': 'eyeclose', '🙉': 'eye', '⬇️': 'download', '⬇': 'download', '⚠️': 'warn', '⚠': 'warn',
    '🥇': 'gold', '🥈': 'silver', '🥉': 'bronze', '⭐': 'star', '🚫': 'nowrite', '✕': 'close', '📜': '', '📥': '',
  };
  const keys = Object.keys(MAP).sort((a, b) => b.length - a.length);
  const RE = new RegExp('(' + keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\uFE0F?\\s?', 'gu');
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'TITLE', 'NOSCRIPT']);
  const css = document.createElement('style');
  css.textContent = '.ico{display:inline-block;width:1.3em;height:1.3em;object-fit:contain;vertical-align:-.3em;margin-right:.22em;filter:drop-shadow(0 1px 1px rgba(0,0,0,.18))}';
  document.head.appendChild(css);
  function swap(n) {
    const s = n.nodeValue; RE.lastIndex = 0; if (!RE.test(s)) return;
    RE.lastIndex = 0;   // matchAll 會沿用 lastIndex，不歸零會漏掉第一個符號、又觸發自己 → 無窮迴圈
    const f = document.createDocumentFragment(); let last = 0;
    for (const m of s.matchAll(RE)) {
      if (m.index > last) f.appendChild(document.createTextNode(s.slice(last, m.index)));
      const name = MAP[m[1]];
      if (name) { const i = document.createElement('img'); i.className = 'ico'; i.alt = ''; i.src = BASE + 'ico_' + name + '.png'; i.onerror = () => i.remove(); f.appendChild(i); }
      last = m.index + m[0].length;
    }
    if (!last) return;   // 保險：沒有換到任何符號就不動，避免自己觸發自己
    if (last < s.length) f.appendChild(document.createTextNode(s.slice(last)));
    n.parentNode.replaceChild(f, n);
  }
  function fix(root) {
    if (root.nodeType === 3) { const p = root.parentNode; if (p && !SKIP.has(p.nodeName) && !(p.closest && p.closest('[data-noico]'))) swap(root); return; }
    if (root.nodeType !== 1 || SKIP.has(root.nodeName) || root.closest('[data-noico]')) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    while (w.nextNode()) { const p = w.currentNode.parentNode; if (!SKIP.has(p.nodeName) && !p.closest('[data-noico]')) list.push(w.currentNode); }
    list.forEach(swap);
  }
  window.heroIco = fix;
  const go = () => { fix(document.body); new MutationObserver(ms => ms.forEach(m => { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(fix); })).observe(document.body, { childList: true, subtree: true, characterData: true }); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
