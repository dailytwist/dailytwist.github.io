#!/usr/bin/env python3
"""Builds the DailyTwist games site into public/. Everything is static: pages from content/, games from site/play/."""
import datetime as dt, hashlib, html, json, re, shutil, sys
from pathlib import Path
import markdown
ROOT=Path(__file__).resolve().parent; SRC=ROOT/'site'; OUT=ROOT/'public'; C=json.loads((ROOT/'config.json').read_text()); URL=C['site_url'].rstrip('/'); NAME=C['site_name']; e=html.escape
FIG=json.loads((ROOT/'content/figures.json').read_text())
ORDER=['scorpion-man','chess-3d','tower-stack-3d','hoppy-market','who-did-it','night-watch','mahjong','solitaire','sudoku','word-search','daily-case','cozy-knit-shop','petal-chain','prism-blocks']
PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.500v15l12-7.500z"/></svg>'.replace('4.500','4.5').replace('7.500','7.5')
LOGO='<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="5" width="26" height="8.500" rx="2.500" fill="#f4b730"/><rect x="6" y="15.700" width="26" height="8.500" rx="2.500" fill="#fdfcf6" transform="rotate(-10 20 20)"/><rect x="7" y="26.500" width="26" height="8.500" rx="2.500" fill="#e65a41"/></svg>'
LOGO=re.sub(r'(\d\.\d)00',r'\1',LOGO)
# ---- languages. English lives in content/, every other language in content/<code>/ with the same file names ----
LANG='en'; LANGS={'en':'English','es':'Español'}; SECT={'es':{'':'es/','games/':'es/juegos/','daily/':'es/diario/','guides/':'es/guias/','contact/':'es/contacto/'}}
UI={'es':dict(l.split(' = ',1) for l in (ROOT/'content/es/ui.txt').read_text(encoding='utf-8').splitlines() if ' = ' in l)}; MONTH={'es':'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()}
def readmd(f):
    head,body=f.read_text(encoding='utf-8').split('\n---\n',1); m={k:v.strip() for k,v in (l.split(':',1) for l in head.splitlines() if ':' in l)}; m['body']=body; return m
def load(d):
    o={}
    for f in sorted((ROOT/'content'/d).glob('*.md')):
        m=readmd(f); m['kind']=m.get('cat',''); m['slug']=f.stem
        if LANG!='en': m.update(readmd(ROOT/'content'/LANG/d/f.name))
        m.setdefault('date',C['content_date']); o[f.stem]=m
    return o
def paths(l):
    m=dict(SECT[l])
    for d,p in(('games','games/'),('guides','guides/'),('pages','')):
        for f in (ROOT/'content'/l/d).glob('*.md'): m[f'{p}{f.stem}/']=(SECT[l].get(p) or SECT[l][''])+readmd(f)['path']+'/'
    return m
MAP={l:paths(l) for l in LANGS if l!='en'}
def loc(p,l=None): l=l or LANG; return p if l=='en' else MAP[l].get(p,p)
def t(s): return s if LANG=='en' else UI[LANG].get(s,s)
def tr(h):
    if LANG=='en': return h
    for a,c in UI[LANG].items():
        if '<' in a: h=h.replace(a,c)
    h=re.sub(r'(?<=>)(\s*)([^<>]*?[A-Za-z][^<>]*?)(\s*)(?=<)',lambda m:m[1]+UI[LANG].get(m[2],m[2])+m[3],h); h=re.sub(r'(aria-label|alt|data-t|data-name|placeholder)="([^"]*)"',lambda m:f'{m[1]}="{UI[LANG].get(m[2],m[2])}"',h)
    h=re.sub(r'href="/([a-z0-9/-]*)([?#][^"]*)?"',lambda m:f'href="/{loc(m[1])}{m[2] or ""}"',h); return re.sub(r'data-src="(/play/[^"?]*)"',rf'data-src="\1?lang={LANG}"',h)
def ldtr(v):
    if isinstance(v,dict): return {k:ldtr(x) for k,x in v.items()}
    if isinstance(v,list): return [ldtr(x) for x in v]
    if isinstance(v,str) and LANG!='en': return LANG if v=='en' else URL+'/'+loc(v[len(URL)+1:]) if v.startswith(URL+'/') else UI[LANG].get(v,v)
    return v
def pic(n): return n+'-'+LANG if LANG!='en' and (SRC/f'img/{n}-{LANG}.webp').exists() else n
def sudoku_svg(k):
    f=FIG[k]; s=40; g=f['g']; hot=set(f['cells']); unit=set(f['unit']); drop={}; 
    for i,d in f['drop']: drop.setdefault(i,set()).add(d)
    notes=k not in('Only place left','Only number left'); b=[f'<svg viewBox="-2 -2 {9*s+4} {9*s+4}" role="img" aria-label="{t("Sudoku board")}: {e(t(f["text"]))}">',f'<rect width="{9*s}" height="{9*s}" fill="#fff"/>']
    for i in range(81):
        x,y=i%9*s,i//9*s
        if i in unit: b.append(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" fill="#edf5f1"/>')
        if i in drop: b.append(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" fill="#fbdcd6"/>')
        if i in hot: b.append(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" fill="#fbdf97"/>')
    for i in range(10): b.append(f'<path d="M{i*s} 0V{9*s}M0 {i*s}H{9*s}" stroke="#12231e" stroke-width="{2.6 if i%3==0 else .7}" fill="none"/>')
    for i,ch in enumerate(g):
        x,y=i%9*s,i//9*s
        if ch!='0': b.append(f'<text x="{x+s/2}" y="{y+28}" text-anchor="middle" font-size="24" font-weight="700" fill="#12231e">{ch}</text>')
        elif not notes and i in hot: b.append(f'<text x="{x+s/2}" y="{y+28}" text-anchor="middle" font-size="24" font-weight="800" fill="#b0321c">{f["digits"][0]}</text>')
        elif notes and (i in hot or i in drop or i in unit):
            for d in range(1,10):
                if f['c'][i]>>d&1:
                    dead=d in drop.get(i,()); b.append(f'<text x="{x+7+(d-1)%3*13}" y="{y+13+(d-1)//3*12}" text-anchor="middle" font-size="11" font-weight="{800 if dead or (i in hot and d in f["digits"]) else 500}" fill="{"#c8321b" if dead else "#12231e" if i in hot and d in f["digits"] else "#6b7f76"}"{" text-decoration=\"line-through\"" if dead else ""}>{d}</text>')
    b.append('</svg>'); return f'<figure class="sud">{"".join(b)}<figcaption>{e(t(f["text"]))}{" "+t("The crossed-out notes in red can go.") if notes else ""}</figcaption></figure>'
def md(t):
    t=re.sub(r'\{\{sudoku:([^}]+)\}\}',lambda m:'\n'+sudoku_svg(m[1])+'\n',t); h=markdown.markdown(t,extensions=['tables','md_in_html']); return h.replace('<table>','<div class="tw"><table>').replace('</table>','</table></div>')
nice=lambda d:f'{dt.date.fromisoformat(d):%B} {dt.date.fromisoformat(d).day}, {d[:4]}' if LANG=='en' else f'{int(d[8:])} de {MONTH[LANG][int(d[5:7])-1]} de {d[:4]}'
VER=hashlib.md5(b''.join((SRC/'assets'/f).read_bytes() for f in('site.css','site.js'))).hexdigest()[:8]
pages=[]
FOOT='<footer><div class="wrap"><p>DailyTwist is made by ReadyKit Games. Fifteen games and three new puzzles a day, free to play in your browser.</p><ul><li><a href="/about/">About us</a></li><li><a href="/how-we-make-games/">How we make and test</a></li><li><a href="/contact/">Contact</a></li><li><a href="/credits/">Credits</a></li><li><a href="/privacy/">Privacy</a></li><li><a href="/terms/">Terms</a></li></ul></div></footer>'
def page(path,title,desc,body,ld=None,og='tower-stack-3d-og.jpg',nav='',noindex=False,date=None,prio='0.6'):
    shared=path in SECT['es'] or path in MAP['es']; en=path; path=loc(path); canon=f'{URL}/{path}'; title,desc=t(title),t(desc); body=tr(body); ld=ldtr(ld); og=pic(og[:-7])+'-og.jpg'; alt=''.join(f'<link rel="alternate" hreflang="{l}" href="{URL}/{loc(en,l)}">' for l in LANGS)+f'<link rel="alternate" hreflang="x-default" href="{URL}/{en}">' if shared and not noindex else ''; other=''.join(f'<a class="lang" href="/{loc(en if shared else "",l)}" hreflang="{l}" lang="{l}" aria-label="{n}">{l.upper()}</a>' for l,n in LANGS.items() if l!=LANG)
    full=title if NAME in title or len(title)>50 else f'{title} | {NAME}'; ads=f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={C["adsense_client"]}" crossorigin="anonymous"></script>' if not noindex else ''
    links=''.join(f'<a href="/{loc(u)}"{" aria-current=page" if nav==u else ""}>{t(x)}</a>' for u,x in(('games/','Games'),('daily/','Daily'),('guides/','Guides'),('about/','About')))
    doc=f'''<!doctype html>
<html lang="{LANG}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{e(full)}</title><meta name="description" content="{e(desc)}">{'<meta name="robots" content="noindex">' if noindex else f'<link rel="canonical" href="{canon}">'}{alt}
<link rel="preload" href="/assets/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/site.css?v={VER}"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/icon-180.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#07251f">
<meta property="og:site_name" content="{NAME}"><meta property="og:locale" content="{dict(en="en_US",es="es_ES")[LANG]}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="{canon}"><meta property="og:image" content="{URL}/img/{og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
{f'<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>' if ld else ''}{ads}</head><body><a class="skip" href="#main">{t("Skip to content")}</a>
<header class="top"><div class="wrap"><a class="logo" href="/{loc("")}" aria-label="{t("DailyTwist home")}">{LOGO}<span>{NAME}</span></a><nav aria-label="{t("Main")}">{links}{other}</nav></div></header>
<main id="main">{body}</main>
{tr(FOOT)}
<script src="/assets/site.js?v={VER}" defer></script><script data-goatcounter="https://{C["goatcounter"]}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script></body></html>'''
    f=OUT/path/'index.html' if path=='' or path.endswith('/') else OUT/path; f.parent.mkdir(parents=True,exist_ok=True); f.write_text(doc,encoding='utf-8')
    if not noindex: pages.append((canon,date or C['content_date'],prio,[(l,f'{URL}/{loc(en,l)}') for l in LANGS] if shared else [],re.findall(r'<img src="(/img/[^"]+)"',body)[:6]))
def img(n,alt,w=640,h=360,lazy=True,small=True): return f'<img src="/img/{pic(n)}{"-s" if small else ""}.webp" alt="{e(alt)}" width="{w}" height="{h}"{" loading=lazy" if lazy else ""}>'
def crumbs(*c): return {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':n,'item':f'{URL}/{u}'} for i,(n,u) in enumerate(c)]}
ORG={'@type':'Organization','name':'ReadyKit Games','url':URL+'/about/'}
def tile(g,c='',lazy=True): return f'<a class="{c}" href="/games/{g["slug"]}/">{img(g["slug"],"",lazy=lazy) if not c=="b" else img(g["slug"],"",1280,720,lazy,False)}<b>{e(g["name"])}</b><small>{e(g["tag"])}</small></a>'
def gcard(g): return f'<a href="/guides/{g["slug"]}/">{img(g["img"],"",1120,630,small=False)}<b>{e(g["title"])}</b><p>{e(g["desc"])}</p></a>'
def blockhtml():
    f=''.join(f'<div class="sl" style="--a:0deg"><i><b style="top:-{58*i}px">{dt.date.today().day}</b></i><i></i><i></i><i></i></div>' for i in range(3)); return f'<div class="blk" id="blk" aria-hidden="true"><div>{f}</div></div>'
def three():
    r=(('sudoku','sudoku','Daily Sudoku','One solution, no guessing,','#f4b730'),('words','word-search','Word Search','The leftover letters spell a fact,','#fdfcf6'),('case','daily-case','The Daily Case','One thief, one answer,','#e65a41'))
    return '<ul class="three">'+''.join(f'<li><a id="t-{k}" href="/games/{s}/?play=1" style="--k:{c}"><span><b>{n}</b><small data-t="{t}">{t.rstrip(",")}</small></span><em>Play</em></a></li>' for k,s,n,t,c in r)+'</ul>'
def build():
    global LANG
    if OUT.exists(): shutil.rmtree(OUT)
    OUT.mkdir()
    for d in('assets','play','img'): shutil.copytree(SRC/d,OUT/d)
    for f in(SRC/'root').rglob('*'):
        if f.is_file(): t=OUT/f.relative_to(SRC/'root'); t.parent.mkdir(parents=True,exist_ok=True); shutil.copy(f,t)
    for LANG in LANGS: render()
    LANG='en'; finish()
def render():
    G,U,P=load('games'),load('guides'),load('pages'); today=dt.date.today().isoformat(); rk=[U[k] for k in('solitaire-how-many-games-can-be-won','mahjong-solitaire-strategy','sudoku-hard-techniques','night-watch-survive-five-nights','moto-blaze-3d-how-to-win','daily-case-how-to-solve')]
    size=['b','b','m','m','m']+['']*9
    # home
    m=G['moto-blaze-3d']
    page('','Free online games to play now, no download','Play 15 original browser games on phone and PC, plus a new sudoku, word search and detective case every day. Free, no download, no account.',f'''
<div class="hero"><div class="wrap"><a class="lead" href="/games/moto-blaze-3d/?play=1">{img('moto3','A motorcycle race through Paris at sunset',1120,630,False,False)}<video muted loop playsinline preload="none" data-src="/img/moto-loop.mp4" aria-hidden="true"></video><div><h2>Moto Blaze 3D</h2><p>Five rivals, six cities, one bike. Slip in behind them, save your nitro and take the lead.</p><span class="btn">{PLAY}Play now</span></div></a>
<div class="today"><h1>Three new puzzles every day</h1><p class="date">{nice(today)}</p>{blockhtml()}{three()}<p class="note" id="blknote">Solve all three and today’s block lines up.</p></div></div></div>
<section><div class="wrap"><h2>All games</h2><p class="sub">We make every game on this site ourselves. They open in your browser, and your progress is saved on your device.</p><div class="wall">{"".join(tile(G[k],s) for k,s in zip(ORDER,size))}</div></div></section>
<section class="reads"><div class="wrap"><h2>Guides with real numbers</h2><p class="sub">We built the games, so we know the prices, the speeds and the odds. Where we could test something, we let a computer play it thousands of times.</p><div class="glist">{"".join(gcard(x) for x in rk)}</div><p style="margin:30px 0 0"><a href="/guides/" style="font-weight:700;text-underline-offset:4px">See all {len(U)} guides</a></p></div></section>
<section class="how"><div class="wrap"><h2>Small on purpose</h2><div><p>Most game sites collect thousands of games from everywhere. We have fifteen. Each one is made by the same small studio, tested on a phone and on a computer, and improved when players write to us.</p><p>The puzzles are checked by a program before you see them. A sudoku has one solution and never needs a guess. A solitaire deal has been won at least once. A detective case has exactly one thief. You can read <a href="/how-we-make-games/">how we make and test our games</a>.</p><p>There is nothing to install and no account to create. If you clear your browser, your scores go with it, because that is the only place they are.</p></div></div></section>''',
      {'@context':'https://schema.org','@graph':[{'@type':'WebSite','name':NAME,'url':URL+'/','publisher':ORG},ORG]},prio='1.0',date=today,og='moto-blaze-3d-og.jpg')
    # all games
    cats={}
    for k in['moto-blaze-3d']+ORDER: cats.setdefault({'Action':'Action','Racing':'Action','Arcade':'Action','Horror':'Stories','Detective':'Stories','Management':'Build and create','Creative':'Build and create','Puzzle':'Puzzles','Daily puzzle':'New every day','Board games':'Cards and boards','Card games':'Cards and boards'}[G[k]['kind']],[]).append(G[k])
    intro={'New every day':'A new puzzle each morning, the same for everybody.','Action':'For quick hands.','Stories':'Turn the lights down for these two.','Build and create':'Take your time and watch something grow.','Cards and boards':'The classics, rebuilt with real cards, tiles and marble.','Puzzles':'No clock. Just you and the board.'}
    page('games/','All games: 15 free browser games','Racing, sword fights, shops, detective stories, chess, solitaire, mahjong and daily puzzles. 15 original games that run in your browser on phone and PC.','<section><div class="wrap"><h1 style="font-size:clamp(34px,4.600vw,54px)">All games</h1><p class="sub" style="font-size:19px">Fifteen games, all made here. Pick one and press Play.</p></div></section>'.replace('4.600','4.6')+''.join(f'<section style="padding:10px 0 34px"><div class="wrap"><h2>{c}</h2><p class="sub">{intro[c]}</p><div class="wall">{"".join(tile(g,"m") for g in cats[c])}</div></div></section>' for c in intro),{'@context':'https://schema.org',**crumbs(('Home',''),('Games','games/'))},nav='games/',prio='0.9')
    # one page per game
    for k,g in G.items():
        shots=[s.strip().split('=',1) for s in g['shots'].split('|')]; body=md(g['body']); figs=[f'<figure>{img(n,c,1120,630,small=False)}<figcaption>{e(c)}</figcaption></figure>' for n,c in shots]; parts=body.split('<h2>'); body=parts[0]+figs[0]
        for i,p in enumerate(parts[1:]): body+='<h2>'+p+(figs[i] if 0<i<len(figs) else '')
        u=U[g['guide']]; i=(['moto-blaze-3d']+ORDER).index(k); L=['moto-blaze-3d']+ORDER; same=[x for x in L if x!=k and G[x]['kind']==g['kind']]; more=(same+[L[(i+j)%len(L)] for j in range(1,15)]); more=[G[x] for x in dict.fromkeys(x for x in more if x!=k)][:5]
        cta=f'<div class="cta">{img(u["img"],"",1120,630,small=False)}<div><b>{e(u["title"])}</b><span>{e(u["desc"])}</span></div><a class="btn" href="/guides/{u["slug"]}/">Read the guide</a></div>'
        page(f'games/{k}/',g['title'],g['desc'],f'''<div class="stage"><div class="wrap"><p class="crumb"><a href="/games/">Games</a> / {e(g['cat'])}</p><div id="box" data-src="/play/{k}/index.html" data-name="{e(g['name'])}">{img(k,g['name'],1280,720,False,False)}<button class="go" aria-label="{t('Play')} {e(g['name'])}"><span class="btn">{PLAY}Play</span></button><button id="quit" aria-label="Leave full screen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>Leave the game</button></div><div class="under"><p>{e(g['controls'])}</p><button class="btn plain" id="fs">Full screen</button></div></div></div>
<div class="page"><div class="wrap cols"><article class="text"><h1>{e(g['name'])}</h1><p class="tag">{e(g['tag'])}</p>{body}{cta}</article><aside><h2>About this game</h2><dl><dt>Type</dt><dd>{e(g['cat'])}</dd><dt>One round</dt><dd>{e(g['time'])}</dd><dt>Plays on</dt><dd>Phone, tablet and computer</dd><dt>Price</dt><dd>Free, no account</dd><dt>Saves progress</dt><dd>Yes, on your device</dd><dt>Made by</dt><dd><a href="/about/">ReadyKit Games</a></dd><dt>Updated</dt><dd>{nice(g['date'])}</dd></dl><h2>Play next</h2><div class="more">{"".join(f'<a href="/games/{x["slug"]}/">{img(x["slug"],"")}<span><b>{e(x["name"])}</b><small>{e(x["tag"])}</small></span></a>' for x in more)}</div></aside></div></div>''',
          {'@context':'https://schema.org','@graph':[{'@type':['VideoGame','WebApplication'],'name':g['name'],'url':f'{URL}/games/{k}/','description':g['desc'],'image':f'{URL}/img/{k}-og.jpg','genre':g['cat'],'applicationCategory':'GameApplication','operatingSystem':'Any','gamePlatform':'Web browser','playMode':'SinglePlayer','inLanguage':'en','author':ORG,'publisher':ORG,'dateModified':g['date'],'offers':{'@type':'Offer','price':'0','priceCurrency':'USD'}},crumbs(('Home',''),('Games','games/'),(g['name'],f'games/{k}/'))]},og=k+'-og.jpg',nav='games/',date=g['date'],prio='0.8')
    # daily
    page('daily/','Daily puzzles: sudoku, word search and a detective case','Three new puzzles every day: a sudoku that never needs a guess, a word search that hides a fact and a logic mystery. Play past days and keep your streak.',f'''<div class="hero"><div class="wrap" style="grid-template-columns:minmax(300px,440px) 1fr;gap:56px"><div class="today" style="order:0"><h1 style="font-size:34px">Today’s puzzles</h1><p class="date">{nice(today)}</p>{blockhtml()}{three()}<p class="note" id="blknote"></p></div><div><h2 style="margin-top:6px">How the block works</h2><p>Every morning you get a block with three slabs, and somebody has given it a twist. Each slab belongs to a puzzle. Solve the puzzle and its slab turns back into place. When all three are done, you can read the date.</p><h2 style="margin-top:30px">Easy on Monday, hard on Sunday</h2><p>The puzzles follow the week. Monday and Tuesday are easy, the middle of the week is medium, and the weekend is for people with a second cup of coffee. Everybody gets the same three puzzles on the same day, so you can compare times with a friend.</p><h2 style="margin-top:30px">Past days</h2><p>The colored squares show what you have solved. Tap one to play that day.</p><div class="cal" id="cal"></div></div></div></div>
<div class="page"><div class="wrap"><div class="text"><h2 style="margin-top:0">The three puzzles</h2><h3><a href="/games/sudoku/">Daily Sudoku</a></h3><p>One solution and a logical way to reach it, every time. If you are stuck, the hint names the technique and shows you where to look. New to sudoku? Start with <a href="/guides/sudoku-first-steps/">two moves that solve most puzzles</a>.</p><h3><a href="/games/word-search/">Word Search</a></h3><p>There are no random letters in the grid. When every word is found, the leftover letters spell a true fact about the theme. We explain <a href="/guides/word-search-hidden-facts/">how we hide it</a>.</p><h3><a href="/games/daily-case/">The Daily Case</a></h3><p>Something is missing, and four people had a bag big enough to hide it. Six or seven clues lead to one thief. If you like to see it done first, read <a href="/guides/daily-case-how-to-solve/">one case solved step by step</a>.</p><h2>More that changes daily</h2><p><a href="/games/solitaire/">Solitaire</a> and <a href="/games/mahjong/">Mahjong</a> have a daily deal too. They do not count for the block, but the whole world plays the same cards and tiles as you.</p></div></div></div>''',{'@context':'https://schema.org',**crumbs(('Home',''),('Daily puzzles','daily/'))},og='daily-case-og.jpg',nav='daily/',date=today,prio='0.9')
    # guides
    page('guides/','Game guides with real numbers','Strategy guides for every game on DailyTwist, written by the people who made them: sudoku techniques, solitaire odds, mahjong tests, chess basics and more.',f'<section><div class="wrap"><h1 style="font-size:clamp(34px,4.6vw,54px)">Guides</h1><p class="sub" style="font-size:19px">Written by the people who made the games. Every number comes from the game itself or from a test we ran.</p></div></section><section class="reads"><div class="wrap"><div class="glist">{"".join(gcard(x) for x in rk+[v for v in U.values() if v not in rk])}</div></div></section>',{'@context':'https://schema.org',**crumbs(('Home',''),('Guides','guides/'))},nav='guides/',prio='0.8')
    for k,u in U.items():
        g=G[u['game']]; o=[v for v in U.values() if v['slug']!=k]; j=list(U).index(k); o=[o[(j+q*4)%len(o)] for q in range(4)]; o=list({x['slug']:x for x in o}.values())
        page(f'guides/{k}/',u['title'],u['desc'],f'''<div class="page"><div class="wrap cols"><article class="text"><p class="crumb" style="color:var(--ink2)"><a href="/guides/">Guides</a> / {e(g['name'])}</p><h1 style="font-size:clamp(31px,4vw,46px)">{e(u['title'])}</h1><p class="meta">{'Por ReadyKit Games. Actualizado el' if LANG=='es' else 'By ReadyKit Games. Updated'} {nice(u['date'])}.</p><figure style="margin-top:0">{img(u['img'],g['name'],1120,630,False,False)}</figure>{md(u['body'])}<div class="cta">{img(g['slug'],'')}<div><b>{e(g['name'])}</b><span>{e(g['tag'])}</span></div><a class="btn" href="/games/{g['slug']}/?play=1">Play</a></div></article><aside><h2>More guides</h2><div class="more">{"".join(f'<a href="/guides/{x["slug"]}/">{img(x["img"],"",1120,630,small=False)}<span><b>{e(x["title"])}</b></span></a>' for x in o)}</div></aside></div></div>''',
          {'@context':'https://schema.org','@graph':[{'@type':'Article','headline':u['title'],'description':u['desc'],'image':f'{URL}/img/{g["slug"]}-og.jpg','datePublished':u['date'],'dateModified':u['date'],'author':ORG,'publisher':ORG,'mainEntityOfPage':f'{URL}/guides/{k}/','inLanguage':'en'},crumbs(('Home',''),('Guides','guides/'),(u['title'],f'guides/{k}/'))]},og=g['slug']+'-og.jpg',nav='guides/',date=u['date'],prio='0.7')
    # plain pages
    for k,p in P.items(): page(f'{k}/',p['title'],p['desc'],f'<div class="page"><div class="wrap"><article class="text"><h1>{e(p["title"])}</h1>{md(p["body"])}</article></div></div>',nav='about/' if k=='about' else '',prio='0.4',noindex=k=='delete-data')
    page('contact/','Contact us','Report a mistake in a puzzle, tell us about a problem or suggest a game. A person reads every message.',f'''<div class="page"><div class="wrap"><div class="text"><h1>Contact us</h1><p class="tag">Found a mistake, or have an idea? Write to us and we will answer by email, usually within a few days.</p><p>If something is broken, tell us the name of the game and whether you play on a phone or a computer. That helps us find it.</p><form class="c" id="cf"><input type="hidden" name="access_key" value="{C["web3forms_key"]}"><input type="hidden" name="subject" value="New message from {NAME}"><input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off"><label>Your name<input name="name" required maxlength="100" autocomplete="name"></label><label>Your email<input name="email" type="email" required maxlength="150" autocomplete="email"></label><label>Message<textarea name="message" rows="7" required maxlength="4000"></textarea></label><button class="btn">Send message</button><p id="cfm" role="status" style="min-height:27px"></p></form></div></div></div>''',prio='0.4')
    if LANG!='en': return
    page('404.html','This page is gone','The page you were looking for is not here any more.',f'<section><div class="wrap"><h1 style="font-size:clamp(34px,4.6vw,54px)">This page is gone</h1><p class="sub" style="font-size:19px">DailyTwist is a games site now, and the older pages were removed. Try one of these instead.</p><div class="wall">{"".join(tile(G[k],"m") for k in("sudoku","chess-3d","tower-stack-3d"))}</div></div></section>',noindex=True)
    page('offline.html','You are offline','No connection right now.','<section><div class="wrap"><h1>You are offline</h1><p class="sub">Connect to the internet and open the page again. Your saved games are still on this device.</p></div></section>',noindex=True)
def finish():
    today=dt.date.today().isoformat()
    moved={'editorial-policy':'how-we-make-games/','puzzle':'games/word-search/','trivia':'daily/','games/2048':'games/prism-blocks/','games/block-puzzle':'games/prism-blocks/','games/chess':'games/chess-3d/','games/snake':'games/','games/memory':'games/','games/ludo':'games/','games/tictactoe':'games/','games/color-memory':'games/','games/math-rush':'games/'}
    for a,b in moved.items(): d=OUT/a; d.mkdir(parents=True,exist_ok=True); (d/'index.html').write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="{URL}/{b}"><meta http-equiv="refresh" content="0;url=/{b}"><meta name="robots" content="noindex"></head><body><a href="/{b}">This page has moved</a></body></html>')
    (OUT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+''.join(f'<url><loc>{u}</loc><lastmod>{d}</lastmod><priority>{p}</priority>'+''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{h}"/>' for l,h in A)+''.join(f'<image:image><image:loc>{URL}{x}</image:loc></image:image>' for x in dict.fromkeys(I))+'</url>\n' for u,d,p,A,I in pages)+'</urlset>\n')
    (OUT/'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {URL}/sitemap.xml\n'); (OUT/'ads.txt').write_text(f'google.com, {C["adsense_client"].replace("ca-","")}, DIRECT, f08c47fec0942fa0\n'); (OUT/'CNAME').write_text(URL.split('//')[1]+'\n'); (OUT/'.nojekyll').write_text('')
    (OUT/'manifest.webmanifest').write_text(json.dumps({'name':'DailyTwist: games and daily puzzles','short_name':NAME,'id':'/','start_url':'/?source=pwa','scope':'/','display':'standalone','background_color':'#11493c','theme_color':'#07251f','description':C['tagline'],'lang':'en','dir':'ltr','categories':['games','entertainment'],'icons':[{'src':'/assets/icon-192.png','sizes':'192x192','type':'image/png','purpose':'any'},{'src':'/assets/icon-512.png','sizes':'512x512','type':'image/png','purpose':'any'},{'src':'/assets/icon-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}],'shortcuts':[{'name':'Daily puzzles','url':'/daily/'},{'name':'All games','url':'/games/'}]},indent=1))
    sw=(SRC/'sw.js').read_text().replace('__VERSION__',VER+today); (OUT/'sw.js').write_text(sw)
    w=sum(len(re.sub(r'<[^>]+>',' ',(OUT/p[0].replace(URL+'/','')/'index.html').read_text().split('<main')[1].split('</main>')[0]).split()) for p in pages); print(len(pages),'pages,',w,'words,',round(sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file())/1e6,1),'MB')
if __name__=='__main__': build()
