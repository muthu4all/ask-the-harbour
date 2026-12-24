# python build.py  ->  ../site/framework/ and ../site/proposal/, plus print versions here for print.mjs
import io, os, re, sys, json, html, shutil, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); sys.path.insert(0, '../book')
import build as B  # the book's type, colours and sea charts; importing it changes to its folder
os.chdir(HERE)
import markdown
SRC = json.load(io.open('../book/sources.json', encoding='utf-8'))
esc = html.escape
RULES = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import{RULES}from'../spec/answerable.mjs';console.log(JSON.stringify(RULES))"], capture_output=True, check=True).stdout.decode('utf-8'))

CSS = '''
.bar a[aria-current]{color:#F2B632}.bar{gap:22px;overflow-x:auto}.bar b{font-weight:600}.bar b:last-child{text-transform:none}
.head{position:relative;background:var(--ink);color:#fff;overflow:hidden}.head svg{position:absolute;inset:0;width:100%;height:100%;opacity:.28}.head div{position:relative;max-width:1100px;margin:0 auto;padding:clamp(48px,9vw,104px) 22px clamp(36px,6vw,64px)}
.head h1{font-size:clamp(44px,8vw,92px);line-height:.95;margin:0;max-width:12em}.head p{font:clamp(16px,2vw,21px)/1.5 B612;max-width:33em;margin:1em 0 0}
.cols{max-width:1100px;margin:0 auto;padding:0 22px 90px;display:grid;grid-template-columns:230px minmax(0,1fr);gap:64px}.cols main{max-width:none;padding:0;margin:0}
.cols nav{position:sticky;top:52px;align-self:start;max-height:calc(100vh - 52px);overflow:auto;padding:44px 0;font:14px/1.4 B612}.cols nav a{display:block;color:var(--mut);text-decoration:none;padding:6px 0}.cols nav a:hover,.cols nav a.on{color:var(--mag)}
main h2{scroll-margin-top:70px}table{font-size:.78em}td code,.id{font-family:"B612 Mono",monospace;font-size:.95em;white-space:nowrap}
.chk{border:1px solid var(--line);border-radius:8px;background:#fff;padding:18px;margin:1.6em 0;font:15px/1.5 B612}.chk .row{display:flex;gap:12px;flex-wrap:wrap;align-items:end}.chk label{display:block;flex:1 1 220px;font-size:13px;color:var(--mut)}.chk select{display:block;width:100%;margin-top:5px;font:15px B612;padding:9px;border:1px solid #8a9599;border-radius:5px;background:#fff;color:var(--ink)}
.chk textarea{display:block;width:100%;box-sizing:border-box;height:360px;margin-top:14px;font:13px/1.5 "B612 Mono",monospace;padding:12px;border:1px solid #8a9599;border-radius:5px;background:#FBF8F0;color:var(--ink);resize:vertical;white-space:pre;overflow:auto}
.chk output{display:block;margin-top:14px;min-height:5.2em}.chk output h4{font:600 24px/1.15 "Barlow Condensed";margin:0 0 6px}.chk .good{color:var(--green)}.chk .bad{color:#B23F26}.chk ul{list-style:none;margin:0;padding:0}.chk li{margin:0;padding:8px 0;border-top:1px solid var(--line)}.chk li b{font-family:"B612 Mono",monospace;font-weight:400;color:var(--mag);margin-right:.7em}
.chk :focus-visible,.bar a:focus-visible,nav a:focus-visible{outline:3px solid #F2B632;outline-offset:2px}
.get{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 1.6em;padding:34px 0 0}.get a{font:600 19px "Barlow Condensed";text-decoration:none;color:var(--ink);border:1.5px solid var(--ink);border-radius:6px;padding:7px 14px}.get a:hover{background:var(--ink);color:#fff}
.src{border-top:1px solid var(--line);margin-top:56px;padding-top:18px}
@media(max-width:860px){.cols{display:block}.cols nav{display:none}.tw table{min-width:560px}.tw table.fit{min-width:0}}@media(max-width:520px){.bar{gap:16px;padding:0 14px;font-size:17px}.bar .long{display:none}.bar b:last-child{display:inline-block}.bar b:last-child::first-letter{text-transform:uppercase}}
'''
PRINT = '''@page{size:A4;margin:22mm 20mm 20mm;@bottom-center{content:counter(page);font:8.5pt B612;color:#55646A}}
body{font-size:10.4pt;line-height:1.48}p{margin:0 0 .7em;orphans:3;widows:3}h2{font-size:18pt;margin:1.3em 0 .4em;break-after:avoid}h3{font-size:12.5pt;margin:1.1em 0 .3em;break-after:avoid}li{margin:.25em 0}ul{padding-left:1.25em}ol{padding-left:1.6em}tr,blockquote{break-inside:avoid}
.head{border-bottom:2.5pt solid #A12A68;padding:0 0 6mm;margin-bottom:8mm}.head svg,.get,nav,.bar{display:none}.head h1{font-size:34pt;margin:0}.head p{font:11pt/1.5 B612;color:#55646A;margin:.8em 0 0}.tw{overflow:visible}td code,.id{font-family:"B612 Mono",monospace;white-space:nowrap}a{color:inherit;text-decoration:none}.src{font-size:8.6pt;border-top:1px solid #ccc;margin-top:8mm}'''
CHECKER = '''<div class="chk" id="chk"><div class="row"><label>A twin that follows the framework<select id="g"></select></label><label>Or break one rule<select id="b"><option value="">Choose a rule to break</option></select></label></div>
<textarea id="t" spellcheck="false" aria-label="The twin file, which you can edit"></textarea><output id="o" aria-live="polite">The checker needs JavaScript.</output></div>
<script type="module">
import {check,RULES} from './answerable.mjs'; import {good,broken} from './examples.mjs';
const $=(i)=>document.getElementById(i),schema=await (await fetch('./answerable-twin.schema.json')).json(),all=await good(),names={home:'A home',shop:'A shop',lorry:'A lorry',factory:'A factory',harbour:'A harbour'};
const add=(s,v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;s.append(o)};
for(const k in all)add($('g'),k,names[k]); add($('g'),'dumped','A factory, with 744 kg lost on the road'); for(const k in RULES)add($('b'),k,k+': '+RULES[k][0]);
const show=(v)=>{$('t').value=JSON.stringify(v,null,2);$('t').scrollTop=0;run()};
let turn=0;async function run(){const me=++turn,o=$('o');let r;try{r=await check(JSON.parse($('t').value),schema)}catch(e){r={ok:false,problems:[{rule:'SHAPE',text:'This cannot be read. '+e.message}],looks:[]}}
 if(me!==turn)return;o.replaceChildren();const h=document.createElement('h4');h.className=r.ok?'good':'bad';h.textContent=r.ok?(r.looks.length?'It follows the framework, and something is worth a look':'It follows the framework'):'It breaks the framework';
 const u=document.createElement('ul');for(const p of r.problems){const l=document.createElement('li'),b=document.createElement('b');b.textContent=p.rule;l.append(b,p.text);u.append(l)}for(const p of r.looks){const l=document.createElement('li'),b=document.createElement('b');b.textContent='look';l.append(b,p.text);u.append(l)}o.append(h,u)}
$('g').onchange=()=>{$('b').value='';if($('g').value==='dumped'){const t=structuredClone(all.factory);t.flows[0].received.quantity=4278;show(t)}else show(all[$('g').value])};
$('b').onchange=async()=>{if($('b').value)show(await broken(all,$('b').value));else $('g').onchange()};
let w;$('t').oninput=()=>{clearTimeout(w);w=setTimeout(run,250)};show(all.home);
</script>'''

