# Own bodies for the last 17 fusions (6.4). With them every element combines with every other.
# python3 sculpt/run.py pairs2 <Nr>, then packadd.py own<Name>
from pairs import *
from new import roof
from towers import merlons
from crowns import koi
GH='#7ff0d8';BRK='#7a4a38'
def sword(m,q,L,c=ST,w=.03,hilt=GO):
    """sword pointing along +y of frame q, hilt at the origin"""
    m.add(np.maximum(box(q.at((0,L*.5+.03,0)),(w,L*.5,.011),.006),np.abs(q.x)*F(1.2)+q.y-F(L+.02)),c,'metal');m.add(box(q.at((0,.02,0)),(w*2.6,.014,.02),.006),hilt,'gold');m.add(cap(q,(0,0,0),(0,-.09,0),.014),DW,'wood');m.add(ell(q.at((0,-.105,0)),(.022,.022,.022)),hilt,'gold')
def knight(m,q,s,c,g=0,spr=1):
    """standing soldier with shield and spear, looking along +z"""
    lay='plain' if g else 'metal';A=lambda d:m.add(d,c,lay,.012,0,g,vary=.3 if g else .12)
    A(ell(q.at((0,.3*s,0)),(.085*s,.13*s,.06*s)));A(ell(q.at((0,.5*s,0)),(.05*s,.062*s,.055*s)));A(cone(q.at((0,.53*s,0)),.035*s,.09*s))
    for x in(-1,1):A(cap(q,(x*.04*s,.22*s,0),(x*.05*s,0,0),.034*s,.03*s));A(cap(q,(x*.09*s,.38*s,0),(x*.12*s,.27*s,.07*s),.028*s,.022*s))
    A(np.maximum(ell(q.at((-.1*s,.27*s,.09*s)),(.08*s,.11*s,.025*s)),-(q.z-F(.08*s))))
    if spr:m.add(cap(q,(.12*s,.02*s,.08*s),(.12*s,.68*s,.08*s),.01*s),c if g else WD,lay if g else 'wood',0,0,g);m.add(cap(q,(.12*s,.68*s,.08*s),(.12*s,.8*s,.08*s),.024*s,.002),GH if g else ST,'plain' if g else 'metal',0,0,g)
# ---------- Steel ----------
def garrison():
    m=new('ownPhantomGarrison',1.45,7400,1,.6);p=m.p;foot(m,p,K3,K1,.54)
    m.add(sq(p.at((0,.14,-.12)),.2,.17,.62),'#565064','masonry',0,rough=.006);merlons(m,p.at((0,0,-.12)),.19,.75,'#565064',.06,2,.08);door(m,p.at((0,.25,.08)),.07,.11,'#241c30');glo(m,ell(p.at((0,.3,.09)),(.05,.1,.012)),GH,.9)
    for x in(-1,1):slit(m,p.at((x*.09,.6,.055)),.018,.055,GH)
    m.add(cap(p,(0,.75,-.12),(0,1.32,-.12),.014),DW,'wood');m.add(np.maximum(box(p.at((.15,1.17,-.12)),(.15,.11,.03),.003),np.abs(p.z+F(.12)-F(.018)*np.sin(p.x*F(22)))-F(.009)),'#5a3a7a','cloth');glo(m,ell(p.at((.15,1.17,-.12)),(.045,.05,.022)),GH)
    knight(m,p.at((.33,.15,.24),(0,.3,0)),.85,ST);knight(m,p.at((-.33,.15,.24),(0,-.3,0)),.85,ST)
    for i,(x,z,h) in enumerate(((.0,.42,.12),(.42,-.14,.2),(-.42,-.14,.2))):knight(m,p.at((x,h,z),(0,x*2,0)),.95,'#4fd8b8',.75)
    return m.mesh()
def hammermill():
    m=new('ownHammerMill',1.3,7400,1,.62);p=m.p;m.add(box(p.at((.08,.05,0)),(.5,.06,.44),.02),S2,'masonry',0,rough=.008)
    m.add(box(p.at((-.47,.05,0)),(.11,.03,.5),.01),WA,'ice',0,rough=.01,rs=.05);glo(m,np.maximum(box(p.at((-.47,.075,0)),(.1,.015,.49),.005),np.abs(m.noise(.1,2))-F(.08)),'#d8f8ff',.6)
    wheel(m,p.at((-.45,.44,-.02)),.36,'#6e4a30');u=p.at((-.45,.44,-.02),(0,0,PI/2)).ring(10);m.add(box(u.at((0,0,.35)),(.07,.075,.012),.004) if 0 else box(u.at((0,0,.36)),(.012,.085,.065),.004),'#8a6038','wood');m.add(cap(p,(-.55,.44,-.02),(.25,.44,-.02),.035),IR,'metal')
    for z in(-.22,.2):
        m.add(cap(p,(-.24,.08,z),(-.24,.86,z),.035),WD,'wood');m.add(cap(p,(.12,.08,z),(.12,.86,z),.035),WD,'wood')
    m.add(np.maximum(np.abs(np.abs(p.z)*F(.72)+(p.y-F(1.08))*F(.7))-F(.022),np.maximum(np.abs(p.x+F(.06))-F(.27),F(.74)-p.y)),'#4a6a78','roof',0,rough=.004)
    # three hammers over the anvil
    for i,z in enumerate((-.16,0,.16)):y=(.62,.4,.72)[i];m.add(cap(p,(-.05,.44,z*.8),(.34,y,z),.022),WD,'wood');m.add(box(p.at((.36,y-.02,z)),(.055,.12,.055),.012),IR,'metal');m.add(box(p.at((.36,y-.13,z)),(.06,.022,.06),.006),ST,'metal')
    m.add(box(p.at((.36,.17,0)),(.12,.09,.26),.02),IR,'metal');glo(m,box(p.at((.36,.265,0)),(.035,.014,.24),.006),'#ff9a3a',1,.4)
    return m.mesh()
