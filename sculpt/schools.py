# Own bodies for all towers of Steel, Light and Shadow: python3 sculpt/run.py schools <Nr>, then packadd.py <Name>
from lib import *
from towers import sq,octo,rnd,slit,crys,thorn,ringm,door,merlons
from crowns import new,blk,lathe,tube,skull,flame
PI=np.pi
S1,S2,IR,ST,GO,WD,DW,RD='#7d838b','#656b74','#4b5058','#9aa4b0','#cf9f45','#6e4a30','#4a3222','#8a2622'
M1,M2,M3,SUN='#b3a585','#94876a','#6f664f','#ffd870'
K1,K2,K3,VI,BO='#3a3148','#2a2336','#4c4160','#c46bff','#c9bd98'
def wheel(m,q,r,c=WD):
    """wheel in the plane x=0 of frame q"""
    w=q.at((0,0,0),(0,0,PI/2));m.add(torus(w,r,.024),c,'wood',0);m.add(torus(w,r+.012,.013),IR,'metal');u=w.ring(6);m.add(cap(u,(0,0,0),(0,0,r),.014),c,'wood');m.add(cyl(w,.045,.04),IR,'metal')
def bow(m,q,w,y=0,z=0,r=.032,c=ST):
    """steel bow across frame q, shooting along +z"""
    for x in(-1,1):m.add(path(q,[(0,y,z),(x*w*.45,y+.015,z-.005),(x*w*.85,y,z-.1),(x*w,y,z-.2)],[r*1.3,r*1.05,r*.7,r*.4],.02),c,'metal',.004);m.add(cap(q,(x*w*.98,y,z-.19),(0,y+.01,z-.34),.007),'#d8cfb4','cloth')
def chainl(m,p,a,b,n,r=.022,c=IR):
    a,b=np.array(a),np.array(b)
    for i in range(n):k=a+(b-a)*(i+.5)/n;m.add(torus(p.at(tuple(k),(PI/2 if i%2 else 0,.6*i,PI/2*(i%2))),r,.0075),c,'metal')
def spear(m,p,a,b,c=ST):
    a,b=np.array(a),np.array(b);m.add(cap(p,tuple(a),tuple(b),.011),WD,'wood');d=(b-a)/np.linalg.norm(b-a);m.add(cap(p,tuple(b),tuple(b+d*.11),.024,.002),c,'metal')
def shield(m,q,s,c=RD):m.add(np.maximum(ell(q,(.1*s,.13*s,.035*s)),-(q.z+F(.01))),c,'metal');m.add(ell(q.at((0,0,.03*s)),(.028*s,.028*s,.02*s)),GO,'gold')

# ---------- Steel ----------
def crossbowpost():
    m=new('ownCrossbowPost',1.15);p=m.p
    m.add(octo(p,.42,.36,.16),S2,'masonry',0,rough=.006);m.add(octo(p.at((0,.15,0)),.31,.28,.36),S1,'masonry',.01,rough=.005)
    for a in range(4):slit(m,p.at((0,0,0),(0,a*PI/2+PI/8*0,0)).at((0,.34,.295)),.02,.08)
    u=p.ring(8,PI/8);m.add(cap(u,(0,.4,.27),(0,.53,.38),.024),DW,'wood',.004);m.add(octo(p.at((0,.52,0)),.42,.42,.05),WD,'wood',0,rough=.003)
    v=p.ring(8);sh=box(v.at((0,.65,.39)),(.125,.09,.02),.008);m.add(np.maximum(sh,-box(p.at((0,.68,.42)),(.2,.12,.12),.01)),DW,'wood',0,rough=.004);m.add(np.maximum(box(v.at((0,.7,.4)),(.13,.014,.022),.005),-box(p.at((0,.68,.42)),(.2,.12,.12),.01)),IR,'metal')
    m.add(rnd(p.at((0,.55,0)),.06,.05,.2),IR,'metal');q=p.at((0,.82,.02),(.06,0,0))
    m.add(box(q,(.05,.045,.36),.012),WD,'wood',0);m.add(box(q.at((0,.04,0)),(.025,.012,.36),.005),ST,'metal');bow(m,q,.43,.02,.32,.036)
    m.add(cap(q,(0,.07,-.2),(0,.07,.44),.014),'#d8b078','wood');m.add(cap(q,(0,.07,.44),(0,.07,.54),.03,.002),ST,'metal');wheel(m,q.at((.08,-.0,-.26)),.07,IR);wheel(m,q.at((-.08,-.0,-.26)),.07,IR)
    for x in(-1,1):m.add(box(q.at((x*.12,.1,.2),(-.1,x*.2,0)),(.06,.11,.012),.008),RD,'metal')
    return m.mesh()
def barracksgate():
    m=new('ownBarracksGate',1.2,7000,1,.58);p=m.p;x=p.mir()
    m.add(box(p.at((0,.05,0)),(.55,.06,.36),.015),S2,'masonry',0,rough=.005)
    m.add(sq(x.at((.38,.08,0)),.165,.145,.72),S1,'masonry',0,rough=.004);m.add(sq(x.at((.38,.78,0)),.185,.185,.06),S2,'rock',0,rough=.003)
    c=P(np.abs(x.x-F(.38)),p.y,np.abs(p.z));m.add(box(c.at((.14,.89,.14)),(.045,.06,.045),.008),S1,'masonry');m.add(box(c.at((.0,.87,.16)),(.03,.04,.022),.008),S1,'masonry')
    g=np.maximum(box(p.at((0,.42,0)),(.26,.36,.13),.01),-np.minimum(box(p.at((0,.25,0)),(.165,.24,.3),.005),cyl(p.at((0,.48,0),(PI/2,0,0)),.165,.3)));m.add(g,S2,'masonry',.004,rough=.004);m.add(box(p.at((0,.8,0)),(.25,.03,.15),.01),S1,'masonry')
    for i in range(5):m.add(cap(p,((i-2)*.07,.2,.03),((i-2)*.07,.64,.03),.012),IR,'metal');m.add(cap(p,((i-2)*.07,.2,.03),((i-2)*.07,.13,.03),.015,.002),ST,'metal')
    for y in(.32,.45,.57):m.add(cap(p,(-.17,y,.03),(.17,y,.03),.011),IR,'metal')
    m.add(cyl(p.at((0,.3,-.05),(PI/2,0,0)),.15,.02),'#ffb050','plain',0,0,.8,vary=.3)
    for s in(-1,1):
        slit(m,p.at((s*.38,.55,.155)),.022,.07);m.add(np.maximum(box(p.at((s*.38,.3,.175)),(.075,.15,.01),.004)-F(.005)*np.sin(p.y*F(50)),-(p.y-F(.17)+np.abs(np.abs(p.x-F(s*.38))-F(.075))*F(.6))),RD,'cloth');shield(m,p.at((s*.38,.36,.19)),.62,GO)
        spear(m,p,(s*.2,.12,.22),(s*.52,1.02,.22));flame(m,p,(s*.21,.68,.17),.5)
    for i in range(5):m.add(cap(p,((i-2)*.1,.83,.1),((i-2)*.1,.98,.17),.016,.002),ST,'metal')
    return m.mesh()
