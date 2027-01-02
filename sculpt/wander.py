# The Crossroads, ultimate of the Wanderer: a hooded traveller in stone before a ring of twelve gems.
# python3 sculpt/run.py wander 0, then packadd.py ownTheCrossroads
from crowns import *
GEMS=['#c83a34','#ff7a26','#ffc63a','#a8c840','#4fc060','#3fd0b0','#4fc8e8','#3f8cff','#8fd8ff','#8a6cff','#b060ff','#e070d8']
def crossroads():
    m=new('ownTheCrossroads',1.72,8000,3,.6);p=m.p
    m.add(octo(p,.54,.5,.1),S3,'masonry',0,rough=.006);m.add(cyl(p.at((0,.13,0)),.37,.04,.01),S2,'masonry',0,rough=.006)
    for a in range(4):
        x,z=np.sin(a*PI/2),np.cos(a*PI/2);m.add(box(p.at((float(x)*.4,.105,float(z)*.4),(0,a*PI/2,0)),(.1,.02,.16),.008),'#a08a62','masonry',.004)
        x,z=np.sin(a*PI/2+PI/4),np.cos(a*PI/2+PI/4);blk(m,p.at((float(x)*.42,.2,float(z)*.42),(0,a*PI/2+PI/4,0)),(.05,.13,.035),S1,a,.015,'masonry')
    # robe in folds, shoulders, hood
    r=lathe(p,[(.15,.3),(.3,.25),(.6,.17),(.86,.18),(.98,.12),(1.04,.07)])
    m.add(r+F(.016)*np.sin(np.arctan2(p.x,p.z)*F(11)),'#463c58','cloth',.01,rough=.008,rs=.05)
    m.add(ell(p.at((0,1.12,-.01),(.15,0,0)),(.135,.165,.145)),'#51456a','cloth',.03,rough=.006);m.add(cone(p.at((0,1.22,-.05),(-.5,0,0)),.09,.14),'#51456a','cloth',.03)
    m.cut(ell(p.at((0,1.1,.13)),(.085,.11,.1)));m.add(ell(p.at((0,1.09,.05)),(.07,.09,.05)),'#15101c','plain')
    m.add(ell(p.at((-.03,1.115,.098)),(.013,.009,.01)),'#b070ff','plain',0,0,1,vary=0);m.add(ell(p.at((.03,1.115,.098)),(.013,.009,.01)),'#ffc040','plain',0,0,1,vary=0)
    m.add(cyl(p.at((0,.86,.16),(PI/2-.1,0,0)),.06,.014,.004),GO,'gold')
    # arm and staff with a lantern
    m.add(path(p,[(.13,.9,.02),(.24,.76,.12),(.3,.8,.24)],[.07,.06,.035],.02),'#463c58','cloth',.02)
    m.add(path(p,[(.31,.12,.25),(.3,.8,.25),(.31,1.3,.24)],[.02,.018,.016],.01),'#6a4a30','wood',.004)
    m.add(path(p,[(.31,1.3,.24),(.33,1.37,.28),(.31,1.37,.35)],[.016,.013,.01],.01),IR,'metal',.006);m.add(cyl(p.at((.31,1.31,.35)),.04,.012,.004),GO,'gold');m.add(ell(p.at((.31,1.24,.35)),(.045,.055,.045)),'#fff0c8','plain',0,0,1,vary=.1);m.add(cyl(p.at((.31,1.17,.35)),.04,.01,.004),GO,'gold')
    # the ring of twelve behind
    q=p.at((0,1.06,-.2),(PI/2,0,0));m.add(torus(q,.42,.03),BR,'gold',.003);m.add(torus(q,.35,.012),GO,'gold',.003)
    for x in(-.2,.2):m.add(path(p,[(x,.14,-.24),(x*1.2,.66,-.22)],[.045,.03],.01),S2,'masonry',.01)
    for i,c in enumerate(GEMS):
        a=i/12*2*PI;m.add(ell(p.at((float(np.sin(a))*.42,1.06+float(np.cos(a))*.42,-.185)),(.042,.042,.045)),c,'plain',0,0,1,vary=.15)
    for a in(0,PI/2,PI,-PI/2):m.add(cone(p.at((float(np.sin(a))*.47,1.06+float(np.cos(a))*.47,-.2),(0,0,-a)),.03,.09),GO,'gold')
    return m.mesh()
ALL=[crossroads]
