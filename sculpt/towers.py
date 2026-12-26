from lib import *
def sq(p,w0,w1,h,r=.012,ch=.0):
    """tapered square shaft from y=0 to h"""
    t=np.clip(p.y/F(h),0,1);w=F(w0)+F(w1-w0)*t;x,z=np.abs(p.x)-w+F(r),np.abs(p.z)-w+F(r)
    d=np.hypot(np.maximum(x,0),np.maximum(z,0))+np.minimum(np.maximum(x,z),0)-F(r)
    if ch:d=np.maximum(d,(np.abs(p.x)+np.abs(p.z)-2*w+F(ch))*F(.7071))
    return smax(d,np.abs(p.y-F(h/2))-F(h/2),r)
def octo(p,r0,r1,h,n=8,rd=.012):
    a=np.arctan2(p.x,p.z);w=2*np.pi/n;a=a-w*np.round(a/w);q=np.hypot(p.x,p.z)*np.cos(a);t=np.clip(p.y/F(h),0,1)
    return smax(q-F(r0)-F(r1-r0)*t,np.abs(p.y-F(h/2))-F(h/2),rd)
rnd=lambda p,r0,r1,h,rd=.012:smax(np.hypot(p.x,p.z)-F(r0)-F(r1-r0)*np.clip(p.y/F(h),0,1),np.abs(p.y-F(h/2))-F(h/2),rd)
def slit(m,p,w=.018,h=.075,c='#ffb760',depth=.05,glow=.75):
    """arrow slit or window lit from inside"""
    m.cut(np.maximum(box(p,(w,h,depth),.004),-(p.z+F(depth))),k=.004);m.add(box(p.at((0,0,-depth*.62)),(w*1.05,h*1.02,.012),.002),c,'plain',0,0,glow,vary=0)
def door(m,p,w=.075,h=.1,c='#5b3a22'):
    d=np.minimum(box(p,(w,h,.05),.004),cyl(p.at((0,h,0),(np.pi/2,0,0)),w,.05,.004));m.add(np.maximum(np.abs(np.minimum(box(p,(w+.016,h,.03),.004),cyl(p.at((0,h,0),(np.pi/2,0,0)),w+.016,.03,.004)))-F(.016),0*p.x-1),'#8b8579','rock',.004)
    m.cut(np.maximum(d,-(p.z+F(.03))));m.add(np.maximum(d,np.abs(p.z+F(.012))-F(.012)),c,'wood')
    for y in(-.05,.05):m.add(box(p.at((0,y,.004)),(w,.009,.007),.003),'#3d4048','metal')
def merlons(m,p,w,y,c,s=.045,n=2,h=.055,lay='masonry'):
    q=P(np.maximum(np.abs(p.x),np.abs(p.z)),p.y,np.minimum(np.abs(p.x),np.abs(p.z)))
    st=2*w/(2*n+1)*F(1.0) if n else 0
    for i in range(n+1):m.add(box(q.at((w-.022,y+h/2,min(w-s*.5,2*i*w/(2*n)*1.0))),(.026,h/2+.01,s*.5),.008),c,lay,.0,rough=.003,rs=.03)
def ringm(m,p,r,y,n,c,h=.05,w=.035,lay='masonry'):m.add(box(p.at((0,y+h/2,0)).ring(n).at((0,0,r-.022)),(w,h/2+.01,.024),.008),c,lay,0,rough=.003,rs=.03)
def crys(m,p,at,rt,r,h,c,glow=0,k=0,n=6):m.add(prism(p.at(at,rt),r,h,n,.42,.05),c,'ice' if not glow else 'plain',k,0,glow,vary=.1)
def thorn(m,q,pts,rr,c,lay='rock',**kw):m.add(path(q,pts,rr,.03),c,lay,.02,rough=kw.get('rough',.008),rs=.04)
B=((-.5,-.03,-.5),)
def new(name,h,tris,seed,w=.5):return Model(name,(-w,-.02,-w),(w,h,w),.0082,tris,seed)

def steel(b):
    m=new('steelB' if b else 'steelA',1.12,8600 if b else 6600,3);p=m.p;q=p.mir();s,d='#7d838b','#656b74'
    m.add(sq(p,.36,.27,.2),d,'masonry',0,rough=.004);m.add(sq(p,.29,.262,.72),s,'masonry',.02,rough=.003)
    m.add(box(p.at((0,.42,0)),(.285,.018,.285),.008),'#8f9297','rock',0,rough=.003)
    cq=P(np.abs(p.x),p.y,np.abs(p.z))
    m.add(sq(cq.at((.27,0,.27)),.085,.045,.55),d,'masonry',.0,rough=.004);m.add(cone(cq.at((.27,.54,.27)),.055,.1),'#8f9297','rock',.01)
    # corbels carrying the fighting deck
    k=P(np.maximum(cq.x,cq.z),p.y,np.minimum(cq.x,cq.z))
    for i in range(3):m.add(cap(k,(.25,.64,.0+.12*i),(.325,.735,.12*i),.024,.03),d,'rock',.004)
    m.add(box(p.at((0,.77,0)),(.35,.035,.35),.01),s,'masonry',0,rough=.003);m.cut(box(p.at((0,.83,0)),(.285,.045,.285)));m.add(box(p.at((0,.775,0)),(.29,.012,.29)),'#6a4c33','wood')
    merlons(m,p,.35,.8,s,.1,2,.07)
    door(m,p.at((0,.13,.315)));
    for r in(np.pi/2,-np.pi/2,np.pi):slit(m,p.at((0,.28,0),(0,r,0)).at((0,0,.285)))
    slit(m,p.at((0,.55,.275)));slit(m,p.at((0,.55,-.275),(0,np.pi,0)));slit(m,p.at((.275,.55,0),(0,np.pi/2,0)));slit(m,p.at((-.275,.55,0),(0,-np.pi/2,0)))
    for x in(-.17,.17):m.add(np.maximum(box(p.at((x,.52,.29)),(.045,.12,.008),.003)-F(.004)*np.sin(p.y*F(60)),-(p.y-F(.4)+np.abs(np.abs(p.x-F(x))-F(.045))*F(.7))),'#8a2622','cloth')
    if b:
        m.add(np.maximum(np.abs(box(p.at((0,.13,0)),(.345,.03,.345)))-F(.014),0*p.x-1),'#525a66','metal');m.add(np.maximum(np.abs(box(p.at((0,.485,0)),(.28,.022,.28)))-F(.012),0*p.x-1),'#525a66','metal')
        t=cq.at((.35,0,.35));m.add(rnd(t.at((0,.5,0)),.03,.095,.18),d,'masonry',.0);m.add(rnd(t.at((0,.66,0)),.09,.09,.24),s,'masonry',0,rough=.003);m.add(cone(t.at((0,.9,0)),.115,.2,.08),'#3f5470','roof');m.add(cap(t,(0,1.07,0),(0,1.105,0),.012),'#d2a850','gold')
        for a in range(8):m.add(cone(k.at((.36,.79,.03+.045*a),(0,0,-1.35)),.012,.09),'#aab2bd','metal') if a<6 else None
    else:
        for x,z in((.3,.1),):m.add(box(p.at((x+.03,.05,-.3)),(.06,.06,.06),.004),'#6e4c30','wood');m.add(cyl(p.at((-.33,.06,.33)),.05,.07,.012),'#6e4c30','wood');m.add(torus(p.at((-.33,.09,.33)),.05,.007),'#3d4048','metal')
    return m.mesh()