def words(path, num):
    s = io.open(path, encoding='utf-8').read(); title = re.match(r'# (.+)', s).group(1); sub = re.search(r'^> (.+)$', s, re.M).group(1); s = s.split('\n', 2)[2]
    refs = []
    def ref(m):
        if m.group(1) not in refs: refs.append(m.group(1))
        n = refs.index(m.group(1)) + 1; return f'<sup><a href="#s{n}">{n}</a></sup>'
    s = re.sub(r'\[\^(\w+)\]', ref, s)
    rules = '<table class="fit"><thead><tr><th>Rule</th><th>What it says</th><th>Where it comes from</th></tr></thead><tbody>' + ''.join(f'<tr><td class="id">{k}</td><td>{esc(a)}</td><td>{esc(b)}</td></tr>' for k, (a, b) in RULES.items()) + '</tbody></table>'
    h = markdown.markdown(s, extensions=['smarty', 'sane_lists', 'attr_list', 'tables'])
    h = h.replace('<p>[[rules]]</p>', rules); h = re.sub(r'<table.*?</table>', lambda m: f'<div class="tw">{m.group(0)}</div>', h, flags=re.S)
    if refs: h += '<section class="src"><h3>Sources</h3><ol>' + ''.join(f'<li id="s{i+1}">{SRC[k]}</li>' for i, k in enumerate(refs)) + '</ol></section>'
    return title, sub, h

