// ちまちまビル：4つめの街、郊外の住宅街の一日。洗濯、水やり、犬の散歩、公園、バス
(function (root) {
'use strict';
root.SUBPLAN = { make(G, { T, D, settle, person, R, pick, BOD, wx, jobs, mise }) {
  const { koen, lots } = D, S = {}, r = (p, k) => wx(p.id * 7 + k, G.day * 3 + 2), BUSY = /^sleep|^bath|dinner|rock|tray|floor|^bf|lunch|eat/, near = [];
  for (const l of lots) for (const [u, hid] of l.homes) for (const p of settle(u, hid, { who: 'sub' })) { p.lot = l; l.folk.push(p); if (p.kid && l.tod) p.tod = 1; if (p.tpl.go && jobs.length) { const w = jobs.pop(); p.work = w[0]; p.seat = w[1]; w[0].team = (w[0].team || 0) + 1; if (p.tpl.go === 2 && l.i % 2) p.lateMan = 1; } }
  for (const l of lots) if (l.dog) { const c = l.folk.filter(p => !p.kid); l.walker = [c.find(p => p.old || p.home.h.id === 'old') || c.find(p => !p.work) || c[0], c.find(p => p.tpl.sch || p.work) || c[0]]; }
  // 近所の人。坂の上の家から歩いて来る: 朝の年配の人、親子、犬の散歩、放課後の子ども
  for (let i = 0; i < 24; i++) { const k = i < 7 ? 'eld' : i < 13 ? i % 2 ? 'tod' : 'mom' : i < 17 ? 'dog' : 'kid'; near.push(person({ kind: 'near', who: k === 'kid' || k === 'tod' ? 'kid' : 'near', home: 'V', role: k, gi: i, old: k === 'eld' ? 1 : 0, kid: /kid|tod/.test(k) ? 1 : 0, tod: k === 'tod' ? 1 : 0, i, body: /kid|tod/.test(k) ? 10 : k === 'eld' ? pick([4, 5, 6]) : k === 'mom' ? pick([2, 3, 8]) : pick(BOD) })); }
  // 家の予定のあいだに、外の用事をはさむ。食事や寝ている時間には入れない
  function put(p, t, d, u, act, stay) { const pl = p.plan, at = h => { let e = pl[0]; for (const q of pl) if (q[0] <= h) e = q; return e; }, e = at(t), f = at(t + d); if (e[1] !== p.home || f[1] !== p.home || BUSY.test(e[2])) return false; for (let i = pl.length - 1; i > 0; i--) if (pl[i][0] >= t - .03 && pl[i][0] <= t + d) { if (/^(bf|lunch|dinner|snack)$/.test(pl[i][2]) || pl[i][1] !== p.home) return false; } for (let i = pl.length - 1; i > 0; i--) if (pl[i][0] >= t - .03 && pl[i][0] <= t + d) pl.splice(i, 1); pl.push([t, u, act, stay || 0], [t + d, p.home, BUSY.test(f[2]) ? e[2] : f[2]]); pl.sort((a, b) => a[0] - b[0]); return true; }
  const tryAt = (p, ts, d, u, act) => { for (const t of ts) if (put(p, t, d, u, act)) return t; return 0; };
  S.home = p => { const l = p.lot, n = l.niwa, we = G.weekend(), wet = G.wea === 1, rainy = G.wea > 0, lead = l.folk.filter(q => q.home === p.home && !q.kid), first = p === (lead.find(q => !q.work && !q.tpl.sch) || lead[0]), old = p.old || p.home.h.id === 'old'; if (rainy && p.kid && G.wea === 1) return; p.pace = p.pace || (p.tod ? 40 : old ? 38 : 0);
    if (p.tod || l.tod && first) { const q = wx(l.i, G.day); if (!wet) { tryAt(p, [9.8 + q * .4, 10.3 + q * .3], 1.6, koen, p.tod ? 'sand' : 'watch'); if (!we) tryAt(p, [15.3 + q * .3, 16], 1.25, koen, p.tod ? 'slide' : 'watch'); } p.pace = 40; }
    if (first && !rainy) { const t = tryAt(p, [8 + r(p, 1) * .5, 8.7, 9.3, 7.4], .3, n, 'hosu'); if (t) tryAt(p, [15.9 + r(p, 2) * .4, 16.5, 17], .25, n, 'hosu'); }
    if (old && !wet) { tryAt(p, [7.6 + r(p, 3) * .3, 8], .3, n, 'mizu'); tryAt(p, [8.6 + r(p, 4) * .4, 9.2], 1.5, koen, 'bench'); if (r(p, 5) < .6) tryAt(p, [15.2, 15.7, 16.4], .5, n, 'kusa'); }
    if (l.dog) { const [a, b] = l.walker; if (p === a) tryAt(p, [6 + r(p, 6) * .3, 6.6, 7.3, 9.4], .95, koen, 'dog'); if (p === b) tryAt(p, [17.1 + r(p, 7) * .5, 18.2, 19.6, 20.4, 21.1], .9, koen, 'dog'); }
    if (p.kid && !p.tod && !wet) { const q = wx(l.i + 9, G.day); if (we) tryAt(p, [10 + q, 14 + q, 15.4 + q * .4], 1.3, koen, 'play'); else tryAt(p, [15.75 + q * .2, 16.1, 16.6], 1.35, koen, 'play'); }
    if (we && !rainy && p.tpl.suit && p.i === 0) { if (r(p, 8) < .8) tryAt(p, [9.4 + r(p, 9), 11, 14], .7, n, 'sensha'); const k = l.folk.find(q => q.kid && !q.tod); if (k) tryAt(p, [15.2, 16], .8, n, 'ball'); } if (we && !rainy && p.kid && !p.tod && l.folk.some(q => q.tpl.suit)) tryAt(p, [15.2, 16], .8, n, 'ball'); };
  S.near = (p, pl) => { const we = G.weekend(), q = wx(p.gi >> 1, G.day * 5 + 1), k = p.role, wet = G.wea === 1, V = 'V', go = (t, d, a) => pl.push([t, koen, a], [t + d, V, '']); pl.push([4.5, V, '']);
    if (k === 'eld') { p.pace = 40 + p.id % 5; if (!wet) { if (r(p, 1) < .8) go(5.8 + r(p, 2) * .15, 1.05, 'taiso'); if (r(p, 3) < .75) go(8.5 + r(p, 4) * 1.2, 1.7, 'bench'); if (r(p, 5) < .4) { const s0 = mise[[0, 1, 2, 4][r(p, 6) * 4 | 0]], s = s0.v === 4 || !s0.gone && root.MACHI.food(s0.v) ? s0 : root.MACHI.buy(G, mise.slice(0, 3), p.id, G.day) || mise[1]; pl.push([11.2 + r(p, 7), s, s.v > 3 ? 'shop' : 'buy', 12], [12.2 + r(p, 7), V, '']); } if (r(p, 8) < .4) go(14 + r(p, 9), 1.6, 'bench'); } }
    else if (k === 'mom' || k === 'tod') { p.pace = 40; const a = k === 'mom'; if (!wet) { if (q < .85) go(9.4 + q * .7, 2, a ? 'watch' : 'sand'); if (q > .3) go(14.6 + q * .5, 1.7, a ? 'watch' : 'slide'); } }
    else if (k === 'dog') { p.pace = 44 + p.id % 8; go(5.6 + r(p, 1) * 1.6, 1 + r(p, 2) * .3, 'dog'); if (r(p, 3) < .85) go(16.4 + r(p, 4) * 2.8, 1 + r(p, 5) * .3, 'dog'); }
    else { p.pace = 54 + p.id % 9; if (!wet) { if (we) { if (r(p, 1) < .8) go(9.8 + r(p, 2) * 1.5, 1.4, 'play'); if (r(p, 3) < .7) go(13.8 + r(p, 4), 2, 'play'); } else if (r(p, 5) < .85) go(15.4 + r(p, 6) * .5, 1.8, 'play'); } } };
  // バス。何分おきに来るか、停留所にいつ止まっているか
  const per = m => m >= 360 && m < 570 || m >= 1020 && m < 1350 ? 8 : 16, run = m => m >= 345 && m < 1410; G.busT = m => run(m) ? (m % per(m)) : -1; G.busIn = (m, a) => { let k = Math.round(m / 8); while (k * 8 % per(k * 8)) k++; return k * 8 + 1.9 + (a || 0) * .1; };
  return S;
} };
})(typeof window !== 'undefined' ? window : globalThis);
