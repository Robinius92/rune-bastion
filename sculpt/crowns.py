# Own bodies for the great towers of Stone, Venom and Jade: hybrids, triples, ultimates and the second school tower.
# Every one has its own outline from above: python3 sculpt/run.py crowns <Nr>, then packadd.py <Name>
from lib import *
from towers import sq,octo,rnd,slit,crys,thorn,ringm,door
from new import roof
PI=np.pi
S1,S2,S3='#6f6350','#81745e','#4f463b';BR='#b08a48';IR='#4b5058';GO='#cf9f45';JD='#4fb07c';RD='#8f2f28';BK,OL='#4d4632','#6c6a3c'
def new(name,h,tris=6400,seed=1,w=.56):return Model(name,(-w,-.02,-w),(w,h,w),.0088,int(tris*1.25),seed)
def blk(m,q,h,c,seed=0,r=.02,lay='rock'):m.add(box(q,h,r)-F(.012)*m.ridge(.13,seed),c,lay,.004,rough=.008,rs=.06,seed=seed)
def lathe(p,pts,k=.75):
    ys,rs=[a[0] for a in pts],[a[1] for a in pts];r=np.interp(p.y,ys,rs).astype(F)
    return np.maximum((np.hypot(p.x,p.z)-r)*F(k),np.maximum(F(ys[0])-p.y,p.y-F(ys[-1])))
def tube(q,r0,r1,L,wall,m,c,lay='metal',bore=None,bands=()):
    """barrel along +y of frame q, open at the top"""
    m.add(np.maximum(lathe(q,[(0,r0),(L*.9,r1),(L*.93,r1*1.16),(L,r1*1.16)]),-(np.hypot(q.x,q.z)-F(r1-wall)+0*q.y+np.maximum(F(L*.35)-q.y,0))),c,lay,.004,rough=.002)
    for y in bands:m.add(torus(q.at((0,L*y,0)),np.interp(y,[0,1],[r0,r1]),.014),BR,'gold',.002)
    if bore:m.add(cyl(q.at((0,L*.8,0)),r1-wall*.8,.012,.004),bore,'plain',0,0,1,vary=.2)
def flame(m,p,at,s,c='#ff7a1c'):
    q=p.at(at);m.add(ell(q.at((0,.05*s,0)),(.07*s,.08*s,.07*s)),c,'plain',0,0,1,vary=.4);m.add(path(q,[(0,.06*s,0),(.03*s,.16*s,0),(-.01*s,.27*s,.01*s)],[.055*s,.035*s,.004*s],.02),c,'plain',.01,0,1,vary=.4)
def skull(m,q,s,c='#cfc6a4',eye='#b8ff40'):
    m.add(ell(q.at((0,.02*s,0)),(.085*s,.09*s,.095*s)),c,'plain',.0,rough=.003);m.add(box(q.at((0,-.07*s,.04*s)),(.045*s,.04*s,.045*s),.01*s),c,'plain',.02)
    for x in(-1,1):
        m.cut(ell(q.at((x*.036*s,.012*s,.085*s)),(.026*s,.026*s,.03*s)));m.add(ell(q.at((x*.036*s,.012*s,.07*s)),(.017*s,.017*s,.014*s)),eye,'plain',0,0,1,vary=0)

# ---------- Stone ----------
def siegeworks():
    m=new('ownSiegeWorks',.98);p=m.p
    blk(m,p.at((0,.13,0)),(.5,.13,.4),S3,1);blk(m,p.at((0,.33,-.06)),(.46,.08,.3),S1,2,lay='masonry')
    for x in(-.44,.44):blk(m,p.at((x,.3,.26)),(.09,.3,.11),S2,3+int(x>0),.02,'masonry');m.add(cone(p.at((x,.6,.26)),.13,.16),'#4c4a50','roof')
    for i,x in enumerate((-.24,0,.24)):
        q=p.at((x,.36,-.12),(.72,0,0));tube(q,.105,.085,.62,.032,m,IR,bore='#ff8a2a',bands=(.12,.45,.72));m.add(ell(q,(.115,.09,.115)),IR,'metal',.01)
        m.add(box(p.at((x,.33,.05)),(.03,.1,.16),.01),'#5a3c28','wood')
        slit(m,p.at((x,.15,.4)),.03,.05,'#ff9a32',.04,1)
    for i in range(6):m.add(ell(p.at((-.2+.08*i,.035,.47)),(.045,.045,.045)),'#34343a','metal')
    for a in(-1,1):m.add(box(p.at((a*.34,.5,-.3)),(.05,.11,.05),.01),S2,'masonry')
    return m.mesh()
def quagmire():
    m=new('ownQuagmire',1.25);p=m.p
    m.add(np.maximum(ell(p.at((0,.03,0)),(.54,.17,.54)),-ell(p.at((0,.16,0)),(.43,.1,.43))),'#4a4630','soil',0,rough=.03,rs=.07);m.add(cyl(p.at((0,.095,0)),.43,.012,.005),'#7fa01e','ice',0,rough=.01,rs=.06);m.add(np.maximum(cyl(p.at((0,.1,0)),.4,.012,.005),m.noise(.14,5)+F(.1)),'#a8e030','plain',0,0,.7,vary=.3)
    # a hand of mud and stone reaches out of the bog
    a='#8a7a54';m.add(path(p,[(0,.02,-.05),(.02,.24,-.04),(0,.6,0)],[.17,.095,.1],.05),a,'rock',.02,rough=.02,rs=.06);p0=p;p=p.at((0,.2,0));m.add(ell(p.at((0,.5,.01),(.3,0,0)),(.17,.13,.085)),a,'rock',.05,rough=.014,rs=.05)
    for i,x in enumerate((-.13,-.045,.045,.13)):
        h=[.8,.88,.86,.77][i];m.add(path(p,[(x,.56,0),(x*2.0,.7,-.03),(x*2.7,h,.04),(x*2.8,h-.02,.2)],[.052,.044,.036,.012],.03),a,'rock',.015,rough=.012,rs=.04)
    m.add(path(p,[(.14,.46,.03),(.26,.53,.1),(.25,.62,.19)],[.055,.042,.018],.03),a,'rock',.02,rough=.012,rs=.04)
    m.add(ell(p.at((0,.51,.09)),(.06,.065,.035)),'#b8ff40','plain',0,0,1,vary=.1);p=p0
    for i in range(7):
        t=i*2*PI/7+.3;h=[.13,.09,.16,.1,.14,.08,.12][i];blk(m,p.at((np.sin(t)*.47,h*.8,np.cos(t)*.47),(.16*np.cos(t),t,.12*(-1)**i)),(.07,h,.05),S3 if i%2 else S1,i)
    for i in range(6):t=i*1.05+.9;m.add(ell(p.at((np.sin(t)*.3,.11,np.cos(t)*.3)),(.045,.04,.045)),'#c8ff50','plain',.01,0,.8,vary=.2)
    return m.mesh()
