# Own bodies for the great towers of Fire, Frost and Water: hall towers, hybrids, triples, ultimates.
# python3 sculpt/run.py crowns2 <Nr>, then packadd.py <Name>
from crowns import *
D1,D2,D3='#2c2322','#453632','#5e4a42';W1,W2,W3='#2c4452','#4c6878','#7d97a4';I1,I2,I3='#3f7a9e','#6aa6c4','#9cc6d8';CO='#b5713f';SH='#94866e'
C,S=np.cos,np.sin
def rim(m,p,r,y,n,f):
    for i in range(n):t=i*2*PI/n;f(p.at((S(t)*r,y,C(t)*r),(0,t,0)),t,i)
def glowline(m,q,pts,r,c):m.add(path(q,pts,[r]*len(pts),.01),c,'plain',0,0,1,vary=.3)
def pool(m,p,y,r,c,glow=0):m.add(cyl(p.at((0,y,0)),r,.013,.005),c,'plain' if glow else 'ice',0,0,glow,rough=.005,vary=.3)
def spire(m,p,at,r,h,c,tilt=(0,0,0),glow=0,n=6):crys(m,p,at,tilt,r,h,c,glow,0,n)
def wave(m,p,at,yaw,s,c='#3f98bc',foam='#dff6fb'):
    """a curling breaker"""
    q=p.at(at,(0,yaw,0));pts=[(0,0,-.2*s),(0,.26*s,-.13*s),(0,.46*s,.02*s),(0,.5*s,.17*s),(0,.4*s,.26*s)]
    for x in(-.16,0,.16):m.add(path(q.at((x*s,0,abs(x)*-.25*s)),pts,[.13*s,.11*s,.085*s,.055*s,.03*s],.06),c,'ice',.05*s,rough=.006)
    for x in(-.2,-.07,.07,.2):m.add(ell(q.at((x*s,.42*s-abs(x)*.12*s,.25*s-abs(x)*.25*s)),(.05*s,.04*s,.04*s)),foam,'plain',.01,rough=.008)
def tentacle(m,p,pts,r,c='#7a4a6c',cups='#d8a8b8'):
    n=len(pts);m.add(path(p,pts,[r*(1-.88*i/(n-1)) for i in range(n)],.05),c,'hide',.02,rough=.008)
    for i in range(1,n-1):x,y,z=pts[i];k=np.hypot(x,z)+1e-6;q=r*(1-.88*i/(n-1));m.add(ell(p.at((x-x/k*q*.9,y,z-z/k*q*.9)),(q*.4,q*.4,q*.4)),cups,'plain',.005)
# ---------- Fire ----------
def magmacannon():
    m=new('ownMagmaCannon',1.15);p=m.p
    blk(m,p.at((0,.07,0)),(.46,.08,.46),D2,1)
    for x in(-1,1):blk(m,p.at((x*.33,.32,-.02)),(.075,.24,.2),D3,2+x,.02,'masonry');m.add(cyl(p.at((x*.4,.46,0),(0,0,PI/2)),.1,.035),IR,'metal');m.add(cyl(p.at((x*.44,.46,0),(0,0,PI/2)),.045,.02),'#ff8a20','plain',0,0,1)
    q=p.at((0,.42,-.18),(.95,0,0));m.add(ell(q,(.27,.27,.27))-F(.015)*m.ridge(.1,3),D1,'metal',.01);tube(q,.23,.2,.66,.06,m,'#3a3032',bore='#ffb040',bands=(.3,.5,.68))
    u=q.ring(6);m.add(box(u.at((0,.36,.212)),(.016,.2,.012),.004),'#ff5a10','plain',0,0,1,vary=.4)
    m.add(path(p,[(0,.62,.36),(0,.42,.45),(.02,.16,.44),(.06,.03,.52)],[.05,.045,.06,.075],.03),'#ff6a14','plain',.01,0,1,vary=.5)
    for x in(-.2,.2):m.add(rnd(p.at((x,.4,-.36)),.055,.045,.46),IR,'metal');m.add(torus(p.at((x,.84,-.36)),.05,.014),BR,'gold');m.add(cyl(p.at((x,.855,-.36)),.035,.01),'#ff7a20','plain',0,0,1)
    return m.mesh()
