from lib import *
import lib
# bone: pivot xyz, axis 0x 1y 2z, swing, phase, clock (0 = steps, else own rhythm), mirrored pair
def pair(p,ax,amp,ph,ck=0,flip=False):
    a=(p[0],p[1],p[2],ax,amp,ph,ck,True);b=(-p[0],p[1],p[2],ax,-amp if flip else amp,ph+(0 if flip else np.pi),ck,False);return [a,b]
def limb(m,q,pts,rr,c,layer,bone,k=.03,**kw):m.add(path(q,pts,rr,.03),c,layer,k,bone,**kw)
def eyes(m,q,x,y,z,r,c):m.add(ell(q.at((x,y,z)),(r*1.2,r*.7,r)),c,'plain',0,0,1,vary=0)

def raider():
    m=Model('raider',(-.46,-.02,-.36),(.46,1.06,.5),0.00704,5200,3,pair((.09,.42,0),0,.55,0)+pair((.2,.68,0),0,.45,np.pi));q=m.p.mir();p=m.p
    skin,dark='#73804c','#3a2a1e'
    # legs, boots
    limb(m,q,[(.085,.43,-.01),(.115,.24,.05),(.105,.09,-.01)],[.075,.052,.034],'#4a3b2a','cloth',1,rough=.006)
    m.add(smin(ell(q.at((.108,.045,.045)),(.052,.045,.095)),cyl(q.at((.106,.13,-.004)),.047,.075,.01),.03),'#2e2018','hide',.012,1,rough=.004,rs=.03)
    for y in(.09,.15,.19):m.add(torus(q.at((.107,y,.0),(.1,0,.1)),.046,.009),'#6b5236','hide',0,1)
    # torso leaning forward
    m.add(smin(ell(p.at((0,.47,0)),(.145,.12,.115)),ell(p.at((0,.62,.03),(.25,0,0)),(.18,.14,.125)),.08),'#5b4129','hide',.02,rough=.007,rs=.05)
    m.add(np.maximum(cone(p.at((0,.3,0)),.2,.32,.1),-cone(p.at((0,.28,0)),.175,.32,.1))-F(.004)*np.sin(np.arctan2(p.x,p.z)*F(17)),'#4d2f20','cloth',.01,rough=.012,rs=.04)
    m.add(torus(p.at((0,.47,.005),(.06,0,0)),.137,.02),'#241811','hide',.0);m.add(box(p.at((0,.468,.148)),(.032,.028,.012)),'#b98f4b','gold')
    m.add(cap(p,(-.15,.7,.09),(.12,.49,.135),0.01440),'#2a1c13','hide',0);m.add(box(p.at((.15,.44,.05),(0,.9,0)),(.04,.045,.03),.012),'#6b4a2c','hide',.004)
    # studded shoulder pads
    m.add(np.maximum(ell(q.at((.195,.71,.02),(0,0,-.5)),(.1,.062,.1)),-(q.y-F(.675))),'#59606b','metal',0,3,rough=.004,rs=.03)
    for a in(-.05,.02,.09):m.add(cone(q.at((.215,.752,a-.01),(0,0,-.45)),.014,.045),'#a9b0bb','metal',.004,3)
    # arms
    limb(m,q,[(.2,.68,.01),(.255,.54,.03),(.25,.46,.17)],[.058,.046,.036],skin,'hide',3,rough=.004,rs=.03)
    m.add(cap(q,(.253,.52,.06),(.25,.468,.15),0.04160,.045),'#4a3423','hide',.004,3);m.add(ell(q.at((.25,.45,.205)),(.036,.038,.042)),skin,'hide',.01,3)
    # head: long jaw, hooked nose, wide ears, hood
    m.add(ell(p.at((0,.83,.1)),(.098,.105,.105)),skin,'hide',.04);m.add(ell(p.at((0,.775,.15)),(.07,.05,.075)),skin,'hide',.04)
    m.add(cap(p,(0,.84,.2),(0,.79,.262),0.01920,.016),'#7d8852','hide',.03);m.add(cap(q,(.02,.862,.19),(.075,.872,.165),0.01680,.014),skin,'hide',.02)
    limb(m,q,[(.085,.84,.08),(.2,.875,.03),(.29,.925,-.03)],[.034,.028,.006],'#7f8a58','hide',0);m.cut(ell(q.at((.18,.875,.062),(0,.5,.3)),(.075,.018,.022)),k=.01)
    m.cut(box(p.at((0,.765,.215)),(.05,.007,.03),.004),k=.006);eyes(m,q,.043,.843,.186,.017,'#ffc53a')
    for x in(.028,.05):m.add(cone(q.at((x,.757,.205)),.008,.036),'#e8dcb8','plain')
    hood=smin(ell(p.at((0,.86,.055)),(.128,.135,.135)),cap(p,(0,.92,.0),(0,.95,-.13),0.07200,.02),.05);hood=np.maximum(hood,-ell(p.at((0,.82,.165)),(.1,.135,.14)))
    m.add(hood,'#4a3322','cloth',0,rough=.008,rs=.05);m.add(smax(ell(p.at((0,.745,.02)),(.19,.075,.15)),-ell(p.at((0,.73,.03)),(.12,.1,.1)),.02),'#4a3322','cloth',.02,rough=.012,rs=.05)
    # notched blade
    bl=box(p.at((.25,.56,.4),(1.05,0,0)),(.007,.2,.034),.004);bl=np.maximum(bl,-cyl(p.at((.25,.59,.36),(0,0,np.pi/2)),.022,.05,0));m.add(bl,'#b4bcc6','metal',0,3)
    m.add(cap(p,(.25,.435,.15),(.25,.49,.24),0.01280),'#5a3b22','wood',0,3);m.add(cap(p,(.25,.44,.255),(.25,.54,.2),0.01200),'#8b6b3a','gold',0,3)
    return m.mesh()

