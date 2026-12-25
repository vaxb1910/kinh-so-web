// sherpa-onnx 2.0.4. All assets are served from the verified offline pack.
'use strict'
importScripts('./sherpa-onnx-wasm-web.js','./sherpa-onnx-asr.js')
let recognizer
async function init(){
 const module=await SherpaOnnx()
 const files=['encoder.int8.onnx','decoder.onnx','joiner.int8.onnx','tokens.txt']
 for(const file of files){
  const res=await fetch('./zip30/'+file,{mode:'same-origin'})
  if(!res.ok)throw Error('Missing '+file)
  module.FS.writeFile('/'+file,new Uint8Array(await res.arrayBuffer()),{canOwn:true})
 }
 recognizer=new OfflineRecognizer({
  featConfig:{sampleRate:16000,featureDim:80},
  modelConfig:{
   transducer:{encoder:'/encoder.int8.onnx',decoder:'/decoder.onnx',joiner:'/joiner.int8.onnx'},
   tokens:'/tokens.txt',numThreads:1,provider:'cpu',debug:0
  },
  decodingMethod:'greedy_search'
 },module)
 for(const file of files)module.FS.unlink('/'+file)
}
self.onmessage=async({data})=>{
 try{
  if(!recognizer){
   await init()
   self.postMessage({ready:true,threads:1})
  }
  if(!data.samples)return
  const stream=recognizer.createStream()
  try{
   stream.acceptWaveform(16000,data.samples)
   recognizer.decode(stream)
   // The Vietnamese model returns upper case. Use the same name and year parser as the other mics.
   self.postMessage({text:recognizer.getResult(stream).text.trim().normalize('NFC').toLowerCase()})
  }finally{stream.free()}
 }catch(e){self.postMessage({error:String(e.message).slice(0,240)})}
}
