# python build.py  ->  book.html (for the PDF) and ../site/book/index.html (the web edition)
import io,os,re,json,html,sys,random; import numpy as np, markdown
from PIL import Image, ImageEnhance
HERE=os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); sys.path.insert(0,HERE); import figs
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
SRC=json.load(io.open('sources.json',encoding='utf-8')); rd=lambda n:io.open(f'ch/{n}.md',encoding='utf-8').read()
TITLE='Ask the Harbour'; SUB='How things can answer our questions without giving us away'
md=lambda s:markdown.markdown(s,extensions=['smarty','sane_lists','attr_list'])
# ---- pictures ----
os.makedirs('img',exist_ok=True)
def pics():
    for f in os.listdir('pics'):
        o='img/'+f
        if os.path.exists(o) and os.path.getmtime(o)>max(os.path.getmtime('pics/'+f),os.path.getmtime('build.py')): continue
        i=Image.open('pics/'+f).convert('RGB'); n=f[:-4]
        if n in ('night','cover'): i=i.point(lambda v:min(255,int(255*((v/255)**.72)*1.12)))
        if n in ('storm','quay'): i=i.point(lambda v:min(255,int(255*((v/255)**.88)*1.06)))
        if n=='cover': i=i.crop((0,round(i.height*.10),i.width,round(i.height*.10)+round(i.width*10/7)))
        w,h=i.size
        CR={'t-house':(30,128,378,416),'t-factory':(38,96,378,268),'t-shop':(38,98,382,260)}
        if n in CR: q=w/650; i=i.crop(tuple(round(v*q) for v in CR[n]))
        if i.width>1700: i=i.resize((1700,round(i.height*1700/i.width)),Image.LANCZOS)
        i.save(o,quality=86)
# ---- chapter openers: an invented sea chart, a different one each time ----
def chart(n):
    r=np.random.RandomState(40+n); X,Y=np.meshgrid(np.linspace(0,7,150),np.linspace(0,5.6,120)); Z=np.zeros_like(X)
    for _ in range(9): cx,cy,s,a=r.uniform(-.5,7.5),r.uniform(-.5,6),r.uniform(.6,1.7),r.uniform(-1,1); Z+=a*np.exp(-((X-cx)**2+(Y-cy)**2*1.5)/(2*s*s))
    lv=np.linspace(Z.min(),Z.max(),13)[1:-1]; fig,ax=plt.subplots(); f=ax.contourf(X,Y,Z,levels=[Z.min()-1,lv[2],lv[4],lv[6],lv[8],Z.max()+1]); c=ax.contour(X,Y,Z,levels=lv); o=''
    def pth(q,cl): 
        d=''
        for v in q.to_polygons(closed_only=False): d+='M'+'L'.join(f'{a*100:.0f} {560-b*100:.0f}' for a,b in v[::2])+('Z' if cl else '')
        return d
    for col,fill in zip(f.collections,('#A9CBDD','#C3DBE6','#DBE8EA','#F3EFE4','#E6D9B8')): o+=''.join(f'<path d="{pth(p,1)}" fill="{fill}" fill-rule="evenodd"/>' for p in col.get_paths())
    for i,col in enumerate(c.collections): o+=''.join(f'<path d="{pth(p,0)}" fill="none" stroke="#2C6487" stroke-width="{1.5 if i%4==0 else .7}" opacity=".62"/>' for p in col.get_paths())
    plt.close(fig)
    for _ in range(38):
        x,y=r.uniform(.2,6.8),r.uniform(.2,5.4); z=Z[int(y/5.6*119),int(x/7*149)]; dp=(lv[8]-z)/(lv[-1]-lv[0])*26
        if dp>.6: o+=f'<text x="{x*100:.0f}" y="{560-y*100:.0f}" font-family="B612" font-size="11" fill="#14262E" opacity=".75">{int(dp)}<tspan font-size="7.5" dy="3">{int(dp*10%10)}</tspan></text>'
    cx,cy=r.uniform(4.9,5.7)*100,r.uniform(1.5,2.3)*100; o+=f'<g stroke="#A12A68" fill="none" transform="translate({cx:.0f} {cy:.0f})"><circle r="92" stroke-width="1.4"/><circle r="64" stroke-width=".8"/>'+''.join(f'<path d="M0 -92V-{82 if k%3 else 72}" stroke-width="{.8 if k%3 else 1.6}" transform="rotate({k*10})"/>' for k in range(36))+'<path d="M0 -112L7 -62H-7Z" fill="#A12A68" stroke="none"/></g>'
    # the course: one leg for each chapter
    p=[(60+i*42,500-60*np.sin(i/3.1+n)-i*9) for i in range(15)]; o+='<path d="M'+'L'.join(f'{a:.0f} {b:.0f}' for a,b in p[:n])+'" fill="none" stroke="#A12A68" stroke-width="2.6"/>'+'<path d="M'+'L'.join(f'{a:.0f} {b:.0f}' for a,b in p[n-1:])+'" fill="none" stroke="#A12A68" stroke-width="1.4" stroke-dasharray="3 7"/>'+f'<circle cx="{p[n-1][0]:.0f}" cy="{p[n-1][1]:.0f}" r="8" fill="#A12A68" stroke="#fff" stroke-width="2.5"/>'
    return f'<svg viewBox="0 0 700 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{o}</svg>'