def warbanner():
    m=new('ownWarBanner',1.55,7000,1,.58);p=m.p
    m.add(octo(p,.48,.44,.09),S2,'masonry',0,rough=.006);m.add(octo(p.at((0,.08,0)),.33,.3,.08),S1,'rock',0,rough=.005)
    m.add(rnd(p.at((0,.12,-.08)),.045,.03,1.3),DW,'wood');m.add(cone(p.at((0,1.4,-.08)),.05,.14),GO,'gold');m.add(cap(p,(-.3,1.28,-.08),(.3,1.28,-.08),.022),WD,'wood')
    for x in(-1,1):m.add(ell(p.at((x*.32,1.28,-.08)),(.035,.035,.035)),GO,'gold')
    wv=F(.035)*np.sin(p.y*F(9)+p.x*F(4));q=P(p.x,p.y,p.z-wv);cl=box(q.at((0,.86,-.05)),(.27,.42,.014),.006);cl=np.maximum(cl,-(p.y-F(.45)+np.abs(np.abs(p.x)-F(.135))*F(1.1)));m.add(cl,RD,'cloth',0,vary=.2)
    m.add(np.maximum(np.abs(box(q.at((0,.89,-.05)),(.245,.37,.019),.006))-F(.004),np.abs(np.abs(p.x)-F(.225))-F(.012)),GO,'gold')
    for r_,rr in((0,0),(PI/2,0)):m.add(box(q.at((0,.92,-.032),(0,0,PI/4+r_)),(.022,.17,.012),.004),GO,'gold')
    m.add(cyl(q.at((0,.92,-.028),(PI/2,0,0)),.055,.012),'#ffd27a','plain',0,0,.8)
    for x,z,s in((-.3,.24,1),(.3,.26,.86)):
        d=p.at((x,.1,z));m.add(rnd(d,.13*s,.13*s,.2*s),'#7a2a22','wood',0);m.add(cyl(d.at((0,.2*s,0)),.125*s,.012),'#e0cfa4','hide')
        for y in(.02,.19):m.add(torus(d.at((0,y*s,0)),.13*s,.014),GO,'gold')
        for a in(-1,1):m.add(cap(d,(a*.03,.23*s,-.02),(a*.12,.3*s,.1),.011),DW,'wood')
    for i in range(3):spear(m,p,(-.1+.1*i,.12,-.34),(-.26+.26*i,.92,-.36))
    shield(m,p.at((0,.24,.34),(-.25,0,0)),1.05)
    return m.mesh()
def siegecrossbow():
    m=new('ownSiegeCrossbow',1.15,7400,1,.6);p=m.p
    for x in(-1,1):
        m.add(box(p.at((x*.2,.2,-.02)),(.035,.05,.44),.01),WD,'wood',0,rough=.003);wheel(m,p.at((x*.29,.17,-.24)),.16);wheel(m,p.at((x*.29,.14,.26)),.13)
        m.add(path(p,[(x*.19,.22,-.3),(x*.12,.62,-.02),(x*.19,.22,.26)],[.034,.042,.034],.02),DW,'wood')
    for z in(-.36,.0,.36):m.add(box(p.at((0,.2,z)),(.22,.03,.035),.008),DW,'wood')
    q=p.at((0,.66,.0),(-.16,0,0));m.add(box(q,(.075,.06,.52),.014),WD,'wood',0,rough=.003);m.add(box(q.at((0,.055,0)),(.035,.014,.52),.005),IR,'metal')
    for z in(-.3,.0,.28):m.add(np.maximum(box(q.at((0,0,z)),(.09,.075,.028),.008),0*p.x-1),IR,'metal')
    bow(m,q,.56,.03,.42,.052,'#8894a2');m.add(cap(q,(0,.1,-.3),(0,.1,.5),.022),'#8c6a44','wood')
    h=q.at((0,.1,.5));m.add(cap(h,(0,0,0),(0,0,.12),.045,.003),ST,'metal')
    for a in range(3):t=a*2.094+PI/2;m.add(path(h,[(0,0,.04),(np.cos(t)*.08,np.sin(t)*.08,-.05)],[.02,.004],.01),ST,'metal')
    m.add(cyl(p.at((0,.42,-.3),(0,0,PI/2)),.13,.11),IR,'metal');[m.add(torus(p.at((x*.05,.42,-.3),(0,0,PI/2)),.125,.017),'#7a828c','metal') for x in(-1,0,1)]
    for x in(-1,1):m.add(cyl(p.at((x*.12,.42,-.3),(0,0,PI/2)),.16,.012),GO,'gold')
    chainl(m,p,(0,.54,-.26),(0,.74,-.2),4,.024);chainl(m,q,(0,.14,-.2),(0,.14,.42),9,.024,'#8a929c')
    return m.mesh()