def fire(b):
    m=new('fireB' if b else 'fireA',1.08 if b else 1.0,8200 if b else 6400,5);p=m.p;s,d='#4b4243','#383133'
    m.add(octo(p,.36,.33,.1),d,'masonry',0,rough=.006);m.add(octo(p,.3,.2,.34),s,'masonry',.02,rough=.004);m.add(octo(p.at((0,.33,0)),.2,.24,.07),d,'rock',.01,rough=.004)
    r=p.ring(4,np.pi/4);m.add(np.maximum(box(r.at((0,.2,.24),(-.3,0,0)),(.055,.2,.05),.012),0*p.x-1),d,'rock',.01,rough=.006)
    for a in range(4):slit(m,p.at((0,0,0),(0,a*np.pi/2,0)).at((0,.21,.262),(-.28,0,0)),.034,.07,'#ff6a1c',.05,1)
    # iron fire bowl
    bw=np.maximum(np.abs(ell(p.at((0,.7,0)),(.3,.3,.3))-F(.0))-F(.018),p.y-F(.66));m.add(bw,'#4d4a4e','metal',0,rough=.004,rs=.03);m.add(torus(p.at((0,.655,0)),.297,.024),'#6b5f58','metal',.004)
    for y in(.47,.56):m.add(torus(p.at((0,y,0)),.215 if y<.5 else .272,.012),'#2f2b2e','metal')
    n=np.abs(m.ridge(.07,3));m.add(ell(p.at((0,.6,0)),(.265,.1,.265))-F(.03)*m.noise(.055,8),'#ff5a14','plain',0,0,1,vary=.4)
    for i in range(9 if b else 7):
        a=i*2.4;x,z=np.cos(a)*(.06+.018*i),np.sin(a)*(.06+.018*i);m.add(smax(ell(p.at((x,.69,z)),(.055,.045,.055)),box(p.at((x,.69,z),(a,a,0)),(.04,.04,.04)),.02),'#241c1c','rock',0,rough=.01)
    k=6 if b else 4;r=p.ring(k,np.pi/k);thorn(m,r,[(0,.34,.22),(0,.5,.36),(0,.74,.395),(0,.93 if b else .88,.27)],[.032,.04,.03,.005],'#57504f','metal',rough=.004)
    m.add(ell(r.at((0,.6,.385)),(.034,.034,.034)),'#8a5a30','gold',.01)
    if b:
        m.add(torus(p.at((0,.86,0)),.33,.013),'#57504f','metal',.004);r=p.ring(4);m.add(path(r,[(0,.06,.33),(0,.14,.42),(0,.27,.44),(0,.4,.41)],[.045,.04,.028,.005],.03),d,'rock',.01,rough=.008)
        for a in range(4):
            u=p.at((0,0,0),(0,a*np.pi/2+np.pi/4,0));m.add(ell(u.at((0,.1,.37)),(.05,.06,.05)),'#8a7a6a','rock',.01);
            for x in(-.02,.02):m.add(ell(u.at((x,.11,.412)),(.012,.012,.012)),'#ff7a1c','plain',0,0,1,vary=0)
    return m.mesh()

def frost(b):
    m=new('frostB' if b else 'frostA',1.42,7600 if b else 5600,7);p=m.p;g=m.rng
    rk=ell(p.at((0,.07,0)),(.42,.17,.42));m.add(rk-F(.05)*m.ridge(.2,2)*F(.6),'#66727e','rock',0,rough=.03,rs=.1);m.add(np.maximum(rk-F(.03)-F(.05)*m.noise(.1,5),-(p.y-F(.13)-F(.03)*m.noise(.1,9))),'#e3ebf1','soil',.02,rough=.006,rs=.05)
    crys(m,p,(0,.05,0),(.03,.3,.05),.135,1.28 if b else 1.18,'#6fb9dd');crys(m,p,(.02,.2,.02),(.03,.3,.05),.05,.8,'#dff6ff',.55)
    n=11 if b else 7
    for i in range(n):
        a=i/n*2*np.pi+g.uniform(-.2,.2);h=g.uniform(.38,.8)*(1.1 if b else 1);t=g.uniform(.28,.62);r=g.uniform(.12,.2);crys(m,p,(np.sin(a)*r,.06,np.cos(a)*r),(t*np.cos(a),0,-t*np.sin(a)),g.uniform(.045,.078),h,['#8fd0ec','#5aa4d2','#b6e4f5'][i%3])
    for i in range(12):
        a=i*2.4;r=.33+.05*np.sin(i*3);crys(m,p,(np.sin(a)*r,.05,np.cos(a)*r),(.5*np.cos(a),0,-.5*np.sin(a)),.022,.2+.06*np.sin(i),'#c9ecf8')
    if b:
        r=p.ring(4,np.pi/4);m.add(torus(p.at((0,.5,0)),.3,.02),'#8fa3b5','metal');m.add(cap(r,(0,.12,.36),(0,.52,.3),.022),'#8fa3b5','metal',.01);m.add(ell(r.at((0,.5,.32)),(.03,.03,.03)),'#7fd4ff','plain',.004,0,1,vary=0)
    return m.mesh()