# ---- words ----
def body(s,web,num,refs):
    K=[]; keep=lambda h:(K.append(h),f'\n\nXBLOCK{len(K)-1}X\n\n')[1]; I=lambda t:re.sub(r'^<p>|</p>$','',md(t))
    def fig(m):
        k,n=m.group(1),m.group(2); alt,cap=((m.group(3) or '|').lstrip('|').split('|',1)+[''])[:2] if m.group(3) else ('','')
        if k=='tbl': return keep(f'<div class="tw">{figs.TAB[n]()}</div>')
        inner=f'<img src="img/{n}.jpg" alt="{html.escape(alt)}" loading="{"lazy" if web else "eager"}">' if k=='pic' else f'<div class="sv">{figs.svg(n,alt)}</div>'
        return keep(f'<figure class="{k} {n}">{inner}<figcaption>{I(cap)}</figcaption></figure>')
    s=re.sub(r'^:::seat (.+?)\n(.*?)\n:::$',lambda m:keep(f'<aside class="seat"><b>The {m.group(1).lower() if m.group(1)!="Industry" else "industry"} seat</b>{md(m.group(2))}</aside>'),s,flags=re.S|re.M)
    s=re.sub(r'^:::try\n(.*?)\n:::$',lambda m:keep(f'<aside class="try"><b>Try it in the harbour</b>{md(m.group(1))}</aside>'),s,flags=re.S|re.M)
    s=re.sub(r'\[\[(pic|svg|tbl):([\w-]+)((?:\|[^\]]*)?)\]\]',fig,s)
    def ref(m):
        k=m.group(1)
        if k not in refs: refs.append(k)
        n=refs.index(k)+1; return f'<sup><a href="#s{num}-{n}">{n}</a></sup>'
    s=re.sub(r'\[\^(\w+)\]',ref,s); return re.sub(r'<p>XBLOCK(\d+)X</p>',lambda m:K[int(m.group(1))],md(s))
def make(web):
    ch=[];src=[]
    for n in range(1,16):
        s=rd(f'{n:02d}'); t=re.match(r'# (.+)',s).group(1); e=re.search(r'^> (.+)$',s,re.M).group(1); s=s.split('\n',2)[2]; refs=[]; b=body(s,web,n,refs); t=t.replace("'",'’')
        ch.append((n,t,f'<section class="ch" id="c{n}"><header class="open">{chart(n)}<div class="ot"><div class="no">{n}</div><h1>{t}</h1><p>{md(e)[3:-4]}</p></div></header>{b}</section>'))
        if refs: src.append(f'<h3>Chapter {n}. {t}</h3><ol>'+''.join(f'<li id="s{n}-{i+1}">{SRC[k]}</li>' for i,k in enumerate(refs))+'</ol>')
    back=body(rd('back'),web,99,[]); parts=re.split(r'(?=<h2 id=)',back); secs=''.join(f'<section class="bk">{p}</section>' for p in parts if p.strip())
    ids=re.findall(r'<h2 id="(\w+)">(.+?)</h2>',back)
    first=[i for i,(a,_) in enumerate(ids) if a=='try'][0]
    k=secs.index('<section class="bk"><h2 id="try"'); srcs=f'<section class="bk src"><h2 id="sources">Sources</h2><p>Read in December 2026. A figure in the text without a number is either arithmetic from a numbered one, a number from the simulator, or marked as a guess.</p>{"".join(src)}</section>'
    toc=[(f'c{n}',str(n),t) for n,t,_ in ch]+[(a,'',b) for a,b in ids[:first]]+[('sources','','Sources')]+[(a,'',b) for a,b in ids[first:]]
    return ch,secs[:k]+srcs+secs[k:],toc,body(re.sub(r'^# ','## ',rd('00')),web,0,[])