def cannonbattery():
    m=new('ownCannonBattery',1.0,7200,1,.6);p=m.p
    m.add(rnd(p,.5,.47,.13),S2,'masonry',0,rough=.006);m.add(rnd(p.at((0,.12,0)),.4,.38,.07),IR,'metal');u=p.ring(14);m.add(ell(u.at((0,.19,.36)),(.02,.014,.02)),GO,'gold')
    for x in(-1,1):
        m.add(box(p.at((x*.33,.34,-.04)),(.035,.17,.26),.02),DW,'wood',0,rough=.004);m.add(box(p.at((x*.33,.38,-.04)),(.042,.022,.27),.006),IR,'metal')
        q=p.at((x*.155,.44,-.2),(PI/2-.2,0,0));tube(q,.125,.09,.78,.035,m,'#50555e',bore='#ff9a3a',bands=(.08,.3,.62));m.add(ell(q,(.125,.1,.125)),'#50555e','metal',.01);m.add(ell(q.at((0,-.12,0)),(.035,.045,.035)),GO,'gold')
    m.add(np.maximum(box(p.at((0,.56,.16),(-.3,0,0)),(.4,.2,.022),.01),-np.minimum(cyl(p.at((.155,.52,.16),(PI/2-.2,0,0)),.12,.2),cyl(p.at((-.155,.52,.16),(PI/2-.2,0,0)),.12,.2))),S1,'metal',0);m.add(box(p.at((0,.755,.1),(-.3,0,0)),(.41,.02,.03),.008),GO,'gold')
    for x,y,z in((-.1,.23,-.4),(0,.23,-.42),(.1,.23,-.4),(-.05,.3,-.41),(.05,.3,-.41),(0,.37,-.41)):m.add(ell(p.at((x,y,z)),(.055,.055,.055)),'#2c2d33','metal')
    return m.mesh()
def skyharpoon():
    m=new('ownSkyHarpoon',1.5,7400,1,.58);p=m.p
    m.add(octo(p,.46,.42,.14),S2,'masonry',0,rough=.006);m.add(cyl(p.at((0,.17,0)),.33,.035),IR,'metal');u=p.ring(12);m.add(ell(u.at((0,.2,.29)),(.018,.014,.018)),GO,'gold')
    for x in(-1,1):m.add(path(p,[(x*.24,.18,-.14),(x*.22,.62,.0),(x*.24,.18,.18)],[.045,.055,.045],.03),IR,'metal');m.add(cyl(p.at((x*.23,.62,0),(0,0,PI/2)),.085,.03),GO,'gold')
    q=p.at((0,.62,0),(-.95,0,0))
    for y in(-.07,.07):
        for x in(-.1,.1):
            m.add(cyl(q.at((x,y,.0),(PI/2,0,0)),.055,.3),'#59606b','metal');m.add(torus(q.at((x,y,.29),(PI/2,0,0)),.055,.013),GO,'gold');m.add(cap(q,(x,y,.2),(x,y,.56),.017),'#a88a5c','wood')
            h=q.at((x,y,.56));m.add(cap(h,(0,0,0),(0,0,.15),.036,.002),ST,'metal');[m.add(path(h,[(0,0,.05),(s*.06,0,-.05)],[.016,.004],.01),ST,'metal') for s in(-1,1)]
    for z in(-.2,.1):m.add(box(q.at((0,0,z)),(.17,.14,.022),.012),IR,'metal')
    m.add(cyl(p.at((0,.33,-.27),(0,0,PI/2)),.11,.13),'#8c6a44','wood');[m.add(torus(p.at((x*.045,.33,-.27),(0,0,PI/2)),.108,.012),'#c8b890','cloth') for x in(-2,-1,0,1,2)];wheel(m,p.at((.2,.33,-.27)),.13,IR);wheel(m,p.at((-.2,.33,-.27)),.13,IR)
    return m.mesh()
def drillhall():
    m=new('ownDrillHall',1.15,7400,1,.6);p=m.p
    m.add(box(p.at((0,.04,0)),(.56,.05,.52),.012),'#8a7450','soil',0,rough=.012);h=p.at((0,.08,-.2))
    m.add(box(h.at((0,.2,0)),(.46,.2,.24),.012),S1,'masonry',0,rough=.004);k=h.at((0,.4,0));rf=np.maximum(np.maximum((np.abs(k.z)*F(.9)+k.y-F(.32))*F(.74),-k.y),np.abs(k.x)-F(.52));m.add(rf-F(.006)*np.abs(np.sin(k.y*F(45))),'#59302a','roof',0)
    for x in(-1,1):m.add(path(k,[(x*.52,-.02,.38),(x*.52,.38,-.02)],[.022,.022],.01),DW,'wood');m.add(path(k,[(x*.52,.3,.05),(x*.54,.45,-.0),(x*.53,.52,.08)],[.03,.022,.005],.02),GO,'gold')
    m.add(cap(k,(-.53,.33,0),(.53,.33,0),.024),DW,'wood');door(m,h.at((0,.13,.24)),.09,.11)
    for x in(-.3,.3):slit(m,h.at((x,.22,.24)),.045,.06,'#ffc070')
    # yard: two dummies, a rack of spears
    for x,z in((-.36,.24),(.1,.34)):
        d=p.at((x,.08,z),(0,.4*x,0));m.add(cap(d,(0,0,0),(0,.44,0),.02),DW,'wood');m.add(cap(d,(-.15,.3,0),(.15,.3,0),.018),DW,'wood');m.add(ell(d.at((0,.27,0)),(.075,.12,.06)),'#c8a860','cloth',.01,rough=.008);m.add(ell(d.at((0,.47,0)),(.055,.06,.055)),'#c8a860','cloth',0,rough=.006);m.add(cyl(d.at((0,.29,.062),(PI/2,0,0)),.035,.006),RD,'cloth')
    for i in range(4):spear(m,p,(.34+.055*i,.09,.42-.03*i),(.36+.05*i,.7,.26))
    m.add(cap(p,(.32,.44,.33),(.56,.44,.29),.018),WD,'wood');shield(m,p.at((-.12,.2,.44),(-.3,.3,0)),.9);shield(m,p.at((-.24,.37,.07),(0,0,0)),.7,GO)
    return m.mesh()