def brute():
    m=Model('brute',(-.62,-.02,-.4),(.6,1.2,.56),0.00832,6400,5,pair((.12,.42,0),0,.45,0)+pair((.28,.76,0),0,.25,np.pi));q=m.p.mir();p=m.p
    st,ed='#707987','#a8a18f'
    limb(m,q,[(.12,.44,0),(.145,.25,.035),(.14,.08,-.01)],[.105,.075,.055],'#33353c','metal',1,rough=.004)
    m.add(cap(q,(.145,.24,.045),(.14,.08,.012),0.06160,.066),st,'metal',.004,1);m.add(ell(q.at((.145,.275,.095)),(.052,.056,.034)),'#8b94a2','metal',.006,1)
    m.add(np.maximum(ell(q.at((.142,.05,.055)),(.077,.075,.135)),-q.y),'#525965','metal',0,1);m.add(cap(q,(.12,.42,.02),(.14,.31,.055),0.09200,.09),'#5b6370','metal',0,1)
    # cuirass with raised ridge, faulds, mail skirt
    b=smin(ell(p.at((0,.73,.01)),(.25,.185,.185)),ell(p.at((0,.54,0)),(.185,.14,.15)),.09);m.add(b-F(.01)*np.exp(-(p.x/F(.022))**2)*(p.z>0),st,'metal',0,rough=.003,rs=.05)
    m.add(np.abs(b-F(.012))-F(.008)+np.maximum(np.abs(np.abs(p.y-F(.7))-F(.115))-F(.012),0),ed,'gold',0)
    for i,(y,r) in enumerate([(.485,.2),(.435,.215),(.385,.228)]):m.add(np.abs(cone(p.at((0,y-.05,0)),r+.03,.42))-F(.012)+np.maximum(np.abs(p.y-F(y))-F(.03),0),[st,'#646c79',st][i],'metal',0,rough=.002)
    m.add(box(p.at((0,.34,.215),(-.08,0,0)),(.075,.13,.008),.006)-F(.006)*np.sin(p.x*F(80)),'#7d2622','cloth',0);m.add(box(p.at((0,.34,-.215),(.08,0,0)),(.085,.13,.008),.006),'#7d2622','cloth',0)
    # layered pauldrons with rim and spikes
    for i,(y,s) in enumerate([(.88,1),(.835,.92),(.79,.82)]):
        e=ell(q.at((.29+.018*i,y,.005),(0,0,-.55)),(.15*s,.085,.15*s));m.add(np.maximum(np.abs(e)-F(.012),-(q.at((.29+.018*i,y,0),(0,0,-.55)).y)),[ '#7e8795',st,'#646c79'][i],'metal',0,3)
    m.add(ell(q.at((.28,.86,.0)),(.11,.08,.115)),'#4d535e','metal',0,3);
    for z in(-.07,.07):m.add(cone(q.at((.33,.93,z),(z*3,0,-.5)),.024,.12),'#cfc6ac','plain',.006,3)
    limb(m,q,[(.31,.8,0),(.375,.61,.02),(.36,.5,.18)],[.085,.068,.06],'#3b3e46','metal',3)
    m.add(cap(q,(.374,.61,.03),(.362,.515,.16),0.06320,.072),st,'metal',0,3);m.add(ell(q.at((.36,.49,.225)),(.062,.06,.062)),'#4d535e','metal',0,3)
    # bucket helm with visor slit, tusked jaw, horns
    h=smin(cyl(p.at((0,1.0,.05)),.118,.085,.02),ell(p.at((0,1.075,.045)),(.119,.075,.119)),.02);m.add(h,'#7e8795','metal',0,rough=.003,rs=.04)
    m.add(box(p.at((0,1.02,.168)),(.095,.011,.03)),'#0b0a0c','plain',0,vary=0);m.add(box(p.at((0,.98,.17)),(.013,.13,.012)),ed,'gold',.004);m.add(torus(p.at((0,1.055,.05)),.117,.011),ed,'gold',.004)
    m.add(ell(p.at((0,.92,.11)),(.09,.05,.075)),'#6f7a58','hide',.01);m.add(cap(q,(.055,.915,.17),(.07,.985,.2),0.01200,.004),'#eadfc0','plain')
    eyes(m,q,.045,1.02,.173,.014,'#ff5a26');limb(m,q,[(.105,1.06,.04),(.2,1.1,.03),(.225,1.19,.06)],[.034,.027,.004],'#cdbf9c','plain',0,rough=.004,rs=.02)
    # tower shield, left hand
    s=p.at((-.43,.52,.27),(0,-.35,0));sh=smax(box(P(s.x,s.y,s.z+s.x*s.x*F(1.3)),(.18,.29,.017),.012),-(s.y+F(.33)-np.abs(s.x)*F(.55)),.01)
    m.add(sh,'#4e3a2a','wood',0,4);m.add(np.maximum(np.abs(sh)-F(.014),-(np.maximum(np.abs(s.x)-F(.145),np.abs(s.y+F(.02))-F(.25)))),'#8f98a6','metal',0,4)
    m.add(ell(s.at((0,0,.02)),(.07,.07,.055)),'#aeb6c2','metal',.004,4);m.add(np.maximum(box(s.at((0,0,.004)),(.018,.27,.02)),0*s.x-1),'#8f98a6','metal',0,4)
    # double axe, right hand
    m.add(cap(p,(.36,.3,.13),(.36,1.0,.34),0.01520),'#50351f','wood',0,3);a=p.at((.36,.93,.318),(.29,0,0))
    ax=np.maximum(cyl(a.at((0,0,.115),(0,0,np.pi/2)),.13,.017,.008),-cyl(a.at((0,.135,.05),(0,0,np.pi/2)),.075,.05));ax=np.maximum(ax,-cyl(a.at((0,-.135,.05),(0,0,np.pi/2)),.075,.05));ax=np.maximum(ax,-(a.z+F(.01)))
    m.add(ax,'#a9b1bd','metal',0,3);m.add(box(a.at((0,0,0)),(.03,.05,.04)),'#5b6370','metal',.01,3);m.add(cone(a.at((0,0,-.04),(-np.pi/2,0,0)),.028,.12),'#a9b1bd','metal',0,3)
    return m.mesh()

