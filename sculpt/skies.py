# Own bodies for the seven school towers each of Storm, Wind and Arcane.
# python3 sculpt/run.py skies <Nr>, then packadd.py own<Name>
from crowns import *
VI,V2,CU,DK,SL='#b9a0ff','#8f62ff','#b8763c','#3a3f4c','#4c4a5c'
PA,TE,SA,SI,AI,WO='#94a49e','#3f8c84','#a9b9ab','#bcc9cc','#9ffff0','#8f7450'
PU,PD,PC,PG='#5d4d70','#443857','#c060ff','#ecb0ff'
def base(m,p,c,c2,r=.5,trim=None,n=8):
    m.add(octo(p,r,r-.03,.1,n),c2,'masonry',0,rough=.006);m.add(octo(p.at((0,.1,0)),r-.09,r-.12,.07,n),c,'masonry',0,rough=.005)
    if trim:m.add(torus(p.at((0,.175,0)),r-.14,.014),trim,'gold')
glo=lambda m,d,c,g=1:m.add(d,c,'plain',0,0,g,vary=.15)
def insul(m,q,y,n,r=.06,s=.05,c='#d8d2c4'):
    """stack of ceramic discs"""
    for i in range(n):m.add(ell(q.at((0,y+s*i,0)),(r,s*.42,r)),c,'plain',.004)
def helix(R,y0,y1,turns,n=26,R2=None,off=0):
    R2=R if R2 is None else R2;t=np.linspace(0,1,n);return [(float(np.sin(v*turns*2*PI+off)*(R+(R2-R)*v)),float(y0+(y1-y0)*v),float(np.cos(v*turns*2*PI+off)*(R+(R2-R)*v))) for v in t]
def bolt(p,a,b,n=5,j=.05,seed=1):
    g=np.random.default_rng(seed);a,b=np.array(a),np.array(b);pts=[tuple(a+(b-a)*i/n+(g.uniform(-j,j,3) if 0<i<n else 0)) for i in range(n+1)];return path(p,pts,[.014]*(n+1),.004)
# ---------- Storm ----------
def sparkcoil():
    m=new('ownSparkCoil',1.4);p=m.p;base(m,p,SL,'#3a3848',.44,CU)
    m.add(rnd(p.at((0,.17,0)),.17,.15,.62),'#5a3a2a','wood')
    for i in range(12):m.add(torus(p.at((0,.22+.045*i,0)),.175-.0016*i,.021),CU,'metal',.0)
    m.add(rnd(p.at((0,.76,0)),.2,.2,.045),DK,'metal');insul(m,p,.83,3,.085)
    m.add(torus(p.at((0,1.02,0)),.2,.062),'#c8ccd8','metal');m.add(ell(p.at((0,1.02,0)),(.17,.05,.17)),DK,'metal');glo(m,ell(p.at((0,1.17,0)),(.095,.095,.095)),'#d8c8ff')
    r=p.ring(4,PI/4);m.add(path(r,[(0,.15,.36),(0,.36,.35),(0,.5,.27)],[.035,.026,.02],.02),DK,'metal');glo(m,ell(r.at((0,.53,.255)),(.035,.035,.035)),VI)
    return m.mesh()
def stormrod():
    m=new('ownStormRod',2.0,6800,1,.5);p=m.p;base(m,p,SL,'#3a3848',.42,BR,6)
    r=p.ring(3);m.add(path(r,[(0,.12,.36),(0,.62,.17),(0,1.22,.05)],[.036,.03,.024],.01),DK,'metal')
    for y,R in((.4,.255),(.7,.15),(.98,.095)):m.add(torus(p.at((0,y,0)),R,.016),CU,'metal')
    m.add(cap(p,(0,.16,0),(0,1.3,0),.026,.02),'#6a7080','metal');insul(m,p,1.25,4,.075,.05)
    m.add(cone(p.at((0,1.42,0)),.045,.52),'#d8dce8','metal');glo(m,ell(p.at((0,1.5,0)),(.062,.085,.062)),VI)
    for i in range(3):
        a=i*2*PI/3+.5;s,c=np.sin(a),np.cos(a);m.add(path(p,[(0,1.2,0),(s*.2,1.27,c*.2),(s*.26,1.46,c*.26)],[.02,.018,.006],.02),CU,'metal');glo(m,ell(p.at((s*.2,1.21,c*.2)),(.03,.04,.03)),V2)
    glo(m,ell(p.at((0,.25,0)),(.1,.1,.1)),V2,.9)
    return m.mesh()
