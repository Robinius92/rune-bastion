# Own bodies for the 23 fusions that came with the free choice of schools.
# python3 sculpt/run.py pairs <Nr>, then packadd.py own<Name>
from crowns import *
from schools import wheel,chainl,shield,rays,ST,WD,DW
C,S=np.cos,np.sin
D1,D2,D3='#2c2322','#453632','#5e4a42';W1,W2,W3='#2c4452','#4c6878','#7d97a4';I1,I2,I3='#3f7a9e','#6aa6c4','#9cc6d8'
M1,M2='#b3a585','#94876a';K1,K2,K3='#3a3148','#2a2336','#4c4160';SUN='#ffd870';FI='#ff7a1a';VE='#9dff2c';VO='#b9a0ff';AR='#c060ff';WA='#5fc3dd'
glo=lambda m,d,c,g=1,v=.15:m.add(d,c,'plain',0,0,g,vary=v)
around=lambda n,off=0:[(i,i*2*PI/n+off) for i in range(n)]
def foot(m,p,c,c2,r=.48,n=8,trim=None):
    m.add(octo(p,r,r-.03,.09,n),c2,'masonry',0,rough=.006);m.add(octo(p.at((0,.09,0)),r-.09,r-.12,.07,n),c,'masonry',0,rough=.005)
    if trim:m.add(torus(p.at((0,.165,0)),r-.13,.014),trim,'gold')
def ice(m,p,at,r,h,rt=(0,0,0),c=I2,g=0):crys(m,p,at,rt,r,h,c,g)
def wing(m,p,x,at,L,c,n=6,a0=.3,da=.24,lay='hide',back=-.12):
    """fan of n feathers from at, to the side x"""
    for i in range(n):a=a0+i*da;l=L*(1-.07*i);m.add(path(p,[at,(at[0]+x*S(a+.3)*l*.55,at[1]+C(a)*l*.6,at[2]+back*.4),(at[0]+x*S(a)*l,at[1]+C(a)*l,at[2]+back)],[.05,.042,.006],.03),c[i%len(c)],lay,.01)

# ---------- Fire ----------
def chainfire():
    m=new('ownChainfireBattery',1.2);p=m.p;foot(m,p,'#5c5450','#403a3a',.5)
    for s in(-1,1):
        q=p.at((s*.27,.42,-.04),(1.15,s*.12,0));tube(q,.13,.1,.56,.035,m,IR,bore='#ff9a30',bands=(.15,.5,.8));m.add(ell(q,(.14,.12,.14)),IR,'metal',.01)
        blk(m,p.at((s*.27,.26,-.02)),(.12,.14,.2),D2,2+s,.02,'masonry');m.add(ell(p.at((s*.3,.7,.52)),(.075,.075,.075)),'#ff6a14','plain',0,0,1,vary=.4)
    pts=[(-.3,.7,.52),(-.15,.52,.5),(0,.46,.49),(.15,.52,.5),(.3,.7,.52)]
    for a,b in zip(pts,pts[1:]):chainl(m,p,a,b,3,.036,'#ff7a1c')
    m.add(octo(p.at((0,.15,-.3)),.17,.13,.6),D3,'masonry',0,rough=.006);m.add(cyl(p.at((0,.76,-.3)),.16,.03),IR,'metal');flame(m,p,(0,.76,-.3),1.35)
    m.add(torus(p.at((0,.5,-.3)),.16,.02),BR,'gold');return m.mesh()
def kiln():
    m=new('ownFrostfireKiln',1.35);p=m.p;foot(m,p,W2,W1,.5)
    # half burning brick, half ice
    d=lathe(p,[(.12,.36),(.3,.4),(.55,.36),(.75,.22),(.9,.13),(1.1,.12)]);m.add(np.maximum(d,-(p.x+F(.01))),'#8a4a32','masonry',0,rough=.006);m.add(np.maximum(d-F(.03)*m.ridge(.12,4),p.x-F(.01)),I2,'ice',0,rough=.012)
    q=p.at((0,.34,.36),(PI/2,0,0));m.add(torus(q,.15,.035),IR,'metal');glo(m,cyl(q,.14,.05),'#ffb040',1,.4)
    for i in range(5):ice(m,p,(-.27+.045*i,.2+.17*i,.16-.08*i),.05,.24,(.1,0,.8-.08*i),I3 if i%2 else I1)
    for t in(.6,1.4,2.3):glo(m,box(p.at((S(t)*.36,.32,C(t)*.36),(0,t,0)),(.05,.07,.03),.01),'#ff6a14')
    flame(m,p,(.05,1.05,0),.9);ice(m,p,(-.07,1.0,0),.045,.28,(0,0,.25),I3,.4);return m.mesh()