def caldera():
    m=new('ownCaldera',.9);p=m.p;a=np.arctan2(p.x,p.z)
    q=np.hypot(p.x,p.z);r=np.interp(p.y,[0,.12,.35,.62,.72],[.54,.43,.31,.215,.2]).astype(F)+F(.03)*np.sin(a*F(5)+p.y*F(5))*np.clip(1-p.y,0,1)
    body=np.maximum((q-r)*F(.7),np.maximum(-p.y,p.y-F(.7)-F(.04)*np.sin(a*F(3)+F(1))));body=np.maximum(body,-cone(p.at((0,.9,0),(PI,0,0)),.27,.5))
    m.add(body,'#4a403a','rock',0,rough=.03,rs=.09);m.add(cyl(p.at((0,.58,0)),.17,.02,.01),'#ffb03a','plain',0,0,1,vary=.4)
    for i in range(5):
        t=i*1.257+.25;w=t+.25;pts=[(np.sin(t)*.13,.62,np.cos(t)*.13),(np.sin(t)*.215,.63,np.cos(t)*.215),(np.sin(t+.1)*.32,.36,np.cos(t+.1)*.32),(np.sin(w)*.43,.13,np.cos(w)*.43),(np.sin(w)*.52,.04,np.cos(w)*.52)]
        m.add(path(p,pts,[.03,.032,.03,.036,.05],.03),'#ff5a10' if i%2 else '#ff8a1c','plain',.0,0,1,vary=.5)
    for i in range(6):t=i*1.047+.8;blk(m,p.at((np.sin(t)*.45,.1,np.cos(t)*.45),(0,t,.3)),(.06,.1+.03*(i%3),.05),'#5e4c42',i)
    for i in range(4):t=i*PI/2+1.1;thorn(m,p,[(np.sin(t)*.24,.45,np.cos(t)*.24),(np.sin(t)*.3,.66,np.cos(t)*.3),(np.sin(t)*.24,.85,np.cos(t)*.24)],[.07,.045,.006],'#352c2a')
    return m.mesh()
def plaguemortar():
    m=new('ownPlagueMortar',1.12);p=m.p
    m.add(octo(p,.5,.47,.12),S3,'masonry',0,rough=.006);m.add(torus(p.at((0,.12,0)),.4,.022),BR,'gold')
    for x in(-1,1):m.add(path(p,[(x*.33,.1,-.22),(x*.33,.42,.0),(x*.33,.1,.24)],[.055,.075,.055],.04),IR,'metal',.01);m.add(cyl(p.at((x*.36,.42,0),(0,0,PI/2)),.075,.05),BR,'gold')
    q=p.at((0,.24,-.12),(.42,0,0));tube(q,.25,.27,.72,.075,m,'#5a6054',bore='#a8ff30',bands=(.1,.34,.6,.8));m.add(ell(q.at((0,.02,0)),(.25,.2,.25)),'#5a6054','metal',.01)
    u=q.ring(6);m.add(box(u.at((0,.33,.262)),(.018,.3,.02),.006),IR,'metal')
    for i,(x,z) in enumerate(((-.42,.3),(.42,.3),(-.44,-.28),(.44,-.28))):
        m.add(lathe(p.at((x,.1,z)),[(0,.075),(.14,.085),(.2,.03),(.27,.028)]),'#a8e83a','ice',0);m.add(ell(p.at((x,.19,z)),(.055,.07,.055)),'#c8ff50','plain',0,0,.9,vary=.2);m.add(torus(p.at((x,.36,z)),.03,.012),BR,'gold')
    for i in range(5):t=-.5+i*.25;m.add(path(q,[(np.sin(t)*.24,.72,np.cos(t)*.24),(np.sin(t)*.33,.66,np.cos(t)*.33),(np.sin(t)*.35,.5-.06*(i%2),np.cos(t)*.35)],[.035,.03,.012],.03),'#9dff2c','plain',.01,0,.8,vary=.3)
    
    return m.mesh()
def worldcannon():
    m=new('ownWorldCannon',1.55,7000,1,.6);p=m.p
    m.add(rnd(p,.52,.5,.14)-F(.012)*m.ridge(.13,1),S3,'rock',0,rough=.01);m.add(rnd(p.at((0,.13,0)),.42,.38,.1),S1,'masonry',0,rough=.005);u=p.ring(16);m.add(box(u.at((0,.2,.41)),(.03,.045,.04),.008),BR,'gold')
    for x in(-1,1):
        m.add(np.maximum(cyl(p.at((x*.27,.46,-.05),(0,0,PI/2)),.29,.035),-cyl(p.at((x*.27,.46,-.05),(0,0,PI/2)),.2,.1)),IR,'metal');v=p.at((x*.27,.46,-.05),(0,0,PI/2)).ring(6);m.add(cap(v,(0,0,0),(0,0,.24),.024),BR,'gold');m.add(cyl(p.at((x*.27,.46,-.05),(0,0,PI/2)),.07,.06),BR,'gold')
    q=p.at((0,.36,-.26),(.5,0,0));tube(q,.19,.135,1.2,.045,m,'#3d3a40',bore='#ffb040',bands=(.06,.2,.38,.56,.74));m.add(ell(q,(.2,.17,.2)),'#3d3a40','metal',.01)
    v=q.ring(4,PI/4);m.add(box(v.at((0,.5,.165)),(.014,.3,.012),.004),'#ff6a18','plain',0,0,1,vary=.2)
    w=q.ring(8);m.add(cone(w.at((0,1.17,.15),(.5,0,0)),.035,.13),BR,'gold')
    return m.mesh()