def wingpair(m,q,root,span,c,bonec,bone,s=1,back=.45):
    """a bat wing: arm bone, three fingers, thin skin between them"""
    x0,y0,z0=root;el=(x0+.2*s,y0+.17*s,z0-.03*s);w=(x0+.34*s,y0+.2*s,z0+.1*s)
    tips=[(x0+span,y0+.16*s,z0+.02*s),(x0+span*.9,y0+.08*s,z0-back*.55),(x0+span*.62,y0+.03*s,z0-back*.95),(x0+span*.25,y0-.0*s,z0-back*.8)]
    limb(m,q,[root,el,w],[.045*s,.03*s,.024*s],bonec,'hide',bone)
    # skin: height field over the wing outline
    u,v=q.x,q.z;h=F(y0)+F(.24*s)*np.sin(np.clip((u-F(x0))/F(span),0,1)*F(2.7))*F(.85)+F(.02)*np.cos(u*F(38/s))
    poly=[(x0,z0),(el[0],el[2]),(w[0],w[2]),(tips[0][0],tips[0][2])]
    for a,b in zip(tips,tips[1:]):poly+=[((a[0]+b[0])/2*.93+x0*.07,(a[2]+b[2])/2+.06*s),(b[0],b[2])]
    poly+=[(x0,z0-back*.45)]
    e=None;ins=np.zeros(u.shape[::2],bool);U,V=u[:,0,:],v[:,0,:];ds=np.full(U.shape,9.,F);ins=np.zeros(U.shape,bool)
    for (ax,az),(bx,bz) in zip(poly,poly[1:]+poly[:1]):
        dx,dz=bx-ax,bz-az;t=np.clip(((U-ax)*dx+(V-az)*dz)/(dx*dx+dz*dz),0,1);ds=np.minimum(ds,np.hypot(U-ax-t*dx,V-az-t*dz))
        c1=((az>V)!=(bz>V));ins^=c1&(U<(bx-ax)*(V-az)/((bz-az) if bz!=az else 1e-9)+ax)
    e=np.where(ins,-ds,ds)[:,None,:];m.add(np.maximum(np.abs(m.p.y-h)*F(.85)-F(.0095*max(1,s*.9)),e).astype(F),c,'hide',.012,bone,vary=.2)
    hy=lambda x:y0+.24*s*np.sin(min(1,max(0,(x-x0)/span))*2.7)*.85
    for t in tips:mid=((w[0]+t[0])/2,hy((w[0]+t[0])/2)+.012*s,(w[2]+t[2])/2+.03*s);limb(m,q,[w,mid,(t[0],hy(t[0]),t[2])],[.02*s,.016*s,.006],bonec,'hide',bone)
    m.add(cone(q.at((w[0],w[1],w[2]),(1.2,0,-.3)),.016*s,.09*s),'#d8cdb0','plain',0,bone)

def drake(big=False):
    s=1.45 if big else 1;c,belly,skin=('#46506e','#9a9eb0','#616b90') if big else ('#6e3a30','#b48c68','#8f5140')
    m=Model('storm' if big else 'drake',(-.98*s,-.22*s,-.86*s),(.98*s,.72*s,.7*s),0.01056*s if not big else .0175,7600 if big else 6200,7,pair((.09*s,.3*s,.02*s),2,.55,0,9 if not big else 6,True)+[(0,.2*s,-.25*s,1,.25,0,5,False)]);q=m.p.mir();p=m.p
    b=path(p,[(0,.16*s,-.2*s),(0,.2*s,.02*s),(0,.3*s,.17*s),(0,.42*s,.27*s)],[.09*s,.135*s,.085*s,.058*s],.06*s);m.add(b,c,'hide',.02*s,rough=.008*s,rs=.05*s)
    m.add(path(p,[(0,.115*s,-.16*s),(0,.13*s,.05*s),(0,.25*s,.215*s),(0,.38*s,.31*s)],[.07*s,.1*s,.06*s,.035*s],.05*s)-F(.006*s)*np.sin(p.z*F(70/s)+p.y*F(50/s)),belly,'hide',.02*s)
    m.add(path(p,[(0,.16*s,-.18*s),(0,.13*s,-.42*s),(0,.2*s,-.62*s),(.03*s,.3*s,-.8*s)],[.085*s,.05*s,.028*s,.006*s],.04*s),c,'hide',.03*s,3,rough=.005*s)
    m.add(ell(p.at((.03*s,.31*s,-.8*s),(.75,0,0)),(.07*s,.014*s,.1*s)),skin,'hide',.01,3)
    # skull, open beak-jaw, crest of horns
    m.add(ell(p.at((0,.465*s,.33*s)),(.068*s,.062*s,.09*s)),c,'hide',.03*s);m.add(cap(p,(0,.47*s,.38*s),(0,.435*s,.53*s),0.03760*s,.02*s),c,'hide',.03*s,rough=.004*s,rs=.03);m.add(cap(p,(0,.42*s,.36*s),(0,.365*s,.49*s),0.02560*s,.012*s),belly,'hide',.012*s)
    m.add(cap(p,(0,.43*s,.38*s),(0,.405*s,.47*s),0.01440*s,.008*s),'#7d1c1c','plain',0)
    for i in range(4):m.add(cone(q.at((.022*s,.425*s,(.42+.026*i)*s),(np.pi,0,0)),.006*s,.03*s),'#efe6cd','plain')
    m.add(cap(q,(.03*s,.5*s,.36*s),(.06*s,.49*s,.33*s),0.01600*s,.014*s),skin,'hide',.015*s);eyes(m,q,.052*s,.478*s,.372*s,.014*s,'#ffd23a' if not big else '#fff27a')
    for i,(x,y,z) in enumerate([(.09,.58,.13),(.13,.5,.16),(.045,.62,.2)][:3 if big else 2]):limb(m,q,[(.045*s,.5*s,.3*s),((.045+x)/2*s,(.51+y)/2*s+.01,(.3+z)/2*s),(x*s,y*s,z*s)],[.02*s,.015*s,.003],'#d9cda8' if not big else '#d8b45a','plain' if not big else 'gold',0)
    for i in range(9):
        t=i/8;z=(.26-.68*t)*s;y=np.interp(z/s,[-.42,-.2,.02,.17,.27],[.16,.24,.33,.38,.47])*s;m.add(cone(p.at((0,y-.01,z),(-.7,0,0)),.022*s,(.1-.05*t)*s),skin,'hide',.01*s)
    wingpair(m,q,(.09*s,.29*s,.05*s),.84*s,skin,c,1,s,.52*s)
    limb(m,q,[(.075*s,.12*s,-.08*s),(.1*s,.0,-.02*s),(.085*s,-.09*s,-.1*s)],[.05*s,.028*s,.018*s],c,'hide',0)
    for a in(-.03,0,.03):limb(m,q,[(.085*s,-.09*s,-.1*s),((.085+a)*s,-.14*s,-.06*s),((.085+a*1.4)*s,-.18*s,-.09*s)],[.014*s,.012*s,.003],'#d9cda8','plain',0)
    return m.mesh()

def robe(m,p,top,base,r0,r1,c,seed=0,folds=11,ragged=.12,hollow=True,tint=0):
    a=np.arctan2(p.x,p.z);t=np.clip((p.y-F(base))/F(top-base),0,1);r=F(r1)+(F(r0-r1))*t**F(.7);f=np.sin(a*F(folds)+m.noise(.3,seed)*F(1.5))*(1-t)*F(r1*.09)
    d=(np.hypot(p.x,p.z*F(1.12))-r-f)*F(.8);d=np.maximum(d,p.y-F(top))
    cut=F(base)+F(ragged)*(F(.5)+F(.5)*np.sin(a*F(folds*.73)+1)*np.sin(a*F(folds*1.31)))+F(ragged*.3)*m.noise(.05,seed+3);d=np.maximum(d,(cut-p.y)*F(.6))
    if hollow:d=np.maximum(d,-np.maximum((np.hypot(p.x,p.z)-r+F(.045)),p.y-F(top-.12)))
    m.add(d,c,'cloth',.02,vary=.25,tint=tint)