def swamplamp():
    m=new('ownSwampgasLamp',1.5);p=m.p;m.add(ell(p.at((0,.02,0)),(.52,.14,.52)),BK,'soil',0,rough=.03,rs=.08)
    glo(m,cyl(p.at((.12,.115,.18)),.24,.022,.01),'#a8d020',.7,.4)
    m.add(path(p,[(-.12,.02,-.16),(-.18,.45,-.18),(-.06,.95,-.12),(.1,1.3,.02),(.2,1.32,.16)],[.13,.085,.06,.045,.03],.05),'#5a4a34','wood',.02,rough=.014)
    for a,b in(((-.1,.03,-.1),(.05,.02,-.42)),((-.16,.03,-.12),(-.44,.02,.05)),((-.1,.03,-.1),(.3,.02,-.3))):m.add(cap(p,a,b,.07,.02),'#5a4a34','wood',.04,rough=.012)
    m.add(path(p,[(-.08,.9,-.13),(-.3,1.12,-.2),(-.36,1.3,-.16)],[.035,.025,.006],.02),'#5a4a34','wood',.02)
    q=p.at((.2,.78,.18));m.add(cap(p,(.2,1.32,.16),(.2,1.1,.18),.01),IR,'metal');glo(m,ell(q,(.16,.2,.16)),'#d8ff50',1,.4);r=q.ring(6);m.add(path(r,[(0,.24,.06),(0,.08,.18),(0,-.1,.18),(0,-.24,.08)],[.014]*4,.01),IR,'metal')
    m.add(cone(q.at((0,.18,0)),.17,.16),IR,'metal');m.add(cyl(q.at((0,-.22,0)),.1,.025),IR,'metal')
    for i,t in around(6,.5):h=.12+.05*(i%3);m.add(cap(p,(S(t)*.42,.05,C(t)*.42),(S(t)*.42,.05+h,C(t)*.42),.018),'#c9bd98','plain');m.add(ell(p.at((S(t)*.42,.07+h,C(t)*.42)),(.07,.04,.07)),FI if i%2 else VE,'plain',0,0,.7,vary=.3)
    return m.mesh()
def flamemirror():
    m=new('ownFlameMirror',1.55);p=m.p;foot(m,p,K1,K2,.46,8,GO);m.add(octo(p.at((0,.15,0)),.2,.13,.25),K3,'masonry')
    q=p.at((0,.88,0),(-.22,0,0));u=q.at((0,0,0),(PI/2,0,0))
    m.add(np.maximum(ell(q,(.4,.52,.1)),-ell(q.at((0,0,.12)),(.34,.45,.1))),GO,'gold',0,rough=.004);glo(m,ell(q.at((0,0,.0)),(.35,.46,.045)),'#ff7a28',1,.7);glo(m,np.maximum(ell(q.at((0,0,.006)),(.33,.44,.045)),np.abs(m.noise(.11,6))-F(.14)),'#e070ff',1)
    for i in range(9):a=-1.9+i*.475;m.add(path(q,[(S(a)*.39,C(a)*.5,0),(S(a+.12)*.48,C(a+.12)*.6,0),(S(a)*.52,C(a)*.7,0)],[.04,.03,.005],.02),'#b0401c' if i%2 else GO,'gold',.01)
    for x in(-1,1):m.add(path(p,[(x*.16,.25,0),(x*.44,.5,-.02),(x*.42,.85,-.03)],[.05,.04,.03],.03),IR,'metal',.01)
    return m.mesh()
def pyre():
    m=new('ownPyreofDawn',1.6);p=m.p;foot(m,p,M1,M2,.5,8,GO);r=p.ring(4,PI/4);m.add(cap(r,(0,.12,.36),(0,.7,.3),.045),M1,'rock',0,rough=.004);m.add(ell(r.at((0,.74,.295)),(.06,.05,.06)),GO,'gold')
    m.add(np.maximum(lathe(p,[(.55,.1),(.68,.3),(.82,.4)]),-lathe(p,[(.66,.06),(.76,.28),(.86,.4)])),GO,'gold',0,rough=.004);m.add(octo(p.at((0,.15,0)),.13,.1,.45),M2,'masonry')
    for i,t in around(5):glo(m,path(p,[(S(t)*.2,.74,C(t)*.2),(S(t+.6)*.25,.95,C(t+.6)*.25),(S(t+1.2)*.13,1.2+.05*(i%2),C(t+1.2)*.13)],[.1,.07,.006],.04),'#ff8a20' if i%2 else '#ffb830',1,.4)
    glo(m,path(p,[(0,.72,0),(.03,1.1,0),(0,1.5,0)],[.17,.11,.006],.05),'#fff0a0',1,.3)
    for i,t in around(8,.39):m.add(cone(p.at((S(t)*.4,.8,C(t)*.4),(0,t,0)).at((0,0,0),(1.1,0,0)),.035,.16),GO,'gold')
    return m.mesh()
def steam():
    m=new('ownSteamEngine',1.3,7000,1,.58);p=m.p;m.add(box(p.at((0,.07,0)),(.52,.07,.42),.02),'#5a4a3e','masonry',0,rough=.006)
    q=p.at((0,.42,0),(0,0,PI/2));m.add(cyl(q,.24,.38,.04),'#a8653a','metal')
    for x in(-.34,-.12,.12,.34):m.add(torus(p.at((x,.42,0),(0,0,PI/2)),.24,.022),BR,'gold')
    for x in(-.25,.25):m.add(box(p.at((x,.2,0)),(.06,.12,.24),.01),IR,'metal')
    wheel(m,p.at((.0,.42,.31),(0,PI/2,0)),.25,'#8a2f22');m.add(cap(p,(.12,.5,.36),(-.4,.6,.36),.024),ST,'metal');m.add(box(p.at((-.42,.6,.3)),(.09,.07,.1),.015),BR,'gold')
    m.add(rnd(p.at((-.26,.6,-.05)),.08,.07,.46),IR,'metal');m.add(cyl(p.at((-.26,1.07,-.05)),.11,.04,.01,.13),BR,'gold');m.add(rnd(p.at((.2,.62,-.05)),.1,.1,.12),BR,'gold');m.add(ell(p.at((.2,.75,-.05)),(.1,.08,.1)),BR,'gold')
    g=p.at((.41,.42,0),(0,0,-PI/2));m.add(torus(g,.13,.024),IR,'metal');glo(m,cyl(g,.12,.02),'#ff8a30',1,.4);u=p.at((.2,.93,.03),(PI/2,0,0));m.add(cyl(u,.1,.025),'#e8e0cc','plain');m.add(torus(u,.1,.018),BR,'gold');m.add(cap(p,(.2,.93,.065),(.25,.985,.065),.009),RD,'plain')
    return m.mesh()