def armorer():
    m=new('ownMasterArmorer',1.4,7600,1,.6);p=m.p;m.add(octo(p,.56,.53,.1),'#6f7a70','masonry',0,rough=.006);W='#d8c9a4'
    k=P(np.abs(p.x),p.y,np.abs(p.z));m.add(cap(k,(.3,.1,.3),(.3,.72,.3),.03),RD,'wood');m.add(box(p.at((0,.38,-.29)),(.28,.26,.02),.006),W,'plain')
    roof(m,p,.7,.5,.24,'#3a6f62');m.add(sq(p.at((0,.9,0)),.13,.12,.14),W,'plain');roof(m,p,1.0,.26,.2,'#3a6f62');m.add(ell(p.at((0,1.24,0)),(.035,.06,.035)),GO,'gold')
    m.add(np.maximum(box(p.at((-.12,.22,-.1)),(.13,.13,.12),.02),-ell(p.at((-.12,.24,.02)),(.08,.07,.1))),'#5a4438','masonry',0,rough=.006);glo(m,ell(p.at((-.12,.23,-.02)),(.07,.06,.06)),'#ff7a1c',1,.5)
    m.add(box(p.at((.13,.16,.14)),(.05,.07,.05),.015),IR,'metal');m.add(box(p.at((.13,.25,.14)),(.12,.03,.05),.012),IR,'metal');glo(m,box(p.at((.13,.29,.14)),(.15,.011,.02),.004),'#ffb050',1,.4)
    for i,x in enumerate((-.2,-.07,.06,.19)):sword(m,p.at((x,.24,-.26),(-.08,0,0)),.32,'#a8d8c0' if i%2 else ST,.02)
    for x in(-1,1):sword(m,p.at((x*.44,.72,.36),(PI,0,x*.12)),.5,'#8fe0b8',.03);m.add(torus(p.at((x*.44,.86,.36),(PI/2,0,0)),.03,.008),GO,'gold')
    return m.mesh()
# ---------- Stone ----------
def lodestone():
    m=new('ownLodestone',1.5,7000,1,.58);p=m.p;foot(m,p,S2,S3,.52)
    q=p.at((0,.8,0),(.12,.3,.14));d=ell(q,(.25,.4,.23))-F(.03)*m.ridge(.2,3);d=np.maximum(d,box(q,(.23,.38,.2),.05));m.add(d,'#3a3c44','rock',0,rough=.012)
    glo(m,np.maximum(d-F(.004),np.abs(m.noise(.17,5))-F(.05)),VO,1,.3)
    for i,t in around(3,.4):m.add(path(p,[(S(t)*.4,.12,C(t)*.4),(S(t)*.42,.4,C(t)*.42),(S(t)*.27,.55,C(t)*.27)],[.06,.045,.03],.03),'#b8763c','metal',.01);m.add(torus(p.at((S(t)*.42,.4,C(t)*.42)),.055,.016),BR,'gold')
    g=np.random.default_rng(6)
    for i in range(13):t=g.uniform(0,2*PI);y=g.uniform(-.8,.8);r=.27*np.sqrt(1-y*y*.75);m.add(box(p.at((S(t)*r,.8+y*.4,C(t)*r),tuple(g.uniform(-1,1,3))),(.055,.07,.01),.006),ST if i%3 else BR,'metal')
    sword(m,p.at((.24,.95,.16),(1.3,.4,.5)),.24);shield(m,p.at((-.08,.72,.27),(0,-.2,.3)),1.15,RD);m.add(np.maximum(ell(p.at((.02,1.2,.02)),(.1,.11,.1)),-(p.y-F(1.18))),IR,'metal')
    return m.mesh()
