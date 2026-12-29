"""Uses the app on the phone as he would, and looks at what the phone does."""
import subprocess,sys,time,json,re,os,urllib.request,io
from PIL import Image
API=int(sys.argv[1]); PK='io.github.hamzash10.mealprep'; HOME='http://localhost:8080/'; good=bad=0; N=[0]
def sh(*a,t=60):
    try: return subprocess.run(['adb',*a],capture_output=True,timeout=t).stdout.decode('utf-8','replace')
    except subprocess.TimeoutExpired: return ''
S=lambda c,t=60: sh('shell',c,t=t)
def shot(n):
    N[0]+=1; b=subprocess.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout
    try: i=Image.open(io.BytesIO(b)).convert('RGB'); i=i.resize((i.width//2,i.height//2),Image.LANCZOS); i.save(f'out/{N[0]:02d}-{n}.jpg',quality=82)
    except Exception as e: print('  no picture',n,e)
def chk(n,got,want):
    global good,bad
    try: r=want(got) if callable(want) else got==want
    except Exception as e: r=False; got=[got,repr(e)]
    if r: good+=1; print('ok   ',n)
    else: bad+=1; print('FAULT',n,'->',str(got)[:700])
def here():
    """the phone may fall over under the test: then nothing below means anything"""
    for _ in range(4):
        if 'device' in sh('get-state',t=20): return
        time.sleep(4)
    print('the phone is gone. good',good,'faults',bad); sys.stdout.flush(); os._exit(3)
class Page:
    """the page inside the app, through its own tools"""
    def __init__(s): s.ws=None; s.i=0
    def open(s,tries=40):
        import websocket
        for _ in range(tries):
            p=S(f'pidof {PK}').strip()
            if p:
                sh('forward','tcp:9333',f'localabstract:webview_devtools_remote_{p}')
                try:
                    L=json.load(urllib.request.urlopen('http://127.0.0.1:9333/json',timeout=5)); L=[x for x in L if x.get('type')=='page' and x.get('webSocketDebuggerUrl')]
                    if L: s.ws=websocket.create_connection(L[0]['webSocketDebuggerUrl'],timeout=20,suppress_origin=True); return True
                except Exception: pass
            time.sleep(1.5)
        print('  the page cannot be reached'); here(); return False
    def J(s,x,again=True):
        try:
            s.i+=1; s.ws.send(json.dumps({'id':s.i,'method':'Runtime.evaluate','params':{'expression':x,'returnByValue':True,'awaitPromise':True,'userGesture':True}}))
            while True:
                m=json.loads(s.ws.recv())
                if m.get('id')==s.i: r=m.get('result',{}); return r.get('result',{}).get('value') if 'exceptionDetails' not in r else 'ERR '+str(r['exceptionDetails'])[:300]
        except Exception as e:
            if again and s.open(8): return s.J(x,False)
            return 'ERR '+repr(e)
    def until(s,x,t=30):
        for _ in range(int(t*2)):
            if s.J(x) is True: return True
            time.sleep(.5)
        return False
P=Page(); J=P.J
def ui():
    """what stands on the screen: its words, its name, its kind and its place"""
    import html
    S('rm -f /sdcard/u.xml'); S('uiautomator dump /sdcard/u.xml >/dev/null 2>&1'); x=S('cat /sdcard/u.xml 2>/dev/null'); out=[]
    for n in re.findall(r'<node [^>]*>',x):
        A={k:html.unescape(v) for k,v in re.findall(r'([\w-]+)="([^"]*)"',n)}; d=[int(v) for v in re.findall(r'\d+',A.get('bounds',''))]
        if len(d)==4 and d[2]>d[0] and d[3]>d[1]: out.append((A.get('text') or A.get('content-desc') or '',A.get('resource-id',''),A.get('class',''),d))
    return out
def press(*words,t=12):
    """taps what bears one of these words: a button that says just that before a sentence that has it in it"""
    for _ in range(max(1,int(t/2))):
        L=[(not any(w.lower()==a.strip().lower() for w in words),'Button' not in c,len(a),a,d) for a,b,c,d in ui() if a and any(w.lower() in a.lower() for w in words)]
        if L:
            *_,a,d=min(L); S(f'input tap {(d[0]+d[2])//2} {(d[1]+d[3])//2}'); time.sleep(1); return a
        time.sleep(1)
    print('  not found:',words); return None
def wake():
    """a phone that sleeps shows nothing: on with it, for what comes next"""
    if not awake(): print('  (it slept)'); S('input keyevent 224'); time.sleep(1); S('wm dismiss-keyguard'); time.sleep(1)
def answer(k):
    """the k-th button of the bell among the notifications. Its clock counts, so the phone never stands still long enough to be asked for its words: found by their colour"""
    import numpy as np
    a=np.asarray(Image.open(io.BytesIO(subprocess.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout)).convert('RGB')).astype(int); m=(np.abs(a-np.array([122,85,40])).max(2)<46)|(np.abs(a-np.array([87,94,112])).max(2)<9); m[:int(a.shape[0]*.12)]=False
    rows=np.flatnonzero(m.sum(1)>3); G=np.split(rows,np.flatnonzero(np.diff(rows)>24)+1) if len(rows) else []
    for big in (True,False):   # filled buttons (from Android 12 on), or words in the colour of the app
        for g in reversed(G):
            if len(g)<(60 if big else 8): continue
            c=np.flatnonzero(m[g[len(g)//2]] if big else m[g[0]:g[-1]+1].any(0)); C=[x for x in np.split(c,np.flatnonzero(np.diff(c)>(14 if big else 90))+1) if len(x)>4]
            if big and len(C)>1: C=[C[0],C[-1]]
            if len(C)==2 and (not big or C[1][-1]-C[0][0]>260): x,y=int((C[k][0]+C[k][-1])//2),int((g[0]+g[-1])//2); S(f'input tap {x} {y}'); return (x,y)
    return None
def start(*x): S(f'am start -W -n {PK}/.MainActivity --es home {HOME} '+' '.join(x))
def notes():
    """what stands among the notifications now, of this app only"""
    L=S('dumpsys notification --noredact').splitlines(); i=next((i for i,l in enumerate(L) if 'Notification List:' in l),None); out=[]; mine=False
    if i is None: return ''
    for l in L[i+1:]:
        if l.strip() and not l.startswith('    '): break
        if 'NotificationRecord(' in l: mine='pkg='+PK in l
        if mine: out.append(l)
    return '\n'.join(out)
def alarms(): return [l.strip() for l in S('dumpsys alarm').splitlines() if 'Alarm{' in l and PK in l and 'WAKEUP' in l]
def top(): return S("dumpsys activity activities | grep -E 'topResumedActivity|ResumedActivity:' | head -2")
def awake(): return 'Awake' in S("dumpsys power | grep mWakefulness= | head -1")
def off():
    if awake(): S('input keyevent 26'); time.sleep(2)
print(sh('install','-r','test/MealPrep.apk',t=120).strip()); S(f'pm clear {PK}'); S('rm -f "/sdcard/Download/Meal Prep"*'); sh('reverse','tcp:8080','tcp:8080'); S('settings put system screen_off_timeout 600000'); S('settings put secure show_ime_with_hard_keyboard 1'); S('input keyevent 82'); S('wm dismiss-keyguard')
print('WebView',re.findall(r'versionName=(\S+)',S('dumpsys package com.google.android.webview | grep versionName'))[:1])
# ---- the first opening
start(); there=P.open() and P.until("!!document.querySelector('.band')",60); chk('the page is there',there,True)
if not there: shot('nothing'); print(S('logcat -d | grep -iE "mealprep|AndroidRuntime" | tail -60')); sys.exit(1)
time.sleep(4); shot('home'); chk('it knows the app',J("[MealPrepApp.version(),document.getElementById('g-bell').hidden,document.querySelector('#g-bell h2').textContent]"),[1,False,'الجرس'])
chk('kept for later',P.until("Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise(r=>setTimeout(()=>r(false),900))])",45),True); print('  keeps',J("Promise.race([navigator.serviceWorker.getRegistrations().then(l=>l.map(r=>[r.installing&&r.installing.state,r.waiting&&r.waiting.state,r.active&&r.active.state].join('/')).join()),new Promise(r=>setTimeout(()=>r('no answer'),3000))])"),J("Promise.race([caches.keys().then(async k=>{const o=[];for(const n of k)o.push(n+':'+(await (await caches.open(n)).keys()).length);return o.join()}),new Promise(r=>setTimeout(()=>r('no answer'),3000))])")); print('  letters',J("[...document.fonts].filter(f=>f.status=='loaded').map(f=>f.family+f.weight).join()"))
print('  size',J("[innerWidth,innerHeight,devicePixelRatio,visualViewport.height].join()"),'state',J("MealPrepApp.state()"))
# ---- a clock of one minute
J("location.hash='#sauce-toum/s'"); time.sleep(1.5)
for _ in range(8):
    if J("!!document.querySelector('#cook .clk')") is True: break
    J("document.querySelector('#cook .cact [data-step=\"1\"]').click()"); time.sleep(.6)
shot('step'); chk('a step with a clock',J("(document.querySelector('.clk')||{}).innerText"),lambda g:bool(re.search(r'\d+:\d\d',g or '')))
J("document.querySelector('#cook .clk').click()"); time.sleep(2.5); shot('first-clock')
if API>=33:
    chk('asks for the notifications',S('dumpsys window | grep -E "mCurrentFocus" | head -2'),lambda g:'ermission' in g); print('   pressed',press('Allow','السماح')); time.sleep(1.5)
    if 'true' not in S(f'dumpsys package {PK} | grep -A40 "runtime permissions" | grep POST_NOTIFICATIONS'): shot('not-allowed'); S(f'pm grant {PK} android.permission.POST_NOTIFICATIONS'); print('   allowed by hand')
chk('may ring',J("JSON.parse(MealPrepApp.state())"),{'notes':True,'exact':True,'full':True}); chk('the phone has the alarm',alarms(),lambda g:len(g)==1); print('  ',alarms()[:4],S('dumpsys alarm | grep -A3 -i "next alarm clock" | head -4').strip()); chk('the picture is kept',S(f'run-as {PK} ls files'),lambda g:'pic-' in g)
left=J("(document.querySelector('.clk')||{}).innerText"); print('   left',left)
# ---- he leaves the app: the time stands among the notifications, then the screen goes off
S('input keyevent 3'); time.sleep(2); S('cmd statusbar expand-notifications'); time.sleep(2.5); shot('outside'); chk('it counts outside',notes(),lambda g:'channel=wait' in g or 'wait' in g); S('cmd statusbar collapse'); time.sleep(1); off(); chk('the screen is off',awake(),False)
t0=time.time()
while time.time()-t0<90 and not awake(): time.sleep(1)
chk('the time is through: the screen lights up',awake(),True); time.sleep(3); shot('locked'); chk('its page over the lock',top(),lambda g:'AlarmActivity' in g); n=notes(); chk('the bell',n,lambda g:'bell' in g); print('   sound:',S("dumpsys audio | grep -iE 'USAGE_ALARM' | tail -3").strip()[:400]); print('   lock:',S('dumpsys window | grep -iE "mShowingLockscreen|isKeyguardShowing|mDreamingLockscreen" | head -2').strip())
# ---- two minutes more on the locked phone
press('دقيقتين'); time.sleep(2); shot('two-more'); chk('counts again',alarms(),lambda g:len(g)>0); chk('quiet',re.findall(r'channel=(\w+)',notes()),lambda g:'bell' not in g)
off(); S('input keyevent 224'); time.sleep(1); shot('lock-screen'); S('wm dismiss-keyguard'); time.sleep(1.5); start(); time.sleep(2.5); P.open(8); shot('back'); chk('the page knows of the two minutes',J("[...document.querySelectorAll('#kit .tk,#cook .clk')].map(x=>x.innerText.replace(/\\s+/g,' ')).join('|')"),lambda g:bool(re.search(r'1:[0-5]\d|2:0\d',g))); chk('and they are not told twice',J("MealPrepApp.news()"),'')
# ---- in front: its own card and bell
wake(); J("location.hash='#recipes'"); time.sleep(1); shot('bar'); t0=time.time()
while time.time()-t0<150 and J("document.getElementById('alarm').hidden") is not False: time.sleep(1)
time.sleep(1); shot('card'); chk('in front the page rings',J("!document.getElementById('alarm').hidden"),True); chk('and the phone does not',re.findall(r'channel=(\w+)',notes()),lambda g:'bell' not in g); print('   sound:',S("dumpsys audio | grep -iE 'USAGE_ALARM' | tail -3").strip()[:400]); S('input tap 540 1200'); time.sleep(1); J("(document.querySelector('.al [data-al=ok]')||{click(){}}).click()")
# ---- asleep for long (doze), and answered from the notification; then the app is opened: no bell
J("location.hash='#sauce-toum/s'"); time.sleep(1.5); J("document.querySelector('#cook .clk').click()"); time.sleep(1); print('   again',J("(document.querySelector('.clk')||{}).innerText")); S('input keyevent 3'); time.sleep(1); off(); S('dumpsys battery unplug'); S('dumpsys deviceidle enable; dumpsys deviceidle force-idle'); print('  ',S('dumpsys deviceidle get deep').strip()); sh('shell',f'am kill {PK}'); t0=time.time()
while time.time()-t0<215 and not awake(): time.sleep(1)
chk('rings out of a deep sleep, with the app gone',awake(),True); S('dumpsys deviceidle unforce; dumpsys battery reset'); time.sleep(3); shot('doze'); chk('its page',top(),lambda g:'AlarmActivity' in g); press('الوصفة'); time.sleep(4); shot('opened'); P.open(20); time.sleep(2); chk('opens at the step',J("location.hash"),'#sauce-toum/s'); chk('without a bell',re.findall(r'channel=(\w+)',notes()),lambda g:'bell' not in g)
# ---- the phone puts the app away while he is elsewhere: it comes back to where he was
J("(document.querySelector('.al [data-al=ok]')||{click(){}}).click()"); J("location.hash='#chicken-kabsa/i'"); time.sleep(1.5); S('input keyevent 3'); time.sleep(3); sh('shell',f'am kill {PK}'); time.sleep(2); print('   gone:',not S(f'pidof {PK}').strip()); start(); time.sleep(3); P.open(20); P.until("!!document.querySelector('.band')",20); time.sleep(1.5); shot('put-away'); chk('comes back to where he was',J("[location.hash,document.getElementById('sheet').hidden]"),['#chicken-kabsa/i',False]); way=[]
for _ in range(3): S('input keyevent 4'); time.sleep(1.8); way.append(J("location.hash") if 'MainActivity' in top() else 'out')
chk('and back from there: the dish, the list, out',way,['#chicken-kabsa','#recipes','out']); start(); time.sleep(2); P.open(8); J("location.hash='#sauce-toum/s'"); time.sleep(1.5)
# ---- in another app, unlocked: a banner
wake(); J("(document.querySelector('.al [data-al=ok]')||{click(){}}).click()"); J("document.querySelector('#cook .clk').click()"); time.sleep(1); print('   third',J("(document.querySelector('.clk')||{}).innerText")); S('am start -a android.settings.SETTINGS'); t0=time.time()
while time.time()-t0<215 and 'bell' not in re.findall(r'channel=(\w+)',notes()): time.sleep(1.5)
time.sleep(1); shot('banner'); chk('a banner over another app',re.findall(r'channel=(\w+)',notes()),lambda g:'bell' in g); S('cmd statusbar expand-notifications'); time.sleep(2); shot('shade'); 
for _ in range(3):
    print('   pressed',answer(0)); time.sleep(2.5)
    if 'bell' not in re.findall(r'channel=(\w+)',notes()): break
    shot('shade-again')
chk('answered there: quiet',re.findall(r'channel=(\w+)',notes()),lambda g:'bell' not in g); S('cmd statusbar collapse')
start(); time.sleep(2.5); P.open(8); shot('answered'); chk('the card is there',J("!document.getElementById('alarm').hidden || /0:00|خلص/.test(document.getElementById('cook').innerText)"),True)
# ---- the way back, the file, sharing, what comes over
wake(); J("(document.querySelector('.al [data-al=ok]')||{click(){}}).click()"); J("location.hash='#recipes'"); time.sleep(1); J("document.querySelector('.band a').click()"); time.sleep(1); h=J('location.hash'); S('input keyevent 4'); time.sleep(1.5); chk('back leads to the list',(h!='#recipes',J('location.hash')),lambda g:g[0] and g[1] in('#recipes','')); 
for _ in range(9):
    S('input keyevent 4'); time.sleep(.8)
    if 'MainActivity' not in top(): break
time.sleep(1); chk('and then out of the app',top(),lambda g:'MainActivity' not in g)
start(); time.sleep(2); P.open(8); J("location.hash='#guide'"); time.sleep(1); J("document.querySelector('#g-copy .gh').click()"); J("setTimeout(()=>document.querySelector('[data-bk=save]').click(),60);1"); time.sleep(4); shot('save'); print('   pressed',press('SAVE','Save')); time.sleep(3); shot('saved'); time.sleep(5); shot('saved-later'); f=S("find /sdcard/ -name 'Meal Prep*.txt' 2>/dev/null").strip(); chk('the file lies there',f,lambda g:'.txt' in g); print('  ',f,S(f"head -c 120 '{f.splitlines()[0]}'") if f else ''); P.open(8)
J("setTimeout(()=>document.querySelector('[data-bk=load]').click(),60);1"); time.sleep(4); shot('load'); 
for a,b,c,d in ui():
    if a.startswith('Meal Prep 2'):
        S(f'input tap {(d[0]+d[2])//2} {(d[1]+d[3])//2}'); time.sleep(3); print('   pressed',a,d)
        if 'documentsui' in top(): S(f'input tap {(d[0]+d[2])//2} {d[1]-190}'); time.sleep(3); print('   and its picture')
        break
P.open(8); shot('loaded'); chk('and is read again',J("(document.querySelector('#lay .pan')||{innerText:''}).innerText"),lambda g:'استرجع نسخة' in g); J("(document.querySelector('#lay [data-lx]')||{click(){}}).click()"); time.sleep(1)
J("location.hash='#recipes'"); time.sleep(.6); J("location.hash='#burger-bowl/i'"); time.sleep(1.2); J("document.getElementById('s-send').click()"); time.sleep(3); shot('share'); S('input keyevent 4'); time.sleep(1)
d=json.dumps({'app':'meal-prep','at':1767000000000,'data':{'prepbook.ar.ratings.v1':json.dumps({'v':1,'e':{'chicken-kabsa':{'s':5,'n':'طيبة','t':1767000000000}}},ensure_ascii=False),'prepbook.ar.v1':json.dumps({'favs':['burger-bowl']})}},ensure_ascii=False)
open('/tmp/d.sh','w').write("am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d mealprep://import --es data '"+d+"' "+PK+"\n"); sh('push','/tmp/d.sh','/data/local/tmp/d.sh'); S('sh /data/local/tmp/d.sh'); time.sleep(3); P.open(8); shot('comes-over'); chk('what comes from the browser is shown first',J("(document.querySelector('#lay .pan')||{innerText:''}).innerText"),lambda g:'استرجع نسخة' in g and 'تقييم واحد' in g); J("document.querySelector('[data-bk=do]').click()"); time.sleep(5); P.open(20); chk('and taken',J("localStorage['prepbook.ar.ratings.v1']"),lambda g:'chicken-kabsa' in (g or ''))
# ---- from Chrome itself
wake()
if 'com.android.chrome' in S('pm list packages com.android.chrome'):
    S("echo 'chrome --disable-fre --no-default-browser-check --no-first-run --force-renderer-accessibility' > /data/local/tmp/chrome-command-line"); S('am set-debug-app --persistent com.android.chrome'); S(f'am start -n com.android.chrome/com.google.android.apps.chrome.Main -a android.intent.action.VIEW -d "{HOME}#guide"'); time.sleep(14); shot('chrome'); press('No thanks','Use without an account','Accept'); time.sleep(2)
    import websocket
    sh('forward','tcp:9334','localabstract:chrome_devtools_remote'); CW=None
    for _ in range(20):
        try:
            L=[x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9334/json',timeout=5)) if x.get('type')=='page' and '8080' in x.get('url','')]
            if L: CW=websocket.create_connection(L[0]['webSocketDebuggerUrl'],timeout=20,suppress_origin=True); break
        except Exception as e: print('  Chrome:',repr(e)[:120])
        time.sleep(1.5)
    def CJ(x):
        CW.send(json.dumps({'id':7,'method':'Runtime.evaluate','params':{'expression':x,'returnByValue':True,'userGesture':True}}))
        while True:
            m=json.loads(CW.recv())
            if m.get('id')==7: return m.get('result',{}).get('result',{}).get('value')
    if CW:
        CJ("localStorage.setItem('prepbook.ar.v1',JSON.stringify({meals:4,favs:['burger-bowl','shakshuka']}));location.reload();1"); time.sleep(5)
        print('   ',CJ("document.querySelector('#g-bell .gh').click();document.querySelector('#g-bell').scrollIntoView();document.querySelector('#g-bell').innerText.slice(0,300)")); time.sleep(1.5); shot('chrome-guide'); CJ("setTimeout(()=>document.querySelector('#g-bell [data-ap=move]').click(),60);1"); time.sleep(5); shot('chrome-over'); print('   ',top().strip()[:200]); press('Continue','Open','OK',t=4); time.sleep(3); chk('Chrome opens the app',top(),lambda g:PK in g); P.open(8); shot('chrome-arrived'); chk('with what was there',J("(document.querySelector('#lay .pan')||{innerText:''}).innerText"),lambda g:'استرجع نسخة' in g)
    else: chk('Chrome can be driven',False,True)
else: print('no Chrome on this phone')
# ---- without a connection
os.system('kill $(cat server.pid)'); S(f'am force-stop {PK}'); time.sleep(1); start(); P.open(20); J("location.hash='#recipes'"); chk('opens without a connection',P.until("!!document.querySelector('.band')",25),True); time.sleep(2); shot('offline')
S(f'pm clear {PK}'); start(); time.sleep(6); shot('never-opened'); chk('never opened and no connection: it says so',' '.join(x[0] for x in ui()),lambda g:'إنترنت' in g)
# ---- the app as he gets it: signed with its own key, and the page from the real site
os.system('adb uninstall '+PK+' >/dev/null'); wake(); print('as he gets it:',sh('install','test/Release.apk',t=120).strip()); S(f'am start -W -n {PK}/.MainActivity'); time.sleep(30); shot('his-home'); ui(); time.sleep(3); chk('the real site opens',[x[0] for x in ui()],lambda g:any('الصوصات' in x for x in g)); 
press('الصوصات'); time.sleep(2); print('   ',press('الثوم','ثومية')); time.sleep(2); shot('his-sauce'); print('   ',press('حضّر','كمّل')); time.sleep(2); print('   ',press('ابدأ الخطوات')); time.sleep(1.5)
for _ in range(5):
    if any('ابدأ العدّ' in x[0] for x in ui()): break
    press('التالي',t=4); time.sleep(1)
print('   ',press('ابدأ العدّ')); time.sleep(2.5); press('Allow',t=4); time.sleep(1.5); shot('his-clock'); chk('its alarm is set',alarms(),lambda g:len(g)==1); S('input keyevent 3'); time.sleep(1); off(); t0=time.time()
while time.time()-t0<100 and not awake(): time.sleep(1)
time.sleep(3); shot('his-bell'); chk('and rings with the screen off',(awake(),top()),lambda g:g[0] and 'AlarmActivity' in g[1]); print('   ',press('تمام')); time.sleep(1.5); chk('quiet after that',re.findall(r'channel=(\w+)',notes()),lambda g:'bell' not in g)
print('faults of the app:',S("logcat -d | grep -A12 'FATAL EXCEPTION' | head -60").strip() or 'none')
print('good',good,'faults',bad)