def burningmire():
    m=new('ownBurningMire',1.35);p=m.p;g=m.rng;c='#2a211e'
    m.add(np.maximum(ell(p.at((0,.04,0)),(.53,.15,.53)),-ell(p.at((0,.15,0)),(.42,.08,.42))),'#4a3c34','rock',0,rough=.03,rs=.08);m.add(cyl(p.at((0,.1,0)),.43,.012,.005),'#120c0b','ice',0,rough=.01);m.add(np.maximum(cyl(p.at((0,.107,0)),.41,.01,.004),np.abs(m.noise(.13,9))-F(.14)),'#ff6a18','plain',0,0,1,vary=.3)
    # a dead tree that never burns down
    m.add(path(p,[(0,.02,0),(.04,.3,.02),(-.03,.55,0),(.02,.76,.02)],[.14,.09,.08,.06],.04),c,'rock',.02,rough=.018,rs=.05)
    for i in range(5):t=i*1.257;m.add(path(p,[(0,.14,0),(np.sin(t)*.18,.12,np.cos(t)*.18),(np.sin(t)*.33,.05,np.cos(t)*.33)],[.07,.045,.02],.03),c,'rock',.02,rough=.01)
    br=[(.0,.5,.36,.92,.05),(1.4,.6,.36,1.02,0),(2.7,.45,.4,.8,0),(3.9,.62,.33,1.08,0),(5.2,.52,.38,.88,0),(.7,.74,.12,1.12,0)]
    for t,y,R,h,_ in br:
        s_,c_=np.sin(t),np.cos(t);m.add(path(p,[(0,y,0),(s_*R*.55,y+.1,c_*R*.55),(s_*R*.75,h-.12,c_*R*.75),(s_*R,h,c_*R)],[.05,.04,.028,.01],.03),c,'rock',.02,rough=.01);m.add(path(p,[(s_*R*.55,y+.1,c_*R*.55),(s_*R*1.1,y+.16,c_*R*1.1)],[.028,.006],.02),c,'rock',.01)
        flame(m,p,(s_*R,h-.05,c_*R),.95,'#e8500c' if R<.37 else '#ff7a18')
    m.add(np.maximum(np.abs(np.hypot(p.x,p.z)-F(.1))-F(.03),np.maximum(np.abs(m.noise(.09,3))-F(.12),np.abs(p.y-F(.4))-F(.24))),'#ff6410','plain',0,0,1,vary=.3)
    return m.mesh()
def quakeheart():
    m=new('ownQuakeheart',1.4,7200,1,.58);p=m.p
    blk(m,p.at((0,.06,0)),(.5,.08,.5),S3,1);m.add(np.maximum(rnd(p.at((0,.12,0)),.4,.36,.08),-rnd(p.at((0,.16,0)),.26,.27,.08)),S1,'rock',.01,rough=.01);m.add(cyl(p.at((0,.15,0)),.25,.012),'#ff7a1c','plain',0,0,1,vary=.4)
    r=p.ring(4,PI/4)
    m.add(path(r,[(0,.05,.45),(0,.42,.53),(0,.82,.48),(0,1.18,.3)],[.115,.1,.075,.012],.05)-F(.012)*m.ridge(.13,2),S2,'rock',.01,rough=.012,rs=.05);m.add(path(r,[(0,.25,.605),(0,.5,.62),(0,.75,.575)],[.016,.02,.014],.02),'#ffb040','plain',0,0,1,vary=0)
    # the heart: a boulder that beats
    h=ell(p.at((0,.72,0)),(.27,.31,.27))-F(.03)*m.ridge(.2,7);cr=np.abs(m.noise(.17,12))-F(.13);m.add(np.maximum(h,-np.maximum(cr,-ell(p.at((0,.72,0)),(.24,.28,.24)))),'#5a4e42','rock',0,rough=.012);m.add(ell(p.at((0,.72,0)),(.245,.285,.245)),'#ff6a14','plain',0,0,1,vary=.5)
    return m.mesh()
def avalanche():
    m=new('ownAvalanche',1.12);p=m.p
    blk(m,p.at((0,.06,0)),(.47,.07,.47),S3,1)
    # a ramp with boulders behind a gate
    for x in(-1,1):m.add(path(p,[(x*.24,.92,-.36),(x*.24,.2,.44)],[.045,.045],.01),'#5a3c28','wood',0,rough=.004);m.add(path(p,[(x*.24,.05,-.36),(x*.24,.95,-.36)],[.055,.045],.01),'#5a3c28','wood',0);m.add(path(p,[(x*.24,.05,.0),(x*.24,.56,.0)],[.045,.04],.01),'#5a3c28','wood',0);m.add(torus(p.at((x*.24,.78,-.2),(-.73,0,0)),.055,.014),IR,'metal')
    q=p.at((0,.52,.02),(-.73+PI/2-PI/2,0,0));m.add(box(p.at((0,.54,.04),(.73,0,0)),(.22,.02,.52),.008),'#6e4a30','wood',0,rough=.004)
    for i,(z,y,rr) in enumerate(((-.27,1.0-.03,.17),(.02,.72,.155),(.27,.48,.13))):m.add(ell(p.at((0,y-.02,z)),(rr,rr,rr))-F(.02)*m.ridge(.11,i+3),S2 if i%2 else S1,'rock',.0,rough=.014,rs=.05);m.add(torus(p.at((0,y-.02,z),(.4,0,.5+i)),rr*.94,.011),'#ff9a32','plain',0,0,.9,vary=.2)
    for i in range(6):t=i*1.05;R=.42;m.add(ell(p.at((np.sin(t)*R,.13,np.cos(t)*R*.9)),(.08,.07,.075))-F(.015)*m.ridge(.09,i),S2 if i%2 else S3,'rock',.0,rough=.01)
    return m.mesh()

# ---------- Venom ----------
def rotthrone():
    m=new('ownRotThrone',1.5);p=m.p;bone='#c9bd98';dk='#3a3148'
    for r_,y,h in((.5,0,.1),(.41,.1,.09)):m.add(octo(p.at((0,y,0)),r_,r_-.02,h),dk,'masonry',0,rough=.008)
    blk(m,p.at((0,.33,.04)),(.21,.05,.2),dk,2);blk(m,p.at((0,.25,.0)),(.19,.08,.17),'#2c2538',3);blk(m,p.at((0,.62,-.19),(-.08,0,0)),(.22,.34,.05),dk,4)
    for x in(-1,1):m.add(path(p,[(x*.24,.2,.22),(x*.25,.48,.22),(x*.25,.5,-.14)],[.04,.036,.04],.02),bone,'plain',0,rough=.006);m.add(ell(p.at((x*.25,.5,.23)),(.05,.05,.05)),bone,'plain',.01)
    # ribs and spikes fan out behind the seat
    for i in range(9):
        t=(i-4)*.33;R=.62+.16*(i%2==0);m.add(path(p,[(np.sin(t)*.16,.62,-.24),(np.sin(t)*.4,.62+np.cos(t)*.34,-.3),(np.sin(t)*R*.86,.62+np.cos(t)*R,-.2)],[.045,.034,.005],.04),bone if i%2 else '#9c8f70','plain',.01,rough=.006)
    # who sits here has long been dead
    m.add(path(p,[(0,.4,.02),(0,.58,-.03),(0,.7,-.04)],[.085,.075,.085],.04),'#4a5a26','hide',.02,rough=.01)
    for x in(-1,1):m.add(path(p,[(x*.09,.7,-.03),(x*.2,.6,.02),(x*.24,.53,.18)],[.035,.028,.024],.02),bone,'plain',.01);m.add(path(p,[(x*.07,.42,.05),(x*.09,.42,.24),(x*.09,.2,.27)],[.05,.04,.032],.02),bone,'plain',.01)
    skull(m,p.at((0,.86,-.0)),1.35);u=p.at((0,.965,-.005)).ring(5);m.add(cone(u.at((0,0,.09)),.028,.11),GO,'gold');m.add(torus(p.at((0,.97,-.005)),.095,.016),GO,'gold')
    for i in range(6):t=i*1.05+.5;m.add(ell(p.at((np.sin(t)*.42,.12,np.cos(t)*.42)),(.05,.045,.05)),'#a8e030','plain',.01,0,.8,vary=.3)
    return m.mesh()