def memoryslab():
    m=new('ownMemorySlab',1.5,7000,1,.58);p=m.p;foot(m,p,S2,S3,.52)
    q=p.at((0,.76,-.1),(-.1,0,0));d=np.maximum(box(q,(.31,.6,.075),.03),np.abs(q.x)*F(.4)+q.y-F(.62));m.add(d,'#5c5664','rock',0,rough=.012)
    glo(m,np.maximum(np.minimum(torus(q.at((0,.24,.07),(PI/2,0,0)),.17,.013),torus(q.at((0,.24,.07),(PI/2,0,0)),.1,.01)),-(q.z)),AR);glo(m,ell(q.at((0,.24,.075)),(.045,.045,.02)),'#ecb0ff')
    for i in range(5):
        for x in(-.18,-.06,.06,.18):
            if (i*3+int(x*100))%4:glo(m,box(q.at((x,-.02-.095*i,.076)),(.032-.012*(i%2),.009,.008),.002),AR);glo(m,box(q.at((x+.02*(-1)**i,-.045-.095*i,.076)),(.008,.026,.008),.002),AR)
    m.add(box(p.at((0,.19,.3),(.06,0,0)),(.26,.035,.13),.012),'#6f6878','rock',0,rough=.006);glo(m,torus(p.at((0,.228,.3)),.075,.011),AR)
    for x in(-1,1):blk(m,p.at((x*.4,.24,.08),(0,.3*x,.05*x)),(.07,.12,.08),'#5c5664',4+x);glo(m,box(p.at((x*.4,.38,.08),(.6,.7,.5)),(.035,.035,.035),.006),'#d890ff')
    return m.mesh()
def olddam():
    m=new('ownOldDam',1.15,7400,1,.62);p=m.p;q=p.at((0,0,.62));r=np.hypot(q.x,q.z);w=np.maximum(np.abs(r-F(.62)-F(.12)*(1-np.clip(p.y,0,1)))-F(.1)-F(.07)*(1-np.clip(p.y,0,1)),np.maximum(p.z-F(.3),np.maximum(-p.y,p.y-F(.84))));w=np.maximum(w,np.abs(p.x)-F(.56))
    m.add(w,S2,'masonry',0,rough=.012);m.add(np.maximum(np.maximum(np.abs(r-F(.63))-F(.14),np.abs(p.y-F(.86))-F(.03)),np.maximum(p.z-F(.3),np.abs(p.x)-F(.58))),S1,'masonry',0,rough=.006)
    for x in(-1,1):blk(m,p.at((x*.5,.42,.2),(0,x*.2,0)),(.1,.46,.14),S1,3+x,.02,'masonry');m.add(box(p.at((x*.5,.92,.2)),(.115,.035,.155),.01),S3,'masonry')
    m.add(np.maximum(cyl(p.at((0,.77,-.08)),.55,.02),-(F(.6)-r)+0*p.x) if 0 else np.maximum(box(p.at((0,.74,-.26)),(.42,.03,.2),.01),F(.7)-r),WA,'ice',0,rough=.01)
    m.cut(np.minimum(box(p.at((0,.3,0)),(.11,.12,.4),.01),cyl(p.at((0,.42,0),(PI/2,0,0)),.11,.4)));m.add(box(p.at((0,.44,.0)),(.1,.09,.03),.008),WD,'wood');glo(m,path(p,[(0,.3,-.02),(0,.22,.14),(0,.08,.26),(0,.03,.5)],[.07,.075,.08,.1],.04),'#a8e8f8',.55,.4)
    for a,b in(((.2,.8,.02),(.27,.5,.07)),((.27,.5,.07),(.2,.25,.1)),((-.3,.75,.06),(-.22,.45,.06)),((-.22,.45,.06),(-.3,.2,.14))):glo(m,cap(p,a,b,.014),'#bff4ff',.9)
    m.add(cyl(p.at((0,.98,-.02),(0,0,PI/2)),.045,.16),WD,'wood');m.add(torus(p.at((.17,.98,-.02),(0,0,PI/2)),.09,.014),IR,'metal')
    for x in(-.13,.13):m.add(cap(p,(x,.86,-.02),(x,.99,-.02),.024),IR,'metal')
    for x,z in((-.38,.42),(.33,.46),(.42,.36)):m.add(ell(p.at((x,.03,z)),(.08,.06,.07)),S3,'rock',0,rough=.01)
    return m.mesh()
def pagodabase():
    m=new('ownRisingPagoda',.95,6600,1,.6);p=m.p;m.add(octo(p,.57,.54,.08),S2,'masonry',0,rough=.006);m.add(octo(p.at((0,.08,0)),.46,.43,.08),S1,'masonry',0,rough=.005)
    m.add(sq(p.at((0,.15,0)),.29,.27,.34),'#8f8672','masonry',0,rough=.007);k=P(np.abs(p.x),p.y,np.abs(p.z));m.add(cap(k,(.32,.15,.32),(.31,.5,.31),.026),RD,'wood')
    door(m,p.at((0,.25,.285)),.07,.1,RD);roof(m,p,.48,.5,.18,'#3f8f66')
    for x in(-1,1):m.add(ell(p.at((x*.2,.17,.44)),(.06,.07,.07)),S3,'rock',0,rough=.006);m.add(ell(p.at((x*.2,.27,.47)),(.05,.05,.05)),S3,'rock',.02,rough=.005)
    return m.mesh()