def firestorm():
    m=new('ownFirestormCaller',1.45);p=m.p
    m.add(octo(p,.48,.44,.1),D2,'masonry',0,rough=.006);r=p.ring(4,PI/4);m.add(path(r,[(0,.06,.42),(0,.3,.46),(0,.56,.34)],[.06,.045,.02],.03),IR,'metal',.01)
    # a pillar of flame wound out of iron ribbons
    for k in range(4):
        pts=[(S(k*PI/2+i*.42)*(.34-.09*S(i*.42)+.012*i),.1+i*.125,C(k*PI/2+i*.42)*(.34-.09*S(i*.42)+.012*i)) for i in range(11)];m.add(path(p,pts,[.055-.0045*i for i in range(11)],.02),'#ff5a10' if k%2 else D1,'plain' if k%2 else 'metal',.0,0,k%2*1.,vary=.4)
    m.add(path(p,[(0,.1,0),(.03,.45,.02),(-.03,.8,0),(0,1.15,0)],[.17,.13,.08,.01],.05),'#ffa028','plain',0,0,1,vary=.4)
    for i in range(8):t=i*PI/4;m.add(box(p.at((S(t)*.4,.13,C(t)*.4),(0,t,0)),(.03,.03,.03),.006),'#ff9a30','plain',0,0,1)
    return m.mesh()
def funeralpyre():
    m=new('ownFuneralPyre',1.25);p=m.p
    m.add(octo(p,.5,.47,.09),'#33283a','masonry',0,rough=.007)
    for l in range(4):
        for x in(-.2,0,.2):m.add(cap(p.at((0,.16+l*.1,0),(0,PI/2*(l%2)+.05*l,0)),(x*(1-.1*l),0,-.36+.03*l),(x*(1-.1*l),0,.36-.03*l),.048),'#5a3c28' if (l+int(x*5))%2 else '#3d2a20','wood',0,rough=.006)
    m.add(box(p.at((0,.6,0)),(.15,.03,.32),.01),'#4a3850','cloth',0);m.add(path(p,[(0,.67,-.25),(0,.68,0),(0,.65,.26)],[.05,.08,.045],.04),'#6e6450','cloth',.01,rough=.006);skull(m,p.at((0,.72,-.27),(-.6,0,0)),.85,'#857a62','#c46bff')
    for i in range(7):t=i*.9;flame(m,p,(S(t)*.33,.3+.05*(i%3),C(t)*.33),1.25,'#ff6a14' if i%3 else '#b040ff')
    for x in(-1,1):
        for z in(-1,1):m.add(path(p,[(x*.42,.05,z*.42),(x*.45,.5,z*.45),(x*.36,.92,z*.36)],[.04,.032,.006],.03),D1,'metal',.01);m.add(ell(p.at((x*.445,.5,z*.445)),(.04,.045,.04)),'#c46bff','plain',0,0,.9)
    return m.mesh()
def meteorthrone():
    m=new('ownMeteorThrone',1.6,7000,1,.6);p=m.p
    blk(m,p.at((0,.07,0)),(.5,.08,.5),D3,1);blk(m,p.at((0,.22,0),(0,.4,0)),(.36,.09,.36),D2,2)
    m.add(np.maximum(cone(p.at((0,.3,0)),.33,.5,.4),-ell(p.at((0,.86,0)),(.3,.34,.3))),S3,'rock',.01,rough=.02)
    # a star held by stone fingers
    h=ell(p.at((0,.98,0)),(.26,.25,.26))-F(.05)*m.ridge(.16,5);m.add(np.maximum(h,-(np.abs(m.noise(.13,8))-F(.1))),D1,'rock',0,rough=.02);m.add(ell(p.at((0,.98,0)),(.235,.225,.235)),'#ff7a18','plain',0,0,1,vary=.6)
    r=p.ring(5);m.add(path(r,[(0,.2,.36),(0,.62,.46),(0,1.0,.42),(0,1.24,.22)],[.09,.07,.05,.008],.04)-F(.01)*m.ridge(.1,3),S2,'rock',.02,rough=.012)
    for i in range(5):t=i*1.257+.63;m.add(path(p,[(S(t)*.12,1.18,C(t)*.12-.05),(S(t)*.16,1.36,C(t)*.1-.16),(S(t)*.12,1.52,-.28)],[.05,.03,.004],.03),'#ff8a20','plain',.01,0,1,vary=.4)
    return m.mesh()