# ---------- Light ----------
def rays(m,q,r0,r1,n,w=.016,c=GO,lay='gold',g=0):u=q.ring(n);m.add(np.maximum(cap(u,(0,0,r0),(0,0,r1),w,.003),np.abs(u.y)-F(w)),c,lay if not g else 'plain',0,0,g)
def lightkeeper():
    m=new('ownLightkeeper',1.6,7000,1,.52);p=m.p;a=np.arctan2(p.x,p.z)
    m.add(rnd(p,.42,.36,.12),M3,'masonry',0,rough=.006);m.add(lathe(p.at((0,.1,0)),[(0,.27),(.15,.22),(.55,.165),(.8,.15),(.84,.21),(.9,.23)]),M1,'masonry',0,rough=.003)
    for y in(.3,.62):m.add(torus(p.at((0,y,0)),.232 if y<.4 else .182,.016),GO,'gold')
    door(m,p.at((0,.18,.255)),.06,.08)
    for i in range(4):slit(m,p.at((0,0,0),(0,i*PI/2+.7,0)).at((0,.52,.185)),.018,.055,SUN)
    u=p.ring(8);m.add(cap(u,(0,.99,.2),(0,1.05,.21),.009),GO,'gold');m.add(torus(p.at((0,1.06,0)),.21,.012),GO,'gold')
    m.add(ell(p.at((0,1.15,0)),(.12,.14,.12)),'#fff0b8','plain',0,0,1,vary=.1);v=p.ring(4,PI/4);m.add(cap(v,(0,.98,.145),(0,1.31,.145),.013),GO,'gold')
    m.add(cone(p.at((0,1.3,0)),.2,.17,.1),'#a8782c','roof');m.add(ell(p.at((0,1.49,0)),(.032,.04,.032)),SUN,'plain',0,0,1)
    for i in range(3):t=i*2.1+.5;m.add(ell(p.at((np.sin(t)*.39,.1,np.cos(t)*.39)),(.08,.07,.07))-F(.02)*m.ridge(.1,i),M2,'rock',0,rough=.01)
    return m.mesh()
def guardianshrine():
    m=new('ownGuardianShrine',1.55,7600,1,.6);p=m.p;x=p.mir()
    m.add(octo(p,.48,.45,.1),M3,'masonry',0,rough=.006);m.add(octo(p.at((0,.09,0)),.32,.28,.14),M2,'rock',0,rough=.004);m.add(torus(p.at((0,.1,0)),.41,.013),GO,'gold')
    # robed guardian with sword and folded wings
    a=np.arctan2(p.x,p.z);m.add(lathe(p.at((0,.22,0)),[(0,.21),(.1,.17),(.35,.115),(.55,.14),(.66,.12),(.72,.05)])-F(.013)*np.sin(a*F(11))*np.clip(F(1)-p.y,0,1),M1,'rock',0)
    m.add(ell(p.at((0,1.02,.01)),(.075,.095,.08)),M1,'rock',.02);m.add(np.maximum(ell(p.at((0,1.03,-.01)),(.1,.13,.1)),-ell(p.at((0,1.01,.09)),(.066,.09,.08))),M2,'cloth',.01);m.add(torus(p.at((0,1.24,-.03),(.15,0,0)),.12,.014),SUN,'plain',0,0,1)
    m.add(path(x,[(.12,.86,0),(.19,.7,.08),(.03,.6,.2)],[.05,.05,.035],.03),M1,'cloth',.02);m.add(box(p.at((0,.4,.21)),(.022,.24,.01),.004),'#ffe9a8','plain',0,0,.7,vary=.05);m.add(box(p.at((0,.63,.21)),(.09,.016,.02),.006),GO,'gold');m.add(cap(p,(0,.64,.21),(0,.74,.21),.014),GO,'gold')
    for i in range(6):
        t=i/5;m.add(path(x,[(.06,.82-.02*i,-.12),(.24+.1*t,1.16-.12*t,-.2),(.36+.14*np.sin(t*3),1.36-.86*t,-.17)],[.035,.04,.008],.02),['#c4b896','#a89a76'][i%2],'cloth',.01)
    return m.mesh()
def sunbeacon():
    m=new('ownSunBeacon',1.45,7200,1,.58);p=m.p
    m.add(octo(p,.45,.41,.12),M3,'masonry',0,rough=.006);u=p.ring(3);m.add(path(u,[(0,.1,.32),(0,.4,.12),(0,.56,.07)],[.05,.04,.045],.03),GO,'gold',.01);m.add(ell(p.at((0,.56,0)),(.09,.09,.09)),GO,'gold',.01)
    # a dish of gold with the sun in its focus
    q=p.at((0,.84,0),(PI/2-.25,0,0));m.add(np.maximum(np.maximum(ell(q.at((0,.24,0)),(.43,.36,.43)),-ell(q.at((0,.27,0)),(.405,.34,.405))),q.y-F(.12)),'#d8a84a','gold',0);m.add(torus(q.at((0,.12,0)),.405,.022),GO,'gold');rays(m,q.at((0,.11,0)),.4,.56,16,.026)
    m.add(np.maximum(np.maximum(ell(q.at((0,.245,0)),(.41,.345,.41)),-ell(q.at((0,.275,0)),(.4,.335,.4))),q.y-F(-.02)),'#fff0b0','plain',0,0,.7,vary=.1)
    m.add(ell(q.at((0,.17,0)),(.11,.11,.11)),'#fff0b0','plain',0,0,1,vary=.2);v=q.ring(3);m.add(cap(v,(0,.1,.39),(0,.17,.1),.011),GO,'gold');m.add(cap(p,(0,.56,0),(0,.78,-.08),.05,.06),GO,'gold')
    return m.mesh()
def dawnlance():
    m=new('ownDawnLance',1.35,7200,1,.6);p=m.p
    m.add(octo(p,.46,.42,.12),M3,'masonry',0,rough=.006);m.add(rnd(p.at((0,.11,0)),.3,.24,.12),M1,'rock',0);m.add(torus(p.at((0,.23,0)),.25,.018),GO,'gold')
    for x in(-1,1):m.add(path(p,[(x*.2,.2,-.05),(x*.26,.5,-.05),(x*.17,.72,.0)],[.055,.05,.045],.03),M1,'rock',.01);m.add(cyl(p.at((x*.17,.72,0),(0,0,PI/2)),.075,.03),GO,'gold')
    q=p.at((0,.72,0),(PI/2-.2,0,0));m.add(lathe(q.at((0,-.34,0)),[(0,.03),(.08,.1),(.3,.12),(.46,.09),(.56,.12),(.6,.12)]),GO,'gold',0)
    m.add(prism(q.at((0,.2,0)),.075,.36,6,.4),'#fff0b8','plain',0,0,1,vary=.1);w=q.ring(4,PI/4);m.add(path(w,[(0,.22,.11),(0,.4,.17),(0,.58,.09)],[.026,.022,.005],.02),GO,'gold')
    for y in(.05,.2):m.add(torus(q.at((0,y-.1,0)),.17+.35*(y-.05),.013),SUN,'plain',0,0,.9)
    for x in(-1,1):
        for i in range(3):m.add(path(p,[(x*.1,.76,-.16),(x*(.26+.04*i),.98-.1*i,-.26),(x*(.42-.02*i),1.12-.2*i,-.4)],[.03,.032,.005],.02),['#c4b896','#a89a76'][i%2],'cloth',.01)
    return m.mesh()