def pagodastorey():
    m=new('ownPagodaStorey',.62,4200,1,.5);p=m.p;m.add(sq(p,.24,.22,.26),'#8f8672','masonry',0,rough=.006);k=P(np.abs(p.x),p.y,np.abs(p.z));m.add(cap(k,(.25,0,.25),(.24,.26,.24),.022),RD,'wood')
    for a in range(4):slit(m,p.at((0,0,0),(0,a*PI/2,0)).at((0,.14,.23)),.05,.055,'#9fffc8',.03,.95)
    roof(m,p,.24,.42,.18,'#3f8f66');m.add(cap(p,(0,.38,0),(0,.52,0),.03,.02),GO,'gold');glo(m,ell(p.at((0,.54,0)),(.045,.05,.045)),'#8fffc0')
    return m.mesh()
# ---------- Storm, Venom, Water, Wind ----------
def kitemast():
    m=new('ownLightningKite',1.55,6800,1,.6);p=m.p;foot(m,p,'#5a6070','#454a58',.5);m.add(cyl(p.at((0,.42,0),(0,0,PI/2)),.16,.2),'#b8763c','metal')
    for y in(-.16,-.08,0,.08,.16):m.add(torus(p.at((y,.42,0),(0,0,PI/2)),.17,.018),'#e0a050','metal')
    for x in(-1,1):m.add(cyl(p.at((x*.21,.42,0),(0,0,PI/2)),.23,.02),WD,'wood');m.add(path(p,[(x*.3,.12,.16),(x*.27,.42,0),(x*.3,.12,-.16)],[.035,.035,.035],.01),IR,'metal')
    m.add(cap(p,(.25,.42,0),(.4,.42,0),.02),IR,'metal');m.add(cap(p,(.4,.42,0),(.4,.55,.05),.02),WD,'wood')
    m.add(cap(p,(0,.14,-.3),(0,1.2,-.3),.035,.022),DW,'wood');m.add(torus(p.at((0,1.22,-.3),(PI/2,0,0)),.05,.014),BR,'gold');m.add(cap(p,(0,.5,-.1),(0,1.2,-.28),.008),'#e8dcc0','cloth')
    for x in(-1,1):
        m.add(cap(p,(x*.4,.14,-.16),(x*.4,.62,-.16),.028),'#454a58','metal')
        for y in(.3,.4,.5):m.add(torus(p.at((x*.4,y,-.16)),.05,.016),'#e8e0d0','plain')
        glo(m,ell(p.at((x*.4,.7,-.16)),(.07,.07,.07)),VO)
    glo(m,path(p,[(-.4,.7,-.16),(-.2,.78,-.2),(-.05,.66,-.22),(.14,.8,-.2),(.25,.7,-.18),(.4,.7,-.16)],[.014]*6,.004),'#dcd0ff')
    return m.mesh()
def bubblefountain():
    m=new('ownBubbleFountain',1.35,7200,1,.6);p=m.p;PU='#8fb8c8';m.add(np.maximum(rnd(p,.55,.53,.17),-rnd(p.at((0,.09,0)),.47,.47,.12)),PU,'masonry',0,rough=.006);m.add(cyl(p.at((0,.11,0)),.48,.014),WA,'ice',0,rough=.012,rs=.05)
    # three conches blow the bubbles
    for i,t in around(3,.5):
        a=np.linspace(0,1,9);pts=[(S(t)*(.12+.27*v)+S(t+PI/2)*.1*S(v*7),.16+.46*v+.05*S(v*6),C(t)*(.12+.27*v)+C(t+PI/2)*.1*S(v*7)) for v in a];m.add(path(p,pts,[float(.03+.07*v) for v in a],.03),'#f0d8c8' if i else '#ffd0c0','plain',.01,rough=.005);e=pts[-1];q=p.at((e[0]+S(t)*.02,e[1]+.07,e[2]+C(t)*.02),(0,t,0)).at((0,0,0),(.7,0,0));m.add(np.maximum(ell(q,(.13,.09,.13)),-ell(q.at((0,.05,0)),(.1,.09,.1))),'#ffb8a8','plain',.01);glo(m,ell(q.at((0,.05,0)),(.085,.05,.085)),'#c8f8ff',.6)
    m.add(lathe(p.at((0,.1,0)),[(0,.14),(.2,.08),(.5,.06),(.62,.17),(.66,.19)]),'#c8e0e0','masonry',0,rough=.004);glo(m,ell(p.at((0,.98,0)),(.2,.2,.2)),'#a8ecff',.5,.5);m.add(torus(p.at((0,.76,0)),.18,.02),GO,'gold');glo(m,ell(p.at((.07,1.05,.13)),(.035,.05,.02)),'#ffffff')
    for x,y,z,r in((.33,.92,.1,.07),(-.28,1.08,.12,.055),(-.38,.8,-.12,.045),(.12,1.24,-.1,.05)):glo(m,ell(p.at((x,y,z)),(r,r,r)),'#c0f4ff',.6,.5)
    return m.mesh()
