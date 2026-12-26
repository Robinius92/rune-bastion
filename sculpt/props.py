from lib import *
from towers import sq,merlons,box,rnd
from foes import pair,limb,eyes
def soldier():
    m=Model('soldier',(-.5,-.02,-.36),(.5,1.16,.62),.0072,5400,71,pair((.09,.42,0),0,.3,0)+pair((.19,.7,0),0,.4,np.pi));q=m.p.mir();p=m.p;st,dk,rd='#a7afba','#59616c','#8a2622'
    limb(m,q,[(.085,.43,-.01),(.1,.24,.03),(.1,.09,-.01)],[.068,.054,.04],'#3f4450','cloth',1,rough=.004);m.add(path(q,[(.1,.27,.035),(.1,.1,.0)],[.056,.046],.02),st,'metal',.004,1);m.add(ell(q.at((.1,.27,.06)),(.045,.05,.04)),st,'metal',.01,1);m.add(ell(q.at((.102,.045,.045)),(.05,.045,.09)),dk,'metal',.01,1)
    # surcoat over a breastplate
    m.add(smin(ell(p.at((0,.5,0)),(.14,.12,.11)),ell(p.at((0,.64,.01)),(.17,.13,.125)),.07),st,'metal',.01,rough=.002)
    sk=np.maximum(np.abs(cone(p.at((0,.24,0)),.24,.62))-F(.012)-F(.006)*np.sin(np.arctan2(p.x,p.z)*F(12)),np.abs(p.y-F(.38))-F(.13));m.add(sk,rd,'cloth',0,rough=.004);m.add(np.maximum(box(p.at((0,.6,.06),(-.05,0,0)),(.085,.14,.085),.02),0*p.x-1),rd,'cloth',.006,rough=.003);m.add(box(p.at((0,.62,.146)),(.012,.07,.006),.003),'#e0b65a','gold');m.add(box(p.at((0,.64,.146)),(.042,.012,.006),.003),'#e0b65a','gold')
    m.add(torus(p.at((0,.475,0)),.142,.02),'#2b1c13','hide');m.add(box(p.at((0,.475,.15)),(.03,.026,.01),.004),'#e0b65a','gold')
    m.add(np.maximum(ell(q.at((.19,.735,0),(0,0,-.4)),(.095,.07,.1)),-(q.y-F(.69))),st,'metal',0,3);m.add(torus(q.at((.195,.705,0),(0,0,-.4)),.088,.009),'#e0b65a','gold',0,3)
    limb(m,q,[(.2,.69,0),(.25,.55,.03),(.23,.49,.17)],[.052,.046,.04],st,'metal',3);m.add(ell(q.at((.228,.485,.2)),(.04,.04,.044)),dk,'metal',.01,3)
    # helm: visor slit, brim, plume
    m.add(cap(p,(0,.74,0),(0,.82,.01),.06),dk,'metal',.01);m.add(ell(p.at((0,.9,.02)),(.1,.115,.11)),st,'metal',.01);m.add(np.maximum(ell(p.at((0,.87,.03)),(.108,.1,.12)),p.y-F(.9)),dk,'metal',.004);m.cut(box(p.at((0,.905,.13)),(.07,.011,.05),.004),k=.004);m.add(box(p.at((0,.905,.085)),(.06,.012,.01)),'#ffd98a','plain',0,0,.5,vary=0);m.add(box(p.at((0,.86,.145)),(.008,.05,.012),.003),'#e0b65a','gold')
    m.add(torus(p.at((0,.93,.015)),.108,.01),'#e0b65a','gold');m.add(path(p,[(0,1.0,.03),(0,1.09,-.03),(0,1.06,-.13),(0,.95,-.18)],[.022,.042,.036,.008],.03),'#b0302a','leaf',.004,rough=.01,rs=.03)
    # tower shield and spear
    sh=p.at((-.24,.5,.27),(.06,-.12,0));d=np.maximum(np.maximum(np.abs(np.hypot(sh.x,sh.z+F(.3))-F(.3))-F(.014),-sh.z-F(.2)),np.maximum(np.abs(sh.x)-F(.15),np.maximum(sh.y-F(.24),-(sh.y+F(.3)-np.abs(sh.x)*F(.7)))));m.add(d,rd,'wood',0,4,rough=.002);rim=np.maximum(np.maximum(np.abs(np.hypot(sh.x,sh.z+F(.3))-F(.3))-F(.02),-sh.z-F(.2)),np.abs(np.maximum(np.abs(sh.x)-F(.15),np.maximum(sh.y-F(.24),-(sh.y+F(.3)-np.abs(sh.x)*F(.7)))))-F(.014));m.add(rim,st,'metal',0,4);m.add(ell(sh.at((0,0,.01)),(.045,.045,.035)),'#e0b65a','gold',0,4)
    s=p.at((.235,.49,.2),(.95,0,0));m.add(cap(s,(0,-.3,0),(0,.34,0),.013),'#6a4527','wood',0,3);m.add(np.maximum(cone(s.at((0,.33,0)),.04,.15),np.abs(s.x)-F(.014)),'#dfe5ec','metal',0,3)
    return m.mesh()
def rampart():
    m=Model('rampart',(-.66,-.04,-.36),(.66,.98,.36),.0105,7200,72);p=m.p;q=p.mir();s,d='#8d8577','#6b6458'
    m.add(box(p.at((0,.05,0)),(.6,.09,.29),.02),d,'rock',0,rough=.012,rs=.08);w=F(.2)-F(.05)*np.clip(p.y/F(.7),0,1)
    m.add(np.maximum(np.maximum(np.abs(p.x)-F(.56),np.abs(p.z)-w),np.abs(p.y-F(.35))-F(.35)),s,'masonry',.01,rough=.006,rs=.08);m.add(box(p.at((0,.69,0)),(.58,.035,.205),.01),d,'rock',0,rough=.004)
    for x in(-.44,-.147,.147,.44):
        for z in(-.17,.17):m.add(box(p.at((x,.79,z)),(.085,.08,.035),.012),s,'masonry',0,rough=.005,rs=.04)
    for x in(.52,):m.add(sq(q.at((x,0,0)),.17,.14,.84),d,'masonry',0,rough=.006,rs=.08);m.add(box(q.at((x,.86,0)),(.15,.03,.15),.01),s,'rock',0,rough=.004);m.add(cone(q.at((x,.88,0)),.05,.09),s,'rock')
    for y in(.24,.46):
        for z in(-1,1):m.add(box(p.at((0,y,z*.19),(-z*.07,0,0)),(.4,.022,.012),.004),'#454b54','metal')
    for i,x in enumerate((-.3,-.1,.1,.3)):
        for z in(-1,1):m.add(cap(p,(x,.16,z*.19),(x*1.05,.44,z*.335),.022,.004),'#6a4527','wood',.004)
    g=m.rng
    for i in range(9):x,z=g.uniform(-.55,.55),g.choice([-1,1])*g.uniform(.24,.31);m.add(ell(p.at((x,.03,z)),(.06,.045,.05)),d,'rock',.01,rough=.012,rs=.05)
    return m.mesh()
ALL=[soldier,rampart]