# ---------- Steel ----------
def armory():
    m=new('ownEnvenomedArmory',1.3);p=m.p;foot(m,p,'#656b74','#4b5058',.5)
    m.add(np.maximum(ell(p.at((0,.34,0)),(.26,.24,.26)),-ell(p.at((0,.55,0)),(.2,.18,.2))),IR,'metal',0,rough=.004);glo(m,cyl(p.at((0,.48,0)),.2,.02),VE,1,.4);m.add(torus(p.at((0,.5,0)),.22,.03),BR,'gold')
    for i,t in around(7,.2):
        a=(S(t)*.12,.42,C(t)*.12);b=(S(t)*.33,1.02+.08*(i%3),C(t)*.33);m.add(cap(p,a,b,.014),WD,'wood');d=np.subtract(b,a);d=d/np.linalg.norm(d);e=tuple(np.add(b,d*.17));m.add(cap(p,b,e,.045,.004),'#a8e040' if i%2 else ST,'metal');glo(m,ell(p.at(tuple(np.add(b,(0,-.05,0)))),(.026,.04,.026)),VE)
    for i,t in around(4,PI/4):shield(m,p.at((S(t)*.4,.3,C(t)*.4),(0,t,0)).at((0,0,0),(-.25,0,0)),1.25,'#4f7a26')
    return m.mesh()
def swordgate():
    m=new('ownSwordgate',1.6,7200,1,.6);p=m.p;m.add(box(p.at((0,.05,0)),(.56,.06,.34),.015),K2,'masonry',0,rough=.006)
    a=.0
    for x in(-1,1):
        q=p.at((x*.33,.7,0),(0,0,x*.0));m.add(np.maximum(box(q,(.085,.62,.045),.02),(np.abs(q.x)*F(.5)+q.y-F(.6))),ST,'metal',0,rough=.003);glo(m,box(q.at((0,-.02,.04)),(.02,.42,.012),.005),AR);m.add(box(q.at((0,-.5,0)),(.17,.045,.08),.015),GO,'gold')
    m.add(path(p,[(-.33,1.18,0),(-.18,1.34,0),(0,1.4,0),(.18,1.34,0),(.33,1.18,0)],[.045,.05,.055,.05,.045],.03),K3,'rock',.01,rough=.006);glo(m,ell(p.at((0,1.4,.04)),(.065,.075,.05)),'#ecb0ff')
    glo(m,np.maximum(box(p.at((0,.65,0)),(.24,.55,.012),.004),np.abs(m.noise(.1,3))-F(.09)),AR,.8,.5)
    for i in range(5):x=-.2+.1*i;y=1.05-.05*abs(i-2);q=p.at((x,y,.12));m.add(cap(q,(0,0,0),(0,-.38,0),.026,.004),'#c8d0dc','metal');m.add(box(q,(.05,.012,.018),.005),GO,'gold');m.add(cap(q,(0,.0,0),(0,.09,0),.013),DW,'wood')
    return m.mesh()
def ricochet():
    m=new('ownRicochetWorks',1.35);p=m.p;foot(m,p,'#7d838b','#656b74',.5);m.add(octo(p.at((0,.15,0)),.24,.18,.4),'#656b74','masonry',0,rough=.005)
    u=p.at((0,.72,0),(0,0,PI/2));m.add(np.maximum(cyl(u,.4,.07,.015),-cyl(u,.3,.2)),WD,'wood');m.add(torus(p.at((.07,.72,0),(0,0,PI/2)),.4,.02),IR,'metal');m.add(torus(p.at((-.07,.72,0),(0,0,PI/2)),.4,.02),IR,'metal')
    r=u.ring(6);m.add(cap(r,(0,0,0),(0,0,.34),.022),IR,'metal');m.add(cyl(u,.08,.12),BR,'gold')
    for i,t in around(12):m.add(ell(p.at((0,.72+S(t)*.4,C(t)*.4)),(.045,.045,.045)),'#3a4048','metal')
    for x in(-1,1):m.add(path(p,[(x*.24,.1,.05),(x*.2,.45,.02),(x*.13,.72,0)],[.07,.05,.05],.03),'#3f8c84','wood',.01);m.add(ell(p.at((x*.14,.72,0)),(.05,.07,.07)),BR,'gold')
    tube(p.at((0,1.06,.1),(1.35,0,0)),.09,.075,.42,.025,m,IR,bore='#9ffff0',bands=(.2,.7));return m.mesh()