def taintedspring():
    m=new('ownTaintedSpring',1.2,7200,1,.6);p=m.p;m.add(ell(p.at((0,.02,0)),(.56,.14,.52)),'#4a4a34','soil',0,rough=.025)
    m.add(path(p,[(-.34,.05,-.22),(-.3,.5,-.24),(-.08,.86,-.22),(.18,.82,-.2),(.34,.5,-.2),(.38,.05,-.16)],[.15,.12,.11,.11,.11,.14],.06),'#5a5a48','rock',.02,rough=.03,rs=.09)
    m.add(ell(p.at((0,.45,-.26)),(.28,.4,.1)),'#33362c','rock',.03,rough=.03);skull(m,p.at((0,.62,-.02),(.15,0,0)),2.1,'#b8b48c')
    glo(m,path(p,[(0,.45,.06),(0,.32,.14),(0,.19,.2)],[.045,.05,.075],.03),VE,.85,.4)
    m.add(np.maximum(rnd(p.at((0,.08,.18)),.31,.33,.13),-rnd(p.at((0,.14,.18)),.25,.25,.12)),'#6a6852','masonry',0,rough=.012);glo(m,cyl(p.at((0,.16,.18)),.255,.014),'#7fd838',.8,.5)
    m.cut(box(p.at((0,.21,.5)),(.07,.05,.09),.01));glo(m,path(p,[(0,.17,.4),(0,.12,.5),(0,.05,.58)],[.055,.055,.06],.02),VE,.85,.4)
    for x,y,z,r in((.36,.3,.16,.09),(-.4,.22,.14,.075),(-.3,.28,.3,.05),(.27,.95,-.18,.07)):m.add(cap(p,(x,y-.2,z),(x,y,z),.022),'#c8c098','plain');m.add(np.maximum(ell(p.at((x,y,z)),(r,r*.7,r)),F(y-.01)-p.y),'#7a3a8a','hide');glo(m,ell(p.at((x,y-.02,z)),(r*.7,.014,r*.7)),VE,.7)
    for i in range(6):m.add(path(p,[(-.3+.12*i,.8-.03*abs(i-2),-.1),(-.29+.12*i,.6-.04*(i%3),-.06)],[.03,.012],.02),'#4f7a2a','leaf',.02)
    return m.mesh()
def elixir():
    m=new('ownElixirGourd',1.45,7000,1,.58);p=m.p;m.add(octo(p,.54,.51,.1),'#6f7a70','masonry',0,rough=.006);m.add(torus(p.at((0,.1,0)),.44,.022),GO,'gold')
    for i,t in around(3,.5):m.add(path(p,[(S(t)*.38,.08,C(t)*.38),(S(t)*.36,.3,C(t)*.36),(S(t)*.25,.42,C(t)*.25)],[.055,.045,.04],.03),'#7a4a2c','wood',.01)
    b=smin(ell(p.at((0,.5,0)),(.31,.3,.31)),ell(p.at((0,.95,0)),(.19,.19,.19)),.07);m.add(b,'#c08a3a','plain',0,rough=.006,vary=.35);m.add(torus(p.at((0,.77,0)),.15,.032),RD,'cloth');m.add(cap(p,(0,1.1,0),(.02,1.24,0),.055,.045),'#8a5a2a','wood');m.add(ell(p.at((.02,1.28,0)),(.055,.05,.055)),RD,'cloth')
    q=p.at((0,.5,.0));glo(m,np.maximum(np.abs(b)-F(.012),box(p.at((0,.5,.3)),(.045,.19,.12),.03)),'#a8ff50',1,.5);glo(m,np.maximum(np.abs(b)-F(.012),box(p.at((0,.95,.2)),(.028,.1,.1),.02)),'#a8ff50',1,.5)
    for y in(.33,.42,.51,.6):m.add(box(p.at((.06,y,.297)),(.022,.006,.01),.002),GO,'gold')
    m.add(path(p,[(.12,.77,.1),(.2,.6,.24),(.17,.45,.3)],[.014,.014,.014]),RD,'cloth');m.add(cyl(p.at((.17,.42,.31)),.04,.012),JD,'metal')
    sp=[(-.12,.99,.12),(-.26,1.06,.2),(-.36,.96,.28)];m.add(path(p,sp,[.045,.04,.028],.03),BR,'gold',.01);glo(m,ell(p.at((-.38,.92,.3)),(.025,.045,.025)),VE)
    for i,t in around(4,1.2):m.add(lathe(p.at((S(t)*.43,.1,C(t)*.43)),[(0,.05),(.06,.075),(.13,.04),(.16,.045)]),'#4a7f6a','rock');glo(m,cyl(p.at((S(t)*.43,.262,C(t)*.43)),.032,.006),VE)
    return m.mesh()