def hellgate():
    m=new('ownHellgate',1.5,7200,1,.6);p=m.p
    blk(m,p.at((0,.06,0)),(.54,.07,.36),D2,1);m.add(box(p.at((0,.13,.24)),(.26,.04,.12),.01),D3,'masonry')
    for x in(-1,1):
        blk(m,p.at((x*.38,.5,0)),(.11,.42,.13),'#3a2a30',2+x,.02,'masonry');m.add(path(p,[(x*.4,.92,0),(x*.54,1.14,.02),(x*.46,1.38,.05),(x*.27,1.47,.07)],[.1,.08,.05,.006],.04),'#75684f','plain',.02,rough=.01)
        for y in(.3,.55,.8):m.add(box(p.at((x*.38,y,.135)),(.045,.05,.012),.004),'#ff4a10','plain',0,0,1,vary=.3)
        m.add(cone(p.at((x*.38,.92,-.02)),.1,.2),D1,'metal')
    blk(m,p.at((0,.98,0)),(.36,.09,.12),'#3a2a30',5,.02,'masonry');skull(m,p.at((0,1.02,.14)),1.7,'#7d705a','#ff5a14')
    m.add(np.maximum(box(p.at((0,.5,0)),(.28,.4,.03),.005),0*p.x-1),'#ff3c0c','plain',0,0,1,vary=.6);m.add(np.maximum(box(p.at((0,.5,.012)),(.27,.39,.03),.005),np.abs(m.noise(.12,4))-F(.12)),'#ffb040','plain',0,0,1)
    for x in(-.3,-.1,.1,.3):m.add(cone(p.at((x*.75,.9,.02),(PI,0,0)),.04,.17),'#cfc6a4','plain')
    return m.mesh()
def phoenixash():
    m=new('ownPhoenixofAsh',1.55,7200,1,.62);p=m.p
    m.add(octo(p,.42,.36,.12),D2,'masonry',0,rough=.006);m.add(rnd(p.at((0,.1,0)),.13,.09,.42),D3,'rock',.01,rough=.012)
    for i in range(16):t=i*2.4;m.add(path(p,[(S(t)*.12,.5+.012*(i%4),C(t)*.12),(S(t+.5)*.29,.53,C(t+.5)*.29),(S(t+1)*.36,.64+.03*(i%3),C(t+1)*.36)],[.024,.022,.008],.01),'#3a2a24','wood',.01)
    m.add(ell(p.at((0,.58,0)),(.24,.06,.24)),'#ff6a14','plain',0,0,1,vary=.6)
    m.add(path(p,[(0,.62,-.08),(0,.8,0),(0,1.0,.05),(0,1.16,.13)],[.1,.13,.075,.055],.05),'#c0401a','hide',.02,rough=.012);m.add(ell(p.at((0,1.19,.17)),(.065,.065,.08)),'#d8541c','hide',.02);m.add(cone(p.at((0,1.18,.23),(1.75,0,0)),.03,.12),GO,'gold')
    for x in(-1,1):
        m.add(ell(p.at((x*.045,1.215,.215)),(.014,.014,.014)),'#fff0a0','plain',0,0,1)
        for i in range(6):a=.25+i*.27;L=.62-.045*i;m.add(path(p,[(x*.08,.86,0),(x*(.08+S(a+.35)*L*.55),.86+C(a)*L*.62,-.06-.02*i),(x*(.08+S(a)*L),.86+C(a)*L,-.12)],[.05,.045,.006],.03),'#ff7a1a' if i%2 else '#a82c14','plain' if i%2 else 'hide',.01,0,.9*(i%2),vary=.4)
    for i in range(3):m.add(path(p,[(0,.66,-.1),((i-1)*.12,.5,-.32),((i-1)*.2,.24,-.44)],[.05,.035,.012],.03),'#ff8a20','plain',.01,0,.9,vary=.4)
    for i in range(3):m.add(cap(p,(0,1.24,.14),((i-1)*.05,1.38,.05),.014,.003),'#ffc040','plain',0,0,1)
    return m.mesh()
def heartofsun():
    m=new('ownHeartoftheSun',1.6,7600,1,.62);p=m.p
    m.add(octo(p,.52,.48,.1),D2,'masonry',0,rough=.006);m.add(torus(p.at((0,.11,0)),.45,.022),GO,'gold');m.add(octo(p.at((0,.09,0)),.3,.18,.34),D3,'masonry',.01,rough=.006)
    r=p.ring(4);m.add(path(r,[(0,.1,.42),(0,.45,.55),(0,.95,.53),(0,1.3,.3)],[.05,.04,.032,.006],.03),GO,'gold',.01)
    m.add(ell(p.at((0,.9,0)),(.25,.25,.25))-F(.02)*m.noise(.08,3),'#ffa020','plain',0,0,1,vary=.6)
    for i,a in enumerate((.3,-.8,1.4)):m.add(torus(p.at((0,.9,0),(a,0,i*1.1)),.36+.035*i,.014),GO,'gold')
    for i in range(12):t=i*PI/6;q=p.at((0,.9,0),(0,0,t));m.add(cone(q.at((0,.235,0)),.035,.13+.05*(i%2)),'#ffcf50','plain',.01,0,1)
    for i in range(8):t=i*PI/4+.2;glowline(m,p,[(S(t)*.2,.38,C(t)*.2),(S(t)*.3,.12,C(t)*.3)],.014,'#ff7a18')
    return m.mesh()
