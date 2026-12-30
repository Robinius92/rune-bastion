# Own bodies for the 16 triples that still shared the towers of their school, and the archangel (6.8).
# python3 sculpt/run.py triples <Nr>, then packadd.py own<Name>
from pairs2 import *
from skies import helix
from schools import spear
MA,MB='#c8bda0','#a89c7e'
def angel(m,q,s,c='#d8ccaa',w=('#f0e6c8','#d8c89c'),L=.62,blade=1):
    """robed archangel with raised wings, looking along +z"""
    a=np.arctan2(q.x,q.z);m.add(lathe(q,[(0,.2*s),(.12*s,.16*s),(.42*s,.095*s),(.62*s,.12*s),(.74*s,.1*s),(.82*s,.04*s)])-F(.012*s)*np.sin(a*F(11))*np.clip(F(1)-q.y/F(.8*s),0,1),c,'cloth',0)
    m.add(ell(q.at((0,.64*s,.02*s)),(.11*s,.13*s,.085*s)),GO,'gold',.01);m.add(ell(q.at((0,.92*s,.01*s)),(.062*s,.08*s,.068*s)),'#d8b898','plain',.01);m.add(ell(q.at((0,.95*s,-.015*s)),(.075*s,.085*s,.075*s)),'#e0b850','gold',.01)
    for x in(-1,1):
        m.add(path(q,[(x*.11*s,.74*s,0),(x*.2*s,.56*s,.06*s),(x*.04*s,.5*s,.19*s)],[.045*s,.04*s,.028*s],.02),c,'cloth',.015);m.add(ell(q.at((x*.13*s,.75*s,0)),(.055*s,.045*s,.055*s)),GO,'gold')
        wing(m,q,x,(x*.05*s,.66*s,-.09*s),L*s,w,8,.18,.26,'cloth',-.16*s)
    if blade:sword(m,q.at((0,.56*s,.21*s),(PI,0,0)),.5*s,'#f4e8c0',.035*s);glo(m,box(q.at((0,.3*s,.21*s)),(.008,.2*s,.016),.003),'#ffe9a0')
def dawnfrost():
    m=new('ownDawnfrostBastion',1.45,8200,1,.6);p=m.p;foot(m,p,I1,W2,.54)
    m.add(sq(p.at((0,.14,-.08)),.25,.21,.56),'#8fa6b4','masonry',0,rough=.006);merlons(m,p.at((0,0,-.08)),.23,.68,'#8fa6b4',.06,2,.08);door(m,p.at((0,.26,.155)),.08,.12,'#5a6a78')
    for x in(-1,1):
        m.add(octo(p.at((x*.33,.12,-.08)),.12,.1,.72),W3,'masonry',0,rough=.006);m.add(cone(p.at((x*.33,.84,-.08)),.15,.34),I2,'ice');glo(m,ell(p.at((x*.33,1.2,-.08)),(.03,.05,.03)),SUN);slit(m,p.at((x*.33,.6,.025)),.018,.06,SUN)
        for i in range(3):ice(m,p,(x*(.24+.1*i),.1,.2-.06*i),.045,.24-.04*i,(.25,0,-x*.25),I3)
        knight(m,p.at((x*.17,.15,.36),(0,-x*.15,0)),.72,'#bfd4e0')
    m.add(octo(p.at((0,.7,-.08)),.12,.1,.2),W3,'masonry');glo(m,ell(p.at((0,1.04,-.08)),(.13,.13,.13)),'#ffe9a0',1,.3);u=p.at((0,1.04,-.08),(PI/2,0,0)).ring(8);m.add(cap(u,(0,0,.14),(0,0,.27),.018,.003),GO,'gold')
    return m.mesh()