def sanctum():
    m=new('ownSanctum',1.5,7600,1,.58);p=m.p;x=p.mir();k=P(np.abs(p.x),p.y,np.abs(p.z))
    m.add(octo(p,.52,.49,.09),M3,'masonry',0,rough=.006);m.add(sq(p.at((0,.08,0)),.3,.29,.44),M1,'masonry',0,rough=.003);m.add(rnd(k.at((.31,.08,.31)),.075,.06,.62),M2,'masonry',0,rough=.003);m.add(cone(k.at((.31,.68,.31)),.095,.24),'#a8782c','roof');m.add(ell(k.at((.31,.93,.31)),(.022,.03,.022)),SUN,'plain',0,0,1)
    m.add(rnd(p.at((0,.5,0)),.25,.23,.16),M2,'rock');u=p.ring(10);m.add(cap(u,(0,.53,.255),(0,.65,.245),.018),M1,'rock');m.add(np.maximum(ell(p.at((0,.66,0)),(.25,.3,.25)),-(p.y-F(.66)))-F(.006)*np.abs(np.cos(np.arctan2(p.x,p.z)*F(7))),GO,'gold',0);m.add(rnd(p.at((0,.93,0)),.055,.05,.12),M1,'rock');m.add(cone(p.at((0,1.04,0)),.075,.13),GO,'gold')
    m.add(box(p.at((0,1.26,0)),(.014,.11,.014),.005),GO,'gold');m.add(torus(p.at((0,1.28,0),(PI/2,0,0)),.07,.011),SUN,'plain',0,0,1)
    for a in range(4):
        q=p.at((0,0,0),(0,a*PI/2,0))
        if a==0:door(m,q.at((0,.18,.3)),.085,.1);m.add(torus(q.at((0,.4,.3),(PI/2,0,0)),.06,.014),GO,'gold');m.add(cyl(q.at((0,.4,.293),(PI/2,0,0)),.055,.01),SUN,'plain',0,0,1)
        else:
            for s in(-.13,0,.13):slit(m,q.at((s,.3,.295)),.032,.11,'#ffd070',.03,1)
    for i in range(3):m.add(box(p.at((0,.03+.0*i,.5-.05*i)),(.17-.02*i,.025+.02*i,.05),.006),M2,'masonry')
    return m.mesh()
def judgementspire():
    m=new('ownJudgementSpire',1.7,7400,1,.58);p=m.p
    m.add(octo(p,.46,.42,.12),M3,'masonry',0,rough=.006);m.add(octo(p.at((0,.11,0)),.34,.24,.16),M1,'masonry',0,rough=.004);r=p.ring(4,PI/4)
    m.add(path(r,[(0,.1,.4),(0,.4,.36),(0,.66,.26),(0,.86,.3)],[.06,.05,.038,.006],.03),M1,'rock',.01);m.add(torus(p.at((0,.62,0)),.24,.018),GO,'gold')
    # the sword of judgement, point down over a well of light
    m.add(cyl(p.at((0,.28,0)),.17,.012),SUN,'plain',0,0,1);b=np.maximum(np.abs(p.x)*F(.94)+np.abs(p.z)*F(2.6)-F(.085)*np.clip((p.y-F(.32))/F(.16),0,1),np.maximum(F(.32)-p.y,p.y-F(1.16)))*F(.36);m.add(b,'#e8ecf0','metal',0);m.add(box(p.at((0,.8,0)),(.013,.32,.036),.004),'#fff0b0','plain',0,0,1)
    m.add(path(p,[(-.27,1.23,0),(-.13,1.17,0),(0,1.18,0),(.13,1.17,0),(.27,1.23,0)],[.022,.032,.045,.032,.022],.02),GO,'gold');m.add(cap(p,(0,1.18,0),(0,1.42,0),.027),RD,'cloth');m.add(ell(p.at((0,1.47,0)),(.052,.052,.052)),SUN,'plain',0,0,1);[m.add(ell(p.at((s*.29,1.24,0)),(.035,.035,.035)),GO,'gold') for s in(-1,1)]
    for s in(-1,1):
        chainl(m,p,(s*.27,1.18,0),(s*.3,.96,0),5,.016,GO);m.add(np.maximum(ell(p.at((s*.3,.95,0)),(.1,.06,.1)),p.y-F(.945)),GO,'gold')
    return m.mesh()
def reliquary():
    m=new('ownReliquary',1.4,7600,1,.58);p=m.p;k=P(np.abs(p.x),p.y,np.abs(p.z))
    m.add(sq(p,.46,.44,.09),M3,'masonry',0,rough=.006);m.add(sq(p.at((0,.08,0)),.36,.34,.09),M1,'rock',0)
    m.add(rnd(k.at((.28,.16,.28)),.036,.032,.56),GO,'gold');m.add(ell(k.at((.28,.18,.28)),(.055,.03,.055)),GO,'gold',.01)
    for a in range(4):q=p.at((0,0,0),(0,a*PI/2,0));m.add(np.maximum(torus(q.at((0,.68,.28),(PI/2,0,0)),.25,.025),-(p.y-F(.68))),GO,'gold')
    m.add(sq(p.at((0,.91,0)),.33,.3,.04),M1,'rock');m.add(sq(p.at((0,.94,0)),.28,.03,.26),'#a8782c','roof',0);m.add(cone(k.at((.29,.94,.29)),.045,.17),GO,'gold');m.add(torus(p.at((0,1.28,0),(PI/2,0,0)),.06,.013),SUN,'plain',0,0,1)
    # casket with the relic floating in light
    m.add(box(p.at((0,.25,0)),(.19,.08,.13),.02),GO,'gold',0,rough=.003);m.add(box(p.at((0,.25,0)),(.195,.02,.135),.008),RD,'metal');m.add(prism(p.at((0,.38,0)),.075,.34,6,.45),'#fff4c8','plain',0,0,1,vary=.1)
    m.add(torus(p.at((0,.54,0),(.3,0,.2)),.15,.012),SUN,'plain',0,0,.9)
    for i in range(6):t=i*1.05+.4;m.add(cap(p,(np.sin(t)*.4,.09,np.cos(t)*.4),(np.sin(t)*.4,.17+.03*(i%3),np.cos(t)*.4),.022),'#c8bc9a','plain');m.add(ell(p.at((np.sin(t)*.4,.215+.03*(i%3),np.cos(t)*.4)),(.014,.03,.014)),'#ffc050','plain',0,0,1)
    return m.mesh()