# ---------- Frost ----------
def ice0(m,p,r=.5,c=W1):m.add(ell(p.at((0,.03,0)),(r+.02,.13,r+.02)),c,'rock',0,rough=.03,rs=.08);m.add(np.maximum(ell(p.at((0,.045,0)),(r+.02,.13,r+.02)),m.noise(.16,3)-F(.1)),I3,'ice',0,rough=.015)
def glacier():
    m=new('ownGlacier',1.15);p=m.p;ice0(m,p)
    m.add(np.maximum(box(p.at((0,.36,-.08),(-.25,0,0)),(.33,.4,.2),.05)-F(.06)*m.ridge(.18,2),-p.y),I1,'ice',.02,rough=.02);m.add(np.maximum(box(p.at((0,.42,-.12),(-.25,0,0)),(.29,.44,.16),.05)-F(.05)*m.ridge(.15,6),-p.y),I2,'ice',.01,rough=.02)
    for i in range(7):x=(i-3)*.11;spire(m,p,(x,.6-.05*abs(i-3),-.13),.055,.42-.05*abs(i-3),I3 if i%2 else I2,(-.3,0,-x*.8))
    for i in range(6):t=(i-2.5)*.42;spire(m,p,(S(t)*.32,.05,C(t)*.32),.06,.34+.07*(i%2),I2,(.65*C(t),0,-.65*S(t)))
    m.add(np.maximum(box(p.at((0,.3,.1),(-.25,0,0)),(.24,.26,.09),.02),np.abs(m.noise(.12,9))-F(.07)),'#5fe0ff','plain',0,0,1)
    return m.mesh()
def blizzardorb():
    m=new('ownBlizzardOrb',1.4);p=m.p
    for r0,y,h in((.48,0,.08),(.38,.08,.08)):m.add(octo(p.at((0,y,0)),r0,r0-.02,h),'#4a4560','masonry',0,rough=.006)
    r=p.ring(3);m.add(path(r,[(0,.12,.32),(0,.4,.44),(0,.78,.42),(0,1.02,.3)],[.06,.045,.035,.008],.03),'#7a6a98','metal',.01);m.add(torus(p.at((0,.42,0)),.3,.018),GO,'gold')
    m.add(np.maximum(ell(p.at((0,.82,0)),(.27,.27,.27)),-(np.abs(m.noise(.16,5))-F(.17))),I2,'ice',0,rough=.012);m.add(ell(p.at((0,.82,0)),(.225,.225,.225)),'#6fd8ff','plain',0,0,1,vary=.6)
    for i in range(9):t=i*.698;u=.5*S(i*2.3);spire(m,p,(S(t)*.22,.82+u*.3,C(t)*.22),.03,.2,I3,(1.3*C(t)-u*0,0,-1.3*S(t)))
    m.add(prism(p.at((0,1.08,0)),.05,.24,6,.5),'#d884ff','plain',0,0,1)
    return m.mesh()
def blizzardhorn():
    m=new('ownBlizzardHorn',1.35,6400,1,.62);p=m.p;ice0(m,p,.46)
    for x in(-1,1):m.add(path(p,[(x*.3,.04,-.1),(x*.12,.46,.0),(x*.03,.62,.05)],[.05,.04,.035],.02),'#5a4434','wood',0,rough=.006);m.add(path(p,[(x*.3,.04,.26),(x*.1,.5,.1)],[.045,.035],.02),'#5a4434','wood',0)
    # a mammoth horn, blown by the wind itself
    pts=[(0,.42,-.52),(0,.4,-.3),(0,.52,-.06),(0,.74,.12),(0,.98,.24)];m.add(path(p,pts,[.03,.06,.095,.13,.17],.05),SH,'plain',.0,rough=.008);q=p.at((0,1.0,.25),(.55,0,0));m.add(np.maximum(cone(q.at((0,.2,0),(PI,0,0)),.29,.6),-cone(q.at((0,.24,0),(PI,0,0)),.25,.5)),SH,'plain',.02,rough=.006);m.add(torus(q.at((0,.19,0)),.27,.02),'#8fa3b5','metal')
    m.add(cyl(q.at((0,.08,0)),.17,.01),'#8fe8ff','plain',0,0,1)
    for i,(a,b) in enumerate(((1,.075),(2,.11),(3,.145))):x,y,z=pts[a];m.add(torus(p.at((x,y,z),(1.0,0,0)),b,.02),'#8fa3b5','metal')
    for i in range(5):m.add(cone(p.at(((i-2)*.055,.86-.01*i,.28+.02*(i%2)),(PI,0,0)),.02,.2+.05*(i%2)),I3,'ice')
    return m.mesh()