def storm(b):
    m=new('stormB' if b else 'stormA',1.72,8600 if b else 6600,9);p=m.p;s,d='#5a566c','#444054';cu='#b5713f'
    m.add(octo(p,.36,.34,.1),d,'masonry',0,rough=.005);m.add(octo(p,.27,.19,.66),s,'masonry',.02,rough=.004);r=p.ring(4,np.pi/4);m.add(box(r.at((0,.24,.27),(-.22,0,0)),(.04,.27,.055),.012),d,'masonry',.0,rough=.006);m.add(cone(r.at((0,.48,.2),(.05,0,0)),.05,.16),d,'rock',.01)
    m.add(octo(p.at((0,.64,0)),.23,.25,.07),d,'rock',.01,rough=.004);ringm(m,p.at((0,0,0),(0,np.pi/8,0)),.255,.71,8,s,.05,.04)
    for a in range(4):slit(m,p.at((0,0,0),(0,a*np.pi/2,0)).at((0,.36,.225),(-.12,0,0)),.022,.085,'#8f6bff',.05,1)
    # ceramic mast wound with copper
    m.add(rnd(p.at((0,.68,0)),.13,.075,.74),'#39343f','plain',.0)
    for i in range(13 if b else 10):
        t=i/(12 if b else 9);m.add(torus(p.at((0,.78+t*.52,0)),.135-.045*t+.012,.02),cu,'gold',0)
    for y,R in((.78,.21),(1.05,.17)) if b else((.78,.2),):m.add(torus(p.at((0,y,0)),R,.022),'#8d8798','metal');u=p.ring(3);m.add(cap(u,(0,y,.09),(0,y,R),.014),'#8d8798','metal',.004)
    k=5 if b else 3;r=p.ring(k);thorn(m,r,[(0,1.32,.06),(0,1.42,.2),(0,1.56,.215),(0,1.69,.11)],[.03,.026,.018,.004],'#8b8496','metal',rough=.0);m.add(ell(p.at((0,1.38,0)),(.095,.07,.095)),'#8b8496','metal',.01)
    if b:
        t=p.ring(4);m.add(rnd(t.at((0,0,.4)),.06,.045,.34),d,'masonry',0,rough=.004);m.add(torus(t.at((0,.36,.4)),.04,.016),cu,'gold');m.add(ell(t.at((0,.41,.4)),(.048,.048,.048)),'#a27dff','plain',0,0,1,vary=0);m.add(path(t,[(0,.4,.4),(0,.33,.3),(0,.5,.22)],[.012,.012,.012],.02),cu,'gold')
    return m.mesh()

def venom(b):
    m=new('venomB' if b else 'venomA',1.12,8600 if b else 6800,11);p=m.p;g=m.rng;bk,lt='#4d4632','#6c6a3c'
    m.add(ell(p.at((0,.05,0)),(.43,.12,.43)),'#3f4128','soil',0,rough=.03,rs=.08)
    # hollow trunk grown around a poison sac
    a=np.arctan2(p.x,p.z);tr=np.hypot(p.x,p.z)-F(.2)-F(.17)*np.exp(-p.y*F(7))-F(.03)*np.sin(a*F(7)+p.y*F(7))-F(.05)*np.exp(-((p.y-F(.62))/F(.12))**2);tr=np.maximum(tr*F(.7),p.y-F(.66)-F(.05)*np.sin(a*F(5)));tr=np.maximum(tr,-(ell(p.at((0,.72,0)),(.19,.24,.19))));m.add(tr,bk,'rock',.02,rough=.016,rs=.06)
    for i in range(9 if b else 6):
        t=i/(9 if b else 6)*2*np.pi+g.uniform(-.2,.2);S,C=np.sin(t),np.cos(t);R=g.uniform(.4,.46);thorn(m,p,[(S*.14,.3,C*.14),(S*.3,.16,C*.3),(S*R,.03,C*R)],[.07,.05,.02],bk,rough=.012)
        h=g.uniform(.78,1.05) if i%2==0 else g.uniform(.6,.8);thorn(m,p,[(S*.2,.5,C*.2),(S*.36,.62,C*.36),(S*.38,h*.86,C*.38),(S*.25,h,C*.25)],[.05,.038,.024,.004],lt if i%3 else bk,rough=.008)
    m.add(ell(p.at((0,.68,0)),(.175,.2,.175)),'#7ea52c','ice',0,rough=.01);m.add(ell(p.at((0,.74,0)),(.13,.16,.13)),'#a8e030','plain',0,0,.6,vary=.3)
    for i in range(12 if b else 8):
        t=i*2.4;y=.18+.045*i;R=.245-.06*(y>.4)+.02;r=.03+.02*g.random();m.add(ell(p.at((np.sin(t)*R,y,np.cos(t)*R)),(r,r,r)),'#b8e23c','plain',.01,0,.5,vary=.2)
    for i in range(7):
        t=i*2.4+1;R=.36;h=.06+.05*g.random();x,z=np.sin(t)*R,np.cos(t)*R;m.add(cap(p,(x,.08,z),(x,.1+h,z),.013),'#cfc6a4','plain',.004);m.add(np.maximum(ell(p.at((x,.1+h,z)),(.05,.036,.05)),-(p.y-F(.095+h))),'#8c5a2e' if i%2 else '#6e8a2a','hide',.004)
    if b:
        for i in range(3):t=i*2.1+.4;x,z=np.sin(t)*.33,np.cos(t)*.33;m.add(ell(p.at((x,.43,z)),(.05,.056,.05)),'#d8d0b4','plain');m.cut(ell(p.at((x+np.sin(t)*.04+np.cos(t)*.02,.44,z+np.cos(t)*.04-np.sin(t)*.02)),(.014,.014,.014)));m.cut(ell(p.at((x+np.sin(t)*.04-np.cos(t)*.02,.44,z+np.cos(t)*.04+np.sin(t)*.02)),(.014,.014,.014)))
    return m.mesh()