def conductor():
    m=new('ownConductor',1.35);p=m.p;base(m,p,SL,'#3a3848',.45,CU,4);x=p.mir()
    m.add(box(p.at((0,.25,0)),(.33,.09,.17),.02),DK,'metal',.01)
    for i in range(4):m.add(box(p.at((-.21+.14*i,.27,.17)),(.03,.05,.02),.006),CU,'metal')
    insul(m,x.at((.24,0,0)),.38,5,.1,.062);m.add(cap(x,(.24,.3,0),(.24,1.12,0),.034),CU,'metal')
    m.add(path(x,[(.24,.72,0),(.27,.95,0),(.2,1.16,0),(.1,1.2,0)],[.035,.035,.03,.012],.02),CU,'metal');m.add(ell(x.at((.24,.72,0)),(.07,.07,.07)),'#c8ccd8','metal')
    for y,s in((.74,2),(.96,5)):glo(m,bolt(p,(-.22,y,0),(.22,y,0),6,.055,s),'#d0c0ff')
    glo(m,ell(p.at((0,1.2,0)),(.05,.05,.05)),VI);slit(m,p.at((0,.25,.17)),.03,.03,V2,.03,1)
    return m.mesh()
def tempestspire():
    m=new('ownTempestSpire',1.75,7600,1,.58);p=m.p;base(m,p,SL,'#33313f',.47,None);q=p.twist(2.6)
    m.add(sq(q.at((0,.15,0)),.24,.09,1.15),'#454355','rock',.01,rough=.012,rs=.05)
    for i in range(4):
        a=i*PI/2;t=[(np.sin(a-2.6*y)*(.3-.17*(y-.15)),y,np.cos(a-2.6*y)*(.3-.17*(y-.15))) for y in np.linspace(.15,1.3,12)];m.add(path(p,t,[.045]*8+[.035,.03,.024,.016],.02),'#2c2a38','rock',.01)
    for y,a in((.42,.1),(.7,.9),(.95,2.2),(.5,3.2)):s,c=np.sin(a),np.cos(a);glo(m,ell(p.at((s*(.26-.13*y),y,c*(.26-.13*y))),(.036,.07,.036)),VI)
    for i in range(9):
        a=i*2*PI/9;R=.34+.04*(i%2);m.add(ell(p.at((np.sin(a)*R,1.22+.05*np.sin(i*2.1),np.cos(a)*R)),(.17,.105,.17))-F(.03)*m.noise(.08,2),'#5b586e' if i%2 else '#474459','cloth',.05,rough=.01)
    m.add(cone(p.at((0,1.25,0)),.07,.42),'#c8ccd8','metal');glo(m,ell(p.at((0,1.36,0)),(.075,.05,.075)),VI)
    for i in range(3):a=i*2.1+.3;glo(m,bolt(p,(np.sin(a)*.36,1.13,np.cos(a)*.36),(np.sin(a+.2)*.43,.74,np.cos(a+.2)*.43),4,.045,i+3),'#d0c0ff')
    return m.mesh()
def staticfield():
    m=new('ownStaticField',.95,7000,1,.6);p=m.p;m.add(octo(p,.56,.54,.09,12),'#33313f','masonry',0,rough=.005);glo(m,torus(p.at((0,.092,0)),.4,.013),V2)
    m.add(ell(p.at((0,.1,0)),(.3,.26,.3)),DK,'metal');u=p.ring(6);m.add(np.maximum(np.abs(ell(p.at((0,.1,0)),(.312,.272,.312)))-F(.012),np.abs(u.x)-F(.018)),CU,'metal')
    glo(m,ell(p.at((0,.42,0)),(.1,.1,.1)),'#d8c8ff');m.add(torus(p.at((0,.36,0)),.09,.02),BR,'gold')
    r=p.ring(8,PI/8);insul(m,r.at((0,0,.46)),.13,3,.055,.045);m.add(cap(r,(0,.1,.46),(0,.58,.5),.022,.014),CU,'metal');glo(m,ell(r.at((0,.62,.505)),(.042,.042,.042)),VI)
    r2=p.ring(4);glo(m,path(r2,[(0,.36,.05),(.03,.44,.2),(-.03,.5,.33),(0,.6,.46)],[.012]*4,.004),'#d0c0ff')
    return m.mesh()
