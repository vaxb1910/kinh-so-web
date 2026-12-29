const micPacks=["zip","zip150","zip68","tiny"],version="2.9.0",packs={"zip":["sherpa-onnx-wasm-web.js","sherpa-onnx-wasm-web.wasm","sherpa-onnx-asr.js","zip30/decoder.onnx","zip30/encoder.int8.onnx","zip30/joiner.int8.onnx","zip30/tokens.txt"],"zip150":["sherpa-onnx-wasm-web.js","sherpa-onnx-wasm-web.wasm","sherpa-onnx-asr.js","zip150/decoder.onnx","zip150/encoder.int8.onnx","zip150/joiner.int8.onnx","zip150/tokens.txt"],"zip68":["sherpa-onnx-wasm-web.js","sherpa-onnx-wasm-web.wasm","sherpa-onnx-asr.js","zip68/decoder.onnx","zip68/encoder.int8.onnx","zip68/joiner.int8.onnx","zip68/tokens.txt"],"tiny":["tiny/silero_vad.onnx.gz","tiny/vi.tzf.gz","tiny/tinyasr.wasm"],"core":["zip-worker.js","tiny-worker.js","mic-pcm.js","index.html","manifest.webmanifest","app-192.png","app-512.png","kinh-so.css","kinh-so.js","danh-muc.js"],"print":["so-khai.woff2","so-nom.woff2","model-Qu.js","model-Nh.js","model-So.js"],"preview":["xem.js"],"excel":["mau-Qu.js","mau-Nh.js","mau-So.js"],"ocr":["libs.js"],"hand":["encoder.js","decoder.js"]};
const remote={"zip150/decoder.onnx":{"url":"https://huggingface.co/hynt/ZipFormer-150M-CR-CTC-RNNT-6000h/resolve/8c3d474d3d74cb247f4b8c7b0f8b48598ac8c1c6/decoder-epoch-11-avg-2.int8.onnx","size":1308689,"hash":"r2wCk2bxLB/u8yDmAdgOa3l6Czsj1QE7EQQCveU5keM="},"zip150/encoder.int8.onnx":{"url":"https://huggingface.co/hynt/ZipFormer-150M-CR-CTC-RNNT-6000h/resolve/8c3d474d3d74cb247f4b8c7b0f8b48598ac8c1c6/encoder-epoch-11-avg-2.int8.onnx","size":154671174,"hash":"gn24Q0lbNboRU6kklPieXljsMfU5O08Zmzm1CPWp0CU=","step":16777216,"parts":["aafmmFYBYrXGCmwotUKkFZZWAaBbD4lsJtIilsPZRnw=","Gd37jXmqJ9kl9nKK9IOC2xmM4zW/RIjvViPeslzGAP0=","3vIVuhYDPZK9mlaF016uET7zrJnJfK2avBG7bTf669Y=","4pl/hGbGXlHtCsUDMOMKn60YWjsld4HH9yOjwi9VzqI=","l64NKkkdQSssmLXljA6jPxy/tjcrcfcQwtrcobX1quM=","Z5E/FZuPK+pqOIjlHG5pXrnl3GO9z5snxESG2zYP98A=","rIMxy0HCKR1zGT12p8to6dPoI55Esln9bbxe6vwr6Rc=","ejYruIKjIZViYmmwiBVBIV/kyDq28cOQBAtCf1nfCZI=","HHhCyL2oFFzPmhgh8W/fyZlb6QSofTZ5K4DsgFeaglU=","VkHLh1rixuFFS/yCNiQvKuy6iyGCFqixPA6gBhTxCz8="]},"zip150/joiner.int8.onnx":{"url":"https://huggingface.co/hynt/ZipFormer-150M-CR-CTC-RNNT-6000h/resolve/8c3d474d3d74cb247f4b8c7b0f8b48598ac8c1c6/joiner-epoch-11-avg-2.int8.onnx","size":1033417,"hash":"fQQXqT3oJasAAt4ZrLMFAEBrtyJAdEkzh/YWGAsYB/A="},"zip150/tokens.txt":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/tokens.txt","size":23238,"hash":"yoFx+LvVFsBQtidYLyElyPXx9u2WerQbD6mq4s9htJI="},"zip30/decoder.onnx":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/decoder.onnx","size":5165084,"hash":"zyqjhbgsnV1AzSnDGIr1LQJJs7ePDUt+uErVAtUMfn8="},"zip30/encoder.int8.onnx":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/encoder.int8.onnx","size":27699063,"hash":"jvUobdQn6xCAVcLdwZgqox5URwYHLV6iKHKSktrK3mg="},"zip30/joiner.int8.onnx":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/joiner.int8.onnx","size":1033417,"hash":"cxHS4XuBDs6lFdecccxGaK+HWSVqBvoB0nBHdyMgyCE="},"zip30/tokens.txt":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/tokens.txt","size":23238,"hash":"yoFx+LvVFsBQtidYLyElyPXx9u2WerQbD6mq4s9htJI="},"tiny/silero_vad.onnx.gz":{"url":"https://huggingface.co/TelegramMessenger/TinyASR/resolve/0b8ad96c026b90e3d47e20fa2b3d7b0c87a68239/models/silero_vad.onnx.gz","size":1936861,"hash":"T0/QlPfQWoUtA3xcGQyR/SwLhwR/T3iNpjrXMi5/vBM="},"tiny/vi.tzf.gz":{"url":"https://huggingface.co/TelegramMessenger/TinyASR/resolve/0b8ad96c026b90e3d47e20fa2b3d7b0c87a68239/models/vi.tzf.gz","size":36794068,"hash":"V0NcsMzAOqvVcbFf5VDctUdPerx11Of1Qaqn1c9tJf4="},"zip68/decoder.onnx":{"url":"https://huggingface.co/g-group-ai-lab/gipformer1.5-68M-rnnt/resolve/c9afce3d7b1920daf60b32685e7aa3dca2c6fe52/decoder.int8.onnx","size":1308690,"hash":"4KFWtUVHIqUkIw+eNdXZKM/N03I0N7QY5b1eBPHDoQE="},"zip68/encoder.int8.onnx":{"url":"https://huggingface.co/g-group-ai-lab/gipformer1.5-68M-rnnt/resolve/c9afce3d7b1920daf60b32685e7aa3dca2c6fe52/encoder.int8.onnx","size":70876359,"hash":"tSh2iTnHcRqIm+gacY6n8u5Q0NLThNU/OZ4VtEvZQIw=","step":16777216,"parts":["+a8pwEn79jszA6Y4sIkAU4UxmV7RMMyucYSlVdPKVm0=","lkzzl4jHEAFSP9JPfv5SPjtQKFRmtxyia2I0/hlG6mM=","ySAl6AXGUepNKX9n9G9pautbr4Ms4xdDjyJfcGDITL0=","hzBSixarUGFGsp2143hnYlM07Sli7axtsOQV7aP3ZbU=","/sA/Vg/fK9OqVUBCJZ7+KD7vHs03S7Kj/miSPtTP4/k="]},"zip68/joiner.int8.onnx":{"url":"https://huggingface.co/g-group-ai-lab/gipformer1.5-68M-rnnt/resolve/c9afce3d7b1920daf60b32685e7aa3dca2c6fe52/joiner.int8.onnx","size":1033417,"hash":"EmNlWdE1MV8AKh4bR3B31BXoiEdzeNsP1FCu5bIaxVE="},"zip68/tokens.txt":{"url":"https://huggingface.co/g-group-ai-lab/gipformer1.5-68M-rnnt/resolve/c9afce3d7b1920daf60b32685e7aa3dca2c6fe52/tokens.txt","size":25847,"hash":"9TbQPC6V69KTDPCr7IjoI70X08GTPaeuaoLbO4BgXhU="},"tiny/tinyasr.wasm":{"url":"https://raw.githubusercontent.com/dkaraush/tinyasr/c2e03f26442ab2e4b9e14c3919a85eede2f86d84/web/tinyasr.wasm","size":885977,"hash":"/q9nT4W2b/gCQzl/PBDxA9Xu+S/64ndJBgHqRa8usOc="}};
const hashes={"sherpa-onnx-wasm-web.js":"sha256-klQeYP4IGraDE0+2uW9A01D6CWBEGJdLoAnozFvfKzA=","sherpa-onnx-wasm-web.wasm":"sha256-qTArOHflbMISpK3EWO/g/HuwhI/lMQXFdMeUFG5BkfM=","sherpa-onnx-asr.js":"sha256-GR7jYCtiGRyNGanPpm1fOhD0VDZfr62jtW7XKNcLEwI=","zip30/decoder.onnx":"sha256-zyqjhbgsnV1AzSnDGIr1LQJJs7ePDUt+uErVAtUMfn8=","zip30/encoder.int8.onnx":"sha256-jvUobdQn6xCAVcLdwZgqox5URwYHLV6iKHKSktrK3mg=","zip30/joiner.int8.onnx":"sha256-cxHS4XuBDs6lFdecccxGaK+HWSVqBvoB0nBHdyMgyCE=","zip30/tokens.txt":"sha256-yoFx+LvVFsBQtidYLyElyPXx9u2WerQbD6mq4s9htJI=","zip150/decoder.onnx":"sha256-r2wCk2bxLB/u8yDmAdgOa3l6Czsj1QE7EQQCveU5keM=","zip150/encoder.int8.onnx":"sha256-gn24Q0lbNboRU6kklPieXljsMfU5O08Zmzm1CPWp0CU=","zip150/joiner.int8.onnx":"sha256-fQQXqT3oJasAAt4ZrLMFAEBrtyJAdEkzh/YWGAsYB/A=","zip150/tokens.txt":"sha256-yoFx+LvVFsBQtidYLyElyPXx9u2WerQbD6mq4s9htJI=","zip68/decoder.onnx":"sha256-4KFWtUVHIqUkIw+eNdXZKM/N03I0N7QY5b1eBPHDoQE=","zip68/encoder.int8.onnx":"sha256-tSh2iTnHcRqIm+gacY6n8u5Q0NLThNU/OZ4VtEvZQIw=","zip68/joiner.int8.onnx":"sha256-EmNlWdE1MV8AKh4bR3B31BXoiEdzeNsP1FCu5bIaxVE=","zip68/tokens.txt":"sha256-9TbQPC6V69KTDPCr7IjoI70X08GTPaeuaoLbO4BgXhU=","tiny/silero_vad.onnx.gz":"sha256-T0/QlPfQWoUtA3xcGQyR/SwLhwR/T3iNpjrXMi5/vBM=","tiny/vi.tzf.gz":"sha256-V0NcsMzAOqvVcbFf5VDctUdPerx11Of1Qaqn1c9tJf4=","tiny/tinyasr.wasm":"sha256-/q9nT4W2b/gCQzl/PBDxA9Xu+S/64ndJBgHqRa8usOc=","zip-worker.js":"sha256-jAuA1Q5nLroVSXxLG3Jm2SaSNDfGJgC0kYZE4BQfC+8=","tiny-worker.js":"sha256-qvPKAiTuM6YancFRzZj9EJUhhqxr191RVYR7KG5TNgg=","mic-pcm.js":"sha256-n5RUKWIQfeqBJpNJQcMXfRpHgH/62+hqgJ57EL8TMDw=","index.html":"sha256-7Fn60/UnqSxhoew+WYx2Fc5vw4+9VZaIWrmGO0EFIPQ=","manifest.webmanifest":"sha256-hZjX5/H6xifRcTSeBC+YZX2G1ie5KQC+cXoXJ72TN6k=","app-192.png":"sha256-3Da7NY2vuw6OLZ6pFYBDZV4XKYL5bfmZXBXqZb3PE0g=","app-512.png":"sha256-5qyJZf3WOq3kqk27puJqfkUiPKEZO9yUJp/XQV4wDFE=","kinh-so.css":"sha256-UiKpNcwuwnl/etIzvOLoKAMrzAmUyDBjyh0ZC0k9HdU=","kinh-so.js":"sha256-T0M9wipN9reyN/+FGaA5rIFp63mcm8K+oL1bKilWoFA=","danh-muc.js":"sha256-OFXN/W+WMOLaITlGsNpWypWI+FlD64cs/3BU8RXveKw=","so-khai.woff2":"sha256-w8oUMhloKhzto7nCKgZwwHxAhsavtIyqi4KkNkkuA+0=","so-nom.woff2":"sha256-irt2KxLSmZsAmcUi98xYaOApR+LcL8TaqUEmaJL/wms=","model-Qu.js":"sha256-JIffE0bPwn1T5g/gGQob4v5iJ4ukxrTlqflo+4yavqA=","model-Nh.js":"sha256-Y3KK+uYx6VCVufe+bba6yMsuMy9VaK6pn5eE8QVGM/I=","model-So.js":"sha256-JISo6aQnJ86gjCaLr0IQukH4JaDd1pqzMPPVo2UV5cI=","xem.js":"sha256-dIvR/M9/bLh1OadLkoNDaa436M5wS0h64FqqZkynQ+A=","mau-Qu.js":"sha256-J5ReJNJCTNvQTpfmuoXArtdfTGV61mefdoAa+S/AZqE=","mau-Nh.js":"sha256-Udfrtp6hABX2hYVyXplPl8rAmo4TPEai68lUkoRVlb0=","mau-So.js":"sha256-O8dk8lVnQQHBVwTA00YQFFrP3nSRBGFKgWixvifduWw=","libs.js":"sha256-5kk4q9Yex58Dea/fTFkSWFBtqAG3wuJSlUTzO4q4dqc=","encoder.js":"sha256-yoxxUB46ccEkKqD0KX62P48CARyRFCV08ZGwFlzkY5c=","decoder.js":"sha256-oSUrT/tNPk5ZjXMEueGhq4U7kPONZg+uFngGXNzHy48="};
// Build supplies the list of public files with their integrity hashes.
const scope=self.registration.scope,cacheName='kinhso.offline.'+scope
const keyFor=f=>scope+f+'?ks='+encodeURIComponent(hashes[f])
const names=Object.values(packs).flat()
const micFiles=new Set(micPacks.flatMap(id=>packs[id]))
// The three RNNT packs share sherpa-onnx. TinyASR has its own WASM runtime.
const sherpaPacks=micPacks.filter(id=>id.startsWith('zip'))
const shared=new Set(packs.zip.filter(f=>sherpaPacks.every(id=>packs[id].includes(f))))
// Fetch large weights in independently verified ranges. Each batch is resumable.
const pieces=file=>remote[file]?.parts?.map((hash,i)=>({
 key:keyFor(file)+'&part='+i+'&sha='+encodeURIComponent(hash),
 integrity:'sha256-'+hash,
 range:'bytes='+i*remote[file].step+'-'+Math.min((i+1)*remote[file].step-1,remote[file].size-1)
}))||[{key:keyFor(file),integrity:hashes[file]}]
const hasModel=(files,saved)=>files.some(f=>!shared.has(f)&&pieces(f).some(p=>saved.has(p.key)))
async function readModel(cache,file){
 const parts=pieces(file)
 let i=0
 const body=new ReadableStream({
  async pull(controller){
   const response=await cache.match(parts[i++].key)
   if(!response)throw Error('Gói mic chưa đầy đủ.')
   controller.enqueue(new Uint8Array(await response.arrayBuffer()))
   if(i===parts.length)controller.close()
  }
 })
 return new Response(body,{headers:{'Content-Length':String(remote[file].size),'Content-Type':'application/octet-stream'}})
}
const jobs=new Map()
async function put(file,part=pieces(file)[0]){
 const {key,integrity,range}=part
 if(jobs.has(key))return jobs.get(key)
 const job=(async()=>{
  const cache=await caches.open(cacheName)
  if(await cache.match(key))return
  const opts={cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',integrity}
  if(range)opts.headers={Range:range}
  const response=await fetch(remote[file]?.url||key,opts)
  if(!response.ok||(response.redirected&&!remote[file])||(range&&response.status!==206))throw Error('Không tải được '+file)
  // CacheStorage cannot store HTTP 206 directly. SRI has already checked the bytes.
  const headers={'Content-Type':'application/octet-stream'}
  if(remote[file]&&!range)headers['Content-Length']=String(remote[file].size)
  await cache.put(key,remote[file]?new Response(response.body,{headers}):response)
 })()
 jobs.set(key,job)
 try{await job}finally{jobs.delete(key)}
}
async function saveBatch(files,current,port){
 const list=[...files].sort((a,b)=>Number(shared.has(a))-Number(shared.has(b))).flatMap(file=>pieces(file).map(part=>({file,part})))
 const pending=list.filter(x=>!current.has(x.part.key))
 let done=list.length-pending.length
 const report=()=>port.postMessage({progress:done+' / '+list.length+' phần. Giữ trang mở.'})
 report()
 // Bound individual service worker events even on slow mobile networks.
 for(const {file,part} of pending.filter(x=>!x.part.range)){
  await put(file,part)
  done++;report()
 }
 const ranges=pending.filter(x=>x.part.range)
 for(let i=0;i<Math.min(ranges.length,6);i+=2){
  await Promise.all(ranges.slice(i,i+2).map(async({file,part})=>{
   await put(file,part)
   done++;report()
  }))
 }
 return done<list.length
}
self.addEventListener('install',e=>e.waitUntil(Promise.all(packs.core.map(f=>put(f)))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName),keep=new Set(names.flatMap(f=>pieces(f).map(p=>p.key)))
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
  if(remote[path]?.parts)return readModel(cache,path)
  const hit=await cache.match(keyFor(path))
  if(!hit)return micFiles.has(path)?Response.error():fetch(req)
   if(path==='index.html'||req.destination==='worker'){
   const headers=new Headers(hit.headers)
   headers.set('Cross-Origin-Embedder-Policy','require-corp')
   if(path==='index.html')headers.set('Cross-Origin-Opener-Policy','same-origin')
   return new Response(hit.body,{headers})
  }
  return hit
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
    const current=new Set((await cache.keys()).map(x=>x.url))
    if(op==='save'){
     if(await saveBatch(packs[pack],current,port)){port.postMessage({more:true});return}
    }else{
     const keepRuntime=sherpaPacks.some(id=>id!==pack&&hasModel(packs[id],current))
     for(const file of packs[pack]){
      if(shared.has(file)&&keepRuntime)continue
      for(const {key} of pieces(file))await cache.delete(key)
     }
    }
   }
   const saved=new Set((await cache.keys()).map(x=>x.url)),state={}
   for(const [id,files] of Object.entries(packs)){
    const count=files.filter(f=>pieces(f).every(p=>saved.has(p.key))).length
    state[id]=hasModel(files,saved)?Math.max(count,1):0
   }
   port.postMessage({state,version})
  }catch(err){port.postMessage({error:op==='activate'?err.message:'Chưa hoàn tất. Kiểm tra kết nối và dung lượng thiết bị rồi thử lại.'})}
 })())
})
