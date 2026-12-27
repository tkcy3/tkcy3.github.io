# 夜のビルの窓。明かりの向こうに人が見える
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
Z=3;S=512
h=lambda c:tuple(int(c[i:i+2],16) for i in (1,3,5))
mix=lambda a,b,t:tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def grad(w,q,a,b):
    g=Image.new('RGB',(1,q));[g.putpixel((0,i),mix(h(a),h(b),i/max(1,q-1))) for i in range(q)];return g.resize((w,q))
def person(d,k,x,y,s,c):
    # x: 中心, y: 床, s: 大きさ
    e=lambda cx,cy,r,ry=None:d.ellipse((cx-r,cy-(ry or r),cx+r,cy+(ry or r)),fill=c)
    rr=lambda a,b,w,q,r,**kw:d.rounded_rectangle((a,b,a+w,b+q),r,fill=c,**kw)
    ln=lambda p,w:(d.line(p,fill=c,width=int(w),joint='curve'),[d.ellipse((a-w/2,b-w/2,a+w/2,b+w/2),fill=c) for a,b in p])
    if k=='stand': e(x,y-s*.83,s*.135);rr(x-s*.19,y-s*.66,s*.38,s*.8,s*.15)
    if k=='wave': e(x,y-s*.80,s*.135);rr(x-s*.18,y-s*.63,s*.36,s*.8,s*.14);ln([(x+s*.12,y-s*.55),(x+s*.30,y-s*.66),(x+s*.33,y-s*.90)],s*.095)
    if k=='pair': e(x-s*.2,y-s*.80,s*.13);rr(x-s*.38,y-s*.63,s*.35,s*.8,s*.14);e(x+s*.22,y-s*.50,s*.115);rr(x+s*.08,y-s*.36,s*.28,s*.5,s*.12)
    if k=='tea': e(x-s*.24,y-s*.56,s*.13);rr(x-s*.42,y-s*.40,s*.36,s*.5,s*.15);rr(x-s*.02,y-s*.22,s*.48,s*.06,s*.02);rr(x+s*.06,y-s*.2,s*.05,s*.3,1);rr(x+s*.34,y-s*.2,s*.05,s*.3,1)
    if k=='cat': e(x,y-s*.13,s*.2,s*.15);e(x-s*.17,y-s*.27,s*.1);d.polygon([(x-s*.26,y-s*.3),(x-s*.25,y-s*.43),(x-s*.17,y-s*.35)],fill=c);d.polygon([(x-s*.16,y-s*.35),(x-s*.09,y-s*.43),(x-s*.08,y-s*.3)],fill=c);ln([(x+s*.17,y-s*.1),(x+s*.3,y-s*.2),(x+s*.28,y-s*.36)],s*.06)
def draw(cells,n,wall=('#26305e','#161c3e'),gap=.20,mg=.15):
    W=S*Z;im=grad(W,W,*wall);m0=W*mg;c=(W-2*m0)/n;g=c*gap;glow=Image.new('RGB',(W,W));gd=ImageDraw.Draw(glow);d=ImageDraw.Draw(im);R=c*.05
    box=lambda i,j:(m0+i*c+g/2,m0+j*c+g/2,c-g,c-g)
    for j in range(n):
        for i in range(n):
            k=cells[j][i];x,y,w,q=box(i,j)
            if k: gd.rounded_rectangle((x,y,x+w,y+q),R,fill=(255,150,50))
    im=ImageChops.screen(im,glow.filter(ImageFilter.GaussianBlur(c*.16)).point(lambda v:int(v*.62)))
    d=ImageDraw.Draw(im)
    for j in range(n):
        for i in range(n):
            k=cells[j][i];x,y,w,q=map(int,box(i,j));m=Image.new('L',(w,q));ImageDraw.Draw(m).rounded_rectangle((0,0,w-1,q-1),R,fill=255)
            if k: p=grad(w,q,'#fff0b4','#ffb545');pd=ImageDraw.Draw(p);person(pd,k,w*.5,q*1.02,q*.98,h('#43213a'))
            else: p=grad(w,q,'#3a4780','#2a3566')
            im.paste(p,(x,y),m);d.rounded_rectangle((x-c*.03,y+q,x+w+c*.03,y+q+c*.045),c*.02,fill=h('#10142e'))
    return im.resize((S,S),Image.LANCZOS)
A={'G':(3,[[0,'wave',0],[0,0,'pair'],['tea',0,0]]),'H':(2,[[0,'wave'],['tea',0]]),'I':(2,[['wave',0],['cat','pair']])}
if __name__=='__main__':
    W=Image.new('RGB',(960,470),(236,234,228));d=ImageDraw.Draw(W);ft=ImageFont.load_default(26)
    for k,(n,(a,b)) in enumerate(A.items()):
        im=draw(b,a);im.save(f'/tmp/ic/{n}.png');X=30+k*310
        for s,r,x,y in [(256,56,10,30),(96,22,30,330),(44,22,165,356)]:
            m=Image.new('L',(s*4,s*4));ImageDraw.Draw(m).rounded_rectangle((0,0,s*4-1,s*4-1),r*4,fill=255);W.paste(im.resize((s,s),1),(X+x,y),m.resize((s,s),1))
        d.text((160+k*310,436),n,fill=(60,56,50),font=ft)
    W.save('icon-an.png')