def thunderhead():
    m=new('ownThunderhead',1.7,7800,1,.58);p=m.p;base(m,p,SL,'#33313f',.5,BR)
    m.add(octo(p.at((0,.17,0)),.27,.2,.3),'#454355','masonry',0,rough=.005);r=p.ring(4,PI/4);slit(m,p.ring(4).at((0,.32,.235)),.028,.07,VI,.05,1)
    m.add(path(r,[(0,.42,.16),(0,.62,.4),(0,.98,.46),(0,1.3,.3),(0,1.5,.14)],[.085,.07,.055,.04,.008],.03),DK,'metal',.02,rough=.004)
    for y,z in((.7,.42),(.98,.46),(1.2,.36)):m.add(ell(r.at((0,y,z)),(.075,.03,.075)),CU,'metal')
    glo(m,ell(p.at((0,.95,0)),(.2,.2,.2))-F(.02)*m.noise(.07,4),'#a884ff');glo(m,ell(p.at((0,.95,.0)),(.13,.24,.13)),'#ece4ff')
    m.add(torus(p.at((0,.95,0),(.35,0,.2)),.29,.018),BR,'gold');insul(m,p,.5,3,.1,.06)
    return m.mesh()
def capacitor():
    m=new('ownCapacitor',1.25);p=m.p;m.add(box(p.at((0,.07,0)),(.5,.08,.36),.02),'#3a3848','masonry',0,rough=.005);m.add(box(p.at((0,.17,0)),(.45,.04,.3),.015),'#5a3a2a','wood');x=p.mir()
    j=x.at((.23,0,0));m.add(rnd(j.at((0,.2,0)),.185,.185,.44,.03),'#8f88b8','ice',0,0,.15);m.add(rnd(j.at((0,.2,0)),.195,.195,.2),CU,'metal');glo(m,rnd(j.at((0,.42,0)),.19,.19,.12),V2,.9)
    m.add(rnd(j.at((0,.63,0)),.15,.1,.06),DK,'metal');insul(m,j,.72,3,.06,.045);m.add(cap(j,(0,.66,0),(0,.95,0),.02),BR,'gold');m.add(ell(j.at((0,1.0,0)),(.085,.085,.085)),'#d8c48c','gold')
    glo(m,bolt(p,(-.16,1.02,0),(.16,1.02,0),5,.05,7),'#e4dcff');m.add(path(p,[(-.23,.3,.19),(0,.2,.3),(.23,.3,.19)],[.022,.022,.022],.02),CU,'metal')
    m.add(cyl(p.at((0,.42,.16),(PI/2,0,0)),.075,.03),BR,'gold');glo(m,cyl(p.at((0,.42,.185),(PI/2,0,0)),.055,.012),'#e4dcff')
    return m.mesh()
# ---------- Wind ----------
def windharp():
    m=new('ownWindHarp',1.55,6400);p=m.p;base(m,p,PA,'#6e7e7a',.42,TE)
    m.add(rnd(p.at((0,.16,0)),.12,.08,.16),PA,'rock',.02);m.add(path(p,[(0,.3,-.28),(0,.28,0),(0,.34,.26)],[.05,.07,.045],.03),WO,'wood',.02)
    m.add(path(p,[(0,.33,.26),(0,.7,.36),(0,1.08,.3),(0,1.38,.06),(0,1.44,-.12),(0,1.34,-.2)],[.045,.05,.045,.04,.032,.012],.03),SI,'metal',.01);m.add(path(p,[(0,.3,-.28),(0,.7,-.22),(0,1.02,-.12),(0,1.4,.02)],[.05,.045,.04,.03],.03),WO,'wood',.01)
    for i in range(6):
        t=(i+.5)/6;glo(m,cap(p,(0,.32+.0*t,-.22+.42*t),(0,.66+.62*t if t<.6 else 1.32-.35*(t-.6),-.18+.5*t if t<.6 else .16+.32*(t-.6)),.009),AI,.9)
    x=p.mir();m.add(np.maximum(path(x,[(.03,1.02,-.14),(.24,1.24,-.26),(.42,1.5,-.4)],[.09,.075,.01],.04),np.abs(x.at((.2,1.2,-.24),(0,.55,0)).z)-F(.022)),SA,'cloth',.01)
    return m.mesh()