# ---------- Shadow ----------
def nightspire():
    m=new('ownNightspire',1.7,7200,1,.54);p=m.p;t=p.twist(1.9)
    m.add(ell(p.at((0,.03,0)),(.46,.13,.46))-F(.03)*m.ridge(.12,2),K2,'rock',0,rough=.02)
    w=np.interp(p.y,[0,.2,.7,1.0,1.3],[.27,.2,.12,.105,.07]).astype(F);m.add(np.maximum((np.maximum(np.abs(t.x),np.abs(t.z))-w)*F(.7),np.maximum(-p.y,p.y-F(1.0))),K1,'rock',.02,rough=.006)
    r=t.ring(4,PI/4);m.add((np.hypot(r.x,r.z-w*F(1.35))-F(.02))*F(.7)+np.maximum(p.y-F(1.0),0),K3,'metal',.01)
    # claws hold the eye
    v=p.ring(4,.4);m.add(path(v,[(0,.95,.09),(0,1.1,.21),(0,1.33,.19),(0,1.52,.06)],[.045,.036,.026,.004],.03),K1,'rock',.02,rough=.005);m.add(ell(p.at((0,1.19,0)),(.125,.125,.125)),VI,'plain',0,0,1,vary=.3);m.add(ell(p.at((0,1.19,.075)),(.03,.09,.065)),'#0a0410','ice');
    for i in range(5):a=i*1.257+.3;thorn(m,p,[(np.sin(a)*.2,.1,np.cos(a)*.2),(np.sin(a)*.4,.14,np.cos(a)*.4),(np.sin(a)*.46,.38+.08*(i%2),np.cos(a)*.46)],[.07,.05,.005],K2)
    for i in range(4):q=p.at((0,0,0),(0,i*PI/2-.75,0));m.add(ell(q.at((0,.42,.17)),(.016,.05,.03)),VI,'plain',0,0,1,vary=0)
    return m.mesh()
def graveyard():
    m=new('ownGraveyard',1.25,7600,1,.6);p=m.p;s='#6a6a72'
    m.add(np.maximum(ell(p.at((0,.02,0)),(.56,.15,.56)),-box(p.at((.02,.14,.26),(0,.15,0)),(.11,.12,.19),.01)),'#3a3430','soil',0,rough=.03,rs=.08);m.add(box(p.at((.02,.045,.26),(0,.15,0)),(.11,.01,.19),.004),'#7a30c0','plain',0,0,.9,vary=.4)
    for i,(x,z,a,h) in enumerate(((-.3,.16,.2,.17),(-.33,-.18,-.15,.2),(.32,-.02,-.2,.18),(.03,-.02,.1,.2),(.38,.32,.3,.13))):
        q=p.at((x,.1+h*.5,z),(-.1,a,.13*(-1)**i))
        if i==1:m.add(np.minimum(box(q,(.026,h,.024),.008),box(q.at((0,h*.35,0)),(.1,.026,.024),.008)),s,'rock',0,rough=.006)
        else:m.add(np.minimum(box(q,(.085,h*.6,.028),.01),cyl(q.at((0,h*.6,0),(PI/2,0,0)),.085,.028,.01)),s,'rock',0,rough=.007);m.add(box(q.at((0,h*.35,.028)),(.04,.008,.006),.002),VI,'plain',0,0,.8)
    # a hand out of the open grave, a dead tree above
    m.add(path(p,[(.03,.02,.26),(.03,.25,.27),(.04,.33,.28)],[.03,.024,.034],.02),BO,'plain',0,rough=.004);[m.add(path(p,[(.04,.33,.28),(.04+.03*(i-1.5),.41,.29),(.04+.035*(i-1.5),.45,.32)],[.014,.011,.005],.01),BO,'plain',.005) for i in range(4)]
    c='#241d22';m.add(path(p,[(.16,.05,-.32),(.12,.4,-.3),(.2,.68,-.27),(.12,.9,-.25)],[.075,.055,.045,.03],.03),c,'rock',.02,rough=.012,rs=.05)
    for a in(((.15,.55,-.28),(-.08,.74,-.2),(-.26,.76,-.1),(-.36,.9,-.08)),((.2,.68,-.27),(.36,.84,-.18),(.4,1.02,-.05)),((.12,.88,-.25),(-.02,1.04,-.3),(-.1,1.16,-.22)),((.14,.86,-.25),(.22,1.05,-.3),(.2,1.18,-.36))):m.add(path(p,a,list(np.linspace(.034,.005,len(a))),.02),c,'rock',.01,rough=.007)
    for i in range(8):
        t=2.2+i*.3;m.add(cap(p,(np.sin(t)*.52,.05,np.cos(t)*.52),(np.sin(t)*.53,.3,np.cos(t)*.53),.012),IR,'metal');m.add(cone(p.at((np.sin(t)*.53,.3,np.cos(t)*.53)),.022,.06),IR,'metal')
    skull(m,p.at((-.12,.17,.42),(-.2,-.3,.1)),.75,BO,VI);m.add(ell(p.at((-.36,.7,-.1)),(.03,.05,.03)),VI,'plain',0,0,1)
    return m.mesh()