def rotfrost():
    m=new('ownRotfrostMire',1.2);p=m.p;g=m.rng
    m.add(ell(p.at((0,.03,0)),(.53,.17,.53)),'#4a5030','soil',0,rough=.04,rs=.09);m.add(np.maximum(ell(p.at((0,.04,0)),(.53,.175,.53)),m.noise(.15,3)+F(.05)),'#a4c8d4','ice',0,rough=.02)
    crys(m,p,(0,.05,0),(0,.3,0),.17,1.08,'#7fc8d8');m.add(prism(p.at((0,.1,0),(0,.3,0)),.1,.75,6,.42),'#a8ff30','plain',0,0,.9)
    for i in range(7):t=i*.9+.4;R=.27;h=[.72,.5,.8,.44,.66,.55,.6][i];crys(m,p,(np.sin(t)*R,.04,np.cos(t)*R),(.42*np.cos(t),0,-.42*np.sin(t)),.09,h,['#8fd4e4','#6fb0a0','#a8e4ee'][i%3])
    for i in range(6):t=i*1.05;R=.43;crys(m,p,(np.sin(t)*R,.02,np.cos(t)*R),(.6*np.cos(t),0,-.6*np.sin(t)),.05,.32,'#9dff40',.8)
    for i in range(5):t=i*1.257+.6;m.add(path(p,[(np.sin(t)*.5,.03,np.cos(t)*.5),(np.sin(t+.3)*.36,.2,np.cos(t+.3)*.36),(np.sin(t+.7)*.3,.38,np.cos(t+.7)*.3)],[.04,.028,.006],.03),BK,'rock',.01,rough=.01)
    return m.mesh()
def deathfrostmaw():
    m=new('ownDeathfrostMaw',1.3,7200,1,.6);p=m.p;c='#4c3f63';t0='#e4f2f4'
    m.add(ell(p.at((0,.05,0)),(.52,.13,.5)),'#3c3a50','rock',0,rough=.03)
    # two jaws, wide open toward the road
    lo=np.maximum(ell(p.at((0,.26,.0),(-.1,0,0)),(.42,.19,.5)),-ell(p.at((0,.42,.08),(-.1,0,0)),(.3,.22,.42)));m.add(lo,c,'hide',.03,rough=.018,rs=.06)
    up=np.maximum(ell(p.at((0,.82,-.12),(-.62,0,0)),(.41,.24,.5)),-ell(p.at((0,.66,.04),(-.62,0,0)),(.31,.24,.46)));m.add(up,c,'hide',.06,rough=.018,rs=.06)
    m.add(ell(p.at((0,.5,-.3)),(.34,.36,.2)),'#34294a','hide',.05,rough=.015);m.add(ell(p.at((0,.5,-.1)),(.2,.2,.05)),'#a8ff50','plain',0,0,1,vary=.3);m.add(ell(p.at((0,.36,.12),(-.15,0,0)),(.15,.05,.3)),'#7a3a78','hide',.02)
    for i in range(9):
        a=(i-4)*.36;x,z=np.sin(a)*.37,np.cos(a)*.44;h=.2+.1*(i in(1,7))+.05*(i%2);m.add(cone(p.at((x,.33,z),(-.1*np.cos(a),0,.15*np.sin(a))),.045,h),t0,'ice',.0)
        X,Z=np.sin(a)*.35,np.cos(a)*.44;q=p.at((0,.82,-.12),(-.62,0,0)).at((X,-.06,Z),(PI,0,0));m.add(cone(q,.045,h),t0,'ice',.0)
    for x in(-1,1):m.add(ell(p.at((x*.26,.98,.02)),(.06,.05,.06)),'#c46bff','plain',0,0,1,vary=0);m.add(path(p,[(x*.24,.95,-.26),(x*.4,1.12,-.36),(x*.42,1.26,-.24)],[.075,.05,.006],.04),'#a8d8e8','ice',.01)
    for i in range(3):crys(m,p,(0,.98-.24*i,-.38-.04*i),(-.6-.2*i,0,0),.06,.32,'#a8d8e8')
    return m.mesh()
def gravecolossus():
    m=new('ownGraveColossus',1.6,7200,1,.6);p=m.p;s,g='#565b4e','#43522a'
    m.add(ell(p.at((0,.04,0)),(.55,.17,.55)),'#4a4030','soil',0,rough=.04,rs=.08)
    # a giant of tombstones climbs out of the ground
    m.add(ell(p.at((0,.44,-.05)),(.26,.34,.2))-F(.02)*m.ridge(.14,2),s,'rock',.03,rough=.016);blk(m,p.at((0,.76,-.03)),(.32,.13,.17),'#62675a',3,.05)
    m.add(np.maximum(box(p.at((0,1.13,.08)),(.13,.15,.12),.03),-(p.y-F(.7)))-F(.01)*m.ridge(.1,5),'#7d8272','rock',.02,rough=.008)
    for x in(-1,1):m.add(ell(p.at((x*.055,1.16,.2)),(.034,.028,.022)),'#c8ff50','plain',0,0,1,vary=0)
    m.cut(box(p.at((0,1.04,.2)),(.07,.018,.03),.005))
    m.add(path(p,[(-.34,.78,-.02),(-.52,.62,.12),(-.46,.3,.34)],[.12,.095,.1],.04)-F(.012)*m.ridge(.1,6),s,'rock',.02,rough=.014);m.add(ell(p.at((-.45,.18,.38)),(.13,.14,.13)),'#7d8272','rock',.03,rough=.02)
    m.add(path(p,[(.3,.78,-.02),(.5,.92,.04),(.5,1.24,.14)],[.12,.095,.085],.04)-F(.012)*m.ridge(.1,6),s,'rock',.02,rough=.014);m.add(ell(p.at((.5,1.36,.16)),(.14,.13,.13)),'#7d8272','rock',.03,rough=.02)
    m.add(ell(p.at((0,.6,.13)),(.09,.11,.05)),'#a0f030','plain',0,0,1,vary=.3)
    for i,(x,z,a) in enumerate(((.3,.42,.2),(.05,.48,-.15),(-.12,-.45,.1),(.48,-.12,.3),(-.5,-.15,-.2))):
        q=p.at((x,.16,z),(-.15,a,.12*(-1)**i));m.add(np.minimum(box(q,(.075,.12,.026),.006),cyl(q.at((0,.12,0),(PI/2,0,0)),.075,.026,.006)),'#74786e','masonry',0,rough=.006)
    m.add(np.maximum(ell(p.at((0,.86,-.04)),(.3,.08,.17))-F(.05)*m.noise(.09,8),-(p.y-F(.86))),g,'leaf',0,rough=.02,rs=.03)
    return m.mesh()