def glacierbreaker():
    m=new('ownGlacierBreaker',1.35,8000,1,.6);p=m.p;foot(m,p,W2,W1,.54)
    # an icebreaker's bow on a turning frame, ram of steel, ice splitting before it
    d=np.maximum(ell(p.at((0,.62,-.05)),(.26,.4,.6)),np.maximum(p.y-F(.86),F(.2)-p.y));m.add(d,'#55636e','metal',0,rough=.004);m.add(np.maximum(np.abs(ell(p.at((0,.62,-.05)),(.265,.41,.61)))-F(.02),np.abs(p.y-F(.84))-F(.03)),IR,'metal')
    m.add(np.maximum(box(p.at((0,.5,.42),(-.5,0,0)),(.05,.42,.09),.02),np.abs(p.x)*F(1.4)+p.z-F(.62)),ST,'metal',.01)
    for y in(.4,.55,.7):
        for x in(-1,1):m.add(ell(p.at((x*.24,y,.08)),(.02,.02,.02)),GO,'gold')
    m.add(box(p.at((0,.94,-.22)),(.14,.12,.13),.02),'#6d7d88','metal');slit(m,p.at((0,.97,-.09)),.07,.025,'#ffd870');m.add(rnd(p.at((0,1.04,-.24)),.05,.05,.22),IR,'metal')
    for i,(x,z,h,t) in enumerate(((-.3,.34,.42,.4),(.32,.32,.5,-.4),(-.16,.5,.26,.2),(.18,.5,.3,-.25),(-.46,.08,.34,.35),(.46,.05,.3,-.35))):ice(m,p,(x,.06,z),.085,h,(.2,0,t),I2 if i%2 else I3)
    glo(m,np.maximum(box(p.at((0,.17,.44)),(.3,.012,.1),.004),np.abs(m.noise(.09,3))-F(.09)),'#bff0ff');return m.mesh()
def citadel():
    m=new('ownCitadelofOaths',1.6,8200,1,.6);p=m.p;foot(m,p,MA,MB,.54,8,GO)
    m.add(octo(p.at((0,.15,0)),.3,.24,.55),MA,'masonry',0,rough=.006);merlons(m,p,.25,.7,MA,.06,2,.08);door(m,p.at((0,.28,.27)),.08,.12,'#6e4a30');r=p.ring(4,PI/4)
    m.add(rnd(r.at((0,.12,.42)),.1,.085,.62),MB,'masonry',0,rough=.005);m.add(cone(r.at((0,.74,.42)),.13,.24),'#4a6a9a','roof');m.add(ell(r.at((0,1.0,.42)),(.022,.05,.022)),GO,'gold')
    m.add(octo(p.at((0,.7,0)),.15,.12,.2),MA,'masonry')
    # the sword of the oath stands in the keep
    q=p.at((0,1.5,0),(PI,0,0));sword(m,q,.62,'#f0e8cc',.06);glo(m,box(p.at((0,1.18,0)),(.014,.26,.02),.004),SUN);glo(m,torus(p.at((0,1.44,0),(PI/2,0,0)),.17,.013),'#fff0b0')
    for i,t in around(4):shield(m,p.at((S(t)*.27,.56,C(t)*.27),(0,t,0)),1.0,'#355a94')
    return m.mesh()
def nervestorm():
    m=new('ownNerveStorm',1.5,8200,1,.58);p=m.p;foot(m,p,K1,K2,.5)
    d=ell(p.at((0,.98,0)),(.27,.22,.32));w=F(.02)*m.ridge(.09,5);d=np.maximum(d-w,F(.015)-np.abs(p.x));m.add(d,'#a86a90','hide',0,rough=.006,rs=.04)
    glo(m,np.maximum(ell(p.at((0,.98,0)),(.265,.215,.315)),np.abs(m.noise(.1,7))-F(.07)),VE)
    m.add(path(p,[(0,.8,-.05),(.03,.55,-.04),(-.03,.32,0),(0,.12,0)],[.09,.06,.055,.1],.04),'#8a5478','hide',.04)
    for i,t in around(7,.2):
        r=.34+.1*(i%2);pts=[(S(t)*.05,.62,C(t)*.05),(S(t)*r*.8,.52+.1*(i%3),C(t)*r*.8),(S(t+.3)*r,.26,C(t+.3)*r),(S(t+.2)*(r+.1),.1,C(t+.2)*(r+.1))];m.add(path(p,pts,[.035,.028,.02,.012],.02),'#8a5478','hide',.02)
        if i%2:glo(m,ell(p.at(pts[2]),(.034,.034,.034)),VO)
        else:glo(m,ell(p.at(pts[1]),(.03,.03,.03)),VE)
    for x in(-1,1):m.add(path(p,[(x*.36,.12,0),(x*.44,.7,-.02),(x*.36,1.2,0),(x*.2,1.36,0)],[.04,.03,.026,.02],.02),IR,'metal');glo(m,ell(p.at((x*.19,1.37,0)),(.045,.045,.045)),VO)
    glo(m,path(p,[(-.19,1.37,0),(-.08,1.42,.03),(.05,1.33,-.02),(.19,1.37,0)],[.012]*4,.01),'#e0d0ff');return m.mesh()
