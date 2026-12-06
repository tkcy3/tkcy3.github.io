/* よむ（GitHub配信版）
 * ブックマークの短い読み込み用コードから読み込まれて動く本体。
 * 1. Readabilityと「段落が集まる部分」探しの両方で本文を探し、取りこぼしの少ない方を使う
 * 2. 「次のページ」「次へ」があれば2ページ目以降を読み込んでつなげる（同じ内容は除く）
 * 3. 本文が見つからなければ、画面を覆う固定表示を消してスクロールを戻す
 * もう一度実行すると元のページに戻る（再読み込み）
 */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__yomuOn) { location.reload(); return; }
  W.__yomuOn = 1;

  /*__READABILITY__*/

  var PREF_KEY = '__yomu';
  var THEMES = ['light', 'sepia', 'dark'];
  var MAX_PAGES = 12;
  var BACK = '\u539f\u6587';

  function Q(sel, root) { return Array.prototype.slice.call((root || D).querySelectorAll(sel)); }
  function meta(prop) { var m = D.querySelector('meta[property="' + prop + '"],meta[name="' + prop + '"]'); return m ? (m.content || '').trim() : ''; }
  function imp(el, k, v) { el.style.setProperty(k, v, 'important'); }
  function textLen(el) { return el ? el.textContent.replace(/\s+/g, '').length : 0; }

  function getPrefs() { try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch (e) { return {}; } }
  function setPrefs(p) { try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch (e) {} }

  function toHTML(html) {
    if (W.trustedTypes && W.trustedTypes.createPolicy) {
      try { return W.trustedTypes.createPolicy('yomu', { createHTML: function (s) { return s; } }).createHTML(html); } catch (e) {}
    }
    return html;
  }

  // ---------- 本文探し ----------

  // 段落（p）の文字数を親（全量）と祖父母（半量）に加点し、最も多い要素を本文とみなす
  // 文字のうちリンクの文字が占める割合（記事一覧・ランキングは高い）
  function linkRatio(e) {
    var all = textLen(e) || 1, l = 0;
    Q('a', e).forEach(function (a) { l += textLen(a); });
    return l / all;
  }

  function findByParagraphs(doc, min) {
    var score = new Map();
    Q('p', doc).forEach(function (p) {
      var t = p.textContent.trim().length;
      if (t < 15 || p.closest('a') || linkRatio(p) > 0.5) return;
      for (var e = p.parentNode, w = 1; e && e.nodeType === 1 && w > 0.3; e = e.parentNode, w /= 2) {
        score.set(e, (score.get(e) || 0) + t * w);
      }
    });
    var list = Array.from(score.entries()).sort(function (a, b) { return b[1] - a[1]; });
    for (var i = 0; i < list.length && list[i][1] >= min; i++) {
      if (linkRatio(list[i][0]) < 0.5) return list[i][0];
    }
    return null;
  }

  // 要約だけのページの「続きを読む」「記事全文を読む」のリンク（同じサイト・同じ記事のURLに限る）
  function teaserUrl(doc, base) {
    var cands = Q('a[href]', doc).filter(function (e) {
      return /^\s*(\u7d9a\u304d\u3092\u8aad\u3080|\u8a18\u4e8b\u5168\u6587\u3092\u8aad\u3080|\u5168\u6587\u3092\u8aad\u3080|\u5168\u6587\u3092\u8868\u793a|\u5168\u6587\u8868\u793a)/.test(e.textContent);
    });
    for (var i = 0; i < cands.length; i++) {
      var u;
      try { u = new URL(cands[i].getAttribute('href'), base); } catch (e) { continue; }
      var key = u.pathname + u.search;
      if (u.host !== first.host || visited.has(key)) continue;
      if (u.pathname.indexOf(stem) === 0 || /\u8a18\u4e8b\u5168\u6587/.test(cands[i].textContent)) { visited.add(key); return u.href; }
    }
    return null;
  }

  async function fetchDoc(url) {
    var res = await fetch(url, { credentials: 'include' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    var doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    var b = doc.createElement('base');
    b.href = url;
    (doc.head || doc.documentElement).prepend(b);
    return doc;
  }

  // doc から本文を取り出す。{ el: 本文要素(複製), info: Readabilityの結果 or null }
  function extract(doc, min) {
    var r = null;
    try { r = new Readability(doc.cloneNode(true), { charThreshold: 300 }).parse(); } catch (e) { r = null; }
    var byP = findByParagraphs(doc, min);
    var rl = r && r.textContent ? r.textContent.replace(/\s+/g, '').length : 0;
    var pl = textLen(byP);
    if (r && r.content && rl >= min && rl * 1.5 >= pl) {
      var box = D.createElement('div');
      box.innerHTML = toHTML(r.content);
      if (linkRatio(box) < 0.5) return { el: box, info: r };
    }
    if (byP) return { el: byP.cloneNode(true), info: r };
    return null;
  }

  // ---------- 掃除 ----------

  var JUNK = [
    'script', 'style', 'noscript', 'form', 'button', 'input', 'select', 'textarea', 'nav', 'aside', 'footer',
    'svg', '[hidden]', '[aria-hidden=true]',
    '[class*=share]', '[class*=relat]', '[class*=recomm]', '[class*=banner]', '[class*=pagin]', '[class*=pager]',
    '[class^=ad-]', '[class*=" ad-"]', '[id^=ad-]', '[class*=adsby]', '[class*=advert]',
    'iframe:not([src*="youtube"]):not([src*="youtu.be"])'
  ].join(',');

  function clean(el, title) {
    Q(JUNK, el).forEach(function (e) { e.remove(); });

    // アフィリエイトのカード（Amazon・楽天）をかたまりごと消す
    Q('a[href*="amazon."],a[href*="amzn."],a[href*="rakuten."]', el).forEach(function (a) {
      if (!el.contains(a)) return;
      var e = a;
      while (e.parentNode && e.parentNode !== el && e.parentNode.textContent.trim().length < 150) e = e.parentNode;
      e.remove();
    });

    var list = null, listN = 4;
    [el].concat(Q('*', el)).forEach(function (e) {
      if (e.tagName === 'IMG') {
        var s = e.getAttribute('data-src') || e.getAttribute('data-original') || e.getAttribute('data-lazy-src');
        if (s) e.setAttribute('src', s);
        var ss = e.getAttribute('data-srcset');
        if (ss) e.setAttribute('srcset', ss);
      }
      // 「x.com/〜」と表示される投稿へのリンクは消す（名前・日時のリンクは残す）
      if (e.tagName === 'A' && /^\s*(https?:\/\/)?(x|twitter)\.com\//.test(e.textContent)) { e.remove(); return; }
      ['style', 'class', 'id'].forEach(function (a) { e.removeAttribute(a); });
      // 投稿などが並ぶ部分（div/li/article が最も多く並ぶ要素）を探す
      var n = 0;
      for (var c = e.firstElementChild; c; c = c.nextElementSibling) if (/^(DIV|LI|ARTICLE|SECTION)$/.test(c.tagName)) n++;
      if (n > listN) { listN = n; list = e; }
    });
    if (list) for (var c = list.firstElementChild; c; c = c.nextElementSibling) c.setAttribute('data-yi', '');

    // 先頭の見出しがタイトルと同じなら本文側を消す
    var h = el.querySelector('h1,h2');
    if (h && title) {
      var ht = h.textContent.trim();
      if (ht && (ht === title || title.indexOf(ht) === 0 || ht.indexOf(title) === 0)) h.remove();
    }
    return el;
  }

  // すでに表示した投稿・段落と同じものを消す（2ページ目以降に同じ見出しや元投稿が繰り返されるため）
  var shown = new Set();
  function dedupe(el, firstPage) {
    var items = Q('[data-yi]', el);
    if (!items.length) items = Array.prototype.slice.call(el.children);
    items.forEach(function (e) {
      var x = e.textContent.trim();
      if (!x) return;
      if (shown.has(x) && !firstPage) e.remove(); else shown.add(x);
    });
    return el;
  }

  // ---------- 次のページ ----------

  var first = new URL(location.href);
  var stem = first.pathname.replace(/\.\w+$/, '').replace(/([_-]|\/)\d{1,2}\/?$/, '');
  var visited = new Set([first.pathname + first.search]);

  function nextUrl(doc, base) {
    var a = doc.querySelector('link[rel=next],a[rel=next]');
    if (!a) {
      a = Q('a[href]', doc).filter(function (e) {
        return /^\s*(\u6b21\u306e?\u30da\u30fc\u30b8|\u6b21\u3078|\u6b21\u30da\u30fc\u30b8|next\b)/i.test(e.textContent);
      })[0];
    }
    if (!a) return null;
    var u;
    try { u = new URL(a.getAttribute('href'), base); } catch (e) { return null; }
    var key = u.pathname + u.search;
    if (u.host !== first.host || u.pathname.indexOf(stem) !== 0 || visited.has(key)) return null;
    visited.add(key);
    return u.href;
  }

  // ---------- 本文が見つからないとき ----------

  function declutter() {
    var X = innerWidth, Y = innerHeight, n = 0;
    Q('body *').forEach(function (e) {
      var cs = getComputedStyle(e);
      if (!/fixed|sticky/.test(cs.position) || cs.display === 'none') return;
      var r = e.getBoundingClientRect();
      var w = Math.max(0, Math.min(r.right, X) - Math.max(r.left, 0));
      var h = Math.max(0, Math.min(r.bottom, Y) - Math.max(r.top, 0));
      if (w * h > X * Y * 0.03) { imp(e, 'display', 'none'); n++; }
    });
    [D.documentElement, D.body].forEach(function (e) {
      imp(e, 'overflow', 'auto'); imp(e, 'position', 'static'); imp(e, 'height', 'auto'); e.removeAttribute('inert');
    });
    toast(n ? '\u672c\u6587\u3092\u898b\u3064\u3051\u3089\u308c\u306a\u304b\u3063\u305f\u305f\u3081\u3001\u753b\u9762\u3092\u8986\u3046\u8868\u793a\u3092' + n + '\u4ef6\u6d88\u3057\u307e\u3057\u305f'
            : '\u672c\u6587\u3092\u898b\u3064\u3051\u3089\u308c\u305a\u3001\u6d88\u305b\u308b\u8868\u793a\u3082\u3042\u308a\u307e\u305b\u3093\u3067\u3057\u305f');
  }

  function toast(msg, ms) {
    var t = D.createElement('div');
    t.textContent = msg;
    [['position', 'fixed'], ['left', '12px'], ['right', '12px'], ['bottom', '24px'], ['z-index', '2147483647'],
     ['background', 'rgba(0,0,0,.85)'], ['color', '#fff'], ['padding', '12px 16px'], ['border-radius', '12px'],
     ['font', '14px/1.6 sans-serif'], ['text-align', 'center']].forEach(function (p) { imp(t, p[0], p[1]); });
    D.documentElement.appendChild(t);
    setTimeout(function () { t.remove(); }, ms || 4000);
    return t;
  }

  // ---------- 表示 ----------

  var CSS = [
    'html,body{margin:0!important;padding:0!important;overflow:auto!important;height:auto!important;position:static!important;background:#fff}',
    'yomu-view{display:block;--fs:18px;--bg:#fff;--fg:#222;--sub:#6b6b6b;--link:#1a5fc9;--line:#dcdcdc;background:var(--bg);color:var(--fg);min-height:100vh;',
    'font-size:var(--fs);line-height:1.85;font-family:"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",system-ui,sans-serif;overflow-wrap:anywhere;-webkit-text-size-adjust:100%}',
    'yomu-view[data-theme=sepia]{--bg:#f4ecd8;--fg:#3b3024;--sub:#7a6a55;--link:#8a4b08;--line:#d9ccb0}',
    'yomu-view[data-theme=dark]{--bg:#141414;--fg:#e4e4e4;--sub:#9a9a9a;--link:#8ab4f8;--line:#333}',
    'yomu-view .y-bar{position:sticky;top:0;z-index:2;display:flex;gap:6px;padding:8px 10px;background:var(--bg);border-bottom:1px solid var(--line)}',
    'yomu-view button{flex:1;width:100%;font:15px/1 system-ui,sans-serif;padding:10px 0;border:1px solid var(--line);border-radius:8px;background:transparent;color:var(--fg)}',
    'yomu-view .y-art{max-width:40em;margin:0 auto;padding:14px 18px 60px}',
    'yomu-view .y-site{color:var(--sub);font-size:.78em;margin-top:.4em}',
    'yomu-view .y-title{font-size:1.4em;line-height:1.45;margin:.3em 0 .4em;font-weight:700}',
    'yomu-view .y-meta{color:var(--sub);font-size:.8em;margin:0 0 1.4em;padding-bottom:1em;border-bottom:1px solid var(--line)}',
    'yomu-view p{margin:0 0 1.1em}',
    'yomu-view h1,yomu-view h2,yomu-view h3,yomu-view h4{line-height:1.5;margin:1.5em 0 .6em}',
    'yomu-view .y-body h1,yomu-view .y-body h2{font-size:1.2em}yomu-view .y-body h3{font-size:1.08em}',
    'yomu-view img,yomu-view video,yomu-view iframe{max-width:100%;height:auto}',
    'yomu-view iframe{aspect-ratio:16/9;width:100%}',
    'yomu-view figure{margin:1.4em 0}yomu-view figcaption{font-size:.8em;color:var(--sub);line-height:1.6}',
    'yomu-view a{color:var(--link);text-decoration:none}',
    'yomu-view table{display:block;overflow-x:auto;border-collapse:collapse;font-size:.85em;margin:1em 0}',
    'yomu-view td,yomu-view th{border:1px solid var(--line);padding:4px 8px;vertical-align:top}',
    'yomu-view blockquote{margin:1.2em 0;padding:.2em 1em;border-left:4px solid var(--line);color:var(--sub)}',
    'yomu-view pre{overflow-x:auto;font-size:.85em;background:rgba(127,127,127,.12);padding:.8em;border-radius:6px}',
    'yomu-view ul,yomu-view ol{padding-left:1.4em}',
    'yomu-view hr{border:0;border-top:3px double var(--line);margin:2.2em 0}',
    'yomu-view [data-yi]{border-top:1px solid var(--line);padding-top:.7em;margin-top:.7em}',
    'yomu-view .y-status{color:var(--sub);font-size:.85em;text-align:center;margin:1.5em 0}',
    'yomu-view .y-status:empty{display:none}',
    'yomu-view .y-end{margin-top:2em;display:flex}',
    'yomu-view .y-more{display:block;text-align:center;font-weight:700;padding:14px;border:2px solid var(--link);border-radius:12px;margin:1.5em 0}'
  ].join('\n');

  function el(tag, cls, text) {
    var e = D.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  async function run() {
    var src = D, srcUrl = location.href;
    var found = extract(D, 200);
    // 要約ページなら「続きを読む」の先から本文を取る
    var tu = teaserUrl(D, location.href);
    var fullFailed = false;
    if (tu) {
      var note = toast('\u5168\u6587\u3092\u8aad\u307f\u8fbc\u307f\u4e2d\u2026', 15000);
      var tf = null;
      try { var tdoc = await fetchDoc(tu); tf = extract(tdoc, 200); } catch (e) { tf = null; }
      note.remove();
      if (tf) { found = tf; src = tdoc; srcUrl = tu; }
      else {
        // 全文ページを読み込めなかった: 要約だけでも表示し、末尾に全文ページへのリンクを出す
        fullFailed = true;
        if (!found) found = extract(D, 50);
      }
    }
    if (!found) { declutter(); return; }

    var info = found.info || {};
    var site = meta('og:site_name') || (info.siteName || '') || location.hostname;
    var title = (info.title || meta('og:title') || D.title || '').trim();
    var esc = site.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    title = title.replace(new RegExp('\\s*[|\uff5c\\-\u2013\u2014:\uff1a/\uff0f]\\s*' + esc + '\\s*$'), '').split(/\s*[|\uff5c]\s*/)[0];

    var body = dedupe(clean(found.el, title), true);
    body.className = 'y-body';
    if (info.byline) {
      Q('p,div,span,address', body).slice(0, 8).some(function (e) {
        if (e.textContent.trim() === info.byline.trim()) { e.remove(); return true; }
        return false;
      });
    }

    var prefs = getPrefs();
    var theme = THEMES.indexOf(prefs.theme) >= 0 ? prefs.theme : 'light';
    var fs = Math.min(30, Math.max(14, prefs.fs || 18));
    var root = D.createElement('yomu-view');
    function paint() {
      root.setAttribute('data-theme', theme);
      root.style.setProperty('--fs', fs + 'px');
      setPrefs({ fs: fs, theme: theme });
    }
    var back = function () { location.reload(); };

    var bar = el('div', 'y-bar');
    [['A\u2212', function () { fs = Math.max(14, fs - 2); }],
     ['A\uff0b', function () { fs = Math.min(30, fs + 2); }],
     ['\u914d\u8272', function () { theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]; }],
     [BACK, back]].forEach(function (b) {
      var x = el('button', null, b[0]);
      x.type = 'button';
      x.addEventListener('click', function () { b[1](); paint(); });
      bar.appendChild(x);
    });

    var art = el('div', 'y-art');
    art.appendChild(el('div', 'y-site', site));
    art.appendChild(el('h1', 'y-title', title));
    var metaParts = [];
    if (info.byline) metaParts.push(info.byline.trim());
    var pub = info.publishedTime || meta('article:published_time');
    if (pub) {
      var d = new Date(pub);
      metaParts.push(isNaN(d) ? pub : d.toLocaleString('ja-JP', { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }));
    }
    if (metaParts.length) art.appendChild(el('div', 'y-meta', metaParts.join(' \u30fb ')));
    art.appendChild(body);
    var status = el('div', 'y-status', '');
    art.appendChild(status);
    if (fullFailed) {
      var more = el('a', 'y-more', '\u5168\u6587\u306e\u30da\u30fc\u30b8\u3092\u958b\u304f \u203a');
      more.href = tu;
      art.appendChild(more);
    }
    var end = el('div', 'y-end');
    var backBtn = el('button', null, '\u539f\u6587\u3067\u7d9a\u304d\u3092\u898b\u308b\uff08\u5e83\u544a\u30fb\u95a2\u9023\u8a18\u4e8b\u3042\u308a\uff09');
    backBtn.type = 'button';
    backBtn.addEventListener('click', back);
    end.appendChild(backBtn);
    art.appendChild(end);
    root.appendChild(bar);
    root.appendChild(art);

    var url = nextUrl(src, srcUrl);

    // ページ側の動きを止めて差し替え
    try { for (var i = setTimeout(function () {}, 0); i >= 0; i--) { clearTimeout(i); clearInterval(i); } } catch (e) {}
    try { W.stop(); } catch (e) {}
    Q('link[rel~="stylesheet"],style').forEach(function (n) { n.remove(); });
    var html = D.documentElement;
    html.removeAttribute('style');
    html.removeAttribute('class');
    var newBody = D.createElement('body');
    newBody.appendChild(root);
    if (D.body) D.body.replaceWith(newBody); else html.appendChild(newBody);
    try {
      var sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      D.adoptedStyleSheets = [sheet];
    } catch (e) {
      var st = el('style', null, CSS);
      (D.head || html).appendChild(st);
    }
    paint();
    try {
      new MutationObserver(function (list) {
        list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n !== root) n.remove(); }); });
      }).observe(newBody, { childList: true });
    } catch (e) {}
    W.scrollTo(0, 0);

    // 2ページ目以降
    (async function () {
      for (var n = 2; url && n <= MAX_PAGES; n++) {
        status.textContent = n + '\u30da\u30fc\u30b8\u76ee\u3092\u8aad\u307f\u8fbc\u307f\u4e2d\u2026';
        try {
          var doc = await fetchDoc(url);
          var got = extract(doc, 30);
          if (!got) break;
          var part = dedupe(clean(got.el, title), false);
          if (!part.textContent.trim()) break;
          art.insertBefore(el('hr'), status);
          art.insertBefore(part, status);
          url = nextUrl(doc, url);
        } catch (e) { break; }
      }
      status.textContent = '';
    })();
  }

  run().catch(function (e) { toast('\u3088\u3080: ' + (e && e.message || e)); });
})();
