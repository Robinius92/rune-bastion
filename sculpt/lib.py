# Sculpting kit: signed distance shapes -> mesh with colour, occlusion, surface layer, glow and one bone per vertex.
import numpy as np,time
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates,gaussian_filter
import fast_simplification as fs
F=np.float32
LAYER=dict(masonry=0,rock=1,roof=2,wood=3,metal=4,hide=5,leaf=6,soil=7,ice=8,plain=9,cloth=10,gold=11)
def hexc(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16) for i in(0,2,4)],F)
def rot(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=[f(a) for a in(rx,ry,rz) for f in(np.cos,np.sin)]
    return (np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])).astype(F)
def smin(a,b,k):
    if k<=0:return np.minimum(a,b)
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
smax=lambda a,b,k:-smin(-a,-b,k)
class P:
    """points in some local frame"""
    def __init__(s,x,y,z):s.x,s.y,s.z=x,y,z
    def at(s,c=(0,0,0),r=None):
        x,y,z=s.x-F(c[0]),s.y-F(c[1]),s.z-F(c[2])
        if r is None:return P(x,y,z)
        m=rot(*r).T;return P(m[0,0]*x+m[0,1]*y+m[0,2]*z,m[1,0]*x+m[1,1]*y+m[1,2]*z,m[2,0]*x+m[2,1]*y+m[2,2]*z)
    def mir(s):return P(np.abs(s.x),s.y,s.z)
    def ring(s,n,off=0):
        a=np.arctan2(s.x,s.z)-F(off);w=F(2*np.pi/n);a=a-w*np.round(a/w);r=np.hypot(s.x,s.z);return P(r*np.sin(a),s.y,r*np.cos(a))
    def twist(s,k):c,n=np.cos(k*s.y),np.sin(k*s.y);return P(c*s.x-n*s.z,s.y,n*s.x+c*s.z)
def ell(p,r):
    a=np.sqrt((p.x/F(r[0]))**2+(p.y/F(r[1]))**2+(p.z/F(r[2]))**2)
    b=np.sqrt((p.x/F(r[0]**2))**2+(p.y/F(r[1]**2))**2+(p.z/F(r[2]**2))**2);return a*(a-1)/np.maximum(b,F(1e-6))
def box(p,h,r=.01):
    x,y,z=np.abs(p.x)-F(h[0]-r),np.abs(p.y)-F(h[1]-r),np.abs(p.z)-F(h[2]-r)
    return np.sqrt(np.maximum(x,0)**2+np.maximum(y,0)**2+np.maximum(z,0)**2)+np.minimum(np.maximum(x,np.maximum(y,z)),0)-F(r)
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb;a=np.array(a,F);d=np.array(b,F)-a;L=float(d@d)+1e-9
    x,y,z=p.x-a[0],p.y-a[1],p.z-a[2];t=np.clip((x*d[0]+y*d[1]+z*d[2])/F(L),0,1)
    return np.sqrt((x-t*d[0])**2+(y-t*d[1])**2+(z-t*d[2])**2)-(F(ra)+F(rb-ra)*t)
def path(p,pts,rs,k=.02):
    d=None
    for i in range(len(pts)-1):
        e=cap(p,pts[i],pts[i+1],rs[i],rs[i+1]);d=e if d is None else smin(d,e,k)
    return d
def cyl(p,r,h,rd=.01,r2=None):
    q=np.hypot(p.x,p.z);R=F(r) if r2 is None else F(r)+(F(r2-r))*np.clip(p.y/F(2*h)+.5,0,1)
    x,y=q-R+F(rd),np.abs(p.y)-F(h-rd);return np.hypot(np.maximum(x,0),np.maximum(y,0))+np.minimum(np.maximum(x,y),0)-F(rd)
def cone(p,r,h,flare=0):
    t=np.clip(p.y/F(h),0,1);q=np.hypot(p.x,p.z);R=F(r)*((1-t)+F(flare)*(1-t)**4);s=h/np.hypot(h,r)
    return np.maximum((q-R)*F(s),np.maximum(-p.y,p.y-F(h)))