def claws(m,q,at,s,c,bone,tip='#c9c0d8'):
    x,y,z=at;m.add(ell(q.at(at),(.035*s,.024*s,.045*s)),c,'hide',.02,bone)
    for i in range(4):
        a=(i-1.5)*.022*s;limb(m,q,[(x+a,y,z+.03*s),(x+a*1.6,y+.02*s,z+.09*s),(x+a*1.9,y-.03*s,z+.15*s)],[.012*s,.01*s,.003],c if i else tip,'hide',bone)
def wraith():
    m=Model('wraith',(-.46,-.02,-.4),(.46,1.08,.5),0.00760,5600,11,pair((.17,.68,0),0,.2,0,4)+[(0,.5,-.2,0,.12,0,3,False)]);q=m.p.mir();p=m.p
    robe(m,p,.76,.02,.13,.25,'#39334a',2,ragged=.24)
    m.add(ell(p.at((0,.7,0)),(.18,.1,.13)),'#39334a','cloth',.05,rough=.01);h=smin(ell(p.at((0,.86,.03)),(.125,.15,.14)),cap(p,(0,.94,-.02),(0,.9,-.17),0.06000,.02),.05);m.add(np.maximum(h,-ell(p.at((0,.845,.14)),(.082,.12,.13))),'#2c273a','cloth',.03,rough=.012,rs=.05)
    m.add(ell(p.at((0,.84,.05)),(.07,.095,.07)),'#0c0812','plain',0,vary=0);m.add(ell(p.at((0,.79,.085)),(.045,.05,.045)),'#a79fb0','plain',.01);m.cut(ell(q.at((.018,.8,.13)),(.011,.013,.03)))
    eyes(m,q,.031,.86,.117,.016,'#d79aff')
    m.add(np.maximum(np.abs(ell(p.at((0,.73,0)),(.21,.07,.16)))-F(.012),-p.y+F(.72)),'#6d6286','metal',.01,rough=.005)
    for i in range(5):m.add(torus(p.at((.0,.62-.035*i,.155+.012*i),(np.pi/2 if i%2 else 0,0,np.pi/2 if i%2 else 0)),.022,.007),'#7f7a8c','metal')
    limb(m,q,[(.16,.7,.0),(.26,.6,.08),(.24,.55,.22)],[.06,.066,.085],'#39334a','cloth',1,rough=.01);claws(m,q,(.235,.54,.28),1.15,'#8d84a0',1)
    for i in range(3):limb(m,q,[(.05+.05*i,.66,-.1),(.08+.06*i,.45-.05*i,-.24),(.06+.09*i,.3-.06*i,-.36)],[.04,.03,.004],'#2c273a','cloth',3,rough=.008)
    return m.mesh()

def colossus():
    m=Model('colossus',(-.82,-.02,-.46),(.82,1.36,.56),0.01000,7000,13,pair((.2,.42,0),0,.4,0)+pair((.5,.86,0),0,.35,np.pi));q=m.p.mir();p=m.p
    st,lt,ds='#7b6e5c','#998a72','#5d5346'
    def rk(p0,r,c,bone=0,seed=0,k=.015,rt=(0,0,0)):
        l=p0.at((0,0,0),rt);d=smax(ell(l,r),box(l,(r[0]*.86,r[1]*.86,r[2]*.86),.03),.03);m.add(d-F(.028)*m.ridge(.16,seed)*F(.5),c,'rock',k,bone,rough=.014,rs=.07,seed=seed)
    rk(p.at((0,.86,0)),(.42,.29,.29),st,seed=1);rk(p.at((0,.55,0)),(.27,.18,.21),ds,seed=2);rk(p.at((0,1.16,.13)),(.15,.15,.16),lt,seed=3);rk(p.at((0,1.08,.2)),(.11,.06,.1),st,seed=4)
    rk(q.at((.18,.33,.01)),(.14,.15,.15),st,1,5);rk(q.at((.2,.1,.04)),(.165,.115,.2),lt,1,6)
    rk(q.at((.54,.98,0),(0,0,-.3)),(.23,.2,.23),lt,3,7);rk(q.at((.6,.68,.03)),(.14,.16,.15),ds,3,8);rk(q.at((.62,.4,.1)),(.2,.2,.21),st,3,9)
    for i in range(3):rk(q.at((.53+.09*i,.24,.2)),(.05,.08,.07),lt,3,10+i,.01)
    # molten seams and eyes
    v=np.maximum(np.abs(m.noise(.17,40))*F(.12)-F(.006),np.abs(ell(p.at((0,.84,.0)),(.4,.27,.27)))-F(.05));m.add(np.maximum(v,-(p.z-F(.14))),'#ff8a28','plain',0,0,1,vary=0);m.add(prism(p.at((0,.72,.265)),.06,.13,4,.8,.1),'#ffa040','plain',0,0,1,vary=0)
    m.add(box(p.at((0,1.205,.27)),(.12,.03,.05),.02),ds,'rock',.02,rough=.01);eyes(m,q,.058,1.165,.272,.026,'#ffb43a')
    # moss and iron bands
    m.add(np.maximum(ell(q.at((.54,1.1,0),(0,0,-.3)),(.2,.1,.2))-F(.02)*m.noise(.06,60),-(q.y-F(1.1))),'#5d6b34','leaf',.01,3,rough=.015,rs=.03);m.add(np.maximum(ell(p.at((0,1.08,-.08)),(.3,.1,.2))-F(.03)*m.noise(.07,61),-(p.y-F(1.1))),'#5d6b34','leaf',.01,rough=.015,rs=.03)
    m.add(torus(q.at((.61,.55,.05)),.15,.024),'#4b4238','metal',.0,3)
    return m.mesh()