def plaguewinter():
    m=new('ownPlagueWinter',1.35);p=m.p;ice0(m,p,.5,'#3c4a34')
    m.add(np.maximum(rnd(p.at((0,.1,0)),.27,.31,.72),-(p.y-F(2))),I1,'ice',.02,rough=.02)
    for i in range(6):t=i*PI/3+.2;spire(m,p,(S(t)*.27,.05,C(t)*.27),.075,.62+.2*(i%2),I2 if i%2 else '#a8d8c0',(.12*C(t),0,-.12*S(t)))
    # something green is frozen inside
    for i in range(6):t=i*1.05;m.add(ell(p.at((S(t)*.265,.3+.09*i,C(t)*.265)),(.07,.075,.07)),'#a8ff40','plain',.01,0,1,vary=.4)
    for i in range(3):t=i*2.09;m.add(path(p,[(S(t)*.1,.78,C(t)*.1),(S(t)*.2,1.0,C(t)*.2),(S(t+.6)*.36,1.12,C(t+.6)*.36),(S(t+1)*.42,.98,C(t+1)*.42)],[.06,.045,.03,.012],.03),BK,'rock',.02,rough=.01);m.add(ell(p.at((S(t+1)*.42,.94,C(t+1)*.42)),(.055,.075,.055)),'#c8ff50','plain',.01,0,1,vary=.2)
    m.add(prism(p.at((0,.8,0)),.1,.46,6,.5),I3,'ice');m.add(torus(p.at((0,.84,0)),.22,.02),'#9b69b9','metal')
    return m.mesh()
def toxicblizzard():
    m=new('ownToxicBlizzard',1.4);p=m.p;ice0(m,p,.46,'#3a463c')
    m.add(rnd(p.at((0,.06,0)),.1,.06,.7),'#4c5a5c','metal',.01)
    for l in range(3):
        for i in range(5):t=i*1.257+l*.5;R=.44-.1*l;y=.34+.27*l;m.add(path(p,[(S(t)*.06,y-.06,C(t)*.06),(S(t+.35)*R*.6,y+.04,C(t+.35)*R*.6),(S(t+.75)*R,y-.02,C(t+.75)*R)],[.05,.045,.006],.02),I2 if (i+l)%2 else '#8fc070','ice',.01)
    m.add(ell(p.at((0,1.06,0)),(.15,.17,.15)),'#7fa830','ice');m.add(ell(p.at((0,1.06,0)),(.12,.14,.12)),'#c0ff48','plain',0,0,1,vary=.5);u=p.ring(4);m.add(path(u,[(0,.88,.1),(0,1.0,.19),(0,1.18,.16),(0,1.3,.04)],[.02,.02,.016,.006],.02),'#5f8f88','metal')
    for i in range(3):t=i*2.09+.4;m.add(lathe(p.at((S(t)*.38,.08,C(t)*.38)),[(0,.06),(.12,.075),(.18,.03),(.24,.028)]),'#b8f050','plain',0,0,.8,vary=.3)
    return m.mesh()
def frozentime():
    m=new('ownFrozenTime',1.5);p=m.p
    for r0,y,h in((.48,0,.08),(.36,.08,.07)):m.add(octo(p.at((0,y,0)),r0,r0-.02,h),'#4f4a68','masonry',0,rough=.006)
    # a clock face of ice, its hands stopped
    q=p.at((0,.8,0),(PI/2,0,0));m.add(torus(q,.42,.045),GO,'gold');m.add(cyl(q,.4,.035,.01),I1,'ice',0,rough=.006);m.add(torus(q.at((0,.04,0)),.28,.012),'#c0a0ff','plain',0,0,1)
    for i in range(12):t=i*PI/6;m.add(box(q.at((S(t)*.345,.04,C(t)*.345),(0,t,0)),(.012,.012,.035 if i%3==0 else .02),.003),'#e8fbff','plain',0,0,1)
    m.add(cap(p,(0,.8,.07),(-.13,.98,.07),.018,.008),'#f0e8ff','plain',0,0,1);m.add(cap(p,(0,.8,.07),(.21,.94,.07),.014,.005),'#f0e8ff','plain',0,0,1);m.add(ell(p.at((0,.8,.07)),(.035,.035,.03)),GO,'gold')
    for x in(-1,1):m.add(path(p,[(x*.2,.1,0),(x*.42,.3,0),(x*.47,.55,0)],[.06,.05,.03],.03),'#6f6592','metal',.01);spire(m,p,(x*.36,.1,.2),.055,.36,I2,(.3,0,-x*.3));spire(m,p,(x*.4,.08,-.16),.06,.46,I3,(-.2,0,-x*.35))
    m.add(prism(p.at((0,1.2,0)),.05,.24,6,.5),'#a8e8ff','plain',0,0,1)
    return m.mesh()