# ---------- Frost ----------
def fence():
    m=new('ownLightningFence',1.5,7000,1,.6);p=m.p;m.add(ell(p.at((0,.02,0)),(.56,.11,.4)),W1,'rock',0,rough=.02)
    for x in(-.4,0,.4):
        h=1.25 if x==0 else 1.0;m.add(box(p.at((x,.14,0)),(.11,.1,.13),.02),W2,'masonry',0,rough=.006);ice(m,p,(x,.2,0),.085,h-.3,(0,.3,0),I2);m.add(torus(p.at((x,.3,0)),.1,.022),'#b8763c','metal');m.add(torus(p.at((x,h*.58,0)),.085,.02),'#b8763c','metal');glo(m,ell(p.at((x,h-.1,0)),(.07,.07,.07)),'#d8c8ff')
    g=np.random.default_rng(4)
    for a,b in((-.4,0),(0,.4)):
        for y in(.4,.6,.8):glo(m,path(p,[(a+(b-a)*i/5,y+(g.uniform(-.06,.06) if 0<i<5 else 0),g.uniform(-.03,.03)) for i in range(6)],[.017]*6,.004),'#a8e0ff' if y==.6 else VO)
    for i in range(7):x=-.45+.15*i;ice(m,p,(x,.05,.2*(-1)**i),.04,.2,(.3*(-1)**i,0,0),I3)
    return m.mesh()
def cairn():
    m=new('ownWinterCairn',1.45);p=m.p;m.add(ell(p.at((0,.02,0)),(.5,.12,.5)),'#c8d8e0','ice',0,rough=.02)
    y=.13
    for i,(r,h) in enumerate(((.4,.13),(.33,.11),(.27,.12),(.2,.09),(.15,.1))):
        q=p.at((.03*(-1)**i,y+h*.5,.02*(i%3-1)),(.06*(-1)**i,i*1.3,.05));m.add(ell(q,(r,h*.85,r*.86))-F(.012)*m.ridge(.13,i),S1 if i%2 else S2_,'rock',0,rough=.01);m.add(np.maximum(ell(q.at((0,.022,0)),(r*.99,h*.85,r*.85)),-(q.y-F(h*.35))+F(.015)*m.noise(.1,i)),'#dcebf2','ice',0,rough=.004);y+=h*1.45
    ice(m,p,(0,y-.02,0),.075,.3,(.05,0,.1),I3,.5)
    for i,t in around(6,.3):ice(m,p,(S(t)*.42,.03,C(t)*.42),.05,.24+.06*(i%3),(.35*C(t),0,-.35*S(t)),I2 if i%2 else I1)
    for i,t in around(3,.9):glo(m,box(p.at((S(t)*.36,.3,C(t)*.33),(0,t,0)),(.035,.05,.03),.01),'#8fe4ff')
    return m.mesh()
S2_='#81745e'
def auroraspire():
    m=new('ownAuroraSpire',1.7,7000,1,.6);p=m.p;foot(m,p,M1,W2,.46,8,GO)
    q=p.twist(1.6);m.add(prism(q.at((0,.14,0)),.17,1.35,6,.5,.05),I3,'ice',0,rough=.004)
    for k,(c,R) in enumerate((('#5fffb0',.42),('#7fd8ff',.36),('#d080ff',.48))):
        pts=[(S(k*2.1+i*.33)*R*(1-.03*i),.42+.14*k+.05*i+.04*S(i*1.3),C(k*2.1+i*.33)*R*(1-.03*i)) for i in range(11)]
        d=None
        for y in(0,.045,.09,.135,.18):e=path(p,[(a,b+y*min(1,.3*min(i,10-i)+.2),c_) for i,(a,b,c_) in enumerate(pts)],[.013]*11,.012);d=e if d is None else smin(d,e,.02)
        glo(m,d,c,.75,.35)
    m.add(torus(p.at((0,1.28,0)),.13,.02),GO,'gold');glo(m,ell(p.at((0,1.56,0)),(.05,.08,.05)),'#e8fff4')
    for i,t in around(5):ice(m,p,(S(t)*.36,.1,C(t)*.36),.05,.24,(.3*C(t),0,-.3*S(t)),I2)
    return m.mesh()
def shadowglass():
    m=new('ownShadowglass',1.5);p=m.p;foot(m,p,K1,K2,.48)
    for i,(a,h,x) in enumerate(((-.2,1.1,-.12),(.12,1.32,.06),(.34,.85,.2))):q=p.at((x,.1,-.05*i+.06),(0,.5*i-.4,-a*.5));m.add(np.maximum(prism(q,.17-.02*i,h,4,.7,.05),np.abs(q.z)-F(.06)),'#1c1a2c' if i%2 else '#28304a','ice',0,rough=.004);glo(m,np.maximum(prism(q.at((0,.06,0)),.1,h*.8,4,.8,0),np.abs(q.z)-F(.066)),'#5a3aa0',.7,.8)
    # the caught shade
    q=p.at((.03,.62,.13));glo(m,ell(q.at((0,.17,0)),(.075,.09,.03)),'#d8c0ff',.9);glo(m,path(q,[(0,.08,0),(0,-.1,0),(.03,-.36,0)],[.075,.09,.01],.04),'#a880ff',.8,.4)
    for x in(-1,1):glo(m,path(q,[(x*.05,.03,0),(x*.16,.1,.01),(x*.17,.26,.01)],[.03,.022,.008],.02),'#a880ff',.8);glo(m,ell(q.at((x*.028,.185,.028)),(.013,.018,.012)),'#ffffff')
    for i,t in around(6,.2):ice(m,p,(S(t)*.4,.08,C(t)*.4),.055,.22+.08*(i%2),(.4*C(t),0,-.4*S(t)),'#2c3450' if i%2 else I1)
    for x in(-1,1):chainl(m,p,(x*.42,.12,.25),(x*.12,.55,.16),7,.026)
    return m.mesh()
