// ちまちまビル：道。横道との交差点、横断歩道、信号、車
(function (root) {
'use strict';
const A = root.ART, { C, mix } = A, BL = C('#10141e'), WT = C('#ffffff');
const SU = .17, CYC = 23, K = 43, UN = 2.3; // 信号ひとまわりの秒数。奥ゆきのちぢみ方
const roads = G => G.D && G.D.roads || [];
// ---------- 信号 ---------- 時刻だけで決まる。p=歩く人(2青 1点滅 0赤) s=横道の車が進める m=表の道(2青 1黄 0赤)
const walkDay = G => !G.wea && !G.weekend();
function sig(G) { const m = G.min; if (walkDay(G)) for (const [a, b, g] of G.E.sig) if (m >= a && m < b) return g ? { p: 2, s: 0, m: 2 } : { p: 0, s: m > a + 1 && m < b - .6 ? 1 : 0, m: m < a + .7 ? 1 : 0 }; const c = G.el(G.abs()) % CYC; return { p: c < 12 ? 2 : c < 14 ? 1 : 0, s: c > 15.4 && c < 20.6 ? 1 : 0, m: c < 14 ? 2 : c < 15.2 ? 1 : 0 }; }
// 歩く人が、赤で止まるか。横道に入る手前だけ
function hold(G, p, v) { if (p.x < G.D.x || p.y > 3 || p.b >= 0) return false; const d = p.tx > p.x ? 1 : -1, o = 5 + p.id % 4 * 5; for (const r of roads(G)) { if (!r.sig) continue; const e = d > 0 ? r.x - p.x : p.x - r.x - r.w; if (e < 0 || e - v > o || (p.tx - p.x) * d < e) continue; if (sig(G).p < 2) return true; } return false; }
// ---------- 車 ----------
const KIND = ['car', 'car', 'taxi', 'van', 'car', 'bus', 'bike', 'car', 'truck', 'bike'], len = c => c.k === 'bus' ? 58 : c.k === 'bike' ? 16 : 30;
function make(G) {
  let sd = 99; const rr = () => (sd = sd * 16807 % 2147483647) / 2147483647, ring = G.WX + 900, S = { cars: [], side: [], rt: null };
  const reset = () => { sd = 99; S.cars = []; for (let i = 0; i < 58; i++) { const v = i & 1 ? 64 : -58; let x = (i * ring / 58 + rr() * 120 + v * G.rt) % ring; if (x < 0) x += ring; S.cars.push({ x, d: v > 0 ? 1 : -1, v0: Math.abs(v), v: Math.abs(v), k: KIND[i % 10], c: rr() * 6 | 0 }); } S.side = roads(G).map((r, i) => ({ r, out: null, in: null, t: 1.5 + i * 3, n: i * 7 })); S.rt = G.rt; };
  const crossing = r => { for (const p of G.people) if (p.st === 2 && p.b < 0 && p.y < 4 && p.x > r.x - 9 && p.x < r.x + r.w + 9 && !p.hold) return true; const u = G.E.sanpo; if (u.here) for (const id of u.seats) if (id) { const x = root.EN.at(G, G.people[id - 1]); if (x[0] > r.x - 16 && x[0] < r.x + r.w + 14 && (x[1] || x[3])) return true; } return false; }, flag = r => !r.sig && walkDay(G) && G.E.flag.some(([a, b]) => G.min > a - 3.6 && G.min < b + .3);
  function step(dt) { const g = sig(G), R = roads(G), lanes = { 1: [], '-1': [] }, m = G.min, dk = m < 390 || m > 1100, late = m > 1380 || m < 300; for (const c of S.cars) { c.hid = dk && c.c > 2 && m < 1260 || late && c.c > 0; if (c.hid) { c.x += c.d * c.v0 * dt; c.turn = null; } else lanes[c.d].push(c); }
    for (const d of [1, -1]) { const l = lanes[d].sort((a, b) => (b.x - a.x) * d); let pr = null; for (const c of l) { const L = len(c), nose = d > 0 ? c.x + L : c.x; let gap = pr ? (d > 0 ? pr.x - nose : nose - pr.x - len(pr)) - 9 : 999, top = c.v0; for (const r of R) { if (r.sig && g.m < 2) { const q = d > 0 ? r.x - 12 - nose : nose - (r.x + r.w + 12); if (q > -4 && q < gap && !(g.m === 1 && q < 26)) gap = q; } if (c.turn === r) { const q = r.x + r.w * .28 - (c.x + L / 2); if (q < 70) top = 26; if (q < gap + 6 && q > 0 && c.wait) gap = Math.max(0, r.x - 10 - nose); if (q < 1) { c.go = 1; } } }
        const lim = Math.sqrt(Math.max(0, gap) * 2 * 110), w = Math.min(top, lim); c.v = c.v < w ? Math.min(w, c.v + 60 * dt) : Math.max(w, c.v - 260 * dt); if (gap <= .3) c.v = 0; c.x += d * c.v * dt; pr = c; } }
    for (const s of S.side) { const r = s.r, xc = r.x + r.w / 2; s.t -= dt;
      // 奥から出てくる車。横断歩道の手前で待ち、あいたら左へ曲がる
      const force = walkDay(G) && G.E.call.some(([q, a, b]) => q === r && G.min > a && G.min < b); if (!s.out && (s.t <= 0 || force)) { s.n++; s.out = { u: 1, q: 0, k: ['car', 'van', 'car', 'kei', 'truck'][(s.n * 7 + G.day) % 5], c: (s.n * 5 + G.day) % 6 }; }
      const o = s.out; if (o) { if (o.q <= 0) { const v = o.ok ? .22 : Math.min(.42, .05 + (o.u - SU) * 1.1); o.u = Math.max(o.ok ? 0 : SU, o.u - v * dt); if (o.u === 0) o.q = .001; if (o.u === SU && !o.ok) { o.w = (o.w || 0) + dt; const clear = !S.cars.some(c => c.d > 0 && !c.turn && !c.hid && c.x + len(c) > r.x - 40 && c.x < r.x + r.w + 60) && (!r.sig || g.s) && !flag(r) && !crossing(r); if (o.w > .5 && clear) o.ok = 1; } } else { o.q += dt / 1.5; if (o.q >= 1) { S.cars.push({ x: r.x + r.w - 4, d: 1, v0: 64, v: 30, k: o.k === 'kei' ? 'car' : o.k, c: o.c }); let b = -1, f = 0; S.cars.forEach((c, i) => { const q = Math.abs(c.x - xc); if (c.d > 0 && !c.turn && q > f) { f = q; b = i; } }); S.cars.splice(b, 1); s.out = null; s.t = 5 + (s.n * 37 % 11); } } }
      // 表の道から、左へ曲がって奥へ入る車
      if (!s.in && !S.cars.some(c => c.turn === r) && (s.n + (G.rt / 9 | 0)) % 2 === 0) { const c = S.cars.find(c => c.d > 0 && !c.turn && !c.hid && /car|van|taxi|truck/.test(c.k) && c.x > r.x - 260 && c.x < r.x - 200); if (c) c.turn = r; }
      const c = S.cars.find(c => c.turn === r); if (c) { c.wait = c.x + len(c) > r.x - 60 && c.x + len(c) < r.x - 4 && (flag(r) || crossing(r)); if (c.go && !s.in) { s.in = { u: 0, q: 0, k: c.k, c: c.c }; c.turn = null; c.go = 0; c.x = (r.x + ring / 2) % ring; c.v = c.v0; } else if (c.x > r.x + r.w) { c.turn = null; c.go = 0; } }
      const n = s.in; if (n) { if (n.q < 1) n.q += dt / 1.3; else { n.u += (.12 + n.u * .7) * dt; if (n.u >= 1) s.in = null; } } }
    for (const c of S.cars) { if (c.x > ring) c.x -= ring; if (c.x < -60) c.x += ring; } }
  S.tick = () => { let d = S.rt == null ? 99 : G.rt - S.rt; if (d < -.01 || d > 4) { reset(); d = 2; } S.rt = G.rt; while (d > 1e-4) { const q = Math.min(d, 1 / 20); step(q); d -= q; } };
  return S;
}
let CX = null; const COL = ['#d8dce0', '#b83a3a', '#3a5a8a', '#4a505a', '#e8e4d8', '#4a7a6a'], colOf = c => c.k === 'taxi' ? '#f0b820' : c.k === 'van' ? '#e8e8e4' : c.k === 'truck' ? '#f0ece0' : (CX || COL)[c.c];
// ---------- 絵 ----------
// 奥ゆき u(0手前 1奥)での、ちぢみと高さ
const S1 = u => 1 / (1 + UN * u), YY = u => 5 + (1 - S1(u)) * K;
// 前か後ろから見た車。f=1こちら向き
function face(h, x, y, s, c, f) { const { box, dk, nf, L } = h, w = (c.k === 'kei' ? 23 : c.k === 'truck' || c.k === 'van' ? 28 : 27) * s, B = (a, Y, b, q, k) => box(Math.round(x + a * s), Math.round(y + Y * s), Math.max(1, Math.round(b * s)), Math.max(1, Math.round(q * s)), k), W = w / s / 2, bd = dk(colOf(c)), gl = dk('#3e4e5e'), bk = C('#16181e'), tall = c.k === 'van' || c.k === 'truck' ? 25 : c.k === 'kei' ? 22 : 19;
  B(-W + 1, 3, 5, 4, bk); B(W - 6, 3, 5, 4, bk); B(-W, 12, W * 2, 10, bd); B(-W + 2, tall, W * 2 - 4, tall - 10, bd); B(-W + 4, tall - 2, W * 2 - 8, tall - 14 > 6 ? 8 : tall - 13, gl); B(-W + 4, tall - 2, 5, 1, dk('#8ab0c8')); B(-W, 5, W * 2, 2, mix(bd, BL, .35));
  if (f) { if (s > .6 && L < 4) { const X = 5; B(X - 2, tall - 4, 4, 4, dk('#e8b48c')); B(X - 2, tall - 3, 4, 2, dk('#2a1c14')); B(X - 3, tall - 7, 6, 2, dk(['#c83a3a', '#3a6ab0', '#f0f0e8'][c.c % 3])); } for (const a of [-W + 1, W - 6]) B(a, 10, 5, 3, nf ? C('#fffbe0') : dk('#f8f4d8')); B(-4, 8, 8, 2, dk('#f8f8f4')); B(-5, 11, 10, 2, mix(bd, BL, .4)); B(-W - 2, tall - 6, 2, 3, bk); B(W, tall - 6, 2, 3, bk); }
  else { for (const a of [-W, W - 4]) B(a, 11, 4, 3, dk('#e03a30')); B(-4, 8, 8, 2, dk('#f8f8f4')); } }
// 曲がりかけの車。前と横が半分ずつ見える
function turn(h, x, y, q, c, back) { const { box, dk, nf } = h, a = q * Math.PI / 2, fw = Math.max(2, Math.round(27 * Math.cos(a))), sw = Math.round(30 * Math.sin(a)), bd = dk(colOf(c)), sd = mix(bd, BL, .14), gl = dk('#3e4e5e'), bk = C('#16181e'), t = c.k === 'van' || c.k === 'truck' ? 22 : 16, X = Math.round(x - (fw + sw) / 2); y = Math.round(y); const fx = back ? X : X + sw, sx = back ? X + fw : X;
  box(sx, y + 10, sw, 7, sd); box(sx + 3, y + t, Math.max(1, sw - 5), t - 9, sd); box(sx + 5, y + t - 1, Math.max(1, sw - 9), 4, gl); if (sw > 8) { box(sx + 2, y + 5, 5, 5, bk); box(sx + sw - 7, y + 5, 5, 5, bk); } box(fx, y + 11, fw, 8, bd); box(fx + 1, y + t + 1, Math.max(1, fw - 2), t - 9, bd); box(fx + 2, y + t, Math.max(1, fw - 4), 5, gl); box(fx, y + 4, fw, 1, bk); if (fw > 6) { const lc = back ? dk('#e03a30') : nf ? C('#fffbe0') : dk('#f8f4d8'); box(fx, y + 9, 3, 2, lc); box(fx + fw - 3, y + 9, 3, 2, lc); } if (h.tk >> 1 & 2) box(back ? fx - 1 : fx + fw - 1, y + 8, 2, 2, C('#ffa020')); }
// 横道と横断歩道。歩く人のうしろに描く
function back(h) { const { G, L, box, tint, dk, vis, nf, tk } = h, S = h.S, g = sig(G); if (root.ROSEN.open(G, G.D.x)) roads(G).forEach((r, i) => { if (!vis(r.x - 40, 60, r.w + 80, 90)) return; const xc = r.x + r.w / 2, W = r.w - 8, grn = G.wea === 2 ? '#e4eaf0' : ['#7ab060', '#5a9a44', '#a89858', '#98986c'][h.sea], st = L > 1 ? L : 1;
    // 道のわきの草と、ブロックべい
    box(r.x - 14, 34, r.w + 28, 30, dk(grn)); for (let y = 33; y >= 4; y -= st) { const s = 1 - (y - 5) / K, w = W * s, k = 9 * s; box(xc - w / 2 - k, y + 1, w + k * 2, st, dk('#c4c0b4')); box(xc - w / 2 - 1, y + 1, w + 2, st, dk('#e0dcd0')); box(xc - w / 2, y + 1, w, st, dk('#5c6068')); }
    for (const e of [-1, 1]) for (let j = 0; j < 5; j++) { const s = S1(j * .24 + .1), x = xc + e * (W / 2 + 16) * s, hh = 17 * s, y = YY(j * .24 + .1); box(e > 0 ? x : x - 9, y + hh, 9, hh, dk(j & 1 ? '#b8ac98' : '#a89c88')); box(e > 0 ? x : x - 9, y + hh + 1, 9, 2, dk('#4a8a4a')); }
    const row = y => 1 - (y - 5) / K, strip = (y, u0, u1, c) => { const s = row(y), p = Math.round(xc + u0 * s), q = Math.round(xc + u1 * s); if (q > p) box(p, y + 1, q - p, st, c); }; // 消えていく点は、横道の両はしと同じ
    { const c = dk('#e8e4d4'); for (let y = 32; y > 15; y -= st) { const d = 1 / row(y); if ((d * 5.2) % 1 < .55) strip(y, -1.2, 1.2, c); } const e = dk('#f0ece0'); for (let y = 16; y > 13; y -= st) strip(y, 1.5, W / 2 - 2, e); }
    // いちばん奥の家
    for (const [a, c, f] of [[-15, '#d8c8b0', '#6a5a5a'], [15, '#c8d0cc', '#5a6a7a']]) { box(xc + a - 6, 33, 12, 6, dk(c)); box(xc + a - 7, 34, 14, 2, dk(f)); }
    // 横断歩道のしま
    { const as = dk('#5c6068'), wl = dk(G.wea === 2 ? '#c8d0dc' : '#f6f4ec'), kb = dk('#e0dcd0'), n = Math.floor((W - 2) / 11), o = -(n * 11 - 5) / 2, ye = dk('#e8c038'), yd = dk('#c89a20'); for (let y = 10; y >= -5; y -= st) { if (y < 5) { strip(y, -W / 2 - 1.5, W / 2 + 1.5, kb); strip(y, -W / 2, W / 2, as); if (y > -2) for (const e of [-1, 1]) strip(y, e > 0 ? W / 2 + 2 : -W / 2 - 10, e > 0 ? W / 2 + 10 : -W / 2 - 2, y & 1 && L === 1 ? yd : ye); } for (let k = 0; k < n; k++) strip(y, o + k * 11, o + k * 11 + 6, wl); } }
    // 奥の車
    const s = S.side[i]; if (s) { const a = s.in, o = s.out, F = (c, f, e) => face(h, xc + e * W * .24 * S1(c.u), YY(c.u) - 3 * S1(c.u), S1(c.u), c, f); if (a && a.q >= 1) F(a, 0, -1); if (o && o.q <= 0) F(o, 1, 1); if (a && a.q < 1) turn(h, xc - W * .24, 2 - (1 - a.q) * 13, 1 - a.q, a, 0); }
    if (nf && L === 1) tint(r.x - 6, 40, r.w + 12, 40, C('#ffe8b0'), .06);
    if (r.sig) { for (const [x, d] of [[r.x - 14, 1], [r.x + r.w + 11, -1]]) { box(x, 42, 3, 42, dk('#7a848c')); box(x - 3, 33, 9, 15, dk('#2e343c')); const on = g.p === 1 ? tk >> 2 & 1 : g.p; box(x - 2, 32, 7, 6, g.p ? dk('#4a2a2a') : C('#ff4a3a')); box(x - 2, 25, 7, 6, g.p && on ? C('#38f0a0') : dk('#1e3e34')); if (L === 1) { if (!g.p) { box(x + 1, 31, 1, 1, WT); box(x, 30, 3, 3, WT); } else if (on) { box(x + 1, 24, 1, 1, WT); box(x, 23, 3, 1, WT); box(x + (tk >> 2 & 1), 22, 1, 2, WT); box(x + 2, 22, 1, 1, WT); } if (nf) tint(x - 8, 38, 19, 24, g.p ? C('#38f0a0') : C('#ff4a3a'), .14); } box(d > 0 ? x : x - 17, 43, 20, 2, dk('#7a848c')); const q = d > 0 ? x + 4 : x - 18; box(q, 48, 17, 7, dk('#38404a')); for (let k = 0; k < 3; k++) box(q + 1 + k * 5, 47, 4, 5, [g.m === 2 ? C('#38f0a0') : dk('#1e3e34'), g.m === 1 ? C('#ffc838') : dk('#4a4020'), g.m === 0 ? C('#ff4a3a') : dk('#4a2222')][k]); box(x - 1, 17, 5, 6, dk('#f0c030')); box(x, 15, 3, 2, dk('#d83a3a')); } }
    else for (const x of [r.x - 14, r.x + r.w + 11]) { box(x, 40, 2, 40, dk('#8a949c')); box(x - 5, 41, 12, 12, dk('#f4f8fc')); box(x - 4, 40, 10, 10, dk('#2a62b8')); box(x - 3, 32, 8, 2, dk('#ffffff')); box(x, 39, 2, 2, dk('#ffffff')); box(x - 1, 37, 4, 3, dk('#ffffff')); box(x - 2, 34, 2, 2, dk('#ffffff')); box(x + 2, 34, 2, 2, dk('#ffffff')); box(x - 3, 22, 8, 9, dk('#e8e4d8')); for (let k = 0; k < 3; k++) { box(x - 2 + k * 2, 28, 1, 9, dk('#c89a5a')); box(x - 1 + k * 2, 28 - k, 3, 3, dk('#f8d028')); } } }); }
// 表の道の車。lane=1手前の車線は、あとで描く
function front(h) { const S = h.S, G = h.G; if (root.ROSEN.open(G, G.D.x)) roads(G).forEach((r, i) => { const s = S.side[i], o = s && s.out; if (o && o.q > 0 && h.vis(r.x - 40, 50, r.w + 100, 80)) { const W = r.w - 8, q = o.q, x = r.x + r.w / 2 + W * .24, e = q * q; turn(h, x + (r.x + r.w + 11 - x) * e, 2 - 14 * Math.min(1, q * 1.3), Math.min(1, q * 1.15), o, 0); } }); }
root.ROAD = { tone: c => { CX = c; }, make, sig, hold, back, front, len };
})(typeof window !== 'undefined' ? window : globalThis);