def bloodaltar():
    m=new('ownBloodAltar',1.25,7400,1,.58);p=m.p;x=p.mir();bl='#c81428'
    for r_,y in((.5,0),(.4,.08)):m.add(octo(p.at((0,y,0)),r_,r_-.03,.09),K2 if y else K1,'masonry',0,rough=.007)
    m.add(sq(p.at((0,.16,0)),.2,.15,.24),K1,'rock',0,rough=.006);m.add(box(p.at((0,.43,0)),(.32,.045,.22),.015),K3,'rock',0,rough=.006)
    m.add(np.maximum(cyl(p.at((0,.51,0)),.2,.05,.015),-cyl(p.at((0,.56,0)),.165,.06)),'#8a7038','gold');m.add(cyl(p.at((0,.535,0)),.17,.01),bl,'ice',0,0,.55,vary=.2)
    for i,(a,b,z) in enumerate(((.33,.12,.12),(-.33,.18,-.03),(.33,.24,-.1))):m.add(path(p,[(a*.5,.52,z),(a*.95,.485,z),(a*1.01,.42,z),(a*1.0,b,z)],[.02,.022,.02,.008],.02),bl,'plain',.0,0,.6,vary=.15)
    for i in range(2):m.add(path(p,[(-.06+.14*i,.53,.15),(-.06+.14*i,.49,.225),(-.05+.14*i,.32-.08*i,.235)],[.02,.021,.007],.02),bl,'plain',0,0,.6,vary=.15)
    m.add(path(x,[(.2,.1,-.28),(.36,.5,-.32),(.36,.86,-.2),(.2,1.12,-.02)],[.085,.07,.045,.005],.04)-F(.006)*np.sin(p.y*F(55)),BO,'plain',.01,rough=.005)
    skull(m,p.at((0,.62,-.26),(.1,0,0)),1.7,BO,'#ff3040');m.add(path(x,[(.09,.7,-.28),(.2,.8,-.3),(.21,.95,-.24)],[.035,.026,.004],.02),'#5a4a3a','plain',.01)
    m.add(box(p.at((.12,.62,.02),(.25,0,-.35)),(.014,.15,.006),.003),ST,'metal');m.add(cap(p,(.17,.76,.05),(.2,.85,.07),.016),RD,'cloth');
    for t in(.6,-.6,2.4,-2.4):m.add(cap(p,(np.sin(t)*.42,.1,np.cos(t)*.42),(np.sin(t)*.42,.21,np.cos(t)*.42),.026),'#d8c8b0','plain');m.add(ell(p.at((np.sin(t)*.42,.255,np.cos(t)*.42)),(.016,.036,.016)),'#ff5a40','plain',0,0,1)
    return m.mesh()
def soulfurnace():
    m=new('ownSoulFurnace',1.55,7600,1,.6);p=m.p;x=p.mir();c='#443a54'
    m.add(octo(p,.5,.47,.1),K2,'masonry',0,rough=.007)
    # an iron skull that burns souls
    b=smin(ell(p.at((0,.56,-.04)),(.38,.38,.38)),box(p.at((0,.25,.1)),(.23,.17,.23),.05),.14);b=np.maximum(b,-ell(p.at((0,.5,-.04)),(.3,.3,.3)));m.add(b,c,'metal',0,rough=.007);m.cut(ell(x.at((.145,.58,.3),(0,0,-.3)),(.1,.085,.14)));m.cut(np.maximum(np.abs(p.x)*F(.85)+p.y*F(.5)-F(.24),np.maximum(F(.39)-p.y,-p.z)))
    m.cut(box(p.at((0,.2,.32)),(.17,.055,.12),.01));m.add(ell(p.at((0,.48,-.02)),(.27,.3,.26)),VI,'plain',0,0,1,vary=.5);m.add(box(p.at((0,.2,.12)),(.18,.07,.12),.01),'#d890ff','plain',0,0,1,vary=.4)
    for i in range(5):m.add(cap(p,((i-2)*.075,.115,.33),((i-2)*.075,.285,.325),.021),BO,'plain')
    m.add(np.abs(smin(ell(p.at((0,.56,-.04)),(.385,.385,.385)),F(9)+0*p.x,.0))+np.maximum(np.abs(p.z+F(.1))-F(.02),0)-F(.012),'#8a7038','gold')
    for s,h in((-1,.52),(1,.38)):q=p.at((s*.18,.8,-.2),(-.1,0,-s*.12));tube(q,.085,.075,h,.022,m,IR,bore=VI,bands=(.3,.8))
    m.add(path(x,[(.3,.72,.05),(.48,.8,.05),(.5,1.02,.12)],[.075,.05,.005],.03),'#2a2430','rock',.01)
    return m.mesh()
def doomobelisk():
    m=new('ownDoomObelisk',1.75,7400,1,.56);p=m.p;k=P(np.abs(p.x),p.y,np.abs(p.z))
    m.add(sq(p,.45,.42,.1),K2,'masonry',0,rough=.007);m.add(sq(p.at((0,.09,0)),.31,.27,.11),K1,'rock',0,rough=.006)
    q=p.at((0,.24,0));m.add(sq(q,.17,.115,1.12),'#17121f','ice',0);m.add(np.maximum(np.maximum(np.abs(p.x),np.abs(p.z))*F(.86)+(p.y-F(1.36))*F(.5)-F(.1),F(1.35)-p.y),'#17121f','ice');m.add(cyl(p.at((0,.215,0)),.2,.012),VI,'plain',0,0,1)
    for a in range(4):
        r=p.at((0,0,0),(0,a*PI/2,0))
        for i,y in enumerate((.42,.6,.78,.96)):
            z=.168-.049*(y-.24);w=[.05,.035,.055,.03][(i+a)%4];g=r.at((0,y,z),(0,0,[0,.8,0,-.8][(i+a)%4]));m.add(np.minimum(box(g,(w,.01,.008),.002),box(g.at((w*.5,.02,0)),(.01,.045,.008),.002)),VI,'plain',0,0,1,vary=0)
    m.add(ell(p.at((0,1.2,.115)),(.055,.032,.03)),'#ff5a78','plain',0,0,1,vary=0);m.add(ell(p.at((0,1.2,.142)),(.009,.03,.01)),'#08030c','ice')
    m.add(sq(k.at((.37,.08,.37)),.055,.04,.42),K1,'rock',0,rough=.006);m.add(cone(k.at((.37,.5,.37)),.05,.12),K3,'rock')
    for a in range(4):t=PI/4+a*PI/2;chainl(m,p,(np.sin(t)*.5,.46,np.cos(t)*.5),(np.sin(t)*.15,.86,np.cos(t)*.15),10,.026,'#6a6474')
    m.add(np.abs(np.maximum(np.maximum(np.abs(p.x),np.abs(p.z))-F(.142),np.abs(p.y-F(.87))-F(.022)))-F(.012),'#6a6474','metal')
    return m.mesh()
