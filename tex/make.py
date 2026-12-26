# Tileable surface maps, made from noise. R height, G tone, B roughness.
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates
from scipy.spatial import cKDTree
N=512;rng=np.random.default_rng(7)
yy,xx=np.mgrid[0:N,0:N].astype(float)
def noise(beta,lo=1,hi=256,sx=1,sy=1):
    f=np.fft.fftfreq(N)*N;fx,fy=np.meshgrid(f*sx,f*sy);r=np.hypot(fx,fy);a=np.where((r>=lo)&(r<=hi),1/np.maximum(r,1)**beta,0)
    n=np.fft.ifft2(np.fft.fft2(rng.normal(size=(N,N)))*a).real;n-=n.mean();return n/n.std()
def n01(a,lo=1,hi=99):
    p,q=np.percentile(a,[lo,hi]);return np.clip((a-p)/(q-p),0,1)
def voro(k,jit=1):
    p=rng.random((k,2))*N if jit else None
    q=np.concatenate([p+[i*N,j*N] for i in(-1,0,1) for j in(-1,0,1)]);d,i=cKDTree(q).query(np.stack([xx.ravel(),yy.ravel()],1),k=2)
    return d[:,0].reshape(N,N),d[:,1].reshape(N,N),(i[:,0]%k).reshape(N,N)
def warp(a,amt,b=1.6,lo=2,hi=40):
    return map_coordinates(a,[yy+noise(b,lo,hi)*amt,xx+noise(b,lo,hi)*amt],order=1,mode='wrap')
def save(name,h,t,r):
    Image.fromarray((np.stack([np.clip(v,0,1) for v in(h,t,r)],-1)*255).astype(np.uint8)).save(f'{name}.webp',quality=88,method=6)
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
fine=n01(noise(.7,20,256));med=n01(noise(1.4,3,80));big=n01(noise(2,1,12))
def blocks(rows,wmin,wmax,gap,offset=True):
    H=N/rows;e=np.zeros((N,N));tone=np.zeros((N,N));px=xx+noise(1.7,4,60)*1.3;py=(yy+noise(1.7,4,60)*1.3)%N
    for r in range(rows):
        cuts=[0]
        while cuts[-1]<N-wmin:cuts.append(cuts[-1]+rng.uniform(wmin,wmax))
        cuts=np.array(cuts)/cuts[-1]*N;off=rng.uniform(0,N)
        m=(py>=r*H)&(py<(r+1)*H);x=(px[m]+off)%N;i=np.clip(np.searchsorted(cuts,x,side='right')-1,0,len(cuts)-2)
        dx=np.minimum(x-cuts[i],cuts[i+1]-x);dy=np.minimum(py[m]-r*H,(r+1)*H-py[m]);c=np.minimum(dx,dy);corner=np.hypot(np.maximum(0,9-dx),np.maximum(0,9-dy));c=np.where((dx<9)&(dy<9),9-corner,c)
        e[m]=c;tone[m]=rng.random(len(cuts))[i]
    return e,tone
# masonry
e,t=blocks(7,58,120,4);chip=n01(noise(1.1,8,120));edge=S(1,10,e-chip*7+2)
h=edge*(.62+.16*t)+.14*fine*edge+.1*med;tone=(.34+.34*t+.2*fine+.22*(big-.5))*(.45+.55*edge)
save('masonry',h,tone,.75+.2*fine-.1*edge)
# rock: folded strata and cracks
a=noise(1.9,1,120);r1=1-np.abs(warp(noise(1.7,2,60),7));r1=n01(r1);d1,d2,i=voro(26);cr=S(0,14,warp(d2-d1,9));facet=warp(rng.random(26)[i],6)
h=.42*n01(a)+.24*r1+.2*facet+.14*fine;h=h*(.55+.45*cr)
save('rock',n01(h),.28+.4*n01(gf(h,1.2,mode='wrap'))+.22*fine+.15*(big-.5),.8+.15*fine)
# roof tiles: overlapping rows
rows=9;H=N/rows;W=N/11;ry=np.floor(yy/H);x=(xx+noise(1.6,4,50)*1.1+(ry%2)*W/2)%N;ci=np.floor(x/W).astype(int);fx=(x/W)%1;fy=(yy/H)%1
rt=rng.random((rows,12))[ry.astype(int)%rows,ci%12];bow=1-(np.abs(fx-.5)*2)**4*.22;edge=S(0,.1,np.minimum(fx,1-fx));low=bow-.02-rt*.06;inside=S(0,.03,low-fy)
h=np.where(fy<low,.3+.6*fy,.12)*(.6+.4*edge)+.08*fine;save('roof',h,(.3+.4*rt+.16*fine)*(.4+.6*edge)*(.45+.55*inside),.7+.2*fine)
# wood: planks with grain
P=6;pw=N/P;pi=np.floor(xx/pw).astype(int);pf=(xx/pw)%1;g=noise(1.25,2,256,sx=1,sy=14);wv=noise(1.8,1,14)
ring=np.sin((pf*9+wv*1.1+rng.random(P)[pi]*9)*3.1)*.5+.5;gap=S(0,.06,np.minimum(pf,1-pf));grain=n01(g)
save('wood',(.45*grain+.25*ring+.3)*gap,(.26+.3*grain+.16*ring+.24*rng.random(P)[pi])*(.35+.65*gap),.72+.2*grain)
# metal: hammered plates, scratches, stains
d1,d2,i=voro(150);ham=n01(-gf(warp(d1,3),2,mode='wrap'));scr=np.zeros((N,N))
for k in range(150):
    a=rng.uniform(0,np.pi);x0,y0=rng.random(2)*N;L=rng.uniform(20,130);s=np.linspace(0,L,int(L*2));scr[((y0+np.sin(a)*s)%N).astype(int),((x0+np.cos(a)*s)%N).astype(int)]=rng.uniform(.4,1)
scr=gf(scr,.6,mode='wrap')*1.6;st=S(.55,.85,n01(noise(1.6,2,60)))
save('metal',.5+.3*ham-.25*scr+.08*fine-.12*st,.62+.16*ham+.3*scr-.34*st,.22+.2*ham+.55*st+.12*fine)
# hide: leather cells and wrinkles
d1,d2,i=voro(900);cell=S(0,7,warp(d2-d1,2));wr=n01(1-np.abs(warp(noise(1.5,3,50),6)))
save('hide',.5*cell+.3*wr+.2*fine,.36+.22*cell+.2*wr+.16*fine,.55+.3*fine)
# leaf: needles and shade between twigs
nd=n01(noise(.9,14,256,sx=2.6,sy=1)*.7+noise(.9,14,256,sx=1,sy=2.6)*.7);cl=n01(noise(1.3,5,40))
save('leaf',.6*nd+.4*cl,.12+.5*nd*cl+.3*cl*fine+.1*nd,.8+.15*fine)
# soil: grass blades above earth, used far away and as fine detail
bl=n01(noise(.75,18,256,sx=2.2,sy=.8));cl=n01(noise(1.7,2,30))
save('soil',.55*bl+.3*cl+.15*fine,.2+.38*bl+.24*cl+.2*fine,.85+.1*fine)