def arcane(b):
    m=new('arcaneB' if b else 'arcaneA',1.36,8400 if b else 6200,13);p=m.p;s,d='#6f6178','#4f4459'
    for r0,y,h in((.4,0,.07),(.33,.07,.07),(.26,.14,.07)):m.add(octo(p.at((0,y,0)),r0,r0-.01,h),d if y!=.07 else s,'masonry',0,rough=.004)
    m.add(octo(p.at((0,.2,0)),.17,.15,.26),s,'masonry',0,rough=.003);m.add(octo(p.at((0,.44,0)),.17,.23,.06),d,'rock');m.add(torus(p.at((0,.5,0)),.215,.018),'#c79a48','gold');m.add(cyl(p.at((0,.495,0)),.19,.01,.004),'#c06bff','plain',0,0,.8,vary=.3)
    for a in range(4):slit(m,p.at((0,0,0),(0,a*np.pi/2,0)).at((0,.33,.165)),.02,.07,'#d884ff',.03,1)
    k=4 if b else 3;r=p.ring(k);ar=np.maximum(path(r,[(0,.1,.35),(0,.42,.43),(0,.8,.42),(0,1.12,.27),(0,1.3,.15)],[.07,.062,.052,.035,.006],.05),np.abs(r.x)-F(.04));m.add(ar,s,'masonry',.01,rough=.005);m.add(np.maximum(path(r,[(0,.3,.468),(0,.6,.492),(0,.86,.45),(0,1.05,.36)],[.012,.012,.012,.008],.02),np.abs(r.x)-F(.012)),'#e29aff','plain',0,0,1,vary=0)
    for y,z,rr in((.42,.43,.074),(.8,.42,.062)):m.add(torus(r.at((0,y,z),(0 if y<.5 else -.12,0,0)),rr*.86,.013),'#c79a48','gold')
    for i in range(5 if b else 3):t=i*2.1+.9;x,z=np.sin(t)*.36,np.cos(t)*.36;m.add(box(p.at((x,.1+.0*i,z),(0,i*1.3,0)),(.055,.03+.012*(i%3),.042),.004),['#5b2b34','#2b4458','#4b4a2a'][i%3],'hide')
    if b:m.add(torus(p.at((0,1.02,0)),.35,.014),'#c79a48','gold',.004);u=p.ring(8);m.add(prism(u.at((0,.985,.35)),.016,.1,4,.5),'#e29aff','plain',0,0,1,vary=0)
    return m.mesh()

def stone(b):
    m=new('stoneB' if b else 'stoneA',1.22,7600 if b else 5800,15);p=m.p;s,l,d='#857863','#9a8c74','#62584a'
    def blk(q,h,c,seed=0,r=.02):m.add(box(q,h,r)-F(.012)*m.ridge(.13,seed),c,'rock',.004,rough=.008,rs=.06,seed=seed)
    blk(p.at((0,.09,0)),(.41,.09,.41),d,1);blk(p.at((0,.235,0),(0,.06,0)),(.34,.075,.34),s,2);blk(p.at((0,.37,0),(0,-.05,0)),(.27,.07,.27),l,3)
    m.add(np.maximum(ell(p.at((0,.46,0)),(.24,.07,.24)),-ell(p.at((0,.52,0)),(.19,.08,.19))),d,'rock',.01,rough=.008);m.add(ell(p.at((0,.44,0)),(.17,.045,.17)),'#ff9a32','plain',0,0,.9,vary=.3)
    r=p.ring(4,np.pi/4)
    for i in range(4):
        a=i*np.pi/2+np.pi/4;h=[.44,.38,.47,.41][i]+(.09 if b else 0);u=p.at((0,0,0),(0,a,0)).at((0,h*.98,.42),(.07,.1*(-1)**i,.03*(-1)**i));blk(u,(.085,h,.065),s if i%2 else l,4+i,.025)
        for y,w in((.12,.028),(0,.018),(-.1,.028)):m.add(np.maximum(np.minimum(box(u.at((0,y,.06)),(.009,.045,.018),.002),box(u.at((0,y+.02,.06),(0,0,.8)),(w,.008,.018),.002)),0*p.x-1),'#ffb24a','plain',0,0,1,vary=0)
    m.add(np.maximum(ell(p.at((0,.17,0)),(.42,.1,.42))-F(.05)*m.noise(.09,21)-F(.0),-(p.y-F(.175))),'#67733a','leaf',.0,rough=.015,rs=.03)
    if b:
        for i in range(2):
            a=i*np.pi+np.pi/4;blk(p.at((0,0,0),(0,a+np.pi/4,0)).at((0,1.08,.33),(0,0,.03)),(.36,.055,.07),l,9+i,.02)
        t=p.ring(4);m.add(ell(t.at((0,.3,.4)),(.07,.09,.05)),d,'rock',.01,rough=.008);
        for a in range(4):
            u=p.at((0,0,0),(0,a*np.pi/2,0))
            for x in(-.024,.024):m.add(ell(u.at((x,.325,.445)),(.012,.01,.012)),'#ffb24a','plain',0,0,1,vary=0)
            m.cut(box(u.at((0,.27,.45)),(.03,.008,.02)))
    return m.mesh()