def vortex():
    m=new('ownVortex',1.15,7400,1,.58);p=m.p;m.add(octo(p,.5,.47,.1,10),'#6e7e7a','masonry',0,rough=.006);glo(m,cyl(p.at((0,.1,0)),.2,.015),'#6fe0d0',.9)
    for i in range(5):
        o=i*2*PI/5;m.add(path(p,helix(.12,.1,.98,.62,14,.47,o),[.05]*4+[.05,.048,.046,.043,.04,.036,.03,.024,.017,.006],.02),SI if i%2 else TE,'metal',.0,rough=.003)
        glo(m,path(p,helix(.09,.12,.8,.75,14,.33,o+.35),[.017]*13+[.005],.01),AI)
    m.add(torus(p.at((0,.5,0)),.27,.02),BR,'gold');r=p.ring(5,.6);blk(m,r.at((0,.13,.45)),(.05,.07,.05),PA,2)
    return m.mesh()
def skynet():
    m=new('ownSkyNet',1.45,7800,1,.6);p=m.p;base(m,p,PA,'#6e7e7a',.44,None);r=p.ring(4,PI/4)
    m.add(path(r,[(0,.12,.2),(0,.7,.36),(0,1.32,.56)],[.05,.042,.028],.02),WO,'wood',.01);m.add(ell(r.at((0,1.33,.55)),(.045,.045,.045)),SI,'metal');m.add(torus(r.at((0,.7,.36)),.048,.016),BR,'gold')
    c=p.at((0,1.42,0));R=np.sqrt(c.x**2+c.y**2+c.z**2);shell=np.abs(R-F(.64))-F(.013);u,v=np.abs((p.x+p.z)*F(.707)),np.abs((p.x-p.z)*F(.707));s=F(.125)
    g=np.minimum(np.abs(u-s*np.round(u/s)),np.abs(v-s*np.round(v/s)))-F(.011);m.add(np.maximum(np.maximum(shell,g),np.maximum(p.y-F(1.16),np.maximum(u,v)-F(.44))),'#e8e0c4','cloth')
    m.add(rnd(p.at((0,.17,0)),.17,.13,.32),WO,'wood',.01);m.add(torus(p.at((0,.4,0)),.15,.02),SI,'metal');glo(m,ell(p.at((0,.66,0)),(.075,.12,.075)),AI);m.add(cone(p.at((0,.48,0)),.1,.14),SI,'metal')
    return m.mesh()
def cyclone():
    m=new('ownCyclone',1.7,8000,1,.56);p=m.p;base(m,p,PA,'#6e7e7a',.48,TE)
    m.add(lathe(p,[(.15,.3),(.45,.17),(.85,.15),(1.15,.27),(1.24,.31)]),'#86968f','masonry',.01,rough=.005);m.cut(cone(p.at((0,.8,0),(0,0,0)).at((0,.5,0),(PI,0,0)),.27,.4));glo(m,cyl(p.at((0,1.05,0)),.15,.02),AI)
    for o in(0,PI):m.add(path(p,helix(.34,.2,1.2,1.35,34,.35,o),[.05]*30+[.045,.035,.022,.008],.02),TE,'roof',.0,rough=.003)
    glo(m,path(p,helix(.27,.3,1.1,1.35,30,.27,PI/2),[.016]*30,.01),AI,.9)
    r=p.ring(5);m.add(np.maximum(path(r,[(0,1.2,.28),(0,1.42,.4),(0,1.62,.3)],[.07,.05,.006],.03),np.abs(r.x)-F(.03)),SI,'metal',.01)
    for a in(.4,2.5,4.6):glo(m,ell(p.at((np.sin(a)*.17,.7,np.cos(a)*.17)),(.035,.08,.035)),AI)
    return m.mesh()