def bogglacier():
    m=new('ownBogGlacier',1.15,6800,1,.58);p=m.p
    m.add(ell(p.at((0,.03,0)),(.55,.14,.55)),'#4a4a30','soil',0,rough=.04,rs=.08)
    # steps of ice slide down, a poisoned melt runs over them
    for i,(z,h,w,d) in enumerate(((-.3,1.0,.5,.2),(-.08,.7,.47,.18),(.14,.42,.43,.17),(.34,.2,.38,.15))):
        q=p.at((0,h/2,z),(.1,.05*(-1)**i,.04*(-1)**i));m.add(ell(q.at((0,-h*.5,0)),(w*[.92,.98,1.04,1.1][i],h*1.02,d*1.5))-F(.06)*m.ridge(.2,i)-F(.03)*m.noise(.1,i+4),['#5f9cb4','#78b2c6','#5590a6','#8cc4d4'][i],'ice',.02,rough=.012)
    m.add(path(p,[(.02,1.03,-.3),(.05,1.0,-.1),(.03,.74,-.02),(.0,.71,.12),(-.03,.45,.2),(-.02,.42,.32),(0,.22,.42),(0,.08,.54)],[.07,.075,.075,.08,.08,.09,.09,.1],.04),'#a8f030','plain',.02,0,.85,vary=.4)
    for i,(x,z,h) in enumerate(((-.42,-.34,1.12),(.4,-.36,1.05),(-.28,-.42,.95),(.46,-.05,.72),(-.46,-.04,.76))):crys(m,p,(x,.02,z),(-.12,.4*i,-x*.5),.085,h*.9,'#7ab4c8')
    for i,(x,z) in enumerate(((-.4,.36),(.42,.3),(.3,.48),(-.24,.5))):m.add(ell(p.at((x,.1,z)),(.1,.09,.09))-F(.02)*m.ridge(.1,i),'#6b6250','rock',0,rough=.014)
    return m.mesh()
def sporeheart():
    m=new('ownSporeheart',1.55,7600,1,.6);p=m.p;a=np.arctan2(p.x,p.z)
    m.add(ell(p.at((0,.03,0)),(.55,.13,.55)),'#3f4128','soil',0,rough=.03,rs=.08)
    m.add(path(p,[(0,.02,0),(.05,.4,0),(-.03,.8,.0),(0,1.12,0)],[.2,.13,.11,.14],.05)-F(.012)*np.sin(a*F(9)),'#c4b88e','plain',.02,rough=.008)
    def capm(at,R,h,c,tilt=(0,0,0)):
        q=p.at(at,tilt);b=np.arctan2(q.x,q.z);top=np.maximum(ell(q,(R,h,R))-F(.05*R/.5)*np.sin(b*F(5))*np.clip(1-q.y/F(h),0,1)+F(.02)*m.noise(.12,6),-q.y-F(.12*R)*np.clip(np.hypot(q.x,q.z)/F(R),0,1)**4);m.add(np.maximum(top,-ell(q.at((0,-.02,0)),(R*.92,h*.55,R*.92))),c,'hide',0,rough=.008)
        m.add(np.maximum(np.maximum(ell(q.at((0,-.0,0)),(R*.9,h*.6,R*.9)),-q.y-F(.0)),-(np.abs(np.sin(b*F(14)))*F(.02))),'#b8ff50','plain',0,0,.8,vary=.2)
        g=np.random.default_rng(int(R*1000))
        for i in range(9):
            t=i*2.4;v=.25+.6*i/9;x,z=np.sin(t)*R*v,np.cos(t)*R*v;y=h*np.sqrt(max(0,1-v*v));m.add(ell(q.at((x,y,z)),(R*.12,R*.06,R*.12)),'#a8d040','plain',.004,0,.3,vary=.2)
    capm((0,1.1,0),.55,.36,'#4a1c34');capm((.34,.56,.24),.24,.17,'#5a2f22',(.2,0,-.2));capm((-.36,.68,.12),.22,.16,'#3f2440',(.1,0,.2));capm((-.12,.4,.4),.17,.13,'#5a2f22',(.3,0,0))
    for pts in(((.04,.2,0),(.26,.3,.18),(.34,.56,.24)),((0,.3,0),(-.28,.42,.1),(-.36,.68,.12)),((0,.1,.08),(-.09,.2,.34),(-.12,.4,.4))):m.add(path(p,pts,[.07,.045,.04],.03),'#c4b88e','plain',.02,rough=.006)
    # the heart hangs in the stem
    m.add(ell(p.at((.03,.62,.13)),(.13,.16,.1)),'#a8ff30','plain',.01,0,1,vary=.4)
    for i in range(7):t=i*.9;m.add(path(p,[(np.sin(t)*.12,.2,np.cos(t)*.12),(np.sin(t)*.34,.12,np.cos(t)*.34),(np.sin(t+.3)*.52,.04,np.cos(t+.3)*.52)],[.07,.045,.015],.03),BK,'rock',.02,rough=.012)
    return m.mesh()