def light(b):
    m=new('lightB' if b else 'lightA',1.62,8600 if b else 6400,17);p=m.p;s,d,au='#d3c8b0','#b3a88f','#cf9f45'
    for r0,y in((.41,0),(.35,.055),(.29,.11)):m.add(octo(p.at((0,y,0)),r0,r0,.056),d if y else s,'masonry',0,rough=.003)
    a=np.arctan2(p.x,p.z);col=np.hypot(p.x,p.z)-F(.165)+F(.022)*np.clip((p.y-F(.16))/F(.7),0,1)+F(.011)*np.abs(np.cos(a*F(8)));m.add(np.maximum(col,np.abs(p.y-F(.5))-F(.36)),s,'plain',0,rough=.002);m.add(torus(p.at((0,.2,0)),.17,.03),s,'rock',.01)
    for y in(.33,.83):m.add(torus(p.at((0,y,0)),.165 if y<.5 else .155,.017),au,'gold')
    m.add(rnd(p.at((0,.84,0)),.14,.26,.09),s,'rock',.01);m.add(octo(p.at((0,.92,0)),.27,.27,.04),s,'masonry');m.add(torus(p.at((0,.962,0)),.255,.016),au,'gold')
    r=p.ring(4,np.pi/4);m.add(rnd(r.at((0,.1,.33)),.048,.04,.45),s,'plain',0);m.add(rnd(r.at((0,.09,.33)),.066,.05,.05),d,'rock');m.add(rnd(r.at((0,.54,.33)),.045,.07,.05),d,'rock');m.add(cap(r,(0,.6,.33),(0,.78,.18),.028),s,'rock',.02);m.add(ell(r.at((0,.63,.335)),(.036,.036,.036)),au,'gold');m.add(cone(r.at((0,.65,.335)),.018,.1),au,'gold')
    for i in range(4):slit(m,p.at((0,0,0),(0,i*np.pi/2,0)).at((0,.58,.152)),.022,.12,'#ffe49a',.03,1)
    # sun ring held by four gilded arms
    u=p.at((0,1.24,0),(np.pi/2,0,0));m.add(torus(u,.29,.021),au,'gold');k=12 if b else 8;t=u.ring(k);m.add(cone(t.at((0,0,.29),(np.pi/2,0,0)),.026,.115 if b else .09),au,'gold',.004);m.add(cap(p.mir(),(.0,.93,.0),(.17,1.0,0),.02),au,'gold');m.add(cap(p,(0,.92,0),(0,.96,0),.05),au,'gold')
    if b:
        q=p.mir()
        for i in range(5):m.add(path(q,[(.12,.98-.02*i,-.1),(.3,1.06-.09*i,-.16),(.47-.03*i,1.3-.16*i,-.2)],[.026,.024,.007],.03),'#efe6d0','plain',.004)
        m.add(np.maximum(np.abs(rnd(p.at((0,.93,0)),.3,.3,.03))-F(.008),0*p.x-1),au,'gold')
    return m.mesh()

def shadow(b):
    m=new('shadowB' if b else 'shadowA',1.45,8400 if b else 6400,19);p=m.p;g=m.rng;d,l='#2b2532','#443a50'
    m.add(ell(p.at((0,.03,0)),(.44,.14,.44))-F(.03)*m.ridge(.13,3),d,'rock',0,rough=.022,rs=.07);n=9 if b else 6
    for i in range(n):
        t=i/n*2*np.pi;S,C=np.sin(t),np.cos(t);h=(1.36 if i%3==0 else 1.12 if i%3==1 else .88)*(1 if b else .96);w=.34+.05*(i%2);e=.35
        thorn(m,p,[(S*.2,.06,C*.2),(np.sin(t+e*.5)*w,.4,np.cos(t+e*.5)*w),(np.sin(t+e)*w*.92,.78*h/1.2,np.cos(t+e)*w*.92),(np.sin(t+e*1.6)*.17,h,np.cos(t+e*1.6)*.17)],[.085,.07,.045,.004],l if i%2 else d,rough=.01)
        for j,(y,f) in enumerate([(.36,.33),(.62,.42)]):m.add(cone(p.at((np.sin(t+e*(.5+.3*j))*w,y,np.cos(t+e*(.5+.3*j))*w),(1.1*C,0,-1.1*S)),.026,.12),l,'rock',.01)
    v=np.abs(m.noise(.11,33))*F(.09)-F(.0045);m.add(np.maximum(v,np.maximum(ell(p.at((0,.03,0)),(.45,.15,.45))-F(.012),-(p.y-F(.02)))),'#b455ff','plain',0,0,1,vary=0)
    m.add(ell(p.at((0,.2,0)),(.2,.06,.2)),'#8a34d8','plain',.0,0,.7,vary=.4)
    for i in range(5 if b else 3):
        t=i*2.3+.6;x,z=np.sin(t)*.38,np.cos(t)*.38;m.add(ell(p.at((x,.15,z)),(.055,.06,.06)),'#c9bfa6','plain');q=p.at((x,.15,z),(0,t,0)).mir();m.cut(ell(q.at((.021,.008,.05)),(.016,.015,.02)));m.add(ell(p.at((x+np.sin(t)*.02,.105,z+np.cos(t)*.02)),(.034,.03,.035)),'#c9bfa6','plain',.01)
    return m.mesh()

def wind(b):
    m=new('windB' if b else 'windA',1.6,8200 if b else 6200,21);p=m.p;s,d,au='#7f948d','#5e726c','#b9904e';q=p.mir()
    m.add(octo(p,.4,.38,.07),d,'masonry',0,rough=.004);m.add(octo(p.at((0,.07,0)),.31,.24,.2),s,'masonry',0,rough=.004);m.add(torus(p.at((0,.275,0)),.235,.02),au,'gold');m.add(octo(p.at((0,.27,0)),.19,.17,.1),s,'masonry',.0)
    # two carved horns make a harp
    n=[(.05,.32,0),(.26,.5,0),(.37,.85,0),(.3,1.22,0),(.13,1.5,0)];m.add(np.maximum(path(q,n,[.075,.068,.056,.036,.005],.05),0*p.x-1),'#cfc7ae','plain',.03,rough=.006,rs=.04)
    for i,f in((1,.078),(2,.066),(3,.046)):x,y,_=n[i];m.add(torus(q.at((x,y,0),(0,0,[0,-.85,-.1,.45][i])),f*.9,.013),au,'gold')
    for i in range(7 if b else 5):
        x=(i-(3 if b else 2))*.075*(1 if b else 1.1);m.add(cap(p,(x,.36,0),(x,.8+.42*np.cos(x*3.2),0),.0065),'#9ff5e6','plain',0,0,.8,vary=0)
    m.add(cap(p,(-.33,.98,0),(.33,.98,0),.017),au,'gold')
    # prayer cloth and feathers
    for i in range(4 if b else 2):
        a=i*np.pi/2+(np.pi/4 if b else np.pi/2);u=p.at((0,0,0),(0,a,0));m.add(cap(u,(0,.06,.36),(0,.82,.38),.014),'#5d4430','wood');w=u.at((.085,.66,.38));sh=np.maximum(np.maximum((np.abs(w.z-F(.02)*np.sin(w.x*F(26)+w.y*F(6)))-F(.0085))*F(.8),np.abs(w.x)-F(.085)),np.abs(w.y)-F(.13)+np.abs(w.x-F(.03))*F(.5));m.add(sh,['#2f8a80','#c9a04a','#2f8a80','#b6d8d0'][i],'cloth')
    for i in range(3):m.add(path(q,[(.13,.33,-.08),(.32,.42-.05*i,-.17),(.44,.56-.13*i,-.24)],[.03,.028,.006],.03),'#4f8a80' if i%2 else '#d8e2dc','hide',.004)
    if b:m.add(torus(p.at((0,1.02,0),(np.pi/2,0,0)),.2,.016),au,'gold');m.add(cap(q,(.2,1.02,0),(.33,1.05,0),.014),au,'gold')
    return m.mesh()