# ---------- Arcane ----------
def soulexchange():
    m=new('ownSoulExchange',1.55,7200,1,.62);p=m.p;foot(m,p,K1,K2,.48,8,'#8a6ab0');m.add(prism(p.at((0,.15,0)),.13,.85,4,.0,.05),K3,'rock',0,rough=.006);m.add(torus(p.at((0,.95,0)),.1,.02),GO,'gold')
    q=p.at((0,1.18,0),(0,0,.16));m.add(cap(p,(0,.95,0),(0,1.18,0),.035),GO,'gold');m.add(path(q,[(-.46,.02,0),(-.22,.06,0),(0,0,0),(.22,.06,0),(.46,.02,0)],[.018,.028,.045,.028,.018],.02),GO,'gold');glo(m,ell(q.at((0,.06,0)),(.06,.08,.06)),AR)
    for x,y,c,s in((-1,.62,GH,.13),(1,.77,'#ff5a7a',.19)):
        X=x*.44;m.add(np.maximum(ell(p.at((X,y,0)),(.16,.08,.16)),-ell(p.at((X,y+.04,0)),(.135,.075,.135))),'#4a4058','metal');m.add(torus(p.at((X,y+.012,0)),.155,.012),GO,'gold')
        for t in(0,2.1,4.2):m.add(cap(p,(X+S(t)*.15,y+.01,C(t)*.15),(x*.455,1.265 if x>0 else 1.12,0),.007),GO,'gold')
        glo(m,ell(p.at((X,y+.06+s*.4,0)),(s*.62,s*.7,s*.62)),c,1,.3);glo(m,path(p,[(X,y+.08+s,0),(X+.03,y+.12+s*1.4,0)],[s*.3,.006],.02),c)
    glo(m,np.minimum(torus(p.at((0,.17,0)),.31,.012),torus(p.at((0,.17,0)),.25,.007)),AR);skull(m,p.at((0,.62,.13)),1.0,BO_,AR)
    return m.mesh()
BO_='#c9bd98'
def tidalclock():
    m=new('ownTidalClock',1.5,7400,1,.6);p=m.p;m.add(np.maximum(rnd(p,.53,.51,.16),-rnd(p.at((0,.09,0)),.45,.45,.12)),'#5a6a80','masonry',0,rough=.006);m.add(cyl(p.at((0,.115,0)),.46,.014),WA,'ice',0,rough=.012,rs=.05);m.add(sq(p.at((0,.1,-.05)),.2,.16,.42),'#4a5670','masonry',0,rough=.006)
    q=p.at((0,.92,-.05),(PI/2,0,0));m.add(cyl(q,.4,.075,.02),'#33507a','metal');m.add(torus(q.at((0,.075,0)),.39,.032),GO,'gold');glo(m,cyl(q.at((0,.07,0)),.35,.014),'#1f4a78',.35,.3);w=p.at((0,.92,.03));glo(m,np.maximum(np.maximum(np.hypot(w.x,w.y)-F(.34),np.abs(w.z)-F(.012)),w.y+F(.03)-F(.035)*np.sin(w.x*F(16))),'#5fd8ff',.8,.3)
    for i,t in around(12):m.add(box(p.at((S(t)*.31,.92+C(t)*.31,.04),(0,0,-t)),(.011,.032 if i%3 else .05,.012),.003),GO,'gold')
    m.add(cap(p,(0,.92,.055),(.12,1.12,.055),.014,.006),'#f0e8d0','gold');m.add(cap(p,(0,.92,.055),(-.1,.98,.055),.017,.008),'#f0e8d0','gold');m.add(ell(p.at((0,.92,.06)),(.03,.03,.02)),GO,'gold')
    mo=np.maximum(ell(p.at((0,1.38,-.03)),(.1,.1,.03)),-ell(p.at((.05,1.41,-.03)),(.085,.085,.06)));glo(m,mo,'#e8f0ff',.9)
    for x in(-1,1):m.add(path(p,[(x*.42,.1,.12),(x*.5,.4,.1),(x*.38,.6,.05),(x*.46,.8,.0)],[.075,.06,.045,.012],.03),'#2f7f9a','hide',.01,rough=.006);m.add(ell(p.at((x*.42,.14,.24)),(.09,.05,.08)),'#d8c8b0','rock',0,rough=.008)
    return m.mesh()