def plaguecauldron():
    m=new('ownPlagueCauldron',1.05);p=m.p;ir='#3f443c'
    m.add(ell(p.at((0,.03,0)),(.48,.1,.48)),'#4a4630','soil',0,rough=.03,rs=.07)
    for i in range(5):t=i*1.257;m.add(path(p,[(np.sin(t)*.05,.08,np.cos(t)*.05),(np.sin(t)*.3,.1,np.cos(t)*.3)],[.04,.045],.01),'#4a3226','wood',0,rough=.008)
    m.add(cyl(p.at((0,.12,0)),.17,.03,.01),'#ff7a1c','plain',0,0,.9,vary=.5)
    b=np.maximum(lathe(p.at((0,.18,0)),[(0,.12),(.08,.27),(.25,.38),(.42,.36),(.5,.3),(.54,.33),(.58,.35)]),-ell(p.at((0,.76,0)),(.29,.2,.29)));m.add(b,ir,'metal',0,rough=.006);m.add(cyl(p.at((0,.7,0)),.29,.015,.005),'#a8f030','plain',0,0,.9,vary=.4)
    for i in range(8):t=i*2.4;R=.06+.025*i;m.add(ell(p.at((np.sin(t)*R,.72,np.cos(t)*R)),(.045,.05,.045)),'#c8ff60','plain',.01,0,.9,vary=.2)
    r=p.ring(3);m.add(path(r,[(0,.32,.33),(0,.15,.43),(0,.0,.45)],[.05,.04,.045],.03),ir,'metal',.01);m.add(torus(p.at((0,.5,0)),.375,.014),BR,'gold')
    for x in(-1,1):m.add(torus(p.at((x*.4,.56,0),(PI/2,0,0)),.07,.018),BR,'gold')
    m.add(path(p,[(.12,.6,.05),(.32,1.02,-.12)],[.022,.022],.01),'#6e4a30','wood');skull(m,p.at((0,.42,.4)),1.0)
    for i in range(3):t=-.7+i*.55;m.add(path(p,[(np.sin(t)*.3,.76,np.cos(t)*.3),(np.sin(t)*.39,.7,np.cos(t)*.39),(np.sin(t)*.4,.5-.06*i,np.cos(t)*.4)],[.035,.03,.012],.03),'#9dff2c','plain',.01,0,.8,vary=.3)
    return m.mesh()

