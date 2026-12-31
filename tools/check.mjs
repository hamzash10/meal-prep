import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
// Run with Node 22+ from the repository root. No packages or external requests are required.
const paths = process.argv.slice(2);
for (const path of paths.length ? paths : ['.']) {
  const read = f => fs.readFileSync(path + '/' + f);
  const hash = data=>createHash('sha256').update(data).digest('hex').slice(0,10);
  const html=String(read('index.html')), sw=String(read('sw.js'));
  const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g));
  for(const [,s] of scripts) new vm.Script(s);
  const w={window:{}};
  vm.runInNewContext(String(read('data.js')),w);
  const p=w.window.PREP;
  assert(p.recipes.length && p.sauces.length);
  assert.equal(new Set([...p.recipes.map(r=>r.id), ...p.sauces.map(s=>'sauce-'+s.id)]).size,p.recipes.length+p.sauces.length);
  const core=JSON.parse(sw.match(/const CORE = (\{[^;]*\});/)[1]);
  const images=JSON.parse(sw.match(/const IMGS = (\{[^;]*\});/)[1]);
  const look=JSON.parse(html.match(/var LOOK = (\{.*?\}), SLOOK/)[1]);
  const sauce=JSON.parse(html.match(/SLOOK = (\{.*?\}), TOPC/)[1]);
  const styles=String(read('kitchen.css'));
  assert.equal(styles.split('{').length,styles.split('}').length);
  for(const entry of [...p.recipes,...p.sauces]){
    const [names,family,missing]=(look[entry.id] || sauce[entry.id] || []);
    assert(names&&family&&!missing,'Missing tile '+entry.id);
    assert(styles.includes('.c-'+family+' '),'No theme for '+entry.id);
    assert(images['cut/'+(look[entry.id]?'':'sauce-')+(entry.pic||entry.id)+'.webp'],'Picture absent '+entry.id);
  }
  const manifest=JSON.parse(String(read('manifest.webmanifest')));
  for(const icon of manifest.icons) {
    const png=read(icon.src);
    assert.equal(icon.sizes, png.readUInt32BE(16)+'x'+png.readUInt32BE(20));
    assert(core[icon.src]);
  }
  for(const {url} of manifest.shortcuts) assert(html.includes('id="view-'+url.split('#')[1]+'"'));
  for(const name of ['data.js','credits.js','index.html','fonts/fonts.css','kitchen.css','manifest.webmanifest'])assert(core[name]);
  for (const [f,h] of Object.entries({...core,...images})) assert.equal(hash(read(f)),h,f);
  assert(!/Meal Prep layout checks|qa[0-9]+\.ar/.test(html));
  assert(html.includes('prepbook.ar.v1'));
  assert(html.includes('rel="stylesheet" href="kitchen.css"'));
  assert.equal(sw.match(/const VERSION = '([^']+)'/)[1],
    createHash('sha256').update(sw.match(/const CORE = [\s\S]*?const IMGS = [^;]*;/)[0]).digest('hex').slice(0,12));
  assert(html.includes("navigator.serviceWorker.register('sw.js')"));
  const scope='https://example.org/meal-prep/', handlers={}, bins=new Map();
  const key=u=>new URL(u?.url??u,scope).href;
  const caches={
    open:async id=>{
      if(!bins.has(id)) bins.set(id,new Map());
      const m=bins.get(id);
      return {
        put:async(k,v)=>m.set(key(k),v),
        delete:async k=>m.delete(key(k)),
        match:async k=>m.get(key(k))?.clone(),
        keys:async k=>[...m.keys()].filter(x=>!k||x.split('?')[0]===key(k)).map(url=>({url}))
      }
    },
    keys:async()=>[...bins.keys()], delete:async id=>bins.delete(id)
  };
  let online=true,networkCalls=0,stale=true;
  const firstPicture=Object.keys(images)[0];
  const fetch=async name=>{
    networkCalls++;
    assert(online);
    if(stale && name===firstPicture) return new Response('older version');
    return new Response(read(name));
  };
  const self={registration:{scope},addEventListener:(n,h)=>{handlers[n]=h},clients:{claim:async()=>{}},skipWaiting:async()=>{}};
  vm.runInNewContext(sw,{self,caches,crypto,fetch,URL,Response,Uint8Array});
  async function event(n,data){
    let done;
    handlers[n]({...data,waitUntil:p=>done=p,respondWith:p=>done=p});
    assert(done,'Missing handler for '+n);
    return await done;
  }
  async function cached(){
    let status;
    await event('message',{data:'cache-info',ports:[{postMessage:info=>{status=info}}]});
    assert.equal(status.total,Object.keys(images).length);
    assert.equal(status.busy,false);
    return status.saved;
  }
  await event('install');
  await event('activate');
  assert.equal(await cached(),0);
  // A stale CDN response is never counted as saved. A retry replaces only that file.
  await event('message',{data:'warm'});
  assert.equal(await cached(),Object.keys(images).length-1);
  stale=false;
  const calls=networkCalls;
  await event('message',{data:'warm'});
  assert.equal(networkCalls,calls+1);
  assert.equal(await cached(),Object.keys(images).length);
  online=false;
  const before=networkCalls;
  for(const [file,h] of Object.entries({...core,...images,'':core['index.html']})){
    const r=await event('fetch',{request:{method:'GET',url:key(file),mode:file===''||file==='index.html'?'navigate':'same-origin'}});
    assert.equal(r.status,200,file);assert.equal(hash(new Uint8Array(await r.arrayBuffer())),h,file);
  }
  assert.equal(networkCalls,before);
  console.log(path,'verified',p.recipes.length,'recipes and',p.sauces.length,'sauces,',scripts.length,'scripts,',Object.keys(core).length,'core files and',Object.keys(images).length,'illustrations. Offline service worker returned every file plus the home route with zero network calls.');
}
