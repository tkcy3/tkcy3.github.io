# The Town of LIFE のアイコン（決定）。右にマンション、左に小さな月、手前に夜の電車。python3 icon.py 出力先
import sys
from mado3 import *
P={(0,1):'wave',(1,3):'pair',(2,0):'tea',(3,2):'stand',(2,4):'stand'}
im=make([(.41,.17,.80,7,.76,11,.60,0,P)],moon=(.205,.265,.068),tr=(.755,.19))
if __name__=='__main__':
    o=sys.argv[1];im.save(o+'/icon-512.png');im.resize((192,192),1).save(o+'/icon-192.png');im.resize((180,180),1).save(o+'/apple-touch-icon.png');im.crop((70,40,500,470)).resize((32,32),1).save(o+'/favicon.png')