def eternalwinter():
    m=new('ownEternalWinter',1.75,7600,1,.62);p=m.p;ice0(m,p,.55)
    spire(m,p,(0,.05,0),.17,1.62,I1);spire(m,p,(0,.4,.03),.1,1.05,'#8fe8ff',(0,0,0),1)
    for i in range(6):t=i*PI/3;spire(m,p,(S(t)*.2,.04,C(t)*.2),.09,1.05-.16*(i%2),I2 if i%2 else I3,(.14*C(t),0,-.14*S(t)))
    for i in range(9):t=i*.698+.3;spire(m,p,(S(t)*.4,.03,C(t)*.4),.055,.42+.12*(i%3),I2,(.42*C(t),0,-.42*S(t)))
    r=p.ring(6,PI/6);m.add(torus(p.at((0,1.12,0)),.4,.018),'#a8bccc','metal');m.add(cone(r.at((0,1.13,.4)),.035,.24),I3,'ice',.01);m.add(cone(r.at((0,1.12,.4),(PI,0,0)),.025,.16),I3,'ice',.01);m.add(cap(p.ring(3),(0,1.12,.1),(0,1.12,.4),.012),'#a8bccc','metal')
    return m.mesh()
# ---------- Water ----------
def breaker():
    m=new('ownBreaker',1.05,6400,1,.6);p=m.p
    m.add(np.maximum(rnd(p,.52,.5,.17),-rnd(p.at((0,.1,0)),.44,.45,.2)),W2,'masonry',0,rough=.008);pool(m,p,.12,.45,'#2a7fa6')
    wave(m,p,(0,.08,-.08),0,1.35,'#3a92b8');wave(m,p,(.24,.06,.16),.5,.6,'#58b4d0');wave(m,p,(-.25,.06,.14),-.5,.65,'#4fa8c8')
    for x in(-1,1):blk(m,p.at((x*.46,.22,.12)),(.055,.2,.07),W3,3+x,.015,'masonry');m.add(ell(p.at((x*.46,.47,.12)),(.05,.055,.05)),'#7fe8ff','plain',0,0,1)
    return m.mesh()
def conductorreef():
    m=new('ownConductorReef',1.45);p=m.p
    m.add(ell(p.at((0,.03,0)),(.53,.15,.53)),W1,'rock',0,rough=.04,rs=.08);pool(m,p,.11,.42,'#2f7f9f')
    for i in range(7):
        t=i*.9;R=.3+.06*(i%2);h=.4+.13*(i%3);c=['#c05a6a','#d88a5a','#8a5a9a'][i%3];x,z=S(t)*R,C(t)*R
        m.add(path(p,[(x,.05,z),(x*1.05,h*.5,z*1.05),(x*1.2,h,z*1.2)],[.05,.038,.02],.03),c,'rock',.01,rough=.01)
        for k in(-1,1):m.add(path(p,[(x*1.05,h*.5,z*1.05),(x*1.1+C(t)*k*.1,h*.72,z*1.1-S(t)*k*.1),(x*1.15+C(t)*k*.12,h*.95,z*1.15-S(t)*k*.12)],[.032,.025,.014],.02),c,'rock',.01)
    m.add(rnd(p.at((0,.08,0)),.09,.055,1.0),'#3a3f4c','metal',.01)
    for i in range(8):m.add(torus(p.at((0,.3+i*.085,0)),.115-.005*i,.02),CO,'gold')
    m.add(ell(p.at((0,1.2,0)),(.12,.12,.12)),'#b8a0ff','plain',0,0,1,vary=.4);u=p.ring(3);m.add(path(u,[(0,1.04,.07),(0,1.12,.19),(0,1.3,.17),(0,1.4,.05)],[.02,.02,.016,.005],.02),CO,'gold')
    return m.mesh()
def iceberg():
    m=new('ownIcebergHarbor',1.25,6600,1,.6);p=m.p
    m.add(np.maximum(rnd(p,.53,.52,.14),-rnd(p.at((0,.08,0)),.47,.47,.2)),W2,'masonry',0,rough=.006);pool(m,p,.1,.48,'#2a7fa6')
    m.add(np.maximum(cone(p.at((-.06,.04,-.1)),.36,.98)-F(.07)*m.ridge(.2,4),-p.y),I2,'ice',.0,rough=.02);m.add(np.maximum(cone(p.at((.17,.04,-.06)),.2,.6)-F(.05)*m.ridge(.15,7),-p.y),I3,'ice',.02,rough=.015);m.add(np.maximum(cone(p.at((-.06,.04,-.1)),.34,.95),np.abs(m.noise(.17,6))-F(.05)),'#6fe0ff','plain',0,0,1)
    # a longship frozen fast at the quay
    q=p.at((.05,.16,.3),(0,PI/2-.15,0));hull=np.maximum(ell(q,(.12,.12,.3)),q.y-F(.05));m.add(np.maximum(hull,-ell(q.at((0,.08,0)),(.085,.1,.25))),'#5a3c28','wood',0,rough=.004)
    for z in(-1,1):m.add(path(q,[(0,.0,z*.25),(0,.14,z*.33),(0,.25,z*.3)],[.03,.024,.012],.02),'#5a3c28','wood',.01)
    m.add(cap(q,(0,.0,0),(0,.48,0),.014),'#5a3c28','wood');m.add(box(q.at((0,.33,.012)),(.15,.1,.01),.004),'#8fb0c0','cloth')
    for x in(-.42,.45):m.add(rnd(p.at((x,.1,.22)),.05,.04,.32),W3,'masonry');m.add(ell(p.at((x,.47,.22)),(.045,.055,.045)),'#ffd890','plain',0,0,1)
    return m.mesh()