def slipstream():
    m=new('ownSlipstream',1.7,7000,1,.6);p=m.p;base(m,p,PA,'#6e7e7a',.4,BR);m.add(rnd(p.at((0,.15,0)),.07,.04,1.4),WO,'wood',.01);m.add(ell(p.at((0,1.58,0)),(.05,.07,.05)),BR,'gold')
    for i in range(3):
        a=i*2*PI/3;q=p.at((0,0,0),(0,a,0));w=q.at((.14,.9,.3));R=np.hypot(w.x,w.z);d=np.maximum(np.maximum(np.abs(R-F(.27))-F(.016),np.abs(w.y)-F(.5)*np.clip(1-(q.z-F(.05))*F(.9),.3,1)),np.maximum(w.x*F(1)+F(.02),-(q.z-F(.03))))
        m.add(d,SA,'cloth',.0,rough=.004);
        for y in(.45,.9,1.35):m.add(cap(q,(0,y,0),(-.12 if y==.9 else -.1,y,.5 if y==.9 else .42),.014),WO,'wood')
        glo(m,ell(q.at((-.11,.9,.54)),(.03,.05,.03)),AI)
    for y in(.42,1.38):m.add(torus(p.at((0,y,0)),.06,.02),BR,'gold')
    return m.mesh()
def galecannon():
    m=new('ownGaleCannon',1.25,7600,1,.6);p=m.p;base(m,p,PA,'#6e7e7a',.46,None);x=p.mir();m.add(box(x.at((.2,.36,-.04)),(.045,.22,.14),.02),WO,'wood',.01)
    q=p.at((0,.58,-.3),(PI/2-.22,0,0));m.add(np.maximum(lathe(q,[(0,.13),(.2,.15),(.42,.14),(.62,.19),(.74,.3),(.78,.33)]),-lathe(q.at((0,.3,0)),[(0,.05),(.12,.09),(.32,.13),(.44,.25),(.5,.31)])),TE,'metal',.0,rough=.003)
    for y,r in((.1,.145),(.42,.15),(.765,.33)):m.add(torus(q.at((0,y,0)),r,.022),BR,'gold')
    glo(m,ell(q.at((0,.45,0)),(.09,.05,.09)),AI);u=q.ring(6);glo(m,path(u,[(0,.52,.1),(0,.66,.16),(0,.75,.27)],[.01,.012,.005],.005),AI,.8)
    for i in range(4):m.add(ell(q.at((0,-.04-.055*i,0)),(.17-.012*i,.036,.17-.012*i)),'#7a5236','hide')
    return m.mesh()
def eagleaerie():
    m=new('ownEagleAerie',1.65,8200,1,.6);p=m.p;R=np.interp(p.y,[0,.2,.5,.8,.9],[.5,.38,.27,.25,.27]).astype(F);m.add(np.maximum((np.hypot(p.x,p.z)-R)*F(.7),np.maximum(-p.y,p.y-F(.86)))-F(.03)*m.ridge(.16,3),'#7b827c','rock',0,rough=.02,rs=.07)
    for i in range(5):t=i*1.26;blk(m,p.at((np.sin(t)*.42,.12,np.cos(t)*.42),(0,t,.2)),(.08,.12+.05*(i%2),.07),'#69706b',i)
    for i in range(3):m.add(torus(p.at((0,.87+.03*i,0),(.06*(i-1),0,.05*(1-i))),.29+.015*i,.035)-F(.012)*m.noise(.03,i),['#6e5236','#8a6a44','#5a4430'][i],'wood',.01)
    b=p.at((0,.98,0));m.add(ell(b.at((0,.13,0),(-.45,0,0)),(.11,.2,.12)),'#6b4a30','hide',.02,rough=.008,rs=.03);m.add(ell(b.at((0,.36,.1)),(.075,.08,.085)),'#efe8d8','hide',.04);m.add(path(b,[(0,.36,.16),(0,.35,.23),(0,.3,.245)],[.035,.026,.006],.02),'#e8a830','gold')
    x=b.mir();glo(m,ell(x.at((.045,.385,.15)),(.014,.014,.014)),'#fff0a0');w=[(.08,.24,-.02),(.27,.46,-.07),(.52,.5,-.13)];m.add(path(x,w,[.06,.05,.026],.03),'#6b4a30','hide',.02)
    for i in range(9):
        f=i/8;s=(.1+.42*f,.27+.23*min(1,f*1.5),-.03-.1*f);L=.3+.07*np.sin(f*3);r=.12+.62*f
        for k,(l,c,z) in enumerate(((L,'#54381f',-.018),(L*.6,'#8a6238',.012))):e=x.at((s[0]+l*.5*np.sin(r),s[1]-l*.5*np.cos(r),s[2]+z),(0,0,r));m.add(ell(e,(.043,l*.55,.014)),c,'hide',.004)
    m.add(np.maximum(ell(b.at((0,.0,-.2),(.6,0,0)),(.12,.04,.17)),0*p.x-1),'#efe8d8','hide',.02);glo(m,ell(p.at((0,.5,.27)),(.06,.09,.04)),AI,.9)
    return m.mesh()
