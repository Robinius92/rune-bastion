from lib import *
from towers import sq,octo,rnd,slit,door,crys,new
import sites,functools
WA='#5fc3dd'
def water(b):
    m=new('waterB' if b else 'waterA',1.42 if b else 1.3,8600 if b else 6600,31);p=m.p;s,d,au='#5f7f8e','#465e6c','#c29a52'
    m.add(rnd(p,.41,.39,.09),d,'rock',0,rough=.012,rs=.07);m.add(rnd(p.at((0,.08,0)),.36,.34,.1),s,'masonry',0,rough=.004);m.add(np.maximum(rnd(p.at((0,.17,0)),.38,.385,.06),-rnd(p.at((0,.19,0)),.33,.33,.06)),s,'rock',.004,rough=.004);m.add(cyl(p.at((0,.205,0)),.335,.012),WA,'ice',0,rough=.012,rs=.05)
    m.add(rnd(p.at((0,.18,0)),.17,.11,.36),s,'masonry',.02,rough=.004);r=p.ring(4,np.pi/4)
    # fish spouts
    m.add(path(r,[(0,.24,.15),(0,.36,.2),(0,.44,.27),(0,.42,.33)],[.05,.055,.045,.03],.03),'#3f8f9a','metal',.01,rough=.003);m.add(np.maximum(ell(r.at((0,.46,.21),(.5,0,0)),(.012,.09,.05)),0*p.x-1),'#3f8f9a','metal',.006);m.add(path(r,[(0,.41,.345),(0,.36,.37),(0,.22,.375)],[.014,.013,.02],.02),'#a8ecff','plain',.0,0,.5,vary=.1)
    for x in(-.03,.03):m.add(ell(r.at((x,.455,.29)),(.012,.012,.012)),'#ffe6a0','plain',0,0,1,vary=0)
    def bowl(y,R,h):
        e=ell(p.at((0,y+h,0)),(R,h,R));fl=F(.012)*np.abs(np.cos(np.arctan2(p.x,p.z)*F(8)));m.add(np.maximum(np.maximum(e-fl,-ell(p.at((0,y+h+.01,0)),(R-.035,h-.03,R-.035))),p.y-F(y+h)),s,'rock',.01,rough=.003);m.add(torus(p.at((0,y+h,0)),R-.01,.014),au,'gold');m.add(cyl(p.at((0,y+h-.014,0)),R-.03,.01),WA,'ice',0,rough=.008,rs=.05)
        k=p.ring(8,np.pi/8);m.add(path(k,[(0,y+h,R-.02),(0,y+h-.02,R+.02),(0,y+h-.16,R+.03)],[.016,.014,.005],.02),'#a8ecff','plain',0,0,.45,vary=.1)
    bowl(.5,.27,.12);m.add(rnd(p.at((0,.6,0)),.08,.06,.26),s,'masonry',.01,rough=.003);bowl(.82,.18,.09)
    a=np.arctan2(p.x,p.z)
    m.add(ell(p.at((0,1.06 if not b else 1.1,0)),(.115,.13,.115))-F(.01)*np.sin(a*F(3)+p.y*F(40)),'#7fe0ff','ice',.0);m.add(ell(p.at((0,1.06 if not b else 1.1,0)),(.07,.08,.07)),'#dffaff','plain',0,0,1,vary=0)
    for i in range(7 if b else 5):t=(i%4)*np.pi/2+(.24 if i<4 else -.22);c=['#d9705c','#e0a05a','#c25a7a'][i%3];x,z=np.sin(t)*.4,np.cos(t)*.4;m.add(path(p,[(x,.03,z),(x*1.05,.13,z*1.05),(x*1.12,.2,z*.98)],[.026,.018,.008],.02),c,'plain',.004,rough=.006,rs=.03);m.add(path(p,[(x*1.04,.1,z*1.04),(x*.96,.19,z*1.1)],[.015,.006],.02),c,'plain',.004)
    if b:
        u=p.ring(4);m.add(rnd(u.at((0,.02,.4)),.055,.04,.42),d,'masonry',0,rough=.004);m.add(ell(u.at((0,.48,.4)),(.055,.055,.055)),'#7fe0ff','plain',.004,0,.8,vary=.1);m.add(torus(u.at((0,.435,.4)),.045,.012),au,'gold')
        m.add(path(p.ring(3),[(0,.98,.05),(0,1.05,.17),(0,1.2,.2),(0,1.33,.1)],[.02,.022,.016,.004],.03),'#cfe6ea','plain',.004)
    return m.mesh()