def ballista():
    m=Model('ballista',(-.42,-.16,-.42),(.42,.24,.52),.0066,5200,23);p=m.p;q=p.mir();w,i='#6a4527','#6d7682'
    m.add(cyl(p.at((0,-.11,0)),.13,.04,.01),'#4c525c','metal');m.add(cyl(p.at((0,-.05,0)),.045,.06),'#4c525c','metal')
    m.add(box(q.at((.045,.0,.03)),(.022,.034,.33),.006),w,'wood');m.add(box(p.at((0,-.02,.03)),(.05,.016,.31),.004),'#553720','wood')
    for z in(-.24,-.02,.24):m.add(np.maximum(np.abs(box(p.at((0,0,z)),(.07,.04,.018),.004))-F(.006),0*p.x-1),i,'metal')
    for x in(.075,.13):m.add(box(q.at((x,.02,.26)),(.012,.1,.03),.004),w,'wood')
    for y in(-.08,.12):m.add(box(p.at((0,y,.26)),(.15,.014,.04),.005),i,'metal')
    m.add(cyl(q.at((.103,.02,.26)),.026,.1,.006),'#c9b58c','plain');m.add(path(q,[(.1,.02,.27),(.24,.02,.235),(.38,.02,.12)],[.026,.022,.013],.03),'#7a5230','wood',.004);m.add(ell(q.at((.38,.02,.118)),(.018,.022,.018)),i,'metal')
    m.add(cap(q,(.38,.02,.115),(.0,.03,-.2),.007),'#d8ccab','plain');m.add(cyl(p.at((0,.02,-.27),(0,0,np.pi/2)),.032,.09,.006),w,'wood');m.add(cap(q,(.1,.02,-.27),(.1,.1,-.3),.011),i,'metal')
    m.add(cap(p,(0,.045,-.2),(0,.045,.42),.014),'#8b6a42','wood');h=p.at((0,.045,.41),(np.pi/2,0,0));m.add(np.maximum(cone(h,.038,.1),np.abs(h.z)-F(.016)),'#cfd6de','metal')
    for r in(0,2.1,4.2):m.add(box(p.at((0,.045,-.13),(0,0,r)).at((0,.025,0)),(.003,.025,.05),.002),'#a5342a','cloth')
    return m.mesh()

def plinth():
    m=Model('plinth',(-.5,-.04,-.5),(.5,.2,.5),.0085,1900,25);p=m.p;c='#8d8d8d'
    g=np.minimum(np.abs(((p.x+F(.5))%F(.235))-F(.1175)),0);gx,gz=np.abs((p.x+F(.47)+F(.05))%F(.235)-F(.1175)),np.abs((p.z+F(.47)+F(.05))%F(.235)-F(.1175))
    m.add(box(p.at((0,.045,0)),(.468,.06,.468),.016)+F(.006)*S1(gx,gz),c,'rock',0,rough=.007,rs=.06,tint=1);m.add(box(p.at((0,.115,0)),(.415,.03,.415),.012),'#b4b4b4','masonry',0,rough=.005,rs=.05,tint=1);return m.mesh()
S1=lambda a,b:np.exp(-((F(.1175)-np.maximum(a,b))/F(.006))**2)