def snowlotus():
    m=new('ownSnowLotus',1.1,7200,1,.6);p=m.p;m.add(octo(p,.5,.47,.1),'#6f8a7c','masonry',0,rough=.006);m.add(cyl(p.at((0,.11,0)),.4,.02,.01),I1,'ice');m.add(torus(p.at((0,.11,0)),.42,.03),'#4fb07c','rock')
    for l,(n,R,h,tl,c) in enumerate(((8,.42,.3,1.05,'#8fc4dc'),(8,.32,.4,.66,'#bfe2f0'),(6,.2,.45,.3,'#eaf8ff'))):
        for i,t in around(n,l*.35):q=p.at((S(t)*.1,.14,C(t)*.1),(0,t,0)).at((0,0,0),(tl,0,0));d=np.maximum(ell(q.at((0,h*.55,0)),(.115,h*.62,.05)),-ell(q.at((0,h*.6,-.045)),(.09,h*.56,.045)));m.add(d,c,'ice',.004)
    glo(m,ell(p.at((0,.42,0)),(.09,.13,.09)),'#8fffe0');
    for i,t in around(8):glo(m,cap(p,(0,.4,0),(S(t)*.12,.6,C(t)*.12),.009),'#ffe08a');glo(m,ell(p.at((S(t)*.12,.61,C(t)*.12)),(.02,.02,.02)),'#ffe08a')
    for i,t in around(4,.4):m.add(ell(p.at((S(t)*.46,.13,C(t)*.46)),(.12,.018,.12)),'#4fb07c','leaf')
    return m.mesh()
# ---------- Storm ----------
def eelpit():
    m=new('ownEelPit',1.35,7200,1,.6);p=m.p;m.add(np.maximum(cyl(p.at((0,.13,0)),.5,.15,.03),-cyl(p.at((0,.3,0)),.39,.14)),'#4c4a5c','masonry',0,rough=.01);glo(m,cyl(p.at((0,.19,0)),.4,.02),'#7fb02a',.7,.5)
    def eel(pts,rs,c,at,yaw):
        q=p.at(at,(0,yaw,0));m.add(path(q,pts,rs,.05),c,'hide',.02,rough=.004);m.add(path(q,[(a,b+.03,c_-.04) for a,b,c_ in pts],[r*.72 for r in rs],.05),VE,'plain',.0,0,.75,vary=.4)
        e=pts[-1];d=q.at(e);m.add(ell(d.at((0,.0,.05)),(.09,.065,.14)),c,'hide',.03);m.cut(ell(d.at((0,-.02,.17)),(.06,.022,.09)));glo(m,ell(d.at((0,-.02,.1)),(.045,.02,.05)),'#e8d8ff')
        for x in(-1,1):glo(m,ell(d.at((x*.06,.03,.1)),(.02,.02,.02)),'#f0ff80')
    eel([(0,.05,-.1),(.05,.45,-.2),(0,.9,-.1),(0,1.05,.12)],[.12,.105,.085,.075],'#3a4a30',(-.05,0,-.05),0);eel([(0,.05,0),(0,.42,-.12),(0,.62,.06)],[.1,.085,.065],'#4c3d62',(.2,0,.1),.8);eel([(0,.05,0),(0,.36,-.1),(0,.52,.05)],[.09,.08,.06],'#2f5248',(-.22,0,.12),-.7)
    g=np.random.default_rng(9)
    for i,t in around(6,.3):m.add(ell(p.at((S(t)*.47,.29,C(t)*.47)),(.09,.05,.09)),'#6a6474','rock',.01,rough=.01);m.add(cap(p,(S(t)*.47,.3,C(t)*.47),(S(t)*.44,.44,C(t)*.44),.022),'#b8763c','metal');glo(m,ell(p.at((S(t)*.44,.46,C(t)*.44)),(.035,.035,.035)),'#d8c8ff')
    return m.mesh()
def lighthouse():
    m=new('ownStormLighthouse',1.85,7200,1,.56);p=m.p;m.add(ell(p.at((0,.03,0)),(.52,.17,.5)),'#4c4a5c','rock',0,rough=.035,rs=.09)
    d=lathe(p,[(.1,.29),(.5,.22),(1.05,.17)]);m.add(d,'#d0c8b8','masonry',0,rough=.004)
    for y in(.3,.62,.94):m.add(np.maximum(d-F(.008),np.abs(p.y-F(y))-F(.075)),'#5a3f86','masonry',0,rough=.004)
    m.add(octo(p.at((0,1.05,0)),.24,.26,.05),IR,'metal');r=p.ring(8);m.add(cap(r,(0,1.1,.24),(0,1.22,.24),.01),IR,'metal');m.add(torus(p.at((0,1.22,0)),.24,.011),IR,'metal')
    r=p.ring(6);m.add(cap(r,(0,1.1,.15),(0,1.42,.15),.014),GO,'gold');glo(m,ell(p.at((0,1.26,0)),(.12,.14,.12)),'#fff0b8');m.add(cone(p.at((0,1.41,0)),.21,.2),'#4a3570','roof');m.add(cap(p,(0,1.6,0),(0,1.82,0),.014,.004),'#b8763c','metal');glo(m,ell(p.at((0,1.68,0)),(.036,.036,.036)),VO)
    door(m,p.at((0,.12,.27)),.07,.13);
    for y,t in((.48,.0),(.8,.0)):slit(m,p.at((0,y,.22-.05*(y-.4))),.02,.06)
    for i,t in around(7,.4):blk(m,p.at((S(t)*.45,.08,C(t)*.42),(0,t,.3)),(.07,.07+.03*(i%2),.06),'#5e5a6c',i)
    return m.mesh()