def spider():
    bn=[]
    for i in range(4):bn+=pair((.16,.3,.2-.13*i),1,.28,i*1.7)
    m=Model('spider',(-.98,-.02,-1.02),(.98,1.02,.62),0.01160,8200,17,bn);q=m.p.mir();p=m.p
    m.add(ell(p.at((0,.5,-.5),(-.25,0,0)),(.35,.32,.44)),'#4a2038','hide',0,rough=.012,rs=.08,vary=.3);m.add(ell(p.at((0,.33,.08)),(.2,.14,.24)),'#5d2a48','hide',.04,rough=.008);m.add(ell(p.at((0,.33,.28)),(.13,.11,.12)),'#6d3352','hide',.03,rough=.006)
    for i in range(5):m.add(ell(q.at((.12+.03*(i%2),.72-.06*abs(i-1.5),-.26-.12*i)),(.05,.04,.055)),'#c9d85a','plain',.006,0,.55,vary=0)
    for i in range(6):m.add(cone(p.at((0,.79-.03*(i-2)**2*.5,-.24-.1*i),(-.5,0,0)),.028,.12),'#2b1220','hide',.02)
    for x,y,z,r in[(.03,.4,.375,.024),(.08,.385,.355,.02),(.035,.345,.395,.014),(.075,.34,.375,.012)]:m.add(ell(q.at((x,y,z)),(r,r,r)),'#ff3a5a','plain',0,0,1,vary=0)
    limb(m,q,[(.055,.28,.36),(.075,.24,.46),(.05,.12,.5)],[.045,.034,.004],'#d9cbb0','plain',0);limb(m,q,[(.1,.28,.32),(.17,.26,.47),(.14,.2,.56)],[.03,.024,.016],'#5d2a48','hide',0)
    for i in range(4):
        a=.95-.62*i;s,c=np.sin(a),np.cos(a);L=[1,.9,.9,1.05][i];z0=.2-.13*i
        pts=[(.15,.32,z0),(.15+.3*c*L,.66,z0+.3*s*L),(.15+.58*c*L,.42,z0+.58*s*L),(.15+.74*c*L,.0,z0+.74*s*L)]
        limb(m,q,pts,[.05,.042,.034,.007],'#38182c','hide',1+2*i,rough=.005,rs=.03)
        for j in(1,2):m.add(ell(q.at(pts[j]),(.052,.048,.052)),'#7a3c5a','hide',.015,1+2*i)
        for t in(.25,.5,.75):
            b=[pts[1][k]+(pts[2][k]-pts[1][k])*t for k in range(3)];m.add(cone(q.at(b,(0,0,-.5)),.012,.075),'#1f0d18','hide',.004,1+2*i)
    return m.mesh()

def knight(name,tris,plate,cloth,trimc,kind):
    """armoured champion: king of frost, twin lord"""
    m=Model(name,(-.62,-.02,-.46),(.72,1.52,.66),0.01000,tris,19,pair((.12,.5,0),0,.42,0)+pair((.29,.92,0),0,.22,np.pi)+[(0,.98,-.16,0,.1,0,2.2,False)]);q=m.p.mir();p=m.p;king=kind=='king';tn=0 if king else 1
    limb(m,q,[(.115,.52,0),(.145,.29,.035),(.14,.09,-.01)],[.1,.07,.055],'#2b2f38','metal',1);m.add(cap(q,(.146,.28,.045),(.14,.09,.01),0.05920,.064),plate,'metal',0,1);m.add(ell(q.at((.146,.32,.09)),(.055,.062,.036)),trimc,'gold',.004,1);m.add(cap(q,(.115,.5,.02),(.142,.37,.05),0.08560,.085),plate,'metal',0,1)
    m.add(np.maximum(ell(q.at((.142,.05,.06)),(.07,.075,.14)),-q.y),plate,'metal',0,1)
    b=smin(ell(p.at((0,.87,.015)),(.235,.185,.17)),ell(p.at((0,.65,0)),(.165,.15,.135)),.09);m.add(b-F(.012)*np.exp(-(p.x/F(.02))**2)*(p.z>0),plate,'metal',0,rough=.003)
    m.add(np.abs(b-F(.012))-F(.008)+np.maximum(np.abs(np.abs(p.y-F(.84))-F(.12))-F(.013),0),trimc,'gold');m.add(ell(p.at((0,.9,.185)),(.045,.05,.022)),'#8fdcff' if king else '#ffffff','plain',.004,0,1,vary=0,tint=tn)
    m.add(torus(p.at((0,.575,0)),.16,.026),'#3a2a20','hide');m.add(ell(p.at((0,.575,.165)),(.042,.042,.02)),trimc,'gold')
    a=np.arctan2(p.x,p.z);sk=np.maximum(np.abs(cone(p.at((0,.2,0)),.29,1.05)-F(.004)-F(.007)*np.sin(a*F(13)))-F(.011),np.maximum(np.abs(p.y-F(.4))-F(.18),F(.1)-np.abs(p.x)*F(1.0)*0-np.abs(p.z)));m.add(sk,cloth,'cloth',0,rough=.006,tint=tn)
    for i,(y,s) in enumerate([(1.03,1),(.98,.9),(.935,.8)]):
        l=q.at((.29+.02*i,y,0),(0,0,-.5));m.add(np.maximum(np.abs(ell(l,(.155*s,.09,.155*s)))-F(.013),-l.y),plate if i%2==0 else trimc,'metal' if i%2==0 else 'gold',0,3)
    m.add(ell(q.at((.28,1.0,.0)),(.11,.08,.11)),'#3a404c','metal',0,3)
    limb(m,q,[(.3,.96,0),(.365,.77,.02),(.36,.68,.19)],[.082,.062,.055],'#2b2f38','metal',3);m.add(cap(q,(.365,.76,.03),(.36,.69,.165),0.05920,.066),plate,'metal',0,3);m.add(ell(q.at((.36,.67,.24)),(.057,.058,.06)),'#3a404c','metal',0,3)
    # cape
    t=np.clip((p.y-F(.1))/F(.95),0,1);u=p.at((0,0,0));zc=F(-.17)-(1-t)**F(1.3)*F(.17)-F(.02)*np.sin(p.x*F(30)+m.noise(.3,5))*(1-t);w=F(.2)+(1-t)*F(.17)
    cp=np.maximum(np.maximum((np.abs(p.z-zc-p.x*p.x*F(.9))-F(.014))*F(.8),np.abs(p.x)-w),np.maximum(p.y-F(1.04),F(.1)+F(.05)*np.sin(p.x*F(23))-p.y));m.add(cp,cloth,'cloth',.01,5,vary=.2,tint=tn)
    if king:
        for i in range(3):m.add(smax(ell(p.at((0,1.07-.035*i,-.02)),(.31+.02*i,.085,.23)),-ell(p.at((0,1.12,.05)),(.12,.14,.12)),.02),'#d9e2e8','leaf',.01,rough=.03,rs=.045,seed=i)
        m.add(ell(p.at((0,1.21,.05)),(.092,.115,.1)),'#9db9c9','hide',.02);m.add(cap(p,(0,1.21,.14),(0,1.18,.165),0.01440,.02),'#a9c4d2','hide',.02);m.add(cap(q,(.02,1.24,.135),(.07,1.245,.115),0.01600,.014),'#8aa6b8','hide',.015)
        be=np.maximum(cone(p.at((0,1.17,.125),(np.pi-.12,0,0)),.085,.3),0*p.x-1)-F(.01)*np.sin(p.x*F(130));m.add(be,'#eef4f7','leaf',.02,rough=.008,rs=.03);eyes(m,q,.038,1.222,.138,.016,'#9af0ff')
        m.add(np.maximum(np.abs(np.hypot(p.x,p.z-F(.045))-F(.103))-F(.012),np.abs(p.y-F(1.285))-F(.022)),trimc,'gold',.004)
        r=p.at((0,1.28,.045)).ring(8);m.add(prism(r.at((0,0,.104),(.12,0,0)),.02,.15,6,.35),'#9adcf5','ice',0)
        for i,(x,y,z,h,rz) in enumerate([(.31,1.05,0,.3,-.5),(.37,1.0,.08,.22,-.8),(.35,1.02,-.09,.24,-.75)]):m.add(prism(q.at((x,y,z),(z*2,0,rz)),.042,h,6,.35,.05),'#7fc8ea','ice',0,3)
        s=p.at((.36,.67,.25),(.42,0,0));bl=np.maximum(prism(s.at((0,.1,0)),.06,.82,4,.5)*F(1),np.abs(s.x)-F(.032));m.add(bl,'#8fd4f2','ice',0,3);m.add(cap(s,(0,-.16,0),(0,.06,0),0.01600),'#33281f','hide',0,3);m.add(box(s.at((0,.08,0)),(.03,.026,.13),.012),trimc,'gold',0,3)
    else:
        h=smin(cyl(p.at((0,1.2,.05)),.1,.09,.02),ell(p.at((0,1.275,.045)),(.102,.08,.108)),.02);m.add(h,trimc,'gold',0,rough=.002);m.add(cap(p,(0,1.12,.12),(0,1.24,.172),0.02800,.02),trimc,'gold',.03)
        m.add(box(p.at((0,1.215,.152)),(.075,.011,.03)),'#ffffff','plain',0,0,1,vary=0,tint=1);m.add(box(p.at((0,1.155,.16)),(.007,.045,.03)),'#120e10','plain',0)
        r=p.at((0,1.31,.045)).ring(7);m.add(prism(r.at((0,-.02,.09),(.2,0,0)),.016,.13,4,.4),'#e0bb62','gold',0);z=p.at((0,1.36,-.03),(-.5,0,0));m.add(ell(z,(.03,.14,.1)),cloth,'leaf',0,5,rough=.02,rs=.03,tint=1)
        s=p.at((.36,.67,.25),(.5,0,0));bl=np.maximum(smax(np.abs(s.x)*F(.95)+np.abs(s.z)*F(.26)-F(.019),np.abs(s.z)-F(.055),.004),np.maximum(s.y-F(.95)+np.abs(s.z)*F(1.6),-s.y));m.add(bl,'#c6ced8','metal',0,3);m.add(np.maximum(np.abs(s.z)-F(.011),np.maximum(np.abs(s.x)-F(.021),np.abs(s.y-F(.45))-F(.33))),'#ffffff','plain',0,3,1,vary=0,tint=1)
        m.add(cap(s,(0,-.17,0),(0,.05,0),0.01600),'#33281f','hide',0,3);m.add(cap(s,(0,.04,-.14),(0,.04,.14),0.01920),trimc,'gold',0,3);m.add(ell(s.at((0,-.19,0)),(.032,.032,.032)),trimc,'gold',0,3)
    return m.mesh()