def castle():
    m=Model('castle',(-1.55,-.62,-1.95),(1.3,3.0,1.95),.0232,15000,27);p=m.p;z=P(p.x,p.y,np.abs(p.z));s,d='#8b867c','#6e6a64'
    fl=box(p.at((-.05,-.3,0)),(1.2,.34,1.78),.1);m.add(fl-F(.07)*m.ridge(.35,2),'#5e574d','rock',0,rough=.05,rs=.25)
    def tower(q,r,h,roofh,seg=None,c=s):
        m.add(rnd(q,r*1.18,r,.25),d,'masonry',0,rough=.008);m.add(rnd(q,r*1.02,r*.94,h),c,'masonry',.01,rough=.006,rs=.1);m.add(rnd(q.at((0,h-.12,0)),r*.93,r*1.16,.09),d,'rock');m.add(rnd(q.at((0,h-.04,0)),r*1.16,r*1.16,.1),c,'masonry',0,rough=.004);ringm(m,q,r*1.16,h+.05,8,c,.09,.055)
        m.add(rnd(q.at((0,h,0)),r*.82,r*.82,roofh*.16+.06),c,'masonry');m.add(cone(q.at((0,h+roofh*.16,0)),r*1.06,roofh,.12),'#c8c8c8','roof',0,rough=.006,tint=1);m.add(cap(q,(0,h+roofh*1.1,0),(0,h+roofh*1.2+.05,0),.02,.008),'#d2a850','gold');m.add(ell(q.at((0,h+roofh*1.13,0)),(.035,.035,.035)),'#d2a850','gold')
    # great keep
    m.add(sq(p.at((-.35,0,0)),.52,.47,1.2),s,'masonry',0,rough=.008,rs=.12);m.add(box(p.at((-.35,1.2,0)),(.53,.05,.53),.015),d,'masonry');merlons(m,p.at((-.35,0,0)),.53,1.24,s,.1,3,.1)
    ex=p.at((-.35,0,0));eq=P(np.abs(ex.x),ex.y,np.abs(ex.z));m.add(sq(eq.at((.47,0,.47)),.12,.08,1.05),d,'masonry',0,rough=.006)
    tower(p.at((-.42,.0,.0)),.34,1.72,.95);tower(z.at((.62,0,.62)),.25,1.0,.6);tower(z.at((-.95,0,1.42)),.28,.92,.58);tower(z.at((.72,0,1.5)),.24,.8,.52)
    # curtain walls
    for a,b,t in(((.72,.62),(.72,1.5),.09),((-.95,1.42),(.72,1.5),.09)):
        dx,dz=b[0]-a[0],b[1]-a[1];L=np.hypot(dx,dz);u=z.at(((a[0]+b[0])/2,0,(a[1]+b[1])/2),(0,np.arctan2(dx,dz),0));m.add(box(u.at((0,.28,0)),(t,.3,L/2),.012),s,'masonry',0,rough=.006,rs=.1);w=u.z;k=F(.17);v=P(np.abs(u.x),u.y,((w+k/2)%k)-k/2);m.add(np.maximum(box(v.at((t-.012,.62,0)),(.022,.06,.05),.008),np.abs(w)-F(L/2)),s,'masonry')
    # gatehouse
    m.add(box(p.at((.62,.42,0)),(.2,.44,.36),.015),s,'masonry',0,rough=.006,rs=.1);gt=p.at((.82,.26,0),(0,np.pi/2,0));arch=np.minimum(box(gt,(.17,.26,.3),.004),cyl(gt.at((0,.26,0),(np.pi/2,0,0)),.17,.3,.004));m.add(np.maximum(np.abs(arch)-F(.045),np.abs(gt.z)-F(.035)),'#9c968a','rock');m.cut(arch)
    m.add(np.maximum(np.maximum(arch,np.abs(gt.z+F(.07))-F(.014)),np.minimum(np.abs((gt.x+F(.04))%F(.08)-F(.04)),np.abs((gt.y+F(.04))%F(.1)-F(.05)))-F(.013)),'#33333a','metal');m.add(np.maximum(arch,np.abs(gt.z+F(.22))-F(.02)),'#ff9a45','plain',0,0,.55,vary=.2)
    for x in(-.28,.28):m.add(ell(p.at((.86,.42,x)),(.032,.045,.032)),'#ffae4a','plain',0,0,1,vary=0);m.add(cap(p,(.8,.36,x),(.86,.38,x),.014),'#33333a','metal')
    for x in(-.27,.27):f=p.at((.835,.68,x),(0,np.pi/2,0));m.add(np.maximum(box(f,(.075,.17,.014),.004),-(f.y+F(.17)-np.abs(np.abs(f.x)-F(.075))*F(.8))),'#d8d8d8','cloth',tint=0)
    for yy in(.45,.85):
        for a in range(4):slit(m,p.at((-.35,yy,0),(0,a*np.pi/2,0)).at((.2,0,.5)),.035,.09,'#ffb760',.07,.85);slit(m,p.at((-.35,yy,0),(0,a*np.pi/2,0)).at((-.2,0,.5)),.035,.09,'#ffb760',.07,.85)
    for c,r,y in(((-.42,0),.34,1.45),((.62,.62),.25,.72),((-.95,1.42),.28,.62),((.72,1.5),.24,.52)):
        for a in(.3,1.87,3.4,4.9):slit(m,z.at((c[0],y,c[1]),(0,a,0)).at((0,0,r*.98)),.03,.075,'#ffb760',.06,.85)
    m.add(np.maximum(fl-F(.09)*m.noise(.22,41)-F(.02),-(p.y-F(.0))),'#6b7340','leaf',0,rough=.02,rs=.08);return m.mesh()

def hall():
    m=Model('hall',(-.5,-.3,-.45),(.5,1.25,.45),.0098,4200,29);p=m.p;s='#8b867c'
    m.add(box(p.at((0,-.08,0)),(.42,.14,.38),.04),'#5e574d','rock',0,rough=.02);m.add(octo(p,.34,.3,.5),s,'masonry',0,rough=.005);m.add(octo(p.at((0,.48,0)),.33,.34,.05),'#6e6a64','rock');m.add(octo(p.at((0,.52,0)),.39,.0,.52)-F(.0),'#c8c8c8','roof',0,rough=.004,tint=1);m.add(cap(p,(0,1.0,0),(0,1.14,0),.014),'#d2a850','gold');m.add(ell(p.at((0,1.16,0)),(.042,.042,.042)),'#ffffff','plain',0,0,1,vary=0,tint=1)
    for a in(np.pi/2,np.pi,0,-np.pi/2):slit(m,p.at((0,.28,0),(0,a,0)).at((0,0,.325)),.045,.1,'#ffc070',.05,.8)
    return m.mesh()
def gate():
    m=Model('gate',(-1.0,-.05,-.5),(1.0,1.95,.5),.0152,6400,31);p=m.p;q=p.mir();c,d='#4a3d3d','#352b2e'
    m.add(box(p.at((0,.03,0)),(.8,.07,.4),.03),d,'masonry',0,rough=.015,rs=.1)
    thorn(m,q,[(.66,.0,0),(.8,.5,.0),(.74,1.05,0),(.5,1.5,.02),(.2,1.72,.06)],[.2,.15,.12,.09,.01],c,rough=.03);thorn(m,q,[(.8,.35,0),(.95,.62,-.05),(.94,.95,-.08)],[.09,.06,.005],d,rough=.012);thorn(m,q,[(.62,1.3,.0),(.72,1.6,-.05),(.62,1.86,-.05)],[.08,.05,.005],d,rough=.012)
    for y,x in((.45,.64),(.8,.63),(1.13,.56)):m.add(cone(q.at((x,y,.06),(0,0,.9)),.04,.17),'#b9ab8e','plain',.01)
    m.add(ell(q.at((.76,.62,.17)),(.09,.1,.09)),'#b9ab8e','plain',.0);m.cut(ell(q.at((.725,.635,.25)),(.026,.024,.04)));m.cut(ell(q.at((.795,.635,.25)),(.026,.024,.04)));m.add(ell(q.at((.76,.54,.18)),(.055,.05,.06)),'#b9ab8e','plain',.02)
    v=np.abs(m.noise(.16,33))*F(.12)-F(.006);m.add(np.maximum(v,np.maximum(m.parts[1][0]-F(.012),0*p.x-1)),'#ff4a20','plain',0,0,1,vary=0);return m.mesh()

