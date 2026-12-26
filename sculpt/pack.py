# out/*.pkl -> rb/models.mjs
import pickle,glob,base64,json,sys,numpy as np
import fast_simplification as fs
from scipy.spatial import cKDTree
order=['raider','brute','drake','wraith','colossus','spider','frostking','storm','reaper','minotaur','twinlord','nameless']
names=[n[4:-4] for n in glob.glob('out/*.pkl')];names.sort(key=lambda n:(order.index(n) if n in order else 99,n))
blob=bytearray();meta={}
def planes(a):
    a=(np.asarray(a).ravel()&0xffff);blob.extend((a&255).astype(np.uint8).tobytes());blob.extend((a>>8).astype(np.uint8).tobytes())
def enc(pos,nor,extra,idx,lo,sc):
    g=np.clip((pos-lo)/sc*1023,0,1023).astype(np.int64);c=np.zeros(len(g),np.int64)
    for i in range(10):
        for k in range(3):c|=((g[:,k]>>i)&1)<<(3*i+k)
    o=np.argsort(c);new=np.empty(len(o),np.int64);new[o]=np.arange(len(o));idx=new[idx];pos,nor,extra=pos[o],nor[o],extra[o]
    r=idx.argmin(1);idx=np.stack([idx[np.arange(len(idx)),(r+k)%3] for k in range(3)],1);idx=idx[np.lexsort((idx[:,1],idx[:,0]))]
    extra=extra.copy();extra[:,:4]=np.minimum(255,np.round(extra[:,:4]/6)*6)
    at=len(blob)
    q=np.clip(np.round((pos-lo)/sc*4095),0,4095).astype('<u2');d=np.diff(q.astype(np.int32),axis=0,prepend=0).astype('<i4')
    planes(d.T)
    nb=(np.round(np.clip(nor,-1,1)*42)*3).astype(np.int8).T.tobytes();blob.extend(nb);blob.extend(extra.T.astype(np.uint8).tobytes())
    planes(np.diff(idx[:,0],prepend=0));planes(idx[:,1]-idx[:,0]);planes(idx[:,2]-idx[:,0]);return [at,len(pos),idx.size]
for n in names:
    m=pickle.load(open(f'out/{n}.pkl','rb'));lo=m['pos'].min(0);sc=(m['pos'].max(0)-lo).max()
    col=m['col'];col=col.mean(1,keepdims=True)*.38+col*.62 if n.startswith('site') and 1 else col;g=m['glow'][:,None]>0;m['col']=np.where(g,m['col'],col)
    ex=np.stack([*m['col'].T,m['ao']*255,m['layer']+16*(m['tint']>0),m['glow']*255,m['bone'],m['bw']*255],1).round()
    hi=enc(m['pos'],m['nor'],ex,m['idx'],lo,sc)
    if len(m['idx'])<1500:
        meta[n]=dict(lo=[round(float(a),4) for a in lo],s=round(float(sc),5),hi=hi,low=hi,bones=[]);continue
    v,t=fs.simplify(m['pos'],m['idx'].astype(np.int32),.66,agg=7);k=cKDTree(m['pos']).query(v)[1]
    meta[n]=dict(lo=[round(float(a),4) for a in lo],s=round(float(sc),5),hi=hi,low=enc(v,m['nor'][k],ex[k],t.astype(np.int64),lo,sc),bones=[[round(float(a),3) for a in b[:7]] for b in m['bones']])
import zlib;z=zlib.compress(bytes(blob),9)[2:-4]
s='''// Sculpted models, packed. Built offline.
export const meta=%s
const b=Uint8Array.from(atob("%s"),c=>c.charCodeAt(0))
export const blob=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())
'''%(json.dumps(meta,separators=(',',':')),base64.b64encode(z).decode())
open('game/models.mjs','w').write(s);print(len(names),'models raw',len(blob)//1024,'KB file',len(s)//1024,'KB')
