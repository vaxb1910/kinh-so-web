const version="2.2.6",packs={"core":["index.html","manifest.webmanifest","app-192.png","app-512.png","kinh-so.css","kinh-so.js","danh-muc.js"],"print":["so-khai.woff2","so-nom.woff2","model-Qu.js","model-Nh.js","model-So.js"],"preview":["xem.js"],"excel":["mau-Qu.js","mau-Nh.js","mau-So.js"],"ocr":["libs.js"],"hand":["encoder.js","decoder.js"]};
const hashes={"index.html":"sha256-KdIovO6X5cMgfgunzrfF+kO3rT8y+QlFrDNjaUzKO2I=","manifest.webmanifest":"sha256-hZjX5/H6xifRcTSeBC+YZX2G1ie5KQC+cXoXJ72TN6k=","app-192.png":"sha256-3Da7NY2vuw6OLZ6pFYBDZV4XKYL5bfmZXBXqZb3PE0g=","app-512.png":"sha256-5qyJZf3WOq3kqk27puJqfkUiPKEZO9yUJp/XQV4wDFE=","kinh-so.css":"sha256-FbCwG9lehHP+2LnZEjDWj0jLUADww/6ODiUrfJRUkxs=","kinh-so.js":"sha256-0pLZZjyy8vzE1rob1geZ38RGxlc1XcSQkCp8DPOtj0g=","danh-muc.js":"sha256-OFXN/W+WMOLaITlGsNpWypWI+FlD64cs/3BU8RXveKw=","so-khai.woff2":"sha256-w8oUMhloKhzto7nCKgZwwHxAhsavtIyqi4KkNkkuA+0=","so-nom.woff2":"sha256-irt2KxLSmZsAmcUi98xYaOApR+LcL8TaqUEmaJL/wms=","model-Qu.js":"sha256-JIffE0bPwn1T5g/gGQob4v5iJ4ukxrTlqflo+4yavqA=","model-Nh.js":"sha256-Y3KK+uYx6VCVufe+bba6yMsuMy9VaK6pn5eE8QVGM/I=","model-So.js":"sha256-JISo6aQnJ86gjCaLr0IQukH4JaDd1pqzMPPVo2UV5cI=","xem.js":"sha256-dIvR/M9/bLh1OadLkoNDaa436M5wS0h64FqqZkynQ+A=","mau-Qu.js":"sha256-J5ReJNJCTNvQTpfmuoXArtdfTGV61mefdoAa+S/AZqE=","mau-Nh.js":"sha256-Udfrtp6hABX2hYVyXplPl8rAmo4TPEai68lUkoRVlb0=","mau-So.js":"sha256-O8dk8lVnQQHBVwTA00YQFFrP3nSRBGFKgWixvifduWw=","libs.js":"sha256-5kk4q9Yex58Dea/fTFkSWFBtqAG3wuJSlUTzO4q4dqc=","encoder.js":"sha256-yoxxUB46ccEkKqD0KX62P48CARyRFCV08ZGwFlzkY5c=","decoder.js":"sha256-oSUrT/tNPk5ZjXMEueGhq4U7kPONZg+uFngGXNzHy48="};
// Build supplies the list of public files with their integrity hashes.
const scope=self.registration.scope,cacheName='kinhso.offline.'+scope
const keyFor=f=>scope+f+'?ks='+encodeURIComponent(hashes[f])
const names=Object.values(packs).flat()
const jobs=new Map()
async function put(file){
 if(jobs.has(file))return jobs.get(file)
 const job=(async()=>{
  const cache=await caches.open(cacheName),key=keyFor(file)
  if(await cache.match(key))return
  const response=await fetch(key,{cache:'no-store',credentials:'omit',integrity:hashes[file]})
  if(!response.ok||response.redirected)throw Error('Không tải được '+file)
  await cache.put(key,response)
 })()
 jobs.set(file,job)
 try{await job}finally{jobs.delete(file)}
}
self.addEventListener('install',e=>e.waitUntil(Promise.all(packs.core.map(put))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName),keep=new Set(names.map(keyFor))
 for(const item of await cache.keys())if(!keep.has(item.url))await cache.delete(item)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(scope))return
 const path=req.url.slice(scope.length).split('?')[0]||'index.html'
 if(!names.includes(path))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  return await cache.match(keyFor(path))||fetch(req)
 })())
})
self.addEventListener('message',e=>{
 const port=e.ports[0],op=e.data?.op,pack=e.data?.pack
 if(!port||!e.source?.url.startsWith(scope))return
 e.waitUntil((async()=>{
  try{
   if(op==='activate'){
    const tabs=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>c.url.startsWith(scope))
    if(tabs.length>1)throw Error('Hãy đóng các thẻ Kính Sớ khác rồi thử lại.')
    await self.skipWaiting()
    port.postMessage({ok:true});return
   }
   const cache=await caches.open(cacheName)
   if(op==='save'||op==='delete'){
    if(!Object.hasOwn(packs,pack)||pack==='core')throw Error('Gói không hợp lệ.')
    let i=0
    for(const file of packs[pack]){
     if(op==='save')await put(file)
     else await cache.delete(keyFor(file))
     port.postMessage({progress:++i+' / '+packs[pack].length})
    }
   }
   const saved=new Set((await cache.keys()).map(x=>x.url)),state={}
   for(const [id,files] of Object.entries(packs))state[id]=files.filter(f=>saved.has(keyFor(f))).length
   port.postMessage({state,version})
  }catch(err){port.postMessage({error:op==='activate'?err.message:'Chưa hoàn tất. Kiểm tra kết nối và dung lượng thiết bị rồi thử lại.'})}
 })())
})
