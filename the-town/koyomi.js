// 暦。365日ぜんぶ、本物の日付と曜日で。季節、休みの日、行事、天気は、年と日で決まる
(function (root) {
'use strict';
const D1 = 864e5, U = (y, m, d) => Date.UTC(y, m - 1, d), len = y => (U(y + 1, 1, 1) - U(y, 1, 1)) / D1, at = (y, n) => { const d = new Date(U(y, 1, 1) + n * D1); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: (d.getUTCDay() + 6) % 7 }; }, no = (y, m, d) => Math.round((U(y, m, d) - U(y, 1, 1)) / D1), wd0 = y => at(y, 0).w;
const sea = m => m < 3 || m > 11 ? 3 : m < 6 ? 0 : m < 9 ? 1 : 2, nth = (y, m, w, k) => { const a = at(y, no(y, m, 1)).w; return 1 + (w - a + 7) % 7 + (k - 1) * 7; };
// 春分と秋分
const syun = y => Math.floor(20.8431 + .242194 * (y - 1980)) - Math.floor((y - 1980) / 4), syu = y => Math.floor(23.2488 + .242194 * (y - 1980)) - Math.floor((y - 1980) / 4);
// 祝日。法律が変わった年で入れかわる
function holi(y) { const h = new Set(), a = (m, d) => h.add(no(y, m, d)), s = (m, d, on) => { if (on) a(m, d); };
  a(1, 1); a(1, y < 2000 ? 15 : nth(y, 1, 0, 2)); a(2, 11); s(2, 23, y > 2019); a(3, syun(y)); a(4, 29); a(5, 3); a(5, 5); a(9, syu(y)); a(11, 3); a(11, 23); s(12, 23, y > 1988 && y < 2019);
  if (y === 2020) { a(7, 23); a(7, 24); a(8, 10); } else if (y === 2021) { a(7, 22); a(7, 23); a(8, 8); } else { if (y > 1995) a(7, y < 2003 ? 20 : nth(y, 7, 0, 3)); if (y > 2015) a(8, 11); a(10, y < 2000 ? 10 : nth(y, 10, 0, 2)); }
  a(9, y < 2003 ? 15 : nth(y, 9, 0, 3)); if (y === 1989) a(2, 24); if (y === 1990) a(11, 12); if (y === 1993) a(6, 9); if (y === 2019) { a(5, 1); a(10, 22); }
  // 振替休日。平成19年からは、祝日でない日まで送る
  for (const n of [...h].sort((p, q) => p - q)) if (at(y, n).w === 6) { let k = n + 1; if (y > 2006) while (h.has(k)) k++; if (!h.has(k)) h.add(k); }
  // 祝日にはさまれた平日。昭和61年から
  if (y > 1985) for (const n of [...h]) if (h.has(n + 2) && !h.has(n + 1) && at(y, n + 1).w < 6) h.add(n + 1);
  return h; }
// 十五夜。秋分をふくむ月の、新月の日から数えて15日め(新月は計算で求める)
const newMoon = k => { const T = k / 1236.85, r = Math.PI / 180, M = r * (2.5534 + 29.1053567 * k), L = r * (201.5643 + 385.81693528 * k), F = r * (160.7108 + 390.67050284 * k), O = r * (124.7746 - 1.56375588 * k), E = 1 - .002516 * T; return 2451550.09766 + 29.530588861 * k + .00015437 * T * T - .4072 * Math.sin(L) + .17241 * E * Math.sin(M) + .01608 * Math.sin(2 * L) + .01039 * Math.sin(2 * F) + .00739 * E * Math.sin(L - M) - .00514 * E * Math.sin(L + M) + .00208 * E * E * Math.sin(2 * M) - .00111 * Math.sin(L - 2 * F) - .00057 * Math.sin(L + 2 * F) + .00056 * E * Math.sin(2 * L + M) - .00042 * Math.sin(3 * L) + .00042 * E * Math.sin(M + 2 * F) - .00017 * Math.sin(O); };
const moon = y => { const e = U(y, 9, syu(y)); let k = Math.ceil((y + .73 - 2000) * 12.3685) + 1, d; do { d = Math.floor((newMoon(k) - 2440587.5 + 9 / 24 - 60 / 86400)) * D1; k--; } while (d > e); return Math.round((d - U(y, 1, 1)) / D1) + 14; };
// 六曜。旧暦の月と日の和を6で割った余り 0大安 1赤口 2先勝 3友引 4先負 5仏滅。旧暦は、新月の日と太陽の位置から
const jd2n = (y, k) => Math.round((Math.floor(newMoon(k) - 2440587.5 + 9 / 24 - 60 / 86400) * D1 - U(y, 1, 1)) / D1), sunL = (y, n) => { const T = (U(y, 1, 1) / D1 + n + 2440587.5 - 9 / 24 - 2451545) / 36525, r = Math.PI / 180, g = (357.529 + 35999.05 * T) * r; return ((280.466 + 36000.77 * T + 1.9148 * Math.sin(g) + .02 * Math.sin(2 * g) - .0057) % 360 + 360) % 360; };
const LM = {}, luna = y => { if (LM[y]) return LM[y]; const o = []; let k = Math.floor((y - 2000) * 12.3685) - 2, lm = 0; for (let i = 0; i < 18; i++, k++) { const a = jd2n(y, k), b = jd2n(y, k + 1), p = Math.floor(sunL(y, a) / 30), q = Math.floor(sunL(y, b) / 30); if (p !== q) lm = (q + 1) % 12 + 1; o.push([a, b, lm]); } return LM[y] = o; }, rok = (y, n) => { const e = luna(y).find(e => n >= e[0] && n < e[1]); return (e[2] + n - e[0] + 1) % 6; };
const SETSU = { 1976: 4, 1980: 4, 1984: 4, 2021: 2, 2025: 2 }, HO = {}, EV = {}, hol = y => HO[y] || (HO[y] = holi(y));
const evs = y => { if (EV[y]) return EV[y]; const h = hol(y), work = n => { while (at(y, n).w > 4 || h.has(n)) n++; return n; }, w = (n, d) => n + (d - at(y, n).w + 7) % 7; const ny = work(no(y, 4, 1)), dn = work(Math.max(no(y, 4, 2), ny + 1)), cn = work(Math.max(no(y, 4, 4), dn + 1)); return EV[y] = { hatsu: 0, seijin: y < 2000 ? no(y, 1, 15) : no(y, 1, nth(y, 1, 0, 2)), dondo: no(y, 1, y < 2000 ? 14 : 15), setsu: no(y, 2, SETSU[y] || 3), sotsu: work(no(y, 3, 18)), csotsu: work(no(y, 3, 10)), dsotsu: work(no(y, 3, 22)), hanami: w(no(y, 3, 29), 6), dnyu: dn, cnyu: cn, nyu: work(Math.max(no(y, 4, 6), cn + 1)), natsu: w(no(y, 8, 1), 5), tsukimi: moon(y), shichi: no(y, 11, 15), joya: len(y) - 1 }, y > 1983 && Object.assign(EV[y], { ksotsu: work(no(y, 3, 1)), knyu: work(EV[y].nyu + 1) }), y > 1984 && Object.assign(EV[y], { esotsu: work(no(y, 3, 15)), enyu: work(Math.max(no(y, 4, 10), EV[y].knyu + 1)) }), root.GYOJI && Object.assign(EV[y], root.GYOJI.days(root.KOYOMI, y)), root.IWAI && Object.assign(EV[y], root.IWAI.days(root.KOYOMI, y, EV[y])), root.JINSEI && Object.assign(EV[y], root.JINSEI.days(root.KOYOMI, y, EV[y])), EV[y]; };
const ev = (y, n) => { if (n < 0) { n += len(--y); } const e = evs(y); for (const k in e) if (e[k] === n) return k.replace(/\d$/, ''); return ''; };
// 休みの日。土曜の休みは、平成4年から(それまでは働く日)。年末年始は休み
const off = (y, n) => { const t = at(y, n), h = hol(t.y), k = no(t.y, t.m, t.d); return t.w === 6 || t.w === 5 && t.y > 1991 || h.has(k) || t.m === 1 && t.d < 4 || t.m === 12 && t.d > 29; };
const wea = (y, n) => { const { y: Y, m, d } = at(y, n); let h = Math.imul(Y * 373 + m * 31 + d, 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h = (h ^ h >>> 13) >>> 0; h /= 4294967296; return m === 12 ? h < .03 ? 2 : h < .2 ? 1 : 0 : m < 3 ? h < .1 ? 2 : h < .28 ? 1 : 0 : h < (m === 6 ? .45 : .28) ? 1 : 0; };
// 桜。東京の平年の開花日は、昔は3月の終わり、いまは3月24日ごろと早くなった。0つぼみ 1咲きはじめ 2満開 3葉桜 4若葉
const sakura = (y, n) => { const h = evs(y).hanami, o = Math.max(h - 11, Math.min(h - 4, Math.round(no(y, 3, 30) - (y - 1975) * .16 + (y * 7919 % 11 - 5) * .8))); return n < o ? 0 : n < o + 4 ? 1 : n < Math.max(o + 12, h + 1) ? 2 : n < Math.max(o + 12, h + 1) + 8 ? 3 : 4; };
root.KOYOMI = { sakura, rok, len, at, no, wd0, sea, hol, evs, ev, off, wea, moon };
})(typeof window !== 'undefined' ? window : globalThis);