def drum():
    m=new('ownFortuneDrum',1.4,7000,1,.58);p=m.p;m.add(box(p.at((0,.07,0)),(.5,.07,.4),.02),'#6f8a7c','masonry',0,rough=.006);m.add(box(p.at((0,.15,0)),(.44,.025,.34),.01),RD,'cloth')
    u=p.at((0,.64,0),(PI/2,0,0));m.add(cyl(u,.33,.2,.04)-F(.03)*np.clip(1-(u.y/F(.2))**2,0,1),RD,'wood')
    for z in(-1,1):m.add(cyl(p.at((0,.64,z*.205),(PI/2,0,0)),.3,.012),'#e8dcc0','cloth');m.add(torus(p.at((0,.64,z*.2),(PI/2,0,0)),.315,.026),GO,'gold')
    r=u.ring(14);
    for z in(-.16,.16):m.add(ell(r.at((0,z,.345)),(.018,.018,.018)),GO,'gold')
    glo(m,np.maximum(torus(p.at((0,.64,.215),(PI/2,0,0)),.13,.022),-(np.abs(p.x)-F(.02))*0-1),'#4fffa0');glo(m,box(p.at((0,.64,.215),(0,0,PI/4)),(.045,.045,.012),.004),'#4fffa0')
    for x in(-1,1):m.add(cap(p,(x*.42,.12,0),(x*.42,1.05,0),.04),DW,'wood');m.add(cap(p,(x*.42,.64,0),(x*.32,.64,0),.03),GO,'gold')
    m.add(path(p,[(-.56,1.16,0),(-.42,1.06,0),(0,1.1,0),(.42,1.06,0),(.56,1.16,0)],[.03,.05,.055,.05,.03],.03),RD,'wood',.01);glo(m,bolt_(p,(-.3,1.3,0),(.3,1.3,0)),VO);glo(m,ell(p.at((0,1.24,0)),(.06,.06,.06)),'#d8c8ff')
    for x in(-1,1):m.add(cap(p,(x*.3,1.05,.02),(x*.3,.98,.02),.008),GO,'gold');glo(m,ell(p.at((x*.42,.96,.09)),(.055,.075,.055)),'#ffb060')
    return m.mesh()
def bolt_(p,a,b,n=6,j=.05,seed=2):
    g=np.random.default_rng(seed);a,b=np.array(a),np.array(b);return path(p,[tuple(a+(b-a)*i/n+(g.uniform(-j,j,3) if 0<i<n else 0)) for i in range(n+1)],[.015]*(n+1),.004)
# ---------- Venom ----------
def chapel():
    m=new('ownLeechChapel',1.6,7200,1,.58);p=m.p;m.add(box(p.at((0,.05,0)),(.48,.05,.5),.015),M2,'masonry',0,rough=.006)
    m.add(box(p.at((0,.34,-.03)),(.3,.27,.4),.01),M1,'masonry',0,rough=.005);q=np.maximum((np.abs(p.x)*F(.8)+(p.y-F(.95))*F(.6)),np.maximum(np.abs(p.z+F(.03))-F(.43),F(.58)-p.y));m.add(q,'#5c6a34','roof',0,rough=.006)
    m.add(box(p.at((0,.75,.36)),(.12,.28,.1),.01),M1,'masonry',0,rough=.004);m.add(cone(p.at((0,1.02,.36)),.17,.32),'#5c6a34','roof');m.add(cap(p,(0,1.3,.36),(0,1.52,.36),.013),GO,'gold');m.add(cap(p,(-.055,1.44,.36),(.055,1.44,.36),.013),GO,'gold')
    glo(m,np.maximum(cyl(p.at((0,.66,.46),(PI/2,0,0)),.075,.02),0*p.x-1),'#c8ff60',1,.4);door(m,p.at((0,.1,.38)),.08,.15,'#4a3222')
    for s in(-1,1):
        for z in(-.25,.05):glo(m,ell(p.at((s*.3,.36,z)),(.02,.12,.05)),'#b8ff50',1,.4)
        # leeches crawl over the walls
        m.add(path(p,[(s*.42,.06,.3),(s*.36,.26,.24),(s*.33,.45,.14),(s*.29,.66,.1)],[.075,.07,.055,.025],.04),'#5a2436','hide',.01,rough=.005);m.add(ell(p.at((s*.42,.08,.35)),(.07,.06,.08)),'#7a2c40','hide',.02)
    m.add(path(p,[(.02,.92,-.35),(-.03,.96,-.12),(.02,.96,.08)],[.05,.065,.03],.04),'#5a2436','hide',.01,rough=.005);glo(m,torus(p.at((0,1.42,.36),(PI/2,0,0)),.1,.012),SUN);return m.mesh()