def starcaller():
    m=new('ownStarCaller',1.6,8200,1,.58);p=m.p;foot(m,p,PU_,PD_,.52,8,GO)
    m.add(octo(p.at((0,.15,0)),.3,.27,.42),'#6a5c86','masonry',0,rough=.006);m.add(torus(p.at((0,.58,0)),.28,.022),GO,'gold')
    for i,t in around(8,.39):slit(m,p.at((S(t)*.275,.36,C(t)*.275),(0,t,0)),.02,.07,'#b8a0ff')
    # open dome with the telescope inside
    q=p.at((0,.6,0));d=np.maximum(np.abs(np.hypot(np.hypot(q.x,q.z),q.y)-F(.28))-F(.018),np.maximum(-q.y,F(.09)-np.abs(q.x)-np.clip(-q.z,0,1)*F(2)));m.add(d,'#4a5a94','metal');glo(m,np.maximum(d-F(.003),np.abs(m.noise(.05,9))-F(.0))+F(.012),'#fff0c0',.9)
    u=p.at((0,.78,.04),(.75,0,0));tube(u.at((0,-.16,0)),.085,.1,.66,.02,m,GO,'gold','#b8d8ff',(.1,.3,.55))
    q=p.at((0,1.28,-.14));glo(m,ell(q,(.055,.055,.055)),'#fff0b0')
    for a,b in((.5,.3),(-.6,.9)):m.add(torus(q.at((0,0,0),(a,0,b)),.2 if a>0 else .26,.009),GO,'gold')
    for t,r,c in((.8,.2,'#7fd0ff'),(3.4,.26,'#ff9ad0')):glo(m,ell(q.at((S(t)*r*.9,.06*(1 if t<2 else -1),C(t)*r*.9)),(.03,.03,.03)),c)
    return m.mesh()
def chalice():
    m=new('ownChaliceofTruth',1.45,8000,1,.56);p=m.p;foot(m,p,MA,MB,.5,8,GO)
    d=lathe(p,[(.16,.2),(.22,.12),(.34,.055),(.44,.09),(.5,.055),(.62,.08),(.74,.26),(.92,.33),(1.02,.34)]);m.add(np.maximum(d,-lathe(p,[(.72,.12),(.8,.24),(.94,.3),(1.05,.31)])),GO,'gold',0,rough=.003)
    glo(m,cyl(p.at((0,.95,0)),.295,.018),'#c8ff80',.9,.5)
    for i,t in around(6):m.add(ell(p.at((S(t)*.32,.86,C(t)*.32)),(.035,.05,.035)),['#8a3cc0','#2f9c6a','#c03a5a'][i%3],'ice');m.add(path(p,[(S(t)*.09,.44,C(t)*.09),(S(t)*.2,.58,C(t)*.2),(S(t)*.27,.74,C(t)*.27)],[.02,.017,.012],.02),'#e8c868','gold',.01)
    for k in range(2):m.add(path(p,[(a*(1-2*k),y,b*(1-2*k)) for a,y,b in helix(.12,.18,.74,1.1,22,.36,0)],[.032]*20+[.028,.03],.02),'#3f7a4a','hide',.01);x=1-2*k;a,y,b=helix(.12,.18,.74,1.1,22,.36,0)[-1];q=p.at((a*x,y+.03,b*x));m.add(ell(q,(.05,.036,.055)),'#4a8a54','hide',.02);glo(m,ell(q.at((.0,.02,.0)),(.052,.012,.016)),VE)
    for i in range(3):glo(m,path(p,[(.02*i,.96,0),(.05*S(i*2.),1.12,.05*C(i*2.)),(.03*S(i*2.+2),1.3+.04*i,.03*C(i*2.+2))],[.03,.022,.004],.02),'#fff0b0',.8)
    return m.mesh()