def page(name, path, chart, get, pdf):
    title, sub, h = words(path, chart); toc = re.findall(r'<h2 id="(.+?)">(.+?)</h2>', h)
    nav = ''.join(f'<a href="#{a}">{b}</a>' for a, b in toc); L = lambda n, t: f'<a href="../{n}/"' + (' aria-current="page"' if n == name else '') + f'>{t}</a>'
    bar = f'<nav class="bar" aria-label="Site"><a href="../"><b class="long">Open the </b><b>harbour</b></a><span></span>{L("book","Book")}{L("framework","Framework")}{L("proposal","Proposal")}</nav>'
    head = f'<header class="head">{B.chart(chart)}<div><h1>{title}</h1><p>{sub}</p></div></header>'
    links = '<p class="get">' + ''.join(f'<a href="{u}">{t}</a>' for u, t in get) + '</p>'
    spy = '<script>const L=[...document.querySelectorAll(".cols nav a")],H=L.map(a=>document.querySelector(a.hash));addEventListener("scroll",()=>{let k=0;H.forEach((h,i)=>{if(h.getBoundingClientRect().top<140)k=i});L.forEach((a,i)=>a.classList.toggle("on",i===k))},{passive:true})</script>'
    top = lambda css: f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><meta name="author" content="Muthukumar"><meta name="description" content="{esc(sub)}"><link rel="icon" href="../icon.svg"><style>{css}</style></head><body>'
    d = f'../site/{name}'; os.makedirs(d, exist_ok=True)
    io.open(d + '/index.html', 'w', encoding='utf-8', newline='\n').write(top(B.F('../fonts/') + B.BASE + B.WEB + CSS) + bar + head + f'<div class="cols"><nav aria-label="On this page">{nav}</nav><main>{links}{h.replace("<p>[[checker]]</p>", CHECKER)}</main></div>{spy}</body></html>')
    paper = re.sub(r'href="\.\./', 'href="https://muthu4all.github.io/ask-the-harbour/', h).replace('<p>[[checker]]</p>', '<p><em>The checker runs in the web edition of this page.</em></p>'); io.open(f'{name}.html', 'w', encoding='utf-8').write(top(B.F('../book/fonts/') + B.BASE + PRINT) + head + f'<main>{paper}</main></body></html>')

page('framework', '../spec/framework.md', 4, [('answerable-twins.pdf', 'Read as a PDF'), ('answerable-twin.schema.json', 'Data format'), ('answerable.mjs', 'Checker code')], 'answerable-twins')
page('proposal', '../proposal/proposal.md', 13, [('one-harbour-ten-questions.pdf', 'Read as a PDF'), ('../framework/', 'The framework'), ('../book/', 'The book')], 'one-harbour-ten-questions')
for f in ('answerable.mjs', 'examples.mjs', 'answerable-twin.schema.json'): shutil.copy('../spec/' + f, '../site/framework/' + f)
print('ok')