def mill():
    m=new('ownFeatherblightMill',1.65,7200,1,.62);p=m.p;m.add(ell(p.at((0,.02,0)),(.46,.1,.46)),BK,'soil',0,rough=.02);m.add(octo(p.at((0,.05,-.08)),.3,.18,.8),'#8a8a5c','wood',0,rough=.007);m.add(cone(p.at((0,.84,-.08)),.27,.32),'#5c6a34','roof')
    door(m,p.at((0,.08,.2)),.07,.13);slit(m,p.at((0,.55,.13)),.025,.06,VE)
    h=p.at((0,.86,.2));m.add(cap(p,(0,.86,-.1),(0,.86,.27),.04),DW,'wood');m.add(ell(h.at((0,0,.06)),(.065,.065,.05)),BR,'gold')
    for i,t in around(4,.45):
        a=S(t),C(t);m.add(cap(h,(0,0,.03),(a[0]*.66,a[1]*.66,.03),.016),DW,'wood')
        for j in range(7):r=.17+.075*j;b=(a[0]*r,a[1]*r,.03);L=.21-.012*j;m.add(cap(h,b,(b[0]+(a[1]*.95+a[0]*.35)*L,b[1]+(-a[0]*.95+a[1]*.35)*L,.02),.026,.006),'#c8ccb0' if j%2 else '#8fae6a','hide')
    for i,t in around(6,.2):glo(m,ell(p.at((S(t)*.4,.09,C(t)*.4)),(.045,.035,.045)),VE,.9)
    return m.mesh()
# ---------- Stone, Shadow, Wind, Water ----------
def gargoyle():
    m=new('ownGargoyleCrypt',1.5,7600,1,.62);p=m.p;blk(m,p.at((0,.06,0)),(.5,.07,.46),K2,1);m.add(box(p.at((0,.36,-.04)),(.33,.26,.3),.02),K3,'masonry',0,rough=.007);m.add(box(p.at((0,.65,-.04)),(.4,.04,.36),.012),K1,'rock',0,rough=.006)
    glo(m,np.minimum(box(p.at((0,.27,.27)),(.1,.13,.012),.004),cyl(p.at((0,.4,.27),(PI/2,0,0)),.1,.012)),'#8a40e0',.9,.6);m.add(np.maximum(box(p.at((0,.3,.27)),(.15,.23,.03),.01),-np.minimum(box(p.at((0,.25,.27)),(.1,.16,.2),.004),cyl(p.at((0,.4,.27),(PI/2,0,0)),.1,.2))),S3,'rock')
    def garg(q,s):
        c='#77728a';m.add(ell(q.at((0,.14*s,0),(.35,0,0)),(.11*s,.16*s,.1*s)),c,'rock',.02,rough=.006);m.add(ell(q.at((0,.33*s,.07*s)),(.075*s,.075*s,.085*s)),c,'rock',.03,rough=.004);m.add(ell(q.at((0,.3*s,.14*s)),(.045*s,.035*s,.05*s)),c,'rock',.02)
        for x in(-1,1):
            m.add(path(q,[(x*.05*s,.38*s,.05*s),(x*.1*s,.47*s,.02*s),(x*.07*s,.54*s,.04*s)],[.024*s,.018*s,.004],.02),'#4c4860','rock',.01);glo(m,ell(q.at((x*.032*s,.35*s,.14*s)),(.014*s,.012*s,.012*s)),'#d080ff')
            m.add(path(q,[(x*.08*s,.2*s,.03*s),(x*.12*s,.08*s,.12*s),(x*.09*s,.0,.14*s)],[.04*s,.032*s,.03*s],.03),c,'rock',.02);m.add(ell(q.at((x*.1*s,.05*s,0)),(.06*s,.07*s,.1*s)),c,'rock',.02)
            tip=(x*.38*s,.5*s,-.1*s);root=(x*.06*s,.24*s,-.07*s);m.add(cap(q,root,tip,.024*s,.008),c,'rock',.01)
            for e in((x*.42*s,.27*s,-.12*s),(x*.3*s,.12*s,-.11*s)):m.add(cap(q,tip,e,.012*s,.005),c,'rock');
            tri=np.maximum(np.maximum(np.abs(q.z+F(.1*s))-F(.012*s),(q.y-F(.24*s))-F(.68)*(q.x*x-F(.06*s))),np.maximum((F(.1*s)-q.y),(q.x*x-F(.4*s))));m.add(tri,'#57526a','hide',.01)
    garg(p.at((0,.68,-.04)),1.25);garg(p.at((-.4,.12,.33),(0,-.3,0)),.68);garg(p.at((.4,.12,.33),(0,.3,0)),.68);return m.mesh()
def dune():
    m=new('ownDuneCaller',1.45,7000,1,.6);p=m.p;d=ell(p.at((0,.0,0)),(.56,.2,.56))-F(.02)*np.sin(p.x*F(26)+p.z*F(12)+F(2)*m.noise(.3,2));m.add(d,'#c8a468','soil',0,rough=.01)
    # a sandstone face half buried, and a sand devil above it
    q=p.at((0,.2,.12),(-.35,0,0));m.add(np.maximum(ell(q,(.25,.33,.22)),-p.y),'#a8804a','rock',.03,rough=.01);m.add(box(q.at((0,.12,.19)),(.19,.03,.05),.015),'#8f6a3c','rock',.02);m.add(box(q.at((0,.0,.225)),(.03,.09,.035),.012),'#8f6a3c','rock',.02)
    for x in(-1,1):glo(m,ell(q.at((x*.09,.055,.2)),(.045,.025,.03)),'#ffe08a')
    m.cut(ell(q.at((0,-.13,.23)),(.09,.035,.07)));glo(m,ell(q.at((0,-.13,.16)),(.08,.03,.04)),'#ffd070',.8)
    for k in range(3):pts=[(S(k*2.1+i*.75)*(.06+.018*i),.4+.066*i,C(k*2.1+i*.75)*(.06+.018*i)-.1) for i in range(15)];m.add(path(p,pts,[.045+.0025*i-.02*max(0,i-12) for i in range(15)],.02),('#e0c088','#c8a468','#a9d8cc')[k],'soil' if k<2 else 'plain',.01,0,.0 if k<2 else .6)
    for i,t in around(5,.35):blk(m,p.at((S(t)*.46,.13,C(t)*.46),(.2*C(t),t,-.25*S(t))),(.055,.14+.06*(i%2),.045),'#a8804a',i)
    return m.mesh()
