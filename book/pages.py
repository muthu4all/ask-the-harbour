import fitz,json,re; d=fitz.open('../ask-the-harbour.pdf'); L=[l for p in d for l in p.get_links() if l.get('kind') in (1,4)]; toc=[]; P={}
import html
from io import open
h=open('book.html',encoding='utf-8').read(); ids=re.findall(r'<a href="#(\w+)"><b>',h)
i=0
for n in range(min(8,len(d))):
    for l in d[n].get_links():
        if l['kind'] in (1,4) and i<len(ids) and l['page']>3: P[ids[i]]=l['page']+1; i+=1
json.dump(P,open('pages.json','w')); print(len(d),'pages',len(ids),'links',P)