# ---------- Jade ----------
def koi(m,p,pts,s,c,c2):
    n=len(pts);m.add(path(p,pts,[s*v for v in np.interp(np.linspace(0,1,n),[0,.2,.5,.85,1],[.55,1,.95,.35,.2])],.03),c,'hide',.0,rough=.004,rs=.03)
    a,b=np.array(pts[-2]),np.array(pts[-1]);d=(b-a)/np.linalg.norm(b-a);w=np.array([-d[1],d[0],0]) if abs(d[2])>.99 else np.array([0,0,1.]);u=np.cross(d,[0,0,1.]) if abs(d[2])<.7 else np.cross(d,[1.,0,0])
    for q in(-1,1):e=b+d*s*2.2+u*q*s*1.5;m.add(path(p,[tuple(b),tuple(e)],[s*.25,s*.12],.02),c2,'cloth',.01)
    k=np.array(pts[n//2]);m.add(path(p,[tuple(k),tuple(k+np.array([0,s*1.7,0]))],[s*.45,s*.1],.02),c2,'cloth',.02)
    h=np.array(pts[0])
    for q in(-1,1):m.add(ell(p.at(tuple(h+u*q*0+np.array([0,s*.3,q*s*.5]))),(s*.1,)*3),'#ffe27a','plain',0,0,1,vary=0)
def koipalace():
    m=new('ownKoiPalace',1.35,7200,1,.58);p=m.p;W='#5fc3dd'
    m.add(np.maximum(rnd(p,.55,.53,.15),-rnd(p.at((0,.08,0)),.48,.48,.12)),'#8a9088','masonry',0,rough=.006);m.add(cyl(p.at((0,.1,0)),.485,.014),W,'ice',0,rough=.012,rs=.05);m.add(np.maximum(cyl(p.at((0,.108,0)),.47,.012),np.abs(m.noise(.14,4))-F(.06)),'#c8f6ff','plain',0,0,.5)
    k=P(np.abs(p.x),p.y,np.abs(p.z));m.add(rnd(k.at((.2,.08,.2)),.026,.024,.3),RD,'wood')
    m.add(sq(p.at((0,.34,0)),.27,.27,.04),'#6e4a30','wood');m.add(sq(p.at((0,.38,0)),.2,.2,.2),'#d8c9a4','plain',0)
    for a in range(4):slit(m,p.at((0,0,0),(0,a*PI/2,0)).at((0,.47,.2)),.1,.055,'#ffd27a',.03,.9);m.add(box(p.at((0,0,0),(0,a*PI/2,0)).at((0,.41,.265)),(.26,.012,.008),.003),RD,'wood')
    roof(m,p,.56,.34,.22,'#2f7f9a');m.add(ell(p.at((0,.82,0)),(.05,.06,.05)),GO,'gold')
    koi(m,p,[(-.42,.62,.3),(-.5,.86,.24),(-.32,1.08,.18),(-.05,1.14,.12),(.12,1.02,.08)][::-1],.085,'#e8633a','#ffb27a');koi(m,p,[(.5,.12,.3),(.53,.36,.3),(.44,.56,.3),(.26,.62,.32),(.12,.52,.36)][::-1],.075,'#f0e4d8','#e8633a')
    for i in range(4):t=i*1.5+.5;m.add(cyl(p.at((np.sin(t)*.38,.12,np.cos(t)*.38)),.07,.008,.003),'#4f8f4a','leaf');m.add(ell(p.at((np.sin(t)*.38,.145,np.cos(t)*.38)),(.03,.03,.03)),'#ff9ac0','plain',.01,0,.5)
    return m.mesh()
def dhead(m,q,s,c=JD):
    """dragon head looking along +z"""
    m.add(ell(q,(.1*s,.09*s,.12*s)),c,'metal',.01,rough=.004);m.add(box(q.at((0,-.0*s,.14*s)),(.06*s,.035*s,.09*s),.025*s),c,'metal',.03);m.add(box(q.at((0,-.08*s,.11*s),(.35,0,0)),(.05*s,.018*s,.09*s),.012*s),c,'metal',.02);m.add(ell(q.at((0,-.04*s,.1*s)),(.035*s,.025*s,.08*s)),'#ff8a2a','plain',0,0,1,vary=.2)
    for x in(-1,1):m.add(ell(q.at((x*.06*s,.045*s,.07*s)),(.022*s,.02*s,.022*s)),'#fff0a0','plain',0,0,1,vary=0);m.add(path(q,[(x*.05*s,.07*s,-.03*s),(x*.09*s,.18*s,-.12*s),(x*.08*s,.27*s,-.13*s)],[.022*s,.016*s,.003*s],.01),GO,'gold');m.add(path(q,[(x*.05*s,-.01*s,.2*s),(x*.15*s,.03*s,.24*s),(x*.2*s,-.05*s,.2*s)],[.009*s,.007*s,.003*s],.01),GO,'gold')
def dragonkiln():
    m=new('ownDragonKiln',1.35,7000,1,.58);p=m.p;br='#9a5a3c'
    m.add(octo(p,.5,.48,.1),'#6f7a70','masonry',0,rough=.006)
    b=lathe(p.at((0,.08,0)),[(0,.38),(.2,.41),(.45,.33),(.7,.17),(.95,.12),(1.1,.13),(1.14,.15)]);b=np.maximum(b,-rnd(p.at((0,1.0,0)),.085,.1,.3));b=np.maximum(b,-np.minimum(box(p.at((0,.24,.38)),(.12,.1,.2),.01),cyl(p.at((0,.34,.38),(PI/2,0,0)),.12,.2)));m.add(b,br,'masonry',0,rough=.006);m.add(ell(p.at((0,.27,.18)),(.14,.16,.12)),'#ff7a1c','plain',0,0,1,vary=.5);m.add(cyl(p.at((0,1.1,0)),.09,.015),'#ffa040','plain',0,0,1)
    for y,r in((.28,.415),(.55,.335),(.8,.17)):m.add(torus(p.at((0,y,0)),r,.016),GO,'gold')
    t=np.linspace(0,1,26);A=t*9.2+2.2;R=np.interp(.12+.92*t,[.1,.28,.53,.78,1.03,1.2],[.46,.47,.41,.27,.19,.2]);Y=.12+.92*t;pts=[(float(np.sin(a)*r),float(y),float(np.cos(a)*r)) for a,r,y in zip(A,R,Y)];m.add(path(p,pts,[float(v) for v in np.interp(t,[0,.3,1],[.012,.05,.045])],.02),JD,'metal',.004,rough=.005,rs=.02)
    e=pts[-1];m.add(path(p,[e,(.05,1.17,.24),(.0,1.18,.3)],[.045,.045,.045],.02),JD,'metal',.01);dhead(m,p.at((0,1.18,.33),(.25,0,0)),1.15)
    for x in(-.42,.42):m.add(lathe(p.at((x,.1,.32)),[(0,.05),(.07,.08),(.15,.05),(.19,.055)]),'#4a7f8a','rock',0)
    return m.mesh()
def lantern(m,q,s,c='#ff7a3a'):
    m.add(ell(q,(.085*s,.1*s,.085*s))-F(.006)*np.abs(np.cos(np.arctan2(q.x,q.z)*F(6))),c,'plain',0,0,.9,vary=.15)
    for y in(-.09,.09):m.add(cyl(q.at((0,y*s,0)),.045*s,.012*s,.004),GO,'gold')
    m.add(cap(q,(0,-.1*s,0),(0,-.19*s,0),.011*s,.016*s),RD,'cloth')
def halloflanterns():
    m=new('ownHallofLanterns',1.6,7200,1,.6);p=m.p
    m.add(sq(p,.44,.42,.1),'#8a9088','masonry',0,rough=.005);m.add(sq(p.at((0,.1,0)),.3,.28,.07),'#6f7a70','rock',0,rough=.004)
    m.add(rnd(p.at((0,.15,0)),.055,.04,1.25),RD,'wood')
    # a mast with three yards, every one hung with light
    for y,R,s in((.72,.5,1.12),(1.08,.38,.95),(1.36,.24,.75)):
        for a in range(4):
            q=p.at((0,0,0),(0,a*PI/2+(PI/4 if y==1.08 else 0),0));m.add(path(q,[(0,y-.04,.0),(0,y,R*.6),(0,y+.07,R)],[.026,.022,.014],.01),RD,'wood',.01);m.add(cap(q,(0,y+.05,R*.93),(0,y-.08*s,R*.93),.006),GO,'gold');lantern(m,q.at((0,y-.17*s,R*.93)),s,'#ffb040' if y==1.08 else '#ff6a34')
        m.add(cone(p.at((0,y,0)),.12,.07),GO,'gold')
    m.add(ell(p.at((0,1.5,0)),(.05,.06,.05)),'#fff0b0','plain',0,0,1)
    k=P(np.abs(p.x),p.y,np.abs(p.z));m.add(box(k.at((.37,.17,.37)),(.035,.08,.035),.006),'#8a9088','rock');m.add(cone(k.at((.37,.25,.37)),.07,.07),'#3f9468','roof');m.add(ell(k.at((.37,.2,.37)),(.028,.03,.042)),'#ffd27a','plain',0,0,1)
    return m.mesh()
def alchemist():
    m=new('ownAlchemistsFurnace',1.35,6800,1,.56);p=m.p;bz='#9a7434'
    m.add(octo(p,.49,.47,.09),'#6f7a70','masonry',0,rough=.006);m.add(cyl(p.at((0,.1,0)),.2,.03,.01),'#ff7a1c','plain',0,0,1,vary=.5)
    r=p.ring(3);m.add(path(r,[(0,.48,.3),(0,.26,.4),(0,.08,.38)],[.075,.055,.065],.04),bz,'gold',.01)
    m.add(lathe(p.at((0,.26,0)),[(0,.15),(.07,.31),(.22,.39),(.38,.38),(.42,.41),(.47,.41)]),bz,'metal',.01,rough=.004);u=p.ring(12);m.add(ell(u.at((0,.52,.385)),(.03,.03,.02)),GO,'gold');m.add(torus(p.at((0,.44,0)),.392,.013),GO,'gold')
    # taiji window with the gold inside
    q=p.at((0,.5,.385));m.add(cyl(q.at((0,0,0),(PI/2,0,0)),.1,.02,.006),'#ffd25a','plain',0,0,1,vary=.1);m.add(torus(q.at((0,0,.012),(PI/2,0,0)),.1,.018),GO,'gold')
    for x in(-1,1):m.add(path(p,[(x*.34,.72,0),(x*.44,.98,0),(x*.5,1.0,0),(x*.48,.72,0)],[.04,.04,.04,.03],.02),bz,'gold',.01)
    m.add(np.maximum(ell(p.at((0,.73,0)),(.38,.24,.38)),-(p.y-F(.72))),'#4f8a6c','metal',.004);m.add(torus(p.at((0,.8,0)),.355,.014),GO,'gold')
    m.add(rnd(p.at((0,.94,0)),.1,.08,.08),GO,'gold');m.add(ell(p.at((0,1.12,0)),(.12,.13,.12)),'#ffd860','plain',0,0,1,vary=.2);v=p.ring(3,.5);m.add(path(v,[(0,.98,.09),(0,1.12,.16),(0,1.29,.06)],[.02,.018,.005],.02),JD,'metal',.01)
    return m.mesh()
def gatemercy():
    m=new('ownGateofMercy',1.4,7000,1,.6);p=m.p;W='#9aa39a'
    m.add(box(p.at((0,.06,0)),(.56,.07,.36),.015),'#8a9088','masonry',0,rough=.006);m.add(box(p.at((0,.13,.3)),(.2,.03,.12),.01),'#8a9088','masonry')
    # moon gate
    m.add(np.maximum(box(p.at((0,.5,0)),(.46,.4,.09),.015),-cyl(p.at((0,.52,0),(PI/2,0,0)),.29,.3)),W,'masonry',0,rough=.004);m.add(torus(p.at((0,.52,.085),(PI/2,0,0)),.3,.022),JD,'metal');m.add(torus(p.at((0,.52,0),(PI/2,0,0)),.27,.016),'#8dffd0','plain',0,0,1,vary=0)
    m.add(cyl(p.at((0,.52,-.03),(PI/2,0,0)),.27,.012,.004),'#2f7f8c','ice',0,0,.0);[m.add(torus(p.at((0,.52,-.018),(PI/2,0,0)),R,.007),'#8dffe0','plain',0,0,.9) for R in(.07,.14,.21)]
    x=p.mir();m.add(rnd(x.at((.48,.1,0)),.05,.045,.88),RD,'wood');q=P(p.x*F(.62),p.y,p.z*F(1.25));roof(m,q,.92,.33,.2,'#3f9468')
    m.add(box(p.at((0,1.14,0)),(.34,.025,.03),.008),GO,'gold')
    m.add(path(x,[(.33,1.14,0),(.45,1.2,0),(.47,1.31,0)],[.03,.025,.006],.02),GO,'gold');m.add(ell(p.at((0,1.24,0)),(.07,.07,.07)),'#8dffd0','plain',0,0,1)
    m.add(ell(x.at((.42,.2,.28)),(.07,.09,.08)),JD,'rock',.02,rough=.006);m.add(ell(x.at((.42,.33,.31)),(.065,.06,.065)),JD,'rock',.015,rough=.01,rs=.02);m.add(box(x.at((.42,.12,.28)),(.09,.04,.1),.01),'#6f7a70','rock')
    return m.mesh()
def sunemperor():
    m=new('ownSunEmperor',1.6,7400,1,.6);p=m.p;g='#c8922e'
    for r_,y in((.48,0),(.39,.09)):m.add(octo(p.at((0,y,0)),r_,r_-.02,.1),RD if y else '#8a9088','masonry',0,rough=.005);m.add(torus(p.at((0,y+.095,0)),r_-.03,.012),GO,'gold')
    # sun wheel
    q=p.at((0,1.0,-.2),(PI/2,0,0));m.add(torus(q,.4,.035),GO,'gold');m.add(cyl(q.at((0,-.0,0)),.37,.012,.004),'#d8801c','plain',0,0,.55,vary=.3);u=q.ring(16);m.add(np.maximum(cone(u.at((0,0,.42),(PI/2,0,0)),.05,.15),np.abs(u.y)-F(.02)),GO,'gold')
    # seated emperor in gold and red
    m.add(ell(p.at((0,.3,.03)),(.35,.16,.27)),g,'gold',.0,rough=.01);m.add(path(p,[(0,.32,-.03),(0,.62,-.05),(0,.8,-.05)],[.2,.155,.15],.05),g,'gold',.04,rough=.004)
    for x in(-1,1):m.add(path(p,[(x*.16,.8,-.04),(x*.28,.62,.04),(x*.12,.5,.2)],[.075,.07,.045],.03),RD,'cloth',.02,rough=.006);m.add(ell(p.at((x*.17,.27,.2)),(.17,.08,.11)),g,'gold',.03)
    m.add(ell(p.at((0,.5,.22)),(.07,.07,.07)),'#fff0b0','plain',0,0,1,vary=0)
    m.add(ell(p.at((0,1.0,-.02)),(.095,.12,.1)),'#d9ab55','gold',.01);m.add(path(p,[(0,.93,.07),(0,.8,.11),(0,.68,.11)],[.03,.028,.006],.02),'#3a2a20','hide',.01);m.add(box(p.at((0,1.13,-.02)),(.11,.012,.13),.005),'#2a2024','cloth');m.add(rnd(p.at((0,1.08,-.02)),.095,.09,.05),GO,'gold')
    for x in(-1,1):m.add(ell(p.at((x*.035,1.01,.072)),(.014,.01,.012)),'#fff4c0','plain',0,0,1,vary=0)
    return m.mesh()
def celestial():
    m=new('ownCelestialDragon',1.65,8000,1,.6);p=m.p
    m.add(octo(p,.52,.5,.1),'#8a9088','masonry',0,rough=.006);m.add(torus(p.at((0,.1,0)),.45,.016),GO,'gold')
    m.add(ell(p.at((0,.12,0)),(.36,.09,.36))-F(.03)*m.noise(.1,3),'#9fb0ac','cloth',0,rough=.012)
    m.add(rnd(p.at((0,.12,0)),.12,.09,1.0),RD,'wood',.01);m.add(rnd(p.at((0,1.08,0)),.1,.17,.07),GO,'gold');m.add(ell(p.at((0,1.27,0)),(.13,.13,.13)),'#a8ffd0','plain',0,0,1,vary=.2)
    t=np.linspace(0,1,40);A=t*13.6+.6;R=np.interp(t,[0,.12,.6,.9,1],[.5,.44,.3,.27,.3]);Y=np.interp(t,[0,.1,1],[.1,.17,1.12]);pts=[(float(np.sin(a)*r),float(y),float(np.cos(a)*r)) for a,r,y in zip(A,R,Y)]
    m.add(path(p,pts,[float(v) for v in np.interp(t,[0,.15,.6,1],[.012,.06,.085,.07])],.02),JD,'metal',.004,rough=.007,rs=.025)
    for i in range(4,38,2):a,r,y=A[i],R[i]+.075,Y[i]+.03;m.add(cone(p.at((float(np.sin(a)*r),float(y),float(np.cos(a)*r)),(.6*np.cos(a),0,-.6*np.sin(a))),.028,.09),GO,'gold')
    e=pts[-1];m.add(path(p,[e,(.12,1.36,.3),(0,1.38,.36)],[.07,.07,.065],.03),JD,'metal',.01);dhead(m,p.at((0,1.36,.38),(.3,0,0)),1.6)
    for i in(14,24):
        a,r,y=A[i],R[i],Y[i];s_,c_=np.sin(a),np.cos(a);m.add(path(p,[(s_*r,y,c_*r),(s_*(r+.16),y-.05,c_*(r+.16)),(s_*(r+.2),y-.15,c_*(r+.2))],[.045,.032,.012],.02),JD,'metal',.01)
    return m.mesh()
ALL=[siegeworks,quagmire,caldera,plaguemortar,worldcannon,burningmire,quakeheart,avalanche,rotthrone,rotfrost,deathfrostmaw,gravecolossus,bogglacier,sporeheart,plaguecauldron,koipalace,dragonkiln,halloflanterns,alchemist,gatemercy,sunemperor,celestial]
