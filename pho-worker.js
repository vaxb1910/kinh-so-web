// Only load verified model files installed by the Kính Sớ service worker.
import {env,pipeline} from './transformers.min.js'
env.allowLocalModels=true
env.allowRemoteModels=false
env.useBrowserCache=false
env.localModelPath=new URL('./pho/',self.location.href).href
env.backends.onnx.wasm.wasmPaths=new URL('./',self.location.href).href
// Leave at least one logical core for input and rendering on smaller devices.
const cores=navigator.hardwareConcurrency||2
const threads=self.crossOriginIsolated&&typeof SharedArrayBuffer!=='undefined'
 ? Math.min(8,Math.max(1,Math.floor(cores*2/3))) : 1
env.backends.onnx.wasm.numThreads=threads
env.backends.onnx.wasm.proxy=false
let transcriber
self.onmessage=async({data})=>{
 try{
  if(!transcriber){
   if(data.single)env.backends.onnx.wasm.numThreads=1
   const model=data.model||'small'
   if(!['small','medium','large'].includes(model))throw Error('Gói mic không hợp lệ.')
   transcriber=await pipeline('automatic-speech-recognition',model,{
    device:'wasm',dtype:'q8',local_files_only:true
   })
   self.postMessage({ready:true,threads:env.backends.onnx.wasm.numThreads})
  }
  if(data.samples){
   const result=await transcriber(data.samples,{language:'vi',task:'transcribe',max_new_tokens:180,do_sample:false})
   self.postMessage({text:result.text.trim()})
  }
 }catch(e){
  self.postMessage({error:String(e.message).slice(0,240)})
 }
}