def boulder(i):
    m=Model(f'rock{i}',(-.68,-.68,-.68),(.68,.68,.68),.0145,700,40+i);p=m.p;g=m.rng;d=ell(p,(.5,.46,.5))
    for k in range(9):
        v=g.normal(size=3);v/=np.linalg.norm(v);d=smax(d,p.x*F(v[0])+p.y*F(v[1])+p.z*F(v[2])-F(g.uniform(.3,.43)),.03)
    m.add(d-F(.03)*m.ridge(.3,1),'#d8d8d8','rock',0,rough=.025,rs=.14,tint=1);return m.mesh()
def spruce(i,snow=False):
    m=Model('spruceS' if snow else f'spruce{i}',(-.56,-.1,-.56),(.56,2.0,.56),.0145,1800,50+i);p=m.p;g=m.rng;m.add(cap(p,(0,-.05,0),(.02,1.6,0),.055,.012),'#4a3627','wood');n=9
    for k in range(n):
        t=k/(n-1);y=.42+t*1.3;R=(.5-.42*t**.85);a=np.arctan2(p.x,p.z)+F(g.uniform(0,6));nb=int(9-4*t);q=np.hypot(p.x,p.z);h=y+.05-q*F(.62-.2*t)
        lobes=F(R)*(F(.74)+F(.26)*np.cos(a*F(nb))**2+F(.0));sk=np.maximum(np.abs(p.y-h)*F(.8)-F(.045)*(1-q/F(R*1.15))-F(.012),(q-lobes)*F(.6));m.add(sk,['#33472a','#2b3f27','#3d5230'][k%3],'leaf',.01,rough=.022,rs=.05,vary=.35)
        if snow:m.add(np.maximum(np.abs(p.y-h-F(.035))*F(.8)-F(.028)*(1-q/F(R)),(q-lobes*F(.88))*F(.6)),'#e4ebf0','soil',.01,rough=.012,rs=.05)
    return m.mesh()
def leafy(i):
    m=Model(f'leafy{i}',(-.72,-.1,-.72),(.72,1.75,.72),.018,1900,60+i);p=m.p;g=m.rng;m.add(path(p,[(0,-.05,0),(.03,.4,.02),(-.02,.8,0)],[.075,.055,.04],.04),'#4d3a2c','wood',.02,rough=.008)
    for k in range(4):a=k*1.6+i;m.add(cap(p,(0,.55,0),(np.sin(a)*.32,1.0,np.cos(a)*.32),.035,.015),'#4d3a2c','wood',.02)
    d=None
    for k in range(13):
        a=k*2.4;r=.36*np.sqrt((k+.5)/13);c=(np.sin(a)*r,1.02+.42*g.random()*(1-r)+.12*(k%2),np.cos(a)*r);e=ell(p.at(c),(.24,.19,.24));d=e if d is None else smin(d,e,.03)
    m.add(d-F(.05)*m.noise(.11,2)-F(.03)*m.noise(.05,3),'#dcdcdc','leaf',0,rough=.0,vary=.3,tint=1);return m.mesh()
def deadtree():
    m=Model('dead',(-.72,-.1,-.72),(.72,1.75,.72),.0135,1900,70);p=m.p;g=m.rng;c='#4a4148';m.add(path(p,[(0,-.05,0),(.06,.35,.03),(-.04,.75,.0),(.05,1.1,.04)],[.12,.085,.065,.04],.05),c,'wood',.0,rough=.014)
    def br(a,o,L,r,n):
        d=o/np.linalg.norm(o);b=a+d*L*.5+g.normal(size=3)*.05;e=a+d*L+g.normal(size=3)*.08;m.add(path(p,[a,b,e],[r,r*.7,r*.25],.02),c,'wood',.02,rough=.004)
        if n:
            for _ in range(2):br(b if _ else a+d*L*.7,d+g.normal(size=3)*.8+np.array([0,.3,0]),L*.6,r*.55,n-1)
    for k in range(6):a=k*1.25;br(np.array([0,.5+.11*k,0]),np.array([np.sin(a),.75,np.cos(a)]),.5,.045,1)
    for k in range(4):a=k*1.57;m.add(path(p,[(0,.08,0),(np.sin(a)*.16,.03,np.cos(a)*.16),(np.sin(a)*.3,-.06,np.cos(a)*.3)],[.07,.05,.02],.03),c,'wood',.03)
    return m.mesh()
def basalt():
    m=Model('basalt',(-.62,-.1,-.62),(.62,1.75,.62),.0145,1900,80);p=m.p;g=m.rng
    for i in range(-2,3):
        for j in range(-2,3):
            x,z=(i+j*.5)*.215,j*.186;r=np.hypot(x,z)
            if r>.45:continue
            h=1.55-r*1.9+g.uniform(-.2,.2);u=p.at((x,0,z),(0,np.pi/6,0));m.add(prism(u,.104,max(.2,h),6,.12,.08)+F(.006)*np.sin(p.y*F(34)+F(i*2+j)),'#d8d8d8','rock',0,rough=.008,rs=.08,tint=1)
    return m.mesh()
def grass():
    m=Model('tuft',(-.2,-.03,-.2),(.2,.34,.2),.005,420,90);p=m.p;g=m.rng
    for k in range(13):a=k*2.4;r=.012*k;x,z=np.sin(a)*r*.6,np.cos(a)*r*.6;h=g.uniform(.13,.27);m.add(path(p,[(x,-.02,z),(x*1.5,h*.6,z*1.5),(x*2.6,h,z*2.6)],[.014,.01,.003],.01),'#d8d8d8','plain',0,vary=.3,tint=1)
    return m.mesh()

import functools
Fz=functools.partial
ALL=[Fz(f,b) for f in(steel,fire,frost,storm,venom,arcane,stone,light,shadow,wind) for b in(False,True)]+[ballista,plinth,castle,hall,gate]+[Fz(boulder,i) for i in range(3)]+[Fz(spruce,0),Fz(spruce,1),Fz(spruce,2,True),Fz(leafy,0),Fz(leafy,1),deadtree,basalt,grass]
