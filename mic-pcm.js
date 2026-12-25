// The output stays silent. Forward mono PCM in small batches for transcription only.
class Recorder extends AudioWorkletProcessor {
 constructor(){
  super()
  this.samples=new Float32Array(2048)
  this.used=0
  this.port.onmessage=()=>{this.flush();this.port.postMessage(null)}
 }
 flush(){
  if(!this.used)return
  const block=this.samples.slice(0,this.used)
  this.port.postMessage(block,[block.buffer])
  this.used=0
 }
 process(inputs){
  const input=inputs[0]?.[0]
  if(input){
   for(const sample of input){
    this.samples[this.used++]=sample
    if(this.used===this.samples.length)this.flush()
   }
  }
  return true
 }
}
registerProcessor('ks-recorder',Recorder)
