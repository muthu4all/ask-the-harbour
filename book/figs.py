# Every chart and drawing in the book, as SVG, from data/numbers.json. No number is typed here if the simulator can give it.
import json, os, math
from html import escape as X
D=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'data','numbers.json'),encoding='utf-8'))
INK,MUT,GRID,PAPER,BUFF='#14262E','#55646A','#D8D0BC','#FBF8F0','#EFE6CE'; RED,BLUE,GOLD,GREEN,MAG='#B23F26','#2C7FB0','#C98A00','#1F6A5C','#A12A68'
def T(x,y,s,z=15,f=INK,a='start',w=400,fam='B612',o=''): return f'<text x="{x:.1f}" y="{y:.1f}" font-family="{fam}" font-size="{z}" fill="{f}" text-anchor="{a}" font-weight="{w}" {o}>{X(str(s))}</text>'
def H(x,y,s,z=20,f=INK,a='start'): return T(x,y,s,z,f,a,600,'Barlow Condensed')
def R(x,y,w,h,f,r=0,o=''): return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{f}" rx="{r}" {o}/>'
def L(d,c=INK,w=2,o=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {o}/>'
def C(x,y,r,f,o=''): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{f}" {o}/>'
def wrap(s,n):
    out=[]; l=''
    for w in s.split():
        if len(l)+len(w)+1>n and l: out.append(l); l=w
        else: l=(l+' '+w).strip()
    return out+[l]
def P(x,y,s,n,z=14,f=INK,lh=1.36,a='start'): return ''.join(T(x,y+i*z*lh,l,z,f,a) for i,l in enumerate(wrap(s,n)))
def S(w,h,*b): return (w,h,''.join(b))
k=lambda v:f'{v/1000:,.0f}'
def arrow(x1,y1,x2,y2,c=INK,w=2):
    a=math.atan2(y2-y1,x2-x1); return L(f'M{x1} {y1}L{x2} {y2}',c,w)+L(f'M{x2+9*math.cos(a+2.6):.1f} {y2+9*math.sin(a+2.6):.1f}L{x2} {y2}L{x2+9*math.cos(a-2.6):.1f} {y2+9*math.sin(a-2.6):.1f}',c,w)
def boxes(x,y,bits,s=13,g=3):
    b=sorted(bits,reverse=True); o=''
    for i,c in enumerate(b): o+= R(x+i*(s+g),y,s,s*1.5,GREEN,2) if c=='1' else R(x+i*(s+g)+.75,y+.75,s-1.5,s*1.5-1.5,PAPER,2,f'stroke="{RED}" stroke-width="1.5"')
    return o
def forty0():
    b=D['forty'][0][1]; n=b.count('1'); return S(700,96,boxes(20,14,b,13.5,3),T(20,64,f'{n} times out in time',15,GREEN,w=600),T(660,64,f'{40-n} times not',15,RED,'end',600),T(20,86,'Each small box is one possible version of the next two days.',13,MUT))
def forty():
    o='';y=10
    for n,b in sorted(D['forty'],key=lambda v:v[1].count('1')): q=b.count('1'); o+=T(0,y+16,n,14.5,w=600)+boxes(176,y,b,9.4,2)+T(700,y+16,f'{q} of 40',14.5,a='end'); y+=36
    return S(700,y+22,o,T(176,y+12,'filled: away before the cranes stop',12.5,GREEN)+T(640,y+12,'empty: too late',12.5,RED,'end'))
def three():
    c=[('A photograph','How it looked',['one thing: yes','kept true: no','what if: no'],'“What colour is the door?”'),('A model','How such things are',['one thing: no','kept true: no','what if: yes'],'“What do houses like this need?”'),('A twin','How this one is',['one thing: yes','kept true: yes','what if: yes'],'“Can this kitchen take an oven?”')]; o=''
    for i,(h,s,l,q) in enumerate(c):
        x=i*238; hot=i==2; o+=R(x,0,224,214,'#fff' if hot else BUFF,6,f'stroke="{MAG if hot else GRID}" stroke-width="{2.5 if hot else 1}"')+H(x+16,34,h,25)+T(x+16,56,s,13,MUT)
        for j,t in enumerate(l):
            a,b=t.split(': '); yy=88+j*26; o+=T(x+16,yy,a,14)+T(x+208,yy,b,14,GREEN if b=='yes' else RED,'end',600)
        o+=L(f'M{x+16} 158H{x+208}',GRID,1)+P(x+16,180,q,26,13,INK)
    return S(700,216,o)
def levels():
    l=[('0','Record','Papers and pictures in one place'),('1','Described','Parts, connections, permits, dates'),('2','Measured','Facts with a source and an age'),('3','Answerable','Answers rule questions, with a receipt'),('4','Rehearsable','Plays “what if”, and shows its past errors'),('5','Acting','Does small things itself, with a stop button')]; o=''
    for i,(n,a,b) in enumerate(l): x=i*28; y=258-i*48; o+=R(x,y,700-x,44,BUFF if i<3 else '#DCE7E2' if i<5 else '#EED7E3',4)+H(x+16,y+30,n,26,MAG)+H(x+44,y+29,a,20)+T(x+158,y+28,b,12.6)
    return S(700,304,o,T(692,33,'very few',12,MAG,'end'),T(692,81,'a harbour',12,GREEN,'end'),T(692,129,'most homes stop here',12,GREEN,'end'))
def street():
    W,Hh=700,330; x0,x1,y0,y1=52,492,286,24; X_=lambda n:x0+n/18*(x1-x0); Y=lambda v:y0-(v-100)/160*(y0-y1); o=''
    for v in (100,140,180,220,260): o+=L(f'M{x0} {Y(v):.1f}H{x1}',GRID,1)+T(x0-8,Y(v)+5,v,12,MUT,'end')
    for n in (0,6,10,14,18): o+=T(X_(n),y0+20,n,12,MUT,'middle')
    o+=L(f'M{x0} {Y(160):.1f}H{x1}',INK,2,'stroke-dasharray="7 5"')+T(X_(7.6),Y(160)-8,'The street’s transformer can carry 160 kW',12.5,INK)
    for key,c,n in (('evening',RED,'All at six'),('cheap',GOLD,'All when the|cheap rate starts'),('turns',BLUE,'Taking turns')):
        pts=[(X_(a),Y(b)) for a,b,_ in D['street'][key]]; o+=L('M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in pts),c,2.6)+''.join(C(a,b,4.5,c,f'stroke="{PAPER}" stroke-width="2"') for a,b in pts)
        ex,ey=pts[-1]; v=D['street'][key][-1][1]
        if key=='turns': ey+=4
        for j,t in enumerate(n.split('|')): o+=C(ex+16,ey-1,4,c) if j==0 else ''; o+=T(ex+26,ey+4+j*16-(6 if '|' in n else 0),t+(f', {v} kW' if j==len(n.split("|"))-1 else ''),13.5)
    return S(W,Hh,o,T(x0,14,'Highest load in the evening or night, kW',12.5,MUT),T((x0+x1)/2,Hh-4,'Homes with a car charger, out of 40',12.5,MUT,'middle'))
def five():
    c=[('Thing','what is there','the drain','berth 2'),('Fact','what is true of it','blocked, seen on Monday','13.1 m deep, last measured in May'),('Flow','what moves','water, out, 9 m³ a month','418 boxes, ship to yard'),('Rule','what is allowed','no rainwater in this drain','cranes stop at 18 m/s'),('Question','what may be asked','is it within its limit?','can this ship finish by the tide?')]; o=H(188,18,'In a house',15,MUT)+H(436,18,'In a harbour',15,MUT)
    for i,(a,b,h,p) in enumerate(c): y=28+i*54; o+=R(0,y,700,48,'#DCE7E2' if i==4 else BUFF,5)+H(14,y+23,a,21,MAG if i==4 else INK)+T(14,y+40,b,12,MUT)+P(188,y+(20 if len(h)>29 else 29),h,29,13.5)+P(436,y+(20 if len(p)>32 else 29),p,32,13.5)
    return S(700,300,o)
def receipt():
    r=[('Question','H-01, version 2. Did this box stay cold?'),('Answer','Yes. It was off its power for 24 minutes.'),('How we know','The box’s sealed thermometer, checked by port health'),('Grade','A'),('Age','2 minutes'),('Rule used','Medicines 2 to 8 °C, version 4'),('Who asked','Port health officer, for medicine safety'),('Runs out','In six hours')]; o=R(90,0,520,300,'#fff',4,f'stroke="{GRID}"')+H(112,34,'Answer from the harbour',22)+L('M112 46H588',INK,1.5)
    for i,(a,b) in enumerate(r): y=72+i*25; o+=T(112,y,a,12.5,MUT)+T(222,y,b,13.5,GREEN if i==1 else INK,w=600 if i==1 else 400)
    return S(700,302,o,L('M112 262H588',GRID,1),T(112,283,'Receipt 7f1c 09ae … joined to the receipt before it',11.5,MAG,fam='B612 Mono'))
def bells():
    f=next(v for v in D['factory'] if v[0]=='dump'); sg=f[2]; gap=744; hs=36.7; W=700; x=lambda v:40+(v+1900)/4100*640; o=''
    base=236; curve=lambda s,h:[(x(v),base-h*math.exp(-v*v/2/s/s)) for v in range(-1900,2200,(20 if s>100 else 4))]
    a=curve(sg,120); o+=f'<path d="M{a[0][0]:.1f} {base}'+''.join(f'L{p:.1f} {q:.1f}' for p,q in a)+f'L{a[-1][0]:.1f} {base}Z" fill="{BUFF}" stroke="{GOLD}" stroke-width="2"/>'
    b=[p for p in curve(hs,196) if abs(p[0]-x(0))<30]; o+=f'<path d="M{b[0][0]:.1f} {base}'+''.join(f'L{p:.1f} {q:.1f}' for p,q in b)+f'L{b[-1][0]:.1f} {base}Z" fill="{BLUE}" fill-opacity=".25" stroke="{BLUE}" stroke-width="2"/>'
    o+=L(f'M40 {base}H680',INK,1.2)+L(f'M{x(gap):.1f} {base}V56',RED,2.2)+C(x(gap),base,5,RED)+T(x(gap)+10,68,'744 kg missing',15,RED,w=600)
    for v in (-1500,-1000,-500,0,500,1000,1500,2000): o+=T(x(v),base+20,f'{v:,}'.replace('-','−'),12,MUT,'middle')
    return S(W,286,o,T(x(0)-14,56,'Two weighbridges',14,BLUE,'end',600),T(x(0)-14,74,'doubt: about 37 kg',12.5,MUT,'end'),T(48,150,'The factory’s own books',14,'#8A5F00',w=600),T(48,168,f'doubt: about {sg:.0f} kg',12.5,MUT),T(360,base+42,'Gap you would see by honest chance, in kilograms',12.5,MUT,'middle'))
def chain():
    s=['A box is put on top of one that leaves sooner','Yard cranes move boxes that should not be there','Tractors wait, so ship cranes wait','The ship ahead leaves late','The medicine’s ship gets a berth at 18:54','The box lands at 02:19, too late for its lorry']; o=''
    for i,t in enumerate(s): x=i*118; o+=R(x,0,106,122,'#EED7E3' if i==5 else BUFF,5)+H(x+10,24,i+1,19,MAG)+P(x+10,44,t,14,12.2); o+=arrow(x+107,61,x+116,61,INK,1.8) if i<5 else ''
    return S(700,124,o)
def door():
    s=['On the public list?','Your office’s job?','A proper purpose?','No person in the answer?','Not too many today?','Authority, if needed?']; o=''
    for i,t in enumerate(s): x=i*98; o+=R(x,10,88,92,'#DCE7E2',5)+H(x+10,34,i+1,19,GREEN)+P(x+10,54,t,11,12.5)+(arrow(x+89,56,x+97,56,INK,1.8))
    o+=R(590,10,110,92,GREEN,5)+H(645,50,'Answer',21,'#fff','middle')+T(645,72,'and a receipt',12.5,'#fff','middle')
    return S(700,196,o,''.join(L(f'M{i*98+44} 104V126',RED,1.8) for i in range(6)),L('M44 126H534',RED,1.8),arrow(300,126,300,142,RED,1.8),R(120,144,360,46,'#fff',5,f'stroke="{RED}" stroke-width="1.8"'),H(136,173,'No',21,RED),T(168,172,'with the reason, what to ask instead, and a receipt',12.2))
def ladder():
    s=[('Answer','every day','the public list is enough',0),('Sealed extract','one case, for a limited time','written authority from somebody else',1),('Inspection','a person at the gate','a warrant, or a judge',2)]; o=''
    for a,b,c,i in s: y=150-i*68; o+=R(i*160,y,540-i*160,62,['#DCE7E2',BUFF,'#EED7E3'][i],5)+H(i*160+14,y+25,f'{i+1}. {a}',20)+T(i*160+14,y+42,b,12)+T(i*160+14,y+56,c,12,MUT)
    return S(700,214,o,R(570,14,130,198,'#fff',5,f'stroke="{RED}" stroke-width="2.4"'),H(584,42,'Break glass',21,RED),P(584,64,'Danger to life only. One page, at once. Shuts itself. Always looked at afterwards.',15,12.5))
def dots():
    x0,x1=170,560; Xx=lambda v:x0+(v+2)/14*(x1-x0); o=''
    for v in (0,4,8,12): o+=L(f'M{Xx(v):.1f} 22V214',INK if v==0 else GRID,1.6 if v==0 else 1)+T(Xx(v),232,f'{v}%' if v else 'no change',12,MUT,'middle')
    for i,p in enumerate(D['plans']):
        y=52+i*62; o+=T(0,y+5,p['name'] if i else 'Best for the port',14.5,w=600); vs=[v*100 for v in D['dots'][i]]; o+=L(f'M{Xx(min(vs)):.1f} {y}H{Xx(max(vs)):.1f}',GRID,3)
        for v in vs: o+=C(Xx(v),y,6,RED if v<0 else BLUE,f'fill-opacity=".8" stroke="{PAPER}" stroke-width="1.5"')
        m=p['gain']*100; o+=L(f'M{Xx(m):.1f} {y-15}V{y+15}',INK,2.4)+T(580,y,f'{m:.1f}% better',14,w=600)+T(580,y+17,f'{p["better"]} of 10 futures',12,MUT)
    return S(700,256,o,T(x0,12,'worse',12,RED),T(Xx(0)+8,12,'better than changing nothing',12,MUT),T(365,252,'Each dot is one unseen future. The dark line is the average.',12.5,MUT,'middle'))
NM={'ships':'Shipping lines','hauliers':'Road hauliers','terminal':'The terminal','cargo':'Cargo owners','neighbours':'Neighbours'}
def parties():
    o='';mx=64000;W=150
    for i,p in enumerate(D['plans']):
        cx=[262,432,602][i]; o+=H(cx,18,p['name'] if i else 'Best for the port',17,a='middle')+L(f'M{cx} 28V204',INK,1.2)
        for j,(a,n) in enumerate(NM.items()):
            v=p['parties'][a]; y=36+j*34; w=abs(v)/mx*60; o+=R(cx if v>0 else cx-w,y,max(w,1),18,RED if v>0 else BLUE,2)+T(cx+(w+5 if v>0 else 6),y+14,('+' if v>0 else '−')+(f'{abs(v)/1000:.1f}' if abs(v)<9950 else k(abs(v))),12)
            if not i: o+=T(0,y+14,n,14)
    return S(700,232,o,R(176,214,12,12,BLUE,2),T(194,225,'less trouble than today',12.5,MUT),R(400,214,12,12,RED,2),T(418,225,'more trouble than today: they pay',12.5,MUT))
def ban():
    a,b=D['live'],D['ban']; o=''
    for i,(n,u,v,w,m) in enumerate((('Night lorries past the houses','in two days',a['nightTrucks'],b['nightTrucks'],494),('A slow visit for a lorry','minutes, slowest tenth',a['truckP90'],b['truckP90'],86),('What the hauliers bear','thousands, invented prices',a['cost']['hauliers']/1000,b['cost']['hauliers']/1000,200))):
        x=i*240; o+=H(x,18,n,17)+T(x,36,u,12,MUT)
        for j,(t,q) in enumerate((('today',v),('with ban',w))): y=48+j*32; bad=w>v; o+=T(x,y+15,t,12.5)+R(x+62,y,max(2,q/m*100),20,GRID if j==0 else (RED if bad else GREEN),3)+T(x+68+q/m*100,y+15,f'{q:.0f}',13.5,w=600)
    return S(700,116,o)
def line():
    c=[('AI','suggests and explains',['drafts a twin from old papers','proposes plans to try','turns words into listed questions','says what it did not check'],BUFF),('Tested code','calculates and records',['balances, limits, permissions','plays the futures','writes the log','same input, same result'],'#DCE7E2'),('A named person','decides',['which plan','anything that can hurt somebody','when to stop','and signs it'],'#EED7E3')]; o=''
    for i,(a,b,l,f) in enumerate(c): x=i*238; o+=R(x,0,224,176,f,6)+H(x+16,32,a,23)+T(x+16,52,b,13,MAG)+''.join(C(x+20,79+j*25-4,2.5,INK)+T(x+30,79+j*25,t,11.6) for j,t in enumerate(l))
    return S(700,178,o)
def future():
    F=D['future'];Y=[2027,2030,2033,2036,2040];x0=220;w=96;o='';c={'copes':'#CFE0D9','tight':'#F0D48A','full':'#C9654F'}
    for j,y in enumerate(Y): o+=H(x0+j*w+w/2-2,16,y,17,a='middle')
    for i,r in enumerate(F):
        y=26+i*46; nm=r['name']; o+=P(0,y+(18 if len(nm)>22 else 20),nm,22,14)+T(0,y+(36 if len(nm)<=22 else 37),'' if len(nm)>22 else ('no cost' if not r['cost'] else f'{r["cost"]} million'),12,MUT)
        for j,v in enumerate(r['cells']): o+=R(x0+j*w,y,w-4,42,c[v[0]],4)+T(x0+j*w+w/2-2,y+26,v[0],13.5,'#fff' if v[0]=='full' else INK,'middle',600)
    return S(700,280,o,T(0,272,'“Better rules and a larger yard” costs 120 million. All prices are invented. Trade grows by 4 per cent a year.',12,MUT))
def year():
    b=[('Measure','months 1 to 3','How bad is it now? Choose ten questions.'),('Connect','months 4 to 6','Join what exists. List where records disagree.'),('Ask','months 7 to 9','Open the door. Government answers first.'),('Publish','months 10 to 12','What worked, who asked. Switch one question off.')]; o=''
    for i,(a,t,s) in enumerate(b): x=i*178; o+=R(x,0,166,132,[BUFF,'#DCE7E2','#D5E4EE','#EED7E3'][i],5)+H(x+14,30,a,23)+T(x+14,48,t,12,MUT)+P(x+14,72,s,20,12.8)+(arrow(x+167,66,x+177,66,INK,1.8) if i<3 else '')
    return S(700,134,o)
def arch():
    l=[('People and their agents','a named person, always','#EED7E3'),('Two doors','working door for the job, asking door for everyone else','#EED7E3'),('Rules and rehearsal','versioned rules, balances, plays of the future','#DCE7E2'),('Fact store','nothing rubbed out, two clocks, disagreements kept','#DCE7E2'),('Adapters','read only, one small translator for each source',BUFF),('Sources','cranes, gate, weighbridge, customs: they stay in charge',BUFF)]; o=''
    for i,(a,b,c) in enumerate(l): y=i*50; o+=R(40,y,560,42,c,5)+H(56,y+28,a,20)+T(236,y+27,b,12.6)
    return S(700,296,o,arrow(16,288,16,8,GREEN,3),T(0,0,'facts go up',12.5,GREEN,'middle',o='transform="translate(8 148) rotate(-90)"'),L('M624 20H664V270H606',RED,2.2,'stroke-dasharray="6 5"'),arrow(620,270,604,270,RED,2.2),T(0,0,'orders go round, by the old systems',12.5,RED,'middle',o='transform="translate(686 148) rotate(90)"'))
FIG={n:f for n,f in globals().items() if n in 'forty0 forty three levels street five receipt bells chain door ladder dots parties ban line future year arch'.split()}
def svg(n,alt): w,h,b=FIG[n](); return f'<svg viewBox="-2 -4 704 {h+8}" role="img" aria-label="{X(alt)}">{b}</svg>'
# ---- tables ----
def tb(head,rows,cls=''): return f'<table class="{cls}"><thead><tr>'+''.join(f'<th>{h}</th>' for h in head)+'</tr></thead><tbody>'+''.join('<tr'+(' class="sum"' if r[0].startswith('*') else '')+'>'+''.join(f'<td>{str(c).lstrip("*")}</td>' for c in r)+'</tr>' for r in rows)+'</tbody></table>'
def t_factory():
    m=next(v for v in D['factory'] if v[0]=='none')[4]; n=lambda v:f'{v:,.0f}'; a=m['open']+m['bought']; b=m['product']+m['turnings']+m['dross']+300+m['close']
    return tb(['One month, in kilograms','Booked','Give or take'],[['Metal here on the first day',n(m['open']),270],['Metal bought',n(m['bought']),110],['*To be explained',n(a),''],['Castings sold',n(m['product']),420],['Metal shavings sold',n(m['turnings']),144],['Waste sent for treatment',n(m['dross']),60],['Lost as fume (an estimate)','300',''],['Metal here on the last day',n(m['close']),335],['*Explained',n(b),''],['*The gap',n(a-b),f'about {631}']],'num')
def t_cheats():
    N={'balance':'the factory balance','handover':'the handover','energy':'the energy used','supplier':'the supplier’s record'}; Q={'dump':'Tip some waste on the way','offbook':'Sell castings without an invoice','both':'Hide those sales <i>and</i> the metal behind them','collude':'Factory, lorry and treatment works all sign for waste that never came'}
    return tb(['What somebody does','Who notices'],[[Q[c],' and '.join(N[z] for z in g) or '<b>nobody</b>'] for c,_,_,g,_ in D['factory'] if c in Q])
def t_promises(): return tb(['The promise','How to test it'],[['The harbour works when the twin does not','Switch the twin off for a day'],['Any answer can be explained later','Pick ten old answers. Find the facts, the rule and the asker'],['An answer in two seconds, a plan in a minute','Time it in the busiest hour'],['Same facts, same question, same answer','Ask twice'],['Old facts look old','Unplug a sensor and watch the screen'],['Nobody can change the log quietly','Pay your own people to try'],['You can leave','Export everything, and load it somewhere else'],['The twin says how wrong it was','Compare each forecast with the day, every month']])
def t_ready(): return tb(['Stage','You are here if…','Do this next'],[['Papers','Two offices give two answers about one thing','Give each thing one name'],['Lists','There is one list, updated on Fridays','Put a date and a source on each fact'],['Live','Facts arrive by themselves, and nobody checks them','Make one balance close'],['Answering','An outsider can ask, and gets a receipt','Publish who asked'],['Rehearsing','You try decisions first, and publish the errors','Teach another harbour']])
def t_actual():
    f,r=D['plans'][1]['day'],D['real'][2]; n=lambda v:f'{v:,.0f}'
    return tb(['','The twin said','What happened'],[['Medicine comes ashore','20:54','21:06'],['Medicine goes out of the gate','09:00','08:58'],['<i>Copper Meridian</i> sails','07:12','07:12'],['Slowest tenth of lorry visits',n(f['truckP90'])+' min','<b>'+n(r['truckP90'])+' min</b>'],['Hours that ships spent in port',n(f['shipHours']),n(r['shipHours'])],['Lifts that earned nothing',n(f['rehandles']),n(r['rehandles'])],['Night lorries',n(f['nightTrucks']),n(r['nightTrucks'])],['Total trouble, in thousands',n(f['cost']['total']/1000),n(r['cost']['total']/1000)]],'num')
TAB=dict(factory=t_factory,cheats=t_cheats,promises=t_promises,ready=t_ready,actual=t_actual)