def thunderforge():
    m=new('ownThunderForge',1.5,8200,1,.6);p=m.p;foot(m,p,D3,D2,.55)
    d=box(p.at((-.05,.4,-.2)),(.34,.28,.2),.03);m.add(np.maximum(d,-ell(p.at((-.05,.36,.04)),(.18,.15,.16))),D3,'masonry',0,rough=.008);glo(m,ell(p.at((-.05,.33,-.05)),(.15,.12,.08)),FI,1,.5)
    m.add(sq(p.at((-.26,.62,-.26)),.11,.085,.6),D2,'masonry',0,rough=.006);m.add(octo(p.at((-.26,1.2,-.26)),.11,.12,.05,4),IR,'metal');flame(m,p,(-.26,1.22,-.26),.5)
    # rod that catches the lightning and leads it into the hammer
    m.add(cap(p,(.26,.55,-.26),(.26,1.3,-.26),.026),BR,'gold');glo(m,ell(p.at((.26,1.34,-.26)),(.055,.055,.055)),VO)
    for y in(.8,.92,1.04):m.add(torus(p.at((.26,y,-.26)),.06,.018),'#b8763c','metal')
    m.add(path(p,[(.26,1.3,-.26),(.36,1.32,0),(.28,1.08,.22)],[.018,.016,.02],.02),BR,'gold')
    m.add(box(p.at((.22,.98,.24)),(.1,.12,.1),.02),ST,'metal');m.add(cap(p,(.22,.98,.24),(-.06,1.1,.1),.028),WD,'wood');glo(m,torus(p.at((.22,.98,.24)),.105,.014),VO);glo(m,path(p,[(.22,.86,.24),(.26,.72,.27),(.18,.62,.22),(.23,.48,.25)],[.014]*4,.005),'#e0d0ff')
    m.add(box(p.at((.22,.26,.26)),(.07,.1,.08),.02),IR,'metal');m.add(np.maximum(box(p.at((.22,.4,.26)),(.18,.05,.08),.015),np.abs(p.at((.22,.4,.26)).z)-F(.08)),IR,'metal');glo(m,box(p.at((.22,.46,.26)),(.15,.012,.03),.004),'#ffb050')
    for x,r in((-.42,.2),(-.34,.35)):sword(m,p.at((x,.62,.3),(PI+.25,0,r)),.4,'#c8d0e0',.026)
    return m.mesh()
def plasmaheart():
    m=new('ownPlasmaHeart',1.55,8200,1,.58);p=m.p;foot(m,p,D2,K2,.52)
    q=p.at((0,.84,0));d=np.minimum(ell(q.at((-.09,.07,0),(0,0,.35)),(.18,.23,.17)),ell(q.at((.09,.07,0),(0,0,-.35)),(.18,.23,.17)));d=smin(d,ell(q.at((0,-.12,0)),(.16,.22,.15)),.08)
    m.add(d-F(.012)*m.ridge(.1,3),'#6a1c5a','hide',0,rough=.006);glo(m,np.maximum(d-F(.008),np.abs(m.noise(.12,8))-F(.1)),'#ff5ad8',1,.3)
    for a,b in(((-.05,1.04,0),(-.12,1.28,-.04)),((.06,1.04,0),(.16,1.26,.03))):m.add(cap(p,a,b,.055,.045),'#7a2a5a','hide',.03);glo(m,ell(p.at((b[0],b[1]+.01,b[2])),(.036,.02,.036)),'#ffd0ff')
    for i,t in around(4,PI/4):m.add(path(p,[(S(t)*.4,.12,C(t)*.4),(S(t)*.44,.6,C(t)*.44),(S(t)*.36,1.0,C(t)*.36),(S(t)*.26,1.12,C(t)*.26)],[.06,.045,.036,.026],.03),IR,'metal',.01);glo(m,ell(p.at((S(t)*.25,1.13,C(t)*.25)),(.034,.034,.034)),[FI,VO,AR,FI][i]);m.add(torus(p.at((S(t)*.44,.6,C(t)*.44)),.055,.014),BR,'gold')
    for y in(.62,1.02):m.add(torus(p.at((0,y,0)),.4 if y<1 else .33,.017),BR,'gold')
    glo(m,cyl(p.at((0,.17,0)),.24,.02),'#ff5ad8',.8,.5);m.add(path(p,[(0,.66,0),(.02,.4,.0),(0,.16,0)],[.07,.05,.08],.03),'#5a1c4c','hide',.03);return m.mesh()
