// ちまちまビル：ドット絵。全部ここで一点ずつ描いている(外の画像は使わない)
(function (root) {
'use strict';
const { SEG, FH, LOT, MAXF, T } = root.CB;
const CM = new Map(), C = h => { let v = CM.get(h); if (v === undefined) CM.set(h, v = C0(h)); return v; }, C0 = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1), 16); return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
const mix = (a, b, t) => { const k = t * 256 | 0, j = 256 - k, rb = ((a & 0xff00ff) * j + (b & 0xff00ff) * k) >>> 8 & 0xff00ff, g = ((a & 0xff00) * j + (b & 0xff00) * k) >>> 8 & 0xff00; return (0xff000000 | rb | g) >>> 0; };
function P(w, h) { const d = new Uint32Array(w * h); const o = { w, h, d,
  r(x, y, a, b, c) { if (typeof c === 'string') c = C(c); const x0 = x < 0 ? 0 : x | 0, x1 = Math.min(w, x + a), y1 = Math.min(h, y + b); for (let j = y < 0 ? 0 : y | 0; j < y1; j++) for (let i = x0, k = j * w; i < x1; i++) d[k + i] = c; return o; },
  p(x, y, c) { if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = typeof c === 'string' ? C(c) : c; return o; },
  a(x, y, rows, pal) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) o.p(x + i, y + j, c); } }); return o; },
  b(s, x, y) { for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.d[j * s.w + i]; if (c) o.p(x + i, y + j, c); } return o; },
  dith(x, y, a, b, c, m) { c = C(c); for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) if ((i * (m || 1) + j) % 2 === 0) o.p(i, j, c); return o; } }; return o; }