def thronetides():
    m=new('ownThroneofTides',1.45,7200,1,.6);p=m.p
    for r0,y,h in((.52,0,.09),(.4,.09,.09)):m.add(octo(p.at((0,y,0)),r0,r0-.02,h),W2,'masonry',0,rough=.007)
    blk(m,p.at((0,.3,.03)),(.2,.09,.19),W1,2)
    for i in range(7):t=(i-3)*.36;m.add(path(p,[(S(t)*.07,.36,-.14),(S(t)*.3,.36+C(t)*.42,-.21),(S(t)*.4,.36+C(t)*.62,-.15)],[.07,.075,.035],.02),SH if i%2 else '#c89a90','plain',.01,rough=.006)
    for x in(-1,1):m.add(path(p,[(x*.23,.24,.2),(x*.25,.47,.17),(x*.22,.5,-.1)],[.045,.04,.045],.03),SH,'plain',.01)
    m.add(ell(p.at((0,.62,-.05)),(.12,.12,.12)),'#7fe8ff','plain',0,0,1,vary=.4)
    m.add(cap(p,(.4,.1,.16),(.4,1.2,.16),.02),GO,'gold')
    for x in(-.08,0,.08):m.add(path(p,[(.4,1.08,.16),(.4+x,1.12,.16),(.4+x,1.34,.16)],[.018,.018,.006],.01),GO,'gold')
    wave(m,p,(-.36,.05,.12),-.8,.75,'#3a92b8');spire(m,p,(-.32,.05,-.26),.06,.55,I3,(-.2,0,.2));spire(m,p,(.3,.05,-.32),.06,.62,I2,(-.2,0,-.2));glowline(m,p,[(-.1,1.0,-.18),(-.02,1.12,-.17),(.03,1.04,-.17),(.1,1.2,-.16)],.013,'#b48cff')
    return m.mesh()
def typhoonshrine():
    m=new('ownTyphoonShrine',1.5,7000,1,.6);p=m.p
    m.add(octo(p,.52,.49,.1),'#4a5a54','masonry',0,rough=.006);pool(m,p,.11,.3,'#3fa8c8',.8)
    for x in(-1,1):m.add(rnd(p.at((x*.33,.08,0),(0,0,x*.05)),.05,.042,.82),RD,'wood');m.add(rnd(p.at((x*.33,.08,0)),.07,.065,.08),W1,'masonry')
    m.add(path(p,[(-.56,1.04,0),(-.3,.96,0),(.3,.96,0),(.56,1.04,0)],[.03,.045,.045,.03],.03),RD,'wood',.01);m.add(box(p.at((0,.78,0)),(.38,.025,.03),.008),RD,'wood');m.add(path(p,[(-.58,1.1,0),(-.3,1.02,0),(.3,1.02,0),(.58,1.1,0)],[.022,.03,.03,.022],.02),'#2c3338','roof')
    # the storm caught between the posts
    for k in range(3):m.add(path(p,[(S(k*2.09+i*.55)*(.05+.026*i),.14+i*.06,C(k*2.09+i*.55)*(.05+.026*i)) for i in range(10)],[.022+.002*i for i in range(10)],.01),['#8fe0ff','#5fb8d8','#c8f4ff'][k],'plain' if k<1 else 'ice',.0,0,1. if k<1 else 0)
    for x in(-.18,.18):m.add(ell(p.at((x,.66,.0)),(.045,.06,.045)),'#ffb050','plain',0,0,1);m.add(cap(p,(x,.7,0),(x,.77,0),.008),GO,'gold')
    m.add(ell(p.at((0,1.17,0)),(.075,.075,.075)),JD,'metal');m.add(torus(p.at((0,1.17,0),(PI/2,0,0)),.13,.014),GO,'gold')
    return m.mesh()