def railoracle():
    m=new('ownRailOracle',1.6,8200,1,.62);p=m.p;foot(m,p,'#565b70','#3f4356',.5)
    m.add(octo(p.at((0,.15,0)),.24,.17,.4),'#656b80','masonry',0,rough=.004);m.add(ell(p.at((0,.68,0)),(.2,.16,.2)),IR,'metal')
    # two rails aim along +z, the eye sits between them
    q=p.at((0,.98,0),(-.12,0,0))
    for x in(-1,1):m.add(box(q.at((x*.1,0,.12)),(.03,.055,.5),.012),ST,'metal');glo(m,box(q.at((x*.066,0,.12)),(.007,.018,.48),.003),'#7fc8ff');m.add(cap(p,(x*.1,.94,0),(x*.13,.66,0),.035),IR,'metal')
    for z in(-.28,-.1,.1,.3,.5):m.add(np.maximum(np.abs(box(q.at((0,0,z)),(.15,.09,.022),.01))-F(.012),np.abs(q.z-F(z))-F(.024)),BR,'gold')
    m.add(ell(q.at((0,.02,-.32)),(.17,.17,.15)),IR,'metal');glo(m,ell(q.at((0,.16,-.27)),(.085,.05,.085)),'#c0e8ff',1,.2);m.add(torus(q.at((0,.17,-.27)),.1,.018),GO,'gold')
    e=p.at((0,1.36,-.26));glo(m,ell(e,(.075,.075,.075)),AR);m.add(torus(e.at((0,0,0),(.4,0,.2)),.15,.012),GO,'gold');m.add(torus(e.at((0,0,0),(-.9,0,.5)),.19,.01),GO,'gold')
    for i,t in around(4,PI/4):m.add(rnd(p.at((S(t)*.36,.1,C(t)*.36)),.055,.045,.3),'#b8763c','metal');glo(m,ell(p.at((S(t)*.36,.43,C(t)*.36)),(.04,.04,.04)),'#7fc8ff')
    return m.mesh()
def twilightjudge():
    m=new('ownTwilightJudge',1.65,8400,1,.6);p=m.p;L,DA=MA,K3
    d=octo(p,.52,.49,.1);m.add(np.maximum(d,p.x),MB,'masonry',0,rough=.006);m.add(np.maximum(d,-p.x),K2,'masonry',0,rough=.006)
    # one figure, one half day, one half night, holding the scales
    a=np.arctan2(p.x,p.z);b=lathe(p.at((0,.1,0)),[(0,.25),(.15,.2),(.5,.12),(.72,.15),(.86,.12),(.95,.05)])-F(.014)*np.sin(a*F(11))*np.clip(F(1.05)-p.y,0,1);m.add(np.maximum(b,p.x),L,'cloth');m.add(np.maximum(b,-p.x),DA,'cloth')
    h=ell(p.at((0,1.14,.01)),(.09,.12,.1));m.add(np.maximum(h,p.x),'#d8c8a0','cloth');m.add(np.maximum(h,-p.x),K2,'cloth');glo(m,ell(p.at((-.035,1.13,.09)),(.02,.012,.02)),SUN);glo(m,ell(p.at((.035,1.13,.09)),(.02,.012,.02)),AR)
    m.add(path(p,[(-.46,1.0,.08),(-.14,.94,.02),(.14,.94,.02),(.46,1.0,.08)],[.03,.05,.05,.03],.02),GO,'gold')
    for x,c,g in((-1,GO,SUN),(1,'#5a4a78',AR)):
        for t in(0,2.1,4.2):m.add(cap(p,(x*.46,.98,.08),(x*.46+S(t)*.12,.66,.08+C(t)*.12),.007),IR,'metal')
        m.add(np.maximum(ell(p.at((x*.46,.68,.08)),(.14,.09,.14)),-(ell(p.at((x*.46,.72,.08)),(.12,.08,.12)))),c,'gold');glo(m,ell(p.at((x*.46,.7,.08)),(.075,.075,.075)),g)
    q=p.at((0,1.4,-.06),(PI/2,0,0));r=torus(q,.2,.022);m.add(np.maximum(r,p.x),GO,'gold');glo(m,np.maximum(r,-p.x),AR);u=q.ring(12);m.add(np.maximum(cap(u,(0,0,.21),(0,0,.3),.018,.003),p.x),GO,'gold')
    return m.mesh()