def torus(p,R,r):return np.hypot(np.hypot(p.x,p.z)-F(R),p.y)-F(r)
def prism(p,r,h,n=6,tip=.3,base=0):
    a=np.arctan2(p.x,p.z);w=2*np.pi/n;a=a-w*np.round(a/w);q=np.hypot(p.x,p.z)*np.cos(a)
    return np.maximum(np.maximum(q-F(r),(q*F(tip*h/r)+(p.y-F(h)))/F(np.hypot(1,tip*h/r))),-p.y-F(base))
class Model:
    def __init__(s,name,lo,hi,vox,tris,seed=1,bones=()):
        s.name=name;s.lo=np.array(lo,F);s.hi=np.array(hi,F);s.v=vox;s.tris=tris;s.n=np.ceil((s.hi-s.lo)/vox).astype(int)+1
        ax=[s.lo[i]+np.arange(s.n[i],dtype=F)*F(vox) for i in range(3)]
        g=np.meshgrid(*ax,indexing='ij');s.p=P(*g);s.parts=[];s.rng=np.random.default_rng(seed);s.bones=list(bones);s._n={}
    def noise(s,size,seed=0):
        """smooth noise about -1..1 with features of the given size"""
        key=(size,seed)
        if key not in s._n:
            r=np.random.default_rng(seed*131+int(size*1e4)+7);m=np.maximum(4,np.ceil((s.hi-s.lo)/size).astype(int)+4)
            g=r.normal(size=m).astype(F);c=np.meshgrid(*[np.arange(n)*s.v/size+1 for n in s.n],indexing='ij')
            s._n[key]=(map_coordinates(g,c,order=2,mode='nearest')*F(.8)).astype(F)
        return s._n[key]
    def fbm(s,size,seed=0):return s.noise(size,seed)*F(.6)+s.noise(size*.5,seed+1)*F(.3)+s.noise(size*.25,seed+2)*F(.15)
    def ridge(s,size,seed=0):return 1-2*np.abs(s.noise(size,seed))
    def add(s,d,c,layer='plain',k=0,bone=0,glow=0,rough=0,rs=.06,seed=0,vary=.12,tint=0):
        """rough: displacement height, rs its size; vary: patchy colour; tint 1: takes the instance colour"""
        if rough:d=d-F(rough)*s.fbm(rs,seed)
        s.parts.append((d.astype(F),hexc(c),LAYER[layer],k,bone,glow,vary,tint));return s
    def cut(s,d,c=None,layer='plain',k=.0,glow=0):
        """carve d away from everything so far"""
        s.parts=[(smax(q[0],-d,k),)+q[1:] for q in s.parts]
        if c:s.parts.append((np.abs(d+F(s.v*.6))-F(s.v*.6),hexc(c),LAYER[layer],0,0,glow,.1,0))if glow else None
        return s
    def field(s):
        f=None
        for q in s.parts:f=q[0].copy() if f is None else smin(f,q[0],q[3])
        return f
    def mesh(s):
        t=time.time();f=s.field();f[0],f[-1]=np.maximum(f[0],s.v),np.maximum(f[-1],s.v);f[:,0]=np.maximum(f[:,0],s.v);f[:,-1]=np.maximum(f[:,-1],s.v);f[:,:,0]=np.maximum(f[:,:,0],s.v);f[:,:,-1]=np.maximum(f[:,:,-1],s.v)
        v,t3,_,_=marching_cubes(f,0);t3=t3[:,::-1];full=len(t3)
        if len(t3)>s.tris:
            v,t3=v.astype(F),t3.astype(np.int32)
            for agg in(5,7,9,12):
                if len(t3)<=s.tris*1.08:break
                v,t3=fs.simplify(v,t3,1-s.tris/len(t3),agg=agg)
        S=lambda a,q:map_coordinates(a,q.T,order=1,mode='nearest')
        e=.75;nor=np.stack([S(f,v+np.eye(3)[i]*e)-S(f,v-np.eye(3)[i]*e) for i in range(3)],1);nor/=np.linalg.norm(nor,axis=1)[:,None]+1e-9
        # sharp parts keep the face direction when the smooth one strays too far
        fn=np.cross(v[t3[:,1]]-v[t3[:,0]],v[t3[:,2]]-v[t3[:,0]]);acc=np.zeros_like(v)
        for i in range(3):np.add.at(acc,t3[:,i],fn)
        acc/=np.linalg.norm(acc,axis=1)[:,None]+1e-9
        if (acc*nor).sum(1).mean()<0:t3=t3[:,::-1];acc=-acc
        nor=nor*.75+acc*.25;nor/=np.linalg.norm(nor,axis=1)[:,None]+1e-9
        # which part owns the vertex
        D=np.stack([S(q[0],v) for q in s.parts],1);w=np.exp(-np.maximum(D-D.min(1)[:,None],0)/(s.v*.9));w/=w.sum(1)[:,None];own=D.argmin(1)
        col=w@np.stack([q[1] for q in s.parts]);glow=np.array([q[5] for q in s.parts],F)[own];tint=np.array([q[7] for q in s.parts],F)[own]
        vary=np.array([q[6] for q in s.parts],F)[own];lay=np.array([q[2] for q in s.parts])[own]
        n1=S(s.noise(.16,91),v);n2=S(s.noise(.05,92),v);col=col*(1+(vary*(n1*.7+n2*.5))[:,None])
        bone=np.array([q[4] for q in s.parts]);x=v[:,0]*s.v+s.lo[0]
        bw=np.zeros(len(v),F);bi=np.zeros(len(v),int)
        if s.bones:
            soft=np.exp(-np.maximum(D-D.min(1)[:,None],0)/.03);soft/=soft.sum(1)[:,None]
            for b in set(bone)-{0}:
                k=soft[:,bone==b].sum(1);m=k>bw;bw[m]=k[m];bi[m]=b
            side=np.array([len(b)>7 and b[7] for b in [()]+s.bones]);bi=np.where(side[bi]&(x<0),bi+1,bi)
        # occlusion: short marches over the hemisphere
        g=(1+5**.5)/2;K=40;i=np.arange(K);zz=1-(i+.5)/K;ph=2*np.pi*i/g;dirs=np.stack([np.sqrt(1-zz*zz)*np.cos(ph),np.sqrt(1-zz*zz)*np.sin(ph),zz],1)
        a=np.where(np.abs(nor[:,:1])>.8,[[0,1,0]],[[1,0,0]]);tx=np.cross(a,nor);tx/=np.linalg.norm(tx,axis=1)[:,None];ty=np.cross(nor,tx)
        ao=np.zeros(len(v),F);reach=min(.34,float((s.hi-s.lo).max())*.24)
        for d in dirs:
            w3=tx*d[0]+ty*d[1]+nor*d[2];vis=np.ones(len(v),F)
            for q in(.08,.17,.3,.48,.72,1.):
                r=q*reach/s.v;vis=np.minimum(vis,np.clip(S(f,v+nor*1.2+w3*r)*1.0/(r*s.v*.22)+.55,0,1))
            ground=np.clip(1+(w3[:,1]<-.05)*-1.*np.clip(1-(v[:,1]*s.v+s.lo[1])/.5,0,1)*.8,0,1);ao+=vis*ground
        ao=np.clip(ao/K*1.12,0,1)**1.25
        pos=v*s.v+s.lo
        print(f'{s.name:14s} vox {np.prod(s.n)/1e6:.1f}M full {full} -> {len(t3)} tris {len(pos)} verts  {time.time()-t:.1f}s',flush=True)
        s._n={};s.parts=[]
        return dict(name=s.name,pos=pos.astype(F),nor=nor.astype(F),ao=ao,col=np.clip(col,0,255),layer=lay,glow=glow,tint=tint,bone=bi,bw=bw,idx=t3.astype(np.uint32),bones=s.bones)