def moongarden():
    m=new('ownMoonGarden',1.4,7000,1,.6);p=m.p
    m.add(np.maximum(rnd(p,.53,.51,.13),-rnd(p.at((0,.09,0)),.45,.45,.2)),'#7f8f80','masonry',0,rough=.006);pool(m,p,.1,.46,'#2f6f94')
    # moon gate
    q=p.at((0,.62,-.12),(PI/2,0,0));m.add(torus(q,.4,.06),'#aab8a8','masonry',0,rough=.008);m.add(torus(q.at((0,.055,0)),.4,.013),'#c8f0ff','plain',0,0,1);m.add(np.maximum(cyl(q.at((0,-.02,0)),.25,.03,.02),-cyl(q.at((.1,0,.09)),.21,.08)),'#b8d4ec','plain',0,0,.8,vary=.3)
    for x,z,s in((-.26,.2,1),(.24,.27,.8),(.02,.1,.65)):
        w=p.at((x,.12,z)).ring(8);m.add(path(w,[(0,0,.02*s),(0,.05*s,.1*s),(0,.12*s,.13*s)],[.03*s,.032*s,.006],.01),'#b8809a','plain',.005);m.add(ell(p.at((x,.15,z)),(.035*s,.035*s,.035*s)),'#ffe8a0','plain',0,0,1)
    m.add(path(p,[(.4,.1,-.05),(.44,.4,-.04),(.36,.7,.02),(.42,1.02,.04)],[.05,.04,.032,.015],.03),'#4a3626','rock',.01,rough=.008)
    for i in range(6):t=i*1.05;m.add(ell(p.at((.38+S(t)*.12,1.02+.05*(i%3),.04+C(t)*.12)),(.09,.055,.09)),'#8fd8c8' if i%2 else '#5fb89a','leaf',.02,rough=.02)
    for i in range(3):spire(m,p,(-.42,.1,-.2+.12*i),.035,.3+.08*(i%2),I2,(0,0,.2))
    return m.mesh()
def leviathan():
    m=new('ownLeviathan',1.7,7800,1,.66);p=m.p;sc,be='#2f6f84','#b8d8c8'
    m.add(np.maximum(rnd(p,.56,.54,.16),-rnd(p.at((0,.1,0)),.48,.48,.2)),W2,'masonry',0,rough=.01);pool(m,p,.12,.5,'#1f6f98')
    pts=[(-.3,.05,-.2),(-.42,.4,-.1),(-.26,.72,.0),(.06,.72,-.1),(.2,.92,-.16),(.12,1.24,-.08),(.0,1.4,.12)];m.add(path(p,pts,[.15,.16,.155,.15,.14,.125,.11],.1),sc,'hide',.02,rough=.014,rs=.035)
    m.add(path(p.at((0,-.015,.075)),pts[1:],[.1,.1,.1,.1,.09,.07],.1),be,'plain',.01,rough=.006)
    for i in range(1,6):x,y,z=pts[i];m.add(cone(p.at((x,y+.06,z-.08),(-.7,0,.3*(-1)**i)),.05,.24),'#5fd8e8','plain',.02,0,.6)
    h=p.at((0,1.42,.2),(.25,0,0));m.add(ell(h,(.13,.1,.2)),sc,'hide',.04,rough=.01);m.add(ell(h.at((0,-.09,.05),(.35,0,0)),(.09,.035,.17)),be,'hide',.01);m.add(ell(h.at((0,-.055,.12)),(.07,.025,.09)),'#8fefff','plain',0,0,1)
    for x in(-1,1):
        m.add(ell(h.at((x*.095,.045,.07)),(.028,.024,.034)),'#ffe060','plain',0,0,1,vary=0);m.add(path(h,[(x*.08,.06,-.08),(x*.2,.14,-.22),(x*.22,.26,-.3)],[.035,.025,.004],.02),SH,'plain',.01)
        for z in(.08,.14):m.add(cone(h.at((x*.05,-.03,z),(PI,0,0)),.014,.055),'#f4f0e0','plain')
    m.add(path(p,[(.36,.05,.16),(.5,.32,.2),(.4,.56,.24),(.32,.62,.3)],[.1,.085,.055,.02],.05),sc,'hide',.02,rough=.012);m.add(np.maximum(ell(p.at((.3,.68,.32),(0,.4,.6)),(.15,.1,.025)),-ell(p.at((.3,.78,.32)),(.05,.07,.1))),'#5fd8e8','hide',.01)
    wave(m,p,(-.12,.08,.36),0,.5,'#4fa8c8')
    return m.mesh()
ALL=[magmacannon,firestorm,funeralpyre,meteorthrone,hellgate,phoenixash,heartofsun,glacier,blizzardorb,blizzardhorn,plaguewinter,toxicblizzard,frozentime,eternalwinter,breaker,conductorreef,iceberg,thronetides,typhoonshrine,moongarden,leviathan]