# ---------- Arcane ----------
def runeeye():
    m=new('ownRuneEye',1.4);p=m.p;base(m,p,PU,PD,.44,GO);r=p.ring(3);m.add(path(r,[(0,.15,.24),(0,.42,.13),(0,.66,.2),(0,.78,.27)],[.06,.045,.036,.008],.03),PD,'rock',.02,rough=.005)
    c=p.at((0,.98,0));m.add(ell(c,(.215,.215,.215)),'#e9dcf0','ice',0);m.add(cyl(c.at((0,0,.185),(PI/2,0,0)),.13,.025,.01),PC,'plain',.0,0,.9,vary=.4);m.add(ell(c.at((0,0,.205)),(.036,.1,.025)),'#12061c','plain');glo(m,torus(c.at((0,0,.2),(PI/2,0,0)),.125,.012),PG)
    q=c.at((0,0,0),(-.35,0,0));m.add(np.maximum(np.abs(np.sqrt(q.x**2+q.y**2+q.z**2)-F(.245))-F(.02),F(.05)-q.y),PU,'metal');m.add(torus(c.at((0,0,0),(.2,0,1.2)),.31,.018),GO,'gold')
    for i in range(6):a=i*PI/3;d=c.at((0,0,0),(.2,0,1.2));glo(m,ell(d.at((np.sin(a)*.31,0,np.cos(a)*.31)),(.032,.032,.032)),PG)
    return m.mesh()
def manawell():
    m=new('ownManaWell',1.2,7200,1,.58);p=m.p;m.add(octo(p,.53,.51,.08,10),PD,'masonry',0,rough=.006);m.add(np.maximum(rnd(p.at((0,.08,0)),.36,.34,.26),-rnd(p.at((0,.16,0)),.27,.27,.3)),PU,'masonry',0,rough=.005);m.add(torus(p.at((0,.335,0)),.31,.026),GO,'gold')
    glo(m,cyl(p.at((0,.27,0)),.275,.02),'#9a50ff');glo(m,torus(p.at((0,.29,0)),.14,.01),PG);r=p.ring(4,PI/4);m.add(path(r,[(0,.05,.45),(0,.45,.5),(0,.78,.4),(0,.95,.26)],[.06,.045,.034,.008],.03),PD,'rock',.02,rough=.006);glo(m,ell(r.at((0,.62,.5)),(.02,.06,.03)),PC)
    crys(m,p,(0,.62,0),None,.085,.3,'#d49aff',.9);crys(m,p,(0,.64,0),(PI,0,0),.085,.22,'#a860ff',.9)
    for i in range(5):a=i*1.257;crys(m,p,(np.sin(a)*.36,.05,np.cos(a)*.36),(.5*np.cos(a),0,-.5*np.sin(a)),.035,.16+.04*(i%2),PC,.7)
    return m.mesh()