def roof(m,p,y,R,h,c='#3f9468'):
    """swept pagoda roof on a square plan"""
    ax,az=np.abs(p.x),np.abs(p.z);q=np.maximum(ax,az);lo=np.minimum(ax,az);t=np.clip((p.y-F(y))/F(h),0,1);w=F(R)*(1-t)**F(1.55)*F(.86)+F(.09)
    lift=F(.075)*(lo/F(R))**3*(q/F(R))**2;yy=p.y-F(y)-lift
    d=np.maximum((q-w)*F(.62),np.abs(yy-F(h/2))-F(h/2));m.add(d+F(.005)*np.cos(lo*F(95)),c,'roof',.0,rough=.002)
    m.add(np.maximum(np.maximum((q-F(R*.86+.1)),-(q-F(R*.86+.06))),np.abs(yy-F(.004))-F(.013)),'#cf9f45','gold')
    k=P(ax,p.y,az);m.add(path(k,[(R*.8,y+.05,R*.8),(R*.92,y+.09,R*.92),(R*1.0,y+.16,R*1.0)],[.02,.016,.005],.02),'#cf9f45','gold',.004)
def jade(b):
    m=new('jadeB' if b else 'jadeA',1.58 if b else 1.42,8800 if b else 6800,33);p=m.p;st,rd,au,jd='#8f9a8e','#8f2f28','#cf9f45','#4fb07c'
    m.add(sq(p,.41,.39,.08),'#6f7a70','masonry',0,rough=.005);m.add(sq(p.at((0,.08,0)),.35,.34,.06),st,'rock',0,rough=.004);k=P(np.abs(p.x),p.y,np.abs(p.z))
    def storey(y,w,h,R,rh):
        m.add(sq(p.at((0,y,0)),w-.03,w-.03,h),'#d8c9a4','plain',0,rough=.002);m.add(rnd(k.at((w-.02,y,w-.02)),.024,.022,h),rd,'wood');m.add(box(p.at((0,y+h-.012,0)),(w+.02,.016,w+.02),.004),rd,'wood')
        for a in range(4):
            u=p.at((0,0,0),(0,a*np.pi/2,0));slit(m,u.at((0,y+h*.5,w-.032)),w*.32,h*.24,'#ffd27a',.03,.8)
            for x in(-w*.55,w*.55):m.add(box(u.at((x,y+h*.45,w-.024)),(.008,h*.42,.008),.002),rd,'wood')
        roof(m,p,y+h,R,rh)
    storey(.13,.27,.25,.4,.17);storey(.52,.2,.18,.31,.14)
    if b:storey(.82,.145,.14,.24,.12);top=1.07
    else:top=.83
    m.add(cap(p,(0,top,0),(0,top+.12,0),.026),au,'gold',.01);m.add(torus(p.at((0,top+.08,0)),.04,.012),au,'gold');m.add(ell(p.at((0,top+.23,0)),(.085,.1,.085)),jd,'ice',.0);m.add(ell(p.at((0,top+.23,0)),(.055,.065,.055)),'#b8ffd0','plain',0,0,1,vary=0);m.add(cone(p.at((0,top+.31,0)),.022,.13),au,'gold')
    # guardian lions
    q=p.mir();x,z=.27,.37;m.add(box(q.at((x,.1,z)),(.06,.05,.055),.008),'#6f7a70','rock');m.add(ell(q.at((x,.2,z-.01)),(.045,.06,.05)),jd,'rock',.02,rough=.004);m.add(ell(q.at((x,.285,z+.015)),(.045,.042,.045)),jd,'rock',.015,rough=.008,rs=.02);m.add(cap(q,(x,.2,z+.03),(x,.14,z+.045),.018),jd,'rock',.01)
    m.add(box(p.at((0,.09,.38)),(.09,.03,.05),.006),st,'rock');m.add(box(p.at((0,.06,.43)),(.11,.03,.05),.006),st,'rock')
    if b:
        for a in range(4):u=k.at((.335,0,.335));
        m.add(cap(u,(0,.45,0),(0,.4,0),.006),au,'gold');m.add(ell(u.at((0,.36,0)),(.034,.042,.034)),'#ff7a4a','plain',0,0,.9,vary=.1)
        t=np.linspace(0,1,22);R=.31;m.add(path(p,[(float(np.sin(v*9)*R*(1-.35*v)),float(.2+.95*v),float(np.cos(v*9)*R*(1-.35*v))) for v in t],[float(.034*(1-.55*abs(v-.35))) for v in t],.02),jd,'metal',.004,rough=.003,rs=.02)
    return m.mesh()
