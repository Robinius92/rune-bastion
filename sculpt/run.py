import sys,pickle,importlib,os
mod=sys.argv[1];only=set(sys.argv[2:]);m=importlib.import_module(mod);os.makedirs('out',exist_ok=True)
from multiprocessing import Pool
def go(i):
    r=m.ALL[i]();pickle.dump(r,open(f'out/{r["name"]}.pkl','wb'));return r['name']
if __name__=='__main__':
    ids=[int(a) for a in only] or range(len(m.ALL))
    with Pool(2,maxtasksperchild=2) as p:print(p.map(go,ids,chunksize=1))
