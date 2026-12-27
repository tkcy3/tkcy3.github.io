"""ポータルのアイコンを作る。えんじ色の夜に、金色に光る門からゲームが出てくる絵（2026-12-28 ユーザーが色と並びを決定）
使い方: python3 tools/icon.py ゲームのアイコンの置き場所 出力先 版
  置き場所には dungeon-chain.png kropki.png lapis.png tower-battle.png photon.png volta.png the-town.png（どれも512px）を入れる
並びの考え: 黒・紺・明るい色がとなりどうしで固まらないように。ゲームを足すときも同じ"""
import sys, os
from playwright.sync_api import sync_playwright
SRC, OUT, V = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3]
# 奥の4つ、手前の3つ: 名前, 中心x, y, 大きさ, 傾き
P = [('volta',154,194,96,-8), ('kropki',220,162,96,-3), ('lapis',292,162,96,3), ('photon',358,194,96,8),
     ('the-town',154,302,132,-8), ('tower-battle',358,302,132,8), ('dungeon-chain',256,342,146,0)]
DOTS = [(70,92,7), (452,120,6), (44,300,4), (474,330,5), (96,440,7), (420,446,7), (256,32,4), (256,484,4)]
def svg(size, scale=1, dots=True):
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 512 512" style="display:block"><defs>
<radialGradient id="b" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#a5304a"/><stop offset="1" stop-color="#4a1024"/></radialGradient>
<radialGradient id="g"><stop offset="0" stop-color="#ffe3b0"/><stop offset=".45" stop-color="#ffb56b"/><stop offset="1" stop-color="#6a1830"/></radialGradient>
<filter id="f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000" flood-opacity=".38"/></filter></defs>
<rect width="512" height="512" fill="url(#b)"/><g transform="translate(256 256) scale({scale}) translate(-256 -256)">'''
    if dots:
        for x, y, q in DOTS: s += f'<circle cx="{x}" cy="{y}" r="{q}" fill="#ffe3b0" opacity=".6"/>'
    s += '<circle cx="256" cy="256" r="196" fill="none" stroke="#ffb56b" stroke-width="20" filter="url(#f)" opacity=".9"/><circle cx="256" cy="256" r="198" fill="url(#g)"/><circle cx="256" cy="256" r="198" fill="none" stroke="#ffe3b0" stroke-width="8"/>'
    for n, x, y, w, a in P:
        s += f'<g transform="translate({x} {y}) rotate({a})" filter="url(#s)"><svg x="{-w/2}" y="{-w/2}" width="{w}" height="{w}" viewBox="0 0 100 100"><clipPath id="c{n}"><rect width="100" height="100" rx="23"/></clipPath><image href="file://{SRC}/{n}.png" width="100" height="100" clip-path="url(#c{n})"/></svg></g>'
    return s + '</g></svg>'
with sync_playwright() as p:
    ex = os.environ.get('CHROME'); b = p.chromium.launch(**({'executable_path': ex} if ex else {}), args=['--no-sandbox', '--allow-file-access-from-files'])
    for name, size, sc in [('icon-512', 512, 1), ('icon-192', 192, 1), ('apple-touch-icon', 180, 1), ('favicon', 48, 1.14), ('icon-maskable-512', 512, .94)]:
        g = b.new_page(viewport={'width': size, 'height': size}); h = os.path.join(OUT, '_t.html')
        open(h, 'w').write('<body style="margin:0">' + svg(size, sc)); g.goto('file://' + os.path.abspath(h)); g.wait_for_timeout(400)
        g.screenshot(path=os.path.join(OUT, f'{name}-{V}.png')); g.close(); os.remove(h)
    b.close()
