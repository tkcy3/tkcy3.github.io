# 遠くのマンションのたくさんの窓と、手前の夜の電車
from mado import *
import random
KS=['stand','wave','pair','tea','cat']
def bld(im,glow,x,top,w,cols,wq,seed,lit,far,ppl):
    W=S*Z;r=random.Random(seed);x,top,w=W*x,W*top,W*w;bot=W*.80;wall=['#5c6aa6','#46538c'] if not far else ['#2c3870','#1f2856']
    im.paste(grad(int(w),int(bot-top),*wall),(int(x),int(top)));d=ImageDraw.Draw(im);d.rectangle((x-W*.006,top-W*.012,x+w+W*.006,top),fill=h('#8a97cc' if not far else '#38447c'));(d.rectangle((x+w,top,x+w+W*.022,bot),fill=h('#2f3a70')),d.rectangle((x+W*.05,top-W*.05,x+W*.17,top-W*.012),fill=h('#4e5b96')),d.rectangle((x+W*.05,top-W*.056,x+W*.17,top-W*.048),fill=h('#8a97cc'))) if not far else 0
    m=w*.07;c=(w-2*m)/cols;ww=c*.74;rh=c*wq*1.32;qh=c*wq;gd=ImageDraw.Draw(glow);j=0;y=top+rh*.42;last=None
    while y+qh<bot:
        d.rectangle((x+m*.5,y+qh,x+w-m*.5,y+qh+rh*.07),fill=h('#323d74' if not far else '#151b40'))
        for i in range(cols):
            X=x+m+i*c+(c-ww)/2;on=r.random()<lit or (j,i) in ppl;R=max(2,ww*.05)
            if not on: d.rounded_rectangle((X,y,X+ww,y+qh),R,fill=h('#2c3769' if not far else '#35417a'));continue
            t=r.random();a,b=('#fff0b8','#ffbe50') if t<.6 else ('#ffdca0','#ff9f48') if t<.88 else ('#d8f0f4','#8cc4dc');p=grad(int(ww),int(qh),a,b)
            k=ppl.get((j,i))
            if k: person(ImageDraw.Draw(p),k,ww*.5,qh*1.02,qh*.96,h('#2a1230'))
            im.paste(p,(int(X),int(y)));gd.rectangle((X,y,X+ww,y+qh),fill=(255,150,60) if t<.88 else (70,130,170))
        y+=rh;j+=1
def train(im,ty,th,ppl):
    W=S*Z;y,t,x0=int(W*ty),int(W*th),int(W*.10);d=ImageDraw.Draw(im);d.rectangle((0,W*.80,W,W),fill=h('#0e1230'));d.rectangle((0,W*.80,W,W*.808),fill=h('#2c366c'))
    g=Image.new('RGB',(W,W));ImageDraw.Draw(g).polygon([(x0+W*.03,y+t*.66),(-W*.1,y+t*.45),(-W*.1,y+t*1.1),(x0+W*.03,y+t*.84)],fill=(130,108,56));im=ImageChops.screen(im,g.filter(ImageFilter.GaussianBlur(W*.012)));d=ImageDraw.Draw(im)
    m=Image.new('L',(W,W));ImageDraw.Draw(m).rounded_rectangle((x0,y,W*1.3,y+t),W*.045,fill=255);b=Image.new('RGB',(W,W),h('#ea3c32'));ImageDraw.Draw(b).rectangle((0,y+t*.70,W,W),fill=h('#b22521'));im.paste(b,(0,0),m);d=ImageDraw.Draw(im)
    ww,wy,wq=W*.165*(t/W/.245),y+t*.17,t*.42;R=W*.012;d.rounded_rectangle((x0+W*.020,wy,x0+W*.020+t*.28,wy+wq),R,fill=h('#22305c'))
    for i in range(6):
        X=x0+W*.03+t*.36+i*(ww+t*.12);p=grad(int(ww),int(wq),'#fff8d4','#ffd67c');pd=ImageDraw.Draw(p)
        for u in ppl[i%len(ppl)]: pd.ellipse((ww*u-wq*.19,wq*.28,ww*u+wq*.19,wq*.66),fill=h('#3c1f36'));pd.rounded_rectangle((ww*u-wq*.3,wq*.71,ww*u+wq*.3,wq*1.5),wq*.2,fill=h('#2a1230'))
        q=Image.new('L',p.size);ImageDraw.Draw(q).rounded_rectangle((0,0,p.size[0]-1,p.size[1]-1),R,fill=255);im.paste(p,(int(X),int(wy)),q)
    d.ellipse((x0+W*.017,y+t*.79,x0+W*.047,y+t*.79+W*.03),fill=h('#fff8d0'));d.rectangle((0,W*.962,W,W*.972),fill=h('#56619a'));return im
def make(bs,ppl=[[.5],[],[.3,.7],[.5]],moon=None,tr=(.70,.245)):
    W=S*Z;im=grad(W,W,'#0c1233','#232b62');glow=Image.new('RGB',(W,W))
    if moon: ImageDraw.Draw(im).ellipse([W*v for v in (moon[0]-moon[2],moon[1]-moon[2],moon[0]+moon[2],moon[1]+moon[2])],fill=h('#ffeebc'))
    for b in bs: bld(im,glow,*b)
    im=ImageChops.screen(im,glow.filter(ImageFilter.GaussianBlur(W*.016)).point(lambda v:int(v*.42)));return train(im,*tr,ppl).resize((S,S),Image.LANCZOS)
P5={(0,1):'wave',(1,3):'pair',(2,0):'tea',(3,2):'stand',(4,4):'cat',(2,4):'stand'}
B={'M':make([(.16,.13,.68,5,.78,11,.62,0,P5)]),
   'N':make([(-.03,.33,.30,4,.8,4,.5,1,{}),(.74,.24,.34,4,.8,9,.5,1,{}),(.24,.11,.52,5,.8,21,.6,0,P5)]),
   'O':make([(-.05,.42,.36,5,.8,3,.45,1,{}),(.28,.12,.40,5,.8,14,.55,0,{}),(.66,.30,.42,5,.8,8,.5,1,{})],moon=(.19,.21,.065))}
if __name__=='__main__':
    W=Image.new('RGB',(960,470),(236,234,228));d=ImageDraw.Draw(W);ft=ImageFont.load_default(26)
    for k,(n,im) in enumerate(B.items()):
        im.save(f'/tmp/ic/{n}.png');X=30+k*310
        for s,r,x,y in [(256,56,10,30),(96,22,30,330),(44,22,165,356)]:
            m=Image.new('L',(s*4,s*4));ImageDraw.Draw(m).rounded_rectangle((0,0,s*4-1,s*4-1),r*4,fill=255);W.paste(im.resize((s,s),1),(X+x,y),m.resize((s,s),1))
        d.text((160+k*310,436),n,fill=(60,56,50),font=ft)
    W.save('icon-an.png')