def hexingprism():
    m=new('ownHexingPrism',1.5,7400);p=m.p;base(m,p,PU,PD,.46,GO,6);m.add(lathe(p.at((0,.16,0)),[(0,.14),(.12,.08),(.24,.16),(.3,.22)]),PD,'masonry',.02)
    m.add(prism(p.at((0,.6,0)),.15,.68,3,.55,.0),'#8a4cc8','ice',0,0,.12);m.add(torus(p.at((0,.93,0)),.19,.014),GO,'gold');r=p.ring(3,PI/3);m.add(path(r,[(0,.42,.18),(0,.62,.3),(0,.88,.24)],[.045,.034,.006],.02),GO,'gold')
    f=p.ring(3);b=f.at((0,.18,.35));g='#5f9a4a';m.add(ell(b.at((0,.07,0),(-.35,0,0)),(.075,.06,.095)),g,'hide',.02,rough=.004,rs=.02);x=b.mir();m.add(ell(x.at((.07,.04,-.03)),(.035,.045,.065)),g,'hide',.015);m.add(cap(x,(.05,.06,.05),(.075,0,.1),.02),g,'hide',.01);m.add(ell(x.at((.035,.135,.045)),(.024,.024,.024)),g,'hide',.01);glo(m,ell(x.at((.037,.14,.06)),(.014,.014,.014)),'#ffe060')
    return m.mesh()
def voidprism():
    m=new('ownVoidPrism',1.6,7800,1,.58);p=m.p;base(m,p,PD,'#2c2438',.48,None);glo(m,torus(p.at((0,.175,0)),.31,.013),PC)
    r=p.ring(5);m.add(path(r,[(0,.12,.32),(0,.45,.46),(0,.85,.47),(0,1.2,.3)],[.075,.055,.04,.006],.03),'#332a42','rock',.02,rough=.008,rs=.04);glo(m,path(r,[(0,.3,.455),(0,.6,.52),(0,.85,.5)],[.008,.014,.006],.01),PC)
    c=p.at((0,.85,0));m.add(ell(c,(.19,.19,.19)),'#050208','plain',0,vary=0);glo(m,torus(c.at((0,0,0),(.35,0,.25)),.265,.02),'#ffd0ff');glo(m,torus(c.at((0,0,0),(.35,0,.25)),.325,.01),PC,.9)
    for i in range(6):a=i*1.047+.3;h=.42+.13*(i%3);crys(m,p,(np.sin(a)*.2,h,np.cos(a)*.2),(i*.7,i,.4),.03,.09,'#7a4ab0',.5)
    m.add(cone(p.at((0,.16,0)),.15,.34),'#332a42','rock',.02,rough=.008);crys(m,p,(0,1.28,0),None,.05,.2,PC,.9);crys(m,p,(0,1.3,0),(PI,0,0),.05,.1,PC,.9)
    return m.mesh()
def timegate():
    m=new('ownTimeGate',1.6,8000,1,.6);p=m.p;m.add(box(p.at((0,.06,0)),(.55,.07,.34),.015),PD,'masonry',0,rough=.006);m.add(box(p.at((0,.13,.24)),(.24,.03,.12),.01),PU,'masonry');x=p.mir()
    m.add(rnd(x.at((.43,.1,0)),.1,.075,.52),PU,'masonry',0,rough=.004);c=p.at((0,.82,0),(PI/2,0,0));m.add(np.maximum(np.abs(np.hypot(c.x,c.z)-F(.44))-F(.055),np.abs(c.y)-F(.08)),PU,'masonry',.02,rough=.005);m.add(torus(c.at((0,.08,0)),.44,.02),GO,'gold')
    u=c.ring(12);glo(m,box(u.at((0,.085,.44)),(.012,.02,.04),.004),PG);glo(m,cyl(c.at((0,-.01,0)),.385,.01,.004),'#7a3ad0',.75);[glo(m,torus(c.at((0,.006,0)),R,.008),PC,.9) for R in(.12,.22,.32)]
    m.add(cap(p,(0,.82,.05),(0,1.12,.05),.022,.008),GO,'gold');m.add(cap(p,(0,.82,.05),(.19,.74,.05),.024,.01),GO,'gold');m.add(ell(p.at((0,.82,.05)),(.045,.045,.03)),GO,'gold')
    h=p.at((0,1.36,0));m.add(np.maximum(np.hypot(h.x,h.z)-F(.015)-np.abs(h.y)*F(.75),np.abs(h.y)-F(.11)),'#e8d0ff','ice',0,0,.6)
    for y in(-.115,.115):m.add(cyl(h.at((0,y,0)),.105,.016,.006),GO,'gold')
    for s in(-1,1):crys(m,p,(s*.46,.6,0),(0,0,-s*.25),.045,.24,PC,.8)
    return m.mesh()