g,jd,rw,gd,st,wt,rk='#cf9f45','#4fb07c','#8f2f28','#d2a850','#8a9088',WA,'#6d7a80'
def pool(r=.8,y=.2,rim=st):return [['stone','tube',0,.16,0,r,.12,r,rim,{}],['ice','orb',0,.215,0,r*.86,.04,r*.86,wt,{}]]
N={
'Geyser':pool(.78)+[['stone','rock',np.cos(i*.785)*.36,.2,np.sin(i*.785)*.36,.24,.2+.07*(i%3),.22,rk,{'ry':i}] for i in range(8)]+[['ice','tower',0,.56,0,.24,.74,.24,'#8fe0f2',{}],['glow','orb',0,.98,0,.13,.26,.13,'#d8fbff',{'k':1.2}]]+[['ice','claw',np.cos(i*1.05)*.03,.72+.04*(i%2),np.sin(i*1.05)*.03,.52,.34,.3,'#a8e8f6',{'ry':-i*1.05,'ord':'YXZ'}] for i in range(6)]+[['ice','orb',np.cos(i*1.05+.3)*.27,.9-.1*(i%3),np.sin(i*1.05+.3)*.27,.05,.07,.05,'#d8f8ff',{}] for i in range(6)],
'Weir':[['stone','box',0,.35,-.06,.86,.46,.2,'#7d8790',{}]]+[['stone','box',x,.44,-.06,.14,.66,.28,'#69737c',{}] for x in(-.36,0,.36)]+[['stone','cone',x,.83,-.06,.2,.14,.32,'#3f6b86',{}] for x in(-.36,0,.36)]+[['ice','box',x,.34,.06,.2,.44,.05,wt,{'rx':-.12}] for x in(-.18,.18)]+[['glow','box',x,.5,.07,.18,.05,.03,'#c8f6ff',{'k':1.4}] for x in(-.18,.18)]+[['ice','orb',0,.14,.28,.84,.1,.36,wt,{}]]+[['stone','rock',x,.17,.4,.16,.12,.14,rk,{'ry':x*9}] for x in(-.34,-.1,.2,.36)]+[['metal','ring',.36,.62,.16,.2,.2,.8,g,{}],['stone','tube',.36,.62,.1,.03,.2,.03,'#5a3c28',{'rx':1.57}]],
'Kraken Basin':pool(.84,.2,'#56646e')+[['stone','rock',np.cos(i*1.26+.4)*.4,.2,np.sin(i*1.26+.4)*.4,.18,.2,.18,'#4a565e',{'ry':i}] for i in range(5)]+[['hide','claw',np.cos(i*1.05)*.24,.16,np.sin(i*1.05)*.24,.62,.62+.22*(i%2),.62,['#8a4a72','#743c66'][i%2],{'ry':-i*1.05,'ord':'YXZ'}] for i in range(6)]+[['hide','orb',0,.34,0,.36,.38,.36,'#8a4a72',{}]]+[['glow','orb',x,.4,.155,.07,.06,.04,'#ffe27a',{'k':3}] for x in(-.08,.08)],
'Rainmaker':[['stone','tube',0,.18,0,.56,.12,.56,st,{}],['stone','tube',0,.55,0,.15,.68,.15,'#6e4a30',{}]]+[['metal','ring',0,y,0,.2,.2,.8,g,{'rx':1.57}] for y in(.34,.56,.78)]+[['stone','bowl',0,.86,0,.5,.13,.5,'#5f7f8e',{}],['ice','orb',0,.985,0,.42,.03,.42,wt,{}]]+[['hide','orb',np.cos(i*1.26)*.17,1.24+.05*(i%2),np.sin(i*1.26)*.17,.34,.24,.32,'#b4c6d6',{}] for i in range(5)]+[['hide','orb',0,1.33,0,.36,.26,.36,'#d4e2ee',{}]]+[['glow','box',np.cos(i*1.05)*.17,1.09,np.sin(i*1.05)*.17,.015,.13,.015,'#8fe4ff',{'k':2}] for i in range(6)]+[['stone','tube',.28,.32,.24,.2,.2,.2,'#8f3a2a',{}],['hide','tube',.28,.43,.24,.18,.02,.18,'#ecdcb0',{}]],
'Mirror Lake':pool(.86,.2,'#8f9aa2')+[['metal','ring',0,.68,-.12,.72,.72,1,'#cfd8e0',{}],['ice','orb',0,.68,-.12,.62,.62,.03,'#a8e4f6',{}],['glow','orb',.07,.76,-.1,.2,.26,.02,'#eafcff',{'k':1}]]+[['metal','spike',np.cos(a)*.38,.68+np.sin(a)*.38,-.12,.07,.16,.05,g,{'rz':a-1.57}] for a in(.4,1.57,2.74)]+[['stone','box',x,.3,-.12,.12,.3,.16,'#69737c',{}] for x in(-.3,.3)]+[['hide','orb',x,.235,z,.17,.02,.17,'#4f8f4a',{}] for x,z in((.24,.2),(-.2,.27),(-.3,.08))]+[['stone','shard',.24,.28,.2,.1,.1,.1,'#f0b0c8',{}]],
'Temple Gong':[['stone','box',0,.17,0,.8,.12,.5,st,{}]]+[['stone','tube',x,.6,0,.07,.8,.07,rw,{}] for x in(-.33,.33)]+[['stone','box',0,.95,0,.84,.06,.09,rw,{}],['stone','cone',0,1.07,0,1.0,.17,.42,'#3f9468',{}],['metal','orb',0,1.18,0,.07,.09,.07,gd,{}],['metal','orb',0,.58,0,.5,.5,.06,gd,{}],['metal','ring',0,.58,0,.5,.5,1,'#e0b050',{}],['metal','orb',0,.58,.03,.15,.15,.07,'#e8bc5c',{}]]+[['stone','tube',x,.86,0,.015,.16,.015,'#3c2c20',{}] for x in(-.12,.12)]+[['stone','tube',.27,.42,.28,.03,.44,.03,'#5a3c28',{'rz':.5}],['hide','orb',.16,.62,.28,.1,.1,.1,'#d8c090',{}]],
'Bonsai Garden':[['stone','box',0,.2,0,.72,.18,.56,'#8a5a3c',{}],['leaf','orb',0,.29,0,.62,.08,.46,'#5a7a34',{}],['stone','claw',-.04,.26,0,.5,.44,.34,'#5a3c28',{}],['stone','claw',.06,.42,.02,.4,.36,.3,'#5a3c28',{'ry':2.4,'ord':'YXZ'}]]+[['leaf','orb',x,y,z,w,.17,w*.9,c,{}] for x,y,z,w,c in((.12,.74,0,.36,'#3f8a4a'),(-.2,.82,.06,.38,'#4f9a50'),(0,.96,-.04,.42,'#5fae58'),(.24,.6,.1,.24,'#4f9a50'))]+[['glow','orb',x,y,z,.05,.05,.05,'#ffb8d0',{'k':1}] for x,y,z in((.2,.8,.12),(-.28,.88,.18),(.06,1.03,.12),(-.05,.92,.17),(.3,.66,.18))]+[['stone','box',.28,.36,.2,.1,.16,.1,st,{}],['glow','box',.28,.4,.255,.05,.06,.01,'#ffd27a',{'k':2}],['stone','cone',.28,.48,.2,.18,.08,.18,'#6f7a70',{}],['stone','rock',-.26,.33,.18,.12,.1,.1,'#8a8a80',{}]],
'Scales of Fate':[['stone','tube',0,.17,0,.6,.12,.6,st,{}],['metal','tower',0,.52,0,.16,.62,.16,jd,{}],['metal','orb',0,.86,0,.16,.16,.16,gd,{}],['metal','box',0,.9,0,.86,.035,.05,gd,{'rz':.12}],['metal','spike',0,1.06,0,.07,.24,.07,gd,{}]]+[['metal','tube',s*.4+d*.07,.72+s*.05,e*.05,.01,.3,.01,'#8d8798',{'rz':d*.45,'rx':-e*.3}] for s in(-1,1) for d in(-1,1) for e in(-1,1)]+[['metal','bowl',s*.4,.48+s*.05,0,.34,.1,.34,gd,{}] for s in(-1,1)]+[['glow','orb',.4,.6,0,.16,.14,.16,'#8dffb8',{'k':1.4}],['stone','rock',-.4,.51,0,.15,.13,.14,'#6d6458',{}]]+[['metal','ring',0,.34,0,.24,.24,.8,gd,{'rx':1.57}]],
'Toll Gate':[['stone','box',x,.17,0,.2,.12,.3,st,{}] for x in(-.34,.34)]+[['stone','tube',x,.58,0,.1,.76,.1,rw,{}] for x in(-.34,.34)]+[['stone','box',0,.74,0,.78,.07,.07,rw,{}],['stone','box',0,.94,0,.92,.05,.12,rw,{}],['stone','cone',0,1.05,0,1.16,.17,.36,'#3f9468',{}],['metal','box',0,.84,.05,.24,.13,.02,gd,{}],['metal','box',0,1.14,0,.46,.035,.05,gd,{}]]+[['metal','claw',s*.5,1.0,0,.2,.16,.1,gd,{'ry':0 if s>0 else 3.14,'ord':'YXZ'}] for s in(-1,1)]+[['glow','orb',x,.56,.1,.1,.13,.1,'#ff9a4a',{'k':1.6}] for x in(-.34,.34)]+[['metal','tube',.02+.06*i,.13+.03*(i%3),.26-.03*i,.13,.05,.13,gd,{}] for i in range(-2,4)]+[['stone','box',-.2,.2,.28,.2,.16,.14,'#6e4a30',{}],['metal','box',-.2,.22,.352,.05,.05,.01,gd,{}]],
'Old Master':[['stone','rock',0,.18,0,.8,.24,.76,'#7d8579',{}],['leaf','orb',0,.29,0,.56,.05,.52,'#5a7a34',{}],['hide','orb',0,.37,.06,.52,.17,.36,'#d8cfb8',{}],['hide','orb',0,.55,0,.3,.4,.24,'#d8cfb8',{}],['hide','box',0,.47,.1,.3,.05,.06,rw,{}]]+[['hide','orb',s*.17,.52,.07,.12,.3,.14,'#d8cfb8',{'rx':-.6}] for s in(-1,1)]+[['hide','orb',s*.06,.43,.2,.09,.06,.08,'#c98f6a',{}] for s in(-1,1)]+[['hide','orb',0,.81,.02,.17,.2,.17,'#c98f6a',{}],['hide','orb',0,.7,.1,.1,.22,.06,'#f0ece0',{}],['stone','cone',0,.95,.01,.48,.17,.48,'#c9a860',{}],['metal','orb',0,1.03,.01,.05,.05,.05,gd,{}],['stone','tube',.33,.6,.02,.03,.9,.03,'#5a3c28',{'rz':-.08}],['glow','shard',.37,1.1,.02,.1,.16,.1,'#8dffb8',{'k':2}]]+[['glow','orb',s*.035,.835,.1,.018,.012,.01,'#d8ffe8',{'k':2}] for s in(-1,1)]}
sites.S.update({k:[[*o[:9],dict(o[9])] for o in v] for k,v in N.items()})
ALL=[functools.partial(water,0),functools.partial(water,1),functools.partial(jade,0),functools.partial(jade,1)]+[functools.partial(sites.site,n) for n in N]