def sealshrine():
    m=new('ownSealShrine',1.4,7200,1,.6);p=m.p;m.add(octo(p,.55,.52,.1),'#6f7a70','masonry',0,rough=.006);q=P(np.abs(p.x),p.y,p.z)
    m.add(cap(q,(.38,.08,.1),(.33,.98,.1),.05,.045),RD,'wood');m.add(path(p,[(-.55,1.14,.1),(-.3,1.06,.1),(0,1.04,.1),(.3,1.06,.1),(.55,1.14,.1)],[.045,.055,.055,.055,.045],.03),'#3a2a30','wood');m.add(box(p.at((0,.86,.1)),(.4,.03,.028),.01),RD,'wood')
    m.add(sq(p.at((0,.1,-.22)),.17,.17,.36),'#d8c9a4','plain');roof(m,p.at((0,0,-.22)),.44,.28,.18,'#4a3a7a');glo(m,box(p.at((0,.27,-.045)),(.06,.09,.01),.004),AR,.8)
    # great paper seal in the gate
    s=p.at((0,.62,.11));m.add(box(s,(.13,.19,.008),.003),'#f4e4b0','cloth',0,vary=.06);glo(m,np.minimum(torus(s.at((0,.05,.01),(PI/2,0,0)),.075,.01),np.minimum(box(s.at((0,.05,.01)),(.009,.055,.006),.002),box(s.at((0,.05,.01)),(.055,.009,.006),.002))),'#ff4a5a');glo(m,np.minimum(box(s.at((0,-.08,.01)),(.05,.009,.006),.002),box(s.at((0,-.125,.01)),(.075,.009,.006),.002)),'#ff4a5a')
    for i in range(5):x=-.3+.15*i;m.add(box(p.at((x,.77,.13),(0,0,.1*(-1)**i)),(.026,.06,.005),.002),'#fff4d0','cloth')
    for i,t in around(3,.6):y=1.25;X=.24*(i-1);glo(m,box(p.at((X,y+.05*(i==1),.12),(0,0,.12*(1-i))),(.04,.065,.007),.002),('#6ee0ff','#d080ff','#8fff9a')[i],.9)
    for x in(-1,1):m.add(lathe(p.at((x*.4,.1,.34)),[(0,.08),(.05,.05),(.2,.045),(.23,.09),(.26,.09)]),S1,'masonry',0,rough=.004);glo(m,ell(p.at((x*.4,.41,.34)),(.04,.055,.04)),AR)
    return m.mesh()
# ---------- Shadow ----------
def ghostship():
    m=new('ownGhostShip',1.45,8200,1,.66);p=m.p;L=F(.6);t=np.clip(p.z/L,-1,1);w=F(.2)*np.sqrt(np.clip(1-np.maximum(t,0)**2.2,0,1))*(1-.18*np.maximum(-t,0));keel=F(.12)+F(.16)*t**4;top=F(.42)+F(.13)*t**2
    y=np.clip((p.y-keel)/(top-keel),0,1);d=np.maximum(np.maximum((np.abs(p.x)-w*np.sqrt(y))*F(.75),np.maximum((keel-p.y)*F(.8),(p.y-top)*F(.9))),np.abs(p.z)-L);m.add(np.maximum(d,-np.maximum(np.abs(p.x)-w+F(.03),F(.4)-p.y)),'#3a4a4c','wood',0,rough=.008)
    m.add(box(p.at((0,.53,-.48)),(.15,.09,.11),.02),'#33403f','wood',.01,rough=.006);glo(m,box(p.at((0,.54,-.592)),(.09,.035,.008),.004),GH)
    m.add(cap(p,(0,.5,.5),(0,.7,.74 if 0 else .64),.022,.01),DW,'wood');skull(m,p.at((0,.5,.6)),.8,BO_,GH)
    for z,h,s in((.18,1.18,.2),(-.2,1.36,.23)):
        m.add(cap(p,(0,.4,z),(0,h,z),.024,.014),DW,'wood')
        for j in range(2):
            yy=h-.12-.32*j;ww=s*(.85+.25*j);m.add(cap(p,(-ww,yy,z),(ww,yy,z),.013),DW,'wood');q=p.at((0,yy-.14,z));bel=F(.09)*(1-(q.x/F(ww))**2)*np.clip((F(.14)-q.y)/F(.28)*2,0,1)
            sl=np.maximum(np.maximum(np.abs(q.z-bel)-F(.009),np.abs(q.y)-F(.14)-F(.03)*np.sin(q.x*F(60))),np.abs(q.x)-F(ww*.92));sl=np.maximum(sl*F(.7),-(m.noise(.09,7+j)*F(.1)+F(.075)));glo(m,sl,'#4ab8a4',.55,.4)
    for x in(-1,1):
        for z in(-.28,-.08,.12,.3):m.add(cap(p,(x*.14,.33,z),(x*.24,.33,z),.028),IR,'metal');glo(m,ell(p.at((x*.245,.33,z)),(.008,.017,.017)),GH)
    glo(m,np.maximum(ell(p.at((0,.06,0)),(.34,.07,.62)),np.abs(m.noise(.13,2))-F(.1)),GH,.45,.5);m.add(ell(p.at((0,.03,0)),(.36,.05,.62)),'#1c2c34','ice',0,rough=.012)
    return m.mesh()
