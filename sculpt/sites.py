import json
from lib import *
import lib
S=json.load(open('sculpt/sites.json'))
WOOD={'#6e4a30','#5a3c28','#3c2a20','#40281c','#4a3a2a','#d8b078','#5a3826','#3c2c20','#3c2c22','#8d6a4a','#8f2f28'}
LAY=dict(box='masonry',tower='masonry',tube='masonry',hex='rock',cone='roof',spike='rock',claw='rock',rock='rock',rock2='rock',orb='plain',crystal='ice',shard='rock',bowl='masonry',ring='wood')
def mats(o):
    X=rot(o.get('rx',0));Y=rot(0,o.get('ry',0));Z=rot(0,0,o.get('rz',0));return Y@X@Z if o.get('ord')=='YXZ' else X@Y@Z
class Q(P):pass
def loc(p,c,M):
    x,y,z=p.x-F(c[0]),p.y-F(c[1]),p.z-F(c[2]);m=M.T.astype(F);return P(m[0,0]*x+m[0,1]*y+m[0,2]*z,m[1,0]*x+m[1,1]*y+m[1,2]*z,m[2,0]*x+m[2,1]*y+m[2,2]*z)
WING=[[0,0],[.34,-.3],[.98,-.26],[.74,.02],[.8,.36],[.48,.2],[.36,.5],[.16,.26],[0,.24]]
def shape(p,sh,w,h,d,i):
    r=min(abs(w),abs(d))/2;g=np.random.default_rng(i)
    if sh=='box':return box(p,(w/2,h/2,d/2),max(.0015,min(w,h,d)*.13))
    if sh in('tower','hex','tube'):
        a,b=(w/2,w*.36) if sh=='tower' else (w/2,w*(.46 if sh=='hex' else .5));q=P(p.x,p.y,p.z*F(w/d))
        if sh=='hex':a_=np.arctan2(p.x,p.z);a_=a_-F(np.pi/3)*np.round(a_/F(np.pi/3));rr=np.hypot(p.x,p.z)*np.cos(a_)
        else:rr=np.hypot(q.x,q.z)
        t=np.clip(p.y/F(h)+.5,0,1);return smax(rr-F(a)-F(b-a)*t,np.abs(p.y)-F(h/2),min(.02,w*.12,h*.4))
    if sh in('cone','spike'):
        q=P(p.x,p.y+F(h/2),p.z*F(w/d));e=cone(q,w/2,h,.1 if sh=='cone' else 0);return e-F(.004 if sh=='cone' else min(.006,r*.2))
    if sh=='crystal':return prism(p,r*.8,h,6,.4,.02)
    if sh=='shard':return (np.abs(p.x)/F(w)+np.abs(p.y)/F(h)+np.abs(p.z)/F(d)-F(.5))*F(min(w,h,d)*.62)
    if sh=='bowl':
        q=p.at((0,h,0));o=ell(q,(w/2,h,d/2));n=ell(q,(max(.01,w/2-.03),max(.01,h-.05),max(.01,d/2-.03)));return np.maximum(np.maximum(o,-n),q.y)
    if sh=='orb':return ell(p,(w/2,h/2,d/2))
    if sh=='ring':return np.hypot(np.hypot(p.x,p.y*F(w/h))-F(w/2),p.z/F(max(.6,min(1.6,d/w))) )-F(max(.0065,.05*w))
    if sh=='claw':
        T=np.linspace(0,1,7);return path(p,[(float((np.sin(t*np.pi*.86)*.34-.08*t)*w),float(t*h),0) for t in T],[float((.15*(1-t)**.75+.004)*min(w,d)*1.05) for t in T],.02)
    if sh=='wing':
        poly=[(x*w,z*d) for x,z in WING];U,V=p.x,p.z;ds=np.full(U.shape,9.,F);ins=np.zeros(U.shape,bool)
        for (ax,az),(bx,bz) in zip(poly,poly[1:]+poly[:1]):
            dx,dz=bx-ax,bz-az;t=np.clip(((U-ax)*dx+(V-az)*dz)/(dx*dx+dz*dz),0,1);ds=np.minimum(ds,np.hypot(U-ax-t*dx,V-az-t*dz));ins^=((az>V)!=(bz>V))&(U<(bx-ax)*(V-az)/((bz-az) if bz!=az else 1e-9)+ax)
        y=np.sin(U/F(w)*2.6)*F(.1*h)+F(.01)*np.cos(U*30);e=np.maximum(np.abs(p.y-y)-F(.011),np.where(ins,-ds,ds))
        sg=lambda t:float(np.sin(t*2.6)*.1*h)
        return np.minimum(e,path(p,[(0,0,0),(.34*w,sg(.34),-.3*d),(.98*w,sg(.98),-.26*d)],[.026,.02,.006],.01))
    k=ell(p,(w/2,h/2,d/2))
    for _ in range(8):
        v=g.normal(size=3);v/=np.linalg.norm(v);k=smax(k,p.x*F(v[0])+p.y*F(v[1])+p.z*F(v[2])-F(g.uniform(.66,.92)*np.sqrt((v[0]*w/2)**2+(v[1]*h/2)**2+(v[2]*d/2)**2)),.02)
    return k
def site(name):
    ops=S[name];pts=[]
    for m,sh,x,y,z,w,h,d,c,o in ops:
        R=max(abs(w),abs(d))*.52;pts+=[(x-R-abs(h)*.5*(sh!='box'),y,z-R),(x+R,y,z+R)]
    top=max(o[3]+(abs(o[6]) if o[1] in('crystal','claw','bowl') else abs(o[6])*.55+.04) for o in ops)
    if name=='Magma Vent':LAY2=dict(LAY,cone='rock')
    else:LAY2=LAY
    m=Model('site'+name.replace(' ',''),(-.6,.08,-.6),(.6,min(1.95,top+.12),.68),.0088,2700,sum(map(ord,name)))
    for i,(mt,sh,x,y,z,w,h,d,c,o) in enumerate(ops):
        o=dict(o);
        if h<0:h=-h;o['rx']=o.get('rx',0)+np.pi
        p=loc(m.p,(x,y,z),mats(o));e=shape(p,sh,w,h,d,i+7).astype(F);big=max(abs(w),abs(h),abs(d))
        if mt=='glow':m.add(e,c,'plain',0,0,min(1,.35+o.get('k',1)*.22),vary=.15);continue
        l='leaf' if mt=='leaf' else 'metal' if mt=='metal' else 'ice' if mt=='ice' else ('cloth' if sh=='box' else 'hide') if mt=='hide' else 'wood' if c in WOOD else LAY2[sh]
        if mt=='metal' and c in('#e0b050','#d2a850','#e8bc5c','#f0c66a','#ffd27a','#caa05a','#cf9560','#b87c4b','#d8b878','#e8d8a8','#f4e4b8'):l='gold'
        if l=='masonry' and min(w,h,d)<.11:l='rock'
        if sh=='ring' and mt!='metal':l='wood'
        rg=0 if min(abs(w),abs(d))<.07 or mt=='metal' or l in('ice','cloth') else {'rock':.02 if sh.startswith('rock') else .009,'masonry':.004,'roof':.004}.get(l,.003)
        m.add(e,c,l,.012 if big>.2 and mt!='metal' else .003,0,rough=rg,rs=.08 if l=='rock' else .05,seed=i%4)
    return m.mesh()
import functools
ALL=[functools.partial(site,n) for n in S]