def bellmartyrs():
    m=new('ownBellofMartyrs',1.6,8200,1,.58);p=m.p;foot(m,p,K1,K2,.52);r=p.ring(4,PI/4)
    m.add(cap(r,(0,.12,.42),(0,1.02,.32),.055,.045),'#5a4a3c','wood',0,rough=.006)
    for y in(.99,):
        for x in(0,PI/2):m.add(box(p.at((0,y,0),(0,x,0)),(.3,.035,.035),.01),'#4a3a30','wood')
    roof(m,p,1.02,.36,.3,'#3f3454');m.add(cap(p,(0,1.3,0),(0,1.5,0),.012),GO,'gold');m.add(cap(p,(-.06,1.43,0),(.06,1.43,0),.012),GO,'gold')
    b=lathe(p.at((0,.42,0)),[(0,.29),(.05,.26),(.18,.2),(.36,.165),(.46,.1),(.5,.04)]);m.add(np.maximum(b,-lathe(p.at((0,.40,0)),[(0,.25),(.2,.17),(.4,.1)])),'#a8803c','gold',0,rough=.004);glo(m,np.maximum(np.abs(p.y-F(.56))-F(.02),np.maximum(b-F(.004),np.abs(m.noise(.06,3))-F(.1))),VE);glo(m,ell(p.at((0,.42,0)),(.075,.07,.075)),AR)
    for i,t in around(8,.2):h=.1+.07*(i%3);m.add(rnd(p.at((S(t)*.45,.09,C(t)*.45)),.024,.022,h),'#e0d6bc','plain');glo(m,ell(p.at((S(t)*.45,.13+h,C(t)*.45)),(.014,.03,.014)),'#ffd870')
    for i,t in around(4,0):skull(m,p.at((S(t)*.34,.22,C(t)*.34),(0,t,0)),.62,'#c9bd98','#c46bff')
    return m.mesh()
def soulreactor():
    m=new('ownSoulReactor',1.55,8200,1,.58);p=m.p;foot(m,p,K1,K2,.52)
    m.add(octo(p.at((0,.15,0)),.3,.26,.16),IR,'metal');m.add(octo(p.at((0,1.08,0)),.24,.28,.13),IR,'metal');m.add(torus(p.at((0,.32,0)),.25,.025),BR,'gold');m.add(torus(p.at((0,1.08,0)),.25,.025),BR,'gold')
    q=p.at((0,.7,0));m.add(cap(q.ring(6),(0,-.4,.235),(0,.4,.235),.018),IR,'metal')
    glo(m,path(p,helix(.1,.34,1.06,1.6,20),[.045]*20,.03),AR,1,.4);glo(m,path(p,helix(.1,.34,1.06,1.6,20,None,PI),[.035]*20,.03),VE,.9,.4)
    for i,(t,y) in enumerate(((.3,.5),(2.4,.72),(4.4,.92))):skull(m,p.at((S(t)*.14,y,C(t)*.14),(0,t,0)),.75,'#b8a8d8','#ffffff')
    for i,t in around(3,.5):m.add(path(p,[(S(t)*.45,.1,C(t)*.45),(S(t)*.48,.55,C(t)*.48),(S(t)*.38,1.1,C(t)*.38),(S(t)*.3,1.3,C(t)*.3)],[.05,.038,.03,.02],.03),'#3a3444','metal');glo(m,ell(p.at((S(t)*.29,1.33,C(t)*.29)),(.045,.045,.045)),VO);skull(m,p.at((S(t)*.44,.2,C(t)*.44),(0,t,0)),.6)
    m.add(cone(p.at((0,1.2,0)),.2,.16),K3,'metal');glo(m,ell(p.at((0,1.4,0)),(.06,.09,.06)),AR);return m.mesh()