def prismfountain():
    m=new('ownPrismFountain',1.5,7000,1,.6);p=m.p;m.add(np.maximum(cyl(p.at((0,.1,0)),.5,.11,.03),-cyl(p.at((0,.23,0)),.42,.1)),M1,'masonry',0,rough=.005);m.add(cyl(p.at((0,.15,0)),.43,.018),WA,'ice');m.add(torus(p.at((0,.21,0)),.46,.026),GO,'gold')
    m.add(rnd(p.at((0,.1,0)),.12,.08,.42),M2,'rock');m.add(np.maximum(cyl(p.at((0,.52,0)),.26,.045,.015,.28),-cyl(p.at((0,.57,0)),.23,.03)),M1,'rock');m.add(cyl(p.at((0,.545,0)),.24,.012),WA,'ice')
    q=p.at((0,.62,0),(0,.4,0));glo(m,np.maximum(prism(q,.13,.42,3,.0,.0),0*p.x-1),'#cfeaff',.32,.3);m.add(torus(p.at((0,.6,0)),.13,.022),GO,'gold')
    for k,c in enumerate(('#ff5a4a','#ffb030','#ffe860','#5fe070','#4fb8ff','#a070ff')):
        R=.50-.034*k;glo(m,np.maximum(torus(p.at((0,.62,0),(PI/2,0,0)),R,.02),F(.6)-p.y),c,.5,.1)
    for i,t in around(6):m.add(path(p,[(S(t)*.25,.56,C(t)*.25),(S(t)*.32,.5,C(t)*.32),(S(t)*.36,.17,C(t)*.36)],[.016,.018,.024],.02),'#bfeaf8','ice',.01)
    for x in(-1,1):m.add(ell(p.at((x*.44,.62,0)),(.12,.07,.09)),'#e8f0f4','cloth',.03,rough=.012)
    return m.mesh()
def ravens():
    m=new('ownRavenRoost',1.7,7600,1,.62);p=m.p;m.add(ell(p.at((0,.02,0)),(.46,.12,.46)),K2,'soil',0,rough=.025);T='#4a4048'
    m.add(path(p,[(0,.02,0),(.05,.4,0),(-.03,.75,0),(.04,1.05,0)],[.14,.09,.075,.05],.05),T,'wood',.03,rough=.014)
    B=[[(.03,.6,0),(.25,.8,.1),(.45,.9,.12)],[(-.01,.72,0),(-.24,.92,.05),(-.44,1.2,.02)],[(0,.95,0),(.2,1.2,-.05),(.26,1.42,-.05)],[(.02,.5,0),(-.2,.62,.18),(-.32,.72,.3)],[(.02,1,0),(-.08,1.25,-.1),(-.02,1.5,-.14)]]
    for b in B:m.add(path(p,b,[.05,.032,.01],.03),T,'wood',.03,rough=.008)
    for i,t in around(5,.2):m.add(cap(p,(0,.06,0),(S(t)*.36,.03,C(t)*.36),.07,.02),T,'wood',.04,rough=.01)
    def raven(q,s,open=0):
        c='#23202e';m.add(ell(q.at((0,.09*s,0),(.55,0,0)),(.055*s,.1*s,.06*s)),c,'hide',.02);m.add(ell(q.at((0,.19*s,.06*s)),(.042*s,.04*s,.048*s)),c,'hide',.02);m.add(cone(q.at((0,.185*s,.09*s),(1.6,0,0)),.02*s,.075*s),'#6a6058','plain');m.add(path(q,[(0,.05*s,-.05*s),(0,-.03*s,-.17*s)],[.035*s,.02*s],.01),c,'hide',.02)
        for x in(-1,1):
            glo(m,ell(q.at((x*.028*s,.2*s,.085*s)),(.011*s,.011*s,.011*s)),'#d080ff')
            if open:wing(m,q,x,(x*.04*s,.13*s,0),.36*s,('#23202e','#343048'),5,.55,.26)
            else:m.add(ell(q.at((x*.05*s,.085*s,-.02*s),(.6,0,0)),(.02*s,.1*s,.05*s)),'#343048','hide',.01)
    raven(p.at((.42,.92,.12),(0,.6,0)),1.05);raven(p.at((-.43,1.21,.02),(0,-.4,0)),1.0);raven(p.at((-.3,.74,.28),(0,-.2,0)),.95);raven(p.at((.02,1.28,.02)),1.35,1)
    m.add(np.maximum(ell(p.at((.12,1.06,.02)),(.17,.075,.15)),-ell(p.at((.12,1.12,.02)),(.13,.07,.11))),'#5a4a3c','wood',0,rough=.014)
    for i,t in around(4,.6):skull(m,p.at((S(t)*.34,.1,C(t)*.34),(0,t,0)),.55,'#b8ad8c','#c46bff')
    return m.mesh()
ALL=[chainfire,kiln,swamplamp,flamemirror,pyre,steam,armory,swordgate,ricochet,fence,cairn,auroraspire,shadowglass,snowlotus,eelpit,lighthouse,drum,chapel,mill,gargoyle,dune,prismfountain,ravens]