def reaper():
    m=Model('reaper',(-.7,-.02,-.55),(.7,1.62,.62),0.01080,7000,23,pair((.24,1.0,0),0,.16,0,2.6)+[(0,.8,-.25,0,.1,0,2,False)]);q=m.p.mir();p=m.p
    robe(m,p,1.08,.02,.2,.42,'#26202f',4,13,.3);m.add(ell(p.at((0,1.02,0)),(.27,.13,.18)),'#26202f','cloth',.05,rough=.012)
    h=smin(ell(p.at((0,1.25,.02)),(.175,.2,.19)),cap(p,(0,1.36,-.05),(0,1.3,-.27),0.08000,.02),.06);m.add(np.maximum(h,-ell(p.at((0,1.23,.18)),(.12,.17,.17))),'#1d1925','cloth',.03,rough=.014,rs=.06)
    # skull
    m.add(ell(p.at((0,1.27,.07)),(.1,.108,.115)),'#cfc4a8','plain',0,rough=.004,rs=.03);m.add(ell(p.at((0,1.175,.115)),(.066,.06,.07)),'#cfc4a8','plain',.025);m.cut(ell(q.at((.043,1.262,.18)),(.032,.028,.05)),k=.01);m.cut(cone(p.at((0,1.2,.17)),.018,.045),k=.004)
    for i in range(3):m.add(box(q.at((.009+.018*i,1.16,.183-.008*i)),(.0075,.02,.009),.004),'#ded4ba','plain')
    m.add(ell(q.at((.043,1.258,.142)),(.02,.018,.018)),'#6affc8','plain',0,0,1,vary=0)
    limb(m,q,[(.09,1.36,.05),(.24,1.42,.03),(.33,1.56,.1)],[.045,.034,.005],'#3a2f2a','plain',0,rough=.008,rs=.03)
    # bone collar, ribs, chains
    r=p.at((0,1.08,0)).ring(11,.28);m.add(cone(r.at((0,-.02,.2),(.75,0,0)),.026,.2),'#b9ad90','plain',.01)
    for i in range(5):m.add(np.maximum(np.abs(torus(p.at((0,.98-.055*i,.02),(.25,0,0)),.185-.012*i,.016)),-(p.z-F(.03))),'#b9ad90','plain',.004)
    m.add(cap(p,(0,1.02,.2),(0,.72,.19),0.01600),'#b9ad90','plain',.01);m.add(ell(p.at((0,.62,.25)),(.05,.06,.04)),'#6affc8','plain',0,0,1,vary=0);m.add(torus(p.at((0,.62,.26),(np.pi/2,0,0)),.066,.016),'#6f6a78','metal')
    limb(m,q,[(.24,1.0,0),(.4,.86,.08),(.38,.8,.3)],[.09,.1,.125],'#26202f','cloth',1,rough=.012);claws(m,q,(.37,.79,.38),1.7,'#c4b99c',1,'#c4b99c')
    for i in range(3):limb(m,q,[(.07+.07*i,.95,-.15),(.12+.08*i,.6-.05*i,-.34),(.08+.13*i,.36-.07*i,-.5)],[.055,.04,.004],'#1d1925','cloth',3,rough=.01)
    return m.mesh()

