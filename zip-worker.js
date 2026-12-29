// sherpa-onnx 2.0.4. All assets are served from the verified offline pack.
'use strict'
importScripts('./sherpa-onnx-wasm-web.js','./sherpa-onnx-asr.js')
let recognizer
async function init(model){
 const folders={zip:'zip30',zip150:'zip150',zip68:'zip68',gipBeam:'zip68'}
 if(!Object.hasOwn(folders,model))throw Error('Unknown model')
 const folder=folders[model]
 const runtime=SherpaOnnx()
 const files=['encoder.int8.onnx','decoder.onnx','joiner.int8.onnx','tokens.txt']
 const [module,...buffers]=await Promise.all([runtime,...files.map(async file=>{
  const res=await fetch('./'+folder+'/'+file,{mode:'same-origin'})
  if(!res.ok)throw Error('Missing '+file)
  return new Uint8Array(await res.arrayBuffer())
 })])
 files.forEach((f,i)=>module.FS.writeFile('/'+f,buffers[i],{canOwn:true}))
 const beam=model==='gipBeam'
 if(beam){
  importScripts('./gip-context.js')
  module.FS.writeFile('/bpe.vocab',self.gipContext.vocab)
  module.FS.writeFile('/hotwords.txt',self.gipContext.words)
  self.gipContext=null
 }
 recognizer=new OfflineRecognizer({
  featConfig:{sampleRate:16000,featureDim:80},
  modelConfig:{
   transducer:{encoder:'/encoder.int8.onnx',decoder:'/decoder.onnx',joiner:'/joiner.int8.onnx'},
   ...(beam?{modelingUnit:'bpe',bpeVocab:'/bpe.vocab'}:{}),
   modelType:'transducer',tokens:'/tokens.txt',numThreads:1,provider:'cpu',debug:0
  },
  ...(beam?{
   decodingMethod:'modified_beam_search',maxActivePaths:4,
   hotwordsFile:'/hotwords.txt',hotwordsScore:1.2
  }:{decodingMethod:'greedy_search'})
 },module)
 if(beam)files.push('bpe.vocab','hotwords.txt')
 for(const file of files)module.FS.unlink('/'+file)
}
self.onmessage=async({data})=>{
 try{
  if(!recognizer){
   await init(data.model)
   self.postMessage({ready:true,threads:1})
  }
  if(!data.samples)return
  const stream=recognizer.createStream()
  try{
   stream.acceptWaveform(16000,data.samples)
   recognizer.decode(stream)
   // Show the unparsed transcript on request, while the parser expects lower case.
   const original=recognizer.getResult(stream).text.trim().normalize('NFC')
   self.postMessage({original,text:original.toLowerCase()})
  }finally{stream.free()}
 }catch(e){self.postMessage({error:String(e.message).slice(0,240)})}
}
