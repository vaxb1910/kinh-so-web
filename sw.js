const version="2.6.0",packs={"voice":["transformers.min.js","ort-wasm-simd-threaded.jsep.wasm","ort-wasm-simd-threaded.jsep.mjs","pho/small/config.json","pho/small/tokenizer_config.json","pho/small/generation_config.json","pho/small/tokenizer.json","pho/small/preprocessor_config.json","pho/small/onnx/encoder_model_quantized.onnx","pho/small/onnx/decoder_model_merged_quantized.onnx"],"zip":["zip-worker.js","sherpa-onnx-wasm-web.js","sherpa-onnx-wasm-web.wasm","sherpa-onnx-asr.js","zip30/encoder.int8.onnx","zip30/decoder.onnx","zip30/joiner.int8.onnx","zip30/tokens.txt"],"core":["pho-worker.js","mic-pcm.js","index.html","manifest.webmanifest","app-192.png","app-512.png","kinh-so.css","kinh-so.js","danh-muc.js"],"print":["so-khai.woff2","so-nom.woff2","model-Qu.js","model-Nh.js","model-So.js"],"preview":["xem.js"],"excel":["mau-Qu.js","mau-Nh.js","mau-So.js"],"ocr":["libs.js"],"hand":["encoder.js","decoder.js"]};
const remote={"pho/small/config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/config.json","size":1230,"hash":"oeyvangeXQWhtPbc+Zcbn4ecwj1bYg9upXYq5JasSVo="},"pho/small/tokenizer_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/tokenizer_config.json","size":20538,"hash":"N4evMOhSU8xrMCug+SvaFBSZSI5I+bD+2W1oud+G+Xg="},"pho/small/generation_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/generation_config.json","size":3832,"hash":"aXfABqd6yT2s1BI3nX36I3ZYmktz6YXYrZEh4E/Lvh4="},"pho/small/tokenizer.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/tokenizer.json","size":3654002,"hash":"7xy976VO6IsI3MrIP8mU+mnkWYir8PRv7P6y4IrJ4wY="},"pho/small/preprocessor_config.json":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/preprocessor_config.json","size":356,"hash":"mUg48fpkYsi5s8kO2tqDHxHz3YtGZGNOGPRpTQBcnb8="},"pho/small/onnx/encoder_model_quantized.onnx":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/onnx/encoder_model_quantized.onnx","size":98090428,"hash":"WZlMFPs+lSPhtRj/0tnrIVLIxsh0O/Iti9ity1hwri8="},"pho/small/onnx/decoder_model_merged_quantized.onnx":{"url":"https://huggingface.co/pdnhan/PhoWhisper-small-mobile/resolve/9b0cc3c44a701d6107b5ad0052e5546626e41bad/onnx/decoder_model_merged_quantized.onnx","size":195141854,"hash":"xSTyeIRewf3BV/XA/GsFpUH5DKEdn2NiwuY9x4Fo4Jw="},"zip30/encoder.int8.onnx":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/encoder.int8.onnx","size":27699063,"hash":"jvUobdQn6xCAVcLdwZgqox5URwYHLV6iKHKSktrK3mg="},"zip30/decoder.onnx":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/decoder.onnx","size":5165084,"hash":"zyqjhbgsnV1AzSnDGIr1LQJJs7ePDUt+uErVAtUMfn8="},"zip30/joiner.int8.onnx":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/joiner.int8.onnx","size":1033417,"hash":"cxHS4XuBDs6lFdecccxGaK+HWSVqBvoB0nBHdyMgyCE="},"zip30/tokens.txt":{"url":"https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09/resolve/83e140db6d23fbb8480fd5fb868f74ab80e7092c/tokens.txt","size":23238,"hash":"yoFx+LvVFsBQtidYLyElyPXx9u2WerQbD6mq4s9htJI="}};
const hashes={"transformers.min.js":"sha256-qlACtw54l5jaJj9fmcYr0+j80MEZJYpJPEDBgGSDZfo=","ort-wasm-simd-threaded.jsep.wasm":"sha256-xGZV6KlK/EUzjUyyuEBHX4jlAS1SRQmRblBQecAL+jk=","ort-wasm-simd-threaded.jsep.mjs":"sha256-8hgAnYp3vtOk4R052LQWe9+PeVwnbgtSVhf03lL9+3M=","pho/small/config.json":"sha256-oeyvangeXQWhtPbc+Zcbn4ecwj1bYg9upXYq5JasSVo=","pho/small/tokenizer_config.json":"sha256-N4evMOhSU8xrMCug+SvaFBSZSI5I+bD+2W1oud+G+Xg=","pho/small/generation_config.json":"sha256-aXfABqd6yT2s1BI3nX36I3ZYmktz6YXYrZEh4E/Lvh4=","pho/small/tokenizer.json":"sha256-7xy976VO6IsI3MrIP8mU+mnkWYir8PRv7P6y4IrJ4wY=","pho/small/preprocessor_config.json":"sha256-mUg48fpkYsi5s8kO2tqDHxHz3YtGZGNOGPRpTQBcnb8=","pho/small/onnx/encoder_model_quantized.onnx":"sha256-WZlMFPs+lSPhtRj/0tnrIVLIxsh0O/Iti9ity1hwri8=","pho/small/onnx/decoder_model_merged_quantized.onnx":"sha256-xSTyeIRewf3BV/XA/GsFpUH5DKEdn2NiwuY9x4Fo4Jw=","zip-worker.js":"sha256-cDAGAdxkQmadNj6uxbMCTC4JuEc6aS1Ekp6Id6lpH0I=","sherpa-onnx-wasm-web.js":"sha256-klQeYP4IGraDE0+2uW9A01D6CWBEGJdLoAnozFvfKzA=","sherpa-onnx-wasm-web.wasm":"sha256-qTArOHflbMISpK3EWO/g/HuwhI/lMQXFdMeUFG5BkfM=","sherpa-onnx-asr.js":"sha256-GR7jYCtiGRyNGanPpm1fOhD0VDZfr62jtW7XKNcLEwI=","zip30/encoder.int8.onnx":"sha256-jvUobdQn6xCAVcLdwZgqox5URwYHLV6iKHKSktrK3mg=","zip30/decoder.onnx":"sha256-zyqjhbgsnV1AzSnDGIr1LQJJs7ePDUt+uErVAtUMfn8=","zip30/joiner.int8.onnx":"sha256-cxHS4XuBDs6lFdecccxGaK+HWSVqBvoB0nBHdyMgyCE=","zip30/tokens.txt":"sha256-yoFx+LvVFsBQtidYLyElyPXx9u2WerQbD6mq4s9htJI=","pho-worker.js":"sha256-of9scUYs7J500skhrHntbvIs5mTG6o4P66D1+6ml56k=","mic-pcm.js":"sha256-n5RUKWIQfeqBJpNJQcMXfRpHgH/62+hqgJ57EL8TMDw=","index.html":"sha256-5v4xFeQ4SZkZ6piAcZ7+WKOc1/FtcBrsBjqtAZHgHgc=","manifest.webmanifest":"sha256-hZjX5/H6xifRcTSeBC+YZX2G1ie5KQC+cXoXJ72TN6k=","app-192.png":"sha256-3Da7NY2vuw6OLZ6pFYBDZV4XKYL5bfmZXBXqZb3PE0g=","app-512.png":"sha256-5qyJZf3WOq3kqk27puJqfkUiPKEZO9yUJp/XQV4wDFE=","kinh-so.css":"sha256-iKCXP7RAA7S5SvWHnA3MWjrQkyA/jWsETqnEa54qvRY=","kinh-so.js":"sha256-2ufCnsFsD2iYw7u0D7Ixgtf7WCLo1bMbfVxwITkQiPY=","danh-muc.js":"sha256-OFXN/W+WMOLaITlGsNpWypWI+FlD64cs/3BU8RXveKw=","so-khai.woff2":"sha256-w8oUMhloKhzto7nCKgZwwHxAhsavtIyqi4KkNkkuA+0=","so-nom.woff2":"sha256-irt2KxLSmZsAmcUi98xYaOApR+LcL8TaqUEmaJL/wms=","model-Qu.js":"sha256-JIffE0bPwn1T5g/gGQob4v5iJ4ukxrTlqflo+4yavqA=","model-Nh.js":"sha256-Y3KK+uYx6VCVufe+bba6yMsuMy9VaK6pn5eE8QVGM/I=","model-So.js":"sha256-JISo6aQnJ86gjCaLr0IQukH4JaDd1pqzMPPVo2UV5cI=","xem.js":"sha256-dIvR/M9/bLh1OadLkoNDaa436M5wS0h64FqqZkynQ+A=","mau-Qu.js":"sha256-J5ReJNJCTNvQTpfmuoXArtdfTGV61mefdoAa+S/AZqE=","mau-Nh.js":"sha256-Udfrtp6hABX2hYVyXplPl8rAmo4TPEai68lUkoRVlb0=","mau-So.js":"sha256-O8dk8lVnQQHBVwTA00YQFFrP3nSRBGFKgWixvifduWw=","libs.js":"sha256-5kk4q9Yex58Dea/fTFkSWFBtqAG3wuJSlUTzO4q4dqc=","encoder.js":"sha256-yoxxUB46ccEkKqD0KX62P48CARyRFCV08ZGwFlzkY5c=","decoder.js":"sha256-oSUrT/tNPk5ZjXMEueGhq4U7kPONZg+uFngGXNzHy48="};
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
  const response=await fetch(remote[file]?.url||key,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',integrity:hashes[file]})
  if(!response.ok||response.redirected&&!remote[file])throw Error('Không tải được '+file)
  await cache.put(key,remote[file]?new Response(response.body,{headers:{'Content-Length':String(remote[file].size),'Content-Type':'application/octet-stream'}}):response)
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
  const hit=await cache.match(keyFor(path))
  if(!hit)return (packs.voice.includes(path)||packs.zip.includes(path))?Response.error():fetch(req)
  // A controlled page and its nested ONNX workers can use shared WASM memory.
  if(path==='index.html'||path==='pho-worker.js'||path.endsWith('.mjs')||req.destination==='worker'){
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