def minotaur():
    m=Model('minotaur',(-.74,-.02,-.5),(.86,1.62,.72),0.01104,7600,29,pair((.15,.55,0),0,.42,0)+pair((.36,1.02,0),0,.2,np.pi));q=m.p.mir();p=m.p;s='#7a4a38';d='#4a2c22'
    limb(m,q,[(.14,.58,0),(.2,.38,.1),(.18,.2,-.06),(.18,.05,.02)],[.135,.1,.06,.06],d,'leaf',1,rough=.016,rs=.04);m.add(np.maximum(cone(q.at((.18,0,.04)),.1,.2),q.y-F(.09)),'#231a18','rock',0,1)
    b=smin(ell(p.at((0,.98,.03)),(.31,.22,.22)),ell(p.at((0,.72,.01)),(.2,.18,.165)),.1);m.add(b,s,'hide',.03,rough=.008,rs=.06);m.add(ell(q.at((.12,1.01,.17),(0,.3,0)),(.12,.095,.085)),s,'hide',.03)
    for i in range(3):m.add(ell(q.at((.05,.82-.075*i,.155)),(.05,.036,.03)),s,'hide',.02)
    m.add(ell(p.at((0,1.18,-.06)),(.2,.13,.17)),d,'leaf',.05,rough=.025,rs=.05)
    limb(m,q,[(.36,1.06,0),(.46,.84,.03),(.42,.72,.25)],[.135,.1,.07],s,'hide',3,k=.05,rough=.007,rs=.05);m.add(ell(q.at((.4,1.1,.0)),(.14,.12,.14)),s,'hide',.04,3);m.add(cap(q,(.445,.79,.1),(.425,.735,.2),0.07520,.088),'#4a3626','hide',.004,3);m.add(ell(q.at((.42,.71,.3)),(.07,.065,.07)),s,'hide',.02,3)
    l=q.at((.42,1.12,0),(0,0,-.5));m.add(np.maximum(np.abs(ell(l,(.18,.11,.18)))-F(.015),-l.y),'#555c68','metal',0,3,rough=.005)
    for z in(-.09,.0,.09):m.add(cone(q.at((.46,1.21,z),(z*3,0,-.5)),.026,.13),'#c9bd9d','plain',.004,3)
    # bull head
    m.add(ell(p.at((0,1.3,.16)),(.125,.13,.14)),d,'leaf',.04,rough=.012,rs=.03);m.add(cap(p,(0,1.27,.24),(0,1.18,.4),0.07200,.068),s,'hide',.04,rough=.004);m.add(ell(p.at((0,1.165,.425)),(.068,.05,.045)),'#2d1613','hide',.02);m.cut(ell(q.at((.028,1.172,.465)),(.015,.012,.02)),k=.004)
    m.add(torus(p.at((0,1.14,.465),(1.2,0,0)),.036,.009),'#d2a850','gold');m.add(cap(q,(.04,1.345,.26),(.1,1.335,.22),0.02400,.02),d,'hide',.02);eyes(m,q,.07,1.3,.268,.018,'#ffcc30')
    limb(m,q,[(.1,1.38,.14),(.27,1.42,.14),(.37,1.5,.22),(.37,1.6,.31)],[.052,.044,.03,.004],'#d8c9a4','plain',0,rough=.005,rs=.025);limb(m,q,[(.12,1.32,.12),(.21,1.29,.08)],[.035,.012],d,'hide',0)
    m.add(torus(p.at((0,.6,.0)),.185,.034),'#33241a','hide');m.add(ell(p.at((0,.6,.2)),(.06,.06,.025)),'#b98f4b','gold');a=np.arctan2(p.x,p.z);m.add(np.maximum(np.abs(cone(p.at((0,.25,0)),.3,1)-F(.008)*np.sin(a*F(15)))-F(.014),np.abs(p.y-F(.45))-F(.13)),'#5b2a1c','cloth',0,rough=.012)
    # war hammer
    m.add(cap(p,(.42,.34,.15),(.42,1.26,.47),0.02400),'#4d3320','wood',0,3);h=p.at((.42,1.22,.455),(.33,0,0));m.add(box(h,(.115,.12,.22),.025),'#585c66','metal',0,3,rough=.007,rs=.05);m.add(np.maximum(box(h,(.128,.045,.232),.01),0*h.x-1),'#a88a4a','gold',0,3);m.add(box(h.at((0,0,.215)),(.07,.075,.014)),'#ff7a28','plain',0,3,1,vary=0);m.add(cone(h.at((0,.1,0)),.045,.17),'#8a919d','metal',0,3)
    return m.mesh()