def skytemple():
    m=new('ownSkyTemple',1.6,8400,1,.6);p=m.p
    # a temple on an island that has left the ground
    d=np.maximum(cone(P(p.x,F(.62)-p.y,p.z),.5,.52),0*p.x-1)-F(.03)*m.ridge(.16,4);m.add(np.maximum(d,p.y-F(.62)),'#8a7f6c','rock',0,rough=.02,rs=.07);m.add(cyl(p.at((0,.62,0)),.49,.03,.015),'#6f8a4a','leaf',0,rough=.012)
    m.add(octo(p.at((0,.64,0)),.38,.35,.06),MA,'masonry',0,rough=.004);r=p.ring(6);m.add(rnd(r.at((0,.7,.28)),.036,.03,.36),'#e0d6bc','masonry');m.add(box(r.at((0,1.06,.28)),(.05,.02,.045),.008),MA,'masonry')
    m.add(octo(p.at((0,1.08,0)),.35,.35,.05,6),MA,'masonry');q=p.at((0,1.12,0));m.add(np.maximum(ell(q,(.31,.24,.31)),-q.y),GO,'gold',0,rough=.003);m.add(ell(p.at((0,1.38,0)),(.03,.07,.03)),GO,'gold')
    glo(m,ell(p.at((0,.88,0)),(.09,.13,.09)),SUN,1,.2)
    for i,t in around(4,.5):blk(m,p.at((S(t)*.5,.14+.07*(i%2),C(t)*.5),(t,i,.4)),(.055,.045,.05),'#8a7f6c',i)
    for i,t in around(3,.2):glo(m,path(p,[(S(t+k*.35)*(.3-.03*k),.32-.08*k,C(t+k*.35)*(.3-.03*k)) for k in range(5)],[.006,.012,.012,.01,.003],.01),'#b8fff0',.8)
    for i,t in around(3,1.1):m.add(path(p,[(S(t)*.44,.6,C(t)*.44),(S(t)*.5,.45,C(t)*.5),(S(t+.1)*.48,.3,C(t+.1)*.48)],[.025,.018,.006],.02),'#5a7a3a','leaf',.01)
    return m.mesh()
def archangelbattery():
    m=new('ownArchangelBattery',1.75,9000,1,.66);p=m.p;foot(m,p,MA,MB,.52,8,GO)
    m.add(octo(p.at((0,.15,-.06)),.28,.22,.34),MA,'masonry',0,rough=.005);m.add(torus(p.at((0,.48,-.06)),.22,.02),GO,'gold')
    angel(m,p.at((0,.48,-.08)),.95,L=.7,blade=0)
    glo(m,torus(p.at((0,1.52,-.08),(.2,0,0)),.12,.014),'#fff0b0')
    for i in range(5):
        a=(i-2)*.42;q=p.at((S(a)*.36,.3,C(a)*.36-.02),(1.12,a,0));tube(q,.052,.046,.34,.014,m,ST,'metal',SUN,(.05,.28));m.add(cap(p,(S(a)*.32,.12,C(a)*.32),(S(a)*.36,.3,C(a)*.36),.03),IR,'metal')
    spear(m,p,(.24,.5,.1),(.24,1.35,.06),'#f0e4bc');return m.mesh()
