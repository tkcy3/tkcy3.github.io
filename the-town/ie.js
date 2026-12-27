// 商店街の家族の一生と、苗字。大学や仕事で街を出て、30歳前後で帰って店をつぐ人もいる。結婚すると苗字が変わり、旧姓が残る
(function (root) {
'use strict';
const yr = G => G.year || 2026; let L = null; const near = (v, y) => y >= v[0] && y < v[1];
const KEEP = { 629: '久美子' }; /* 苗字の配り方を変えるまえの名前のまま */
// だれとだれが夫婦か。あとから来た人は、その年に結婚した。同じ街の高校を出た人がいれば、その人が相手になる
function link(G) { const E = G.E0, M = root.MIND, used = new Set(); L = []; for (const k in E.u) { const P = E.u[k].p; if (!P || k[0] === 'a') continue; const at = p => p.tl.iv[0][0]; for (const p of P) { const A = at(p), born = p.tl.born; if (A <= 1975 || A > 2026 || A - born < 18 || p.ie) continue; const s = P.find(q => q !== p && !q.ie && q.fam === p.fam && q.tl.f !== p.tl.f && Math.abs(q.tl.born - born) < 13 && q.tl.iv.some(v => A >= v[0] && A <= v[1]) && (at(q) < A && A - q.tl.born > 17 || A === at(q) && q.tl.born < 1900)); if (!s) continue; const o = { y: A, a: s, b: p }; p.ie = s.ie = o;
      /* 相手は、街の高校の卒業生から */ const w = p.tl.f && G.KK.waka.filter(q => q.yk.f && !used.has(q) && Math.abs(q.yk.y - 15 - born) < 3).sort((x, y) => Math.abs(x.yk.y - 15 - born) - Math.abs(y.yk.y - 15 - born))[0]; if (w) { used.add(w); w.ato = p.id; w.atoY = A; p.mae = w.id; if (KEEP[p.id]) w.giv = KEEP[p.id]; p.giv = w.giv; p.kyu = w.fam; p.fe = 1; p.mind = w.mind; p.look = w.look; p.tl.body = w.b1 == null ? w.body : w.b1; p.tl.born = w.yk.y - 16; } else { let f = M.fam(p.id * 5 + 13), i = 0; while (f === p.fam && i++ < 9) f = M.fam(p.id * 5 + 13 + i); p.kyu = f; } p.name = p.fam + ' ' + p.giv; L.push(o); } } }
// 誕生日などは、若者たちの一生が決まってから
function fin(G) { const E = G.E0; for (const p of E.list) if (p.mae != null) p.bn = G.people[p.mae].bn;
  for (const p of E.list) if (!p.bn) p.bn = { y: p.tl.born, m: 4 + (p.id * 7 % 9), d: 1 + p.id * 11 % 28 }; for (const p of G.KK.waka) p.fam0 = p.fam; }
// その年の苗字。結婚した次の年から変わる(結婚した年は、式の日まで旧姓)
function set(G, y) { for (const p of G.KK.waka) { p.fam = p.fam0; p.kyu = ''; if (p.yk.f && p.tsu != null && p.wed && y > p.wed) { p.fam = G.people[p.tsu].fam0; p.kyu = p.fam0; } p.name = p.fam + ' ' + p.giv; if (p.ato != null && y >= p.atoY) p.gone = 1; } }
const now = (G, p) => p.ato != null && yr(G) >= p.atoY ? G.people[p.ato] : p;
// 街を出ているあいだ
const soto = (G, p) => { if (!p.tl || !p.tl.iv || p.kind !== 'home') return ''; const y = yr(G), v = p.tl.iv, i = v.findIndex(e => y < e[0]); if (i < 1) return ''; return y - p.tl.born < 23 ? 'ie.dai' : 'ie.soto'; };
// 年表
function life(G, p) { if (p.lf2) return p.lf2; const K = root.KOYOMI, l = [], b = p.tl.born, w = p.mae != null ? G.people[p.mae] : null, v = p.tl.iv, on = y => v.some(e => near(e, y)), ev = (y, e, k, x, m, d) => { if (y < 1975 || y > 2026) return; const n = e ? K.evs(y)[e] : null; l.push({ y, n: n == null ? K.no(y, m, d) : n, k, v: x }); };
  if (w) l.push(...root.JINSEI.life(G, w).filter(e => e.y < p.ie.y)); else if (v[0][0] <= b + 6) { ev(b, '', 'born', null, p.bn.m, p.bn.d); if (on(b + 7)) ev(b + 7, 'nyu', 'sho'); if (on(b + 13)) ev(b + 13, 'cnyu', 'chu', null, 4, 8); if (on(b + 16)) ev(b + 16, 'knyu', 'kou', null, 4, 8); if (on(b + 18)) ev(b + 19, 'ksotsu', 'sotsu', null, 3, 1); ev(b + 20 + 1, 'seijin', 'seijin'); }
  v.forEach((e, i) => { if (i && e[2] === v[i - 1][2]) ev(e[0], '', 'modo', null, ...(Object.values(root.ERA.OWN).some(o => o.some(q => q[0] === e[0])) && (root.ERA.OWN[p.tl.k] || []).some(q => q[0] === e[0] && G.E0.at(p.tl.k, q[1]) === p) ? [1, 3] : [3, 28])); if (v[i + 1] && e[1] < v[i + 1][0]) ev(e[1], '', b + 22 > e[1] ? 'deru' : 'machi', null, 3, 28); }); if (p.ie) ev(p.ie.y, '', 'kekkon', (p.ie.a === p ? p.ie.b : p.ie.a).giv, 5, 3 + p.id % 20);
  const E = G.E0; for (const k in root.ERA.OWN) root.ERA.OWN[k].forEach((o, i, a) => { if (i && o[1] != null && E.at(k, o[1]) === p) ev(o[0], '', 'tsugu', null, 1, 4); else if (i && a[i - 1][1] != null && E.at(k, a[i - 1][1]) === p && (o[1] == null || !v.some(e => e[1] === o[0]))) o[1] == null ? ev(o[0] - 1 - ((root.TATE.REB[k] || []).some(e => e[0] === o[0]) ? 1 : 0), '', 'heiten', null, 12, 28) : ev(o[0] - 1, '', 'yuzuru', null, 12, 28); /* 店をたたむのは、年の暮れ */ });
  /* 子ども */ const kids = q => E.list.filter(c => c !== q && c.tl.k === q.tl.k && c.tl.iv[0][0] === c.tl.born && c.fam === q.fam && c.tl.born - q.tl.born > 17 && c.tl.born - q.tl.born < 46 && on(c.tl.born) && (!q.ie || c.tl.born >= q.ie.y)); if (!E.list.some(q => q !== p && q.fam === p.fam && q.tl.k === p.tl.k && q.tl.f === p.tl.f && kids(q).some(c => kids(p).includes(c)) && Math.abs(q.tl.born - p.tl.born) > 14)) for (const c of kids(p)) ev(c.tl.born, '', 'ko', c.giv, c.bn.m, c.bn.d);
  return p.lf2 = l.filter(e => e.n != null).sort((a, c) => a.y - c.y || a.n - c.n); }
const has = p => !!(p.kind === 'home' && p.tl && p.bn && p.tl.k !== 'crew' && !/^a/.test(p.tl.k)), back = G => G.E0.list.flatMap(p => p.tl.iv.slice(1).map((v, i) => v[2] === p.tl.iv[i][2] ? [v[0], p] : null).filter(Boolean));
root.IE = { link, fin, set, now, soto, life, has, back, pairs: () => L };
})(typeof window !== 'undefined' ? window : globalThis);
