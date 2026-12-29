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
def soon(a,most=1.5):
    """how long until it looks as before (each picture takes its time too)"""
    t0=time.time()
    while time.time()-t0<9:
        t=time.time()-t0; b=pic(); x,y=(np.asarray(i.resize((270,600),Image.BILINEAR)).astype(int)[24:585] for i in (a,b))
        if (np.abs(x-y).max(2)>24).mean()*100<most: return '%.1f s'%t
    return 'not within 9 s'
def out(): S('input keyevent 3'); time.sleep(3); start()
def dark(): off(); time.sleep(3); S('input keyevent 224'); time.sleep(.5); S('wm dismiss-keyguard')
def files(): J("setTimeout(()=>document.querySelector('[data-bk=save]').click(),60);1"); time.sleep(4); S('input keyevent 4'); time.sleep(1.5); ('MainActivity' in top()) or S('input keyevent 4')
def saved(): J("setTimeout(()=>document.querySelector('[data-bk=save]').click(),60);1"); time.sleep(4); press('SAVE','Save')
def back(n,a,do): do(); w=soon(a); time.sleep(3.5); print('   as before after',w); same(n,a,pic())
for h in ('#recipes','#sauces','#sweets','#guide','#shop','#chicken-kabsa','#chicken-kabsa/i','#lava-cake'):
    J(f"location.hash='{h}'"); time.sleep(3); n=h[1:].replace('/','-'); back(n+' out',pic(),out); back(n+' dark',pic(),dark)
for name,do in (('files',files),('saved',saved)):
    J("location.hash='#recipes'"); time.sleep(1); J("location.hash='#guide'"); time.sleep(1); J("document.querySelector('#g-copy .gc').hidden&&document.querySelector('#g-copy .gh').click();scrollTo(0,0)"); time.sleep(2.5); back(name,pic(),do)
# while something counts: the step with its clock, and the band of what is on the stove
J("location.hash='#sauce-toum/s'"); time.sleep(1.5)
for _ in range(8):
    if J("!!document.querySelector('#cook .clk')") is True: break
    J("document.querySelector('#cook .cact [data-step=\"1\"]').click()"); time.sleep(.6)
for _ in range(9): J("document.querySelector('#cook .pm.mo').click()"); time.sleep(.15)
J("document.querySelector('#cook .clk').click()"); time.sleep(1.5); print('   counts',J("(document.querySelector('.clk')||{}).innerText"))
def counts(n,a,do): do(); w=soon(a,4); time.sleep(3.5); print('   as before after',w); b=pic(); x,y=(np.asarray(i.resize((270,600),Image.BILINEAR)).astype(int)[24:585] for i in (a,b)); d=(np.abs(x-y).max(2)>24).mean()*100; print('   %.1f%%'%d); chk(n,d,lambda g:g<4); N[0]+=1; o=Image.new('RGB',(1090,1200),'white'); o.paste(a.resize((540,1200)),(0,0)); o.paste(b.resize((540,1200)),(550,0)); o.save(f'out/{N[0]:02d}-{n}.jpg',quality=80)
counts('step out',pic(),out); counts('step dark',pic(),dark); J("location.hash='#recipes'"); time.sleep(2); counts('band out',pic(),out); counts('band dark',pic(),dark)
# the time left stands there as soon as he leaves
S('input keyevent 3'); t0=time.time()
while time.time()-t0<12 and 'wait' not in notes(): time.sleep(.2)
print('   told after %.1f s'%(time.time()-t0)); chk('the time left is told at once',time.time()-t0,lambda g:g<4); start(); time.sleep(2); chk('and gone when he is back','wait' in notes(),False)
print('good',good,'faults',bad)