// ---------- 人 ----------
// 記号 h髪 s肌 c上着 d上着の影 p下 k靴 b持ちもの w白
const HEAD = {
  majo: ['..b..', '.bbb.', 'bbbbb', 'hhsss', 'hsss.'], majok: ['..b..', 'bbbbb', 'hhsss', '.sss.'], kabo: ['..k..', '.bbb.', 'bbbbb', 'hhsss', '.sss.'], kabok: ['..k..', '.bbb.', 'hhsss', '.sss.'], obake: ['.ttt.', 'ttttt', 'ttktk', 'ttttt', 'ttttt'], obakek: ['.ttt.', 'ttktk', 'ttttt', 'ttttt'], neko: ['b..b.', 'bbbb.', 'hhhh.', 'hsss.', '.ss..'], nekok: ['b..b.', 'bbbbb', 'hhsss', '.sss.'],
  man: ['.hh.', 'hhhh', 'hhss', '.sss', '.ss.'], part: ['hhh.', 'hhhh', 'hsss', '.sss', '.ss.'], thin: ['.hh.', 'hsss', 'hsss', '.sss', '.ss.'],
  bob: ['.hhh.', 'hhhhh', 'hhhss', 'hhsss', 'hhss.'], long: ['.hhh.', 'hhhhh', 'hhhss', 'hhsss', 'hhss.', 'hh...', 'hh...', 'h....'],
  bun: ['hh...', 'hhhh.', '.hhhs', '.hsss', '..ss.'], tail: ['.hhh.', 'hhhhh', 'hhhss', 'h.sss', 'h.ss.', 'h....'], hat: ['.bbb.', '.bbb.', 'bbbbb', '.hsss', '..ss.'],
  short: ['.hhh', 'hhhh', 'hhss', 'hsss', '.ss.'], perm: ['.hhh.', 'hhhhhh', 'hhhhss', 'hhhsss', '.hss..'], spike: ['h.h.', 'hhhh', 'hhss', '.sss', '.ss.'], bald: ['.ss.', 'ssss', 'hsss', '.sss', '.ss.'], bang: ['.hhhh', 'hhhhh', 'hhhhs', 'hhsss', 'hhss.', 'hh...'], half: ['.yhh.', 'yyhhh', 'hhhss', 'hhsss', 'hhss.', 'hh...'], high: ['hhy...', 'hhhhh.', 'h.hhss', '..hsss', '..ss..'], braid: ['.hhh.', 'hhhhh', 'hhhss', 'hhsss', '.hss.', '.h...', '.y...'], twin: ['.hhh.', 'hhhhh', 'yhhss', 'hhsss', 'hhss.', 'h....'], knit: ['..y..', '.yyy.', 'yyyyy', 'hhsss', '.hss.'], beret: ['yyyy.', 'yyyyy', 'hhhss', 'hhsss', 'hhss.'], capy: ['.yyy..', '.yyyyy', '.hhss.', '.hsss.', '..ss..'], straw: ['.yyyy.', '.xxxx.', 'yyyyyy', '.hsss.', '..ss..'], phone: ['.kkk.', 'hhhhk', 'hhkss', '.hsss', '..ss.'],
  kid2: ['.hhh.', 'hhhhh', 'yhsss', 'h.ss.'], kid3: ['.yyy..', '.yyyyy', '.hhss.', '.sss..'], kid4: ['.hh..', 'hhhh.', 'hhss.', '.sss.'],
  enb: ['.yyy..', 'yyyyy.', 'yyyyyy', 'y.sss.'], enk: ['.yyy..', '.xxx..', 'yyyyyy', '.hsss.'],
  kid: ['.hhh.', 'hhhhh', 'hhsss', '.sss.'], cap: ['.bbb.', '.bbbbb', '.hhss', '.hsss', '..ss.'],
};
const BODY = [
  { h: 'man', t: 'suit', l: 'pants', it: 'case' }, { h: 'part', t: 'suit', l: 'pants' }, { h: 'bob', t: 'slim', l: 'skirt', it: 'bag' }, { h: 'long', t: 'slim', l: 'dress' }, { h: 'man', t: 'coat', l: 'pants', it: 'case' },
  { h: 'bun', t: 'slim', l: 'skirt' }, { h: 'hat', t: 'coat', l: 'pants' }, { h: 'thin', t: 'fat', l: 'pants' }, { h: 'tail', t: 'slim', l: 'pants', it: 'bag' }, { h: 'part', t: 'suit', l: 'pants', it: 'paper' },
  { h: 'kid', t: 'kid', l: 'kid' }, { h: 'cap', t: 'suit', l: 'pants', it: 'mop' }, { h: 'cap', t: 'suit', l: 'pants', it: 'belt' }, { h: 'part', t: 'suit', l: 'pants', it: 'box' },
];
const KID = 10, CLEAN = 11, GUARD = 12, MOVER = 13, GW = 13, GH = 20;
// 姿勢 0立つ 1時計を見る 2歩くA 3歩くB 4足ぶみ 5腰に手 6座る(横) 7座って手を上げる 8座って前へ 9座って伸び 10立って作業A 11立って作業B
function fig(b, pose) {
  const g = []; for (let i = 0; i < GH; i++) g.push(new Array(GW).fill('.')); const R = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && i >= 0 && i < GW) g[j][i] = c; };
  const A = (x, y, rows) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.' && g[y + j]) g[y + j][x + i] = r[i]; });
  const sit = pose >= 6 && pose <= 9, kid = b.t === 'kid', top = (sit ? (kid ? 7 : 5) : kid ? 6 : 1) + (sit ? 0 : b.sz || 0), x = 4; // 上半身の左端
  const sh = top + (kid ? 4 : 5), tw = b.t === 'fat' ? 6 : kid ? 3 : b.t === 'slim' ? 4 : 5, tl = kid ? 4 : b.pt === 14 ? 6 : 7, tx = b.t === 'fat' ? x - 1 : x;
  // 足
  const ly = sh + tl, fl = GH - ly;
  if (!sit) {
    const sk = b.l === 'skirt' || b.l === 'dress' || b.l === 'long' || b.l === 'mini', lc = b.l === 'mini' ? 'z' : sk ? 's' : 'p'; let ls;
    if (kid) ls = pose === 2 ? [[x - 1, 3], [x + 2, 3]] : pose === 3 ? [[x, 3], [x + 1, 3]] : [[x, 3], [x + 2, 3]];
    if (kid) { R(x, ly, 3, 2, 'p'); ls.forEach(q => { R(q[0], ly + 1, 1, fl - 2, 's'); R(q[0], GH - 1, 2, 1, 'k'); }); }
    else {
      if (pose === 2) { R(x, ly, 4, 2, lc); R(x - 1, ly + 2, 2, 2, lc); R(x - 2, ly + 4, 2, fl - 5, lc); R(x + 3, ly + 2, 2, 2, lc); R(x + 4, ly + 4, 2, fl - 5, lc); R(x - 3, GH - 1, 2, 1, 'k'); R(x + 4, GH - 1, 3, 1, 'k'); }
      else if (pose === 3) { R(x + 1, ly, 3, fl - 1, lc); R(x - 1, ly + 3, 2, 2, lc); R(x + 1, GH - 1, 3, 1, 'k'); }
      else if (pose === 4) { R(x, ly, 2, fl - 1, lc); R(x + 2, ly, 2, fl - 2, lc); R(x, GH - 1, 2, 1, 'k'); R(x + 3, GH - 2, 2, 1, 'k'); }
      else { R(x, ly, 2, fl - 1, lc); R(x + 2, ly, 2, fl - 1, lc); if (pose === 5) g[GH - 3][x + 1] = '.'; for (let j = ly + 2; j < GH - 1; j++) if (tw > 4) g[j][x + 2] = g[j][x + 2]; R(x, GH - 1, 2, 1, 'k'); R(x + 3, GH - 1, 2, 1, 'k'); }
      if (sk) { R(x - (b.l === 'dress' ? 1 : 0), ly - 1, b.l === 'dress' ? 6 : 4, b.l === 'dress' ? 5 : 3, b.l === 'dress' ? 'c' : 'p'); if (b.l === 'dress') R(x, ly - 1, 4, 1, 'c'); }
      if (b.t === 'coat') R(x, ly, 5, 3, 'c');
      if (b.l === 'long') { R(x - 1, ly - 1, 6, GH - 4 - ly, 'p'); R(x - 1, ly + 1, 1, GH - 6 - ly, 'z'); } if (b.l === 'mini') R(x - 1, ly - 1, 6, 3, 'p');
      if (b.l === 'wide') { if (pose === 2) { R(x - 2, ly + 2, 3, fl - 3, 'p'); R(x + 3, ly + 2, 3, fl - 3, 'p'); } else { R(x - 1, ly + 1, 3, fl - 2, 'p'); R(x + 2, ly + 1, 3, fl - 2, 'p'); } R(x + 1, ly, 2, 2, 'p'); }
      if (b.l === 'shorts') for (let j = ly + 3; j < GH - 1; j++) for (let i = 0; i < GW; i++) if (g[j][i] === 'p') g[j][i] = 's'; if (b.l === 'hem') for (let i = 0; i < GW; i++) if (g[GH - 2][i] === 'p') g[GH - 2][i] = 'w'; if (b.l === 'pants' || b.l === 'hem') { if (pose !== 2 && pose !== 3) for (let j = ly + 1; j < GH - 2; j++) if (g[j][x] === 'p') g[j][x] = 'z'; }
      if (b.pt === 17) { R(x - (pose === 2 ? 1 : 0), ly - 1, pose === 2 ? 6 : 5, fl - 1, 'c'); for (let j = ly + 1, q = 0; j < GH - 2; j++, q++) { const n = Math.min(5, 1 + (q >> 1)); for (let i = 0; i < n; i++) if ((i * 3 + j * 2) % 4 < 2) g[j][x + 4 - i] = 'x'; } }
      if (b.pt === 11) { R(x - (pose === 2 ? 1 : 0), ly - 1, pose === 2 ? 6 : 5, fl - 1, 'c'); for (let j = ly; j < GH - 2; j += 2) g[j][x + (j % 4 ? 1 : 3)] = 'x'; }
    }
  } else if (kid) { R(x, ly - 1, 4, 2, 'p'); R(x + 3, ly + 1, 1, 3, 's'); R(x + 3, ly + 4, 2, 1, 'k'); }
  else { R(x, ly - 1, 6, 2, 'p'); R(x + 4, ly + 1, 2, fl - 2, 'p'); R(x + 4, GH - 1, 3, 1, 'k'); }
  // 胴
  R(tx, sh, tw, tl, 'c'); if (!kid) { g[sh][tx] = b.t === 'fat' ? 'c' : g[sh][tx]; R(tx, sh + 1, 1, tl - 1, 'd'); }
  if (b.t === 'suit' && !kid) { g[sh][x + 3] = 'w'; g[sh + 1][x + 3] = b.h === 'cap' ? 'w' : 't'; g[sh + 2][x + 3] = 't'; }
  // 柄と重ね着
  if (b.pt) { const X1 = tx + tw, set = (i, j, c) => { if (g[j] && i >= tx && i < X1) g[j][i] = c; }; switch (b.pt) {
    case 1: for (let j = sh + 1; j < sh + tl; j += 2) for (let i = tx; i < X1; i++) set(i, j, 'x'); break; case 2: for (let j = sh; j < sh + tl; j++) for (let i = tx; i < X1; i++) if ((i + tx) % 2 === 0 && j % 2 === 0) set(i, j, 'x'); break;
    case 3: for (let j = sh + tl - 3; j < sh + tl; j++) for (let i = tx; i < X1; i++) set(i, j, 'x'); break; case 4: for (let i = tx; i < X1; i++) { set(i, sh + 2, 'x'); } break;
    case 5: for (let j = sh; j < sh + tl; j++) { set(X1 - 2, j, 'x'); if (j < sh + 3) set(X1 - 1, j, 'x'); } break; case 7: for (let j = sh + 3; j < sh + tl; j++) for (let i = tx; i < X1; i++) set(i, j, 'p'); set(tx + 1, sh, 'p'); set(tx + 1, sh + 1, 'p'); set(tx + 1, sh + 2, 'p'); break;
    case 8: for (let j = sh + 2; j < sh + tl; j++) for (let i = tx + 1; i < X1; i++) set(i, j, 'x'); set(X1 - 1, sh, 'x'); set(X1 - 1, sh + 1, 'x'); if (!sit) R(tx + 1, sh + tl, tw - 1, 3, 'x'); break; case 9: R(tx - 1, sh - 1, 2, 2, 'd'); for (let i = tx + 1; i < X1; i++) set(i, sh + tl - 2, 'd'); set(X1 - 1, sh, 'x'); break;
    case 10: for (let j = sh + 1; j < sh + tl; j += 2) for (let i = tx; i < X1; i++) set(i, j, 'd'); break; case 11: for (let i = tx; i < X1; i++) { set(i, sh + 4, 'y'); set(i, sh + 5, 'y'); } set(X1 - 1, sh, 'x'); set(X1 - 2, sh + 1, 'x'); set(tx + 1, sh + 2, 'x'); break;
    case 12: set(X1 - 2, sh + 2, 'x'); set(X1 - 1, sh + 2, 'x'); set(X1 - 2, sh + 3, 'x'); break; case 13: set(X1 - 1, sh, 'w'); set(X1 - 2, sh, 'w'); break; case 14: for (let i = tx; i < X1; i++) set(i, sh + tl - 1, 'k'); break; case 16: set(X1 - 1, sh, 'w'); set(X1 - 2, sh, 't'); set(X1 - 2, sh + 1, 't'); break; case 15: for (let j = sh; j < sh + tl; j++) set(tx + (j - sh), j, 'x'); break; } }
  if (b.pt === 17) { for (let i = tx; i < tx + tw; i++) { g[sh + 4][i] = 'y'; g[sh + 5][i] = 'y'; } for (const [i, j] of [[1, 2], [3, 6], [0, 6]]) if (g[sh + j]) g[sh + j][tx + i] = 'x'; R(tx - 2, sh + 5, 1, 2, 'y'); }
  if (b.pt === 11) { R(tx - 1, sh + 1, 2, 4, 'c'); }
  // 腕
  const ex = tx + tw;
  if (pose === 1) { R(ex - 1, sh + 2, 3, 1, 'a'); R(ex + 1, sh + 1, 1, 1, 's'); } else if (pose === 2) { R(ex, sh + 2, 1, 3, 'a'); R(ex + 1, sh + 4, 1, 1, 's'); R(tx - 1, sh + 3, 1, 2, 'a'); }
  else if (pose === 5) { R(tx - 1, sh + 2, 1, 2, 'a'); R(ex, sh + 2, 1, 2, 'a'); } else if (pose === 6 || pose === 8) { R(ex - 1, sh + 3 - (pose === 8 ? 1 : 0), 3, 1, 'a'); R(ex + 2, sh + 3 - (pose === 8 ? 1 : 0), 1, 1, 's'); }
  else if (pose === 7) { R(ex - 1, sh + 3, 2, 1, 'a'); R(ex, sh, 1, 3, 'a'); R(ex - 1, sh - 1, 2, 1, 's'); } else if (pose === 9) { R(tx - 1, sh - 3, 1, 4, 'a'); R(ex, sh - 3, 1, 4, 'a'); R(tx - 1, sh - 4, 1, 1, 's'); R(ex, sh - 4, 1, 1, 's'); }
  else if (pose === 10 || pose === 11) { R(ex - 1, sh + 2 - (pose - 10) * 2, 3, 1, 'a'); R(ex + 1, sh + 2 - (pose - 10) * 2, 1, 1, 's'); }
  else { R(ex - 1, sh + 1, 1, tl - 3, 'a'); g[sh + tl - 2][ex - 1] = 's'; }
  if (b.pt === 17) { const a = pose === 11 || pose === 7 ? -2 : 0, L = sit ? 4 : 8; R(ex - 1, sh + 2 + a, 2, L - 2, 'c'); R(ex, sh + 4 + a, 1, L - 5, 'x'); R(tx - 1, sh + 2, 1, L - 1, 'c'); R(tx - 1, sh + 5, 1, 2, 'x'); g[sh + 2 + a][ex + 1] = 's'; R(tx - 1, sh, tw + 2, 2, 'w'); R(ex - 1, sh + 2, 1, 1, 'w'); }
  // 頭
  const hd = HEAD[b.h], lean = pose === 8 ? 1 : pose === 9 ? -1 : 0; A(x + (hd[0].length > 4 || b.h === 'hat' ? -1 : 0) + lean, top, hd);
  R(tx + (tw > 5 ? 1 : 0), sh - 1, 4, 1, 'm');
  const hx = x + (hd[0].length > 4 || b.h === 'hat' ? -1 : 0) + lean, ey = top + (kid ? 2 : 2); if (b.gl) { for (let i = 0; i < 3; i++) { const o = hx + hd[0].length - 1 - i; if (g[ey][o] === 's' && i < 2) { g[ey][o] = 'k'; break; } } } if (b.bd) { const w = hd[4] ? hx + hd[4].lastIndexOf('s') : 0; if (hd[4]) { g[top + 4][w] = 'h'; g[top + 4][w - 1] = 'h'; } }
  // 持ちもの
  if (!sit) {
    if (b.it === 'case') { const y = sh + tl; R(ex - (pose === 2 ? 0 : 1), y - 1, 2, 1, 'd'); R(ex - (pose === 2 ? 1 : 2), y, 4, 4, 'b'); } if (b.it === 'bag') { R(tx - 1, sh + 3, 2, 4, 'b'); } if (b.it === 'paper' && pose !== 1) { R(ex, sh + 2, 2, 3, 'w'); }
    if (b.it === 'ran') { R(tx - 3, sh, 3, 5, 'b'); R(tx - 3, sh + 2, 3, 1, 'k'); } if (b.it === 'back') { R(tx - 2, sh + 1, 2, 5, 'b'); } if (b.it === 'tote') { R(tx - 1, sh + 3, 1, 3, 'b'); R(tx - 2, sh + 5, 3, 4, 'b'); } if (b.it === 'shop') { R(ex - 1, sh + tl - 1, 1, 2, 'w'); R(ex - 1, sh + tl + 1, 3, 4, 'y'); } if (b.it === 'sho') { R(tx, sh + 1, 1, 1, 'b'); R(tx + 1, sh + 2, 1, 1, 'b'); R(tx + 2, sh + 3, 1, 1, 'b'); R(tx + 2, sh + 4, 3, 3, 'b'); }
    if (b.it === 'mop') { R(ex + 2, sh - 2, 1, 14, 'k'); R(ex + 1, GH - 2, 3, 2, 'w'); } if (b.it === 'box') { R(ex, sh, 5, 5, 'b'); } if (b.it === 'belt') { R(tx, ly - 1, tw, 1, 'k'); }
  }
  return g.map(r => r.join(''));
}
const CODE = { h: 1, s: 2, c: 3, d: 4, p: 5, k: 6, b: 7, w: 8, a: 9, m: 10, t: 11, x: 12, y: 13, z: 14 };
// 姿は使うときに作って覚えておく
const SPR = [], pose1 = (b, i) => { const g = fig(b, i), pix = [], m = []; g.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') { pix.push(x - 6, y - GH, CODE[r[x]]); m.push(5 - x, y - GH, CODE[r[x]]); } }); return [Int8Array.from(pix), Int8Array.from(m)]; };
const reg = new Map(), addBody = b => { const k = [b.h, b.t, b.l, b.it, b.pt, b.sz, b.gl, b.bd].join(); if (reg.has(k)) return reg.get(k); const o = [], id = SPR.length; for (let i = 0; i < 12; i++) Object.defineProperty(o, i, { configurable: true, enumerable: true, get() { const v = pose1(b, i); Object.defineProperty(o, i, { value: v, enumerable: true }); return v; } }); o.length = 12; SPR.push(o); if (id >= BODY.length) BODY.push(b); reg.set(k, id); return id; };
BODY.slice().forEach(addBody);
const HAIR = ['#1c1610', '#2a1c14', '#120f12', '#4a3020', '#3a3838', '#6a4a28'].map(C), SKIN = ['#f0bc94', '#e4a87e', '#f6caa6', '#cf9068'].map(C);
const TOPS = ['#2f7d46', '#c23a3a', '#2f55b4', '#e2c22e', '#e9e4da', '#d87aa0', '#3f9aa8', '#d9803a', '#7a58a8', '#8a9a3a', '#5a6a88', '#b04a6a'].map(C), PANT = ['#2c3450', '#3a3a3a', '#5a4632', '#26405a', '#6a6258'].map(C), BAGC = ['#5a3a22', '#7a2a2a', '#30343c', '#a07a3a'].map(C);
const BLK = C('#0c0a0e');
const SUIT = ['#2a3358', '#3a3c44', '#23262e', '#4a4038', '#34465e', '#50545e'].map(C), COAT = ['#7a5a3a', '#3a3e4a', '#8a3a3a', '#4a5a42', '#b09060', '#5a4a6a'].map(C), SCARF = ['#e04a4a', '#f0e0c0', '#4a8ac0', '#e8b040', '#6aa05a', '#d880a8'].map(C), TIE = ['#c03a3a', '#3a6ab0', '#c8a030', '#5a8a5a'].map(C);
function palOf(p, sea) { if (p.fit) return WEAR.pal(p, sea); const l = p.look || 0, sk = SKIN[(l >> 5) % 4], bd = BODY[p.body != null ? p.body : bodyOf(p)], su = (p.kind === 'worker' || p.suit) && bd.t !== 'slim' && bd.t !== 'kid'; let t = su ? SUIT[l % 6] : TOPS[l % 12], q = PANT[(l >> 4) % 5], b = BAGC[(l >> 7) % 4]; if (p.kind === 'cleaner') { t = C('#7ac0d8'); q = C('#e8eef0'); b = C('#f0f4f4'); } else if (p.kind === 'guard') { t = C('#26407c'); q = C('#1c2a50'); b = C('#1a2a58'); } if (p.box) b = C('#c89a5a'); if (su) q = mix(t, BLK, .15); let a = mix(t, BLK, .3), m = sk; if (sea === 1) { a = sk; if (su) t = C('#eef2f6'); } if (sea === 3 && p.kind !== 'cleaner' && p.kind !== 'guard') { t = COAT[(l >> 2) % 6]; a = mix(t, BLK, .3); m = SCARF[(l >> 4) % 6]; } return [0, HAIR[(l >> 3) % 6], sk, t, mix(t, BLK, sea === 1 && su ? .12 : .3), q, C('#1a1412'), b, C('#f4f2ea'), a, m, su ? TIE[(l >> 3) % 4] : C('#f4f2ea')]; }
// ---------- 着るもの ----------
// 髪・肌・めがね・背の高さ・差し色は、着替えても変わらない。仕事着、部屋着、休みの服をひとり分ずつ持つ
const cs = a => a.split(' ').map(h => C('#' + h));
const W_TOP = cs('2f7d46 c23a3a 2f55b4 e2c22e f0ece0 d87aa0 3f9aa8 d9803a 7a58a8 8a9a3a 5a6a88 b04a6a f4b8c0 a8d0e4 b8d8a8 f0d890 c8b0e0 2a3a5a 3a3a40 7a4a2e 1f6a6a 9a2a4a e86a4a 4aa0d8 d8c8a8 6a8a6a c89a40 8a8a92 f4f4f0 502a5a'), W_PANT = cs('2c3450 3a3a3a 5a4632 26405a 6a6258 3f5f8f 8aa4c0 b8a07a 4a5a42 7a3a3a 20242c d8ccb4 5a4a6a 8a6a4a'), W_SUIT = cs('2a3358 3a3c44 23262e 4a4038 34465e 50545e 1f3a4a 5a5048 6a6e78'), W_SHOE = cs('1a1412 1a1412 3a2418 6a4428 e8e4dc c83a3a 2a4a8a 8a8a8a'), W_BAG = cs('5a3a22 7a2a2a 30343c a07a3a 2a5a4a e0a030 3a5aa0 d86a8a c8b89a 7a4a8a'), W_HAIR = cs('1c1610 2a1c14 120f12 4a3020 3a3838 6a4a28 1c1610 2a1c14 8a5a30 b8863a 5a2a20 7a7672'), W_COAT = cs('7a5a3a 3a3e4a 8a3a3a 4a5a42 b09060 5a4a6a d8ccb8 2a3a5a 1f2228 c8783a 6a8aa0 9a4a5a e0d8cc 40605a 8a8a90 b03a2a'), W_SC = cs('e04a4a f0e0c0 4a8ac0 e8b040 6aa05a d880a8 7a5ab0 f4f4f0 2a6a5a e8783a'), W_TIE = cs('c03a3a 3a6ab0 c8a030 5a8a5a 7a3a6a 2a2a3a d87a3a');
const HM = ['man', 'man', 'part', 'part', 'short', 'short', 'spike', 'thin', 'perm', 'bald', 'man', 'part'], HF = ['bob', 'bob', 'long', 'long', 'bun', 'tail', 'bang', 'half', 'high', 'braid', 'perm', 'short', 'twin'];
const pickOf = seed => { let s = (seed * 9301 + 49297) % 233280 + 7; return a => { s = (s * 48271 + 11) % 2147483647; return typeof a === 'number' ? s % a : a[s % a.length]; }; };
const WEAR = {
  make(p, lv) { // lv=会社の雰囲気 0かたい 1ふつう 2自由
    const o = BODY[p.body != null ? p.body : 1], R = pickOf((p.look || 0) * 17 + p.id * 101 + 3), kid = !!p.kid, f = /bob|long|bun|tail/.test(o.h), old = !!p.old || o.h === 'hat' || p.h === 'old';
    const hd = kid ? R(['kid', 'kid', 'kid2', 'kid3', 'kid4']) : p.main ? o.h : f ? R(HF) : R(HM), w = p.w = { fe: f ? 1 : 0, hair: old ? C(['#c8c4c0', '#a8a4a0', '#e0dcd8'][R(3)]) : p.main && p.look != null ? HAIR[(p.look >> 3) % 6] : W_HAIR[R(12)], skin: SKIN[R(4)], sz: kid ? 0 : [0, 0, 0, 1, 1, 2][R(6)], gl: R(100) < (kid ? 8 : 24) ? 1 : 0, bd: !f && !kid && R(100) < 9 ? 1 : 0, sc: W_SC[R(10)], coat: W_COAT[R(16)], cx: R(4), bag: W_BAG[R(10)], ac: W_SC[R(10)], hd }, B = (t, l, it, pt, h) => addBody({ h: h || hd, t, l, it, pt: pt || 0, sz: w.sz, gl: w.gl, bd: w.bd });
    const top = () => W_TOP[R(30)], pant = () => W_PANT[R(14)], tw = o.t === 'fat' || !f && R(9) === 0 ? 'fat' : f ? 'slim' : 'plain', sh = () => W_SHOE[R(8)], blk = W_SHOE[R(3)], other = c => { let x = top(); if (x === c) x = C('#f4f4f0'); return x; };
    const set = (b, t, x, q, k, y, tie) => ({ b, b0: addBody(Object.assign({}, BODY[b], { it: undefined })), t, x, q, k: k || blk, y: y || w.ac, tie: tie || C('#f4f2ea') });
    // 仕事着
    const work = () => { const L = lv == null ? 1 : lv, n = R(100); if (L === 0 && n < 78 || L === 1 && n < 42 || L === 2 && n < 8 || p.suit && n < 70) { const s = W_SUIT[R(9)], k = !f && n % 3 ? W_TIE[R(7)] : C('#f4f2ea'); return f ? set(B('slim', R(['skirt', 'pants', 'pants', 'wide']), R(['bag', 'tote', 'case']), 13), s, s, R(3) ? mix(s, BLK, .12) : pant()) : set(B(tw === 'fat' ? 'fat' : 'suit', 'pants', R(['case', 'case', 'back', 'paper', undefined]), tw === 'fat' ? 13 : 0), s, s, mix(s, BLK, .15), blk, null, k); }
      const t = L === 2 ? top() : W_TOP[R([4, 28, 13, 24, 10, 17, 18, 12, 14, 27, 4, 28])], it = R(L === 2 ? ['back', 'tote', 'sho', undefined, 'back'] : ['bag', 'tote', 'back', 'case', undefined]), pt = R(L === 2 ? [9, 9, 12, 1, 3, 5, 0, 7, 15, 4] : [5, 5, 13, 13, 6, 14, 0, 2]); return set(B(f ? 'slim' : tw, f ? R(['skirt', 'long', 'wide', 'pants', 'mini', 'hem']) : R(L === 2 ? ['hem', 'pants', 'wide', 'hem'] : ['pants', 'pants', 'hem']), it, pt), t, pt === 6 || pt === 13 || pt === 5 ? C('#f4f4f0') : other(t), pant(), L === 2 ? sh() : blk); };
    // 休みの服
    const off = () => { const t = top(), y = w.ac, hat = R(100), h = kid ? hd : hat < 7 ? 'capy' : hat < 11 && f ? 'beret' : hat < 14 ? 'phone' : hat < 17 ? 'knit' : hd; if (kid) return set(B('kid', 'kid', undefined, R([0, 1, 3, 4, 2])), t, other(t), pant(), sh(), y); return set(B(f ? R(['slim', 'slim', 'plain']) : tw, f ? R(['dress', 'long', 'mini', 'wide', 'hem', 'skirt', 'shorts', 'dress']) : R(['hem', 'hem', 'pants', 'wide', 'shorts']), R(['tote', 'back', 'sho', 'bag', undefined, undefined, 'shop']), R([1, 1, 2, 3, 4, 5, 7, 9, 9, 12, 15, 0, 10]), h), t, other(t), pant(), sh(), y); };
    // 部屋着
    const home = () => { const t = R(3) ? mix(top(), C('#f4f0e8'), .35) : top(); return kid ? set(B('kid', 'kid', undefined, R([2, 1, 0])), t, other(t), mix(pant(), C('#f4f0e8'), .3)) : set(B(f ? R(['slim', 'plain']) : tw, R(['wide', 'wide', 'pants', 'shorts']), undefined, R([9, 2, 1, 0, 9, 4])), t, mix(t, C('#ffffff'), .45), R(2) ? mix(t, BLK, .12) : pant(), C('#e8e0d0')); };
    // はれの日の着物・ゆかた
    const fest = () => { if (kid) { const t = R(cs('d8405a e87a9a f0b0c0 c83a3a 3a5aa8 2a3a6a 3a7a5a 7a4a9a')); return set(B('kid', 'kid', undefined, 11, hd), t, R(cs('f4f0e8 f0c040 f8d8e0 8ac0e0')), t, C('#8a5a32'), R(cs('d8453a f0c040 4a7ab0 f4f0e8'))); } const t = R(cs('2a3a6a f4f0e8 b83a4a 3a6a5a e8b8c8 5a3a6a 2a2a34 d8a84a')); return set(B(f ? 'slim' : 'plain', 'pants', f ? 'sho' : undefined, 11, f ? R(['bun', 'high', 'half']) : hd), t, R(cs('f4f0e8 f0c040 e07a8a 8ac0e0')), t, C('#8a5a32'), R(cs('d8453a f0c040 4a7ab0 f4f0e8'))); };
    if (p.tod) w.sz = 2; else if (p.en) w.sz = 1;
    w.work = kid || old && !p.work ? off() : work(); w.off = off(); w.home = home(); w.fest = fest(); if (p.kl) { const gy = C(['#c8383a', '#2a4a9a', '#2f7d46', '#26346a'][p.kl.v % 4]); w.sch = kid ? Object.assign(set(B('kid', 'kid', 'ran', R([0, 1, 3, 4, 2])), top(), C('#f4f4f0'), pant(), sh()), { bag: C(['#c22a2a', '#20242c', '#7a4a2a', '#e880a8', '#2a5a9a', '#7ab8d8', '#20242c', '#c22a2a'][p.id % 8]) }) : (w.sz = 2, set(B(f ? 'slim' : 'suit', f ? 'skirt' : 'pants', 'back', f ? 13 : 0), C('#26305a'), C('#26305a'), f ? C('#4a5470') : C('#5a606c'), blk, null, f ? C('#c23a3a') : C('#2a6a5a'))); w.pe = kid ? set(B('kid', 'kid', undefined, 0), C('#f6f6f2'), gy, gy, W_SHOE[4]) : set(B(f ? 'slim' : 'plain', 'shorts', undefined, 0), C('#f6f6f2'), gy, gy, W_SHOE[4]); } 
    if (p.en) { const v = p.en.v, c = C(root.EN.HAT[v]); if (v < 3) w.enh = set(B('kid', 'kid', undefined, BODY[w.off.b].pt, 'enb'), w.off.t, w.off.x, w.off.q, w.off.k, c); else { const s = C('#8cc4ea'), n = C('#2a3a6a'), k = C('#f0ece4'); w.ens = set(B('kid', 'kid', undefined, 12), s, C('#ffffff'), n, k); w.enh = set(B('kid', 'kid', undefined, 0, 'enk'), s, C('#d8483a'), n, k, c); w.enk = Object.assign(set(B('kid', 'kid', 'sho', 0, 'enk'), s, C('#d8483a'), n, k, c), { bag: C('#f0c030') }); } }
    if (p.kind === 'ens') w.work = set(B(f ? 'slim' : tw, R(['pants', 'hem', 'pants']), undefined, 8), top(), C(R(['#f8b8c4', '#a8d8b0', '#f8dc88', '#a8cef0', '#f4c0a0'])), pant(), sh());
    WEAR.put(p, 'off'); return w; },
  put(p, k) { if (p.fit === k) return; p.fit = k; p.body = p.w[k].b; p.b0 = p.w[k].b0; p._s = -1; p._h = null; },
  pal(p, sea) { const w = p.w, o = w[p.fit], fest = p.fit === 'fest'; let t = o.t, a = mix(t, BLK, .26), m = w.skin, x = o.x, d = mix(t, BLK, .24), q = o.q; const suit = p.fit === 'work' && W_SUIT.includes(o.t) || p.fit === 'sch' && !p.kid; if (sea === 1 && !fest && !o.uni) { a = w.skin; if (suit) { t = C('#eef2f6'); d = C('#ccd4dc'); x = t; } } if (sea === 0 && !suit && !o.hare) { t = mix(t, C('#ffffff'), .12); } if (sea === 3 && !fest && p.fit !== 'pe' && !o.hare) { t = w.coat; d = mix(t, BLK, .26); a = mix(t, BLK, .16); m = w.sc; x = [d, mix(t, C('#ffffff'), .3), w.sc, t][w.cx]; } if (BODY[o.b].pt === 6 && sea !== 3) a = x; if (o.sl && sea !== 3) a = sea === 2 && o.sl2 ? mix(o.sl2, BLK, .12) : o.sl; return [0, w.hair, w.skin, t, d, q, o.k, o.bag || w.bag, C('#f4f2ea'), a, m, sea === 3 ? t : o.tie, x, o.y, mix(q, BLK, .22), 0]; },
};
const SIL = [0, 0, 0].map(() => null); const flat = h => new Array(16).fill(C(h));
SIL[0] = flat('#100c10'); SIL[1] = flat('#f070a0'); SIL[2] = flat('#e02020');
const bodyOf = p => p.kind === 'cleaner' ? CLEAN : p.kind === 'guard' ? GUARD : p.box ? MOVER : p.kid ? KID : (p.look >> 6) % 10;

// ---------- 部屋(高さ24ドット) ----------
const RH = 24;
function desk(q, x, c) { q.r(x, 15, 11, 2, c || '#a8713e').r(x, 17, 1, 7, '#5a3a20').r(x + 10, 17, 1, 7, '#5a3a20').r(x + 7, 17, 3, 5, '#7c5230').p(x + 8, 19, '#d8b070'); }
function crt(q, x, y) { q.r(x, y, 5, 5, '#d6d0bc').r(x, y + 1, 1, 3, '#2a6a78').r(x + 1, y + 5, 3, 1, '#9a947e').r(x + 4, y, 1, 5, '#a8a290'); }
function plant(q, x, y) { q.r(x + 1, y + 7, 4, 4, '#b4552e').r(x + 1, y + 7, 4, 1, '#d87a48').a(x, y, ['..g.g.', 'g.gGg.', '.gGgg.', 'ggGgGg', '.gGGg.', 'g.Gg.g', '..G...'], { g: '#3f9a42', G: '#226a30' }); }
function win(q, x, y, w, h) { q.r(x, y, w, h, '#e6e2d6').r(x + 1, y + 1, w - 2, h - 2, '#9cd0ea').r(x + 1, y + 1, w - 2, 2, '#c4e6f4'); for (let i = x + 8; i < x + w - 3; i += 8) q.r(i, y, 1, h, '#e6e2d6'); }
function frame(q, x, y, w, h, c1, c2) { q.r(x, y, w, h, '#6a4a2a').r(x + 1, y + 1, w - 2, h - 2, c1).r(x + 1, y + (h >> 1), w - 2, (h >> 1) - 1, c2); }
function shelf(q, x, y, w, h, k) { q.r(x, y, w, h, '#7a5636').r(x + 1, y + 1, w - 2, h - 1, '#4c3420'); const cs = ['#c84a3a', '#3a6ab4', '#e0c050', '#4a9a5a', '#d8d0c0', '#9a4a8a']; for (let j = y + 1; j < y + h - 3; j += 5) { for (let i = x + 1; i < x + w - 1; i++) if ((i * 7 + j * 3 + k) % 9) q.r(i, j + ((i * 5 + k) % 3 ? 0 : 1), 1, 4 - ((i * 5 + k) % 3 ? 0 : 1), cs[(i * 3 + j + k) % 6 | 0]); q.r(x, j + 4, w, 1, '#7a5636'); } }
const floorB = (q, c, c2) => { q.r(0, RH - 1, q.w, 1, c); if (c2) for (let i = 0; i < q.w; i += 4) q.p(i, RH - 1, c2); };
const ROOM = {
  // 会議室。長い机と、壁の大きな画面
  meet(w) { const q = P(w, RH); q.r(0, 0, w, RH, '#d4d8d4').r(0, 0, w, 1, '#f4f0e2').r(0, 17, w, 6, '#a4b0ac'); floorB(q, '#5a6670'); win(q, 4, 4, 34, 8); q.r(47, 2, 22, 11, '#30343c').r(48, 3, 20, 9, '#8a949c').r(7, 14, 38, 2, '#c08a54').r(7, 14, 38, 1, '#dcaa74').r(10, 16, 2, 7, '#6a4a34').r(40, 16, 2, 7, '#6a4a34').r(12, 17, 28, 4, '#8f9c98'); for (let i = 0; i < 4; i++) q.r(10 + i * 9, 13, 5, 1, '#f4f4f0').p(16 + i * 9, 13, '#c84a3a'); return q; },
  office(w, v) { if (v === 59) return ROOM.meet(w); const q = P(w, RH), wall = ['#dcd6c2', '#c8d6d8', '#dccfc0', '#d0d8c0'][v % 4]; q.r(0, 0, w, RH, wall).r(0, 0, w, 1, '#f4f0e2').r(0, 17, w, 6, C(['#b8b09a', '#a0b4b8', '#b8a898', '#a8b498'][v % 4])); floorB(q, '#6a7a88'); for (const x of [14, 38]) q.r(x, 0, 14, 1, '#ffffff');
    if (v % 3 === 0) { win(q, 4, 4, 26, 9); q.r(42, 4, 15, 9, '#f4f4f0').r(42, 4, 15, 1, '#8a8a88').r(44, 7, 7, 1, '#c84a3a').r(44, 9, 10, 1, '#4a6ab0').r(44, 11, 5, 1, '#4a9a5a'); shelf(q, 61, 3, 9, 20, v); }
    else if (v % 3 === 1) { shelf(q, 2, 3, 10, 20, v); win(q, 16, 4, 34, 9); plant(q, 64, 12); q.r(55, 4, 6, 6, '#f8f8f4').r(56, 5, 4, 4, '#dfe8f0').p(58, 6, '#c02020').p(58, 7, '#202020'); }
    else { frame(q, 5, 5, 11, 7, '#8ac0e0', '#4a8a4a'); win(q, 22, 4, 26, 9); q.r(52, 4, 16, 11, '#b8c0c4').r(53, 5, 14, 3, '#7a868c').r(54, 9, 5, 5, '#7a868c').r(61, 9, 5, 5, '#7a868c'); }
    for (const x of [12, 47]) { desk(q, x, v % 2 ? '#9a9a94' : '#b07a48'); q.r(x + 1, 11, 4, 4, '#d6d0bc').r(x, 12, 1, 2, '#6ac0d0').r(x + 6, 11, 4, 4, '#c8c2ae').r(x + 10, 12, 1, 2, '#6ac0d0').r(x + 5, 13, 1, 2, '#f4f4f0'); } return q; },
  food(w, v) { const q = P(w, RH), k = [0, 1, 2, 3, 0, 1, 1, 3, 1][v % 9], A = [['#f2b48c', '#c8302a', '#ffe070'], ['#e8dcc0', '#2f6a4a', '#f4ecd0'], ['#d8b888', '#8a3a20', '#ffd040'], ['#f0d8c8', '#a85a2a', '#fff0d0'], ['#f2b48c', '#c8302a', '#ffe070'], ['#f0d4b0', '#b8281e', '#ffe060'], ['#e4d4b4', '#5a3a7a', '#f8f0dc'], ['#e8ecd8', '#2f7a4a', '#f8f8f0'], ['#ecdcb8', '#8a4a28', '#fff4d8']][v % 9];
    q.r(0, 0, w, RH, A[0]).r(0, 16, w, 7, mix(C(A[0]), C(A[1]), .35)); floorB(q, '#5a3a28', '#7a5a40'); q.r(0, 0, 58, 4, A[1]); for (let i = 3; i < 54; i += 6) q.r(i, 1, 3, 2, A[2]); // 看板のでこぼこ
    q.r(3, 6, 50, 6, '#f4f0e0').r(4, 7, 48, 4, '#b8c4b0'); for (let i = 6; i < 50; i += 7) q.r(i, 8, 4, 2, ['#c84a2a', '#e0b040', '#4a8a4a'][(i + v) % 3]); // 厨房
    q.r(2, 13, 54, 2, '#e8c890').r(2, 15, 54, 8, A[1]); for (let i = 4; i < 56; i += 9) q.r(i, 17, 5, 4, mix(C(A[1]), C(A[2]), .35));
    for (let i = 8; i < 56; i += 9) q.r(i, 18, 4, 1, '#f0e8d8').r(i + 1, 19, 2, 4, '#9a9a9a');
    for (let t = 0; t < 3; t++) { const x = 66 + t * 20; q.r(x + 6, 15, 8, 1, '#f4ead0').r(x + 9, 16, 2, 7, '#7a6a5a').r(x, 17, 4, 1, A[1]).r(x + 1, 18, 2, 5, '#6a4a3a').r(x + 16, 17, 4, 1, A[1]).r(x + 17, 18, 2, 5, '#6a4a3a'); q.r(x + 8, 0, 1, 4, '#5a4a3a').r(x + 5, 4, 7, 2, A[2]); if (t < 2) frame(q, x + 14, 5, 9, 6, ['#e07040', '#e0c060'][t], ['#f0d080', '#6a9a50'][t]); }
    if (k === 2) for (let i = 62; i < w; i += 22) q.r(i, 1, 4, 5, '#d83020').r(i, 3, 4, 1, '#ff9060'); return q; },
  condo(w, v) { const q = P(w, RH), a = [['#e4d2b0', '#b8c8a8'], ['#d4dce0', '#e0c8b8'], ['#e8dcc0', '#c0b0c8']][v % 3]; q.r(0, 0, 84, RH, a[0]).r(84, 0, w - 84, RH, a[1]).r(83, 0, 2, RH, '#8a6a4a'); floorB(q, '#9a6a3a', '#7a4e28');
    win(q, 6, 3, 20, 10); q.r(4, 2, 3, 13, '#c86a5a').r(25, 2, 3, 13, '#c86a5a').r(3, 2, 26, 1, '#7a4a2a'); // 居間
    q.r(30, 13, 24, 4, '#b04a3a').r(30, 17, 24, 4, '#8a342a').r(28, 14, 3, 8, '#9a3e30').r(53, 14, 3, 8, '#9a3e30').r(30, 21, 2, 2, '#4a2a1a').r(52, 21, 2, 2, '#4a2a1a'); frame(q, 34, 4, 14, 7, '#f0c070', '#5a8ab0');
    q.r(6, 16, 14, 7, '#6a4a32').r(8, 9, 10, 7, '#2a2a2e').r(9, 10, 8, 5, '#5a8a9a'); plant(q, 21, 12); q.r(58, 7, 1, 15, '#8a7a50').r(56, 4, 5, 4, '#f8e8a0').r(57, 22, 3, 1, '#6a5a3a');
    q.r(63, 2, 20, 6, '#c89a62').r(63, 2, 20, 1, '#a87a48').r(72, 2, 1, 6, '#a87a48').r(63, 14, 14, 9, '#e8e4d8').r(63, 13, 14, 1, '#b0aca0').r(66, 16, 4, 4, '#4a4a4a').r(78, 9, 5, 14, '#f0f0ec').r(78, 14, 5, 1, '#b0b0ac'); // 台所
    q.r(90, 16, 26, 4, '#e8e0f0').r(90, 14, 7, 3, '#ffffff').r(97, 15, 19, 4, ['#5a7ac0', '#c07a8a', '#6a9a6a'][v % 3]).r(88, 11, 2, 12, '#7a5230').r(116, 14, 2, 9, '#7a5230').r(90, 20, 26, 1, '#7a5230'); win(q, 96, 3, 14, 8); q.r(120, 6, 7, 17, '#8a5a32').r(120, 14, 7, 1, '#6a4222').p(123, 11, '#e0c060').p(123, 17, '#e0c060'); return q; },
  single(w, v) { const q = P(w, RH), a = ['#e0d0b8', '#c8d0c0', '#d8c4c0'][v % 3]; q.r(0, 0, w, RH, a).r(0, 0, w, 1, '#f8f0dc'); floorB(q, '#7a3a3a', '#5a2a2a'); q.r(3, 16, 18, 4, '#f0ece4').r(3, 14, 5, 3, '#ffffff').r(8, 15, 13, 4, ['#4a6a9a', '#9a4a4a', '#4a8a6a'][v % 3]).r(2, 11, 1, 12, '#6a4428').r(3, 20, 18, 1, '#6a4428').r(20, 18, 1, 5, '#6a4428'); frame(q, 7, 4, 9, 6, '#e8c890', '#7aa0b0'); q.r(24, 15, 6, 8, '#7a5230').r(25, 9, 4, 3, '#f8e8a0').r(26, 12, 2, 3, '#a08a5a').r(31, 0, 1, RH, '#6a5a4a'); return q; },
  twin(w, v) { const q = P(w, RH); q.b(ROOM.single(32, v), 0, 0).r(30, 0, 18, RH, ['#e0d0b8', '#c8d0c0', '#d8c4c0'][v % 3]).r(30, 0, 18, 1, '#f8f0dc').r(30, 16, 15, 4, '#f0ece4').r(30, 14, 4, 3, '#ffffff').r(34, 15, 11, 4, ['#4a6a9a', '#9a4a4a', '#4a8a6a'][v % 3]).r(30, 20, 15, 1, '#6a4428').r(44, 18, 1, 5, '#6a4428').r(30, 23, 18, 1, '#7a3a3a').r(47, 0, 1, RH, '#6a5a4a'); win(q, 34, 3, 11, 8); return q; },
  shop(w, v) { const q = P(w, RH), k = v % 5, a = [['#f4e4ec', '#c04a7a'], ['#e4ecf4', '#3a6ab0'], ['#f0ecd8', '#6a8a3a'], ['#f4ecd8', '#b07a2a'], ['#e8e4f0', '#6a4a9a']][k]; q.r(0, 0, w, RH, a[0]).r(0, 0, w, 4, a[1]); floorB(q, '#b8b0a0', '#8a8274'); for (let i = 6; i < w - 8; i += 7) q.r(i, 1, 4, 2, '#fff8e0');
    if (k === 0) { for (let i = 6; i < 50; i += 5) q.r(i, 8, 4, 8, ['#d85a6a', '#5a8ac0', '#e8c050', '#7ab070', '#f0f0f0'][(i + v) % 5]).p(i + 1, 7, '#6a6a6a'); q.r(4, 6, 48, 1, '#9a9a9a').r(4, 6, 1, 17, '#9a9a9a').r(51, 6, 1, 17, '#9a9a9a'); q.r(58, 7, 7, 15, '#a8d0e0').r(57, 6, 9, 1, '#8a6a4a'); }
    else if (k === 1) { for (let j = 0; j < 2; j++) for (let i = 5; i < 50; i += 9) q.r(i, 6 + j * 8, 7, 6, '#3a3a40').r(i + 1, 7 + j * 8, 5, 4, ['#5ab0d0', '#d07a5a', '#7ad080', '#d0c05a'][(i + j + v) % 4]); q.r(3, 13, 50, 1, '#8a94a0').r(3, 21, 50, 1, '#8a94a0'); }
    else if (k === 2) { for (let i = 4; i < 54; i += 8) plant(q, i, 11 - (i % 3)); q.r(3, 21, 54, 2, '#8a6a42').a(60, 9, ['.r.y.r', 'rrryyr', '.rgyg.', '..ggg.', '.bbbb.', '.bbbb.'], { r: '#e04a5a', y: '#f0d040', g: '#3a8a40', b: '#6a9ac0' }); }
    else if (k === 3) shelf(q, 3, 6, 52, 17, v); else { for (let i = 4; i < 54; i += 10) q.r(i, 12, 8, 3, '#e8f4f8').r(i + 1, 15, 6, 8, '#b8a8c8').p(i + 2, 12, '#f0c040').p(i + 5, 12, '#e05a7a'); frame(q, 18, 6, 16, 5, '#f0e8f8', '#d0c0e0'); }
    q.r(w - 26, 14, 14, 9, '#b88a5a').r(w - 27, 13, 16, 1, '#e8d0a0').r(w - 17, 9, 5, 4, '#9a9a94').r(w - 9, 5, 8, 18, '#cfe4ea').r(w - 9, 5, 1, 18, '#8a9aa0').r(w - 1, 5, 1, 18, '#8a9aa0'); return q; },
  rest(w, v) { const q = P(w, RH), a = [['#7a2f2a', '#e8c890'], ['#2f3f5a', '#c8d8e8'], ['#4a3a2a', '#f0d8a0']][v % 3]; q.r(0, 0, w, RH, a[0]).r(0, 12, w, 11, mix(C(a[0]), BLK, .35)).r(0, 11, w, 1, a[1]); floorB(q, '#3a2418', '#5a3a28'); for (let i = 22; i < w; i += 28) q.r(i, 0, 1, 4, '#c0a060').r(i - 3, 4, 7, 2, '#ffe8a0').r(i - 2, 6, 5, 1, '#fff8d8'); for (let i = 40; i < w - 20; i += 56) frame(q, i, 3, 13, 7, '#c89a5a', '#4a6a8a');
    for (let t = 0; t < 6; t++) { const x = 6 + t * 24; q.r(x + 5, 15, 10, 2, '#fbf6ea').r(x + 6, 17, 8, 2, '#e8dfc8').r(x + 9, 19, 2, 4, '#6a4a2a').r(x + 9, 11, 1, 3, '#f8f0d0').p(x + 9, 10, '#ffb040').r(x, 16, 1, 7, a[1]).r(x, 18, 4, 1, a[1]).r(x + 19, 16, 1, 7, a[1]).r(x + 16, 18, 4, 1, a[1]); }
    q.r(154, 13, 34, 2, '#d8b070').r(154, 15, 34, 8, '#5a3420'); for (let i = 156; i < 186; i += 4) q.r(i, 5, 2, 5, ['#4a8a5a', '#c8a040', '#9a3a3a', '#d8e0e8'][(i >> 2) % 4]); q.r(154, 10, 34, 1, '#8a6a42'); return q; },
  clean(w, v) { const q = P(w, RH); q.r(0, 0, w, RH, '#c8d8d4').r(0, 16, w, 7, '#a8bcb8'); floorB(q, '#7a8a88'); shelf(q, 3, 3, 26, 20, 1); for (let i = 4; i < 28; i += 6) q.r(i, 4, 5, 4, '#f8fafa').r(i, 9, 5, 4, '#e8f0f4'); for (let i = 0; i < 3; i++) q.r(34 + i * 14, 11, 12, 12, '#eef2f2').r(36 + i * 14, 14, 8, 7, '#8ab0c0').r(38 + i * 14, 16, 4, 3, '#d8e8f0').r(35 + i * 14, 12, 3, 1, '#c84a4a'); q.r(80, 15, 20, 1, '#b08a5a').r(81, 16, 1, 7, '#8a6a42').r(98, 16, 1, 7, '#8a6a42').r(104, 6, 1, 17, '#c0a060').r(103, 20, 3, 3, '#e8e8e0').r(109, 9, 1, 14, '#c0a060').r(108, 20, 3, 3, '#e8c860').r(112, 17, 6, 6, '#e0b030'); return q; },
  guard(w, v) { const q = P(w, RH); q.r(0, 0, w, RH, '#aab4c0').r(0, 15, w, 8, '#8a96a6'); floorB(q, '#4a5460'); q.r(6, 3, 52, 12, '#3a4250'); for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) q.r(8 + i * 8, 4 + j * 5, 7, 4, ['#5a9a8a', '#4a7a9a', '#6a8a6a'][(i + j) % 3]).p(10 + i * 8, 6 + j * 5, '#d0f0e0'); q.r(6, 16, 52, 2, '#c8ccd4').r(6, 18, 52, 5, '#5a6474'); for (let i = 66; i < 90; i += 8) q.r(i, 4, 7, 19, '#7a8898').r(i + 1, 6, 5, 1, '#5a6878').p(i + 5, 13, '#e0d080'); q.r(98, 5, 14, 9, '#f4f0e0').r(100, 7, 6, 1, '#c84a3a').r(100, 9, 9, 1, '#5a6a8a').r(100, 11, 5, 1, '#5a6a8a').r(116, 4, 6, 3, '#c02828').r(118, 7, 2, 12, '#c02828'); return q; },
};
// 夜の姿。閉まった店はシャッターと看板
const SIGN = [['バーガー', '#ffd84a', '#7a2018'], ['うどん', '#f4f0e0', '#1f4a6a'], ['焼きとり', '#ffb040', '#5a1a10'], ['パンや', '#fff0c8', '#7a4a20']];
const FONT = { // 6×7 の自作文字
  バ: ['....##', '.#..##', '.#..#.', '.#..#.', '#...#.', '#....#', '#....#'], ガ: ['..#.##', '######', '..#..#', '..#..#', '.#...#', '.#..#.', '#..##.'], カ: ['..#...', '######', '..#..#', '..#..#', '.#...#', '.#..#.', '#..##.'], レ: ['#.....', '#.....', '#....#', '#...#.', '#..#..', '#.#...', '##....'], ー: ['......', '......', '......', '######', '......', '......', '......'],
  う: ['.####.', '......', '.####.', '#....#', '.....#', '....#.', '..##..'], ど: ['.#..##', '.#.##.', '.##...', '#.....', '#.....', '#....#', '.####.'], ん: ['...#..', '..#...', '..#...', '.###..', '.#..#.', '#...##', '#...#.'],
  焼: ['#.###.', '##.#..', '#.###.', '#.#.#.', '#.####', '##.#.#', '#.#.##'], き: ['..#...', '######', '...#..', '######', '....#.', '#.....', '.####.'], と: ['.#....', '.#..##', '.###..', '#.....', '#.....', '#.....', '.#####'], り: ['#...#.', '#...#.', '#...#.', '##..#.', '....#.', '...#..', '..#...'],
  パ: ['.#.#.#', '.#..#.', '.#..#.', '.#..#.', '#...#.', '#....#', '#....#'], ン: ['##....', '..#..#', '.....#', '....#.', '....#.', '..##..', '##....'], や: ['.#.##.', '.##..#', '###..#', '#.#.#.', '...#..', '...#..', '....#.'],
};
function text(q, s, x, y, c, sc) { sc = sc || 1; for (const ch of s) { const g = FONT[ch]; if (g) g.forEach((r, j) => { for (let i = 0; i < 6; i++) if (r[i] === '#') q.r(x + i * sc, y + j * sc, sc, sc, c); }); x += 8 * sc; } }
const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001010010', '111101111101111', '111101111001111'];
function num(q, n, x, y, c, sc) { for (const ch of String(n)) { const g = DIG[+ch]; for (let i = 0; i < 15; i++) if (g[i] === '1') q.r(x + (i % 3) * sc, y + Math.floor(i / 3) * sc, sc, sc, c); x += 4 * sc; } }
function shut(w, v) { const q = P(w, RH), s = SIGN[v % 4]; q.r(0, 0, w, RH, '#4a4440'); for (let j = 1; j < RH; j += 2) q.r(0, j, w, 1, '#5e5650'); q.r(0, 0, 2, RH, s[2]).r(w - 2, 0, 2, RH, s[2]); const n = s[0].length * 16, x = Math.floor((w - n) / 2); q.r(x - 6, 3, n + 10, 18, s[2]).r(x - 5, 4, n + 8, 16, mix(C(s[2]), BLK, .3)); text(q, s[0], x, 5, C(s[1]), 2); q.r(6, 4, 7, 10, '#c8281e').r(6, 7, 7, 1, '#f07050').r(6, 10, 7, 1, '#f07050').r(8, 2, 3, 2, '#e0c060').r(w - 13, 4, 7, 10, '#c8281e').r(w - 13, 7, 7, 1, '#f07050').r(w - 13, 10, 7, 1, '#f07050').r(w - 11, 2, 3, 2, '#e0c060'); return q; }
const dimmed = q => { const o = P(q.w, q.h), n = C('#0c1028'); for (let i = 0; i < q.d.length; i++) o.d[i] = q.d[i] ? mix(q.d[i], n, .68) : 0; return o; };
const cache = {}; const DAYW = [C('#9cd0ea'), C('#c4e6f4'), C('#7ab4d4')], NGTW = [C('#1c2650'), C('#283468'), C('#1c2650')]; const dusk = q => { for (let i = 0; i < q.d.length; i++) { const j = DAYW.indexOf(q.d[i]); if (j >= 0) q.d[i] = NGTW[j]; } return q; };
function room(t, v, st, nt) { const k = t + (v % 60) + st + (nt ? 'n' : ''); if (cache[k]) return cache[k]; const w = T[t].w * SEG; let q; if (st === 'shut') q = t === 'food' ? shut(w, v) : dimmed(ROOM[t](w, v % 60)); else { q = ROOM[t](w, v % 60); if (nt) dusk(q); if (st === 'dim') q = dimmed(q); if (st === 'dirty') { q.r(5, 15, 12, 3, '#f4f0e8').r(9, 17, 9, 2, '#d8c8b8').r(20, 21, 5, 2, '#e8e4dc'); } } return cache[k] = q; }
function vacant(w) { const q = P(w, RH); q.r(0, 0, w, RH, '#8e8c86').r(0, 0, w, 1, '#a8a69e'); floorB(q, '#5a5852'); for (let i = 6; i < w - 12; i += 22) q.r(i, 5, 12, 8, '#b8b6ae').r(i + 1, 6, 10, 6, '#7ab4d4').r(i + 6, 5, 1, 8, '#b8b6ae'); q.r(w - 9, 7, 6, 16, '#7a6a52').p(w - 5, 15, '#e0c060'); return q; }
function build(w) { const q = P(w, RH); q.r(0, 0, w, RH, '#3c3a38'); for (let i = 0; i < w; i += 8) { q.r(i, 0, 1, RH, '#c8a030'); for (let j = 0; j < 24; j++) q.p(i + (j % 8), j, '#8a7024'); } q.r(0, 11, w, 1, '#c8a030').r(0, 22, w, 2, '#a88028'); return q; }

