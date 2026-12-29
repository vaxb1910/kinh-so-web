// Kính Sớ adapter for TinyASR's file API (Apache-2.0).
// https://github.com/dkaraush/tinyasr/tree/c2e03f26442ab2e4b9e14c3919a85eede2f86d84
'use strict'
let api,model
const utf8=new TextDecoder()
function readString(p){
 const mem=new Uint8Array(api.memory.buffer)
 let end=p
 while(end<mem.length&&mem[end])end++
 return utf8.decode(mem.subarray(p,end))
}
function put(data){
 const p=api.tinyasr_alloc(data.byteLength)
 new Uint8Array(api.memory.buffer,p,data.byteLength).set(data)
 return p
}
async function bytes(file){
 const res=await fetch('./tiny/'+file,{mode:'same-origin'})
 if(!res.ok)throw Error('Missing '+file)
 const source=file.endsWith('.gz')?new Response(res.body.pipeThrough(new DecompressionStream('gzip'))):res
 return new Uint8Array(await source.arrayBuffer())
}
async function init(){
 const [{instance},weights,vad]=await Promise.all([
  bytes('tinyasr.wasm').then(buf=>WebAssembly.instantiate(buf,{env:{now:()=>performance.now()/1000}})),
  bytes('vi.tzf.gz'),bytes('silero_vad.onnx.gz')
 ])
 api=instance.exports
 const a=put(weights),v=put(vad),err=put(new Uint8Array(512))
 try{
  model=api.tinyasr_load(a,weights.length,v,vad.length,err,512)
  if(!model)throw Error(readString(err)||'Cannot load TinyASR')
 }finally{
  api.tinyasr_dealloc(a,weights.length)
  api.tinyasr_dealloc(v,vad.length)
  api.tinyasr_dealloc(err,512)
 }
}
function decode(samples){
 const lang=put(new Uint8Array([118,105,0])) // vi
 const err=put(new Uint8Array(512))
 const chunk=80000
 let file=0,pcm=0
 const words=[]
 function drain(){
  for(let p;(p=api.tinyasr_file_next(file));){
   for(const w of JSON.parse(readString(p)))words.push((words.length&&!w.join?' ':'')+w.text)
  }
 }
 try{
  file=api.tinyasr_file_new(model,lang,1,err,512)
  if(!file)throw Error(readString(err)||'Cannot start TinyASR')
  pcm=api.tinyasr_alloc(chunk*4)
  for(let i=0;i<samples.length;i+=chunk){
   const part=samples.subarray(i,i+chunk)
   new Float32Array(api.memory.buffer,pcm,part.length).set(part)
   api.tinyasr_file_push(file,pcm,part.length)
   drain()
  }
  api.tinyasr_file_finish(file)
  drain()
  return words.join('').trim().normalize('NFC')
 }finally{
  if(file)api.tinyasr_file_free(file)
  if(pcm)api.tinyasr_dealloc(pcm,chunk*4)
  api.tinyasr_dealloc(lang,3)
  api.tinyasr_dealloc(err,512)
 }
}
self.onmessage=async({data})=>{
 try{
  if(!model){
   await init()
   self.postMessage({ready:true,threads:1})
  }
  if(!data.samples)return
  const original=decode(data.samples)
  self.postMessage({original,text:original.toLowerCase().replace(/[.!?]+$/u,'')})
 }catch(e){self.postMessage({error:String(e.message).slice(0,240)})}
}