def crypt():
    m=new('ownCrypt',1.3,7600,1,.6);p=m.p;x=p.mir();s='#5a5264'
    m.add(box(p.at((0,.05,0)),(.52,.06,.5),.015),K2,'masonry',0,rough=.007);b=box(p.at((0,.36,-.1)),(.36,.27,.32),.012);dr=np.minimum(box(p.at((0,.27,.2)),(.12,.19,.16),.004),cyl(p.at((0,.46,.2),(PI/2,0,0)),.12,.16));m.add(np.maximum(b,-dr),s,'masonry',0,rough=.005)
    m.add(np.maximum(dr,np.abs(p.z-F(.09))-F(.015)),'#8a3ae0','plain',0,0,1,vary=.4);k=p.at((0,.62,-.1));m.add(np.maximum(np.maximum((np.abs(k.x)*F(.62)+k.y-F(.27))*F(.85),-k.y),np.abs(k.z)-F(.38)),K1,'roof',0,rough=.004);m.add(np.maximum(np.maximum((np.abs(k.x)*F(.62)+k.y-F(.21))*F(.85),F(.03)-k.y),np.abs(k.z-F(.37))-F(.02)),s,'rock')
    m.add(rnd(x.at((.27,.1,.31)),.058,.048,.52),s,'rock',0,rough=.003);m.add(box(x.at((.27,.63,.31)),(.075,.025,.075),.008),K3,'rock');m.add(box(x.at((.27,.12,.31)),(.075,.03,.075),.008),K3,'rock')
    skull(m,p.at((0,.72,.31)),.9,BO,VI);m.add(box(p.at((.2,.27,.36),(0,-.75,.06)),(.11,.18,.02),.006),'#6a6474','rock',0,rough=.006)
    # a dead man leaves, ribs and skull in the light of the door
    q=p.at((-.02,.1,.3));m.add(path(q,[(0,0,0),(.01,.18,0),(0,.3,.02)],[.022,.022,.026],.01),BO,'plain');[m.add(torus(q.at((0,.19+.04*i,.01),(.2,0,0)),.05,.009),BO,'plain') for i in range(3)];skull(m,q.at((0,.4,.04)),.62,BO,VI);[m.add(path(q,[(s_*.05,.31,.01),(s_*.11,.22,.05),(s_*.07,.24,.17)],[.016,.013,.01],.01),BO,'plain') for s_ in(-1,1)]
    m.add(cone(x.at((.37,.6,-.42)),.06,.42),K1,'rock');m.add(cone(x.at((.37,.6,.24)),.05,.3),K1,'rock');m.add(path(x,[(0,.88,-.1),(.0,1.08,-.1),(.09,1.18,-.1)],[.04,.03,.004],.02),K3,'metal')
    for i in range(4):t=i*1.6+.9;m.add(ell(p.at((np.sin(t)*.47,.12,np.cos(t)*.45)),(.055,.05,.05)),BO if i%2 else K3,'rock',0,rough=.012)
    return m.mesh()
def deathbell():
    m=new('ownDeathBell',1.6,7600,1,.6);p=m.p;x=p.mir()
    m.add(octo(p,.5,.47,.1),K2,'masonry',0,rough=.007);m.add(octo(p.at((0,.09,0)),.36,.33,.06),K1,'rock',0,rough=.005);m.add(np.maximum(cyl(p.at((0,.155,0)),.29,.008),np.abs(np.hypot(p.x,p.z)-F(.24))-F(.02)),VI,'plain',0,0,1)
    # ribs carry the yoke
    for z in(-.16,.16):m.add(path(x,[(.42,.08,z*1.5),(.5,.5,z),(.38,1.0,z*.6),(.1,1.27,0)],[.06,.05,.045,.04],.04),BO,'plain',.02,rough=.007)
    m.add(cap(p,(-.3,1.24,0),(.3,1.24,0),.05),DW,'wood',0,rough=.006);m.add(cyl(p.at((0,1.24,0),(0,0,PI/2)),.06,.07),IR,'metal')
    b=lathe(p.at((0,.46,0)),[(0,.31),(.05,.285),(.18,.215),(.42,.17),(.55,.13),(.62,.04)]);b=np.maximum(b,-lathe(p.at((0,.4,0)),[(0,.27),(.1,.255),(.24,.185),(.5,.13),(.55,.02)]));m.add(b,'#5c4a68','metal',0,rough=.004);[m.add(torus(p.at((0,y,0)),r_,.013),'#8a7038','gold') for y,r_ in((.48,.305),(.65,.215),(.88,.17))]
    m.add(cap(p,(0,.9,0),(0,.46,0),.018),IR,'metal');m.add(ell(p.at((0,.43,0)),(.065,.075,.065)),VI,'plain',0,0,1,vary=.2);m.add(cap(p,(0,1.05,0),(0,1.2,0),.04),IR,'metal')
    skull(m,p.at((0,.75,.19),(-.12,0,0)),.95,'#8a7038',VI);skull(m,p.at((0,1.4,0)),1.25,BO,VI);m.add(path(x,[(.08,1.45,-.02),(.22,1.5,-.03),(.27,1.58,.02)],[.035,.024,.004],.02),K3,'rock')
    return m.mesh()
ALL=[crossbowpost,barracksgate,warbanner,siegecrossbow,cannonbattery,skyharpoon,drillhall,lightkeeper,guardianshrine,sunbeacon,dawnlance,sanctum,judgementspire,reliquary,nightspire,graveyard,bloodaltar,soulfurnace,doomobelisk,crypt,deathbell]