// ロビー。天井の明かりと長椅子。横に並べてもつながる
function lobbyCol(q, x, y, i) { const m = i % 12, wall = C(m % 6 < 3 ? '#b9a27c' : '#b39b74'); q.r(x, y, 8, RH + 6, wall); q.r(x, y + 14, 8, 12, '#7a4a2e').r(x, y + 14, 8, 1, '#d8b878').r(x, y + 28, 8, 2, '#d8d4cc').r(x + 4, y + 28, 4, 2, '#a8a29a').r(x, y + 26, 8, 2, '#5a3422'); if (m === 0) q.r(x + 1, y, 6, 28, '#d8ccb0').r(x + 1, y, 1, 28, '#f0e8d4').r(x + 6, y, 1, 28, '#9a8c70').r(x, y, 8, 2, '#c8a860').r(x, y + 26, 8, 2, '#8a7a5a'); if (m === 3 || m === 9) q.r(x + 1, y, 6, 1, '#8a6a30').r(x + 2, y + 1, 4, 2, '#ffe9a0').r(x + 1, y + 3, 6, 1, '#fff8dc'); if (m === 5) q.r(x, y + 20, 8, 5, '#2f5a7a').r(x, y + 25, 8, 3, '#23445c').r(x, y + 18, 2, 10, '#3a6a8c'); if (m === 6) q.r(x, y + 20, 8, 5, '#2f5a7a').r(x, y + 25, 8, 3, '#23445c').r(x + 6, y + 18, 2, 10, '#3a6a8c'); if (m === 8) plant(q, x + 1, y + 17); }

root.ART = { WEAR, addBody, dusk, desk, plant, win, frame, shelf, C, mix, P, SPR, BODY, palOf, SIL, bodyOf, room, vacant, build, lobbyCol, num, text, RH, KID, GH, FONT, dimmed, ROOM };
})(typeof window !== 'undefined' ? window : globalThis);