def nameless():
    m=Model('nameless',(-.9,-.02,-.62),(.9,1.98,.7),0.01240,8400,31,pair((.33,1.2,0),0,.16,0,2.4)+pair((.14,1.2,-.14),2,.16,0,2,True)+[(0,.9,-.25,0,.08,0,2,False)]);q=m.p.mir();p=m.p
    robe(m,p,1.2,.02,.21,.46,'#1d1826',6,15,.26);b=smin(ell(p.at((0,1.2,.02)),(.31,.2,.2)),ell(p.at((0,.98,.01)),(.2,.16,.15)),.08);m.add(b-F(.014)*np.exp(-(p.x/F(.025))**2)*(p.z>0),'#38304a','metal',.02,rough=.006,rs=.05)
    for i in range(4):m.add(np.maximum(np.abs(b-F(.012))-F(.012),np.abs(p.y-F(.95+.09*i)-np.abs(p.x)*F(.35))-F(.014)),'#7b6a4a','gold')
    m.add(ell(p.at((0,1.2,.215)),(.055,.075,.035)),'#ffffff','plain',0,0,1,vary=0,tint=1)
    for i,(y,s) in enumerate([(1.36,1),(1.3,.9),(1.24,.8)]):l=q.at((.37+.03*i,y,0),(0,0,-.45));m.add(np.maximum(np.abs(ell(l,(.2*s,.12,.2*s)))-F(.017),-l.y),'#463c5c' if i%2==0 else '#7b6a4a','metal' if i%2==0 else 'gold',0,1)
    for z,h in((-.1,.22),(0,.3),(.1,.22)):m.add(cone(q.at((.43,1.44,z),(z*3,0,-.45)),.035,h),'#5a4c70','metal',.006,1)
    limb(m,q,[(.36,1.26,0),(.5,1.02,.05),(.47,.93,.3)],[.115,.1,.075],'#2b2438','metal',1,k=.03);m.add(cap(q,(.495,1.0,.1),(.475,.94,.26),0.08640,.098),'#463c5c','metal',0,1);claws(m,q,(.47,.92,.36),2,'#4d4260',1)
    m.add(ell(p.at((0,1.52,.08)),(.115,.145,.13)),'#1a1420','metal',.02,rough=.004);m.add(ell(p.at((0,1.43,.135)),(.075,.075,.07)),'#1a1420','metal',.03);m.add(cap(p,(0,1.62,.16),(0,1.45,.22),0.01600,.014),'#7b6a4a','gold',.01)
    m.add(cap(q,(.03,1.525,.19),(.085,1.555,.165),0.01440,.01),'#ffffff','plain',0,0,1,vary=0,tint=1)
    for x,y,z,r in[(.34,1.86,.02,.055),(.24,1.96,-.02,.04)]:limb(m,q,[(.08,1.6,.06),((.08+x)/2+.06,1.66 if r>.05 else 1.72,.03),(x,y,z)],[r,r*.72,.004],'#6b5a3c','plain',0,rough=.008,rs=.03)
    # tattered wings folded behind
    wingpair(m,q,(.13,1.2,-.16),.62,'#2a1f3c','#4d4260',3,1.15,.42)
    return m.mesh()

ALL=[raider,brute,drake,wraith,colossus,spider,lambda:knight('frostking',7600,'#5d7f9a','#24405e','#c8d3da','king'),reaper,lambda:drake(True),minotaur,lambda:knight('twinlord',7200,'#6a6d76','#d8d8d8','#c29a4c','lord'),nameless]

def skeleton():
    m=Model('skeleton',(-.46,-.02,-.34),(.46,1.06,.5),.0068,5200,43,pair((.075,.46,0),0,.5,0)+pair((.17,.76,0),0,.45,np.pi));q=m.p.mir();p=m.p;b,d='#c9bfa4','#a2977c'
    # legs with knees and feet
    limb(m,q,[(.075,.46,0),(.09,.26,.03)],[.03,.024],b,'plain',1,k=.01);limb(m,q,[(.09,.25,.03),(.085,.05,-.02)],[.022,.018],b,'plain',1,k=.01);m.add(ell(q.at((.09,.255,.035)),(.034,.034,.034)),d,'plain',.01,1);m.add(ell(q.at((.09,.022,.03)),(.032,.024,.07)),b,'plain',.01,1)
    # pelvis, spine, ribs
    m.add(np.maximum(np.abs(ell(p.at((0,.475,0)),(.105,.065,.075)))-F(.014),-p.y+F(.43)),b,'plain',.01);m.add(ell(p.at((0,.48,-.03)),(.04,.05,.035)),d,'plain',.01)
    for i in range(8):m.add(ell(p.at((0,.51+.036*i,-.03-.012*np.sin(i*.45))),(.024,.017,.028)),d,'plain',.006)
    for i in range(5):
        r=.118-.012*abs(i-2);m.add(np.maximum(torus(P(p.at((0,.615+.044*i,.01),(.28,0,0)).x,p.at((0,.615+.044*i,.01),(.28,0,0)).y,p.at((0,.615+.044*i,.01),(.28,0,0)).z*F(1.35)),r,.0125),0*p.x-1),b,'plain',.004)
    m.add(cap(p,(0,.62,.1),(0,.79,.075),.015),b,'plain',.006);m.add(cap(q,(0,.81,.03),(.17,.8,0),.016,.02),b,'plain',.008);m.add(ell(q.at((.17,.785,0)),(.034,.034,.034)),d,'plain',.01)
    # arms and hands
    limb(m,q,[(.175,.77,.0),(.215,.6,.02)],[.022,.018],b,'plain',3,k=.01);limb(m,q,[(.215,.59,.02),(.21,.51,.17)],[.018,.015],b,'plain',3,k=.01);m.add(ell(q.at((.215,.595,.02)),(.026,.026,.026)),d,'plain',.008,3);m.add(ell(q.at((.21,.505,.2)),(.028,.026,.034)),b,'plain',.01,3)
    # skull
    m.add(cap(p,(0,.8,.0),(0,.87,.02),.02),d,'plain',.01);m.add(ell(p.at((0,.95,.03)),(.078,.082,.092)),b,'plain',.01);m.add(ell(p.at((0,.885,.075)),(.052,.04,.05)),b,'plain',.02);m.cut(ell(q.at((.033,.945,.115)),(.024,.024,.045)),k=.006);m.cut(cone(p.at((0,.897,.115)),.013,.034));m.cut(box(p.at((0,.872,.12)),(.04,.004,.03),.002))
    m.add(ell(q.at((.033,.943,.085)),(.016,.014,.014)),'#b06bff','plain',0,0,1,vary=0)
    # rotten hood scrap, belt, rusty sword and round shield
    m.add(np.maximum(np.maximum(np.abs(cone(p.at((0,.28,0)),.17,.55)-F(.006)*np.sin(np.arctan2(p.x,p.z)*F(11)))-F(.009),np.abs(p.y-F(.4))-F(.075)-F(.03)*np.sin(p.x*F(50))),F(.05)-np.abs(p.z)),'#3b2f48','cloth',0,rough=.006);m.add(torus(p.at((0,.475,0)),.112,.013),'#4a3424','hide')
    s=p.at((.21,.505,.2),(1.0,0,0));m.add(np.maximum(box(s.at((0,.23,0)),(.012,.23,.028),.005),s.y-F(.45)+np.abs(s.z)*F(1.5)),'#8a6a52','metal',0,3,rough=.003);m.add(cap(s,(0,.035,-.06),(0,.035,.06),.011),'#6d6a6e','metal',0,3);m.add(cap(s,(0,-.06,0),(0,.03,0),.013),'#4a3424','hide',0,3)
    k=p.at((-.235,.52,.235),(np.pi/2-.1,0,.25));m.add(cyl(k,.13,.012,.006),'#5b4330','wood',0,4);m.add(torus(k,.13,.013),'#6d6a6e','metal',0,4);m.add(ell(k.at((0,.012,0)),(.036,.03,.036)),'#6d6a6e','metal',0,4)
    return m.mesh()
ALL.append(skeleton)