def embercyclone():
    m=new('ownEmberCyclone',1.65,8400,1,.58);p=m.p;foot(m,p,D2,D1,.5);r=p.ring(3,.3)
    m.add(path(r,[(0,.1,.42),(0,.5,.5),(0,.95,.46)],[.06,.045,.015],.03),'#4a3a54','metal');glo(m,ell(r.at((0,.98,.45)),(.035,.05,.035)),AR)
    for k in range(3):
        pts=helix(.09,.18,1.5,1.7,34,.4,k*2*PI/3);m.add(path(p,pts,list(np.linspace(.045,.075,34)),.03),['#c8481a','#e87a20','#8a2a1a'][k],'cloth',.02);glo(m,path(p,helix(.1,.2,1.52,1.7,34,.43,k*2*PI/3+.45),list(np.linspace(.016,.026,34)),.01),['#ffb040','#ff7a1a','#ffe090'][k],1,.3)
    glo(m,path(p,[(0,.16,0),(0,.8,0),(0,1.3,0)],[.07,.1,.03],.05),FI,1,.5)
    for i,(t,y) in enumerate(((.4,.7),(2.2,1.0),(4.1,1.3),(5.2,.5))):R=.2+.24*(y-.2);blk(m,p.at((S(t)*R*1.2,y,C(t)*R*1.2),(t,y,1)),(.045,.04,.035),D3,i)
    glo(m,torus(p.at((0,.17,0)),.3,.016),FI);return m.mesh()
def steamtempest():
    m=new('ownSteamTempest',1.6,8400,1,.6);p=m.p;foot(m,p,'#5a5650','#403e3c',.54)
    m.add(lathe(p,[(.15,.27),(.24,.31),(.52,.31),(.64,.22),(.7,.13)]),'#a8653a','metal',0,rough=.003)
    for y in(.24,.52):m.add(torus(p.at((0,y,0)),.31,.02),BR,'gold')
    # three vanes of a weather machine: fire, ice, wind
    w=p.at((0,1.0,0));m.add(rnd(p.at((0,.68,0)),.06,.05,.34),IR,'metal');m.add(ell(w,(.1,.1,.1)),BR,'gold')
    for i,t in around(3,.52):
        q=(S(t)*.36,1.02,C(t)*.36);m.add(cap(p,(0,1.0,0),q,.022),IR,'metal');m.add(torus(p.at(q,(PI/2,0,0)),.13,.015),BR,'gold')
        if i==0:flame(m,p,(q[0],.93,q[2]),.75);glo(m,ell(p.at(q),(.07,.07,.07)),FI)
        elif i==1:
            m.add(ell(p.at(q),(.07,.07,.07)),I3,'ice')
            for k in range(6):m.add(cap(p.at(q,(0,0,k*PI/3)),(0,0,0),(0,.12,0),.016,.004),'#d8f4ff','ice')
        else:
            for k in range(3):glo(m,torus(p.at((q[0],q[1]-.06+.06*k,q[2]),(.2,0,.1*k)),.045+.03*k,.011),'#a8fff0')
    m.add(cap(p,(0,1.05,0),(0,1.42,0),.014),IR,'metal');m.add(box(p.at((0,1.42,0),(0,.6,0)),(.006,.05,.16),.004),GO,'gold');m.add(cone(p.at((.1,1.42,.14),(PI/2,.6,0)),.05,.1),GO,'gold')
    for i,t in around(3,1.57):m.add(path(p,[(S(t)*.28,.4,C(t)*.28),(S(t)*.44,.42,C(t)*.44),(S(t)*.46,.7,C(t)*.46)],[.045,.045,.05],.03),IR,'metal');m.add(torus(p.at((S(t)*.46,.72,C(t)*.46)),.05,.016),BR,'gold');glo(m,cyl(p.at((S(t)*.46,.71,C(t)*.46)),.04,.01),'#e8f6ff',.6)
    g=p.at((0,.38,.31),(PI/2,0,0));m.add(torus(g,.085,.018),BR,'gold');m.add(cyl(g,.075,.02),'#e8e0cc','plain');m.add(cap(p,(0,.38,.335),(.045,.42,.335),.008),RD,'plain');return m.mesh()
def archangel():
    m=new('ownAngel',1.6,8000,1,.66);angel(m,m.p,1.3,L=.6);return m.mesh()
PU_,PD_='#5d4d80','#443862'
ALL=[dawnfrost,glacierbreaker,citadel,nervestorm,starcaller,chalice,thunderforge,plasmaheart,railoracle,twilightjudge,bellmartyrs,soulreactor,skytemple,archangelbattery,embercyclone,steamtempest,archangel]