F=lambda d:''.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-style:{s};font-display:swap;src:url("{d}{f}")format("woff2")}}' for n,w,s,f in FONTS)
FONTS=[('Source Serif 4',w,s,f'source-serif-4-latin-{w}-{s}.woff2') for w in (400,600) for s in ('normal','italic')]+[('Barlow Condensed',600,'normal','barlow-condensed-latin-600-normal.woff2'),('B612',400,'normal','b612-latin-400-normal.woff2'),('B612',600,'normal','b612-latin-700-normal.woff2'),('B612',400,'italic','b612-latin-400-italic.woff2'),('B612 Mono',400,'normal','b612-mono-latin-400-normal.woff2')]
BASE='''*{box-sizing:border-box}:root{--ink:#14262E;--mut:#55646A;--paper:#FBF8F0;--buff:#EFE6CE;--mag:#A12A68;--blue:#2C6487;--green:#1F6A5C;--red:#B23F26;--line:#D8D0BC}
body{margin:0;color:var(--ink);font-family:"Source Serif 4",Georgia,serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;hyphens:manual}
h1,h2,h3{font-family:"Barlow Condensed",sans-serif;font-weight:600;line-height:1.08;text-wrap:balance}sup{line-height:0;font-size:.68em}sup a{color:var(--mag);text-decoration:none;font-family:B612}a{color:var(--blue)}
figure{margin:1.5em 0}figure img,figure svg{display:block;width:100%;height:auto}figcaption{font-family:B612,sans-serif;font-size:.8em;line-height:1.45;color:var(--mut);margin-top:.55em}figcaption p{margin:0}
aside{font-size:.97em}aside>b{display:block;font-family:"Barlow Condensed";font-size:1.12em;margin-bottom:.15em}aside p{margin:0}.seat{border-left:3px solid var(--mag);padding:.1em 0 .15em 1em;margin:1.3em 0;font-style:italic}.seat>b{font-style:normal;color:var(--mag)}
.try{background:#DCE7E2;border-radius:6px;padding:.85em 1.1em 1em;margin:1.6em 0 0}.try>b{color:var(--green)}.try p,.try{font-family:B612,sans-serif;font-size:.88em;line-height:1.5}.try>b{font-size:1.3em}
blockquote{margin:1.2em 0;padding:.75em 1.1em;background:var(--buff);border-radius:6px}blockquote p{margin:0}
.tw{margin:1.4em 0;overflow-x:auto}table{border-collapse:collapse;width:100%;font-family:B612,sans-serif;font-size:.8em;line-height:1.4}th{text-align:left;font-family:"Barlow Condensed";font-size:1.22em;border-bottom:1.5px solid var(--ink);padding:.3em .7em .3em 0;vertical-align:bottom}td{border-bottom:1px solid var(--line);padding:.42em .7em .42em 0;vertical-align:top}.num th:not(:first-child),.num td:not(:first-child){text-align:right;font-variant-numeric:tabular-nums}.sum td{font-weight:600;border-bottom:1.2px solid var(--ink)}
.open{position:relative;color:var(--ink)}.open svg{display:block}.no{font-family:"Barlow Condensed";color:var(--mag);line-height:.8}'''
PRINT='''@page{size:7in 10in;margin:0 0 .8in;background:#FBF8F0;@bottom-center{content:counter(page);font:8.5pt B612;color:#55646A}}
@page bleed{size:7in 10in;margin:0;@bottom-center{content:none}}
@page plain{size:7in 10in;margin:0;@bottom-center{content:none}}
.ch#c5,.ch#c10,.ch#c11,.ch#c12,.ch#c15{font-size:10.2pt;line-height:1.44}
.ch#c5,.ch#c10,.ch#c11,.ch#c12{font-size:9.95pt;line-height:1.41}.ch#c5 h2,.ch#c10 h2,.ch#c11 h2,.ch#c12 h2{margin-top:1.05em}.ch#c5 .try,.ch#c10 .try{margin-top:.8em}
.toc,.pre,.ch,.bk{padding:.82in .85in 0;box-decoration-break:clone;-webkit-box-decoration-break:clone}
body{font-size:10.5pt;line-height:1.48;background:#FBF8F0}p{margin:0 0 .72em;orphans:3;widows:3}h2{font-size:19pt;margin:1.35em 0 .45em;break-after:avoid}h3{font-size:13pt;margin:1.2em 0 .3em;break-after:avoid}li{margin:.28em 0}ul{padding-left:1.25em;margin:.5em 0 .9em}ol{padding-left:1.7em;margin:.5em 0 .9em}figure,aside,blockquote,tr{break-inside:avoid}.tw{break-inside:avoid;overflow:visible}
.cover{page:bleed;height:10in;break-after:page;position:relative;color:#fff}.cover img{display:block;width:7in;height:10in;object-fit:cover}.cover div{position:absolute;left:.7in;right:.7in}.cover h1{font-size:67pt;line-height:.9;margin:0}.ct{top:.8in}.ct p{font:14.5pt/1.4 B612;margin:.25in 0 0;max-width:4.6in}.cb{bottom:.65in;font:600 19pt "Barlow Condensed"}
.tt{page:plain;break-after:page;padding:2.4in .85in 0}.tt h1{font-size:44pt;margin:0 0 .15in}.tt p{font:12pt/1.5 B612;color:var(--mut);margin:0 0 .1in;max-width:4.4in}.tt .by{color:var(--ink);margin-top:.5in}
.toc{break-after:page}.toc h2,.pre h2{margin-top:0;font-size:27pt}.toc a{display:flex;color:var(--ink);text-decoration:none;font-size:11pt;padding:3.4pt 0;border-bottom:1px solid var(--line)}.toc b{width:.42in;color:var(--mag);font:600 13pt/1.2 "Barlow Condensed"}.toc i{font-style:normal;flex:1}.toc em{font:9.5pt/1.7 B612;color:var(--mut)}.pre{break-after:page;font-size:10.1pt;line-height:1.46}figure.svg,.tw{break-before:avoid}figure.svg{margin-left:-.3in;margin-right:-.3in}figure.svg figcaption{padding:0 .3in}
.ch{break-before:page}.open{margin:-.82in -.85in .3in;break-inside:avoid}.open svg{width:7in;height:2.7in}.ot{padding:.3in .85in 0}.no{font-size:50pt;float:left;width:.82in}.ot h1{font-size:33pt;margin:0;padding-left:.82in;line-height:1}.ot p{margin:.12in 0 0;padding-left:.82in;font:10.5pt/1.45 B612;color:var(--mut)}
.pic img{border-radius:3px;max-height:3.35in;object-fit:cover}.t-house img,.t-factory img,.t-shop img{max-height:none}.bk{break-before:page}.bk h2{font-size:27pt;margin-top:0}.src{font-size:8.8pt;line-height:1.42}.src h3{font-size:11pt}.src li{overflow-wrap:anywhere;margin:.2em 0}'''
WEB='''html{scroll-behavior:smooth;scroll-padding-top:64px;-webkit-text-size-adjust:100%}body{background:var(--paper);font-size:19px;line-height:1.62}p{margin:0 0 1.05em}h2{font-size:1.85em;margin:1.7em 0 .5em}h3{font-size:1.25em}main{max-width:720px;margin:0 auto;padding:0 22px 90px}li{margin:.4em 0}
.bar{position:sticky;top:0;z-index:5;display:flex;gap:18px;align-items:center;background:var(--ink);color:#fff;padding:0 20px;height:52px;font:600 19px "Barlow Condensed"}.bar a{color:#fff;text-decoration:none;white-space:nowrap}.bar span{flex:1}.bar i{position:absolute;left:0;bottom:0;height:3px;width:0;background:#F2B632}
.cover{position:relative;height:min(92vh,900px);color:#fff;overflow:hidden;background:#14262E}.cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 70%}.cover div{position:relative;max-width:1100px;margin:0 auto;padding:9vh 24px 0}.cover h1{font-size:clamp(58px,11vw,132px);line-height:.9;margin:0}.cover p{font:clamp(16px,2vw,22px)/1.45 B612;max-width:24em;margin:.9em 0}.cover .cb{font:600 24px "Barlow Condensed";padding-top:0}.tt{display:none}
.cover::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,#0c1b22cc,#0c1b2266 45%,#0c1b2200 75%)}.cover div{z-index:1}@media(max-width:700px){.bar .wide{display:none}figure.svg{overflow-x:auto}figure.svg svg{min-width:600px}figure.svg figcaption{position:sticky;left:0;max-width:calc(100vw - 44px)}}.toc{padding-top:52px}.toc a{display:flex;gap:14px;color:var(--ink);text-decoration:none;padding:9px 0;border-bottom:1px solid var(--line)}.toc a:hover i{color:var(--mag)}.toc b{width:34px;color:var(--mag);font:600 23px/1.3 "Barlow Condensed"}.toc i{font-style:normal}.toc em{display:none}
.ch{padding-top:88px}.open svg{height:300px;width:100%;border-radius:8px}.ot{display:grid;grid-template-columns:auto 1fr;gap:0 22px;padding:26px 0 18px}.no{font-size:92px;grid-row:span 2}.ot h1{font-size:clamp(38px,6.5vw,58px);margin:0}.ot p{margin:.5em 0 0;font:16px/1.5 B612;color:var(--mut)}
figure{margin:2em 0}.pic img{border-radius:6px}@media(min-width:1000px){.pic{margin-left:-110px;margin-right:-110px}.pic figcaption{padding:0 110px}.t-shop,.t-house,.t-factory{margin-left:0;margin-right:0}.t-shop figcaption,.t-house figcaption,.t-factory figcaption{padding:0}}.sv{overflow-x:auto}.sv svg{min-width:560px}.bk{padding-top:56px}.src{font-size:15px;line-height:1.5}.src li{overflow-wrap:anywhere}a:focus-visible{outline:3px solid #F2B632;outline-offset:2px}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}'''
def out(web,pages={}):
    ch,back,toc,pre=make(web); T=''.join(f'<a href="#{a}"><b>{b}</b><i>{c}</i><em>{pages.get(a,"")}</em></a>' for a,b,c in toc)
    css=(F('../fonts/')+BASE+WEB) if web else (F('fonts/')+BASE+PRINT); bar='<nav class="bar"><a href="../">Open the harbour</a><span></span><a href="#contents">Contents</a><a href="ask-the-harbour.pdf">PDF</a><a class="wide" href="../framework/">Framework</a><a class="wide" href="../proposal/">Proposal</a><i id="pg"></i></nav>' if web else ''
    js='<script>addEventListener("scroll",()=>{const d=document.documentElement;document.getElementById("pg").style.width=100*d.scrollTop/(d.scrollHeight-d.clientHeight)+"%"},{passive:true})</script>' if web else ''
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{TITLE}</title><meta name="author" content="Muthukumar"><meta name="description" content="{SUB}. A book by Muthukumar, with a harbour you can run in your browser."><link rel="icon" href="../icon.svg"><style>{css}</style></head><body>{bar}
<section class="cover"><img src="img/cover.jpg" alt="A container ship under cranes before dawn"><div class="ct"><h1>Ask the<br>Harbour</h1><p>{SUB}</p></div><div class="cb">Muthukumar</div></section><section class="tt"><h1>{TITLE}</h1><p>{SUB}</p><p class="by">Muthukumar</p><p style="margin-top:2.3in;font-size:9pt">First edition, December 2026. © 2026 Muthukumar. The text and drawings may be shared and adapted with credit, under the Creative Commons Attribution 4.0 licence.</p></section>
<main><section class="toc"><h2 id="contents">Contents</h2>{T}</section><section class="pre">{pre}</section>{"".join(c for _,_,c in ch)}{back}</main>{js}</body></html>'''
if __name__=='__main__':
    import shutil; pics(); os.makedirs('fonts',exist_ok=True); NM='../app/node_modules/@fontsource/'
    for _,_,_,f in FONTS:
        p='source-serif-4' if f.startswith('source') else 'barlow-condensed' if f.startswith('barlow') else 'b612-mono' if 'mono' in f else 'b612'; shutil.copy(NM+p+'/files/'+f,'fonts/'+f)
    pg=json.load(open('pages.json')) if os.path.exists('pages.json') else {}
    io.open('book.html','w',encoding='utf-8').write(out(False,pg))
    W='../site/book'; os.makedirs(W+'/img',exist_ok=True); os.makedirs('../site/fonts',exist_ok=True); w=out(True); io.open(W+'/index.html','w',encoding='utf-8').write(w)
    for f in set(re.findall(r'img/([\w-]+\.jpg)',w)): shutil.copy('img/'+f,W+'/img/'+f)
    for f in os.listdir('fonts'): shutil.copy('fonts/'+f,'../site/fonts/'+f)
    print(len(re.sub('<[^>]+>',' ',re.sub('<svg.*?</svg>','',w,flags=re.S)).split()),'words')
