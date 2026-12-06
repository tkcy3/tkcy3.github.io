(() => {
  const W = window, D = document, K = '__yomu', G = '原文';
  if (W[K]) return location.reload();
  W[K] = 1;
  const Q = (s, r) => (r || D).querySelectorAll(s);
  const meta = s => (D.querySelector(`meta[property="${s}"]`) || {}).content || '';
  const imp = (e, k, v) => e.style.setProperty(k, v, 'important');

  // 本文の入れ物を探す: 段落の文字数を親(全量)と祖父母(半量)に加点
  const find = (doc, m) => {
    let best, bs = 0;
    Q('p', doc).forEach(p => {
      const t = p.textContent.trim().length;
      if (t < 15) return;
      for (let e = p.parentNode, w = 1; e && e.nodeType == 1 && w > .3; e = e.parentNode, w /= 2)
        if ((e._y = (e._y || 0) + t * w) > bs) bs = e._y, best = e;
    });
    return bs < m ? 0 : best;
  };

  const best = find(D, 200);
  if (!best) {
    // 本文が見つからない: 画面を覆う固定表示を消し、スクロールを戻す
    let n = 0;
    const X = innerWidth, Y = innerHeight;
    Q('body *').forEach(e => {
      const r = e.getBoundingClientRect();
      if (/fixed|sticky/.test(getComputedStyle(e).position) && r.width * r.height > X * Y * .03)
        imp(e, 'display', 'none'), n++;
    });
    [D.documentElement, D.body].forEach(e => { imp(e, 'overflow', 'auto'); imp(e, 'position', 'static'); });
    return alert('本文なし/' + n);
  }

  // 見出し・サイト名・日時
  const site = meta('og:site_name') || location.hostname;
  const title = (meta('og:title') || D.title).split(/\s*[|｜]\s*/)[0];
  const d = new Date(meta('article:published_time') || NaN);

  // 本文を複製して掃除（ページ送りのリンクもここで消える）
  const clean = el => {
    const c = el.cloneNode(true);
    Q('script,style,noscript,form,button,input,nav,aside,footer,svg,[aria-hidden=true],[class*=share],[class*=relat],[class*=banner],[class*=pagin],[class^=ad],iframe:not([src*=youtu])', c).forEach(e => e.remove());
    Q('a[href*=amazon],a[href*=amzn],a[href*=rakuten]', c).forEach(a => {
      let e = a;
      if (!c.contains(a)) return;
      while (e.parentNode != c && e.parentNode.textContent.length < 150) e = e.parentNode;
      e.remove();
    });
    let L, ln = 4;
    [c, ...Q('*', c)].forEach(e => {
      const s = e.dataset.src || e.dataset.original;
      if (s && e.tagName == 'IMG') e.src = s;
      if (/^(x|twitter)\.com\//.test(e.tagName == 'A' && e.textContent)) e.remove();
      for (const a of ['style', 'class', 'id']) e.removeAttribute(a);
      const k = Q(':scope>div,:scope>li', e).length;
      if (k > ln) ln = k, L = e;
    });
    if (L) [...L.children].forEach(e => e.dataset.i = 1);
    const h = Q('h1,h2', c)[0];
    if (h && title.startsWith(h.textContent.trim())) h.remove();
    return c;
  };

  const dup = new Set(), uniq = (c, o) => {
    const L = Q('[data-i]', c);
    (L.length ? [...L] : [...c.children]).forEach(e => {
      const x = e.textContent.trim();
      x && (dup.has(x) && !o ? e.remove() : dup.add(x));
    });
    return c;
  };

  // 次のページのURL: rel=next か「次のページ」「次へ」のリンク。同じ記事のURLに限る
  const first = new URL(location.href), stem = first.pathname.replace(/\.\w+$/, '').replace(/([_-]|\/)\d{1,2}\/?$/, ''), seen = new Set([first.pathname + first.search]);
  const next = (doc, base) => {
    const a = doc.querySelector('[rel=next]') ||
      [...Q('a[href]', doc)].find(e => /^\s*(次の?ページ|次へ)/.test(e.textContent));
    if (!a) return;
    const u = new URL(a.getAttribute('href'), base), k = u.pathname + u.search;
    if (u.host == first.host && u.pathname.startsWith(stem) && !seen.has(k)) return seen.add(k), u.href;
  };

  // 表示を組み立て
  let P = {};
  try { P = JSON.parse(localStorage[K]) || {}; } catch (e) {}
  let f = P.f || 18, th = P.t || '';
  const R = D.createElement('y-r'), M = D.createElement('main'), bar = D.createElement('nav');
  const paint = () => {
    R.className = th;
    R.style.setProperty('--f', f + 'px');
    try { localStorage[K] = JSON.stringify({ f, t: th }); } catch (e) {}
  };
  const mk = (tag, txt, to, fn) => {
    const e = D.createElement(tag);
    e.textContent = txt;
    if (fn) e.onclick = () => { fn(); paint(); };
    return to.appendChild(e);
  };
  const back = () => location.reload(), BT = 'button';
  mk(BT, 'A-', bar, () => f = Math.max(14, f - 2));
  mk(BT, 'A+', bar, () => f = Math.min(30, f + 2));
  mk(BT, '色', bar, () => th = th ? th == 's' ? 'd' : '' : 's');
  mk(BT, G, bar, back);
  mk('small', site + (isNaN(d) ? '' : ' ・ ' + d.toLocaleString()), M);
  mk('h1', title, M);
  M.appendChild(uniq(clean(best), 1));
  const st = mk('small', '', M);
  mk(BT, G, M, back);
  R.append(bar, M);
  let url = next(D, location.href);

  // ページ側を止めて差し替え
  for (let i = setTimeout(() => 0); i >= 0; i--) clearTimeout(i), clearInterval(i);
  Q('link[rel~=stylesheet],style').forEach(e => e.remove());
  const B = D.createElement('body');
  B.append(R);
  D.body.replaceWith(B);
  const css = 'html,body{margin:0!important;overflow:auto!important;height:auto!important;position:static!important}' +
    'y-r{display:block;--f:18px;background:#fff;color:#222;font:var(--f)/1.8 sans-serif;min-height:100vh;overflow-wrap:anywhere}' +
    'y-r.s{background:#f4ecd8;color:#432}y-r.d{background:#111;color:#ddd}' +
    'y-r nav{position:sticky;top:0;display:flex;gap:6px;padding:8px;background:inherit}' +
    'y-r button{flex:1;width:100%;font:15px sans-serif;padding:9px 0;border:1px solid #8886;border-radius:8px;background:0;color:inherit}' +
    'y-r main{max-width:40em;margin:auto;padding:9px 18px 60px}y-r small{display:block;opacity:.6}y-r h1{font-size:1.4em}' +
    'y-r img,y-r iframe{max-width:100%;height:auto}y-r table{display:block;overflow-x:auto}y-r a{color:#37d;text-decoration:none}[data-i]{border-top:1px solid #8886;padding-top:.6em;margin-top:.6em}';
  const S = new CSSStyleSheet();
  S.replaceSync(css);
  D.adoptedStyleSheets = [S];
  paint();
  scrollTo(0, 0);

  // 2ページ目以降を順に読み込んで本文の後ろにつなげる（最大10ページ）
  (async () => {
    for (let n = 2; url && n < 12; n++) {
      st.textContent = '読込 ' + n + '…';
      try {
        const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), 'text/html');
        const b = find(doc, 9), k = b && uniq(clean(b));
        if (!k || !k.textContent.trim()) break;
        M.insertBefore(D.createElement('hr'), st);
        M.insertBefore(k, st);
        url = next(doc, url);
      } catch (e) { break; }
    }
    st.textContent = '';
  })();
})();