def arcanebarrage():
    m=new('ownArcaneBarrage',1.4,7800,1,.58);p=m.p;base(m,p,PU,PD,.47,GO);m.add(ell(p.at((0,.36,-.04)),(.27,.2,.23)),PD,'metal',.03,rough=.003);m.add(torus(p.at((0,.36,-.04),(.5,0,0)),.26,.02),GO,'gold')
    for i in range(5):
        a=(i-2)*.36;q=p.at((np.sin(a)*.15,.42,-.02+.04*np.cos(a)),(0,0,-a)).at((0,0,0),(.6,0,0));L=.62-.05*abs(i-2);m.add(np.maximum(lathe(q,[(0,.06),(L*.7,.075),(L,.1)]),-(np.hypot(q.x,q.z)-F(.066)+np.maximum(F(L*.5)-q.y,0))),PU,'metal',.01)
        m.add(torus(q.at((0,L,0)),.09,.014),GO,'gold');m.add(torus(q.at((0,L*.5,0)),.076,.012),GO,'gold');crys(m,q,(0,L*.72,0),None,.045,.33,'#e0a0ff',1)
    r=p.ring(4,PI/4);crys(m,r,(0,.14,.38),(.3,0,0),.045,.2,PC,.7);slit(m,p.at((0,.33,.185)),.05,.03,PG,.03,1)
    return m.mesh()
def leylineobelisk():
    m=new('ownLeylineObelisk',1.95,7400,1,.56);p=m.p;base(m,p,PU,PD,.5,None,4);m.add(sq(p.at((0,.16,0)),.2,.135,.92),PU,'rock',0,rough=.006);w=np.interp(p.y,[.16,1.08],[.2,.135]).astype(F)
    m.add(sq(p.at((0,1.16,0)),.13,.115,.2),PU,'rock',0,rough=.005);q=np.maximum(np.abs(p.x),np.abs(p.z));y=p.y-F(1.46);m.add(np.maximum((q-F(.13)*(1-np.clip(y/F(.3),0,1)))*F(.85),np.abs(y-F(.15))-F(.15)),GO,'gold')
    glo(m,box(p.at((0,1.12,0)),(.09,.06,.09),.01),PG);glo(m,box(p.at((0,1.41,0)),(.08,.06,.08),.01),PG)
    for a in range(4):
        u=p.at((0,0,0),(0,a*PI/2,0));z=lambda y:.2-.065*(y-.16)/.92+.002
        for y0,s in((.34,1),(.56,-1),(.78,1)):glo(m,path(u,[(-.06*s,y0-.07,z(y0-.07)),(.05*s,y0,z(y0)),(-.03*s,y0+.03,z(y0+.03)),(.04*s,y0+.1,z(y0+.1))],[.012]*4,.002),PC)
        glo(m,path(u,[(0,.176,.22),(.05,.18,.3),(-.03,.172,.38),(.02,.1,.48)],[.018,.016,.014,.012],.004),PG,.9);m.add(sq(u.at((.3,.1,.3)),.05,.035,.24),PD,'rock',.01);glo(m,ell(u.at((.3,.38,.3)),(.028,.045,.028)),PC)
    m.add(torus(p.at((0,1.12,0),(.18,0,.1)),.27,.016),GO,'gold')
    return m.mesh()
ALL=[sparkcoil,stormrod,conductor,tempestspire,staticfield,thunderhead,capacitor,windharp,vortex,skynet,cyclone,slipstream,galecannon,eagleaerie,runeeye,manawell,hexingprism,voidprism,timegate,arcanebarrage,leylineobelisk]
