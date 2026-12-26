# Adds or replaces single models in rb/models.mjs without rebuilding the others: python3 packadd.py name...
import sys,re,json,base64,zlib,pickle
src=open('sculpt/pack.py').read()
ns={};exec(src[:src.index('for n in names:')],ns)
s=open('game/models.mjs').read();meta=json.loads(re.search(r'export const meta=(.*)\n',s).group(1))
ns['blob'].extend(zlib.decompress(base64.b64decode(re.search(r'atob\("([^"]+)"\)',s).group(1)),-15))
body=src[src.index('for n in names:'):src.index('import zlib;')];ns['names']=sys.argv[1:];ns['meta']=meta;exec(body,ns)
z=zlib.compress(bytes(ns['blob']),9)[2:-4]
s=re.sub(r'export const meta=.*\n',lambda _:'export const meta='+json.dumps(meta,separators=(',',':'))+'\n',s,count=1);s=re.sub(r'atob\("[^"]+"\)',lambda _:'atob("'+base64.b64encode(z).decode()+'")',s,count=1)
open('game/models.mjs','w').write(s);print(len(meta),'models',len(s)//1024,'KB')
