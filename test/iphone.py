"""The page in the engine of the iPhone (WebKit, on a Mac): what it looks like there, and whether anything is out of place."""
import json,os,re,subprocess,sys,time
from playwright.sync_api import sync_playwright
os.makedirs('out',exist_ok=True); srv=subprocess.Popen([sys.executable,'-m','http.server','8080','--directory','web'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1.5)
U='http://localhost:8080/index.html'; good=bad=0; N=[0]
def chk(n,got,want):
    global good,bad
    try: r=want(got) if callable(want) else got==want
    except Exception as e: r=False; got=[got,repr(e)]
    if r: good+=1; print('ok   ',n)
    else: bad+=1; print('FAULT',n,'->',str(got)[:700])
with sync_playwright() as p:
    for name in ('iPhone 15','iPhone SE (3rd gen)'):
        d=p.devices[name]; b=p.webkit.launch(); c=b.new_context(**d,locale='ar',timezone_id='Asia/Jerusalem'); m=c.new_page(); err=[]; short=name.split()[1]
        m.on('pageerror',lambda e:err.append(str(e)[:300])); m.on('console',lambda x:err.append(x.text[:200]) if x.type=='error' and '404' not in x.text else None)
        def shot(n): N[0]+=1; m.wait_for_timeout(350); m.screenshot(path=f'out/{N[0]:02d}-{short}-{n}.png',scale='css')
        def go(h): m.evaluate("h=>{location.hash=h}",h); m.wait_for_timeout(450)
        def tap(s,i=0): m.locator(s).nth(i).tap(timeout=5000); m.wait_for_timeout(300)
        m.goto(U); m.wait_for_load_state('networkidle'); m.evaluate("localStorage.setItem('prepbook.ar.v1',JSON.stringify({meals:8,useFoodi:true}))"); m.reload(); m.wait_for_load_state('networkidle'); m.wait_for_timeout(700)
        print('==',name,b.version,m.evaluate("[innerWidth,innerHeight,devicePixelRatio,navigator.userAgent.slice(0,90)].join(' ')")); print('  fonts',m.evaluate("[...document.fonts].filter(f=>f.status=='loaded').map(f=>f.family+f.weight).join()"))
        print('  sound:',m.evaluate("[typeof AudioContext,'audioSession' in navigator,(navigator.audioSession||{}).type,'wakeLock' in navigator,'share' in navigator].join(' ')"))
        shot('home'); m.evaluate("scrollTo(0,900)"); shot('shelf'); chk(name+': the bar has stuck',m.evaluate("document.querySelector('#rbar').classList.contains('stuck')"),True)
        for h,n in (('sauces','sauces'),('sweets','sweets'),('shop','shop'),('mine','mine'),('guide','guide'),('chicken-kabsa','dish'),('chicken-kabsa/i','list'),('lava-cake','dessert'),('carrot-cake/i','list2')):
            go(h); shot(n); chk(f'{name}: {h} is not wider than the phone',m.evaluate("[document.documentElement.scrollWidth-innerWidth,(document.getElementById('sheet').scrollWidth-document.getElementById('sheet').clientWidth)||0]"),lambda g:g[0]<=0 and g[1]<=1)
        go('burger-bowl'); tap('#p-main [data-start]'); shot('prep'); tap('[data-tocook]'); shot('step1')
        for _ in range(12):
            if m.evaluate("!!document.querySelector('#cook .clk')"): break
            tap('#cook .cact [data-step="1"]')
        tap('#cook .clk'); m.wait_for_timeout(1200); shot('clock'); chk(name+': it counts',m.evaluate("document.querySelector('#cook .clk .clock').textContent"),lambda g:bool(re.match(r'\d+:\d\d',g)))
        m.evaluate("()=>{const k='prepbook.ar.cook.v3';const x=JSON.parse(localStorage.getItem(k));const s=x.s||x;for(const h in s)if(s[h]&&s[h].t)for(const j in s[h].t)if(s[h].t[j].end)s[h].t[j].end=Date.now()+4000;localStorage.setItem(k,JSON.stringify(x))}"); m.reload(); m.wait_for_load_state('networkidle'); m.wait_for_timeout(500); go('recipes'); m.mouse.click(200,300) if False else None; m.locator('#nav-sweets').tap(); m.wait_for_timeout(4500); shot('rings'); chk(name+': the card comes',m.evaluate("!document.getElementById('alarm').hidden"),True); print('  while it rings:',m.evaluate("(navigator.audioSession||{}).type")); 
        if m.evaluate("!document.getElementById('alarm').hidden"): tap('#alarm [data-al="ok"]')
        chk(name+': no errors',err,[]); b.close()
srv.kill(); print('good',good,'faults',bad)