def ancestors():
    m=new('ownAncestorShrine',1.45,7400,1,.6);p=m.p;m.add(octo(p,.55,.52,.1),'#5a6660','masonry',0,rough=.006);m.add(sq(p.at((0,.1,-.16)),.29,.27,.42),'#2f3a38','wood');k=P(np.abs(p.x),p.y,p.z);m.add(cap(k,(.31,.1,.12),(.31,.56,.12),.028),RD,'wood')
    m.cut(box(p.at((0,.32,.06)),(.2,.15,.14),.01));glo(m,box(p.at((0,.32,-.075)),(.19,.14,.008),.003),'#2a7a68',.5,.4)
    for i in range(5):x=-.15+.075*i;h=.09-.018*abs(i-2);m.add(box(p.at((x,.19+h,-.01)),(.024,h,.012),.006),GO if i==2 else '#7a3a2a','gold' if i==2 else 'wood')
    roof(m,p.at((0,0,-.1)),.54,.47,.24,'#3a5a6a')
    # the ancestor above his house
    q=p.at((0,.98,-.06));glo(m,ell(q.at((0,.2,0)),(.075,.09,.075)),'#bffff0',.9);glo(m,path(q,[(0,.1,0),(0,-.06,0),(.05,-.2,.02)],[.1,.12,.02],.05),GH,.65,.4)
    for x in(-1,1):glo(m,path(q,[(x*.08,.08,0),(x*.22,.12,.06),(x*.27,.22,.08)],[.045,.034,.016],.03),GH,.65,.3);m.add(ell(q.at((x*.028,.205,.066)),(.014,.02,.014)),'#103830','plain')
    m.add(cone(q.at((0,.26,0)),.1,.1,.4),GO,'gold')
    m.add(lathe(p.at((0,.1,.36)),[(0,.05),(.05,.1),(.12,.11),(.15,.12)]),BR,'gold')
    for x in(-.04,0,.04):m.add(cap(p,(x,.24,.36),(x*1.6,.4,.36),.006),RD,'wood');glo(m,ell(p.at((x*1.6,.405,.36)),(.01,.01,.01)),'#ff8a40')
    for x in(-1,1):lantern(m,p.at((x*.44,.5,.24)),.85,'#5fe8c8');m.add(cap(p,(x*.44,.6,.24),(x*.44,.66,.18),.01),DW,'wood');m.add(cap(p,(x*.46,.08,.1),(x*.44,.66,.18),.02),DW,'wood')
    return m.mesh()
def kiteterrace():
    m=new('ownKiteTerrace',1.35,7400,1,.62);p=m.p;m.add(sq(p,.54,.5,.12),'#6f7a70','masonry',0,rough=.006);m.add(sq(p.at((0,.12,0)),.37,.34,.12),'#8a9488','masonry',0,rough=.005)
    for i in range(3):m.add(box(p.at((0,.03+.05*i,.55-.07*i)),(.13,.03+.03*i if 0 else .03,.05),.008),S1,'masonry')
    k=P(np.abs(p.x),p.y,np.abs(p.z));m.add(cap(k,(.28,.22,.28),(.28,.56,.28),.024),RD,'wood');roof(m,p,.54,.42,.2,'#4f9f8a');m.add(ell(p.at((0,.78,0)),(.04,.05,.04)),GO,'gold')
    def kite(q,s,c,c2):
        d=np.maximum((np.abs(q.x)*F(.8)+np.where(q.y>0,q.y*F(1.15),-q.y*F(.62))-F(.15*s))*F(.75),np.abs(q.z-F(.25)*np.abs(q.x))-F(.009));m.add(d,c,'cloth',0,vary=.05);m.add(np.maximum(d-F(.004),np.abs(q.x)-F(.022*s)),c2,'cloth');m.add(np.maximum(d-F(.004),np.abs(q.y)-F(.014*s)),c2,'cloth');m.add(ell(q.at((0,.02,.012)),(.035*s,.035*s,.012)),GO,'gold')
        m.add(path(q,[(0,-.23*s,0),(.04*s,-.32*s,.01),(-.03*s,-.42*s,0)],[.012,.01,.006],.01),c2,'cloth')
    kite(p.at((-.4,1.05,.22),(-.3,-.4,.25)),1.1,'#e8483a','#ffe08a');kite(p.at((.38,1.12,.05),(-.3,.4,-.3)),1.2,'#3aa8d8','#f4f4e8');kite(p.at((.02,1.16,-.3),(-.4,0,.1)),1.0,'#f0c040','#c03a6a')
    for a,b in(((-.4,.95,.22),(-.27,.24,.4)),((.38,1.0,.05),(.4,.2,.27)),((.02,1.06,-.3),(.1,.24,-.42))):m.add(cap(p,a,b,.0065),'#f4ecd8','cloth')
    for x in(-1,1):m.add(cyl(p.at((x*.4,.18,.38),(0,0,PI/2)),.055,.05),WD,'wood');m.add(torus(p.at((x*.4,.18,.38),(0,0,PI/2)),.05,.014),'#f4ecd8','cloth')
    return m.mesh()
ALL=[garrison,hammermill,armorer,lodestone,memoryslab,olddam,pagodabase,pagodastorey,kitemast,bubblefountain,taintedspring,elixir,soulexchange,tidalclock,sealshrine,ghostship,ancestors,kiteterrace]
