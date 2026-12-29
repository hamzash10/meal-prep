"""Does the page look the same after he has been away? Every page: a picture, out of the app and back, a picture again."""
import sys,time,json,os; sys.argv=[sys.argv[0]]+sys.argv[1:]
src=open('test/run.py',encoding='utf-8').read(); exec(compile(src[:src.index("print(sh('install'")],'run','exec'))
import numpy as np
def pic():
    b=subprocess.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout; return Image.open(io.BytesIO(b)).convert('RGB')
def same(n,a,b):
    global good,bad
    x,y=(np.asarray(i.resize((270,600),Image.BILINEAR)).astype(int)[24:585] for i in (a,b)); d=(np.abs(x-y).max(2)>24).mean()*100; ok=d<1.5
    if ok: good+=1; print('ok   ',n,'%.1f%%'%d)
    else:
        bad+=1; print('FAULT',n,'%.1f%% different'%d); N[0]+=1; o=Image.new('RGB',(1090,1200),'white'); o.paste(a.resize((540,1200)),(0,0)); o.paste(b.resize((540,1200)),(550,0)); o.save(f'out/{N[0]:02d}-{n}.jpg',quality=80)
print(sh('install','-r','test/MealPrep.apk',t=120).strip()); sh('reverse','tcp:8080','tcp:8080'); S('settings put system screen_off_timeout 1800000'); S('input keyevent 82'); S('wm dismiss-keyguard'); S(f'pm grant {PK} android.permission.POST_NOTIFICATIONS')
print('WebView',re.findall(r'versionName=(\S+)',S('dumpsys package com.google.android.webview | grep versionName'))[:1])
start(); there=P.open() and P.until("!!document.querySelector('.band')",60); chk('the page is there',there,True); time.sleep(8)
FIX="""(()=>{if(window.__f)return 1;window.__f=1;const p=c=>{document.body.style.backgroundColor=c};const again=()=>{const c=getComputedStyle(document.body).backgroundColor.match(/\\d+/g).map(Number);c[2]+=c[2]<255?1:-1;p('rgb('+c.slice(0,3)+')');requestAnimationFrame(()=>requestAnimationFrame(()=>p('')))};document.addEventListener('visibilitychange',()=>{if(!document.hidden){again();setTimeout(again,500);setTimeout(again,1500)}});return 2})()"""
def out(): S('input keyevent 3'); time.sleep(3); start(); time.sleep(4)
def dark(): off(); time.sleep(3); S('input keyevent 224'); time.sleep(1); S('wm dismiss-keyguard'); time.sleep(4)
def files(): J("setTimeout(()=>document.querySelector('[data-bk=save]').click(),60);1"); time.sleep(4); S('input keyevent 4'); time.sleep(1.5); ('MainActivity' in top()) or S('input keyevent 4'); time.sleep(4)
def saved(): J("setTimeout(()=>document.querySelector('[data-bk=save]').click(),60);1"); time.sleep(4); press('SAVE','Save'); time.sleep(7)
for turn in ('as it is','painted anew'):
    print('=====',turn)
    if turn!='as it is': print(J(FIX))
    for h in ('#recipes','#sauces','#sweets','#guide','#shop','#chicken-kabsa','#chicken-kabsa/i','#lava-cake'):
        J(f"location.hash='{h}'"); time.sleep(3); a=pic(); out(); same((turn+h+' out').replace('#',' ').replace('/','-'),a,pic())
        a=pic(); dark(); same((turn+h+' dark').replace('#',' ').replace('/','-'),a,pic())
    for name,do in (('files',files),('saved',saved)):
        J("location.hash='#recipes'"); time.sleep(1); J("location.hash='#guide'"); time.sleep(1); J("document.querySelector('#g-copy .gc').hidden&&document.querySelector('#g-copy .gh').click();scrollTo(0,0)"); time.sleep(2.5); a=pic()
        J("document.querySelector('#g-copy .gh').click()"); time.sleep(.3); J("document.querySelector('#g-copy .gh').click()"); do(); J("scrollTo(0,0)") if name=='x' else None; same(turn+' '+name,a,pic())
    # with a clock that ends while he is away, as it happened
    J("location.hash='#sauce-toum/s'"); time.sleep(1.5)
    for _ in range(8):
        if J("!!document.querySelector('#cook .clk')") is True: break
        J("document.querySelector('#cook .cact [data-step=\"1\"]').click()"); time.sleep(.6)
    J("document.querySelector('#cook .clk').click()"); time.sleep(1); J("(()=>{const k='prepbook.ar.cook.v3',x=JSON.parse(localStorage.getItem(k)),s=x.s||x;return JSON.stringify(s).slice(0,300)})()")
    J("location.hash='#recipes'"); time.sleep(.8); J("location.hash='#guide'"); time.sleep(1); t0=time.time()
    while time.time()-t0<100 and J("document.getElementById('alarm').hidden") is not False: time.sleep(1)
    time.sleep(1.5); a=pic(); J("document.querySelector('#g-copy .gh').click()"); saved(); same(turn+' with the card, saved',a,pic()); time.sleep(4); same(turn+' with the card, later',a,pic()); J("(document.querySelector('.al [data-al=ok]')||{click(){}}).click()"); time.sleep(1)
    J("document.querySelector('#g-copy .gc').hidden||document.querySelector('#g-copy .gh').click()")
print('good',good,'faults',bad)
