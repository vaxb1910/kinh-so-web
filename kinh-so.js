'use strict'
// Recording stays local. Only the explicit browser mode can use browser speech services.
window.KSMic=(()=>{
 const modes={browser:'Mic thường',zip:'Zipformer 30M',zip150:'Zipformer 150M',zip68:'Gipformer 68M',gipBeam:'Gipformer Beam'}
 // A mode selects a decoder. Both Gipformer decoders use the same cached pack.
 const packFor=key=>key==='gipBeam'?'zip68':key
 const readyMode=key=>readyPacks.has(packFor(key))
 const readyPacks=new Set()
 let comparisonSet=null
 // Run only the requested subset, always starting with the selected mic.
 function comparison(){
  if(!readyMode(mode))return []
  const rest=available().filter(k=>k!==mode)
  if(!comparisonSet&&mode==='gipBeam')return [mode,'zip68']
  const others=rest.filter(k=>!comparisonSet||comparisonSet.has(k))
  return [mode,...(others.length?others:rest)]
 }
 const available=()=>Object.keys(modes).filter(k=>readyMode(k))
 let mode='browser',downloading='',chosen=false
 function controls(){
  return '<div class="micModes" role="group" aria-label="Chế độ micro">'+
   Object.entries(modes).map(([key,label])=>'<button type="button" data-act="micMode:'+key+'">'+label+'</button>').join('')+
   '</div><div class="compareLine"><label class="micCompare" hidden><input type="checkbox" id="compareMics"><span></span></label>'+
   '<button type="button" id="chooseMics" class="link" hidden>Chọn mic</button></div>'
 }
 function sync(){
  if(!$('mic'))return
  for(const b of document.querySelectorAll('.micModes button')){
   const key=b.dataset.act.split(':')[1]
   b.disabled=!!reco
   b.setAttribute('aria-pressed',String(key===mode))
   if(key==='browser')continue
   const saved=readyMode(key)
   b.title=modes[key]+(key==='gipBeam'?' 68M · Beam Search và từ điển ngữ cảnh':'')+(saved?' · Đã tải':' · Chọn để tải')
   b.setAttribute('aria-label',b.title)
   b.classList.toggle('micSaved',saved)
  }
  const check=$('compareMics'),keys=comparison(),ready=readyMode(mode)
  check.parentElement.hidden=!ready||keys.length<2
  check.disabled=!!reco
  if(check.parentElement.hidden)check.checked=false
  check.nextElementSibling.textContent=keys.length===2&&keys.every(k=>packFor(k)==='zip68')?
   'So sánh 2 bản Gipformer':'So sánh cùng bản ghi ('+keys.length+')'
  $('chooseMics').hidden=!ready||available().length<3
  $('chooseMics').disabled=!!reco
  if(mode==='browser')return
  const r=reco
  $('mic').disabled=false
  $('mic').querySelector('b').textContent=r?.starting?'Hủy mở mic':r?.stopping?'Hủy xử lý':r?'Dừng ghi':ready?'Nhấn để đọc':'Tải gói mic'
  $('mic').querySelector('small').textContent=r?.starting?'Đang mở micro…':r?.stopping?r.status||'Đang nhận giọng…':r?
   'Đang ghi · '+Math.min(30,Math.floor((Date.now()-r.began)/1000))+' / 30 giây':
   downloading===mode?'Đang tải '+modes[mode]+'…':check.checked?'Một lần đọc · '+keys.length+' kết quả':
   mode==='gipBeam'&&ready?'68M · Beam Search và từ điển':modes[mode]+(ready?' · Xử lý trên máy':' · '+window.KSOffline.micSize(packFor(mode)))
 }
 document.addEventListener('change',e=>{if(e.target.id==='compareMics')sync()})
 document.addEventListener('click',e=>{
  if(e.target.id!=='chooseMics'||reco||!readyMode(mode))return
  const selected=comparison()
  const items=available().map(k=>'<label class="micCompare"><input type="checkbox" value="'+k+'" '+
   (selected.includes(k)?'checked ':'')+(k===mode?'disabled':'')+'>'+modes[k]+(k===mode?' · Chạy trước':'')+'</label>').join('')
  modal('Chọn mic để so sánh','<p>Chọn ít nhất hai mic. Mic đang dùng sẽ nghe trước. Muốn đổi mic đầu tiên, hãy chọn lại ở màn hình nhập.</p><div id="micSet">'+items+'</div>',
   back()+'<button type="button" class="btn primary" id="applyMicSet">So sánh</button>')
  const root=$('micSet'),save=$('applyMicSet')
  const selection=()=>Array.from(root.querySelectorAll('input:checked'),b=>b.value)
  root.onchange=()=>{save.disabled=selection().length<2}
  save.onclick=()=>{
   if(reco||!$('compareMics'))return
   const ids=selection()
   if(ids.length<2)return
   comparisonSet=new Set(ids)
   $('compareMics').checked=true
   $('modal').close()
   sync()
  }
 })
 const back=()=>btn('close','Quay lại','','btn pale')
 function packDialog(key){
  if(downloading)return modal('Đang tải '+modes[downloading],'<p id="ksDownload" role="status">Giữ trang mở trong khi tải gói mic.</p>',back())
  const gip=packFor(key)==='zip68'
  const author=gip?'G-Group AI Lab':'hynt',license=gip?'by-nc':'by-nc-nd'
  const source=gip?'g-group-ai-lab/gipformer1.5-68M-rnnt':key==='zip150'?'hynt/ZipFormer-150M-CR-CTC-RNNT-6000h':'hynt/Zipformer-30M-RNNT-6000h'
  const terms='chỉ dùng phi thương mại theo <a href="https://creativecommons.org/licenses/'+license+'/4.0/" target="_blank" rel="noopener noreferrer">CC '+license.toUpperCase()+' 4.0</a>'
  modal('Tải '+modes[key]+'?', '<p>Nhận giọng tiếng Việt trên máy, kể cả khi mất mạng. Âm thanh không được gửi đi.</p><p>Tải một lần khoảng <b>'+window.KSOffline.micSize(packFor(key))+'</b> qua Wi-Fi.</p>'+
   '<p class="aiTip">Mô hình của <a href="https://huggingface.co/'+source+'" target="_blank" rel="noopener noreferrer">'+author+'</a> · '+terms+'.</p>'+
   (key==='zip150'?'<p>Gói 150M cần nhiều bộ nhớ. Hãy lưu hồ sơ trước khi thử trên điện thoại.</p>':'')+
   (gip?'<p>Một lần tải dùng cho cả Gipformer 68M và Gipformer Beam. Bản Beam cân nhắc nhiều cách nghe, ưu tiên họ tên, địa chỉ, năm sinh và từ dùng khi viết sớ.</p>':'<p>Tải thêm một gói để so sánh cùng bản ghi.</p>'),
   back()+btn('downloadVoice','Tải gói mic','Download','btn primary'))
 }
 function activate(key){
  if(mode!==key)release()
  mode=key;volumeUI()
 }
 function installed(ids,explicit){
  ids.forEach(id=>readyPacks.add(packFor(id)))
  const key=explicit||available()[0]
  if(key&&!reco&&(explicit||!chosen)&&navigator.mediaDevices?.getUserMedia&&window.AudioWorkletNode)activate(key)
  else sync()
 }
 async function install(){
  if(downloading||mode==='browser')return
  const key=mode
  downloading=key;sync();packDialog(key)
  const progress=$('ksDownload')
  try{
   if(!await window.KSOffline.voicePack('save',packFor(key)))throw Error()
   if(progress.isConnected&&$('modal').open)$('modal').close()
   installed([key],mode===key?key:null)
   notify(packFor(key)==='zip68'?'Đã tải cả hai chế độ Gipformer. Bật “So sánh 2 bản Gipformer” trên mic Beam để thử.':
    'Đã tải '+modes[key]+'. '+(available().length>=2?'Bật “So sánh cùng bản ghi” để thử các gói đã tải.':'Bạn có thể đọc khi mất mạng.'))
  }catch{
   if(progress.isConnected&&$('modal').open&&mode===key)modal('Chưa tải xong gói mic','<p>Kiểm tra dung lượng và kết nối rồi tải tiếp. Bạn vẫn dùng được mic thường.</p>',back()+btn('downloadVoice','Tải tiếp','','btn primary'))
   else notify('Chưa tải xong '+modes[key]+'. Hãy kiểm tra dung lượng và mạng.')
  }finally{downloading='';sync()}
 }
 async function select(key){
  if(reco||!Object.hasOwn(modes,key))return
  if(downloading&&key!=='browser'&&key!==downloading&&!readyMode(key))return notify('Đang tải '+modes[downloading]+'. Hãy chờ tải xong.')
  chosen=true;activate(key)
  if(key==='browser'||downloading)return
  const saved=await window.KSOffline.voicePack('status',packFor(key)).catch(()=>false)
  if(downloading)return
  if(saved)readyPacks.add(packFor(key))
  else readyPacks.delete(packFor(key))
  sync()
  if(mode!==key||reco||view!=='entry'||$('modal').open)return
  if(!saved)return packDialog(key)
  // Only pre-warm on a deliberate choice. Never open the microphone here.
  if(!document.hidden&&navigator.mediaDevices?.getUserMedia&&window.AudioWorkletNode){
   try{prepare(key);idle=setTimeout(release,60000)}catch{release()}
  }
 }

 // Warm up while recording and keep the worker for closely spaced recordings.
 let session,idle
 function release(){
  clearTimeout(idle)
  const old=session
  session=null
  if(!old)return
  clearTimeout(old.watch)
  old.worker.terminate()
  old.ready(false)
  old.finish?.(null)
 }
 function prepare(key){
  clearTimeout(idle)
  if(session?.key===key)return session
  release()
  const started=performance.now()
  const worker=new Worker('zip-worker.js')
  const job=session={worker,key}
  job.loaded=new Promise(resolve=>{job.ready=resolve})
  job.fail=()=>{
   if(session!==job)return
   const finish=job.finish
   job.finish=null
   release()
   finish?.(false)
  }
  worker.onerror=worker.onmessageerror=job.fail
  worker.onmessage=({data})=>{
   if(session!==job)return
   if(data.error)return job.fail()
   clearTimeout(job.watch)
   if(data.ready){job.loadMs=performance.now()-started;job.ready(true);return}
   job.original=data.original??data.text
   const done=job.finish
   job.finish=null
   done?.(data.text)
  }
  job.watch=setTimeout(job.fail,45000)
  worker.postMessage({model:key})
  return job
 }
 async function offline(samples,r,key,onReady){
  r.status='Đang mở '+modes[key]+'…';sync()
  const job=r.job
  const loaded=await job.loaded
  if(reco!==r)return null
  if(loaded&&session===job){
   r.status=modes[key]+' đang nhận chữ…';sync()
   onReady?.()
   const text=await new Promise(resolve=>{
    job.watch=setTimeout(job.fail,180000)
    job.finish=resolve
    job.worker.postMessage({samples},[samples.buffer])
   })
   if(text!==false)return text
  }
  window.KSOffline.voicePack('status',packFor(key)).then(present=>{
   if(!present){readyPacks.delete(packFor(key));sync()}
  }).catch(()=>{})
  throw Error('Máy chưa chạy được '+modes[key]+'. Hãy kiểm tra gói mic, đóng bớt thẻ hoặc thử mic thường.')
 }
 function compare(samples,r){
  const dialog=$('modal'),keys=r.compare
  if(dialog.open)throw Error('Hãy đóng hộp thoại rồi thử so sánh lại.')
  const cards=keys.map((key,i)=>'<section class="micResult"><div><strong>'+modes[key]+'</strong><small></small></div>'+
   '<p role="status">Chờ đến lượt</p><button type="button" class="btn pale" hidden data-use-mic="'+i+'">Dùng bản này</button></section>').join('')
  modal('So sánh '+keys.length+' chế độ mic','<p class="aiTip">Các chế độ dùng cùng một bản ghi. Chọn sớm sẽ dừng các lượt còn lại.</p>'+
   '<label class="micCompare"><input id="micOriginal" type="checkbox">Xem câu gốc trước khi chuẩn hóa</label>'+cards,
   '<button type="button" id="skipMic" class="btn pale">Bỏ qua lượt này</button>'+btn('close','Đóng','','btn pale'))
  const rows=dialog.querySelectorAll('.micResult'),skip=$('skipMic')
  const original=$('micOriginal'),results=[]
  const show=()=>results.forEach(({status,source,normalized})=>{status.textContent=original.checked?source:normalized})
  original.onchange=show
  return new Promise(resolve=>{
   let finished=false
   function finish(text){
    if(finished)return
    finished=true
    dialog.removeEventListener('close',cancel)
    r.cancelCompare=null
    skip.onclick=original.onchange=null
    for(const row of rows)row.querySelector('button').onclick=null
    release()
    if(dialog.open&&skip.isConnected)dialog.close()
    resolve(text)
   }
   const cancel=()=>finish(null)
   r.cancelCompare=cancel
   dialog.addEventListener('close',cancel,{once:true})
   async function run(){
    for(const [i,key] of keys.entries()){
     if(finished||reco!==r||!dialog.open||!skip.isConnected)return cancel()
     const row=rows[i],status=row.querySelector('p'),time=row.querySelector('small')
     let decodingAt
     let text='',error='',skipped=false
     skip.textContent='Bỏ qua '+modes[key].split(' ')[1]
     skip.onclick=()=>{skipped=true;release()}
     status.textContent='Đang mở mô hình…'
     try{
      if(i)r.job=prepare(key)
      text=await offline(key===keys.at(-1)?samples:samples.slice(),r,key,()=>{
       decodingAt=performance.now()
       status.textContent='Đang nhận giọng…'
      })
     }catch{error='Chưa chạy được. Kiểm tra gói mic và bộ nhớ máy.'}
     if(finished||reco!==r||!dialog.open||!skip.isConnected)return cancel()
     const elapsed=performance.now()-decodingAt
     release()
     const seconds=n=>(n/1000).toLocaleString('vi-VN',{maximumFractionDigits:2})+' s'
     if(!skipped&&decodingAt!=null)time.textContent=(r.job.warm?'Đã mở sẵn':'Mở '+seconds(r.job.loadMs))+' · Nhận '+seconds(elapsed)
     if(!skipped&&text?.trim()){
      results.push({status,source:r.job.original,normalized:dictated(text,true,!!raw.trim())})
      show()
      const use=row.querySelector('button')
      use.hidden=false
      use.setAttribute('aria-label','Dùng bản '+modes[key])
      use.onclick=()=>finish(text)
     }else status.textContent=skipped?'Đã bỏ qua':error||'Không nghe rõ lời đọc.'
    }
    skip.hidden=true
   }
   run().catch(cancel)
  })
 }
 async function start(){
  const key=mode
  if(key==='browser'||reco)return
  if(!readyMode(key)){
   const saved=await window.KSOffline.voicePack('status',packFor(key)).catch(()=>false)
   if(mode!==key||view!=='entry'||reco)return
   if(!saved)return packDialog(key)
   readyPacks.add(packFor(key))
  }
  if(!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode)return keyboardHelp('Thiết bị này chưa hỗ trợ ghi âm cho mic ngoại tuyến.')
  const before=raw,r={pcm:true,starting:true,compare:$('compareMics').checked&&comparison().length>=2?comparison():null}
  let stream,context,source,node,interval,deadline,flushTimer,waitFlush
  const blocks=[]
  let length=0
  const closeMic=()=>{
   clearInterval(interval);clearTimeout(deadline);clearTimeout(flushTimer)
   if(node)node.port.onmessage=null
   stream?.getTracks().forEach(t=>t.stop())
   source?.disconnect();node?.disconnect()
   if(context&&context.state!=='closed')context.close().catch(()=>{})
   context=source=node=stream=null
  }
  r.abort=()=>{
   closeMic();blocks.length=0;waitFlush?.();r.cancelCompare?.();release()
  }
  const fail=msg=>{
   if(reco!==r)return
   stopVoice();notify(msg)
  }
  r.stop=async()=>{
   if(r.starting)return stopVoice()
   try{
    const rate=context.sampleRate
    await new Promise(resolve=>{
     waitFlush=resolve;flushTimer=setTimeout(resolve,300);node.port.postMessage('flush')
    })
    if(reco!==r)return
    closeMic()
    if(length<rate*.5)return fail('Đoạn ghi quá ngắn. Hãy đọc ít nhất nửa giây.')
    const samples=new Float32Array(Math.min(480000,Math.floor(length*16000/rate)))
    // Most devices honor 16 kHz. Write directly into the transfer buffer on this path.
    const input=rate===16000?samples:new Float32Array(length)
    let pos=0
    for(const block of blocks){
     if(pos>=input.length)break
     input.set(block.subarray(0,input.length-pos),pos)
     pos+=block.length
    }
    blocks.length=0
    if(input!==samples)for(let i=0;i<samples.length;i++)samples[i]=input[Math.floor(i*rate/16000)]
    if(!samples.some(v=>Math.abs(v)>.008))return fail('Không có tiếng trong bản ghi. Hãy kiểm tra micro.')
    const text=await (r.compare?compare(samples,r):offline(samples,r,key))
    if(reco!==r)return
    if(text===null)return stopVoice()
    if(!text?.trim())return fail('Không nghe rõ. Hãy thử đọc lại.')
    if(raw!==before)return fail('Bạn đã sửa nội dung. Đã giữ phần sửa tay.')
    const segment=dictated(text,true,!!before.trim())
    const gap=before.trim()&&!segment.startsWith('\n\n')?(/\n[ \t]*\n[ \t]*$/.test(before)?'\n\n':' '):''
    const next=before.trimEnd()+gap+segment
    if(next.length>30000)return fail('Nội dung vượt 30.000 ký tự. Hãy tách một phần trước.')
    remember();raw=next;$('raw').value=raw;syncHistory()
    if(document.hidden)release()
    else if(session)idle=setTimeout(release,60000)
    endVoice(r)
   }catch(e){
    fail(e instanceof TypeError?'Không đọc được bản ghi. Hãy thử mic thường.':e.message)
   }
  }
  reco=r;$('voiceChoices').hidden=true;volumeUI()
  try{
   try{context=new AudioContext({sampleRate:16000})}catch{context=new AudioContext()}
   const ready=Promise.all([context.resume(),context.audioWorklet.addModule('mic-pcm.js')])
   ready.catch(()=>{})
   const acquired=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:false}})
   if(reco!==r){acquired.getTracks().forEach(t=>t.stop());return}
   stream=acquired
   deadline=setTimeout(()=>fail('Không khởi động được mic. Hãy thử lại.'),12000)
   await ready
   clearTimeout(deadline)
   if(reco!==r)return
   source=context.createMediaStreamSource(stream)
   node=new AudioWorkletNode(context,'ks-recorder')
   node.port.onmessage=({data})=>{
    if(reco!==r)return
    if(!data)return waitFlush?.()
    blocks.push(data);length+=data.length
    if(length>=context.sampleRate*30&&!r.stopping)finishVoice()
   }
   node.onprocessorerror=()=>fail('Không đọc được âm thanh. Hãy thử lại.')
   stream.getAudioTracks()[0].onended=()=>fail('Micro đã ngắt kết nối.')
   source.connect(node);node.connect(context.destination)
   r.starting=false;r.began=Date.now();sync()
   // Warm up during capture if needed. Keep one WASM heap at a time.
   const first=r.compare?.[0]||key
   const warm=session?.key===first&&session.loadMs!=null
   r.job=prepare(first)
   r.job.warm=warm
   interval=setInterval(sync,500)
   deadline=setTimeout(()=>{if(reco===r&&!r.stopping)finishVoice()},30000)
  }catch(e){fail(e.name==='NotAllowedError'?'Hãy cho phép Kính Sớ dùng micro.':'Không mở được mic. Hãy kiểm tra thiết bị hoặc thử mic thường.')}
 }
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)return
  if(reco?.pcm&&!reco.stopping)stopVoice()
  else if(!reco?.pcm)release()
 })
 window.addEventListener('pagehide',()=>{if(reco?.pcm)stopVoice();release()})
 function removed(key){
  readyPacks.delete(key)
  comparisonSet=null
  if(reco?.pcm&&(packFor(mode)===key||reco.compare?.some(k=>packFor(k)===key)))stopVoice()
  if(packFor(mode)===key)activate(available()[0]||'browser')
  else sync()
 }
 return {controls,sync,select,install,start,installed,release,removed,get mode(){return mode}}
})()

;
window.icons={"Mic":[["path",{"d":"M12 19v3"}],["path",{"d":"M19 10v2a7 7 0 0 1-14 0v-2"}],["rect",{"x":"9","y":"2","width":"6","height":"13","rx":"3"}]],"MicOff":[["path",{"d":"M12 19v3"}],["path",{"d":"M15 9.34V5a3 3 0 0 0-5.68-1.33"}],["path",{"d":"M16.95 16.95A7 7 0 0 1 5 12v-2"}],["path",{"d":"M18.89 13.23A7 7 0 0 0 19 12v-2"}],["path",{"d":"m2 2 20 20"}],["path",{"d":"M9 9v3a3 3 0 0 0 5.12 2.12"}]],"Square":[["rect",{"width":"18","height":"18","x":"3","y":"3","rx":"2"}]],"AudioLines":[["path",{"d":"M2 10v3"}],["path",{"d":"M6 6v11"}],["path",{"d":"M10 3v18"}],["path",{"d":"M14 8v7"}],["path",{"d":"M18 5v13"}],["path",{"d":"M22 10v3"}]],"NotebookTabs":[["path",{"d":"M2 6h4"}],["path",{"d":"M2 10h4"}],["path",{"d":"M2 14h4"}],["path",{"d":"M2 18h4"}],["rect",{"width":"16","height":"20","x":"4","y":"2","rx":"2"}],["path",{"d":"M15 2v20"}],["path",{"d":"M15 7h5"}],["path",{"d":"M15 12h5"}],["path",{"d":"M15 17h5"}]],"BookOpenText":[["path",{"d":"M12 7v14"}],["path",{"d":"M16 12h2"}],["path",{"d":"M16 8h2"}],["path",{"d":"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}],["path",{"d":"M6 12h2"}],["path",{"d":"M6 8h2"}]],"BookOpen":[["path",{"d":"M12 7v14"}],["path",{"d":"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]],"LibraryBig":[["rect",{"width":"8","height":"18","x":"3","y":"3","rx":"1"}],["path",{"d":"M7 3v18"}],["path",{"d":"M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"}]],"CircleHelp":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"}],["path",{"d":"M12 17h.01"}]],"Smartphone":[["rect",{"width":"14","height":"20","x":"5","y":"2","rx":"2","ry":"2"}],["path",{"d":"M12 18h.01"}]],"Monitor":[["rect",{"width":"20","height":"14","x":"2","y":"3","rx":"2"}],["line",{"x1":"8","x2":"16","y1":"21","y2":"21"}],["line",{"x1":"12","x2":"12","y1":"17","y2":"21"}]],"SmartphoneNfc":[["rect",{"width":"7","height":"12","x":"2","y":"6","rx":"1"}],["path",{"d":"M13 8.32a7.43 7.43 0 0 1 0 7.36"}],["path",{"d":"M16.46 6.21a11.76 11.76 0 0 1 0 11.58"}],["path",{"d":"M19.91 4.1a15.91 15.91 0 0 1 .01 15.8"}]],"RefreshCw":[["path",{"d":"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{"d":"M21 3v5h-5"}],["path",{"d":"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{"d":"M8 16H3v5"}]],"Search":[["path",{"d":"m21 21-4.34-4.34"}],["circle",{"cx":"11","cy":"11","r":"8"}]],"X":[["path",{"d":"M18 6 6 18"}],["path",{"d":"m6 6 12 12"}]],"Save":[["path",{"d":"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"}],["path",{"d":"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"}],["path",{"d":"M7 3v4a1 1 0 0 0 1 1h7"}]],"Check":[["path",{"d":"M20 6 9 17l-5-5"}]],"CircleCheck":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"m9 12 2 2 4-4"}]],"ChevronDown":[["path",{"d":"m6 9 6 6 6-6"}]],"ChevronUp":[["path",{"d":"m18 15-6-6-6 6"}]],"ChevronRight":[["path",{"d":"m9 18 6-6-6-6"}]],"ChevronLeft":[["path",{"d":"m15 18-6-6 6-6"}]],"ArrowRight":[["path",{"d":"M5 12h14"}],["path",{"d":"m12 5 7 7-7 7"}]],"ArrowLeft":[["path",{"d":"m12 19-7-7 7-7"}],["path",{"d":"M19 12H5"}]],"BookMarked":[["path",{"d":"M10 2v8l3-3 3 3V2"}],["path",{"d":"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}]],"UsersRound":[["path",{"d":"M18 21a8 8 0 0 0-16 0"}],["circle",{"cx":"10","cy":"8","r":"5"}],["path",{"d":"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"}]],"UserRound":[["circle",{"cx":"12","cy":"8","r":"5"}],["path",{"d":"M20 21a8 8 0 0 0-16 0"}]],"House":[["path",{"d":"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{"d":"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]],"LayoutGrid":[["rect",{"width":"7","height":"7","x":"3","y":"3","rx":"1"}],["rect",{"width":"7","height":"7","x":"14","y":"3","rx":"1"}],["rect",{"width":"7","height":"7","x":"14","y":"14","rx":"1"}],["rect",{"width":"7","height":"7","x":"3","y":"14","rx":"1"}]],"Settings":[["path",{"d":"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{"cx":"12","cy":"12","r":"3"}]],"SlidersHorizontal":[["path",{"d":"M10 5H3"}],["path",{"d":"M12 19H3"}],["path",{"d":"M14 3v4"}],["path",{"d":"M16 17v4"}],["path",{"d":"M21 12h-9"}],["path",{"d":"M21 19h-5"}],["path",{"d":"M21 5h-7"}],["path",{"d":"M8 10v4"}],["path",{"d":"M8 12H3"}]],"Sparkles":[["path",{"d":"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"}],["path",{"d":"M20 2v4"}],["path",{"d":"M22 4h-4"}],["circle",{"cx":"4","cy":"20","r":"2"}]],"Plus":[["path",{"d":"M5 12h14"}],["path",{"d":"M12 5v14"}]],"Trash2":[["path",{"d":"M10 11v6"}],["path",{"d":"M14 11v6"}],["path",{"d":"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{"d":"M3 6h18"}],["path",{"d":"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]],"ListPlus":[["path",{"d":"M16 5H3"}],["path",{"d":"M11 12H3"}],["path",{"d":"M16 19H3"}],["path",{"d":"M18 9v6"}],["path",{"d":"M21 12h-6"}]],"PencilLine":[["path",{"d":"M13 21h8"}],["path",{"d":"m15 5 4 4"}],["path",{"d":"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}]],"FileSpreadsheet":[["path",{"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{"d":"M8 13h2"}],["path",{"d":"M14 13h2"}],["path",{"d":"M8 17h2"}],["path",{"d":"M14 17h2"}]],"Download":[["path",{"d":"M12 15V3"}],["path",{"d":"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{"d":"m7 10 5 5 5-5"}]],"Upload":[["path",{"d":"M12 3v12"}],["path",{"d":"m17 8-5-5-5 5"}],["path",{"d":"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}]],"CloudDownload":[["path",{"d":"M12 13v8l-4-4"}],["path",{"d":"m12 21 4-4"}],["path",{"d":"M4.393 15.269A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.436 8.284"}]],"Copy":[["rect",{"width":"14","height":"14","x":"8","y":"8","rx":"2","ry":"2"}],["path",{"d":"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]],"Info":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 16v-4"}],["path",{"d":"M12 8h.01"}]],"CircleAlert":[["circle",{"cx":"12","cy":"12","r":"10"}],["line",{"x1":"12","x2":"12","y1":"8","y2":"12"}],["line",{"x1":"12","x2":"12.01","y1":"16","y2":"16"}]],"MoreHorizontal":[["circle",{"cx":"12","cy":"12","r":"1"}],["circle",{"cx":"19","cy":"12","r":"1"}],["circle",{"cx":"5","cy":"12","r":"1"}]],"MapPin":[["path",{"d":"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["circle",{"cx":"12","cy":"10","r":"3"}]],"Flower2":[["path",{"d":"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"}],["circle",{"cx":"12","cy":"8","r":"2"}],["path",{"d":"M12 10v12"}],["path",{"d":"M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z"}],["path",{"d":"M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z"}]],"ScrollText":[["path",{"d":"M15 12h-5"}],["path",{"d":"M15 8h-5"}],["path",{"d":"M19 17V5a2 2 0 0 0-2-2H4"}],["path",{"d":"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"}]],"Scroll":[["path",{"d":"M19 17V5a2 2 0 0 0-2-2H4"}],["path",{"d":"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"}]],"CalendarDays":[["path",{"d":"M8 2v4"}],["path",{"d":"M16 2v4"}],["rect",{"width":"18","height":"18","x":"3","y":"4","rx":"2"}],["path",{"d":"M3 10h18"}],["path",{"d":"M8 14h.01"}],["path",{"d":"M12 14h.01"}],["path",{"d":"M16 14h.01"}],["path",{"d":"M8 18h.01"}],["path",{"d":"M12 18h.01"}],["path",{"d":"M16 18h.01"}]],"CalendarClock":[["path",{"d":"M16 14v2.2l1.6 1"}],["path",{"d":"M16 2v4"}],["path",{"d":"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"}],["path",{"d":"M3 10h5"}],["path",{"d":"M8 2v4"}],["circle",{"cx":"16","cy":"16","r":"6"}]],"Landmark":[["path",{"d":"M10 18v-7"}],["path",{"d":"M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z"}],["path",{"d":"M14 18v-7"}],["path",{"d":"M18 18v-7"}],["path",{"d":"M3 22h18"}],["path",{"d":"M6 18v-7"}]],"FileText":[["path",{"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{"d":"M10 9H8"}],["path",{"d":"M16 13H8"}],["path",{"d":"M16 17H8"}]],"ClipboardPaste":[["path",{"d":"M11 14h10"}],["path",{"d":"M16 4h2a2 2 0 0 1 2 2v1.344"}],["path",{"d":"m17 18 4-4-4-4"}],["path",{"d":"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 1.793-1.113"}],["rect",{"x":"8","y":"2","width":"8","height":"4","rx":"1"}]],"Menu":[["path",{"d":"M4 5h16"}],["path",{"d":"M4 12h16"}],["path",{"d":"M4 19h16"}]],"ArrowUpRight":[["path",{"d":"M7 7h10v10"}],["path",{"d":"M7 17 17 7"}]],"ContactRound":[["path",{"d":"M16 2v2"}],["path",{"d":"M17.915 22a6 6 0 0 0-12 0"}],["path",{"d":"M8 2v2"}],["circle",{"cx":"12","cy":"12","r":"4"}],["rect",{"x":"3","y":"4","width":"18","height":"18","rx":"2"}]],"Undo2":[["path",{"d":"M9 14 4 9l5-5"}],["path",{"d":"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"}]],"Redo2":[["path",{"d":"m15 14 5-5-5-5"}],["path",{"d":"M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"}]],"PenLine":[["path",{"d":"M13 21h8"}],["path",{"d":"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}]],"RotateCcw":[["path",{"d":"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{"d":"M3 3v5h5"}]],"DatabaseBackup":[["ellipse",{"cx":"12","cy":"5","rx":"9","ry":"3"}],["path",{"d":"M3 12a9 3 0 0 0 5 2.69"}],["path",{"d":"M21 9.3V5"}],["path",{"d":"M3 5v14a9 3 0 0 0 6.47 2.88"}],["path",{"d":"M12 12v4h4"}],["path",{"d":"M13 20a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L12 16"}]],"HardDrive":[["path",{"d":"M10 16h.01"}],["path",{"d":"M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"}],["path",{"d":"M21.946 12.013H2.054"}],["path",{"d":"M6 16h.01"}]],"FileDown":[["path",{"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{"d":"M12 18v-6"}],["path",{"d":"m9 15 3 3 3-3"}]],"FileUp":[["path",{"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{"d":"M12 12v6"}],["path",{"d":"m15 15-3-3-3 3"}]],"ListFilter":[["path",{"d":"M2 5h20"}],["path",{"d":"M6 12h12"}],["path",{"d":"M9 19h6"}]],"CheckCheck":[["path",{"d":"M18 6 7 17l-5-5"}],["path",{"d":"m22 10-7.5 7.5L13 16"}]],"LoaderCircle":[["path",{"d":"M21 12a9 9 0 1 1-6.219-8.56"}]],"FolderOpen":[["path",{"d":"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"}]],"ChevronFirst":[["path",{"d":"m17 18-6-6 6-6"}],["path",{"d":"M7 6v12"}]],"CirclePlus":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M8 12h8"}],["path",{"d":"M12 8v8"}]],"Printer":[["path",{"d":"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],["path",{"d":"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"}],["rect",{"x":"6","y":"14","width":"12","height":"8","rx":"1"}]],"Eye":[["path",{"d":"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{"cx":"12","cy":"12","r":"3"}]],"PanelLeft":[["rect",{"width":"18","height":"18","x":"3","y":"3","rx":"2"}],["path",{"d":"M9 3v18"}]],"Minus":[["path",{"d":"M5 12h14"}]],"CheckSquare":[["path",{"d":"M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344"}],["path",{"d":"m9 11 3 3L22 4"}]],"Star":[["path",{"d":"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"}]],"List":[["path",{"d":"M3 5h.01"}],["path",{"d":"M3 12h.01"}],["path",{"d":"M3 19h.01"}],["path",{"d":"M8 5h13"}],["path",{"d":"M8 12h13"}],["path",{"d":"M8 19h13"}]],"Music":[["path",{"d":"M9 18V5l12-2v13"}],["circle",{"cx":"6","cy":"18","r":"3"}],["circle",{"cx":"18","cy":"16","r":"3"}]],"History":[["path",{"d":"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{"d":"M3 3v5h5"}],["path",{"d":"M12 7v5l4 2"}]],"Keyboard":[["path",{"d":"M10 8h.01"}],["path",{"d":"M12 12h.01"}],["path",{"d":"M14 8h.01"}],["path",{"d":"M16 12h.01"}],["path",{"d":"M18 8h.01"}],["path",{"d":"M6 8h.01"}],["path",{"d":"M7 16h10"}],["path",{"d":"M8 12h.01"}],["rect",{"width":"20","height":"16","x":"2","y":"4","rx":"2"}]],"ShieldCheck":[["path",{"d":"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{"d":"m9 12 2 2 4-4"}]],"Maximize2":[["path",{"d":"M15 3h6v6"}],["path",{"d":"m21 3-7 7"}],["path",{"d":"m3 21 7-7"}],["path",{"d":"M9 21H3v-6"}]],"Volume2":[["path",{"d":"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{"d":"M16 9a5 5 0 0 1 0 6"}],["path",{"d":"M19.364 18.364a9 9 0 0 0 0-12.728"}]],"Wifi":[["path",{"d":"M12 20h.01"}],["path",{"d":"M2 8.82a15 15 0 0 1 20 0"}],["path",{"d":"M5 12.859a10 10 0 0 1 14 0"}],["path",{"d":"M8.5 16.429a5 5 0 0 1 7 0"}]],"QrCode":[["rect",{"width":"5","height":"5","x":"3","y":"3","rx":"1"}],["rect",{"width":"5","height":"5","x":"16","y":"3","rx":"1"}],["rect",{"width":"5","height":"5","x":"3","y":"16","rx":"1"}],["path",{"d":"M21 16h-3a2 2 0 0 0-2 2v3"}],["path",{"d":"M21 21v.01"}],["path",{"d":"M12 7v3a2 2 0 0 1-2 2H7"}],["path",{"d":"M3 12h.01"}],["path",{"d":"M12 3h.01"}],["path",{"d":"M12 16v.01"}],["path",{"d":"M16 12h1"}],["path",{"d":"M21 12v.01"}],["path",{"d":"M12 21v-1"}]],"FilePlus2":[["path",{"d":"M11.35 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5.35"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{"d":"M14 19h6"}],["path",{"d":"M17 16v6"}]],"Image":[["rect",{"width":"18","height":"18","x":"3","y":"3","rx":"2","ry":"2"}],["circle",{"cx":"9","cy":"9","r":"2"}],["path",{"d":"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}]],"ZoomIn":[["circle",{"cx":"11","cy":"11","r":"8"}],["line",{"x1":"21","x2":"16.65","y1":"21","y2":"16.65"}],["line",{"x1":"11","x2":"11","y1":"8","y2":"14"}],["line",{"x1":"8","x2":"14","y1":"11","y2":"11"}]],"ZoomOut":[["circle",{"cx":"11","cy":"11","r":"8"}],["line",{"x1":"21","x2":"16.65","y1":"21","y2":"16.65"}],["line",{"x1":"8","x2":"14","y1":"11","y2":"11"}]],"Expand":[["path",{"d":"m15 15 6 6"}],["path",{"d":"m15 9 6-6"}],["path",{"d":"M21 16v5h-5"}],["path",{"d":"M21 8V3h-5"}],["path",{"d":"M3 16v5h5"}],["path",{"d":"m3 21 6-6"}],["path",{"d":"M3 8V3h5"}],["path",{"d":"M9 9 3 3"}]],"ScanText":[["path",{"d":"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{"d":"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{"d":"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{"d":"M7 21H5a2 2 0 0 1-2-2v-2"}],["path",{"d":"M7 8h8"}],["path",{"d":"M7 12h10"}],["path",{"d":"M7 16h6"}]],"FolderHeart":[["path",{"d":"M10.638 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v3.417"}],["path",{"d":"M14.62 18.8A2.25 2.25 0 1 1 18 15.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z"}]],"AlignLeft":[["path",{"d":"M21 5H3"}],["path",{"d":"M15 12H3"}],["path",{"d":"M17 19H3"}]],"EllipsisVertical":[["circle",{"cx":"12","cy":"12","r":"1"}],["circle",{"cx":"12","cy":"5","r":"1"}],["circle",{"cx":"12","cy":"19","r":"1"}]]}
;
/*!

JSZip v3.10.1 - A JavaScript class for generating and reading zip files
<http://stuartk.com/jszip>

(c) 2009-2016 Stuart Knightley <stuart [at] stuartk.com>
Dual licenced under the MIT license or GPLv3. See https://raw.github.com/Stuk/jszip/main/LICENSE.markdown.

JSZip uses the library pako released under the MIT license :
https://github.com/nodeca/pako/blob/main/LICENSE
*/

!function(e){if("object"==typeof exports&&"undefined"!=typeof module)module.exports=e();else if("function"==typeof define&&define.amd)define([],e);else{("undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof self?self:this).JSZip=e()}}(function(){return function s(a,o,h){function u(r,e){if(!o[r]){if(!a[r]){var t="function"==typeof require&&require;if(!e&&t)return t(r,!0);if(l)return l(r,!0);var n=new Error("Cannot find module '"+r+"'");throw n.code="MODULE_NOT_FOUND",n}var i=o[r]={exports:{}};a[r][0].call(i.exports,function(e){var t=a[r][1][e];return u(t||e)},i,i.exports,s,a,o,h)}return o[r].exports}for(var l="function"==typeof require&&require,e=0;e<h.length;e++)u(h[e]);return u}({1:[function(e,t,r){"use strict";var d=e("./utils"),c=e("./support"),p="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";r.encode=function(e){for(var t,r,n,i,s,a,o,h=[],u=0,l=e.length,f=l,c="string"!==d.getTypeOf(e);u<e.length;)f=l-u,n=c?(t=e[u++],r=u<l?e[u++]:0,u<l?e[u++]:0):(t=e.charCodeAt(u++),r=u<l?e.charCodeAt(u++):0,u<l?e.charCodeAt(u++):0),i=t>>2,s=(3&t)<<4|r>>4,a=1<f?(15&r)<<2|n>>6:64,o=2<f?63&n:64,h.push(p.charAt(i)+p.charAt(s)+p.charAt(a)+p.charAt(o));return h.join("")},r.decode=function(e){var t,r,n,i,s,a,o=0,h=0,u="data:";if(e.substr(0,u.length)===u)throw new Error("Invalid base64 input, it looks like a data url.");var l,f=3*(e=e.replace(/[^A-Za-z0-9+/=]/g,"")).length/4;if(e.charAt(e.length-1)===p.charAt(64)&&f--,e.charAt(e.length-2)===p.charAt(64)&&f--,f%1!=0)throw new Error("Invalid base64 input, bad content length.");for(l=c.uint8array?new Uint8Array(0|f):new Array(0|f);o<e.length;)t=p.indexOf(e.charAt(o++))<<2|(i=p.indexOf(e.charAt(o++)))>>4,r=(15&i)<<4|(s=p.indexOf(e.charAt(o++)))>>2,n=(3&s)<<6|(a=p.indexOf(e.charAt(o++))),l[h++]=t,64!==s&&(l[h++]=r),64!==a&&(l[h++]=n);return l}},{"./support":30,"./utils":32}],2:[function(e,t,r){"use strict";var n=e("./external"),i=e("./stream/DataWorker"),s=e("./stream/Crc32Probe"),a=e("./stream/DataLengthProbe");function o(e,t,r,n,i){this.compressedSize=e,this.uncompressedSize=t,this.crc32=r,this.compression=n,this.compressedContent=i}o.prototype={getContentWorker:function(){var e=new i(n.Promise.resolve(this.compressedContent)).pipe(this.compression.uncompressWorker()).pipe(new a("data_length")),t=this;return e.on("end",function(){if(this.streamInfo.data_length!==t.uncompressedSize)throw new Error("Bug : uncompressed data size mismatch")}),e},getCompressedWorker:function(){return new i(n.Promise.resolve(this.compressedContent)).withStreamInfo("compressedSize",this.compressedSize).withStreamInfo("uncompressedSize",this.uncompressedSize).withStreamInfo("crc32",this.crc32).withStreamInfo("compression",this.compression)}},o.createWorkerFrom=function(e,t,r){return e.pipe(new s).pipe(new a("uncompressedSize")).pipe(t.compressWorker(r)).pipe(new a("compressedSize")).withStreamInfo("compression",t)},t.exports=o},{"./external":6,"./stream/Crc32Probe":25,"./stream/DataLengthProbe":26,"./stream/DataWorker":27}],3:[function(e,t,r){"use strict";var n=e("./stream/GenericWorker");r.STORE={magic:"\0\0",compressWorker:function(){return new n("STORE compression")},uncompressWorker:function(){return new n("STORE decompression")}},r.DEFLATE=e("./flate")},{"./flate":7,"./stream/GenericWorker":28}],4:[function(e,t,r){"use strict";var n=e("./utils");var o=function(){for(var e,t=[],r=0;r<256;r++){e=r;for(var n=0;n<8;n++)e=1&e?3988292384^e>>>1:e>>>1;t[r]=e}return t}();t.exports=function(e,t){return void 0!==e&&e.length?"string"!==n.getTypeOf(e)?function(e,t,r,n){var i=o,s=n+r;e^=-1;for(var a=n;a<s;a++)e=e>>>8^i[255&(e^t[a])];return-1^e}(0|t,e,e.length,0):function(e,t,r,n){var i=o,s=n+r;e^=-1;for(var a=n;a<s;a++)e=e>>>8^i[255&(e^t.charCodeAt(a))];return-1^e}(0|t,e,e.length,0):0}},{"./utils":32}],5:[function(e,t,r){"use strict";r.base64=!1,r.binary=!1,r.dir=!1,r.createFolders=!0,r.date=null,r.compression=null,r.compressionOptions=null,r.comment=null,r.unixPermissions=null,r.dosPermissions=null},{}],6:[function(e,t,r){"use strict";var n=null;n="undefined"!=typeof Promise?Promise:e("lie"),t.exports={Promise:n}},{lie:37}],7:[function(e,t,r){"use strict";var n="undefined"!=typeof Uint8Array&&"undefined"!=typeof Uint16Array&&"undefined"!=typeof Uint32Array,i=e("pako"),s=e("./utils"),a=e("./stream/GenericWorker"),o=n?"uint8array":"array";function h(e,t){a.call(this,"FlateWorker/"+e),this._pako=null,this._pakoAction=e,this._pakoOptions=t,this.meta={}}r.magic="\b\0",s.inherits(h,a),h.prototype.processChunk=function(e){this.meta=e.meta,null===this._pako&&this._createPako(),this._pako.push(s.transformTo(o,e.data),!1)},h.prototype.flush=function(){a.prototype.flush.call(this),null===this._pako&&this._createPako(),this._pako.push([],!0)},h.prototype.cleanUp=function(){a.prototype.cleanUp.call(this),this._pako=null},h.prototype._createPako=function(){this._pako=new i[this._pakoAction]({raw:!0,level:this._pakoOptions.level||-1});var t=this;this._pako.onData=function(e){t.push({data:e,meta:t.meta})}},r.compressWorker=function(e){return new h("Deflate",e)},r.uncompressWorker=function(){return new h("Inflate",{})}},{"./stream/GenericWorker":28,"./utils":32,pako:38}],8:[function(e,t,r){"use strict";function A(e,t){var r,n="";for(r=0;r<t;r++)n+=String.fromCharCode(255&e),e>>>=8;return n}function n(e,t,r,n,i,s){var a,o,h=e.file,u=e.compression,l=s!==O.utf8encode,f=I.transformTo("string",s(h.name)),c=I.transformTo("string",O.utf8encode(h.name)),d=h.comment,p=I.transformTo("string",s(d)),m=I.transformTo("string",O.utf8encode(d)),_=c.length!==h.name.length,g=m.length!==d.length,b="",v="",y="",w=h.dir,k=h.date,x={crc32:0,compressedSize:0,uncompressedSize:0};t&&!r||(x.crc32=e.crc32,x.compressedSize=e.compressedSize,x.uncompressedSize=e.uncompressedSize);var S=0;t&&(S|=8),l||!_&&!g||(S|=2048);var z=0,C=0;w&&(z|=16),"UNIX"===i?(C=798,z|=function(e,t){var r=e;return e||(r=t?16893:33204),(65535&r)<<16}(h.unixPermissions,w)):(C=20,z|=function(e){return 63&(e||0)}(h.dosPermissions)),a=k.getUTCHours(),a<<=6,a|=k.getUTCMinutes(),a<<=5,a|=k.getUTCSeconds()/2,o=k.getUTCFullYear()-1980,o<<=4,o|=k.getUTCMonth()+1,o<<=5,o|=k.getUTCDate(),_&&(v=A(1,1)+A(B(f),4)+c,b+="up"+A(v.length,2)+v),g&&(y=A(1,1)+A(B(p),4)+m,b+="uc"+A(y.length,2)+y);var E="";return E+="\n\0",E+=A(S,2),E+=u.magic,E+=A(a,2),E+=A(o,2),E+=A(x.crc32,4),E+=A(x.compressedSize,4),E+=A(x.uncompressedSize,4),E+=A(f.length,2),E+=A(b.length,2),{fileRecord:R.LOCAL_FILE_HEADER+E+f+b,dirRecord:R.CENTRAL_FILE_HEADER+A(C,2)+E+A(p.length,2)+"\0\0\0\0"+A(z,4)+A(n,4)+f+b+p}}var I=e("../utils"),i=e("../stream/GenericWorker"),O=e("../utf8"),B=e("../crc32"),R=e("../signature");function s(e,t,r,n){i.call(this,"ZipFileWorker"),this.bytesWritten=0,this.zipComment=t,this.zipPlatform=r,this.encodeFileName=n,this.streamFiles=e,this.accumulate=!1,this.contentBuffer=[],this.dirRecords=[],this.currentSourceOffset=0,this.entriesCount=0,this.currentFile=null,this._sources=[]}I.inherits(s,i),s.prototype.push=function(e){var t=e.meta.percent||0,r=this.entriesCount,n=this._sources.length;this.accumulate?this.contentBuffer.push(e):(this.bytesWritten+=e.data.length,i.prototype.push.call(this,{data:e.data,meta:{currentFile:this.currentFile,percent:r?(t+100*(r-n-1))/r:100}}))},s.prototype.openedSource=function(e){this.currentSourceOffset=this.bytesWritten,this.currentFile=e.file.name;var t=this.streamFiles&&!e.file.dir;if(t){var r=n(e,t,!1,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);this.push({data:r.fileRecord,meta:{percent:0}})}else this.accumulate=!0},s.prototype.closedSource=function(e){this.accumulate=!1;var t=this.streamFiles&&!e.file.dir,r=n(e,t,!0,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);if(this.dirRecords.push(r.dirRecord),t)this.push({data:function(e){return R.DATA_DESCRIPTOR+A(e.crc32,4)+A(e.compressedSize,4)+A(e.uncompressedSize,4)}(e),meta:{percent:100}});else for(this.push({data:r.fileRecord,meta:{percent:0}});this.contentBuffer.length;)this.push(this.contentBuffer.shift());this.currentFile=null},s.prototype.flush=function(){for(var e=this.bytesWritten,t=0;t<this.dirRecords.length;t++)this.push({data:this.dirRecords[t],meta:{percent:100}});var r=this.bytesWritten-e,n=function(e,t,r,n,i){var s=I.transformTo("string",i(n));return R.CENTRAL_DIRECTORY_END+"\0\0\0\0"+A(e,2)+A(e,2)+A(t,4)+A(r,4)+A(s.length,2)+s}(this.dirRecords.length,r,e,this.zipComment,this.encodeFileName);this.push({data:n,meta:{percent:100}})},s.prototype.prepareNextSource=function(){this.previous=this._sources.shift(),this.openedSource(this.previous.streamInfo),this.isPaused?this.previous.pause():this.previous.resume()},s.prototype.registerPrevious=function(e){this._sources.push(e);var t=this;return e.on("data",function(e){t.processChunk(e)}),e.on("end",function(){t.closedSource(t.previous.streamInfo),t._sources.length?t.prepareNextSource():t.end()}),e.on("error",function(e){t.error(e)}),this},s.prototype.resume=function(){return!!i.prototype.resume.call(this)&&(!this.previous&&this._sources.length?(this.prepareNextSource(),!0):this.previous||this._sources.length||this.generatedError?void 0:(this.end(),!0))},s.prototype.error=function(e){var t=this._sources;if(!i.prototype.error.call(this,e))return!1;for(var r=0;r<t.length;r++)try{t[r].error(e)}catch(e){}return!0},s.prototype.lock=function(){i.prototype.lock.call(this);for(var e=this._sources,t=0;t<e.length;t++)e[t].lock()},t.exports=s},{"../crc32":4,"../signature":23,"../stream/GenericWorker":28,"../utf8":31,"../utils":32}],9:[function(e,t,r){"use strict";var u=e("../compressions"),n=e("./ZipFileWorker");r.generateWorker=function(e,a,t){var o=new n(a.streamFiles,t,a.platform,a.encodeFileName),h=0;try{e.forEach(function(e,t){h++;var r=function(e,t){var r=e||t,n=u[r];if(!n)throw new Error(r+" is not a valid compression method !");return n}(t.options.compression,a.compression),n=t.options.compressionOptions||a.compressionOptions||{},i=t.dir,s=t.date;t._compressWorker(r,n).withStreamInfo("file",{name:e,dir:i,date:s,comment:t.comment||"",unixPermissions:t.unixPermissions,dosPermissions:t.dosPermissions}).pipe(o)}),o.entriesCount=h}catch(e){o.error(e)}return o}},{"../compressions":3,"./ZipFileWorker":8}],10:[function(e,t,r){"use strict";function n(){if(!(this instanceof n))return new n;if(arguments.length)throw new Error("The constructor with parameters has been removed in JSZip 3.0, please check the upgrade guide.");this.files=Object.create(null),this.comment=null,this.root="",this.clone=function(){var e=new n;for(var t in this)"function"!=typeof this[t]&&(e[t]=this[t]);return e}}(n.prototype=e("./object")).loadAsync=e("./load"),n.support=e("./support"),n.defaults=e("./defaults"),n.version="3.10.1",n.loadAsync=function(e,t){return(new n).loadAsync(e,t)},n.external=e("./external"),t.exports=n},{"./defaults":5,"./external":6,"./load":11,"./object":15,"./support":30}],11:[function(e,t,r){"use strict";var u=e("./utils"),i=e("./external"),n=e("./utf8"),s=e("./zipEntries"),a=e("./stream/Crc32Probe"),l=e("./nodejsUtils");function f(n){return new i.Promise(function(e,t){var r=n.decompressed.getContentWorker().pipe(new a);r.on("error",function(e){t(e)}).on("end",function(){r.streamInfo.crc32!==n.decompressed.crc32?t(new Error("Corrupted zip : CRC32 mismatch")):e()}).resume()})}t.exports=function(e,o){var h=this;return o=u.extend(o||{},{base64:!1,checkCRC32:!1,optimizedBinaryString:!1,createFolders:!1,decodeFileName:n.utf8decode}),l.isNode&&l.isStream(e)?i.Promise.reject(new Error("JSZip can't accept a stream when loading a zip file.")):u.prepareContent("the loaded zip file",e,!0,o.optimizedBinaryString,o.base64).then(function(e){var t=new s(o);return t.load(e),t}).then(function(e){var t=[i.Promise.resolve(e)],r=e.files;if(o.checkCRC32)for(var n=0;n<r.length;n++)t.push(f(r[n]));return i.Promise.all(t)}).then(function(e){for(var t=e.shift(),r=t.files,n=0;n<r.length;n++){var i=r[n],s=i.fileNameStr,a=u.resolve(i.fileNameStr);h.file(a,i.decompressed,{binary:!0,optimizedBinaryString:!0,date:i.date,dir:i.dir,comment:i.fileCommentStr.length?i.fileCommentStr:null,unixPermissions:i.unixPermissions,dosPermissions:i.dosPermissions,createFolders:o.createFolders}),i.dir||(h.file(a).unsafeOriginalName=s)}return t.zipComment.length&&(h.comment=t.zipComment),h})}},{"./external":6,"./nodejsUtils":14,"./stream/Crc32Probe":25,"./utf8":31,"./utils":32,"./zipEntries":33}],12:[function(e,t,r){"use strict";var n=e("../utils"),i=e("../stream/GenericWorker");function s(e,t){i.call(this,"Nodejs stream input adapter for "+e),this._upstreamEnded=!1,this._bindStream(t)}n.inherits(s,i),s.prototype._bindStream=function(e){var t=this;(this._stream=e).pause(),e.on("data",function(e){t.push({data:e,meta:{percent:0}})}).on("error",function(e){t.isPaused?this.generatedError=e:t.error(e)}).on("end",function(){t.isPaused?t._upstreamEnded=!0:t.end()})},s.prototype.pause=function(){return!!i.prototype.pause.call(this)&&(this._stream.pause(),!0)},s.prototype.resume=function(){return!!i.prototype.resume.call(this)&&(this._upstreamEnded?this.end():this._stream.resume(),!0)},t.exports=s},{"../stream/GenericWorker":28,"../utils":32}],13:[function(e,t,r){"use strict";var i=e("readable-stream").Readable;function n(e,t,r){i.call(this,t),this._helper=e;var n=this;e.on("data",function(e,t){n.push(e)||n._helper.pause(),r&&r(t)}).on("error",function(e){n.emit("error",e)}).on("end",function(){n.push(null)})}e("../utils").inherits(n,i),n.prototype._read=function(){this._helper.resume()},t.exports=n},{"../utils":32,"readable-stream":16}],14:[function(e,t,r){"use strict";t.exports={isNode:"undefined"!=typeof Buffer,newBufferFrom:function(e,t){if(Buffer.from&&Buffer.from!==Uint8Array.from)return Buffer.from(e,t);if("number"==typeof e)throw new Error('The "data" argument must not be a number');return new Buffer(e,t)},allocBuffer:function(e){if(Buffer.alloc)return Buffer.alloc(e);var t=new Buffer(e);return t.fill(0),t},isBuffer:function(e){return Buffer.isBuffer(e)},isStream:function(e){return e&&"function"==typeof e.on&&"function"==typeof e.pause&&"function"==typeof e.resume}}},{}],15:[function(e,t,r){"use strict";function s(e,t,r){var n,i=u.getTypeOf(t),s=u.extend(r||{},f);s.date=s.date||new Date,null!==s.compression&&(s.compression=s.compression.toUpperCase()),"string"==typeof s.unixPermissions&&(s.unixPermissions=parseInt(s.unixPermissions,8)),s.unixPermissions&&16384&s.unixPermissions&&(s.dir=!0),s.dosPermissions&&16&s.dosPermissions&&(s.dir=!0),s.dir&&(e=g(e)),s.createFolders&&(n=_(e))&&b.call(this,n,!0);var a="string"===i&&!1===s.binary&&!1===s.base64;r&&void 0!==r.binary||(s.binary=!a),(t instanceof c&&0===t.uncompressedSize||s.dir||!t||0===t.length)&&(s.base64=!1,s.binary=!0,t="",s.compression="STORE",i="string");var o=null;o=t instanceof c||t instanceof l?t:p.isNode&&p.isStream(t)?new m(e,t):u.prepareContent(e,t,s.binary,s.optimizedBinaryString,s.base64);var h=new d(e,o,s);this.files[e]=h}var i=e("./utf8"),u=e("./utils"),l=e("./stream/GenericWorker"),a=e("./stream/StreamHelper"),f=e("./defaults"),c=e("./compressedObject"),d=e("./zipObject"),o=e("./generate"),p=e("./nodejsUtils"),m=e("./nodejs/NodejsStreamInputAdapter"),_=function(e){"/"===e.slice(-1)&&(e=e.substring(0,e.length-1));var t=e.lastIndexOf("/");return 0<t?e.substring(0,t):""},g=function(e){return"/"!==e.slice(-1)&&(e+="/"),e},b=function(e,t){return t=void 0!==t?t:f.createFolders,e=g(e),this.files[e]||s.call(this,e,null,{dir:!0,createFolders:t}),this.files[e]};function h(e){return"[object RegExp]"===Object.prototype.toString.call(e)}var n={load:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},forEach:function(e){var t,r,n;for(t in this.files)n=this.files[t],(r=t.slice(this.root.length,t.length))&&t.slice(0,this.root.length)===this.root&&e(r,n)},filter:function(r){var n=[];return this.forEach(function(e,t){r(e,t)&&n.push(t)}),n},file:function(e,t,r){if(1!==arguments.length)return e=this.root+e,s.call(this,e,t,r),this;if(h(e)){var n=e;return this.filter(function(e,t){return!t.dir&&n.test(e)})}var i=this.files[this.root+e];return i&&!i.dir?i:null},folder:function(r){if(!r)return this;if(h(r))return this.filter(function(e,t){return t.dir&&r.test(e)});var e=this.root+r,t=b.call(this,e),n=this.clone();return n.root=t.name,n},remove:function(r){r=this.root+r;var e=this.files[r];if(e||("/"!==r.slice(-1)&&(r+="/"),e=this.files[r]),e&&!e.dir)delete this.files[r];else for(var t=this.filter(function(e,t){return t.name.slice(0,r.length)===r}),n=0;n<t.length;n++)delete this.files[t[n].name];return this},generate:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},generateInternalStream:function(e){var t,r={};try{if((r=u.extend(e||{},{streamFiles:!1,compression:"STORE",compressionOptions:null,type:"",platform:"DOS",comment:null,mimeType:"application/zip",encodeFileName:i.utf8encode})).type=r.type.toLowerCase(),r.compression=r.compression.toUpperCase(),"binarystring"===r.type&&(r.type="string"),!r.type)throw new Error("No output type specified.");u.checkSupport(r.type),"darwin"!==r.platform&&"freebsd"!==r.platform&&"linux"!==r.platform&&"sunos"!==r.platform||(r.platform="UNIX"),"win32"===r.platform&&(r.platform="DOS");var n=r.comment||this.comment||"";t=o.generateWorker(this,r,n)}catch(e){(t=new l("error")).error(e)}return new a(t,r.type||"string",r.mimeType)},generateAsync:function(e,t){return this.generateInternalStream(e).accumulate(t)},generateNodeStream:function(e,t){return(e=e||{}).type||(e.type="nodebuffer"),this.generateInternalStream(e).toNodejsStream(t)}};t.exports=n},{"./compressedObject":2,"./defaults":5,"./generate":9,"./nodejs/NodejsStreamInputAdapter":12,"./nodejsUtils":14,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31,"./utils":32,"./zipObject":35}],16:[function(e,t,r){"use strict";t.exports=e("stream")},{stream:void 0}],17:[function(e,t,r){"use strict";var n=e("./DataReader");function i(e){n.call(this,e);for(var t=0;t<this.data.length;t++)e[t]=255&e[t]}e("../utils").inherits(i,n),i.prototype.byteAt=function(e){return this.data[this.zero+e]},i.prototype.lastIndexOfSignature=function(e){for(var t=e.charCodeAt(0),r=e.charCodeAt(1),n=e.charCodeAt(2),i=e.charCodeAt(3),s=this.length-4;0<=s;--s)if(this.data[s]===t&&this.data[s+1]===r&&this.data[s+2]===n&&this.data[s+3]===i)return s-this.zero;return-1},i.prototype.readAndCheckSignature=function(e){var t=e.charCodeAt(0),r=e.charCodeAt(1),n=e.charCodeAt(2),i=e.charCodeAt(3),s=this.readData(4);return t===s[0]&&r===s[1]&&n===s[2]&&i===s[3]},i.prototype.readData=function(e){if(this.checkOffset(e),0===e)return[];var t=this.data.slice(this.zero+this.index,this.zero+this.index+e);return this.index+=e,t},t.exports=i},{"../utils":32,"./DataReader":18}],18:[function(e,t,r){"use strict";var n=e("../utils");function i(e){this.data=e,this.length=e.length,this.index=0,this.zero=0}i.prototype={checkOffset:function(e){this.checkIndex(this.index+e)},checkIndex:function(e){if(this.length<this.zero+e||e<0)throw new Error("End of data reached (data length = "+this.length+", asked index = "+e+"). Corrupted zip ?")},setIndex:function(e){this.checkIndex(e),this.index=e},skip:function(e){this.setIndex(this.index+e)},byteAt:function(){},readInt:function(e){var t,r=0;for(this.checkOffset(e),t=this.index+e-1;t>=this.index;t--)r=(r<<8)+this.byteAt(t);return this.index+=e,r},readString:function(e){return n.transformTo("string",this.readData(e))},readData:function(){},lastIndexOfSignature:function(){},readAndCheckSignature:function(){},readDate:function(){var e=this.readInt(4);return new Date(Date.UTC(1980+(e>>25&127),(e>>21&15)-1,e>>16&31,e>>11&31,e>>5&63,(31&e)<<1))}},t.exports=i},{"../utils":32}],19:[function(e,t,r){"use strict";var n=e("./Uint8ArrayReader");function i(e){n.call(this,e)}e("../utils").inherits(i,n),i.prototype.readData=function(e){this.checkOffset(e);var t=this.data.slice(this.zero+this.index,this.zero+this.index+e);return this.index+=e,t},t.exports=i},{"../utils":32,"./Uint8ArrayReader":21}],20:[function(e,t,r){"use strict";var n=e("./DataReader");function i(e){n.call(this,e)}e("../utils").inherits(i,n),i.prototype.byteAt=function(e){return this.data.charCodeAt(this.zero+e)},i.prototype.lastIndexOfSignature=function(e){return this.data.lastIndexOf(e)-this.zero},i.prototype.readAndCheckSignature=function(e){return e===this.readData(4)},i.prototype.readData=function(e){this.checkOffset(e);var t=this.data.slice(this.zero+this.index,this.zero+this.index+e);return this.index+=e,t},t.exports=i},{"../utils":32,"./DataReader":18}],21:[function(e,t,r){"use strict";var n=e("./ArrayReader");function i(e){n.call(this,e)}e("../utils").inherits(i,n),i.prototype.readData=function(e){if(this.checkOffset(e),0===e)return new Uint8Array(0);var t=this.data.subarray(this.zero+this.index,this.zero+this.index+e);return this.index+=e,t},t.exports=i},{"../utils":32,"./ArrayReader":17}],22:[function(e,t,r){"use strict";var n=e("../utils"),i=e("../support"),s=e("./ArrayReader"),a=e("./StringReader"),o=e("./NodeBufferReader"),h=e("./Uint8ArrayReader");t.exports=function(e){var t=n.getTypeOf(e);return n.checkSupport(t),"string"!==t||i.uint8array?"nodebuffer"===t?new o(e):i.uint8array?new h(n.transformTo("uint8array",e)):new s(n.transformTo("array",e)):new a(e)}},{"../support":30,"../utils":32,"./ArrayReader":17,"./NodeBufferReader":19,"./StringReader":20,"./Uint8ArrayReader":21}],23:[function(e,t,r){"use strict";r.LOCAL_FILE_HEADER="PK",r.CENTRAL_FILE_HEADER="PK",r.CENTRAL_DIRECTORY_END="PK",r.ZIP64_CENTRAL_DIRECTORY_LOCATOR="PK",r.ZIP64_CENTRAL_DIRECTORY_END="PK",r.DATA_DESCRIPTOR="PK\b"},{}],24:[function(e,t,r){"use strict";var n=e("./GenericWorker"),i=e("../utils");function s(e){n.call(this,"ConvertWorker to "+e),this.destType=e}i.inherits(s,n),s.prototype.processChunk=function(e){this.push({data:i.transformTo(this.destType,e.data),meta:e.meta})},t.exports=s},{"../utils":32,"./GenericWorker":28}],25:[function(e,t,r){"use strict";var n=e("./GenericWorker"),i=e("../crc32");function s(){n.call(this,"Crc32Probe"),this.withStreamInfo("crc32",0)}e("../utils").inherits(s,n),s.prototype.processChunk=function(e){this.streamInfo.crc32=i(e.data,this.streamInfo.crc32||0),this.push(e)},t.exports=s},{"../crc32":4,"../utils":32,"./GenericWorker":28}],26:[function(e,t,r){"use strict";var n=e("../utils"),i=e("./GenericWorker");function s(e){i.call(this,"DataLengthProbe for "+e),this.propName=e,this.withStreamInfo(e,0)}n.inherits(s,i),s.prototype.processChunk=function(e){if(e){var t=this.streamInfo[this.propName]||0;this.streamInfo[this.propName]=t+e.data.length}i.prototype.processChunk.call(this,e)},t.exports=s},{"../utils":32,"./GenericWorker":28}],27:[function(e,t,r){"use strict";var n=e("../utils"),i=e("./GenericWorker");function s(e){i.call(this,"DataWorker");var t=this;this.dataIsReady=!1,this.index=0,this.max=0,this.data=null,this.type="",this._tickScheduled=!1,e.then(function(e){t.dataIsReady=!0,t.data=e,t.max=e&&e.length||0,t.type=n.getTypeOf(e),t.isPaused||t._tickAndRepeat()},function(e){t.error(e)})}n.inherits(s,i),s.prototype.cleanUp=function(){i.prototype.cleanUp.call(this),this.data=null},s.prototype.resume=function(){return!!i.prototype.resume.call(this)&&(!this._tickScheduled&&this.dataIsReady&&(this._tickScheduled=!0,n.delay(this._tickAndRepeat,[],this)),!0)},s.prototype._tickAndRepeat=function(){this._tickScheduled=!1,this.isPaused||this.isFinished||(this._tick(),this.isFinished||(n.delay(this._tickAndRepeat,[],this),this._tickScheduled=!0))},s.prototype._tick=function(){if(this.isPaused||this.isFinished)return!1;var e=null,t=Math.min(this.max,this.index+16384);if(this.index>=this.max)return this.end();switch(this.type){case"string":e=this.data.substring(this.index,t);break;case"uint8array":e=this.data.subarray(this.index,t);break;case"array":case"nodebuffer":e=this.data.slice(this.index,t)}return this.index=t,this.push({data:e,meta:{percent:this.max?this.index/this.max*100:0}})},t.exports=s},{"../utils":32,"./GenericWorker":28}],28:[function(e,t,r){"use strict";function n(e){this.name=e||"default",this.streamInfo={},this.generatedError=null,this.extraStreamInfo={},this.isPaused=!0,this.isFinished=!1,this.isLocked=!1,this._listeners={data:[],end:[],error:[]},this.previous=null}n.prototype={push:function(e){this.emit("data",e)},end:function(){if(this.isFinished)return!1;this.flush();try{this.emit("end"),this.cleanUp(),this.isFinished=!0}catch(e){this.emit("error",e)}return!0},error:function(e){return!this.isFinished&&(this.isPaused?this.generatedError=e:(this.isFinished=!0,this.emit("error",e),this.previous&&this.previous.error(e),this.cleanUp()),!0)},on:function(e,t){return this._listeners[e].push(t),this},cleanUp:function(){this.streamInfo=this.generatedError=this.extraStreamInfo=null,this._listeners=[]},emit:function(e,t){if(this._listeners[e])for(var r=0;r<this._listeners[e].length;r++)this._listeners[e][r].call(this,t)},pipe:function(e){return e.registerPrevious(this)},registerPrevious:function(e){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.streamInfo=e.streamInfo,this.mergeStreamInfo(),this.previous=e;var t=this;return e.on("data",function(e){t.processChunk(e)}),e.on("end",function(){t.end()}),e.on("error",function(e){t.error(e)}),this},pause:function(){return!this.isPaused&&!this.isFinished&&(this.isPaused=!0,this.previous&&this.previous.pause(),!0)},resume:function(){if(!this.isPaused||this.isFinished)return!1;var e=this.isPaused=!1;return this.generatedError&&(this.error(this.generatedError),e=!0),this.previous&&this.previous.resume(),!e},flush:function(){},processChunk:function(e){this.push(e)},withStreamInfo:function(e,t){return this.extraStreamInfo[e]=t,this.mergeStreamInfo(),this},mergeStreamInfo:function(){for(var e in this.extraStreamInfo)Object.prototype.hasOwnProperty.call(this.extraStreamInfo,e)&&(this.streamInfo[e]=this.extraStreamInfo[e])},lock:function(){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.isLocked=!0,this.previous&&this.previous.lock()},toString:function(){var e="Worker "+this.name;return this.previous?this.previous+" -> "+e:e}},t.exports=n},{}],29:[function(e,t,r){"use strict";var h=e("../utils"),i=e("./ConvertWorker"),s=e("./GenericWorker"),u=e("../base64"),n=e("../support"),a=e("../external"),o=null;if(n.nodestream)try{o=e("../nodejs/NodejsStreamOutputAdapter")}catch(e){}function l(e,o){return new a.Promise(function(t,r){var n=[],i=e._internalType,s=e._outputType,a=e._mimeType;e.on("data",function(e,t){n.push(e),o&&o(t)}).on("error",function(e){n=[],r(e)}).on("end",function(){try{var e=function(e,t,r){switch(e){case"blob":return h.newBlob(h.transformTo("arraybuffer",t),r);case"base64":return u.encode(t);default:return h.transformTo(e,t)}}(s,function(e,t){var r,n=0,i=null,s=0;for(r=0;r<t.length;r++)s+=t[r].length;switch(e){case"string":return t.join("");case"array":return Array.prototype.concat.apply([],t);case"uint8array":for(i=new Uint8Array(s),r=0;r<t.length;r++)i.set(t[r],n),n+=t[r].length;return i;case"nodebuffer":return Buffer.concat(t);default:throw new Error("concat : unsupported type '"+e+"'")}}(i,n),a);t(e)}catch(e){r(e)}n=[]}).resume()})}function f(e,t,r){var n=t;switch(t){case"blob":case"arraybuffer":n="uint8array";break;case"base64":n="string"}try{this._internalType=n,this._outputType=t,this._mimeType=r,h.checkSupport(n),this._worker=e.pipe(new i(n)),e.lock()}catch(e){this._worker=new s("error"),this._worker.error(e)}}f.prototype={accumulate:function(e){return l(this,e)},on:function(e,t){var r=this;return"data"===e?this._worker.on(e,function(e){t.call(r,e.data,e.meta)}):this._worker.on(e,function(){h.delay(t,arguments,r)}),this},resume:function(){return h.delay(this._worker.resume,[],this._worker),this},pause:function(){return this._worker.pause(),this},toNodejsStream:function(e){if(h.checkSupport("nodestream"),"nodebuffer"!==this._outputType)throw new Error(this._outputType+" is not supported by this method");return new o(this,{objectMode:"nodebuffer"!==this._outputType},e)}},t.exports=f},{"../base64":1,"../external":6,"../nodejs/NodejsStreamOutputAdapter":13,"../support":30,"../utils":32,"./ConvertWorker":24,"./GenericWorker":28}],30:[function(e,t,r){"use strict";if(r.base64=!0,r.array=!0,r.string=!0,r.arraybuffer="undefined"!=typeof ArrayBuffer&&"undefined"!=typeof Uint8Array,r.nodebuffer="undefined"!=typeof Buffer,r.uint8array="undefined"!=typeof Uint8Array,"undefined"==typeof ArrayBuffer)r.blob=!1;else{var n=new ArrayBuffer(0);try{r.blob=0===new Blob([n],{type:"application/zip"}).size}catch(e){try{var i=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);i.append(n),r.blob=0===i.getBlob("application/zip").size}catch(e){r.blob=!1}}}try{r.nodestream=!!e("readable-stream").Readable}catch(e){r.nodestream=!1}},{"readable-stream":16}],31:[function(e,t,s){"use strict";for(var o=e("./utils"),h=e("./support"),r=e("./nodejsUtils"),n=e("./stream/GenericWorker"),u=new Array(256),i=0;i<256;i++)u[i]=252<=i?6:248<=i?5:240<=i?4:224<=i?3:192<=i?2:1;u[254]=u[254]=1;function a(){n.call(this,"utf-8 decode"),this.leftOver=null}function l(){n.call(this,"utf-8 encode")}s.utf8encode=function(e){return h.nodebuffer?r.newBufferFrom(e,"utf-8"):function(e){var t,r,n,i,s,a=e.length,o=0;for(i=0;i<a;i++)55296==(64512&(r=e.charCodeAt(i)))&&i+1<a&&56320==(64512&(n=e.charCodeAt(i+1)))&&(r=65536+(r-55296<<10)+(n-56320),i++),o+=r<128?1:r<2048?2:r<65536?3:4;for(t=h.uint8array?new Uint8Array(o):new Array(o),i=s=0;s<o;i++)55296==(64512&(r=e.charCodeAt(i)))&&i+1<a&&56320==(64512&(n=e.charCodeAt(i+1)))&&(r=65536+(r-55296<<10)+(n-56320),i++),r<128?t[s++]=r:(r<2048?t[s++]=192|r>>>6:(r<65536?t[s++]=224|r>>>12:(t[s++]=240|r>>>18,t[s++]=128|r>>>12&63),t[s++]=128|r>>>6&63),t[s++]=128|63&r);return t}(e)},s.utf8decode=function(e){return h.nodebuffer?o.transformTo("nodebuffer",e).toString("utf-8"):function(e){var t,r,n,i,s=e.length,a=new Array(2*s);for(t=r=0;t<s;)if((n=e[t++])<128)a[r++]=n;else if(4<(i=u[n]))a[r++]=65533,t+=i-1;else{for(n&=2===i?31:3===i?15:7;1<i&&t<s;)n=n<<6|63&e[t++],i--;1<i?a[r++]=65533:n<65536?a[r++]=n:(n-=65536,a[r++]=55296|n>>10&1023,a[r++]=56320|1023&n)}return a.length!==r&&(a.subarray?a=a.subarray(0,r):a.length=r),o.applyFromCharCode(a)}(e=o.transformTo(h.uint8array?"uint8array":"array",e))},o.inherits(a,n),a.prototype.processChunk=function(e){var t=o.transformTo(h.uint8array?"uint8array":"array",e.data);if(this.leftOver&&this.leftOver.length){if(h.uint8array){var r=t;(t=new Uint8Array(r.length+this.leftOver.length)).set(this.leftOver,0),t.set(r,this.leftOver.length)}else t=this.leftOver.concat(t);this.leftOver=null}var n=function(e,t){var r;for((t=t||e.length)>e.length&&(t=e.length),r=t-1;0<=r&&128==(192&e[r]);)r--;return r<0?t:0===r?t:r+u[e[r]]>t?r:t}(t),i=t;n!==t.length&&(h.uint8array?(i=t.subarray(0,n),this.leftOver=t.subarray(n,t.length)):(i=t.slice(0,n),this.leftOver=t.slice(n,t.length))),this.push({data:s.utf8decode(i),meta:e.meta})},a.prototype.flush=function(){this.leftOver&&this.leftOver.length&&(this.push({data:s.utf8decode(this.leftOver),meta:{}}),this.leftOver=null)},s.Utf8DecodeWorker=a,o.inherits(l,n),l.prototype.processChunk=function(e){this.push({data:s.utf8encode(e.data),meta:e.meta})},s.Utf8EncodeWorker=l},{"./nodejsUtils":14,"./stream/GenericWorker":28,"./support":30,"./utils":32}],32:[function(e,t,a){"use strict";var o=e("./support"),h=e("./base64"),r=e("./nodejsUtils"),u=e("./external");function n(e){return e}function l(e,t){for(var r=0;r<e.length;++r)t[r]=255&e.charCodeAt(r);return t}e("setimmediate"),a.newBlob=function(t,r){a.checkSupport("blob");try{return new Blob([t],{type:r})}catch(e){try{var n=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);return n.append(t),n.getBlob(r)}catch(e){throw new Error("Bug : can't construct the Blob.")}}};var i={stringifyByChunk:function(e,t,r){var n=[],i=0,s=e.length;if(s<=r)return String.fromCharCode.apply(null,e);for(;i<s;)"array"===t||"nodebuffer"===t?n.push(String.fromCharCode.apply(null,e.slice(i,Math.min(i+r,s)))):n.push(String.fromCharCode.apply(null,e.subarray(i,Math.min(i+r,s)))),i+=r;return n.join("")},stringifyByChar:function(e){for(var t="",r=0;r<e.length;r++)t+=String.fromCharCode(e[r]);return t},applyCanBeUsed:{uint8array:function(){try{return o.uint8array&&1===String.fromCharCode.apply(null,new Uint8Array(1)).length}catch(e){return!1}}(),nodebuffer:function(){try{return o.nodebuffer&&1===String.fromCharCode.apply(null,r.allocBuffer(1)).length}catch(e){return!1}}()}};function s(e){var t=65536,r=a.getTypeOf(e),n=!0;if("uint8array"===r?n=i.applyCanBeUsed.uint8array:"nodebuffer"===r&&(n=i.applyCanBeUsed.nodebuffer),n)for(;1<t;)try{return i.stringifyByChunk(e,r,t)}catch(e){t=Math.floor(t/2)}return i.stringifyByChar(e)}function f(e,t){for(var r=0;r<e.length;r++)t[r]=e[r];return t}a.applyFromCharCode=s;var c={};c.string={string:n,array:function(e){return l(e,new Array(e.length))},arraybuffer:function(e){return c.string.uint8array(e).buffer},uint8array:function(e){return l(e,new Uint8Array(e.length))},nodebuffer:function(e){return l(e,r.allocBuffer(e.length))}},c.array={string:s,array:n,arraybuffer:function(e){return new Uint8Array(e).buffer},uint8array:function(e){return new Uint8Array(e)},nodebuffer:function(e){return r.newBufferFrom(e)}},c.arraybuffer={string:function(e){return s(new Uint8Array(e))},array:function(e){return f(new Uint8Array(e),new Array(e.byteLength))},arraybuffer:n,uint8array:function(e){return new Uint8Array(e)},nodebuffer:function(e){return r.newBufferFrom(new Uint8Array(e))}},c.uint8array={string:s,array:function(e){return f(e,new Array(e.length))},arraybuffer:function(e){return e.buffer},uint8array:n,nodebuffer:function(e){return r.newBufferFrom(e)}},c.nodebuffer={string:s,array:function(e){return f(e,new Array(e.length))},arraybuffer:function(e){return c.nodebuffer.uint8array(e).buffer},uint8array:function(e){return f(e,new Uint8Array(e.length))},nodebuffer:n},a.transformTo=function(e,t){if(t=t||"",!e)return t;a.checkSupport(e);var r=a.getTypeOf(t);return c[r][e](t)},a.resolve=function(e){for(var t=e.split("/"),r=[],n=0;n<t.length;n++){var i=t[n];"."===i||""===i&&0!==n&&n!==t.length-1||(".."===i?r.pop():r.push(i))}return r.join("/")},a.getTypeOf=function(e){return"string"==typeof e?"string":"[object Array]"===Object.prototype.toString.call(e)?"array":o.nodebuffer&&r.isBuffer(e)?"nodebuffer":o.uint8array&&e instanceof Uint8Array?"uint8array":o.arraybuffer&&e instanceof ArrayBuffer?"arraybuffer":void 0},a.checkSupport=function(e){if(!o[e.toLowerCase()])throw new Error(e+" is not supported by this platform")},a.MAX_VALUE_16BITS=65535,a.MAX_VALUE_32BITS=-1,a.pretty=function(e){var t,r,n="";for(r=0;r<(e||"").length;r++)n+="\\x"+((t=e.charCodeAt(r))<16?"0":"")+t.toString(16).toUpperCase();return n},a.delay=function(e,t,r){setImmediate(function(){e.apply(r||null,t||[])})},a.inherits=function(e,t){function r(){}r.prototype=t.prototype,e.prototype=new r},a.extend=function(){var e,t,r={};for(e=0;e<arguments.length;e++)for(t in arguments[e])Object.prototype.hasOwnProperty.call(arguments[e],t)&&void 0===r[t]&&(r[t]=arguments[e][t]);return r},a.prepareContent=function(r,e,n,i,s){return u.Promise.resolve(e).then(function(n){return o.blob&&(n instanceof Blob||-1!==["[object File]","[object Blob]"].indexOf(Object.prototype.toString.call(n)))&&"undefined"!=typeof FileReader?new u.Promise(function(t,r){var e=new FileReader;e.onload=function(e){t(e.target.result)},e.onerror=function(e){r(e.target.error)},e.readAsArrayBuffer(n)}):n}).then(function(e){var t=a.getTypeOf(e);return t?("arraybuffer"===t?e=a.transformTo("uint8array",e):"string"===t&&(s?e=h.decode(e):n&&!0!==i&&(e=function(e){return l(e,o.uint8array?new Uint8Array(e.length):new Array(e.length))}(e))),e):u.Promise.reject(new Error("Can't read the data of '"+r+"'. Is it in a supported JavaScript type (String, Blob, ArrayBuffer, etc) ?"))})}},{"./base64":1,"./external":6,"./nodejsUtils":14,"./support":30,setimmediate:54}],33:[function(e,t,r){"use strict";var n=e("./reader/readerFor"),i=e("./utils"),s=e("./signature"),a=e("./zipEntry"),o=e("./support");function h(e){this.files=[],this.loadOptions=e}h.prototype={checkSignature:function(e){if(!this.reader.readAndCheckSignature(e)){this.reader.index-=4;var t=this.reader.readString(4);throw new Error("Corrupted zip or bug: unexpected signature ("+i.pretty(t)+", expected "+i.pretty(e)+")")}},isSignature:function(e,t){var r=this.reader.index;this.reader.setIndex(e);var n=this.reader.readString(4)===t;return this.reader.setIndex(r),n},readBlockEndOfCentral:function(){this.diskNumber=this.reader.readInt(2),this.diskWithCentralDirStart=this.reader.readInt(2),this.centralDirRecordsOnThisDisk=this.reader.readInt(2),this.centralDirRecords=this.reader.readInt(2),this.centralDirSize=this.reader.readInt(4),this.centralDirOffset=this.reader.readInt(4),this.zipCommentLength=this.reader.readInt(2);var e=this.reader.readData(this.zipCommentLength),t=o.uint8array?"uint8array":"array",r=i.transformTo(t,e);this.zipComment=this.loadOptions.decodeFileName(r)},readBlockZip64EndOfCentral:function(){this.zip64EndOfCentralSize=this.reader.readInt(8),this.reader.skip(4),this.diskNumber=this.reader.readInt(4),this.diskWithCentralDirStart=this.reader.readInt(4),this.centralDirRecordsOnThisDisk=this.reader.readInt(8),this.centralDirRecords=this.reader.readInt(8),this.centralDirSize=this.reader.readInt(8),this.centralDirOffset=this.reader.readInt(8),this.zip64ExtensibleData={};for(var e,t,r,n=this.zip64EndOfCentralSize-44;0<n;)e=this.reader.readInt(2),t=this.reader.readInt(4),r=this.reader.readData(t),this.zip64ExtensibleData[e]={id:e,length:t,value:r}},readBlockZip64EndOfCentralLocator:function(){if(this.diskWithZip64CentralDirStart=this.reader.readInt(4),this.relativeOffsetEndOfZip64CentralDir=this.reader.readInt(8),this.disksCount=this.reader.readInt(4),1<this.disksCount)throw new Error("Multi-volumes zip are not supported")},readLocalFiles:function(){var e,t;for(e=0;e<this.files.length;e++)t=this.files[e],this.reader.setIndex(t.localHeaderOffset),this.checkSignature(s.LOCAL_FILE_HEADER),t.readLocalPart(this.reader),t.handleUTF8(),t.processAttributes()},readCentralDir:function(){var e;for(this.reader.setIndex(this.centralDirOffset);this.reader.readAndCheckSignature(s.CENTRAL_FILE_HEADER);)(e=new a({zip64:this.zip64},this.loadOptions)).readCentralPart(this.reader),this.files.push(e);if(this.centralDirRecords!==this.files.length&&0!==this.centralDirRecords&&0===this.files.length)throw new Error("Corrupted zip or bug: expected "+this.centralDirRecords+" records in central dir, got "+this.files.length)},readEndOfCentral:function(){var e=this.reader.lastIndexOfSignature(s.CENTRAL_DIRECTORY_END);if(e<0)throw!this.isSignature(0,s.LOCAL_FILE_HEADER)?new Error("Can't find end of central directory : is this a zip file ? If it is, see https://stuk.github.io/jszip/documentation/howto/read_zip.html"):new Error("Corrupted zip: can't find end of central directory");this.reader.setIndex(e);var t=e;if(this.checkSignature(s.CENTRAL_DIRECTORY_END),this.readBlockEndOfCentral(),this.diskNumber===i.MAX_VALUE_16BITS||this.diskWithCentralDirStart===i.MAX_VALUE_16BITS||this.centralDirRecordsOnThisDisk===i.MAX_VALUE_16BITS||this.centralDirRecords===i.MAX_VALUE_16BITS||this.centralDirSize===i.MAX_VALUE_32BITS||this.centralDirOffset===i.MAX_VALUE_32BITS){if(this.zip64=!0,(e=this.reader.lastIndexOfSignature(s.ZIP64_CENTRAL_DIRECTORY_LOCATOR))<0)throw new Error("Corrupted zip: can't find the ZIP64 end of central directory locator");if(this.reader.setIndex(e),this.checkSignature(s.ZIP64_CENTRAL_DIRECTORY_LOCATOR),this.readBlockZip64EndOfCentralLocator(),!this.isSignature(this.relativeOffsetEndOfZip64CentralDir,s.ZIP64_CENTRAL_DIRECTORY_END)&&(this.relativeOffsetEndOfZip64CentralDir=this.reader.lastIndexOfSignature(s.ZIP64_CENTRAL_DIRECTORY_END),this.relativeOffsetEndOfZip64CentralDir<0))throw new Error("Corrupted zip: can't find the ZIP64 end of central directory");this.reader.setIndex(this.relativeOffsetEndOfZip64CentralDir),this.checkSignature(s.ZIP64_CENTRAL_DIRECTORY_END),this.readBlockZip64EndOfCentral()}var r=this.centralDirOffset+this.centralDirSize;this.zip64&&(r+=20,r+=12+this.zip64EndOfCentralSize);var n=t-r;if(0<n)this.isSignature(t,s.CENTRAL_FILE_HEADER)||(this.reader.zero=n);else if(n<0)throw new Error("Corrupted zip: missing "+Math.abs(n)+" bytes.")},prepareReader:function(e){this.reader=n(e)},load:function(e){this.prepareReader(e),this.readEndOfCentral(),this.readCentralDir(),this.readLocalFiles()}},t.exports=h},{"./reader/readerFor":22,"./signature":23,"./support":30,"./utils":32,"./zipEntry":34}],34:[function(e,t,r){"use strict";var n=e("./reader/readerFor"),s=e("./utils"),i=e("./compressedObject"),a=e("./crc32"),o=e("./utf8"),h=e("./compressions"),u=e("./support");function l(e,t){this.options=e,this.loadOptions=t}l.prototype={isEncrypted:function(){return 1==(1&this.bitFlag)},useUTF8:function(){return 2048==(2048&this.bitFlag)},readLocalPart:function(e){var t,r;if(e.skip(22),this.fileNameLength=e.readInt(2),r=e.readInt(2),this.fileName=e.readData(this.fileNameLength),e.skip(r),-1===this.compressedSize||-1===this.uncompressedSize)throw new Error("Bug or corrupted zip : didn't get enough information from the central directory (compressedSize === -1 || uncompressedSize === -1)");if(null===(t=function(e){for(var t in h)if(Object.prototype.hasOwnProperty.call(h,t)&&h[t].magic===e)return h[t];return null}(this.compressionMethod)))throw new Error("Corrupted zip : compression "+s.pretty(this.compressionMethod)+" unknown (inner file : "+s.transformTo("string",this.fileName)+")");this.decompressed=new i(this.compressedSize,this.uncompressedSize,this.crc32,t,e.readData(this.compressedSize))},readCentralPart:function(e){this.versionMadeBy=e.readInt(2),e.skip(2),this.bitFlag=e.readInt(2),this.compressionMethod=e.readString(2),this.date=e.readDate(),this.crc32=e.readInt(4),this.compressedSize=e.readInt(4),this.uncompressedSize=e.readInt(4);var t=e.readInt(2);if(this.extraFieldsLength=e.readInt(2),this.fileCommentLength=e.readInt(2),this.diskNumberStart=e.readInt(2),this.internalFileAttributes=e.readInt(2),this.externalFileAttributes=e.readInt(4),this.localHeaderOffset=e.readInt(4),this.isEncrypted())throw new Error("Encrypted zip are not supported");e.skip(t),this.readExtraFields(e),this.parseZIP64ExtraField(e),this.fileComment=e.readData(this.fileCommentLength)},processAttributes:function(){this.unixPermissions=null,this.dosPermissions=null;var e=this.versionMadeBy>>8;this.dir=!!(16&this.externalFileAttributes),0==e&&(this.dosPermissions=63&this.externalFileAttributes),3==e&&(this.unixPermissions=this.externalFileAttributes>>16&65535),this.dir||"/"!==this.fileNameStr.slice(-1)||(this.dir=!0)},parseZIP64ExtraField:function(){if(this.extraFields[1]){var e=n(this.extraFields[1].value);this.uncompressedSize===s.MAX_VALUE_32BITS&&(this.uncompressedSize=e.readInt(8)),this.compressedSize===s.MAX_VALUE_32BITS&&(this.compressedSize=e.readInt(8)),this.localHeaderOffset===s.MAX_VALUE_32BITS&&(this.localHeaderOffset=e.readInt(8)),this.diskNumberStart===s.MAX_VALUE_32BITS&&(this.diskNumberStart=e.readInt(4))}},readExtraFields:function(e){var t,r,n,i=e.index+this.extraFieldsLength;for(this.extraFields||(this.extraFields={});e.index+4<i;)t=e.readInt(2),r=e.readInt(2),n=e.readData(r),this.extraFields[t]={id:t,length:r,value:n};e.setIndex(i)},handleUTF8:function(){var e=u.uint8array?"uint8array":"array";if(this.useUTF8())this.fileNameStr=o.utf8decode(this.fileName),this.fileCommentStr=o.utf8decode(this.fileComment);else{var t=this.findExtraFieldUnicodePath();if(null!==t)this.fileNameStr=t;else{var r=s.transformTo(e,this.fileName);this.fileNameStr=this.loadOptions.decodeFileName(r)}var n=this.findExtraFieldUnicodeComment();if(null!==n)this.fileCommentStr=n;else{var i=s.transformTo(e,this.fileComment);this.fileCommentStr=this.loadOptions.decodeFileName(i)}}},findExtraFieldUnicodePath:function(){var e=this.extraFields[28789];if(e){var t=n(e.value);return 1!==t.readInt(1)?null:a(this.fileName)!==t.readInt(4)?null:o.utf8decode(t.readData(e.length-5))}return null},findExtraFieldUnicodeComment:function(){var e=this.extraFields[25461];if(e){var t=n(e.value);return 1!==t.readInt(1)?null:a(this.fileComment)!==t.readInt(4)?null:o.utf8decode(t.readData(e.length-5))}return null}},t.exports=l},{"./compressedObject":2,"./compressions":3,"./crc32":4,"./reader/readerFor":22,"./support":30,"./utf8":31,"./utils":32}],35:[function(e,t,r){"use strict";function n(e,t,r){this.name=e,this.dir=r.dir,this.date=r.date,this.comment=r.comment,this.unixPermissions=r.unixPermissions,this.dosPermissions=r.dosPermissions,this._data=t,this._dataBinary=r.binary,this.options={compression:r.compression,compressionOptions:r.compressionOptions}}var s=e("./stream/StreamHelper"),i=e("./stream/DataWorker"),a=e("./utf8"),o=e("./compressedObject"),h=e("./stream/GenericWorker");n.prototype={internalStream:function(e){var t=null,r="string";try{if(!e)throw new Error("No output type specified.");var n="string"===(r=e.toLowerCase())||"text"===r;"binarystring"!==r&&"text"!==r||(r="string"),t=this._decompressWorker();var i=!this._dataBinary;i&&!n&&(t=t.pipe(new a.Utf8EncodeWorker)),!i&&n&&(t=t.pipe(new a.Utf8DecodeWorker))}catch(e){(t=new h("error")).error(e)}return new s(t,r,"")},async:function(e,t){return this.internalStream(e).accumulate(t)},nodeStream:function(e,t){return this.internalStream(e||"nodebuffer").toNodejsStream(t)},_compressWorker:function(e,t){if(this._data instanceof o&&this._data.compression.magic===e.magic)return this._data.getCompressedWorker();var r=this._decompressWorker();return this._dataBinary||(r=r.pipe(new a.Utf8EncodeWorker)),o.createWorkerFrom(r,e,t)},_decompressWorker:function(){return this._data instanceof o?this._data.getContentWorker():this._data instanceof h?this._data:new i(this._data)}};for(var u=["asText","asBinary","asNodeBuffer","asUint8Array","asArrayBuffer"],l=function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},f=0;f<u.length;f++)n.prototype[u[f]]=l;t.exports=n},{"./compressedObject":2,"./stream/DataWorker":27,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31}],36:[function(e,l,t){(function(t){"use strict";var r,n,e=t.MutationObserver||t.WebKitMutationObserver;if(e){var i=0,s=new e(u),a=t.document.createTextNode("");s.observe(a,{characterData:!0}),r=function(){a.data=i=++i%2}}else if(t.setImmediate||void 0===t.MessageChannel)r="document"in t&&"onreadystatechange"in t.document.createElement("script")?function(){var e=t.document.createElement("script");e.onreadystatechange=function(){u(),e.onreadystatechange=null,e.parentNode.removeChild(e),e=null},t.document.documentElement.appendChild(e)}:function(){setTimeout(u,0)};else{var o=new t.MessageChannel;o.port1.onmessage=u,r=function(){o.port2.postMessage(0)}}var h=[];function u(){var e,t;n=!0;for(var r=h.length;r;){for(t=h,h=[],e=-1;++e<r;)t[e]();r=h.length}n=!1}l.exports=function(e){1!==h.push(e)||n||r()}}).call(this,"undefined"!=typeof global?global:"undefined"!=typeof self?self:"undefined"!=typeof window?window:{})},{}],37:[function(e,t,r){"use strict";var i=e("immediate");function u(){}var l={},s=["REJECTED"],a=["FULFILLED"],n=["PENDING"];function o(e){if("function"!=typeof e)throw new TypeError("resolver must be a function");this.state=n,this.queue=[],this.outcome=void 0,e!==u&&d(this,e)}function h(e,t,r){this.promise=e,"function"==typeof t&&(this.onFulfilled=t,this.callFulfilled=this.otherCallFulfilled),"function"==typeof r&&(this.onRejected=r,this.callRejected=this.otherCallRejected)}function f(t,r,n){i(function(){var e;try{e=r(n)}catch(e){return l.reject(t,e)}e===t?l.reject(t,new TypeError("Cannot resolve promise with itself")):l.resolve(t,e)})}function c(e){var t=e&&e.then;if(e&&("object"==typeof e||"function"==typeof e)&&"function"==typeof t)return function(){t.apply(e,arguments)}}function d(t,e){var r=!1;function n(e){r||(r=!0,l.reject(t,e))}function i(e){r||(r=!0,l.resolve(t,e))}var s=p(function(){e(i,n)});"error"===s.status&&n(s.value)}function p(e,t){var r={};try{r.value=e(t),r.status="success"}catch(e){r.status="error",r.value=e}return r}(t.exports=o).prototype.finally=function(t){if("function"!=typeof t)return this;var r=this.constructor;return this.then(function(e){return r.resolve(t()).then(function(){return e})},function(e){return r.resolve(t()).then(function(){throw e})})},o.prototype.catch=function(e){return this.then(null,e)},o.prototype.then=function(e,t){if("function"!=typeof e&&this.state===a||"function"!=typeof t&&this.state===s)return this;var r=new this.constructor(u);this.state!==n?f(r,this.state===a?e:t,this.outcome):this.queue.push(new h(r,e,t));return r},h.prototype.callFulfilled=function(e){l.resolve(this.promise,e)},h.prototype.otherCallFulfilled=function(e){f(this.promise,this.onFulfilled,e)},h.prototype.callRejected=function(e){l.reject(this.promise,e)},h.prototype.otherCallRejected=function(e){f(this.promise,this.onRejected,e)},l.resolve=function(e,t){var r=p(c,t);if("error"===r.status)return l.reject(e,r.value);var n=r.value;if(n)d(e,n);else{e.state=a,e.outcome=t;for(var i=-1,s=e.queue.length;++i<s;)e.queue[i].callFulfilled(t)}return e},l.reject=function(e,t){e.state=s,e.outcome=t;for(var r=-1,n=e.queue.length;++r<n;)e.queue[r].callRejected(t);return e},o.resolve=function(e){if(e instanceof this)return e;return l.resolve(new this(u),e)},o.reject=function(e){var t=new this(u);return l.reject(t,e)},o.all=function(e){var r=this;if("[object Array]"!==Object.prototype.toString.call(e))return this.reject(new TypeError("must be an array"));var n=e.length,i=!1;if(!n)return this.resolve([]);var s=new Array(n),a=0,t=-1,o=new this(u);for(;++t<n;)h(e[t],t);return o;function h(e,t){r.resolve(e).then(function(e){s[t]=e,++a!==n||i||(i=!0,l.resolve(o,s))},function(e){i||(i=!0,l.reject(o,e))})}},o.race=function(e){var t=this;if("[object Array]"!==Object.prototype.toString.call(e))return this.reject(new TypeError("must be an array"));var r=e.length,n=!1;if(!r)return this.resolve([]);var i=-1,s=new this(u);for(;++i<r;)a=e[i],t.resolve(a).then(function(e){n||(n=!0,l.resolve(s,e))},function(e){n||(n=!0,l.reject(s,e))});var a;return s}},{immediate:36}],38:[function(e,t,r){"use strict";var n={};(0,e("./lib/utils/common").assign)(n,e("./lib/deflate"),e("./lib/inflate"),e("./lib/zlib/constants")),t.exports=n},{"./lib/deflate":39,"./lib/inflate":40,"./lib/utils/common":41,"./lib/zlib/constants":44}],39:[function(e,t,r){"use strict";var a=e("./zlib/deflate"),o=e("./utils/common"),h=e("./utils/strings"),i=e("./zlib/messages"),s=e("./zlib/zstream"),u=Object.prototype.toString,l=0,f=-1,c=0,d=8;function p(e){if(!(this instanceof p))return new p(e);this.options=o.assign({level:f,method:d,chunkSize:16384,windowBits:15,memLevel:8,strategy:c,to:""},e||{});var t=this.options;t.raw&&0<t.windowBits?t.windowBits=-t.windowBits:t.gzip&&0<t.windowBits&&t.windowBits<16&&(t.windowBits+=16),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new s,this.strm.avail_out=0;var r=a.deflateInit2(this.strm,t.level,t.method,t.windowBits,t.memLevel,t.strategy);if(r!==l)throw new Error(i[r]);if(t.header&&a.deflateSetHeader(this.strm,t.header),t.dictionary){var n;if(n="string"==typeof t.dictionary?h.string2buf(t.dictionary):"[object ArrayBuffer]"===u.call(t.dictionary)?new Uint8Array(t.dictionary):t.dictionary,(r=a.deflateSetDictionary(this.strm,n))!==l)throw new Error(i[r]);this._dict_set=!0}}function n(e,t){var r=new p(t);if(r.push(e,!0),r.err)throw r.msg||i[r.err];return r.result}p.prototype.push=function(e,t){var r,n,i=this.strm,s=this.options.chunkSize;if(this.ended)return!1;n=t===~~t?t:!0===t?4:0,"string"==typeof e?i.input=h.string2buf(e):"[object ArrayBuffer]"===u.call(e)?i.input=new Uint8Array(e):i.input=e,i.next_in=0,i.avail_in=i.input.length;do{if(0===i.avail_out&&(i.output=new o.Buf8(s),i.next_out=0,i.avail_out=s),1!==(r=a.deflate(i,n))&&r!==l)return this.onEnd(r),!(this.ended=!0);0!==i.avail_out&&(0!==i.avail_in||4!==n&&2!==n)||("string"===this.options.to?this.onData(h.buf2binstring(o.shrinkBuf(i.output,i.next_out))):this.onData(o.shrinkBuf(i.output,i.next_out)))}while((0<i.avail_in||0===i.avail_out)&&1!==r);return 4===n?(r=a.deflateEnd(this.strm),this.onEnd(r),this.ended=!0,r===l):2!==n||(this.onEnd(l),!(i.avail_out=0))},p.prototype.onData=function(e){this.chunks.push(e)},p.prototype.onEnd=function(e){e===l&&("string"===this.options.to?this.result=this.chunks.join(""):this.result=o.flattenChunks(this.chunks)),this.chunks=[],this.err=e,this.msg=this.strm.msg},r.Deflate=p,r.deflate=n,r.deflateRaw=function(e,t){return(t=t||{}).raw=!0,n(e,t)},r.gzip=function(e,t){return(t=t||{}).gzip=!0,n(e,t)}},{"./utils/common":41,"./utils/strings":42,"./zlib/deflate":46,"./zlib/messages":51,"./zlib/zstream":53}],40:[function(e,t,r){"use strict";var c=e("./zlib/inflate"),d=e("./utils/common"),p=e("./utils/strings"),m=e("./zlib/constants"),n=e("./zlib/messages"),i=e("./zlib/zstream"),s=e("./zlib/gzheader"),_=Object.prototype.toString;function a(e){if(!(this instanceof a))return new a(e);this.options=d.assign({chunkSize:16384,windowBits:0,to:""},e||{});var t=this.options;t.raw&&0<=t.windowBits&&t.windowBits<16&&(t.windowBits=-t.windowBits,0===t.windowBits&&(t.windowBits=-15)),!(0<=t.windowBits&&t.windowBits<16)||e&&e.windowBits||(t.windowBits+=32),15<t.windowBits&&t.windowBits<48&&0==(15&t.windowBits)&&(t.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new i,this.strm.avail_out=0;var r=c.inflateInit2(this.strm,t.windowBits);if(r!==m.Z_OK)throw new Error(n[r]);this.header=new s,c.inflateGetHeader(this.strm,this.header)}function o(e,t){var r=new a(t);if(r.push(e,!0),r.err)throw r.msg||n[r.err];return r.result}a.prototype.push=function(e,t){var r,n,i,s,a,o,h=this.strm,u=this.options.chunkSize,l=this.options.dictionary,f=!1;if(this.ended)return!1;n=t===~~t?t:!0===t?m.Z_FINISH:m.Z_NO_FLUSH,"string"==typeof e?h.input=p.binstring2buf(e):"[object ArrayBuffer]"===_.call(e)?h.input=new Uint8Array(e):h.input=e,h.next_in=0,h.avail_in=h.input.length;do{if(0===h.avail_out&&(h.output=new d.Buf8(u),h.next_out=0,h.avail_out=u),(r=c.inflate(h,m.Z_NO_FLUSH))===m.Z_NEED_DICT&&l&&(o="string"==typeof l?p.string2buf(l):"[object ArrayBuffer]"===_.call(l)?new Uint8Array(l):l,r=c.inflateSetDictionary(this.strm,o)),r===m.Z_BUF_ERROR&&!0===f&&(r=m.Z_OK,f=!1),r!==m.Z_STREAM_END&&r!==m.Z_OK)return this.onEnd(r),!(this.ended=!0);h.next_out&&(0!==h.avail_out&&r!==m.Z_STREAM_END&&(0!==h.avail_in||n!==m.Z_FINISH&&n!==m.Z_SYNC_FLUSH)||("string"===this.options.to?(i=p.utf8border(h.output,h.next_out),s=h.next_out-i,a=p.buf2string(h.output,i),h.next_out=s,h.avail_out=u-s,s&&d.arraySet(h.output,h.output,i,s,0),this.onData(a)):this.onData(d.shrinkBuf(h.output,h.next_out)))),0===h.avail_in&&0===h.avail_out&&(f=!0)}while((0<h.avail_in||0===h.avail_out)&&r!==m.Z_STREAM_END);return r===m.Z_STREAM_END&&(n=m.Z_FINISH),n===m.Z_FINISH?(r=c.inflateEnd(this.strm),this.onEnd(r),this.ended=!0,r===m.Z_OK):n!==m.Z_SYNC_FLUSH||(this.onEnd(m.Z_OK),!(h.avail_out=0))},a.prototype.onData=function(e){this.chunks.push(e)},a.prototype.onEnd=function(e){e===m.Z_OK&&("string"===this.options.to?this.result=this.chunks.join(""):this.result=d.flattenChunks(this.chunks)),this.chunks=[],this.err=e,this.msg=this.strm.msg},r.Inflate=a,r.inflate=o,r.inflateRaw=function(e,t){return(t=t||{}).raw=!0,o(e,t)},r.ungzip=o},{"./utils/common":41,"./utils/strings":42,"./zlib/constants":44,"./zlib/gzheader":47,"./zlib/inflate":49,"./zlib/messages":51,"./zlib/zstream":53}],41:[function(e,t,r){"use strict";var n="undefined"!=typeof Uint8Array&&"undefined"!=typeof Uint16Array&&"undefined"!=typeof Int32Array;r.assign=function(e){for(var t=Array.prototype.slice.call(arguments,1);t.length;){var r=t.shift();if(r){if("object"!=typeof r)throw new TypeError(r+"must be non-object");for(var n in r)r.hasOwnProperty(n)&&(e[n]=r[n])}}return e},r.shrinkBuf=function(e,t){return e.length===t?e:e.subarray?e.subarray(0,t):(e.length=t,e)};var i={arraySet:function(e,t,r,n,i){if(t.subarray&&e.subarray)e.set(t.subarray(r,r+n),i);else for(var s=0;s<n;s++)e[i+s]=t[r+s]},flattenChunks:function(e){var t,r,n,i,s,a;for(t=n=0,r=e.length;t<r;t++)n+=e[t].length;for(a=new Uint8Array(n),t=i=0,r=e.length;t<r;t++)s=e[t],a.set(s,i),i+=s.length;return a}},s={arraySet:function(e,t,r,n,i){for(var s=0;s<n;s++)e[i+s]=t[r+s]},flattenChunks:function(e){return[].concat.apply([],e)}};r.setTyped=function(e){e?(r.Buf8=Uint8Array,r.Buf16=Uint16Array,r.Buf32=Int32Array,r.assign(r,i)):(r.Buf8=Array,r.Buf16=Array,r.Buf32=Array,r.assign(r,s))},r.setTyped(n)},{}],42:[function(e,t,r){"use strict";var h=e("./common"),i=!0,s=!0;try{String.fromCharCode.apply(null,[0])}catch(e){i=!1}try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(e){s=!1}for(var u=new h.Buf8(256),n=0;n<256;n++)u[n]=252<=n?6:248<=n?5:240<=n?4:224<=n?3:192<=n?2:1;function l(e,t){if(t<65537&&(e.subarray&&s||!e.subarray&&i))return String.fromCharCode.apply(null,h.shrinkBuf(e,t));for(var r="",n=0;n<t;n++)r+=String.fromCharCode(e[n]);return r}u[254]=u[254]=1,r.string2buf=function(e){var t,r,n,i,s,a=e.length,o=0;for(i=0;i<a;i++)55296==(64512&(r=e.charCodeAt(i)))&&i+1<a&&56320==(64512&(n=e.charCodeAt(i+1)))&&(r=65536+(r-55296<<10)+(n-56320),i++),o+=r<128?1:r<2048?2:r<65536?3:4;for(t=new h.Buf8(o),i=s=0;s<o;i++)55296==(64512&(r=e.charCodeAt(i)))&&i+1<a&&56320==(64512&(n=e.charCodeAt(i+1)))&&(r=65536+(r-55296<<10)+(n-56320),i++),r<128?t[s++]=r:(r<2048?t[s++]=192|r>>>6:(r<65536?t[s++]=224|r>>>12:(t[s++]=240|r>>>18,t[s++]=128|r>>>12&63),t[s++]=128|r>>>6&63),t[s++]=128|63&r);return t},r.buf2binstring=function(e){return l(e,e.length)},r.binstring2buf=function(e){for(var t=new h.Buf8(e.length),r=0,n=t.length;r<n;r++)t[r]=e.charCodeAt(r);return t},r.buf2string=function(e,t){var r,n,i,s,a=t||e.length,o=new Array(2*a);for(r=n=0;r<a;)if((i=e[r++])<128)o[n++]=i;else if(4<(s=u[i]))o[n++]=65533,r+=s-1;else{for(i&=2===s?31:3===s?15:7;1<s&&r<a;)i=i<<6|63&e[r++],s--;1<s?o[n++]=65533:i<65536?o[n++]=i:(i-=65536,o[n++]=55296|i>>10&1023,o[n++]=56320|1023&i)}return l(o,n)},r.utf8border=function(e,t){var r;for((t=t||e.length)>e.length&&(t=e.length),r=t-1;0<=r&&128==(192&e[r]);)r--;return r<0?t:0===r?t:r+u[e[r]]>t?r:t}},{"./common":41}],43:[function(e,t,r){"use strict";t.exports=function(e,t,r,n){for(var i=65535&e|0,s=e>>>16&65535|0,a=0;0!==r;){for(r-=a=2e3<r?2e3:r;s=s+(i=i+t[n++]|0)|0,--a;);i%=65521,s%=65521}return i|s<<16|0}},{}],44:[function(e,t,r){"use strict";t.exports={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8}},{}],45:[function(e,t,r){"use strict";var o=function(){for(var e,t=[],r=0;r<256;r++){e=r;for(var n=0;n<8;n++)e=1&e?3988292384^e>>>1:e>>>1;t[r]=e}return t}();t.exports=function(e,t,r,n){var i=o,s=n+r;e^=-1;for(var a=n;a<s;a++)e=e>>>8^i[255&(e^t[a])];return-1^e}},{}],46:[function(e,t,r){"use strict";var h,c=e("../utils/common"),u=e("./trees"),d=e("./adler32"),p=e("./crc32"),n=e("./messages"),l=0,f=4,m=0,_=-2,g=-1,b=4,i=2,v=8,y=9,s=286,a=30,o=19,w=2*s+1,k=15,x=3,S=258,z=S+x+1,C=42,E=113,A=1,I=2,O=3,B=4;function R(e,t){return e.msg=n[t],t}function T(e){return(e<<1)-(4<e?9:0)}function D(e){for(var t=e.length;0<=--t;)e[t]=0}function F(e){var t=e.state,r=t.pending;r>e.avail_out&&(r=e.avail_out),0!==r&&(c.arraySet(e.output,t.pending_buf,t.pending_out,r,e.next_out),e.next_out+=r,t.pending_out+=r,e.total_out+=r,e.avail_out-=r,t.pending-=r,0===t.pending&&(t.pending_out=0))}function N(e,t){u._tr_flush_block(e,0<=e.block_start?e.block_start:-1,e.strstart-e.block_start,t),e.block_start=e.strstart,F(e.strm)}function U(e,t){e.pending_buf[e.pending++]=t}function P(e,t){e.pending_buf[e.pending++]=t>>>8&255,e.pending_buf[e.pending++]=255&t}function L(e,t){var r,n,i=e.max_chain_length,s=e.strstart,a=e.prev_length,o=e.nice_match,h=e.strstart>e.w_size-z?e.strstart-(e.w_size-z):0,u=e.window,l=e.w_mask,f=e.prev,c=e.strstart+S,d=u[s+a-1],p=u[s+a];e.prev_length>=e.good_match&&(i>>=2),o>e.lookahead&&(o=e.lookahead);do{if(u[(r=t)+a]===p&&u[r+a-1]===d&&u[r]===u[s]&&u[++r]===u[s+1]){s+=2,r++;do{}while(u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&s<c);if(n=S-(c-s),s=c-S,a<n){if(e.match_start=t,o<=(a=n))break;d=u[s+a-1],p=u[s+a]}}}while((t=f[t&l])>h&&0!=--i);return a<=e.lookahead?a:e.lookahead}function j(e){var t,r,n,i,s,a,o,h,u,l,f=e.w_size;do{if(i=e.window_size-e.lookahead-e.strstart,e.strstart>=f+(f-z)){for(c.arraySet(e.window,e.window,f,f,0),e.match_start-=f,e.strstart-=f,e.block_start-=f,t=r=e.hash_size;n=e.head[--t],e.head[t]=f<=n?n-f:0,--r;);for(t=r=f;n=e.prev[--t],e.prev[t]=f<=n?n-f:0,--r;);i+=f}if(0===e.strm.avail_in)break;if(a=e.strm,o=e.window,h=e.strstart+e.lookahead,u=i,l=void 0,l=a.avail_in,u<l&&(l=u),r=0===l?0:(a.avail_in-=l,c.arraySet(o,a.input,a.next_in,l,h),1===a.state.wrap?a.adler=d(a.adler,o,l,h):2===a.state.wrap&&(a.adler=p(a.adler,o,l,h)),a.next_in+=l,a.total_in+=l,l),e.lookahead+=r,e.lookahead+e.insert>=x)for(s=e.strstart-e.insert,e.ins_h=e.window[s],e.ins_h=(e.ins_h<<e.hash_shift^e.window[s+1])&e.hash_mask;e.insert&&(e.ins_h=(e.ins_h<<e.hash_shift^e.window[s+x-1])&e.hash_mask,e.prev[s&e.w_mask]=e.head[e.ins_h],e.head[e.ins_h]=s,s++,e.insert--,!(e.lookahead+e.insert<x)););}while(e.lookahead<z&&0!==e.strm.avail_in)}function Z(e,t){for(var r,n;;){if(e.lookahead<z){if(j(e),e.lookahead<z&&t===l)return A;if(0===e.lookahead)break}if(r=0,e.lookahead>=x&&(e.ins_h=(e.ins_h<<e.hash_shift^e.window[e.strstart+x-1])&e.hash_mask,r=e.prev[e.strstart&e.w_mask]=e.head[e.ins_h],e.head[e.ins_h]=e.strstart),0!==r&&e.strstart-r<=e.w_size-z&&(e.match_length=L(e,r)),e.match_length>=x)if(n=u._tr_tally(e,e.strstart-e.match_start,e.match_length-x),e.lookahead-=e.match_length,e.match_length<=e.max_lazy_match&&e.lookahead>=x){for(e.match_length--;e.strstart++,e.ins_h=(e.ins_h<<e.hash_shift^e.window[e.strstart+x-1])&e.hash_mask,r=e.prev[e.strstart&e.w_mask]=e.head[e.ins_h],e.head[e.ins_h]=e.strstart,0!=--e.match_length;);e.strstart++}else e.strstart+=e.match_length,e.match_length=0,e.ins_h=e.window[e.strstart],e.ins_h=(e.ins_h<<e.hash_shift^e.window[e.strstart+1])&e.hash_mask;else n=u._tr_tally(e,0,e.window[e.strstart]),e.lookahead--,e.strstart++;if(n&&(N(e,!1),0===e.strm.avail_out))return A}return e.insert=e.strstart<x-1?e.strstart:x-1,t===f?(N(e,!0),0===e.strm.avail_out?O:B):e.last_lit&&(N(e,!1),0===e.strm.avail_out)?A:I}function W(e,t){for(var r,n,i;;){if(e.lookahead<z){if(j(e),e.lookahead<z&&t===l)return A;if(0===e.lookahead)break}if(r=0,e.lookahead>=x&&(e.ins_h=(e.ins_h<<e.hash_shift^e.window[e.strstart+x-1])&e.hash_mask,r=e.prev[e.strstart&e.w_mask]=e.head[e.ins_h],e.head[e.ins_h]=e.strstart),e.prev_length=e.match_length,e.prev_match=e.match_start,e.match_length=x-1,0!==r&&e.prev_length<e.max_lazy_match&&e.strstart-r<=e.w_size-z&&(e.match_length=L(e,r),e.match_length<=5&&(1===e.strategy||e.match_length===x&&4096<e.strstart-e.match_start)&&(e.match_length=x-1)),e.prev_length>=x&&e.match_length<=e.prev_length){for(i=e.strstart+e.lookahead-x,n=u._tr_tally(e,e.strstart-1-e.prev_match,e.prev_length-x),e.lookahead-=e.prev_length-1,e.prev_length-=2;++e.strstart<=i&&(e.ins_h=(e.ins_h<<e.hash_shift^e.window[e.strstart+x-1])&e.hash_mask,r=e.prev[e.strstart&e.w_mask]=e.head[e.ins_h],e.head[e.ins_h]=e.strstart),0!=--e.prev_length;);if(e.match_available=0,e.match_length=x-1,e.strstart++,n&&(N(e,!1),0===e.strm.avail_out))return A}else if(e.match_available){if((n=u._tr_tally(e,0,e.window[e.strstart-1]))&&N(e,!1),e.strstart++,e.lookahead--,0===e.strm.avail_out)return A}else e.match_available=1,e.strstart++,e.lookahead--}return e.match_available&&(n=u._tr_tally(e,0,e.window[e.strstart-1]),e.match_available=0),e.insert=e.strstart<x-1?e.strstart:x-1,t===f?(N(e,!0),0===e.strm.avail_out?O:B):e.last_lit&&(N(e,!1),0===e.strm.avail_out)?A:I}function M(e,t,r,n,i){this.good_length=e,this.max_lazy=t,this.nice_length=r,this.max_chain=n,this.func=i}function H(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=v,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new c.Buf16(2*w),this.dyn_dtree=new c.Buf16(2*(2*a+1)),this.bl_tree=new c.Buf16(2*(2*o+1)),D(this.dyn_ltree),D(this.dyn_dtree),D(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new c.Buf16(k+1),this.heap=new c.Buf16(2*s+1),D(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new c.Buf16(2*s+1),D(this.depth),this.l_buf=0,this.lit_bufsize=0,this.last_lit=0,this.d_buf=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}function G(e){var t;return e&&e.state?(e.total_in=e.total_out=0,e.data_type=i,(t=e.state).pending=0,t.pending_out=0,t.wrap<0&&(t.wrap=-t.wrap),t.status=t.wrap?C:E,e.adler=2===t.wrap?0:1,t.last_flush=l,u._tr_init(t),m):R(e,_)}function K(e){var t=G(e);return t===m&&function(e){e.window_size=2*e.w_size,D(e.head),e.max_lazy_match=h[e.level].max_lazy,e.good_match=h[e.level].good_length,e.nice_match=h[e.level].nice_length,e.max_chain_length=h[e.level].max_chain,e.strstart=0,e.block_start=0,e.lookahead=0,e.insert=0,e.match_length=e.prev_length=x-1,e.match_available=0,e.ins_h=0}(e.state),t}function Y(e,t,r,n,i,s){if(!e)return _;var a=1;if(t===g&&(t=6),n<0?(a=0,n=-n):15<n&&(a=2,n-=16),i<1||y<i||r!==v||n<8||15<n||t<0||9<t||s<0||b<s)return R(e,_);8===n&&(n=9);var o=new H;return(e.state=o).strm=e,o.wrap=a,o.gzhead=null,o.w_bits=n,o.w_size=1<<o.w_bits,o.w_mask=o.w_size-1,o.hash_bits=i+7,o.hash_size=1<<o.hash_bits,o.hash_mask=o.hash_size-1,o.hash_shift=~~((o.hash_bits+x-1)/x),o.window=new c.Buf8(2*o.w_size),o.head=new c.Buf16(o.hash_size),o.prev=new c.Buf16(o.w_size),o.lit_bufsize=1<<i+6,o.pending_buf_size=4*o.lit_bufsize,o.pending_buf=new c.Buf8(o.pending_buf_size),o.d_buf=1*o.lit_bufsize,o.l_buf=3*o.lit_bufsize,o.level=t,o.strategy=s,o.method=r,K(e)}h=[new M(0,0,0,0,function(e,t){var r=65535;for(r>e.pending_buf_size-5&&(r=e.pending_buf_size-5);;){if(e.lookahead<=1){if(j(e),0===e.lookahead&&t===l)return A;if(0===e.lookahead)break}e.strstart+=e.lookahead,e.lookahead=0;var n=e.block_start+r;if((0===e.strstart||e.strstart>=n)&&(e.lookahead=e.strstart-n,e.strstart=n,N(e,!1),0===e.strm.avail_out))return A;if(e.strstart-e.block_start>=e.w_size-z&&(N(e,!1),0===e.strm.avail_out))return A}return e.insert=0,t===f?(N(e,!0),0===e.strm.avail_out?O:B):(e.strstart>e.block_start&&(N(e,!1),e.strm.avail_out),A)}),new M(4,4,8,4,Z),new M(4,5,16,8,Z),new M(4,6,32,32,Z),new M(4,4,16,16,W),new M(8,16,32,32,W),new M(8,16,128,128,W),new M(8,32,128,256,W),new M(32,128,258,1024,W),new M(32,258,258,4096,W)],r.deflateInit=function(e,t){return Y(e,t,v,15,8,0)},r.deflateInit2=Y,r.deflateReset=K,r.deflateResetKeep=G,r.deflateSetHeader=function(e,t){return e&&e.state?2!==e.state.wrap?_:(e.state.gzhead=t,m):_},r.deflate=function(e,t){var r,n,i,s;if(!e||!e.state||5<t||t<0)return e?R(e,_):_;if(n=e.state,!e.output||!e.input&&0!==e.avail_in||666===n.status&&t!==f)return R(e,0===e.avail_out?-5:_);if(n.strm=e,r=n.last_flush,n.last_flush=t,n.status===C)if(2===n.wrap)e.adler=0,U(n,31),U(n,139),U(n,8),n.gzhead?(U(n,(n.gzhead.text?1:0)+(n.gzhead.hcrc?2:0)+(n.gzhead.extra?4:0)+(n.gzhead.name?8:0)+(n.gzhead.comment?16:0)),U(n,255&n.gzhead.time),U(n,n.gzhead.time>>8&255),U(n,n.gzhead.time>>16&255),U(n,n.gzhead.time>>24&255),U(n,9===n.level?2:2<=n.strategy||n.level<2?4:0),U(n,255&n.gzhead.os),n.gzhead.extra&&n.gzhead.extra.length&&(U(n,255&n.gzhead.extra.length),U(n,n.gzhead.extra.length>>8&255)),n.gzhead.hcrc&&(e.adler=p(e.adler,n.pending_buf,n.pending,0)),n.gzindex=0,n.status=69):(U(n,0),U(n,0),U(n,0),U(n,0),U(n,0),U(n,9===n.level?2:2<=n.strategy||n.level<2?4:0),U(n,3),n.status=E);else{var a=v+(n.w_bits-8<<4)<<8;a|=(2<=n.strategy||n.level<2?0:n.level<6?1:6===n.level?2:3)<<6,0!==n.strstart&&(a|=32),a+=31-a%31,n.status=E,P(n,a),0!==n.strstart&&(P(n,e.adler>>>16),P(n,65535&e.adler)),e.adler=1}if(69===n.status)if(n.gzhead.extra){for(i=n.pending;n.gzindex<(65535&n.gzhead.extra.length)&&(n.pending!==n.pending_buf_size||(n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),F(e),i=n.pending,n.pending!==n.pending_buf_size));)U(n,255&n.gzhead.extra[n.gzindex]),n.gzindex++;n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),n.gzindex===n.gzhead.extra.length&&(n.gzindex=0,n.status=73)}else n.status=73;if(73===n.status)if(n.gzhead.name){i=n.pending;do{if(n.pending===n.pending_buf_size&&(n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),F(e),i=n.pending,n.pending===n.pending_buf_size)){s=1;break}s=n.gzindex<n.gzhead.name.length?255&n.gzhead.name.charCodeAt(n.gzindex++):0,U(n,s)}while(0!==s);n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),0===s&&(n.gzindex=0,n.status=91)}else n.status=91;if(91===n.status)if(n.gzhead.comment){i=n.pending;do{if(n.pending===n.pending_buf_size&&(n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),F(e),i=n.pending,n.pending===n.pending_buf_size)){s=1;break}s=n.gzindex<n.gzhead.comment.length?255&n.gzhead.comment.charCodeAt(n.gzindex++):0,U(n,s)}while(0!==s);n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),0===s&&(n.status=103)}else n.status=103;if(103===n.status&&(n.gzhead.hcrc?(n.pending+2>n.pending_buf_size&&F(e),n.pending+2<=n.pending_buf_size&&(U(n,255&e.adler),U(n,e.adler>>8&255),e.adler=0,n.status=E)):n.status=E),0!==n.pending){if(F(e),0===e.avail_out)return n.last_flush=-1,m}else if(0===e.avail_in&&T(t)<=T(r)&&t!==f)return R(e,-5);if(666===n.status&&0!==e.avail_in)return R(e,-5);if(0!==e.avail_in||0!==n.lookahead||t!==l&&666!==n.status){var o=2===n.strategy?function(e,t){for(var r;;){if(0===e.lookahead&&(j(e),0===e.lookahead)){if(t===l)return A;break}if(e.match_length=0,r=u._tr_tally(e,0,e.window[e.strstart]),e.lookahead--,e.strstart++,r&&(N(e,!1),0===e.strm.avail_out))return A}return e.insert=0,t===f?(N(e,!0),0===e.strm.avail_out?O:B):e.last_lit&&(N(e,!1),0===e.strm.avail_out)?A:I}(n,t):3===n.strategy?function(e,t){for(var r,n,i,s,a=e.window;;){if(e.lookahead<=S){if(j(e),e.lookahead<=S&&t===l)return A;if(0===e.lookahead)break}if(e.match_length=0,e.lookahead>=x&&0<e.strstart&&(n=a[i=e.strstart-1])===a[++i]&&n===a[++i]&&n===a[++i]){s=e.strstart+S;do{}while(n===a[++i]&&n===a[++i]&&n===a[++i]&&n===a[++i]&&n===a[++i]&&n===a[++i]&&n===a[++i]&&n===a[++i]&&i<s);e.match_length=S-(s-i),e.match_length>e.lookahead&&(e.match_length=e.lookahead)}if(e.match_length>=x?(r=u._tr_tally(e,1,e.match_length-x),e.lookahead-=e.match_length,e.strstart+=e.match_length,e.match_length=0):(r=u._tr_tally(e,0,e.window[e.strstart]),e.lookahead--,e.strstart++),r&&(N(e,!1),0===e.strm.avail_out))return A}return e.insert=0,t===f?(N(e,!0),0===e.strm.avail_out?O:B):e.last_lit&&(N(e,!1),0===e.strm.avail_out)?A:I}(n,t):h[n.level].func(n,t);if(o!==O&&o!==B||(n.status=666),o===A||o===O)return 0===e.avail_out&&(n.last_flush=-1),m;if(o===I&&(1===t?u._tr_align(n):5!==t&&(u._tr_stored_block(n,0,0,!1),3===t&&(D(n.head),0===n.lookahead&&(n.strstart=0,n.block_start=0,n.insert=0))),F(e),0===e.avail_out))return n.last_flush=-1,m}return t!==f?m:n.wrap<=0?1:(2===n.wrap?(U(n,255&e.adler),U(n,e.adler>>8&255),U(n,e.adler>>16&255),U(n,e.adler>>24&255),U(n,255&e.total_in),U(n,e.total_in>>8&255),U(n,e.total_in>>16&255),U(n,e.total_in>>24&255)):(P(n,e.adler>>>16),P(n,65535&e.adler)),F(e),0<n.wrap&&(n.wrap=-n.wrap),0!==n.pending?m:1)},r.deflateEnd=function(e){var t;return e&&e.state?(t=e.state.status)!==C&&69!==t&&73!==t&&91!==t&&103!==t&&t!==E&&666!==t?R(e,_):(e.state=null,t===E?R(e,-3):m):_},r.deflateSetDictionary=function(e,t){var r,n,i,s,a,o,h,u,l=t.length;if(!e||!e.state)return _;if(2===(s=(r=e.state).wrap)||1===s&&r.status!==C||r.lookahead)return _;for(1===s&&(e.adler=d(e.adler,t,l,0)),r.wrap=0,l>=r.w_size&&(0===s&&(D(r.head),r.strstart=0,r.block_start=0,r.insert=0),u=new c.Buf8(r.w_size),c.arraySet(u,t,l-r.w_size,r.w_size,0),t=u,l=r.w_size),a=e.avail_in,o=e.next_in,h=e.input,e.avail_in=l,e.next_in=0,e.input=t,j(r);r.lookahead>=x;){for(n=r.strstart,i=r.lookahead-(x-1);r.ins_h=(r.ins_h<<r.hash_shift^r.window[n+x-1])&r.hash_mask,r.prev[n&r.w_mask]=r.head[r.ins_h],r.head[r.ins_h]=n,n++,--i;);r.strstart=n,r.lookahead=x-1,j(r)}return r.strstart+=r.lookahead,r.block_start=r.strstart,r.insert=r.lookahead,r.lookahead=0,r.match_length=r.prev_length=x-1,r.match_available=0,e.next_in=o,e.input=h,e.avail_in=a,r.wrap=s,m},r.deflateInfo="pako deflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./messages":51,"./trees":52}],47:[function(e,t,r){"use strict";t.exports=function(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}},{}],48:[function(e,t,r){"use strict";t.exports=function(e,t){var r,n,i,s,a,o,h,u,l,f,c,d,p,m,_,g,b,v,y,w,k,x,S,z,C;r=e.state,n=e.next_in,z=e.input,i=n+(e.avail_in-5),s=e.next_out,C=e.output,a=s-(t-e.avail_out),o=s+(e.avail_out-257),h=r.dmax,u=r.wsize,l=r.whave,f=r.wnext,c=r.window,d=r.hold,p=r.bits,m=r.lencode,_=r.distcode,g=(1<<r.lenbits)-1,b=(1<<r.distbits)-1;e:do{p<15&&(d+=z[n++]<<p,p+=8,d+=z[n++]<<p,p+=8),v=m[d&g];t:for(;;){if(d>>>=y=v>>>24,p-=y,0===(y=v>>>16&255))C[s++]=65535&v;else{if(!(16&y)){if(0==(64&y)){v=m[(65535&v)+(d&(1<<y)-1)];continue t}if(32&y){r.mode=12;break e}e.msg="invalid literal/length code",r.mode=30;break e}w=65535&v,(y&=15)&&(p<y&&(d+=z[n++]<<p,p+=8),w+=d&(1<<y)-1,d>>>=y,p-=y),p<15&&(d+=z[n++]<<p,p+=8,d+=z[n++]<<p,p+=8),v=_[d&b];r:for(;;){if(d>>>=y=v>>>24,p-=y,!(16&(y=v>>>16&255))){if(0==(64&y)){v=_[(65535&v)+(d&(1<<y)-1)];continue r}e.msg="invalid distance code",r.mode=30;break e}if(k=65535&v,p<(y&=15)&&(d+=z[n++]<<p,(p+=8)<y&&(d+=z[n++]<<p,p+=8)),h<(k+=d&(1<<y)-1)){e.msg="invalid distance too far back",r.mode=30;break e}if(d>>>=y,p-=y,(y=s-a)<k){if(l<(y=k-y)&&r.sane){e.msg="invalid distance too far back",r.mode=30;break e}if(S=c,(x=0)===f){if(x+=u-y,y<w){for(w-=y;C[s++]=c[x++],--y;);x=s-k,S=C}}else if(f<y){if(x+=u+f-y,(y-=f)<w){for(w-=y;C[s++]=c[x++],--y;);if(x=0,f<w){for(w-=y=f;C[s++]=c[x++],--y;);x=s-k,S=C}}}else if(x+=f-y,y<w){for(w-=y;C[s++]=c[x++],--y;);x=s-k,S=C}for(;2<w;)C[s++]=S[x++],C[s++]=S[x++],C[s++]=S[x++],w-=3;w&&(C[s++]=S[x++],1<w&&(C[s++]=S[x++]))}else{for(x=s-k;C[s++]=C[x++],C[s++]=C[x++],C[s++]=C[x++],2<(w-=3););w&&(C[s++]=C[x++],1<w&&(C[s++]=C[x++]))}break}}break}}while(n<i&&s<o);n-=w=p>>3,d&=(1<<(p-=w<<3))-1,e.next_in=n,e.next_out=s,e.avail_in=n<i?i-n+5:5-(n-i),e.avail_out=s<o?o-s+257:257-(s-o),r.hold=d,r.bits=p}},{}],49:[function(e,t,r){"use strict";var I=e("../utils/common"),O=e("./adler32"),B=e("./crc32"),R=e("./inffast"),T=e("./inftrees"),D=1,F=2,N=0,U=-2,P=1,n=852,i=592;function L(e){return(e>>>24&255)+(e>>>8&65280)+((65280&e)<<8)+((255&e)<<24)}function s(){this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new I.Buf16(320),this.work=new I.Buf16(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}function a(e){var t;return e&&e.state?(t=e.state,e.total_in=e.total_out=t.total=0,e.msg="",t.wrap&&(e.adler=1&t.wrap),t.mode=P,t.last=0,t.havedict=0,t.dmax=32768,t.head=null,t.hold=0,t.bits=0,t.lencode=t.lendyn=new I.Buf32(n),t.distcode=t.distdyn=new I.Buf32(i),t.sane=1,t.back=-1,N):U}function o(e){var t;return e&&e.state?((t=e.state).wsize=0,t.whave=0,t.wnext=0,a(e)):U}function h(e,t){var r,n;return e&&e.state?(n=e.state,t<0?(r=0,t=-t):(r=1+(t>>4),t<48&&(t&=15)),t&&(t<8||15<t)?U:(null!==n.window&&n.wbits!==t&&(n.window=null),n.wrap=r,n.wbits=t,o(e))):U}function u(e,t){var r,n;return e?(n=new s,(e.state=n).window=null,(r=h(e,t))!==N&&(e.state=null),r):U}var l,f,c=!0;function j(e){if(c){var t;for(l=new I.Buf32(512),f=new I.Buf32(32),t=0;t<144;)e.lens[t++]=8;for(;t<256;)e.lens[t++]=9;for(;t<280;)e.lens[t++]=7;for(;t<288;)e.lens[t++]=8;for(T(D,e.lens,0,288,l,0,e.work,{bits:9}),t=0;t<32;)e.lens[t++]=5;T(F,e.lens,0,32,f,0,e.work,{bits:5}),c=!1}e.lencode=l,e.lenbits=9,e.distcode=f,e.distbits=5}function Z(e,t,r,n){var i,s=e.state;return null===s.window&&(s.wsize=1<<s.wbits,s.wnext=0,s.whave=0,s.window=new I.Buf8(s.wsize)),n>=s.wsize?(I.arraySet(s.window,t,r-s.wsize,s.wsize,0),s.wnext=0,s.whave=s.wsize):(n<(i=s.wsize-s.wnext)&&(i=n),I.arraySet(s.window,t,r-n,i,s.wnext),(n-=i)?(I.arraySet(s.window,t,r-n,n,0),s.wnext=n,s.whave=s.wsize):(s.wnext+=i,s.wnext===s.wsize&&(s.wnext=0),s.whave<s.wsize&&(s.whave+=i))),0}r.inflateReset=o,r.inflateReset2=h,r.inflateResetKeep=a,r.inflateInit=function(e){return u(e,15)},r.inflateInit2=u,r.inflate=function(e,t){var r,n,i,s,a,o,h,u,l,f,c,d,p,m,_,g,b,v,y,w,k,x,S,z,C=0,E=new I.Buf8(4),A=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];if(!e||!e.state||!e.output||!e.input&&0!==e.avail_in)return U;12===(r=e.state).mode&&(r.mode=13),a=e.next_out,i=e.output,h=e.avail_out,s=e.next_in,n=e.input,o=e.avail_in,u=r.hold,l=r.bits,f=o,c=h,x=N;e:for(;;)switch(r.mode){case P:if(0===r.wrap){r.mode=13;break}for(;l<16;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(2&r.wrap&&35615===u){E[r.check=0]=255&u,E[1]=u>>>8&255,r.check=B(r.check,E,2,0),l=u=0,r.mode=2;break}if(r.flags=0,r.head&&(r.head.done=!1),!(1&r.wrap)||(((255&u)<<8)+(u>>8))%31){e.msg="incorrect header check",r.mode=30;break}if(8!=(15&u)){e.msg="unknown compression method",r.mode=30;break}if(l-=4,k=8+(15&(u>>>=4)),0===r.wbits)r.wbits=k;else if(k>r.wbits){e.msg="invalid window size",r.mode=30;break}r.dmax=1<<k,e.adler=r.check=1,r.mode=512&u?10:12,l=u=0;break;case 2:for(;l<16;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(r.flags=u,8!=(255&r.flags)){e.msg="unknown compression method",r.mode=30;break}if(57344&r.flags){e.msg="unknown header flags set",r.mode=30;break}r.head&&(r.head.text=u>>8&1),512&r.flags&&(E[0]=255&u,E[1]=u>>>8&255,r.check=B(r.check,E,2,0)),l=u=0,r.mode=3;case 3:for(;l<32;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.head&&(r.head.time=u),512&r.flags&&(E[0]=255&u,E[1]=u>>>8&255,E[2]=u>>>16&255,E[3]=u>>>24&255,r.check=B(r.check,E,4,0)),l=u=0,r.mode=4;case 4:for(;l<16;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.head&&(r.head.xflags=255&u,r.head.os=u>>8),512&r.flags&&(E[0]=255&u,E[1]=u>>>8&255,r.check=B(r.check,E,2,0)),l=u=0,r.mode=5;case 5:if(1024&r.flags){for(;l<16;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.length=u,r.head&&(r.head.extra_len=u),512&r.flags&&(E[0]=255&u,E[1]=u>>>8&255,r.check=B(r.check,E,2,0)),l=u=0}else r.head&&(r.head.extra=null);r.mode=6;case 6:if(1024&r.flags&&(o<(d=r.length)&&(d=o),d&&(r.head&&(k=r.head.extra_len-r.length,r.head.extra||(r.head.extra=new Array(r.head.extra_len)),I.arraySet(r.head.extra,n,s,d,k)),512&r.flags&&(r.check=B(r.check,n,d,s)),o-=d,s+=d,r.length-=d),r.length))break e;r.length=0,r.mode=7;case 7:if(2048&r.flags){if(0===o)break e;for(d=0;k=n[s+d++],r.head&&k&&r.length<65536&&(r.head.name+=String.fromCharCode(k)),k&&d<o;);if(512&r.flags&&(r.check=B(r.check,n,d,s)),o-=d,s+=d,k)break e}else r.head&&(r.head.name=null);r.length=0,r.mode=8;case 8:if(4096&r.flags){if(0===o)break e;for(d=0;k=n[s+d++],r.head&&k&&r.length<65536&&(r.head.comment+=String.fromCharCode(k)),k&&d<o;);if(512&r.flags&&(r.check=B(r.check,n,d,s)),o-=d,s+=d,k)break e}else r.head&&(r.head.comment=null);r.mode=9;case 9:if(512&r.flags){for(;l<16;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(u!==(65535&r.check)){e.msg="header crc mismatch",r.mode=30;break}l=u=0}r.head&&(r.head.hcrc=r.flags>>9&1,r.head.done=!0),e.adler=r.check=0,r.mode=12;break;case 10:for(;l<32;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}e.adler=r.check=L(u),l=u=0,r.mode=11;case 11:if(0===r.havedict)return e.next_out=a,e.avail_out=h,e.next_in=s,e.avail_in=o,r.hold=u,r.bits=l,2;e.adler=r.check=1,r.mode=12;case 12:if(5===t||6===t)break e;case 13:if(r.last){u>>>=7&l,l-=7&l,r.mode=27;break}for(;l<3;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}switch(r.last=1&u,l-=1,3&(u>>>=1)){case 0:r.mode=14;break;case 1:if(j(r),r.mode=20,6!==t)break;u>>>=2,l-=2;break e;case 2:r.mode=17;break;case 3:e.msg="invalid block type",r.mode=30}u>>>=2,l-=2;break;case 14:for(u>>>=7&l,l-=7&l;l<32;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if((65535&u)!=(u>>>16^65535)){e.msg="invalid stored block lengths",r.mode=30;break}if(r.length=65535&u,l=u=0,r.mode=15,6===t)break e;case 15:r.mode=16;case 16:if(d=r.length){if(o<d&&(d=o),h<d&&(d=h),0===d)break e;I.arraySet(i,n,s,d,a),o-=d,s+=d,h-=d,a+=d,r.length-=d;break}r.mode=12;break;case 17:for(;l<14;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(r.nlen=257+(31&u),u>>>=5,l-=5,r.ndist=1+(31&u),u>>>=5,l-=5,r.ncode=4+(15&u),u>>>=4,l-=4,286<r.nlen||30<r.ndist){e.msg="too many length or distance symbols",r.mode=30;break}r.have=0,r.mode=18;case 18:for(;r.have<r.ncode;){for(;l<3;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.lens[A[r.have++]]=7&u,u>>>=3,l-=3}for(;r.have<19;)r.lens[A[r.have++]]=0;if(r.lencode=r.lendyn,r.lenbits=7,S={bits:r.lenbits},x=T(0,r.lens,0,19,r.lencode,0,r.work,S),r.lenbits=S.bits,x){e.msg="invalid code lengths set",r.mode=30;break}r.have=0,r.mode=19;case 19:for(;r.have<r.nlen+r.ndist;){for(;g=(C=r.lencode[u&(1<<r.lenbits)-1])>>>16&255,b=65535&C,!((_=C>>>24)<=l);){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(b<16)u>>>=_,l-=_,r.lens[r.have++]=b;else{if(16===b){for(z=_+2;l<z;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(u>>>=_,l-=_,0===r.have){e.msg="invalid bit length repeat",r.mode=30;break}k=r.lens[r.have-1],d=3+(3&u),u>>>=2,l-=2}else if(17===b){for(z=_+3;l<z;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}l-=_,k=0,d=3+(7&(u>>>=_)),u>>>=3,l-=3}else{for(z=_+7;l<z;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}l-=_,k=0,d=11+(127&(u>>>=_)),u>>>=7,l-=7}if(r.have+d>r.nlen+r.ndist){e.msg="invalid bit length repeat",r.mode=30;break}for(;d--;)r.lens[r.have++]=k}}if(30===r.mode)break;if(0===r.lens[256]){e.msg="invalid code -- missing end-of-block",r.mode=30;break}if(r.lenbits=9,S={bits:r.lenbits},x=T(D,r.lens,0,r.nlen,r.lencode,0,r.work,S),r.lenbits=S.bits,x){e.msg="invalid literal/lengths set",r.mode=30;break}if(r.distbits=6,r.distcode=r.distdyn,S={bits:r.distbits},x=T(F,r.lens,r.nlen,r.ndist,r.distcode,0,r.work,S),r.distbits=S.bits,x){e.msg="invalid distances set",r.mode=30;break}if(r.mode=20,6===t)break e;case 20:r.mode=21;case 21:if(6<=o&&258<=h){e.next_out=a,e.avail_out=h,e.next_in=s,e.avail_in=o,r.hold=u,r.bits=l,R(e,c),a=e.next_out,i=e.output,h=e.avail_out,s=e.next_in,n=e.input,o=e.avail_in,u=r.hold,l=r.bits,12===r.mode&&(r.back=-1);break}for(r.back=0;g=(C=r.lencode[u&(1<<r.lenbits)-1])>>>16&255,b=65535&C,!((_=C>>>24)<=l);){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(g&&0==(240&g)){for(v=_,y=g,w=b;g=(C=r.lencode[w+((u&(1<<v+y)-1)>>v)])>>>16&255,b=65535&C,!(v+(_=C>>>24)<=l);){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}u>>>=v,l-=v,r.back+=v}if(u>>>=_,l-=_,r.back+=_,r.length=b,0===g){r.mode=26;break}if(32&g){r.back=-1,r.mode=12;break}if(64&g){e.msg="invalid literal/length code",r.mode=30;break}r.extra=15&g,r.mode=22;case 22:if(r.extra){for(z=r.extra;l<z;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.length+=u&(1<<r.extra)-1,u>>>=r.extra,l-=r.extra,r.back+=r.extra}r.was=r.length,r.mode=23;case 23:for(;g=(C=r.distcode[u&(1<<r.distbits)-1])>>>16&255,b=65535&C,!((_=C>>>24)<=l);){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(0==(240&g)){for(v=_,y=g,w=b;g=(C=r.distcode[w+((u&(1<<v+y)-1)>>v)])>>>16&255,b=65535&C,!(v+(_=C>>>24)<=l);){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}u>>>=v,l-=v,r.back+=v}if(u>>>=_,l-=_,r.back+=_,64&g){e.msg="invalid distance code",r.mode=30;break}r.offset=b,r.extra=15&g,r.mode=24;case 24:if(r.extra){for(z=r.extra;l<z;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.offset+=u&(1<<r.extra)-1,u>>>=r.extra,l-=r.extra,r.back+=r.extra}if(r.offset>r.dmax){e.msg="invalid distance too far back",r.mode=30;break}r.mode=25;case 25:if(0===h)break e;if(d=c-h,r.offset>d){if((d=r.offset-d)>r.whave&&r.sane){e.msg="invalid distance too far back",r.mode=30;break}p=d>r.wnext?(d-=r.wnext,r.wsize-d):r.wnext-d,d>r.length&&(d=r.length),m=r.window}else m=i,p=a-r.offset,d=r.length;for(h<d&&(d=h),h-=d,r.length-=d;i[a++]=m[p++],--d;);0===r.length&&(r.mode=21);break;case 26:if(0===h)break e;i[a++]=r.length,h--,r.mode=21;break;case 27:if(r.wrap){for(;l<32;){if(0===o)break e;o--,u|=n[s++]<<l,l+=8}if(c-=h,e.total_out+=c,r.total+=c,c&&(e.adler=r.check=r.flags?B(r.check,i,c,a-c):O(r.check,i,c,a-c)),c=h,(r.flags?u:L(u))!==r.check){e.msg="incorrect data check",r.mode=30;break}l=u=0}r.mode=28;case 28:if(r.wrap&&r.flags){for(;l<32;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(u!==(4294967295&r.total)){e.msg="incorrect length check",r.mode=30;break}l=u=0}r.mode=29;case 29:x=1;break e;case 30:x=-3;break e;case 31:return-4;case 32:default:return U}return e.next_out=a,e.avail_out=h,e.next_in=s,e.avail_in=o,r.hold=u,r.bits=l,(r.wsize||c!==e.avail_out&&r.mode<30&&(r.mode<27||4!==t))&&Z(e,e.output,e.next_out,c-e.avail_out)?(r.mode=31,-4):(f-=e.avail_in,c-=e.avail_out,e.total_in+=f,e.total_out+=c,r.total+=c,r.wrap&&c&&(e.adler=r.check=r.flags?B(r.check,i,c,e.next_out-c):O(r.check,i,c,e.next_out-c)),e.data_type=r.bits+(r.last?64:0)+(12===r.mode?128:0)+(20===r.mode||15===r.mode?256:0),(0==f&&0===c||4===t)&&x===N&&(x=-5),x)},r.inflateEnd=function(e){if(!e||!e.state)return U;var t=e.state;return t.window&&(t.window=null),e.state=null,N},r.inflateGetHeader=function(e,t){var r;return e&&e.state?0==(2&(r=e.state).wrap)?U:((r.head=t).done=!1,N):U},r.inflateSetDictionary=function(e,t){var r,n=t.length;return e&&e.state?0!==(r=e.state).wrap&&11!==r.mode?U:11===r.mode&&O(1,t,n,0)!==r.check?-3:Z(e,t,n,n)?(r.mode=31,-4):(r.havedict=1,N):U},r.inflateInfo="pako inflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./inffast":48,"./inftrees":50}],50:[function(e,t,r){"use strict";var D=e("../utils/common"),F=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0],N=[16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78],U=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0],P=[16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64];t.exports=function(e,t,r,n,i,s,a,o){var h,u,l,f,c,d,p,m,_,g=o.bits,b=0,v=0,y=0,w=0,k=0,x=0,S=0,z=0,C=0,E=0,A=null,I=0,O=new D.Buf16(16),B=new D.Buf16(16),R=null,T=0;for(b=0;b<=15;b++)O[b]=0;for(v=0;v<n;v++)O[t[r+v]]++;for(k=g,w=15;1<=w&&0===O[w];w--);if(w<k&&(k=w),0===w)return i[s++]=20971520,i[s++]=20971520,o.bits=1,0;for(y=1;y<w&&0===O[y];y++);for(k<y&&(k=y),b=z=1;b<=15;b++)if(z<<=1,(z-=O[b])<0)return-1;if(0<z&&(0===e||1!==w))return-1;for(B[1]=0,b=1;b<15;b++)B[b+1]=B[b]+O[b];for(v=0;v<n;v++)0!==t[r+v]&&(a[B[t[r+v]]++]=v);if(d=0===e?(A=R=a,19):1===e?(A=F,I-=257,R=N,T-=257,256):(A=U,R=P,-1),b=y,c=s,S=v=E=0,l=-1,f=(C=1<<(x=k))-1,1===e&&852<C||2===e&&592<C)return 1;for(;;){for(p=b-S,_=a[v]<d?(m=0,a[v]):a[v]>d?(m=R[T+a[v]],A[I+a[v]]):(m=96,0),h=1<<b-S,y=u=1<<x;i[c+(E>>S)+(u-=h)]=p<<24|m<<16|_|0,0!==u;);for(h=1<<b-1;E&h;)h>>=1;if(0!==h?(E&=h-1,E+=h):E=0,v++,0==--O[b]){if(b===w)break;b=t[r+a[v]]}if(k<b&&(E&f)!==l){for(0===S&&(S=k),c+=y,z=1<<(x=b-S);x+S<w&&!((z-=O[x+S])<=0);)x++,z<<=1;if(C+=1<<x,1===e&&852<C||2===e&&592<C)return 1;i[l=E&f]=k<<24|x<<16|c-s|0}}return 0!==E&&(i[c+E]=b-S<<24|64<<16|0),o.bits=k,0}},{"../utils/common":41}],51:[function(e,t,r){"use strict";t.exports={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"}},{}],52:[function(e,t,r){"use strict";var i=e("../utils/common"),o=0,h=1;function n(e){for(var t=e.length;0<=--t;)e[t]=0}var s=0,a=29,u=256,l=u+1+a,f=30,c=19,_=2*l+1,g=15,d=16,p=7,m=256,b=16,v=17,y=18,w=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],k=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],x=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7],S=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],z=new Array(2*(l+2));n(z);var C=new Array(2*f);n(C);var E=new Array(512);n(E);var A=new Array(256);n(A);var I=new Array(a);n(I);var O,B,R,T=new Array(f);function D(e,t,r,n,i){this.static_tree=e,this.extra_bits=t,this.extra_base=r,this.elems=n,this.max_length=i,this.has_stree=e&&e.length}function F(e,t){this.dyn_tree=e,this.max_code=0,this.stat_desc=t}function N(e){return e<256?E[e]:E[256+(e>>>7)]}function U(e,t){e.pending_buf[e.pending++]=255&t,e.pending_buf[e.pending++]=t>>>8&255}function P(e,t,r){e.bi_valid>d-r?(e.bi_buf|=t<<e.bi_valid&65535,U(e,e.bi_buf),e.bi_buf=t>>d-e.bi_valid,e.bi_valid+=r-d):(e.bi_buf|=t<<e.bi_valid&65535,e.bi_valid+=r)}function L(e,t,r){P(e,r[2*t],r[2*t+1])}function j(e,t){for(var r=0;r|=1&e,e>>>=1,r<<=1,0<--t;);return r>>>1}function Z(e,t,r){var n,i,s=new Array(g+1),a=0;for(n=1;n<=g;n++)s[n]=a=a+r[n-1]<<1;for(i=0;i<=t;i++){var o=e[2*i+1];0!==o&&(e[2*i]=j(s[o]++,o))}}function W(e){var t;for(t=0;t<l;t++)e.dyn_ltree[2*t]=0;for(t=0;t<f;t++)e.dyn_dtree[2*t]=0;for(t=0;t<c;t++)e.bl_tree[2*t]=0;e.dyn_ltree[2*m]=1,e.opt_len=e.static_len=0,e.last_lit=e.matches=0}function M(e){8<e.bi_valid?U(e,e.bi_buf):0<e.bi_valid&&(e.pending_buf[e.pending++]=e.bi_buf),e.bi_buf=0,e.bi_valid=0}function H(e,t,r,n){var i=2*t,s=2*r;return e[i]<e[s]||e[i]===e[s]&&n[t]<=n[r]}function G(e,t,r){for(var n=e.heap[r],i=r<<1;i<=e.heap_len&&(i<e.heap_len&&H(t,e.heap[i+1],e.heap[i],e.depth)&&i++,!H(t,n,e.heap[i],e.depth));)e.heap[r]=e.heap[i],r=i,i<<=1;e.heap[r]=n}function K(e,t,r){var n,i,s,a,o=0;if(0!==e.last_lit)for(;n=e.pending_buf[e.d_buf+2*o]<<8|e.pending_buf[e.d_buf+2*o+1],i=e.pending_buf[e.l_buf+o],o++,0===n?L(e,i,t):(L(e,(s=A[i])+u+1,t),0!==(a=w[s])&&P(e,i-=I[s],a),L(e,s=N(--n),r),0!==(a=k[s])&&P(e,n-=T[s],a)),o<e.last_lit;);L(e,m,t)}function Y(e,t){var r,n,i,s=t.dyn_tree,a=t.stat_desc.static_tree,o=t.stat_desc.has_stree,h=t.stat_desc.elems,u=-1;for(e.heap_len=0,e.heap_max=_,r=0;r<h;r++)0!==s[2*r]?(e.heap[++e.heap_len]=u=r,e.depth[r]=0):s[2*r+1]=0;for(;e.heap_len<2;)s[2*(i=e.heap[++e.heap_len]=u<2?++u:0)]=1,e.depth[i]=0,e.opt_len--,o&&(e.static_len-=a[2*i+1]);for(t.max_code=u,r=e.heap_len>>1;1<=r;r--)G(e,s,r);for(i=h;r=e.heap[1],e.heap[1]=e.heap[e.heap_len--],G(e,s,1),n=e.heap[1],e.heap[--e.heap_max]=r,e.heap[--e.heap_max]=n,s[2*i]=s[2*r]+s[2*n],e.depth[i]=(e.depth[r]>=e.depth[n]?e.depth[r]:e.depth[n])+1,s[2*r+1]=s[2*n+1]=i,e.heap[1]=i++,G(e,s,1),2<=e.heap_len;);e.heap[--e.heap_max]=e.heap[1],function(e,t){var r,n,i,s,a,o,h=t.dyn_tree,u=t.max_code,l=t.stat_desc.static_tree,f=t.stat_desc.has_stree,c=t.stat_desc.extra_bits,d=t.stat_desc.extra_base,p=t.stat_desc.max_length,m=0;for(s=0;s<=g;s++)e.bl_count[s]=0;for(h[2*e.heap[e.heap_max]+1]=0,r=e.heap_max+1;r<_;r++)p<(s=h[2*h[2*(n=e.heap[r])+1]+1]+1)&&(s=p,m++),h[2*n+1]=s,u<n||(e.bl_count[s]++,a=0,d<=n&&(a=c[n-d]),o=h[2*n],e.opt_len+=o*(s+a),f&&(e.static_len+=o*(l[2*n+1]+a)));if(0!==m){do{for(s=p-1;0===e.bl_count[s];)s--;e.bl_count[s]--,e.bl_count[s+1]+=2,e.bl_count[p]--,m-=2}while(0<m);for(s=p;0!==s;s--)for(n=e.bl_count[s];0!==n;)u<(i=e.heap[--r])||(h[2*i+1]!==s&&(e.opt_len+=(s-h[2*i+1])*h[2*i],h[2*i+1]=s),n--)}}(e,t),Z(s,u,e.bl_count)}function X(e,t,r){var n,i,s=-1,a=t[1],o=0,h=7,u=4;for(0===a&&(h=138,u=3),t[2*(r+1)+1]=65535,n=0;n<=r;n++)i=a,a=t[2*(n+1)+1],++o<h&&i===a||(o<u?e.bl_tree[2*i]+=o:0!==i?(i!==s&&e.bl_tree[2*i]++,e.bl_tree[2*b]++):o<=10?e.bl_tree[2*v]++:e.bl_tree[2*y]++,s=i,u=(o=0)===a?(h=138,3):i===a?(h=6,3):(h=7,4))}function V(e,t,r){var n,i,s=-1,a=t[1],o=0,h=7,u=4;for(0===a&&(h=138,u=3),n=0;n<=r;n++)if(i=a,a=t[2*(n+1)+1],!(++o<h&&i===a)){if(o<u)for(;L(e,i,e.bl_tree),0!=--o;);else 0!==i?(i!==s&&(L(e,i,e.bl_tree),o--),L(e,b,e.bl_tree),P(e,o-3,2)):o<=10?(L(e,v,e.bl_tree),P(e,o-3,3)):(L(e,y,e.bl_tree),P(e,o-11,7));s=i,u=(o=0)===a?(h=138,3):i===a?(h=6,3):(h=7,4)}}n(T);var q=!1;function J(e,t,r,n){P(e,(s<<1)+(n?1:0),3),function(e,t,r,n){M(e),n&&(U(e,r),U(e,~r)),i.arraySet(e.pending_buf,e.window,t,r,e.pending),e.pending+=r}(e,t,r,!0)}r._tr_init=function(e){q||(function(){var e,t,r,n,i,s=new Array(g+1);for(n=r=0;n<a-1;n++)for(I[n]=r,e=0;e<1<<w[n];e++)A[r++]=n;for(A[r-1]=n,n=i=0;n<16;n++)for(T[n]=i,e=0;e<1<<k[n];e++)E[i++]=n;for(i>>=7;n<f;n++)for(T[n]=i<<7,e=0;e<1<<k[n]-7;e++)E[256+i++]=n;for(t=0;t<=g;t++)s[t]=0;for(e=0;e<=143;)z[2*e+1]=8,e++,s[8]++;for(;e<=255;)z[2*e+1]=9,e++,s[9]++;for(;e<=279;)z[2*e+1]=7,e++,s[7]++;for(;e<=287;)z[2*e+1]=8,e++,s[8]++;for(Z(z,l+1,s),e=0;e<f;e++)C[2*e+1]=5,C[2*e]=j(e,5);O=new D(z,w,u+1,l,g),B=new D(C,k,0,f,g),R=new D(new Array(0),x,0,c,p)}(),q=!0),e.l_desc=new F(e.dyn_ltree,O),e.d_desc=new F(e.dyn_dtree,B),e.bl_desc=new F(e.bl_tree,R),e.bi_buf=0,e.bi_valid=0,W(e)},r._tr_stored_block=J,r._tr_flush_block=function(e,t,r,n){var i,s,a=0;0<e.level?(2===e.strm.data_type&&(e.strm.data_type=function(e){var t,r=4093624447;for(t=0;t<=31;t++,r>>>=1)if(1&r&&0!==e.dyn_ltree[2*t])return o;if(0!==e.dyn_ltree[18]||0!==e.dyn_ltree[20]||0!==e.dyn_ltree[26])return h;for(t=32;t<u;t++)if(0!==e.dyn_ltree[2*t])return h;return o}(e)),Y(e,e.l_desc),Y(e,e.d_desc),a=function(e){var t;for(X(e,e.dyn_ltree,e.l_desc.max_code),X(e,e.dyn_dtree,e.d_desc.max_code),Y(e,e.bl_desc),t=c-1;3<=t&&0===e.bl_tree[2*S[t]+1];t--);return e.opt_len+=3*(t+1)+5+5+4,t}(e),i=e.opt_len+3+7>>>3,(s=e.static_len+3+7>>>3)<=i&&(i=s)):i=s=r+5,r+4<=i&&-1!==t?J(e,t,r,n):4===e.strategy||s===i?(P(e,2+(n?1:0),3),K(e,z,C)):(P(e,4+(n?1:0),3),function(e,t,r,n){var i;for(P(e,t-257,5),P(e,r-1,5),P(e,n-4,4),i=0;i<n;i++)P(e,e.bl_tree[2*S[i]+1],3);V(e,e.dyn_ltree,t-1),V(e,e.dyn_dtree,r-1)}(e,e.l_desc.max_code+1,e.d_desc.max_code+1,a+1),K(e,e.dyn_ltree,e.dyn_dtree)),W(e),n&&M(e)},r._tr_tally=function(e,t,r){return e.pending_buf[e.d_buf+2*e.last_lit]=t>>>8&255,e.pending_buf[e.d_buf+2*e.last_lit+1]=255&t,e.pending_buf[e.l_buf+e.last_lit]=255&r,e.last_lit++,0===t?e.dyn_ltree[2*r]++:(e.matches++,t--,e.dyn_ltree[2*(A[r]+u+1)]++,e.dyn_dtree[2*N(t)]++),e.last_lit===e.lit_bufsize-1},r._tr_align=function(e){P(e,2,3),L(e,m,z),function(e){16===e.bi_valid?(U(e,e.bi_buf),e.bi_buf=0,e.bi_valid=0):8<=e.bi_valid&&(e.pending_buf[e.pending++]=255&e.bi_buf,e.bi_buf>>=8,e.bi_valid-=8)}(e)}},{"../utils/common":41}],53:[function(e,t,r){"use strict";t.exports=function(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}},{}],54:[function(e,t,r){(function(e){!function(r,n){"use strict";if(!r.setImmediate){var i,s,t,a,o=1,h={},u=!1,l=r.document,e=Object.getPrototypeOf&&Object.getPrototypeOf(r);e=e&&e.setTimeout?e:r,i="[object process]"==={}.toString.call(r.process)?function(e){process.nextTick(function(){c(e)})}:function(){if(r.postMessage&&!r.importScripts){var e=!0,t=r.onmessage;return r.onmessage=function(){e=!1},r.postMessage("","*"),r.onmessage=t,e}}()?(a="setImmediate$"+Math.random()+"$",r.addEventListener?r.addEventListener("message",d,!1):r.attachEvent("onmessage",d),function(e){r.postMessage(a+e,"*")}):r.MessageChannel?((t=new MessageChannel).port1.onmessage=function(e){c(e.data)},function(e){t.port2.postMessage(e)}):l&&"onreadystatechange"in l.createElement("script")?(s=l.documentElement,function(e){var t=l.createElement("script");t.onreadystatechange=function(){c(e),t.onreadystatechange=null,s.removeChild(t),t=null},s.appendChild(t)}):function(e){setTimeout(c,0,e)},e.setImmediate=function(e){"function"!=typeof e&&(e=new Function(""+e));for(var t=new Array(arguments.length-1),r=0;r<t.length;r++)t[r]=arguments[r+1];var n={callback:e,args:t};return h[o]=n,i(o),o++},e.clearImmediate=f}function f(e){delete h[e]}function c(e){if(u)setTimeout(c,0,e);else{var t=h[e];if(t){u=!0;try{!function(e){var t=e.callback,r=e.args;switch(r.length){case 0:t();break;case 1:t(r[0]);break;case 2:t(r[0],r[1]);break;case 3:t(r[0],r[1],r[2]);break;default:t.apply(n,r)}}(t)}finally{f(e),u=!1}}}}function d(e){e.source===r&&"string"==typeof e.data&&0===e.data.indexOf(a)&&c(+e.data.slice(a.length))}}("undefined"==typeof self?void 0===e?this:e:self)}).call(this,"undefined"!=typeof global?global:"undefined"!=typeof self?self:"undefined"!=typeof window?window:{})},{}]},{},[10])(10)});
;
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));

;
'use strict';
const fold=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[Đđ]/g,'d').toLowerCase().replace(/\s+/g,' ').trim()
const clean=s=>String(s??'').normalize('NFC').replace(/[\u0000-\u001f]/g,' ').replace(/\s+/g,' ').replace(/^[\s,;:.\-–]+|[\s,;:.\-–]+$/g,'').trim()
const title=s=>clean(s).toLowerCase().replace(/(^|[\s-])\p{L}/gu,m=>m.toUpperCase())
const currentYear=()=>new Date().getFullYear()
const lunar=y=>y>1000?('Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý'.split(' ')[(y-4)%10]+' '+'Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi'.split(' ')[(y-4)%12]):''
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10)
function household(){return {id:id(),label:'',group:'',members:[],addresses:[{}],ceremony:{},departed:[],ancestors:[],offerings:[],sutras:[],notes:'',checked:true,source:''}}
const roleNames={'chủ hộ':'Chủ hộ','tín chủ':'Chủ hộ','gia chủ':'Chủ hộ','người yêu':'Người yêu','chồng':'Chồng','vợ':'Vợ','con trai':'Con trai','con gái':'Con gái','con':'Con','con dâu':'Con dâu','con rể':'Con rể','trưởng nam':'Trưởng nam','thứ nam':'Thứ nam','trưởng nữ':'Trưởng nữ','thứ nữ':'Thứ nữ','cha':'Cha','mẹ':'Mẹ','bố':'Bố','ông nội':'Ông nội','bà nội':'Bà nội','ông ngoại':'Ông ngoại','bà ngoại':'Bà ngoại','cháu':'Cháu','anh':'Anh','chị':'Chị','em':'Em','ông':'Ông','bà':'Bà','cụ':'Cụ'}
function guess(name,role){
 if(/^(vợ|mẹ|chị|bà.*|.*(gái|nữ|dâu))$/i.test(role))return 'Nữ'
 if(/^(chồng|cha|bố|anh|ông.*|.*(trai|nam|rể))$/i.test(role))return 'Nam'
 if(/ thị | (lan|mai|tuyết|nhung|hương|ngọc|thảo|trang|hà|hoa|linh|yến|hằng|thúy|phương|quỳnh|hồng|hạnh|oanh|loan)$/i.test(name))return 'Nữ'
 if(/ văn | (hồ|minh|hiếu|hùng|dũng|nam|hải|khánh|tuấn|hòa|sơn|đức|dương|kiên|quang|tùng|an|bình|phúc|long)$/i.test(name))return 'Nam'
 return ''
}
const digitsVN={'không':0,'linh':0,'lẻ':0,'một':1,'mốt':1,'hai':2,'ba':3,'bốn':4,'tư':4,'năm':5,'lăm':5,'sáu':6,'bảy':7,'bẩy':7,'tám':8,'chín':9}
function smallNumber(v){
 const a=clean(v).toLowerCase().split(' ')
 if(!v)return 0
 if(/^\d{1,2}$/.test(v))return Number(v)
 let n=0
 if(a[0]==='mười'){n=10;a.shift()}
 else if(a[1]==='mươi'){n=digitsVN[a[0]]*10;a.splice(0,2)}
 else if(['linh','lẻ'].includes(a[0]))a.shift()
 if(a.length>1)return NaN
 return n+(a.length?(digitsVN[a[0]]??Number(a[0])):0)
}
// A recognizer can mix digits and words in a single birth year ("2 lẻ 6").
function normalizeBirthShortcut(s){
 return s.replace(/(?<!\p{L})((?:sinh (?:vào )?năm|năm sinh|sinh|s\.?n\.?)[ \t]*[:\-]?[ \t]*)(?:2|hai)(?:[ \t]+(?:nghìn|ngàn)(?:[ \t]+không trăm)?)?[ \t]+(?:lẻ|linh)[ \t]+([1-9]|một|hai|ba|bốn|tư|năm|sáu|bảy|bẩy|tám|chín)(?![\p{L}\d]|[./-]\d|[ \t]+(?:mươi|trăm|nghìn|ngàn)(?!\p{L}))/giu,
  (_,cue,unit)=>cue+(2000+smallNumber(unit)))
}
function numbers(s){
 s=normalizeBirthShortcut(s)
 // Short readings only belong to a year when a birth cue introduces them.
 s=s.replace(/(?<!\p{L})((?:sinh (?:vào )?năm|năm sinh|sinh|sn)\s*[:\-]?\s+)(?:hai (?:nghìn|ngàn)(?: không trăm)?|hai không)\s+(một|hai|ba|bốn|tư|năm|sáu|bảy|bẩy|tám|chín)(?!\p{L})(?!\s+(?:mươi|nghìn|ngàn|trăm|không|linh|lẻ|một|mốt|lăm|hai|ba|bốn|tư|năm|sáu|bảy|bẩy|tám|chín)(?!\p{L}))/giu,
  (_,cue,u)=>cue+(2000+smallNumber(u)))
 s=s.replace(/(?<!\p{L})((?:sinh (?:vào )?năm|năm sinh|sinh|sn)\s*[:\-]?\s+)(một chín|hai không)\s+((?:\p{L}+ mươi|mười)(?: (?:mốt|một|hai|ba|bốn|tư|lăm|năm|sáu|bảy|bẩy|tám|chín))?)(?!\p{L})/giu,
  (m,cue,base,end)=>Number.isInteger(smallNumber(end))?cue+((/^hai/i.test(base)?2000:1900)+smallNumber(end)):m)
 const one=Object.keys(digitsVN).join('|')
 const unit='(?:'+one+'|[0-9])'
 const tens='(?:(?:'+unit+' +mươi|mười)(?: +'+unit+')?|(?:linh|lẻ) +'+unit+'|[0-9]{1,2})'
 const full=new RegExp('(?<![\\p{L}\\d])((?:một +)?(?:nghìn|ngàn) +chín +trăm|hai +(?:nghìn|ngàn)(?: +không +trăm)?)(?: +('+tens+'))?(?![\\p{L}\\d])','giu')
 const serial=new RegExp('(?<![\\p{L}\\d])(1|2|một|hai) *(9|0|chín|không) *('+unit+') *('+unit+')(?![\\p{L}\\d])','giu')
 const digit=x=>digitsVN[x.toLowerCase()]??Number(x)
 let a=s.replace(full,(m,base,end='')=>{
  const n=smallNumber(end)
  return Number.isInteger(n)&&n>=0&&n<=99?String((/^hai/i.test(base)?2000:1900)+n):m
 }).replace(serial,(m,...args)=>{
  const year=args.slice(0,4).map(digit).join('')
  return /^(19|20)\d\d$/.test(year)?year:m
 })
 // Only apply shortened readings after an explicit birth year cue.
 a=a.replace(/((?:sinh năm|năm sinh|sinh|sn) *[:\-]? *)(mười chín|hai mươi) +((?:\p{L}+ +mươi|mười|linh|lẻ)(?: +(?:mốt|một|hai|ba|bốn|tư|lăm|năm|sáu|bảy|bẩy|tám|chín))?)(?!\p{L})/giu,(m,cue,base,end)=>{
  const n=smallNumber(end)
  return Number.isInteger(n)?cue+(smallNumber(base)*100+n):m
 })
 return a.replace(/((?:ngày cúng|ngày lễ|cúng ngày|sinh ngày|ngày sinh) +)(?:mùng |mồng )?([\p{L}\d ]{1,22}?) +tháng +([\p{L}\d ]{1,22}?)( +nhuận)? +năm +(\d{4})(?!\d)/giu,(m,cue,d,mo,leap,y)=>{
  const day=smallNumber(d),month=/^giêng$/i.test(mo)?1:/^chạp$/i.test(mo)?12:smallNumber(mo)
  return day>=1&&day<=31&&month>=1&&month<=12?cue+day+'/'+month+'/'+y+(leap||''):m
 })
}
function ceremonyPlace(value){
 if(typeof value!=='string')return value
 return value.normalize('NFC').replace(/(?<![\p{L}\p{M}\d])đền[ \t]+hùng(?![\p{L}\p{M}\d])/giu,'Đền Hùng')
}
function normalizeNames(raw,households){
 raw=raw.normalize('NFC').replace(/((?:nơi cúng|cúng tại)\s*:?\s*)đền[ \t]+hùng(?![\p{L}\p{M}\d])/giu,'$1Đền Hùng')
 const names=new Map()
 for(const h of households)for(const m of h.members){
  if(!m.name?.includes(' ')||m.name.length>350||!/^[\p{L}\p{M} -]+$/u.test(m.name))continue
  names.set(m.name.toLowerCase(),m.name)
 }
 for(const name of names.values()){
  const pattern=name.replace(/ +/g,'[ \\t]+')
  raw=raw.replace(new RegExp('(?<![\\p{L}\\p{M}])'+pattern+'(?![\\p{L}\\p{M}])','giu'),()=>name)
 }
 return raw
}

// Convert numbers only after a house, alley or similar label. Leave street names alone.
function spokenStreet(s){
 const digit='(?:'+Object.keys(digitsVN).join('|')+')'
 const tokens='(?:'+digit+'|mười|mươi|trăm)'
 const label='số nhà|số|ngõ|ngách|hẻm|tổ dân phố|tổ|tầng'
 const component=new RegExp('(?<!\\p{L})('+label+')\\s+('+tokens+'(?:\\s+'+tokens+'){0,5})(?!\\p{L})','giu')
 const read=value=>{
  const v=value.toLowerCase().split(/\s+/)
  if(v.every(x=>x in digitsVN)&&!['linh','lẻ'].includes(v[0]))return v.map(x=>digitsVN[x]).join('')
  let n=0
  if(v[1]==='trăm'&&digitsVN[v[0]]>0){n=digitsVN[v[0]]*100;v.splice(0,2)}
  const tail=smallNumber(v.join(' '))
  return Number.isInteger(tail)&&tail>=0&&tail<100?String(n+tail):value
 }
 s=s.replace(component,(_,key,v)=>key+' '+read(v))
 return s.replace(new RegExp('((?:'+label+')\\s+\\d+[a-z]?)\\s+(?:trên|gạch chéo|chia)\\s+('+tokens+'(?:\\s+'+tokens+'){0,5})(?!\\p{L})','giu'),
  (m,start,v)=>/^\d+$/.test(read(v))?start+'/'+read(v):m)
}
function people(str){
 let arr=[],s=clean(str.replace(/\n/g,';')).replace(/(?:gia quyến|họ và tên|họ tên|thành viên|tên là)(?: số \d+)?\s*[:\-]?/gi,' ').replace(/(?<!\p{L})(?:sinh (?:vào )?năm|năm sinh|sinh ngày|ngày sinh|sinh|s\.?n\.?|(?<!thị |văn )năm(?=\s+\d{4}))\s*[:\-]?\s*(?=\d)/giu,' ')
 s=s.replace(/(\d{4})\s*\)?\s*(?:,?\s*(?:giới tính\s*)?(nam|nữ))(?=$|[,.;\s])/gi,'$1 $2;').replace(/(\d{4})(?!\d)(?!\s+(?:nam|nữ);)/gi,'$1;')
 for(let part of s.split(/[;\n]+/)){
  part=clean(part.replace(/\b\d{1,2}[\/.]\d{1,2}[\/.](?=\d{4})/g,'').replace(/[(),]/g,' '))
  part=clean(part.replace(/^(?:(?:và|gồm|tiếp theo|sau đó|rồi đến|tiếp đến|còn|xin chào|dạ|vâng|ờ|ừ)[,.\s]+|người (?:thứ |số )?\d+[:. ]+)+/iu,'').replace(/^(?:tôi|mình)\s+(?:(?:tên|là)\s+)?/iu,''))
  if(!part)continue
  let year=part.match(/\b(?:1[6-9]|20)\d{2}\b/)?.[0]||''
  let g=part.match(/(?:giới tính\s*[: ]+\s*|\d{4}\s+)(nam|nữ)(?!\p{L})/iu)?.[1]
  part=clean(part.replace(/giới tính\s*[: ]+\s*(nam|nữ)/gi,'').replace(/\d{4}(?:\s+(?:nam|nữ))?/gi,''))
  if(!part)continue
  let role=Object.keys(roleNames).sort((a,b)=>b.length-a.length).find(k=>part.toLowerCase().startsWith(k+' ')||part.toLowerCase().startsWith(k+':'))
  if(role)part=clean(part.slice(role.length)).replace(/^(?:(?:của )?(?:tôi|mình|tui|chúng tôi|nhà tôi|em|con|cháu)\s+)?(?:tên là |là |tên )?/iu,'')
  if(!part)continue
  let name=title(part),relation=roleNames[role]||'',gender=g?title(g):guess(name,relation)
  arr.push({role:relation,name,year,gender,guessed:!!gender&&!g})
 }
 const head=arr.findIndex(v=>v.role==='Chủ hộ')
 if(head>0)arr.unshift(...arr.splice(head,1))
 if(arr.length)arr[0].role='Chủ hộ'
 return arr
}
const streetLabels='tổ dân phố|thành phố|thị trấn|thị xã|khu phố|thôn|xóm|phường|xã|quận|huyện|tỉnh|ấp|bản|ngõ|ngách|đường|phố|số nhà|số|tầng|tổ|khu|tp\\.?'
function address(raw){
 let s=clean(raw).replace(/(?<!\p{L})(?:tp\.?\s*)?hcm(?!\p{L})/giu,'thành phố Hồ Chí Minh').replace(/(?<!\p{L})(?:tp\.?\s*)?hn(?!\p{L})/giu,'thành phố Hà Nội')
  .replace(/(^|[\s,;])(p|q|h|tp)\.\s*(?=[\p{L}\d])/giu,(_,sep,k)=>sep+({p:'phường ',q:'quận ',h:'huyện ',tp:'thành phố '})[k.toLowerCase()])
  .replace(/\bTP\s+/gi,'thành phố ')
 if(!s)return {}
 s=spokenStreet(s).replace(/((?:số nhà|số|ngách|ngõ|hẻm)\s+\d+[a-z]?)\s+(?:trên|gạch chéo|chia)\s+(\d+[a-z]?)(?![\p{L}\d])/giu,'$1/$2')
 s=s.replace(/((?:[,\s]|^))(Hà Nội|Hồ Chí Minh|Đà Nẵng|Hải Phòng|Cần Thơ|Huế)$/i,(m,a,b,i,str)=>/(?:thành phố|tỉnh|phường|xã|đường|quận|huyện)\s*$/i.test(str.slice(0,i))?m:a+'thành phố '+b)
 let matches=[...s.matchAll(new RegExp('(?:^|[ ,;])('+streetLabels+')(?=[ :])','giu'))],x={detail:''},p=[]
 const first=clean(s.slice(0,matches.length?matches[0].index:s.length));if(first)p.push(first)
 for(let i=0;i<matches.length;i++){
  const m=matches[i],label=m[1].toLowerCase(),name=clean(s.slice(m.index+m[0].length,matches[i+1]?.index))
  const key=/^tỉnh|^thành phố|^tp/.test(label)?'city':/^(quận|huyện|thị xã)$/.test(label)?'district':/^(xã|phường|thị trấn)$/.test(label)?'ward':''
  if(key&&name){if(x[key])p.push(x[key]);x[key]=label+' '+title(name)}
  else p.push(clean(label+' '+(/^(đường|phố|thôn|xóm|ấp|bản|khu phố)$/.test(label)&&/^[\p{L} -]+$/u.test(name)?title(name):name)))
 }
 x.detail=p.join(', ')
 return infer(x)
}
function addrText(a={}){return [a.detail,a.ward,a.district,a.city].filter(Boolean).join(', ')}
const adminTypes='tỉnh|thành phố|thị trấn|quận|huyện|thị xã|phường|xã|thôn|xóm|đường|phố|tổ dân phố|khu phố|ngõ|ngách|ấp|bản|số nhà|số|tầng|tổ|khu'.split('|').sort((a,b)=>b.length-a.length)
const adminRe=new RegExp('^('+adminTypes.join('|')+')\\s+(.+)$','i')
const adminSuffix=new RegExp('^(.+?) ('+adminTypes.join('|')+')$','i')
function oldAddr(s){const m=s?.match(adminRe);return m?m[2]+' '+m[1].toLowerCase():s}
function normalAddr(s){return clean(s).replace(adminSuffix,'$2 $1')}
function deceased(s,ancestor){
 let x={},rest=clean(s),match
 function cut(re,key){if((match=rest.match(re))){x[key]=clean(match[1]);rest=clean(rest.replace(match[0],' '))}}
 cut(/(?:an táng tại|an táng|táng tại|nơi an táng)\s*[: ]+(.+)$/i,'burial')
 cut(/(?:ngày mất|mất ngày|ngày giỗ|mất)\s*[: ]*(\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{4})?|\d{4})/i,'death')
 cut(/(?:sinh năm|năm sinh|sinh)\s*[: ]*(\d{4})/i,'year')
 cut(/(?:tuần cúng|tuần)?\s*(49 ngày|100 ngày|tứ cửu|bách nhật|húy nhật|giỗ đầu|giỗ hết|tiểu tường|đại tường|tam nhật)/i,'week')
 if(x.week)x.week=({'49 ngày':'Tứ cửu','100 ngày':'Bách nhật','giỗ đầu':'Tiểu tường','giỗ hết':'Đại tường'})[x.week.toLowerCase()]||x.week
 cut(/(?:người đứng cúng\s*[: ]*)?((?:cha mẹ|con|cháu|anh|chị|em|vợ|chồng|pháp tử)\s+cúng\s+(?:ông nội|bà nội|ông ngoại|bà ngoại|cha|mẹ|em|anh|chị|vợ|chồng|con))/i,'sponsor')
 cut(/(?:giới tính\s*[: ]*)?(nam|nữ)(?=$|[,;])/i,'gender')
 cut(/^(?:xưng hô\s*[: ]*)?(ông nội|bà nội|ông ngoại|bà ngoại|ông|bà|cha|mẹ|cụ ông|cụ bà|cụ|hiển khảo|hiển tỷ)\s+/i,'role')
 x.name=title(rest.replace(/^(?:họ tên|tên người mất|hương linh)\s*[: ]*/i,'').replace(/[,;]+/g,' '))
 if(!x.gender&&!ancestor)x.gender=guess(x.name,x.role||'')
 return x
}
// Infer a residential address only inside the household introduction, never inside notes or ceremony fields.
const homeCue=/(?:^|[\s,;.:])(?:(?:(?:cả nhà|gia đình|nhà)(?: tôi| mình)?|(?:chúng )?tôi|hiện|hiện đang|đang|cùng|sinh sống|sống)\s+ở(?:\s+tại)?|nhà tại|(?:sinh sống|sống)\s+tại|nhà(?=\s+số\s*(?:\d|không|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười))|(?:ở(?: tại)?|tại)(?=\s+(?:\d|số|ngõ|ngách|phố|đường|thôn|xóm|ấp|bản|xã|phường|quận|huyện|tỉnh|thành phố)))(?:\s*:\s*|\s+)/iu
const streetStart=/^(?=(?:số(?: nhà)?\s*\d|(?:ngõ|ngách|đường|phố|phường|thôn|xóm|ấp|bản|xã|quận|huyện|tỉnh|thành phố)\s+[\p{L}\d]|\d+[a-z]?\s+(?:đường|phố|ngõ|ngách)\s))/iu
function splitHome(intro){
 const cue=homeCue.exec(intro)
 if(cue)return [intro.slice(0,cue.index),intro.slice(cue.index+cue[0].length)]
 // A bare street must follow a year or a separator to avoid splitting people's names.
 const bare=/(?:\b(?:1[6-9]|20)\d{2}(?:[ \t]+(?:nam|nữ))?(?!\d)[\s.,;:-]+|[,;\n]\s*)/giu
 for(const match of intro.matchAll(bare)){
  const rest=intro.slice(match.index+match[0].length)
  // A surname such as Đường can start the next person, even without a role.
  if(/^(?:đường|phố|bản|tổ|khu|xã|ấp|thôn|huyện|tỉnh)\s+(?:[\p{L}-]+\s+){1,6}(?:(?:sinh (?:vào )?năm|năm sinh|sn|sinh(?: ngày)?)\s*[:\-]?\s*)?(?:\d{1,2}[/.]\d{1,2}[/.])?(?:19|20|1[6-8])\d{2}(?!\d)/iu.test(rest))continue
  if(streetStart.test(rest))return [intro.slice(0,match.index+match[0].length),rest]
 }
 return [intro,'']
}
function parseOne(raw){
 const h=household();h.source=raw;h.addresses=[]
 const request=raw.match(/(?:^|[\s,.;])(?:làm|viết|xin)\s+(?:cho\s+)?sớ\s+([^.;\n]+)/iu)
 if(request){
  h.requests=request[1].split(/\s+và\s+|,/i).map(x=>clean(x).replace(/^sớ\s+/i,'')).filter(Boolean)
  h.notes='Yêu cầu sớ '+clean(request[1])+'. '
  raw=raw.replace(request[0],' ')
 }
 let s=numbers(raw).replace(/(?:địa chỉ thường trú|địa chỉ hiện tại|địa chỉ nhà(?: ở)?|đ\/c\s*:)/gi,'địa chỉ ').replace(/^\s*(?:nhà|gia đình)\s+(?:ông|bà|anh|chị)\s+/i,'').replace(/\r/g,'').replace(/(?:địa chỉ|nơi ở|đang cư trú tại|thường trú tại|cư trú tại|trú tại|ngụ tại)\s*(?:là\s+)?(?:số\s*([123])\s*:|:)?/gi,(_,n)=>'|address|').replace(/(?:chính tiến|chánh tiến)\s*[:]?/gi,'|departed|').replace(/gia tiên\s*[:]?/gi,'|ancestors|').replace(/(?:nơi cúng|cúng tại)\s*[:]?/gi,'|place|').replace(/(?:ngày cúng|ngày lễ|cúng ngày)\s*[:]?/gi,'|date|').replace(/giờ cúng\s*[:]?/gi,'|hour|').replace(/ghi chú\s*[:]?/gi,'|notes|')
 const a=s.split('|')
 const [family,home]=splitHome(a[0])
 h.members=people(family.replace(/\n/g,';'))
 if(clean(home))h.addresses.push(address(home))
 for(let i=1;i<a.length;i+=2){
  const k=a[i],v=clean(a[i+1])
  if(!v)continue
  if(k==='address')h.addresses.push(address(v))
  if(['departed','ancestors'].includes(k))h[k].push(...v.split(/\s*;\s*/).filter(Boolean).map(t=>deceased(t,k==='ancestors')))
  if(k==='place')h.ceremony.place=ceremonyPlace(v)
  if(k==='hour')h.ceremony.hour=normalizeHour(v)||v
  if(k==='date'){h.ceremony.leap=/nhuận/i.test(v);const nums=v.match(/\d+/g)||[];[h.ceremony.day,h.ceremony.month,h.ceremony.year]=nums;if(!nums.length)h.notes+=' Ngày cúng '+v}
  if(k==='notes')h.notes+=v
 }
 if(!h.addresses.length)h.addresses=[{}]
 return h
}
// Suggest edits to the source, never guess the century or silently apply a choice.
function readingQuestions(text){
 const questions=[]
 const add=(start,phrase,prompt,choices)=>questions.push({start,end:start+phrase.length,phrase,prompt,choices})
 const short=/(?<!\p{L})(?:sinh (?:vào )?năm|năm sinh|s\.?n\.?)\s*[:\-]?\s*(\d{2}|(?:hai|ba|bốn|năm|sáu|bảy|bẩy|tám|chín) mươi(?: (?:mốt|một|hai|ba|bốn|tư|lăm|năm|sáu|bảy|bẩy|tám|chín))?|(?:không|mười|hai|ba|bốn|năm|sáu|bảy|bẩy|tám|chín) (?:một|hai|ba|bốn|tư|lăm|năm|sáu|bảy|bẩy|tám|chín|không))(?![\p{L}\d/]|[.-]\d)(?!\s+(?:mươi|trăm|nghìn|ngàn|một|mốt|lăm|hai|ba|bốn|tư|năm|sáu|bảy|bẩy|tám|chín|không|linh|lẻ)(?!\p{L}))/giu
 const family=text.split(/(\n\s*\n+)/u)
 let offset=0
 for(const block of family){
  const intro=block.split(/(?:địa chỉ|nhà ở|nơi ở|trú tại|ngụ tại|ghi chú|gia tiên|chính tiến|ngày cúng|cúng tại|nơi cúng|giờ cúng)/iu,1)[0]
  const correction=/(?<!\p{L})(?:sinh (?:vào )?năm|năm sinh|sn)\s*[:\-]?\s*((19\d{2}|20\d{2})[,.\s]+(?:hay(?: là)?|hoặc|(?:à[,\s]+)?nhầm|ý (?:tôi|mình) là|à không|không phải|đúng ra là)[,.\s]+(?:là )?(?:sinh năm )?(19\d{2}|20\d{2}))(?!\d)/giu
  for(const m of intro.matchAll(correction)){
   const choices=[...new Set([m[2],m[3]])].map(y=>[y,y])
   add(offset+m.index+m[0].length-m[1].length,m[1],'Bạn muốn giữ năm sinh nào?',choices)
  }
  for(const m of intro.matchAll(short)){
   if(numbers(m[0])!==m[0])continue
   const v=m[1].toLowerCase(),parts=v.split(' ')
   const yy=parts.length===2&&parts.every(x=>x in digitsVN)?digitsVN[parts[0]]*10+digitsVN[parts[1]]:smallNumber(v)
   if(!Number.isInteger(yy))continue
   const choices=[2000+yy,1900+yy].filter(y=>y<=currentYear()).map(y=>[String(y),String(y)])
   add(offset+m.index+m[0].length-m[1].length,m[1],'Bạn muốn ghi năm sinh nào?',choices)
  }
  const street=/(?:\b(?:19|20)\d{2}[\s,.;:-]+)(đường\s+(?:[\p{L}-]+\s+){1,3}[\p{L}-]+)(?=\s*(?:$|[,.;\n]))/giu
  for(const m of intro.matchAll(street)){
   const v=m[1]
   // Do not turn following people into part of a proposed address.
   if(/(?:sinh năm|năm sinh|\b(?:19|20)\d{2}\b)/iu.test(intro.slice(m.index+m[0].length)))continue
   if(/\s(?:tại|ở|xã|quận|phường|huyện|thành phố|tỉnh|ngõ|số|sinh|năm|vợ|chồng|con)\s/iu.test(v+' '))continue
   add(offset+m.index+m[0].length-v.length,v,'Đây là tên người hay tên đường?',[
    ['Thành viên · '+title(v),'thành viên '+title(v)],['Địa chỉ · '+clean(v),'địa chỉ '+clean(v)]])
  }
  offset+=block.length
 }
 return questions.sort((a,b)=>a.start-b.start)
}
// Speech engines sometimes return "hội" for the household command.
// Match the whole phrase only, not nouns such as "lễ hội" in the notes.
function householdBreaks(text){
 return text.normalize('NFC').replace(/(?<![\p{L}\p{M}\d])(hộ|hội)\s+tiếp\s+theo(?![\p{L}\p{M}\d])(?:[ \t]+là(?!\p{L}))?[ \t]*[,:;.!?…–-]?[ \t]*/giu,
  (match,word,offset,source)=>{
   if(/^hội$/iu.test(word)&&/(?:^|[^\p{L}])(?:lễ|đại|xã|cơ|pháp|hiệp|quốc|ngày|dự|ghi chú)[ \t]+$/iu.test(source.slice(Math.max(0,offset-32),offset)))return match
   return '\n\n'
  }).replace(/[ \t]+\n\n/g,'\n\n')
}
function parseBatch(text){
 const s=householdBreaks(text).replace(/\r/g,'').trim().replace(/\n\s*\n+(?=\s*(?:nhà ở|địa chỉ|nơi ở|nhà số|thường trú tại|cư trú tại)\s*[:\s])/giu,'\n')
 const parts=s.replace(/(?:^|[,. ;\n])(?:hộ(?: gia đình)?|gia đình)\s*(?:số |thứ )?(?:\d{1,2}|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)(?!\p{L})\s*[:.,\-]?/giu,'\n\n').split(/\n\s*\n+/).map(v=>v.trim()).filter(Boolean)
 if(parts.length>10)throw Error('Tối đa 10 hộ một lần. Vui lòng chia nội dung thành nhiều lượt.')
 if(!parts.length)throw Error('Hãy nhập ít nhất một họ tên.')
 return parts.map(parseOne)
}
function validate(h){
 let a=h.members.filter(x=>x.name)
 if(!a.length||!h.members[0]?.name)return 'Cần có họ tên chủ hộ.'
 if(h.members.some(x=>!x.name&&(x.gender||x.year||x.role))||[...h.departed,...h.ancestors].some(x=>!x.name))return 'Hãy điền họ tên hoặc xóa dòng còn thiếu.'
 if(a.some(x=>x.han&&!/^\p{Script=Han}{1,50}$/u.test(String(x.han).replace(/\s/g,''))))return 'Chữ Hán Nôm cần từ 1 đến 50 chữ, không kèm ký hiệu.'
 if(a.some(x=>x.year&&(!/^\d{4}$/.test(x.year)||+x.year<1500||+x.year>currentYear()+1)))return 'Năm sinh cần đủ 4 chữ số và phù hợp.'
 for(const [key,label,limit] of [['offerings','Tiến mã',30],['sutras','Tụng kinh',10]]){
  const rows=h[key]||[]
  if(rows.length>limit)return label+' chỉ có tối đa '+limit+' dòng.'
  if(rows.some(x=>!String(x.name||'').trim()||x.quantity&&!/^[1-9]\d{0,8}$/.test(x.quantity)))return label+' cần tên và số lượng nguyên dương nếu có.'
 }
 const c=h.ceremony
 if((c.day&&(+c.day>30||+c.day<1))||(c.month&&(+c.month>12||+c.month<1))||(c.year&&!/^\d{4}$/.test(c.year)))return 'Kiểm tra lại ngày, tháng và năm cúng âm lịch.'
 return ''
}

const wordMap=Array.from({length:8},()=>new Map)
const compact=s=>s.toLowerCase().replace(/\s+/g,'')
for(let [s,z,k] of Dict.words)if(k<8&&!wordMap[k].has(compact(s)))wordMap[k].set(compact(s),z)
function toHan(s,area=false,missing=null){
 let t=clean(s).split(/[\s‐‑-]+/u).filter(Boolean)
 const out=t.map((v,i)=>{
  if(area)return wordMap[7].get(compact(v))||v
  if(/^\p{Script=Han}+$/u.test(v))return v
  const value=wordMap[i?3:2].get(compact(v))
  if(v&&!value)missing?.push(v)
  return value||'□'
 })
 return s?out.join(''):''
}
// A partial dictionary match is not a verified spelling of the whole name.
function nameReading(name){
 const missing=[]
 const han=toHan(name,false,missing)
 const unresolved=[...new Set(missing)]
 return unresolved.length?'Chưa tra được “'+unresolved.join('”, “')+'”':han
}
function infer(x){
 let parts=x.detail.replace(/,/g,' ').split(/\s+/).filter(Boolean)
 for(const [key,k,rx,unit]of [['city',4,/省$/,'tỉnh'],['district',5,/縣$/,'huyện'],['ward',6,/社$/,'xã']]){
  if(x[key]||(k<6&&x.ward))continue
  if(key==='ward'&&/^(?:số(?: nhà)? )?\d+[a-z]?\s+\p{L}/iu.test(x.detail)&&!x.detail.includes(','))continue
  // Don't infer a ward from a street name (e.g. đường Nguyễn Thị Minh Khai).
  const last=x.detail.split(/[,;]/).at(-1).trim()
  if(/(?:^|\s)(?:đường|phố|ngõ|ngách|hẻm)\s+/iu.test(last)&&!/(?:^|\s)(?:khu phố|tổ dân phố)\s+/iu.test(last))continue
  for(let len=Math.min(4,parts.length);len>=2;len--){
   const place=parts.slice(-len).join(' '),v=wordMap[k].get(compact(place))
   if(!v||streetLabels.split('|').some(l=>compact(parts.at(-len-1)||'')===l))continue
   const type=rx.test(v)?unit:(k===4?'thành phố':k===5?'quận':/市鎮$/.test(v)?'thị trấn':'phường')
   x[key]=type+' '+title(place);parts.splice(-len);x.inferred=true;break
  }
 }
 if(x.inferred)x.detail=parts.join(' ')
 if(/^\d+\s/.test(x.detail))x.detail=x.detail.replace(/^(\d+)\s+/,'số nhà $1, ')
 return x
}


const hourList=['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi','Lương','Cát']

function normalizeHour(input){
 const value=clean(input).toLowerCase().normalize('NFC')
 const exact=hourList.find(t=>t.toLowerCase()===value)
 if(exact)return exact
 if(value==='tị')return 'Tỵ'
 const matches=hourList.filter(t=>fold(t)===fold(value))
 return matches.length===1?matches[0]:undefined
}

// Vietnamese calendar year data from lunar-date-vn 1.0.6 (ISC), Hieu-BuiMinh / Ho Ngoc Duc.
const moonCodes=[3951576,6441696,5023088,3691733,6083168,4512080,3233108,5658272,4233936,2774482,5262048,3843510,6333648,4772432,3396181,5813568,4380320,2928034,5412272,4147575,6572400,5022896,3585205,6056528,4615504,3222356,5647200,4232560,2904818,5261680,3827046,6214816,4778576,3369621,5790416,4467552,3114723,5411552,4049111,6474064,5035168,3528870,5944656,4609696,3253684,5645776,4231888,2806450,5286224,3716439,6188192,4765008,3494741,5787040,4367792,3097971,5526192,3975592,6351184,5008032,3583654,5942096,4606816,3189476,5678448,4215392,2683491,5167424,3726151,6084256,4757200,3427797,5917392,4367568,2938036,5419600,3986776,6337856,4896160,3626406,6067632,4606384,3189108,5678256,4237904,2730578,5139744,3779911,6204256,4756336,3427061,5917040,4482224,2913443,5302864,4024920,6444704,4893392,3577557,6066912,4639072,3070292,5559456,4119120,2782546,5133984,3712935,6202832,4887216,3320501,5810512,4371616,2931364,5287248,3954137,6441888,5023152,3625334,6050416,4614448,3176756,5532320,4107600,2775890,5262176,3712742,6202592,4772448,3336805,5690656,4250272,2971299,5396176,3951355,6441424,5022928,3657910,5943888,4502816,3071269,5551520,4085200,2774450,5261744,3843447,6202544,4762192,3387989,5795104,4238688,2968419,5395312,4082152,6343024,5002416,3631270,5954128,4479648,3122852,5548752,4215520,2675427,5163344,3724631,6214816,4643152,3300693,5789344,4368080,2905556,5395120,3975608,6465840,4895888,3454630,5942608,4609440,3058532,5547376,4215472,2797939,5138736,3697463,6187680,4762960,3353301,5778272,4367728,3035876,5296480,3860824,6346016,4905616,3496614,5920464,4598496,3189204,5546704,4116816,2681170]
function moonYear(y){
 const code=moonCodes[y-1900]
 if(!code)return []
 let start=Date.UTC(y,0,1)/86400000+(code>>17)
 const rows=[]
 function add(month,leap,days){rows.push({month,leap,days,start});start+=days}
 for(let m=1;m<=12;m++){
  add(m,false,29+((code>>(16-m))&1))
  if((code&15)===m)add(m,true,29+((code>>16)&1))
 }
 return rows
}
function solarToLunar(s){
 if(!/^\d{4}-\d\d-\d\d$/.test(s)||s<'1900-01-31'||s>'2099-12-31')return null
 const day=Date.parse(s)/86400000
 if(!Number.isInteger(day)||new Date(day*86400000).toISOString().slice(0,10)!==s)return null
 for(let y=+s.slice(0,4);y>=+s.slice(0,4)-1;y--){
  const m=moonYear(y).find(r=>r.start<=day&&r.start+r.days>day)
  if(m)return {day:String(day-m.start+1),month:String(m.month),year:String(y),leap:m.leap}
 }
 return null
}
function validMoon(c){
 return moonYear(+c.year).some(m=>m.month===+c.month&&m.leap===!!c.leap&&+c.day>=1&&+c.day<=m.days)
}

;
'use strict';
// This adapter only writes a new copy of a supplied blank workbook.
function column(i){return i>0?column(Math.floor((i-1)/26))+String.fromCharCode(65+(i-1)%26):''}
function numeric(s){return [...s].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)}
const xmlEscape=s=>String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const xmlUnesc=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&')
// Quốc Ngữ has one extra ceremony row before Chính tiến.
function toCells(h,n,k='Qu'){
 const offset=k==='Qu'?1:0
 const c=3+4*n, rows={}
 function put(r,j,v,num=false){
  if(v===undefined||v===null||v==='')return
  const data=String(v).trim().normalize('NFC')
  if(!data)return
  ;(rows[r]??={})[c+j]=num&&/^\d+$/.test(data)?+data:data
 }
 if(h.members.length>50||h.addresses.length>3||h.ancestors.length>50||h.departed.length>4)throw Error('Vượt giới hạn của sổ gốc cho một hộ. Kiểm tra lại gia quyến, địa chỉ, chính tiến và gia tiên.')
 h.members.forEach((v,i)=>{[v.role==='Chủ hộ'?'':v.role,v.name,v.year,v.gender].forEach((a,j)=>put(i+6,j,a,j===2))})
 h.addresses.forEach((a,i)=>{
  let lines=(a.detail||'').split(/[,;\n]+/).map(clean).filter(Boolean).reverse()
  if(lines.length>10)throw Error('Địa chỉ có quá 10 phần chi tiết.')
  ;[a.city,a.district,a.ward,...lines].forEach((s,r)=>put(58+r,i,oldAddr(s)))
  put(71,i,a.type);put(72,i,a.note)
 })
 let v=h.ceremony
 ;[ceremonyPlace(v.place),v.year,v.month,v.day,v.hour,v.main,...(offset?[v.sub]:[]),v.note].forEach((a,i)=>put(74+i,0,a,i>=1&&i<=3))
 h.departed.forEach((v,j)=>{
  let [day,month,year]=(v.death||'').split(/[-/.]/)
  if(day?.length===4&&!month){year=day;day=''}
  ;[v.sponsor,v.name,v.gender?.toLowerCase(),v.year,year,month,day,v.hour,v.week,v.role,v.burial].forEach((a,i)=>put(82+offset+i+(i===10?1:0),j,a,i>2&&i<7))
 })
 h.ancestors.forEach((v,i)=>[v.role,v.name,v.death,v.burial].forEach((a,j)=>put(101+offset+i,j,a)))
 for(const [key,first,limit] of [['offerings',153,30],['sutras',185,10]]){
  const rows=h[key]||[]
  if(rows.length>limit)throw Error('Vượt số dòng của sổ gốc ở phần tiến mã hoặc tụng kinh.')
  rows.forEach((item,i)=>{
   put(first+offset+i,0,item.name)
   put(first+offset+i,1,item.quantity,true)
   if(key==='offerings')put(first+offset+i,2,item.unit)
  })
  put(first+offset+limit,0,h[key+'Note'])
 }
 put(202,0,h.notes)
 return rows
}
function inject(xml,rows){
 const found=new Set()
 const result=xml.replace(/<row\b[^>]*\br="(\d+)"[^>]*>[\s\S]*?<\/row>/g,(whole,r)=>{
  let changes=rows[r];if(!changes)return whole
  found.add(r)
  const queue=Object.keys(changes).map(Number).sort((a,b)=>a-b)
  function cell(i,style=''){
   const v=changes[i],s='<c r="'+column(i)+r+'"'+style
   return typeof v==='number'?s+'><v>'+v+'</v></c>':s+' t="inlineStr"><is><t xml:space="preserve">'+xmlEscape(v)+'</t></is></c>'
  }
  let row=whole.replace(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>[\s\S]*?<\/c>)/g,(old,letter,attrs)=>{
   if(!queue.length)return old
   const i=numeric(letter);let out=''
   while(queue.length&&queue[0]<i)out+=cell(queue.shift())
   return out+(queue[0]===i?cell(queue.shift(),attrs.match(/ s="\d+"/)?.[0]||''):old)
  })
  return row.slice(0,-6)+queue.map(i=>cell(i)).join('')+'</row>'
 })
 if(found.size!==Object.keys(rows).length)throw Error('Thiếu hàng trong mẫu nguồn. Hãy kiểm tra dữ liệu.')
 return result
}
const xmlDoc=s=>new DOMParser().parseFromString(s,'application/xml')
async function workbookInfo(z){
 const path='xl/workbook.xml'
 const xml=await z.file(path)?.async('string')
 if(!xml||xml.length>4000000)throw Error('Không đọc được sổ Excel.')
 const sheets=[...xmlDoc(xml).getElementsByTagName('sheet')]
 const rels=[...xmlDoc(await z.file('xl/_rels/workbook.xml.rels').async('string')).getElementsByTagName('Relationship')]
 function sheet(name){
  const i=sheets.findIndex(el=>el.getAttribute('name')===name)
  const t=rels.find(el=>el.getAttribute('Id')===sheets[i]?.getAttribute('r:id'))?.getAttribute('Target')
  if(!t||!/^([\x2f]xl\/)?worksheets\/sheet\d+\.xml$/.test(t))throw Error('Không thấy trang '+name+' trong sổ Excel.')
  return {i,path:t.startsWith('/')?t.slice(1):'xl/'+t}
 }
 return {xml,sheet}
}
// Only the downloaded workbook is changed. Preserve native paper sizes,
 // margins, cells, styles, formulas, printer relationships and sheet names.
function fitOnePage(xml){
 if(!/<pageSetup\b/.test(xml))throw Error('Thiếu thiết lập trang in.')
 if(!/<pageSetUpPr\b/.test(xml))xml=xml.replace(/<sheetPr\b[^>]*\/>|<\/sheetPr>/,s=>(s[1]==='/'?'':s.slice(0,-2)+'>')+'<pageSetUpPr/></sheetPr>')
 return xml.replace(/<pageSetUpPr\b([^>]*?)\/?>/,(_,attrs)=>'<pageSetUpPr'+attrs.replace(/ fitToPage="[^"]*"/g,'')+' fitToPage="1"/>')
  .replace(/<pageSetup\b([^>]*?)\/?>/,(_,attrs)=>'<pageSetup'+attrs.replace(/ (fitToWidth|fitToHeight|scale)="[^"]*"/g,'')+' fitToWidth="1" fitToHeight="1"/>')
  .replace(/<(rowBreaks|colBreaks)\b[^>]*>[\s\S]*?<\/\1>/g,'')
}
async function makeWorkbook(list,tmpl){
 let k=tmpl.k
 await script('mau-'+k+'.js')
 const z=await JSZip.loadAsync(window['book'+k],{base64:true})
 // Correct the validation list in the exported copy, preserving the original book.
 const shared='xl/sharedStrings.xml'
 if(k==='Qu'&&z.file(shared)){
  const strings=await z.file(shared).async('string')
  z.file(shared,strings.replace('<t>đền hùng</t>','<t>Đền Hùng</t>'))
 }
 const {xml,sheet}=await workbookInfo(z), ds=sheet('DANH SACH'),target=sheet(tmpl.s),ch=sheet('Chọn')
 let rows={}
 list.forEach((h,n)=>{for(const [r,v]of Object.entries(toCells(h,n,k)))Object.assign(rows[r]??={},v)})
 const read=p=>z.file(p.path).async('string')
 z.file(ds.path,inject(await read(ds),rows).replace(/ tabSelected="1"/g,''))
 z.file(ch.path,inject(await read(ch),{1:{2:1}}))
 for(const form of forms.filter(v=>v.k===k)){
  const entry=sheet(form.s)
  let source=fitOnePage(await read(entry))
  if(entry.i===target.i)source=source.replace('<sheetView ','<sheetView tabSelected="1" ')
  z.file(entry.path,source)
 }
 z.file('xl/workbook.xml',xml.replace(/<workbookView\b[^>]*\/>/,v=>v.replace(/ (firstSheet|activeTab)="[^"]*"/g,'').replace('/>',' activeTab="'+target.i+'" firstSheet="'+target.i+'"/>')).replace(/<calcPr[^>]*\/>/,'<calcPr calcId="0" calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/>'))
 return z.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:4},mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
async function readWorkbook(file){
 if(file.size>50000000)throw Error('Chọn sổ Excel đã khôi phục dưới 50 MB.')
 const z=await JSZip.loadAsync(file)
 const {sheet}=await workbookInfo(z);sheet('Chọn')
 async function read(p){
  let f=z.file(p)
  if(!f||f._data?.uncompressedSize>65000000)throw Error('Thành phần Excel quá lớn hoặc bị thiếu.')
  return f.async('string')
 }
 let ss=[],s=z.file('xl/sharedStrings.xml')?await read('xl/sharedStrings.xml'):''
 for(let a of s.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g))ss.push([...a[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map(v=>xmlUnesc(v[1])).join(''))
 let ds=await read(sheet('DANH SACH').path),data=new Map()
 // Detect the actual workbook layout from its heading, independent of the filename.
 const heading=ds.match(/<c r="B152"([^>]*?)>([\s\S]*?)<\/c>/)
 const value=heading?.[2].match(/<(?:v|t)\b[^>]*>(.*?)<\//)?.[1]
 const label=fold(heading?.[1].includes('t="s"')?ss[value]:value)
 if(!['tien ma','ghi chu'].includes(label))throw Error('Không nhận diện được dòng Tiến mã của sổ. Hãy kiểm tra ô B152.')
 const offset=label==='tien ma'?0:1
 for(const row of ds.matchAll(/<row\b[^>]*\br="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)){
  let r=+row[1];if(r<6||r>202||[57,73].includes(r))continue
  for(let m of row[2].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)){
   if(!m[3])continue
   let c=numeric(m[1])-3;if(c<0||c>=12000)continue
   let v=m[3].match(/<(?:v|t)\b[^>]*>([\s\S]*?)<\/(?:v|t)>/)?.[1]||''
   v=m[2].includes('t="s"')?ss[+v]:xmlUnesc(v)
   if(!v)continue
   let i=Math.floor(c/4)
   if(!data.has(i))data.set(i,{})
   data.get(i)[r+'-'+(c%4)]=v
  }
 }
 const out=[]
 for(const [i,t]of data){
  const g=(r,j=0)=>t[r+'-'+j]||''
  if(!g(6,1))continue
  const h=household();h.addresses=[];h.group='Excel';h.label='Hộ '+(i+1)
  for(let r=6;r<56;r++)if(g(r,1))h.members.push({name:g(r,1),year:g(r,2),gender:title(g(r,3)),role:r===6?'Chủ hộ':g(r)})
  for(let a=0;a<3;a++){
   let x={city:normalAddr(g(58,a)),district:normalAddr(g(59,a)),ward:normalAddr(g(60,a)),detail:Array.from({length:10},(_,i)=>normalAddr(g(70-i,a))).filter(Boolean).join(', '),type:g(71,a),note:g(72,a)}
   if(a===0||addrText(x)||x.type||x.note){
    while(h.addresses.length<a)h.addresses.push({})
    h.addresses.push(x)
   }
  }
  // Older web exports used the Quốc Ngữ positions even in Nho and Song Ngữ.
  const d=offset||g(81)||g(92)||g(151,1)?1:0
  ;['place','year','month','day','hour','main',...(d?['sub']:[]),'note'].forEach((k,n)=>h.ceremony[k]=g(n+74))
  h.ceremony.place=ceremonyPlace(h.ceremony.place)
  const get=(r,j)=>g(r-1+d,j)
  for(let j=0;j<4;j++)if(get(84,j))h.departed.push({name:get(84,j),sponsor:get(83,j),gender:title(get(85,j)),year:get(86,j),death:[get(89,j),get(88,j),get(87,j)].filter(Boolean).join('/'),hour:get(90,j),week:get(91,j),role:get(92,j),burial:get(94,j)})
  for(let r=101+d;r<=150+d;r++)if(g(r,1))h.ancestors.push({role:g(r),name:g(r,1),death:g(r,2),burial:g(r,3)})
  for(const [key,start,limit] of [['offerings',153,30],['sutras',185,10]]){
   for(let r=start+offset;r<start+offset+limit;r++){
    const item={name:g(r),quantity:g(r,1)}
    if(key==='offerings')item.unit=g(r,2)
    if(item.name||item.quantity||item.unit)h[key].push(item)
   }
   h[key+'Note']=g(start+offset+limit)
  }
  h.notes=g(202);out.push(h)
 }
 return out
}

;
'use strict'
// Interpreter for the closed set of formulas in the three bundled books.
// It never executes JavaScript from a workbook or an imported profile.
const SoCalc=(()=>{
 const stride=20000
 // The workbook's relationship dictionary uses the literary forms for these two entries.
 const relationshipAliases=new Map([['contrai','namtử'],['congái','nữtử']])
 const col=s=>[...s].reduce((a,c)=>26*a+c.charCodeAt(0)-64,0)
 const low=v=>String(v).toLowerCase().normalize('NFC')
 const error=reason=>{throw new Error(reason)}
 const str=x=>x==null?'':x===true?'TRUE':x===false?'FALSE':String(x)
 const num=x=>{if(x===''||!Number.isFinite(+x))error('Không phải số');return +x}
 const truth=x=>typeof x==='string'?low(x)==='true'?true:low(x)==='false'?false:!!num(x):!!x
 const ix=x=>Math.trunc(num(x))
 const kind=x=>x==null?0:typeof x==='string'?1:typeof x==='boolean'?2:0
 function compare(a,b){
  if(a==null)a=typeof b==='string'?'':typeof b==='boolean'?false:0
  if(b==null)b=typeof a==='string'?'':typeof a==='boolean'?false:0
  if(kind(a)!==kind(b))return kind(a)-kind(b)
  if(typeof a==='string'){a=low(a);b=low(b)}
  return a===b?0:a<b?-1:1
 }
 const ops={'=':1,'<>':1,'<=':1,'>=':1,'<':1,'>':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5,':':8}
 const lex=/"(?:[^"]|"")*"|'(?:[^']|'')*'|[0-9]+(?:\.[0-9]+)?|[\p{L}_$][\p{L}\p{M}_\d.$]*|<>|<=|>=|[^\s]/gu
 function parse(input){
  const t=input.match(lex)||[]
  let i=0
  function take(s){if(t[i++]!==s)error('Thiếu '+s+' '+input.slice(0,90))}
  function many(end){
   const arr=[]
   if(t[i]!==end)for(;;){
    arr.push(t[i]===','||t[i]===end?['v',0]:expr(0))
    if(t[i]!==','&&t[i]!==';')break
    i++
   }
   take(end);return arr
  }
  function expr(level){
   let a=t[i++],node,sheet
   if(!a)error('Biểu thức trống')
   if(t[i]==='!'){sheet=a.replace(/^'|'$/g,'').replaceAll("''","'");i++;a=t[i++]}
   if(a==='('){node=expr(0);take(')')}
   else if(a==='+'||a==='-')node=['op',a,['v',0],expr(6)]
   else if(a==='{')node=['array',many('}')]
   else if(a[0]==='"')node=['v',a.slice(1,-1).replaceAll('""','"')]
   else if(t[i]==='('){i++;node=['fn',a.toUpperCase().replace('_XLFN.',''),many(')')]}
   else if(/^\d/.test(a)&&!sheet&&t[i]!==':'&&level!==8)node=['v',+a]
   else if(/^(TRUE|FALSE)$/i.test(a))node=['v',low(a)==='true']
   else{
    const m=a.match(/^(\$?)([A-Z]{1,3})(\$?)([0-9]+)$/i)
    if(m&&col(m[2].toUpperCase())<=16384)node=['ref',sheet,col(m[2].toUpperCase()),+m[4],!m[1],!m[3]]
    else if((t[i]===':'||level===8)&&/^\$?[A-Z]{1,3}$/.test(a))node=['ref',sheet,col(a.replace('$','')),0,!a.startsWith('$'),false]
    else if(/^\$?\d+$/.test(a))node=['ref',sheet,0,+a.replace('$',''),false,!a.startsWith('$')]
    else node=['name',low(a)]
   }
   while(i<t.length&&(ops[t[i]]||0)>level){const op=t[i++];node=['op',op,node,expr(ops[op])]}
   return node
  }
  const result=expr(0)
  if(i!==t.length)error('Chưa đọc được '+t[i]+' trong '+input.slice(0,120))
  return result
 }
 const compiled=new WeakMap()
 function compile(model){
  if(compiled.has(model))return compiled.get(model)
  const info={compiled:[],aliases:new Map,byName:new Map(Object.keys(model.tabs).map(s=>[low(s),s])),indexes:new Map}
  for(const [alias,s] of Object.entries(model.names)){
   // Defined dictionary ranges end at INDEX(...,11000) under the standard setting.
   const fixed=s.replace(/:INDEX\([^!]+!\$([A-Z]+):\$[A-Z]+,IF\(.+\)\)$/i,':$$$1$$11000')
   info.aliases.set(low(alias),fixed)
  }
  compiled.set(model,info)
  return info
 }
 function create(model,override,names=[]){
  const info=compile(model), cells=new Map(),inProgress=new Set, aliases=new Map, indexes=new Map,issues=[]
  const tables=model.tabs
  function get(sheet,x,y){
   const id=y*stride+x
   const tab=tables[sheet]
   if(!tab)error('Trang '+sheet)
   if(sheet==='DANH SACH'&&Object.hasOwn(override,id))return override[id]===''?null:override[id]
   // LI5:LI54 joins the converted syllables for each family member.
   if(sheet==='Chọn'&&x===321&&y>=5&&y<=54&&names[y-5])return names[y-5]
   if(sheet==='Chọn'&&id===20002)return 1
   const v=tab[id]
   if(!Array.isArray(v))return v??null
   let cache=cells.get(sheet);if(!cache)cells.set(sheet,cache=new Map)
   if(cache.has(id)){const a=cache.get(id);if(a instanceof Error)throw a;return a}
   const key=sheet+'!'+id
   if(inProgress.has(key))error('Tham chiếu vòng '+key)
   inProgress.add(key)
   try{
    const ast=info.compiled[v[0]]??=parse(model.fx[v[0]])
    const result=solve(ast,[sheet,x,y,v[1]||0,v[2]||0])??0
    cache.set(id,result)
    return result
   }catch(e){cache.set(id,e);if(issues.length<140)issues.push([sheet,x,y,model.fx[v[0]].slice(0,110),e.message]);throw e}
   finally{inProgress.delete(key)}
  }
  function range(n,c){
   if(n[0]==='name')return alias(n[1],true)
   if(n[0]==='op'&&n[1]===':'){
    const a=range(n[2],c),b=range(n[3],c)
    return [a[0],a[1]||1,a[2]||1,b[1]||16384,b[2]||1048576]
   }
   if(n[0]!=='ref')error('Cần địa chỉ ô')
   const x=n[2]+(n[4]?c[3]:0),y=n[3]+(n[5]?c[4]:0)
   return [n[1]?info.byName.get(low(n[1]))||n[1]:c[0],x,y,x,y]
  }
  function alias(name,asRange){
   const k=(asRange?'r':'v')+name
   if(aliases.has(k))return aliases.get(k)
   let a=info.aliases.get(name)
   if(a==null)error('Thiếu tên '+name)
   if(typeof a==='string'){a=parse(a);info.aliases.set(name,a)}
   const c=['Chọn',1,1,0,0]
   const result=asRange?range(a,c):solve(a,c)
   aliases.set(k,result)
   return result
  }
  function lookup(v,r,index,horizontal,mode){
   const [s,x,y,xx,yy]=r
   let until=horizontal?Math.min(xx,s==='DANH SACH'?6:16384):Math.min(yy,50000)
   const start=horizontal?x:y
   const key=JSON.stringify([s,x,y,until,horizontal])
   const ixes=s==='Từ điển'&&x<200?info.indexes:indexes
   let map=ixes.get(key)
   if(!map){
    map=new Map()
    for(let i=start;i<=until;i++){
     let a
     try{a=get(s,horizontal?i:x,horizontal?y:i)}catch{continue}
     if(a==null)continue
     const k=typeof a==='string'?low(a):a
     if(!map.has(k))map.set(k,i)
    }
    ixes.set(key,map)
   }
   const found=map.get(typeof v==='string'?low(v):v)
   if(found==null)error('Không tìm thấy trong bảng')
   if(mode==='match')return found-start+1
   if(index<=0||index>(horizontal?yy-y+1:xx-x+1))error('Ngoài vùng tra cứu')
   return get(s,horizontal?found:x+index-1,horizontal?y+index-1:found)??0
  }
  function solve(n,c){
   switch(n[0]){
    case 'v':return n[1]
    case 'name':return alias(n[1],false)
    case 'ref':return get(n[1]?info.byName.get(low(n[1]))||n[1]:c[0],n[2]+(n[4]?c[3]:0),n[3]+(n[5]?c[4]:0))
    case 'array':return n[1].map(a=>solve(a,c))
    case 'op':{
     if(n[1]===':')return range(n,c)
     const l=solve(n[2],c),r=solve(n[3],c)
     switch(n[1]){
      case '&':return str(l)+str(r)
      case '+':return num(l)+num(r)
      case '-':return num(l)-num(r)
      case '*':return num(l)*num(r)
      case '/':if(num(r)===0)error('Chia cho 0');return num(l)/num(r)
      case '^':return num(l)**num(r)
      case '=':return compare(l,r)===0
      case '<>':return compare(l,r)!==0
      case '<':return compare(l,r)<0
      case '<=':return compare(l,r)<=0
      case '>':return compare(l,r)>0
      case '>=':return compare(l,r)>=0
     }
     break
    }
   }
   const op=n[1],a=n[2]
   const arg=(i,d=0)=>a[i]?solve(a[i],c):d
   const s=i=>str(arg(i)),u=(i,d)=>ix(arg(i,d)),length=i=>{const v=u(i,1);if(v<0)error('Độ dài âm');return v}
   switch(op){
    case 'IF':return truth(arg(0))?arg(1):arg(2,false)
    case 'IFERROR':try{return arg(0)??''}catch{return arg(1)}
    case 'ISERROR':try{arg(0);return false}catch{return true}
    case 'ISBLANK':return arg(0)==null
    case 'ISNUMBER':try{return typeof arg(0)==='number'}catch{return false}
    case 'NOT':return !truth(arg(0))
    case 'AND':return a.every((v,i)=>truth(arg(i)))
    case 'OR':return a.some((v,i)=>truth(arg(i)))
    case 'ROW':return a.length?range(a[0],c)[2]:c[2]
    case 'COLUMNS':{const r=range(a[0],c);return r[3]-r[1]+1}
    case 'INDEX':{const [t,x,y]=range(a[0],c);return get(t,x+u(2,1)-1,y+u(1)-1)}
    case 'MATCH':return lookup(arg(0),range(a[1],c),1,false,'match')
    case 'VLOOKUP':case 'HLOOKUP':{
     const value=arg(0), table=range(a[1],c), index=u(2)
     try{return lookup(value,table,index,op==='HLOOKUP')}
     catch(e){
      const alias=a[1][0]==='name'&&low(a[1][1])==='td_xungho'&&relationshipAliases.get(low(value))
      if(!alias)throw e
      return lookup(alias,table,index,false)
     }
    }
    case 'LOOKUP':{let v=arg(0),keys=arg(1),values=arg(2);for(let i=keys.length-1;i>=0;i--)if(compare(v,keys[i])>=0)return values[i];error('LOOKUP');break}
    case 'SUMPRODUCT':return [...str(get(c[0],5,c[2]))].reduce((t,d)=>t+num(d),0)
    case 'INT':return Math.floor(num(arg(0)))
    case 'MOD':{const v=num(arg(0)),d=num(arg(1));return v-d*Math.floor(v/d)}
    case 'MIN':case 'MAX':return Math[op.toLowerCase()](...a.map((_,i)=>num(arg(i))))
    case 'DATE':{let y=u(0);if(y<1900)y+=1900;return Math.floor(Date.UTC(y,u(1)-1,u(2))/86400000)+25569}
    case 'YEAR':case 'MONTH':case 'DAY':{const d=new Date((u(0)-25569)*86400000);return op==='YEAR'?d.getUTCFullYear():op==='MONTH'?d.getUTCMonth()+1:d.getUTCDate()}
    case 'TRIM':return s(0).replace(/^ +| +$/g,'').replace(/ +/g,' ')
    case 'LEFT':return s(0).slice(0,length(1))
    case 'RIGHT':{let k=length(1);return k?s(0).slice(-k):''}
    case 'MID':{const start=u(1)-1;if(start<0)error('Vị trí ký tự');return s(0).slice(start,start+length(2))}
    case 'LEN':return s(0).length
    case 'UNICODE':return s(0).codePointAt(0)??error('Ô trống')
    case 'FIND':case 'SEARCH':{let v=s(1),p=s(0);if(op==='SEARCH'){v=low(v);p=low(p)}let i=v.indexOf(p,u(2,1)-1);if(i<0)error('Không tìm thấy');return i+1}
    case 'SUBSTITUTE':{
     let v=s(0),from=s(1),to=s(2)
     if(!from)return v
     const parts=v.split(from)
     if(a.length<4)return parts.join(to)
     const k=u(3);if(k<1)error('Thứ tự thay thế');if(k>=parts.length)return v
     return parts.slice(0,k).join(from)+to+parts.slice(k).join(from)
    }
    case 'REPT':{const t=s(0),k=length(1);if(k*t.length>32767)error('Chuỗi quá dài');return t.repeat(k)}
    case 'UPPER':return s(0).toUpperCase()
    case 'PROPER':return s(0).toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu,(_,p,l)=>p+l.toUpperCase())
    default:error('Hàm chưa hỗ trợ '+op)
   }
  }
  return {get,issues,range,alias}
 }
 return {create,parse,compile}
})()
if(typeof module!=='undefined')module.exports=SoCalc


;
window.gridMetrics={"Qu-8":[[1,10,36.0,5.0232,36.0,0.84357,0.91,1,59]],"Qu-9":[[1,10,36.0,5.4096,36.0,0.76585,0.8262,1,71]],"Qu-10":[[1,27,36.0,4.692,36.0,0.75459,0.814,1,40]],"Qu-11":[[1,27,36.0,4.0296,36.0,0.65616,0.7078,1,46]],"Qu-12":[[1,27,36.0,4.6368,36.0,0.75459,0.814,1,40]],"Qu-13":[[1,27,36.0,4.6368,36.0,0.73618,0.7942,1,41]],"Qu-15":[[1,21,14.173,5.52,14.173,0.927,1.0,1,20]],"Qu-16":[[1,20,16.037,5.52016,14.173,0.81026,1.0015,1,39]],"Qu-17":[[1,28,14.173,5.35009,14.173,0.60053,0.6478,1,44]],"Qu-18":[[1,26,14.173,1.6008,14.173,0.26883,0.29,1,26]],"Qu-19":[[1,27,14.173,5.36582,14.173,0.81911,0.8836,1,31]],"Qu-20":[[1,25,14.173,5.52,14.173,0.927,1.0,1,28]],"Qu-21":[[1,23,14.173,5.2992,14.173,0.88992,0.96,1,27]],"Qu-22":[[1,28,14.173,1.8768,14.173,0.31518,0.34,1,29]],"Qu-23":[[1,26,14.173,5.52,14.173,0.85223,0.9193,1,31]],"Qu-24":[[1,27,14.173,5.00398,14.173,0.87138,0.9065,1,41]],"Qu-25":[[1,26,14.173,5.52,14.173,0.80173,0.8649,1,40]],"Qu-26":[[1,26,14.173,4.2504,14.173,0.71379,0.77,1,33]],"Qu-27":[[1,27,14.173,5.52,14.173,0.927,1.0,1,36]],"Qu-28":[[1,27,14.173,5.52,14.173,0.8903,0.9604,1,36]],"Qu-29":[[1,26,14.173,4.2504,14.173,0.71379,0.77,1,33]],"Qu-30":[[1,27,14.173,5.52,14.173,0.90501,0.9763,1,46]],"Qu-31":[[1,11,16.051,5.51819,14.265,0.92527,1.0029,1,31]],"Qu-32":[[1,36,14.996,5.07862,14.577,0.85189,0.9257,1,36]],"Qu-33":[[1,27,16.119,5.51813,14.448,0.92621,1.0029,1,35]],"Qu-34":[[1,56,16.412,5.28833,14.434,0.88966,0.96,1,36]],"Qu-35":[[1,48,47.136,4.44704,14.498,0.91649,0.9857,1,36]],"Qu-36":[[1,48,16.515,3.91631,14.487,0.65949,0.7114,1,36]],"Qu-37":[[1,45,15.497,5.29822,14.524,0.88955,0.96,1,37]],"Qu-38":[[1,40,16.069,5.30022,14.523,0.88955,0.96,1,36]],"Qu-39":[[1,40,15.643,5.47191,14.503,0.9165,0.9877,1,36]],"Qu-40":[[1,45,16.054,4.74453,14.559,0.79512,0.8585,1,36]],"Qu-41":[[1,39,17.004,5.29458,14.523,0.88954,0.96,1,36]],"Qu-42":[[1,40,17.012,5.35564,14.478,0.89513,0.9692,1,38]],"Qu-43":[[1,45,16.684,5.2995,14.523,0.88955,0.96,1,36]],"Qu-44":[[1,36,16.237,5.13776,14.545,0.8613,0.9323,1,37]],"Qu-45":[[1,40,16.662,5.02701,14.536,0.84248,0.912,1,38]],"Qu-46":[[1,41,16.344,5.51704,14.575,0.92514,0.9969,1,36]],"Qu-47":[[1,31,16.167,5.52498,14.576,0.92514,0.9969,1,36]],"Qu-48":[[1,44,16.061,5.5231,14.576,0.92514,0.9969,1,36]],"Qu-49":[[1,44,16.074,5.52317,14.485,0.92514,1.0036,1,36]],"Qu-50":[[1,45,16.447,5.52077,14.485,0.92514,1.0036,1,36]],"Qu-51":[[1,49,15.946,5.5209,14.485,0.92514,1.0036,1,36]],"Qu-52":[[1,32,16.391,5.52222,14.532,0.92645,1.0,1,32]],"Qu-53":[[1,44,16.422,5.51817,14.47,0.92514,1.0,1,36]],"Qu-54":[[1,44,16.081,5.47012,14.505,0.91513,0.9877,1,37]],"Qu-55":[[1,44,16.413,5.51854,14.574,0.92515,0.9969,1,36]],"Qu-56":[[1,39,16.142,5.52544,14.572,0.92515,0.9969,1,36]],"Qu-57":[[1,42,15.643,4.86218,14.582,0.81513,0.8769,1,36]],"Qu-58":[[1,61,16.677,5.516,14.576,0.92514,0.9969,1,36]],"Qu-59":[[1,59,16.096,5.53027,14.485,0.92514,1.0036,1,36]],"Qu-60":[[1,59,15.547,5.51789,14.548,0.92514,0.996,1,36]],"Qu-61":[[1,59,16.574,5.5227,14.576,0.92514,0.9969,1,36]],"Qu-62":[[1,59,16.587,5.52264,14.575,0.92514,0.9969,1,36]],"Qu-63":[[1,60,16.604,5.52244,14.576,0.92514,0.9969,1,36]],"Qu-64":[[1,60,17.402,3.69742,14.595,0.62009,0.6738,1,36]],"Qu-65":[[1,65,16.554,4.85947,14.583,0.81513,0.8769,1,36]],"Qu-66":[[1,60,16.633,5.52225,14.577,0.92514,0.9969,1,36]],"Qu-67":[[1,54,16.272,5.4678,14.504,0.91513,0.9877,1,37]],"Qu-68":[[1,65,16.694,5.51865,14.468,0.92515,1.0,1,36]],"Qu-69":[[1,45,14.173,5.52,14.173,0.927,1.0,1,36]],"Qu-70":[[1,43,14.173,5.52,14.173,0.927,1.0,1,36]],"Qu-71":[[1,56,16.671,5.51974,14.484,0.92515,1.0036,1,36]],"Qu-72":[[1,60,16.644,5.5173,14.484,0.92514,1.0036,1,36]],"Qu-73":[[1,46,16.586,5.18791,14.558,0.87013,0.9415,1,36]],"Qu-74":[[1,59,16.264,5.5241,14.508,0.92511,0.9969,1,36]],"Qu-75":[[1,36,15.909,5.52604,14.392,0.92524,1.0029,1,37]],"Qu-76":[[1,44,14.173,5.52,14.173,0.927,1.0,1,36]],"Qu-77":[[1,47,14.173,5.52,14.173,0.927,1.0,1,36]],"Qu-78":[[1,40,16.147,5.52414,14.575,0.92514,0.9969,1,36]],"Qu-79":[[1,58,16.561,5.52294,14.576,0.92514,0.9969,1,36]],"Qu-80":[[1,61,16.209,5.52396,14.433,0.92518,1.0,1,36]],"Qu-81":[[1,52,16.348,5.13488,14.485,0.86013,0.9323,1,36]],"Qu-82":[[1,57,16.635,5.51795,14.576,0.92514,0.9969,1,36]],"Qu-83":[[1,48,16.533,5.18828,14.515,0.87014,0.9415,1,37]],"Qu-84":[[1,61,16.855,5.35759,14.454,0.89516,0.97,1,36]],"Qu-85":[[1,45,16.421,5.51836,14.465,0.92522,0.9969,1,36]],"Qu-86":[[1,61,16.383,5.52345,14.455,0.92515,1.0036,1,36]],"Qu-87":[[1,60,16.59,5.52273,14.576,0.92514,0.9969,1,36]],"Qu-88":[[1,55,16.392,5.46453,14.503,0.91514,0.9877,1,37]],"Qu-89":[[1,64,16.367,5.52429,14.453,0.92516,1.0,1,36]],"Qu-90":[[1,61,16.498,5.51875,14.444,0.92514,1.0,1,36]],"Qu-91":[[1,58,16.348,5.52283,14.527,0.92515,0.9969,1,36]],"Qu-92":[[1,55,16.313,5.30285,14.476,0.88956,0.96,1,36]],"Qu-93":[[1,26,16.217,5.52165,14.496,0.92511,0.9969,1,36]],"Qu-94":[[1,28,14.173,5.3544,14.173,0.89919,0.97,1,36]],"Qu-95":[[1,71,16.185,5.52356,14.508,0.92511,1.0,1,36]],"Qu-96":[[1,53,16.165,5.52473,13.96,0.92593,0.9982,1,36]],"Qu-97":[[1,63,15.679,5.52469,14.439,0.92516,1.0,1,36]],"Qu-98":[[1,62,16.143,5.52101,14.485,0.92514,1.0036,1,36]],"Qu-99":[[1,63,15.54,5.47342,14.561,0.91515,0.9867,1,37]],"Qu-100":[[1,63,15.576,5.47362,14.562,0.91514,0.9867,1,37]],"Qu-101":[[1,61,16.087,5.52381,14.527,0.92506,0.996,1,36]],"Qu-102":[[1,69,16.161,5.19403,14.464,0.87014,0.9333,1,39]],"Qu-103":[[1,61,16.455,5.52223,14.576,0.92514,0.9969,1,36]],"Qu-104":[[1,59,16.308,5.52303,14.483,0.92516,1.0036,1,38]],"Qu-105":[[1,61,16.491,5.5183,14.483,0.92515,1.0036,1,36]],"Qu-106":[[1,49,16.298,5.52055,14.484,0.92514,1.0036,1,36]],"Qu-107":[[1,60,15.98,5.52034,14.479,0.92516,1.0036,1,36]],"Qu-108":[[1,56,16.659,5.5169,14.576,0.92514,0.9969,1,36]],"Qu-109":[[1,61,16.576,5.51876,14.546,0.92514,0.996,1,36]],"Qu-110":[[1,56,16.389,5.52229,14.533,0.92513,0.9969,1,36]],"Qu-111":[[1,63,15.958,5.51605,14.504,0.92517,0.996,1,36]],"Qu-112":[[1,61,16.519,5.51938,14.426,0.9252,1.0,1,36]],"Qu-113":[[1,48,16.342,5.51871,14.452,0.92519,1.0036,1,36]],"Qu-114":[[1,57,16.055,5.34202,14.506,0.89513,0.9709,1,38]],"Qu-115":[[1,56,16.03,5.52748,14.546,0.92514,0.996,1,36]],"Qu-116":[[1,43,16.425,5.51964,14.484,0.92514,1.0036,1,36]],"Qu-117":[[1,62,16.559,5.52219,14.485,0.92514,1.0036,1,36]],"Qu-118":[[1,59,16.282,5.52276,14.481,0.92524,0.9969,1,36]],"Qu-119":[[1,55,16.391,5.51804,14.493,0.92524,0.9969,1,36]],"Qu-120":[[1,61,16.618,5.52228,14.576,0.92514,0.9969,1,36]],"Qu-121":[[1,59,16.407,5.52322,14.547,0.92513,0.9969,1,36]],"Qu-122":[[1,60,16.611,5.51922,14.576,0.92514,0.9969,1,36]],"Qu-123":[[1,50,16.59,5.51951,14.575,0.92514,0.9969,1,36]],"Qu-124":[[1,40,16.155,5.52127,14.575,0.92514,0.9969,1,36]],"Qu-125":[[1,55,16.552,5.52219,14.576,0.92514,0.9969,1,36]],"Qu-126":[[1,59,16.682,5.51636,14.576,0.92514,0.9969,1,36]],"Qu-127":[[1,50,16.494,5.30887,14.485,0.88951,0.96,1,37]],"Qu-128":[[1,60,16.323,4.24898,14.435,0.71008,0.7662,1,36]],"Qu-129":[[1,58,16.05,5.30975,14.504,0.88943,0.96,1,36]],"Qu-130":[[1,60,16.24,5.52378,14.418,0.92522,1.0036,1,36]],"Qu-131":[[1,58,16.421,5.52209,14.503,0.92522,0.9969,1,36]],"Qu-132":[[1,57,16.833,5.29895,14.523,0.88955,0.96,1,36]],"Qu-133":[[1,58,16.573,5.52054,14.483,0.92514,1.0036,1,36]],"Qu-134":[[1,61,16.663,5.30724,14.524,0.88954,0.96,1,36]],"Qu-135":[[1,57,16.849,5.29896,14.524,0.88954,0.96,1,36]],"Qu-136":[[1,45,14.173,5.4648,14.173,0.91773,0.99,1,36]],"Qu-137":[[1,26,16.082,5.52313,13.975,0.92572,1.0,1,36]],"Qu-138":[[1,58,16.495,5.52335,14.575,0.92514,0.9969,1,36]],"Qu-139":[[1,39,16.624,5.29702,14.524,0.88954,0.96,1,36]],"Qu-140":[[1,43,16.94,5.29832,14.525,0.88954,0.96,1,36]],"Qu-141":[[1,42,16.465,5.30918,14.525,0.88954,0.96,1,36]],"Qu-142":[[1,40,15.604,5.52574,14.574,0.92515,0.9969,1,36]],"Qu-143":[[1,33,16.458,5.52202,14.485,0.92514,1.0036,1,36]],"Qu-144":[[1,43,16.132,5.47158,14.518,0.91513,0.99,1,36]],"Qu-145":[[1,30,16.768,5.29983,14.512,0.8895,0.96,1,36]],"Qu-146":[[1,43,16.332,5.5204,14.576,0.92514,0.9969,1,36]],"Qu-147":[[1,42,16.522,5.51955,14.576,0.92514,0.9969,1,36]],"Qu-148":[[1,40,16.374,5.5204,14.471,0.92514,1.0,1,36]],"Qu-149":[[1,43,16.277,5.52102,14.573,0.92513,0.9969,1,36]],"Qu-150":[[1,43,16.746,5.30067,14.524,0.88954,0.96,1,36]],"Qu-151":[[1,45,16.101,5.52292,14.561,0.92513,0.9969,1,36]],"Qu-152":[[1,46,14.173,5.52,14.173,0.83534,0.9011,1,41]],"Qu-153":[[1,43,16.025,5.52054,14.397,0.92525,1.0036,1,36]],"Qu-154":[[1,41,16.454,5.51939,14.47,0.92514,1.0,1,36]],"Qu-155":[[1,44,16.436,5.51663,14.576,0.92514,0.9969,1,36]],"Qu-156":[[1,40,16.091,5.51583,14.575,0.92514,0.9969,1,36]],"Qu-157":[[1,42,16.41,5.51965,14.51,0.92515,0.9969,1,36]],"Qu-158":[[1,43,16.096,5.52056,14.35,0.92538,1.0,1,36]],"Qu-159":[[1,45,16.554,5.30341,14.523,0.88955,0.96,1,36]],"Qu-160":[[1,41,15.95,5.52636,14.576,0.92514,0.9969,1,36]],"Qu-161":[[1,42,16.728,5.30088,14.524,0.88955,0.96,1,36]],"Qu-162":[[1,37,16.22,5.3053,14.524,0.88954,0.96,1,36]],"Qu-163":[[1,44,16.326,5.30501,14.523,0.88955,0.96,1,36]],"Qu-164":[[1,44,16.56,5.30198,14.524,0.88954,0.96,1,36]],"Qu-165":[[1,41,16.304,5.52162,14.575,0.92514,0.9969,1,36]],"Qu-166":[[1,43,16.551,5.52213,14.576,0.92514,0.9969,1,36]],"Qu-167":[[1,44,16.041,5.52205,14.576,0.92514,0.9969,1,36]],"Qu-168":[[1,53,16.15,5.07904,14.483,0.85189,0.92,1,36]],"Qu-169":[[1,43,16.707,5.29488,14.523,0.88955,0.96,1,36]],"Qu-170":[[1,45,15.74,5.52317,14.511,0.92509,1.0029,1,36]],"Qu-171":[[1,44,16.895,5.29799,14.524,0.88954,0.96,1,36]],"Qu-172":[[1,45,16.901,5.29796,14.524,0.88954,0.96,1,36]],"Qu-173":[[1,46,16.802,5.29969,14.524,0.88954,0.96,1,36]],"Qu-174":[[1,46,16.717,5.29623,14.524,0.88954,0.96,1,36]],"Qu-175":[[1,33,16.314,5.52234,14.577,0.92514,0.9969,1,36]],"Qu-176":[[1,39,16.356,5.51929,14.576,0.92514,0.9969,1,36]],"Qu-177":[[1,42,15.765,4.19628,14.547,0.70511,0.7662,1,36]],"Qu-178":[[1,45,16.266,5.52282,14.575,0.92514,0.9969,1,36]],"Qu-179":[[1,44,15.827,4.13932,14.554,0.69509,0.7543,1,36]],"Qu-180":[[1,42,16.359,4.30767,58.749,0.72014,0.78,1,36]],"Qu-181":[[1,43,16.258,5.52208,14.575,0.92514,0.9969,1,36]],"Qu-182":[[1,43,16.302,5.52145,14.575,0.92514,0.9969,1,36]],"Qu-183":[[1,44,16.348,5.52204,14.575,0.92514,0.9969,1,36]],"Qu-184":[[1,41,16.169,5.51912,14.576,0.92514,0.9969,1,36]],"Qu-185":[[1,44,16.193,3.97567,14.543,0.66509,0.72,1,37]],"Qu-186":[[1,47,16.535,5.51673,14.576,0.92514,0.9969,1,36]],"Qu-187":[[1,43,16.24,5.51876,14.576,0.92505,0.9969,1,36]],"Qu-188":[[1,43,16.41,5.52274,14.469,0.92514,1.0,1,36]],"Qu-189":[[1,43,16.623,5.51845,14.469,0.92514,1.0,1,36]],"Qu-190":[[1,45,16.294,5.52003,14.484,0.92513,0.9969,1,36]],"Qu-191":[[1,42,16.185,5.5217,14.575,0.92514,0.9969,1,36]],"Qu-192":[[1,64,16.527,5.52153,14.575,0.92514,0.9969,1,36]],"Qu-193":[[1,45,16.154,5.52824,14.485,0.92514,1.0036,1,36]],"Qu-194":[[1,45,16.56,5.51657,14.576,0.92514,0.9969,1,36]],"Qu-195":[[1,41,16.7,5.30088,14.523,0.88955,0.96,1,36]],"Qu-196":[[1,43,14.805,5.31195,14.524,0.88954,0.96,1,36]],"Qu-197":[[1,43,16.277,5.52165,14.575,0.92514,0.9969,1,36]],"Qu-198":[[1,46,16.609,5.30659,14.433,0.8896,0.96,1,36]],"Qu-199":[[1,45,16.766,5.30512,14.444,0.88959,0.96,1,36]],"Qu-200":[[1,30,16.739,5.51668,14.546,0.92585,1.0036,1,41]],"Qu-201":[[1,30,17.354,5.35631,14.477,0.89698,0.9692,1,36]],"Qu-202":[[1,32,16.3,5.52071,14.482,0.92525,0.9969,1,38]],"Qu-203":[[1,29,16.276,5.13441,14.541,0.86122,0.9323,1,38]],"Qu-204":[[1,29,16.789,5.2994,14.524,0.88954,0.96,1,38]],"Qu-205":[[1,40,16.516,5.30259,14.524,0.88954,0.96,1,36]],"Qu-206":[[1,51,16.456,5.51381,14.547,0.92813,1.0036,1,39]],"Qu-207":[[1,43,14.173,5.52,14.173,0.927,1.0,1,36]],"Qu-208":[[1,43,16.315,5.52334,14.575,0.92514,0.9969,1,36]],"Qu-209":[[1,43,16.484,5.52319,14.53,0.92513,0.9969,1,37]],"Qu-210":[[1,44,14.173,5.4648,14.173,0.90129,0.9723,1,38]],"Qu-211":[[1,47,14.173,5.52,14.173,0.927,1.0,1,38]],"Qu-212":[[1,45,14.173,5.52,14.173,0.927,1.0,1,36]],"Qu-213":[[1,42,16.223,5.52344,14.576,0.92514,0.9969,1,36]],"Qu-214":[[1,41,15.892,5.4116,14.399,0.90518,0.984,1,36]],"Qu-215":[[1,42,15.932,5.30151,14.524,0.88954,0.96,1,36]],"Qu-216":[[1,49,16.249,5.51658,14.47,0.92514,1.0,1,36]],"Qu-217":[[1,49,16.515,5.3027,14.538,0.88954,0.96,1,36]],"Qu-218":[[1,40,16.767,4.69573,14.489,0.78599,0.8492,1,36]],"Qu-219":[[1,48,16.152,5.52774,14.575,0.92514,0.9969,1,36]],"Qu-220":[[1,45,16.685,5.2996,14.524,0.88954,0.96,1,36]],"Qu-221":[[1,41,16.402,5.30352,14.524,0.88954,0.96,1,36]],"Qu-222":[[1,23,16.317,5.51997,14.486,0.92511,0.9969,1,36]],"Qu-223":[[1,60,16.308,5.52347,14.512,0.92514,0.996,1,36]],"Qu-224":[[1,65,16.295,5.52021,14.522,0.92511,1.0,1,36]],"Qu-225":[[1,41,16.575,5.30237,14.523,0.88955,0.96,1,36]],"Qu-226":[[1,41,16.718,5.30121,14.524,0.88954,0.96,1,36]],"Qu-227":[[1,42,14.173,5.52,14.173,0.927,1.0,1,36]],"Qu-228":[[1,42,16.517,5.29785,14.523,0.88955,0.96,1,36]],"Qu-229":[[1,42,16.655,5.51664,14.47,0.92514,1.0,1,36]],"Qu-230":[[1,49,16.664,5.12689,14.559,0.8613,0.93,1,37]],"Qu-231":[[1,43,15.672,5.519,14.576,0.92514,0.9969,1,36]],"Qu-232":[[1,42,16.781,5.29931,14.524,0.88954,0.96,1,36]],"Qu-233":[[1,59,16.528,5.51924,14.487,0.92514,1.0036,1,36]],"Qu-234":[[1,42,16.532,5.30238,14.524,0.88954,0.96,1,36]],"Qu-235":[[1,26,16.225,5.52167,14.496,0.92511,0.9969,1,36]],"Qu-236":[[1,40,16.453,5.51909,14.554,0.92506,0.9969,1,36]],"Qu-237":[[1,41,16.382,5.51946,14.557,0.92501,0.9969,1,36]],"Qu-238":[[1,46,16.406,5.52526,14.436,0.92514,1.0,1,36]],"Qu-239":[[1,45,16.395,5.51848,14.472,0.92515,1.0,1,36]],"Qu-240":[[1,52,16.193,5.52177,14.495,0.92707,1.0036,1,40]],"Qu-241":[[1,41,16.356,5.30003,14.474,0.88958,0.96,1,36]],"Qu-242":[[1,48,16.79,5.29062,14.497,0.88956,0.96,1,36]],"Qu-243":[[1,41,15.954,5.30875,14.365,0.88963,0.96,1,36]],"Qu-244":[[1,43,16.247,5.3038,14.453,0.88957,0.96,1,36]],"Qu-245":[[1,40,16.509,5.52143,14.473,0.92514,1.0,1,36]],"Qu-246":[[1,41,16.352,5.4654,14.505,0.91778,0.9877,1,35]],"Qu-247":[[1,48,16.015,5.51189,14.595,0.92482,1.0036,1,36]],"Qu-248":[[1,43,16.214,5.52032,14.576,0.92514,0.9969,1,36]],"Qu-249":[[1,39,16.301,5.52555,14.575,0.92514,0.9969,1,36]],"Qu-250":[[1,40,16.738,5.30015,14.525,0.88954,0.96,1,36]],"Qu-251":[[1,46,16.461,5.51813,14.576,0.92514,0.9969,1,36]],"Qu-252":[[1,39,16.758,5.29985,14.522,0.88955,0.96,1,36]],"Qu-253":[[1,39,16.626,5.30239,14.524,0.88954,0.96,1,36]],"Qu-254":[[1,44,16.041,5.52118,14.575,0.92514,0.9969,1,36]],"Qu-255":[[1,42,15.916,4.0884,14.501,0.68716,0.744,1,36]],"Qu-256":[[1,40,16.291,5.52279,14.518,0.92814,0.9969,1,36]],"Qu-257":[[1,41,16.269,5.52224,14.575,0.92514,0.9969,1,36]],"Qu-258":[[1,44,16.815,5.30074,14.523,0.88955,0.96,1,36]],"Qu-259":[[1,45,16.249,5.52203,14.516,0.92514,1.0029,1,36]],"Qu-260":[[1,42,16.45,5.51837,14.575,0.92514,0.9969,1,36]],"Qu-261":[[1,47,16.52,5.30311,14.524,0.88955,0.96,1,36]],"Qu-262":[[1,38,16.384,5.52382,14.576,0.92514,0.9969,1,36]],"Qu-263":[[1,42,16.575,4.8534,14.612,0.81425,0.8829,1,36]],"Qu-264":[[1,46,16.289,5.52496,14.562,0.92514,0.9969,1,36]],"Qu-265":[[1,50,16.848,5.02278,14.533,0.84248,0.91,1,38]],"Qu-266":[[1,42,16.303,5.13148,14.545,0.8613,0.9323,1,37]],"Qu-267":[[1,43,16.584,4.90847,14.54,0.82365,0.8862,1,39]],"Qu-268":[[1,50,16.509,5.51763,14.518,0.92703,0.9969,1,37]],"Qu-269":[[1,40,16.854,5.29832,14.524,0.88954,0.96,1,36]],"Qu-270":[[1,43,16.243,4.74454,14.505,0.79511,0.8585,1,36]],"Qu-271":[[1,41,16.142,4.14261,14.45,0.69764,0.7477,1,36]],"Qu-272":[[1,46,16.161,5.5195,14.576,0.92514,0.9969,1,36]],"Qu-273":[[1,48,16.279,5.51762,14.578,0.92513,0.9969,1,36]],"Qu-274":[[1,40,16.501,5.46405,14.506,0.91778,0.9877,1,35]],"Qu-275":[[1,42,16.403,5.52487,14.574,0.92515,0.9969,1,36]],"Qu-276":[[1,45,16.586,5.30718,14.465,0.89013,0.96,1,36]],"Qu-277":[[1,59,16.301,5.36314,14.505,0.89514,0.9709,1,36]],"Qu-278":[[1,41,16.777,5.29857,14.524,0.88954,0.96,1,36]],"Qu-279":[[1,41,16.546,5.51625,14.576,0.92514,0.9969,1,35]],"Qu-280":[[1,42,16.857,4.02947,14.545,0.67345,0.735,1,36]],"Qu-281":[[1,43,16.574,5.29796,14.523,0.88955,0.96,1,36]],"Qu-282":[[1,43,16.125,5.46988,14.503,0.9165,0.9877,1,36]],"Qu-283":[[1,41,16.536,5.5211,14.576,0.92514,0.9969,1,36]],"Qu-284":[[1,43,15.698,5.52172,14.595,0.92482,1.0036,1,36]],"Qu-285":[[1,43,16.518,5.52031,14.576,0.92514,0.9969,1,36]],"Qu-286":[[1,41,16.84,5.29717,14.5,0.88954,0.96,1,36]],"Qu-287":[[1,43,16.552,5.51948,14.517,0.92514,1.0029,1,36]],"Qu-288":[[1,57,16.047,5.51187,14.421,0.92723,0.9969,1,38]],"Nh-12":[[1,32,15.774,5.52845,15.674,0.9262,1.0,1,36]],"Nh-13":[[1,28,14.173,5.4648,14.173,0.8954,0.9659,1,36]],"Nh-14":[[1,31,14.173,5.52,15.671,0.9262,1.0,1,36]],"Nh-15":[[1,30,15.816,5.52704,15.674,0.92619,1.0,1,36]],"Nh-16":[[1,36,15.455,5.46034,15.751,0.91778,0.9886,1,36]],"Nh-17":[[1,36,14.994,5.46982,15.752,0.91777,0.9886,1,36]],"Nh-18":[[1,7,14.173,5.52,14.173,0.927,1.0,1,36]],"Nh-19":[[1,11,16.095,5.5186,16.773,0.9247,0.9982,1,34]],"Nh-20":[[1,10,14.173,5.4096,14.173,0.90846,0.98,1,59]],"Nh-21":[[1,10,14.173,5.52,14.173,0.81788,0.8823,1,71]],"Nh-23":[[1,7,14.173,5.52,14.173,0.927,1.0,1,36]],"Nh-24":[[1,32,15.838,5.52689,15.672,0.9262,1.0,1,36]],"Nh-25":[[1,34,16.197,5.52025,15.796,0.92717,1.0,1,34]],"Nh-26":[[1,36,16.318,5.45742,15.749,0.91778,0.9886,1,39]],"Nh-27":[[1,34,15.815,5.5199,15.799,0.92718,1.0,1,36]],"Nh-28":[[1,32,16.066,5.46703,15.771,0.91777,0.9927,1,36]],"Nh-29":[[1,32,16.424,5.51693,15.794,0.92715,1.0,1,36]],"Nh-30":[[1,29,16.308,5.46274,15.751,0.91778,0.9886,1,36]],"Nh-31":[[1,36,15.82,5.52525,15.787,0.92617,1.0,1,36]],"Nh-32":[[1,34,15.996,5.52495,15.8,0.92612,1.0,1,36]],"Nh-33":[[1,37,15.974,5.1369,15.742,0.8613,0.9273,1,37]],"Nh-34":[[1,37,16.081,5.4679,15.75,0.91778,0.99,1,36]],"Nh-35":[[1,33,15.997,5.46808,15.75,0.91778,0.99,1,36]],"Nh-36":[[1,32,16.44,5.29905,15.861,0.88953,0.96,1,36]],"Nh-37":[[1,32,15.567,5.12939,15.652,0.86131,0.9314,1,37]],"Nh-38":[[1,34,15.957,5.02303,15.762,0.84248,0.91,1,38]],"Nh-39":[[1,33,16.112,5.13484,15.726,0.8613,0.93,1,37]],"Nh-40":[[1,28,15.239,5.46738,15.75,0.91778,0.9886,1,36],[29,30,14.173,5.46738,15.749,0.91778,0.9886,1,36]],"Nh-41":[[1,42,15.678,5.02092,15.686,0.84248,0.9086,1,38],[43,43,15.678,5.02092,15.686,0.84248,0.9086,1,38]],"Nh-42":[[1,33,15.666,5.46591,15.764,0.91778,0.9927,1,36]],"Nh-43":[[1,38,13.604,5.45698,15.75,0.91778,0.9886,1,36]],"Nh-44":[[1,36,16.084,5.41172,15.84,0.90832,0.98,1,36]],"Nh-45":[[1,30,15.783,5.46928,16.18,0.91769,0.99,1,36]],"Nh-46":[[1,33,15.572,5.46899,15.882,0.91769,0.9927,1,36]],"Nh-47":[[1,32,15.932,5.46886,15.817,0.91766,0.9886,1,36]],"Nh-48":[[1,35,15.941,5.4125,15.917,0.90848,0.9829,1,37]],"Nh-49":[[1,34,15.998,5.46787,15.75,0.91778,0.9886,1,36]],"Nh-50":[[1,38,15.723,5.45596,15.764,0.91778,0.9927,1,36]],"Nh-51":[[1,36,16.174,5.31184,15.703,0.88954,0.96,1,36]],"Nh-52":[[1,29,14.007,5.52842,15.935,0.92598,1.0,1,35]],"Nh-53":[[1,33,15.717,5.4628,15.75,0.91778,0.9886,1,36],[34,34,15.717,5.4628,15.75,0.91778,0.9886,1,36]],"Nh-54":[[1,33,16.286,5.46135,15.749,0.91778,0.9886,1,36]],"Nh-55":[[1,30,16.45,5.30116,15.859,0.88947,0.96,1,36]],"Nh-56":[[1,33,15.385,5.3087,14.173,0.76748,0.96,1,42]],"Nh-57":[[1,31,15.951,5.46872,15.75,0.91778,0.9886,1,36]],"Nh-58":[[1,29,15.285,5.4585,15.75,0.91778,0.9886,1,36]],"Nh-59":[[1,27,15.738,5.46318,16.127,0.91793,0.9886,1,36]],"Nh-60":[[1,33,16.057,5.52697,15.801,0.92615,1.0,1,36]],"Nh-61":[[1,35,16.109,5.52666,15.694,0.92626,1.0,1,36],[36,59,16.109,5.52666,15.694,0.92626,1.0,1,36]],"Nh-62":[[1,32,15.989,5.3001,15.862,0.88952,0.96,1,36]],"Nh-63":[[1,34,15.345,4.91509,15.676,0.82365,0.89,1,39]],"Nh-64":[[1,39,15.841,5.52993,15.674,0.92619,1.0,1,36],[40,61,14.173,5.52993,15.673,0.9262,1.0,1,36]],"Nh-65":[[1,36,15.942,5.52823,15.673,0.9262,1.0,1,36],[37,38,14.173,5.52823,15.674,0.92619,1.0,1,36]],"Nh-66":[[1,29,16.038,5.52698,15.833,0.9261,1.0,1,36]],"Nh-67":[[1,31,16.268,5.51908,15.674,0.92619,1.0,1,36]],"Nh-68":[[1,34,15.935,5.5283,15.673,0.9262,1.0,1,36],[35,36,14.173,5.5283,15.673,0.9262,1.0,1,36]],"Nh-69":[[1,33,16.003,5.52731,15.673,0.9262,1.0,1,35],[34,35,14.173,5.52731,15.676,0.92619,1.0,1,35]],"Nh-70":[[1,26,16.072,5.52228,15.734,0.92622,1.0,1,31]],"Nh-71":[[1,31,16.082,5.52459,15.673,0.9262,1.0,1,36],[32,59,16.082,5.52459,15.673,0.9262,1.0,1,36],[60,60,16.082,5.52459,15.673,0.9262,1.0,1,36]],"Nh-72":[[1,37,16.159,5.52472,15.674,0.92619,1.0,1,36]],"Nh-73":[[1,32,13.774,5.29301,15.702,0.88954,0.96,1,36]],"Nh-74":[[1,33,15.586,5.46792,15.75,0.91778,0.9886,1,36]],"Nh-75":[[1,34,16.137,5.52707,15.672,0.9272,1.0,1,36]],"Nh-76":[[1,34,15.8,5.52682,16.348,0.92666,0.9982,1,36]],"Nh-77":[[1,35,15.543,5.46257,16.206,0.91737,0.9886,1,36]],"Nh-78":[[1,29,15.466,5.46546,16.257,0.91791,0.9886,1,36]],"Nh-79":[[1,33,16.069,5.45749,15.75,0.91778,0.9886,1,35]],"Nh-80":[[1,32,16.08,5.52765,15.672,0.9272,1.0,1,36]],"Nh-81":[[1,31,16.534,5.51654,15.672,0.9272,1.0,1,36]],"Nh-82":[[1,31,16.106,5.51781,15.796,0.92618,1.0,1,36]],"Nh-83":[[1,33,15.948,5.52126,15.726,0.92619,0.9982,1,36]],"Nh-84":[[1,31,16.132,5.46115,15.884,0.91772,0.9886,1,36]],"Nh-85":[[1,39,16.45,5.45492,15.738,0.91776,0.9916,1,36]],"Nh-86":[[1,35,15.662,5.4537,15.821,0.91796,0.9916,1,36]],"Nh-87":[[1,36,15.688,5.46881,16.02,0.91773,0.9886,1,36]],"Nh-88":[[1,10,14.173,5.4648,15.746,0.91778,0.9886,1,36],[11,19,15.911,5.4544,15.75,0.91778,0.9886,1,36],[20,28,15.911,5.45442,15.748,0.91778,0.9886,1,36],[29,38,15.914,5.45434,15.75,0.91778,0.9886,1,36]],"Nh-89":[[1,29,16.114,5.4681,15.75,0.91778,0.9886,1,36]],"Nh-90":[[1,35,16.204,5.51755,15.929,0.92609,0.9982,1,35],[36,36,14.173,5.51755,17.999,0.92415,1.0009,1,35]],"Nh-91":[[1,30,16.416,5.46074,15.75,0.91778,0.9886,1,36],[31,31,16.416,5.46074,15.75,0.91778,0.9886,1,36]],"Nh-92":[[1,35,15.543,5.47944,15.75,0.91778,0.9886,1,36]],"Nh-93":[[1,31,15.348,5.46035,15.787,0.91787,0.9886,1,36],[32,32,15.348,5.46035,15.787,0.91787,0.9886,1,36]],"Nh-94":[[1,31,15.665,5.02601,15.686,0.84248,0.9086,1,38]],"Nh-95":[[1,34,16.003,5.52436,15.758,0.92613,1.0,1,36]],"Nh-96":[[1,35,16.215,5.52157,15.708,0.92632,1.0,1,35],[36,36,14.173,5.52157,18.179,0.9235,1.0,1,35]],"Nh-97":[[1,42,16.449,5.47197,15.75,0.91778,0.9886,1,36]],"Nh-98":[[1,32,16.284,5.46267,15.751,0.91778,0.9886,1,36]],"Nh-99":[[1,33,16.279,5.46608,15.766,0.91778,0.9927,1,36]],"Nh-100":[[1,28,15.637,5.46747,15.75,0.91778,0.9886,1,36]],"Nh-101":[[1,31,15.587,5.30066,15.703,0.88954,0.96,1,36]],"Nh-102":[[1,26,15.664,5.46703,15.75,0.91778,0.9886,1,36]],"Nh-103":[[1,30,15.619,5.4679,15.749,0.91778,0.9886,1,36]],"Nh-104":[[1,34,15.953,5.46983,15.75,0.91778,0.9886,1,36]],"Nh-105":[[1,32,16.081,5.46797,15.75,0.91778,0.9886,1,36]],"Nh-106":[[1,29,15.527,5.46643,15.75,0.91778,0.99,1,36]],"Nh-107":[[1,31,16.34,5.12863,15.732,0.86129,0.93,1,37]],"Nh-108":[[1,31,15.958,5.46966,15.75,0.91778,0.9886,1,36]],"Nh-109":[[1,31,16.154,5.4675,15.749,0.91778,0.9886,1,36]],"Nh-110":[[1,36,15.586,5.47894,15.75,0.91778,0.9886,1,36]],"Nh-111":[[1,37,15.903,5.46955,15.751,0.91778,0.9886,1,36]],"Nh-112":[[1,32,15.666,5.46813,15.75,0.91778,0.99,1,36]],"Nh-113":[[1,481,14.173,0.53152,14.173,0.86211,0.0963,1,37]],"Nh-114":[[1,29,16.128,5.52459,15.727,0.92719,0.9982,1,36]],"Nh-115":[[1,30,16.115,5.29943,15.703,0.88954,0.96,1,36]],"Nh-116":[[1,34,15.96,5.46974,15.75,0.91778,0.9886,1,35]],"Nh-117":[[1,32,16.247,5.30883,15.865,0.88951,0.96,1,36]],"Nh-118":[[1,32,15.756,5.2517,15.66,0.88013,0.9486,1,36]],"Nh-119":[[1,35,16.011,5.46978,15.75,0.91778,0.99,1,36]],"Nh-120":[[1,31,16.06,5.46876,15.75,0.91778,0.9886,1,36]],"Nh-121":[[1,27,16.017,5.52616,15.675,0.92619,1.0,1,36]],"Nh-122":[[1,29,15.773,5.46941,15.754,0.91649,0.9886,1,36]],"Nh-123":[[1,32,15.937,5.52677,15.675,0.92619,1.0,1,35],[33,36,15.937,5.52677,15.675,0.92619,1.0,1,35]],"Nh-124":[[1,31,15.655,5.47079,15.752,0.91649,0.9886,1,36],[32,33,14.173,5.47079,16.072,0.91649,0.99,1,36]],"Nh-125":[[1,31,15.929,5.5275,15.673,0.9262,1.0,1,36]],"Nh-126":[[1,34,15.892,5.52773,15.674,0.92619,1.0,1,36]],"Nh-127":[[1,31,15.913,5.52701,15.673,0.9262,1.0,1,36]],"Nh-128":[[1,33,16.03,5.52661,15.674,0.92619,1.0,1,36],[34,34,16.03,5.52661,15.674,0.92619,1.0,1,36]],"Nh-129":[[1,30,16.075,5.52455,15.671,0.9262,1.0,1,36]],"Nh-130":[[1,32,15.941,5.52651,15.673,0.9262,1.0,1,36]],"Nh-131":[[1,31,15.954,5.52632,15.673,0.9262,1.0,1,36]],"Nh-132":[[1,35,15.747,5.52907,15.671,0.9262,1.0,1,36]],"Nh-133":[[1,29,15.862,5.52725,15.674,0.9262,1.0,1,36]],"Nh-134":[[1,26,15.873,5.52534,15.674,0.92619,1.0,1,36]],"Nh-135":[[1,28,15.896,5.52697,15.673,0.9262,1.0,1,36]],"Nh-136":[[1,28,15.87,5.52638,15.673,0.9262,1.0,1,36]],"Nh-137":[[1,26,15.843,5.52674,15.674,0.9262,1.0,1,36]],"Nh-138":[[1,27,15.851,5.52754,15.673,0.9262,1.0,1,36]],"Nh-139":[[1,31,15.865,5.52736,15.674,0.92619,1.0,1,36]],"Nh-140":[[1,32,15.806,5.19557,15.637,0.87285,0.9429,1,38]],"Nh-141":[[1,33,15.831,5.52799,15.674,0.92619,1.0,1,36],[34,36,15.985,5.52555,15.673,0.92619,1.0,1,36]],"Nh-142":[[1,29,15.867,5.52706,15.673,0.9262,1.0,1,36]],"Nh-143":[[1,33,15.947,5.52595,15.673,0.9262,1.0,1,36],[34,34,15.947,5.52595,15.673,0.9262,1.0,1,36]],"Nh-144":[[1,33,16.037,5.52137,15.673,0.92619,1.0,1,36]],"Nh-145":[[1,32,15.985,5.52378,15.673,0.9262,1.0,1,36]],"Nh-146":[[1,34,16.048,5.52552,15.673,0.9262,1.0,1,36],[35,35,16.048,5.52552,15.673,0.9262,1.0,1,36]],"Nh-147":[[1,30,16.089,5.52372,15.674,0.9262,1.0,1,36]],"Nh-148":[[1,29,16.061,5.52485,15.674,0.92619,1.0,1,36]],"Nh-149":[[1,28,15.785,5.46948,15.75,0.9165,0.9886,1,36]],"Nh-150":[[1,34,16.075,5.52552,15.673,0.9262,1.0,1,36]],"Nh-151":[[1,30,16.067,5.52501,15.674,0.92619,1.0,1,36]],"Nh-152":[[1,39,15.897,5.52321,15.674,0.92619,1.0,1,36],[40,66,15.975,5.52346,15.675,0.92619,1.0,1,36]],"Nh-153":[[1,34,14.173,1.79777,14.173,0.40591,0.3257,1,36]],"Nh-154":[[1,34,14.173,1.54281,14.173,0.32387,0.2795,1,36]],"Nh-155":[[1,35,15.796,5.52805,15.674,0.9262,1.0,1,36]],"Nh-156":[[1,33,15.78,5.52812,15.673,0.9262,1.0,1,36],[34,35,15.78,5.52812,15.673,0.9262,1.0,1,36]],"Nh-157":[[1,34,16.051,5.52107,15.674,0.92619,1.0,1,36],[35,35,16.051,5.52107,15.674,0.92619,1.0,1,36]],"Nh-158":[[1,32,16.029,5.52454,15.673,0.9262,1.0,1,36]],"Nh-159":[[1,28,15.847,5.52747,15.673,0.9262,1.0,1,36]],"Nh-160":[[1,27,15.816,5.52704,15.674,0.9262,1.0,1,36]],"Nh-161":[[1,30,15.806,5.52732,15.673,0.9262,1.0,1,36]],"Nh-162":[[1,30,15.768,5.19552,15.636,0.87285,0.9429,1,38]],"Nh-163":[[1,30,15.819,5.52697,15.672,0.9262,1.0,1,36]],"Nh-164":[[1,33,15.783,5.52837,15.674,0.92619,1.0,1,36]],"Nh-165":[[1,33,15.835,5.52697,15.675,0.9262,1.0,1,36]],"Nh-166":[[1,28,15.874,5.46803,15.75,0.9165,0.9886,1,36]],"Nh-167":[[1,31,15.742,5.46996,15.751,0.9165,0.9886,1,36]],"Nh-168":[[1,29,15.811,5.52721,15.671,0.9262,1.0,1,36]],"Nh-169":[[1,40,16.002,5.52515,15.676,0.92619,1.0,1,36],[41,43,16.002,5.52515,15.676,0.92619,1.0,1,36]],"Nh-170":[[1,31,15.769,5.52863,15.675,0.92619,1.0,1,36]],"Nh-171":[[1,31,15.834,5.52611,15.681,0.92619,1.0,1,36]],"Nh-172":[[1,30,15.81,5.52733,15.674,0.92619,1.0,1,36]],"Nh-173":[[1,28,15.807,5.52706,15.675,0.92619,1.0,1,36]],"Nh-174":[[1,31,15.885,5.5251,15.673,0.9262,1.0,1,36]],"Nh-175":[[1,30,15.795,5.52766,15.674,0.92619,1.0,1,31]],"Nh-176":[[1,27,15.821,5.52751,15.676,0.92619,1.0,1,36]],"Nh-177":[[1,30,15.724,5.4702,15.748,0.91651,0.9886,1,36]],"Nh-178":[[1,31,15.8,5.52749,15.673,0.9262,1.0,1,36]],"Nh-179":[[1,30,15.849,5.52672,15.762,0.92611,1.0,1,36]],"Nh-180":[[1,31,15.871,5.52537,15.674,0.9262,1.0,1,36]],"Nh-181":[[1,30,15.802,5.52745,15.674,0.92619,1.0,1,36]],"Nh-182":[[1,33,15.783,5.52868,15.672,0.9262,1.0,1,36]],"Nh-183":[[1,32,16.054,5.5201,15.674,0.9262,1.0,1,36]],"Nh-184":[[1,32,15.849,5.52704,15.672,0.9262,1.0,1,36]],"Nh-185":[[1,28,15.797,5.52759,15.671,0.9262,1.0,1,36]],"Nh-186":[[1,24,15.798,5.52613,15.669,0.9262,1.0,1,36]],"Nh-187":[[1,29,15.84,5.52632,15.673,0.9262,1.0,1,36]],"Nh-188":[[1,29,15.829,5.52665,15.674,0.9262,1.0,1,36]],"Nh-189":[[1,29,15.843,5.52625,15.674,0.9262,1.0,1,36]],"Nh-190":[[1,30,15.799,5.52752,15.674,0.9262,1.0,1,36]],"Nh-191":[[1,33,15.97,5.52258,15.674,0.9262,1.0,1,36]],"Nh-192":[[1,31,15.8,5.52738,15.674,0.9262,1.0,1,36]],"Nh-193":[[1,31,15.779,5.52835,15.672,0.9262,1.0,1,36]],"Nh-194":[[1,34,15.892,5.5242,15.797,0.92611,1.0,1,36]],"Nh-195":[[1,27,14.173,5.52,15.671,0.9262,1.0,1,36]],"Nh-196":[[1,30,15.797,5.52758,15.673,0.92619,1.0,1,36]],"Nh-197":[[1,27,15.836,5.52653,15.674,0.9262,1.0,1,36]],"Nh-198":[[1,29,15.809,5.52725,15.674,0.9262,1.0,1,36]],"Nh-199":[[1,32,15.797,5.52744,15.673,0.9262,1.0,1,36]],"Nh-200":[[1,30,15.799,5.5277,15.673,0.9262,1.0,1,36]],"Nh-201":[[1,30,15.992,5.52222,15.674,0.9262,1.0,1,36]],"Nh-202":[[1,30,15.795,5.52764,15.674,0.92619,1.0,1,33]],"Nh-203":[[1,30,15.841,5.5269,15.668,0.92621,1.0,1,36]],"Nh-204":[[1,30,15.884,5.52507,15.633,0.92617,1.0,1,36]],"Nh-205":[[1,30,15.978,5.52228,15.672,0.9262,1.0,1,36]],"Nh-206":[[1,29,15.84,5.52635,15.673,0.9262,1.0,1,36]],"Nh-207":[[1,33,15.818,5.52678,15.674,0.92619,1.0,1,36]],"Nh-208":[[1,30,15.876,5.5254,15.781,0.92614,1.0,1,36]],"Nh-209":[[1,38,14.173,5.4648,15.748,0.9165,0.9886,1,36]],"Nh-210":[[1,30,15.851,5.52644,15.807,0.92608,1.0,1,36]],"Nh-211":[[1,32,15.79,5.52778,15.674,0.9262,1.0,1,36]],"Nh-212":[[1,29,15.861,5.52705,15.673,0.9262,1.0,1,36]],"Nh-213":[[1,33,15.82,5.19527,15.637,0.87285,0.9429,1,38]],"Nh-214":[[1,31,15.786,5.52788,15.675,0.92619,1.0,1,36]],"Nh-215":[[1,32,15.798,5.52749,15.673,0.9262,1.0,1,36]],"Nh-216":[[1,31,15.791,5.52779,15.674,0.9262,1.0,1,36]],"Nh-217":[[1,31,15.857,5.52664,15.675,0.9262,1.0,1,36]],"Nh-218":[[1,31,15.794,5.5276,15.674,0.9262,1.0,1,36]],"Nh-219":[[1,29,15.801,5.52746,15.673,0.9262,1.0,1,36]],"Nh-220":[[1,29,15.785,5.52796,15.673,0.9262,1.0,1,36]],"Nh-221":[[1,32,16.053,5.51977,15.673,0.9262,1.0,1,36]],"Nh-222":[[1,32,16.016,5.52091,15.674,0.9262,1.0,1,36]],"Nh-223":[[1,30,16.023,5.52219,15.711,0.92619,1.0,1,36]],"Nh-224":[[1,29,15.965,2.92447,48.033,0.2456,0.53,1,36],[30,43,15.964,2.92458,14.173,0.2456,0.53,1,36]],"Nh-225":[[1,28,16.705,5.30078,15.868,0.8895,0.96,1,36]],"Nh-226":[[1,32,16.094,5.46847,15.751,0.91778,0.99,1,36]],"Nh-227":[[1,40,15.513,5.52,15.673,0.92719,1.0,1,33]],"Nh-228":[[1,32,16.231,5.5266,15.795,0.92718,1.0,1,36]],"Nh-229":[[1,34,16.32,5.52097,15.672,0.9272,1.0,1,36]],"Nh-230":[[1,33,16.015,5.46912,15.75,0.91778,0.9886,1,36]],"Nh-231":[[1,33,16.12,5.5272,15.673,0.9272,1.0,1,36]],"Nh-232":[[1,33,15.998,5.46932,15.75,0.91778,0.9886,1,36]],"Nh-233":[[1,31,16.019,5.46905,15.751,0.91778,0.9886,1,36]],"Nh-234":[[1,22,15.936,5.52724,15.782,0.92627,1.0,1,36]],"Nh-235":[[1,35,15.428,5.47035,15.987,0.91767,0.9886,1,36]],"Nh-236":[[1,34,16.064,5.46739,15.751,0.91778,0.99,1,35]],"Nh-237":[[1,30,15.436,5.51977,15.796,0.92717,1.0,1,36]],"Nh-238":[[1,35,16.057,5.52778,15.795,0.92718,1.0,1,36]],"Nh-239":[[1,28,16.177,5.45819,15.75,0.91778,0.9886,1,36]],"Nh-240":[[1,28,15.097,5.46658,15.751,0.91778,0.9886,1,35]],"Nh-241":[[1,35,16.205,5.52692,15.795,0.92718,1.0,1,36]],"Nh-242":[[1,31,15.848,5.45869,15.749,0.91778,0.9886,1,36]],"Nh-243":[[1,34,16.105,5.52802,15.795,0.92718,1.0,1,36]],"Nh-244":[[1,40,15.776,5.51558,15.673,0.92719,1.0,1,36]],"Nh-245":[[1,36,16.355,5.46545,15.75,0.91778,0.9886,1,36]],"Nh-246":[[1,34,15.981,5.4561,15.75,0.91778,0.9886,1,36],[35,36,14.173,5.4561,15.75,0.91778,0.9886,1,36]],"Nh-247":[[1,31,16.051,5.46872,15.75,0.91778,0.9886,1,36],[32,35,15.927,5.46953,15.75,0.91778,0.9886,1,36]],"Nh-248":[[1,34,16.061,5.29893,15.703,0.88954,0.96,1,36],[35,36,14.173,5.29893,15.703,0.88954,0.96,1,36]],"Nh-249":[[1,40,15.4,5.47132,15.75,0.91778,0.99,1,36]],"Nh-250":[[1,38,15.946,5.46994,15.75,0.91778,0.9886,1,36],[39,39,15.946,5.46994,15.75,0.91778,0.9886,1,36]],"Nh-251":[[1,33,16.167,5.46344,15.749,0.91778,0.9886,1,36]],"Nh-252":[[1,30,15.615,5.46862,15.75,0.91778,0.9886,1,36]],"Nh-253":[[1,31,16.199,5.52493,15.674,0.92619,1.0,1,36]],"Nh-254":[[1,33,15.946,5.4699,15.75,0.91778,0.9886,1,36],[34,35,14.173,5.4699,15.75,0.91778,0.9886,1,36]],"Nh-255":[[1,35,15.686,5.46883,15.871,0.91777,0.99,1,36]],"Nh-256":[[1,35,15.844,5.52794,15.78,0.92613,1.0,1,37],[36,37,14.173,5.52794,19.369,0.92354,1.0,1,37]],"Nh-257":[[1,34,15.735,5.47161,15.771,0.91785,0.9886,1,36],[35,37,14.173,5.47161,17.682,0.91594,0.99,1,36]],"Nh-258":[[1,31,16.277,5.30358,15.886,0.88937,0.96,1,36]],"Nh-259":[[1,33,16.042,5.46437,15.831,0.91776,0.9886,1,36],[34,34,14.173,5.46437,17.508,0.91779,0.9893,1,36]],"Nh-260":[[1,28,16.097,5.468,15.75,0.91778,0.9886,1,36]],"Nh-261":[[1,32,16.117,5.46728,15.888,0.9177,0.9886,1,36]],"Nh-262":[[1,35,16.499,5.45732,15.82,0.91777,0.9886,1,36],[36,37,14.173,5.45732,17.162,0.91779,0.99,1,36]],"Nh-263":[[1,30,15.888,5.02062,15.874,0.84224,0.9086,1,40]],"Nh-264":[[1,35,15.763,5.47035,15.777,0.91779,0.9886,1,40],[36,41,14.173,5.47035,16.957,0.9158,0.99,1,40]],"Nh-265":[[1,27,16.737,5.29887,15.702,0.88954,0.96,1,36],[28,33,16.737,5.29887,15.702,0.88954,0.96,1,36]],"Nh-266":[[1,31,16.008,5.46906,15.75,0.91778,0.99,1,36]],"Nh-267":[[1,30,15.836,5.46938,15.852,0.91785,0.9886,1,36]],"Nh-268":[[1,28,15.918,5.02821,15.888,0.84221,0.9086,1,40]],"Nh-269":[[1,37,16.149,5.45411,15.75,0.91778,0.9886,1,36]],"Nh-270":[[1,36,14.534,5.46939,15.819,0.91776,0.9916,1,36]],"Nh-271":[[1,35,16.486,5.30827,15.703,0.88954,0.96,1,36]],"Nh-272":[[1,38,16.204,5.47352,16.389,0.91723,0.9886,1,36],[39,39,14.173,5.47352,19.244,0.91512,0.99,1,36]],"Nh-273":[[1,30,16.064,5.4665,15.75,0.91778,0.9886,1,36]],"Nh-274":[[1,38,15.399,5.45301,15.902,0.91785,0.9927,1,36]],"Nh-275":[[1,39,15.734,5.30338,15.713,0.88954,0.96,1,36]],"Nh-276":[[1,34,15.677,5.4673,15.725,0.91766,0.9886,1,36]],"Nh-277":[[1,36,15.05,5.45603,15.72,0.91774,0.99,1,36],[37,39,14.173,5.45603,16.133,0.91653,0.99,1,36]],"Nh-278":[[1,32,15.514,5.46978,15.842,0.91779,0.9886,1,36],[33,35,15.514,5.46978,15.842,0.91779,0.9886,1,36]],"Nh-279":[[1,34,15.912,5.47026,15.75,0.91778,0.9886,1,36],[35,38,15.927,5.46953,15.749,0.91778,0.9886,1,36]],"Nh-280":[[1,29,15.032,5.4685,15.75,0.91778,0.9886,1,36]],"Nh-281":[[1,33,15.918,5.4702,15.75,0.91778,0.9886,1,36]],"Nh-282":[[1,31,16.005,5.4694,15.749,0.91778,0.9886,1,36]],"Nh-283":[[1,33,15.922,5.47019,15.75,0.91778,0.9886,1,36],[34,38,15.929,5.46935,15.749,0.91778,0.9886,1,36]],"Nh-284":[[1,29,15.536,5.46868,15.749,0.91778,0.9886,1,36]],"Nh-285":[[1,30,16.188,5.52357,15.673,0.9262,1.0,1,35]],"Nh-286":[[1,30,16.076,5.51958,15.674,0.92619,1.0,1,35],[31,32,14.173,5.51958,15.677,0.92619,1.0,1,35]],"Nh-287":[[1,30,16.102,5.52504,16.176,0.92543,1.0,1,36]],"Nh-288":[[1,25,16.062,5.52359,15.685,0.9262,1.0,1,36],[26,55,16.062,5.52359,15.685,0.9262,1.0,1,36],[56,63,16.062,5.52359,15.685,0.9262,1.0,1,36]],"Nh-289":[[1,33,16.046,5.13738,15.652,0.86131,0.9314,1,37]],"Nh-290":[[1,28,15.869,5.47378,15.75,0.91778,0.9886,1,36],[29,29,15.869,5.47378,15.75,0.91778,0.9886,1,36]],"Nh-291":[[1,28,16.248,5.46253,15.749,0.91778,0.9886,1,35],[29,30,14.173,5.46253,15.749,0.91778,0.9886,1,35]],"Nh-292":[[1,34,15.912,5.47026,15.75,0.91778,0.9886,1,35],[35,36,14.173,5.47026,15.751,0.91778,0.9886,1,35]],"Nh-293":[[1,33,15.912,5.47026,15.75,0.91778,0.9886,1,35]],"Nh-294":[[1,34,15.913,5.47025,15.75,0.91778,0.9886,1,35],[35,35,15.913,5.47025,15.75,0.91778,0.9886,1,35]],"Nh-295":[[1,31,16.008,5.46886,15.749,0.91778,0.9886,1,36],[32,32,16.008,5.46886,15.749,0.91778,0.9886,1,36]],"Nh-296":[[1,30,16.057,5.46857,15.749,0.91778,0.9886,1,36],[31,34,15.926,5.46959,15.751,0.91778,0.9886,1,36]],"Nh-297":[[1,34,15.804,5.52699,15.674,0.9262,1.0,1,36],[35,62,14.173,5.52699,15.671,0.9262,1.0,1,36],[63,63,15.804,5.52699,15.674,0.9262,1.0,1,36]],"Nh-298":[[1,30,16.33,5.13186,15.651,0.86131,0.9314,1,37]],"Nh-299":[[1,35,16.329,5.45213,15.75,0.91778,0.9886,1,36],[36,40,15.929,5.44932,15.748,0.91778,0.9886,1,36]],"Nh-300":[[1,29,16.069,5.46845,15.751,0.91778,0.9886,1,36],[30,33,15.925,5.46965,15.752,0.91778,0.9886,1,36]],"Nh-301":[[1,32,16.071,5.46848,15.75,0.91778,0.9886,1,36],[33,34,14.173,5.46848,15.749,0.91779,0.9886,1,36]],"Nh-302":[[1,35,16.094,5.52005,15.727,0.92619,0.9982,1,36],[36,60,16.094,5.52005,15.727,0.92619,0.9982,1,36]],"Nh-303":[[1,47,14.531,5.465,15.75,0.91778,0.9886,1,35]],"Nh-304":[[1,34,16.184,5.46711,15.749,0.91778,0.9886,1,35]],"Nh-305":[[1,35,16.086,5.46842,15.75,0.91778,0.9886,1,35],[36,38,15.924,5.46977,15.75,0.91778,0.9886,1,35]],"Nh-306":[[1,42,16.396,5.47087,15.75,0.91778,0.9886,1,35]],"Nh-307":[[1,28,15.662,5.46718,15.749,0.91778,0.9886,1,35]],"Nh-308":[[1,32,15.967,5.46972,15.749,0.91778,0.9886,1,35],[33,37,15.929,5.46935,15.747,0.91778,0.9886,1,35]],"Nh-309":[[1,27,15.679,5.46675,15.749,0.91778,0.9886,1,35],[28,29,14.173,5.46675,15.749,0.91778,0.9886,1,35]],"Nh-310":[[1,31,14.289,5.46177,15.855,0.91768,0.9886,1,36]],"Nh-311":[[1,38,15.671,5.14231,15.736,0.86125,0.9314,1,37]],"Nh-312":[[1,27,16.239,5.52221,15.789,0.92728,1.0,1,36]],"Nh-313":[[1,28,16.297,5.51717,15.674,0.92619,1.0,1,36],[29,56,14.173,5.51717,15.674,0.92619,1.0,1,36],[57,59,16.297,5.51717,15.674,0.92619,1.0,1,36]],"Nh-314":[[1,25,16.197,5.51995,15.675,0.92619,1.0,1,36]],"Nh-315":[[1,32,16.336,5.52121,15.673,0.9262,1.0,1,36]],"Nh-316":[[1,21,14.173,5.52,14.173,0.927,1.0,1,25]],"Nh-317":[[1,20,16.072,5.51948,43.767,0.75502,1.0015,1,39]],"Nh-318":[[1,29,15.957,5.52632,15.674,0.92619,1.0,1,35],[30,57,16.067,5.51726,15.673,0.92619,1.0,1,35],[58,60,15.957,5.52632,15.674,0.92619,1.0,1,35]],"So-15":[[1,10,28.696,5.2992,14.348,0.88992,0.96,1,59]],"So-16":[[1,10,28.696,5.52,34.565,0.78688,0.8488,1,71]],"So-18":[[1,27,14.173,5.4648,14.173,0.8954,0.9659,1,36],[28,28,14.173,5.4648,14.173,0.8954,0.9659,1,36]],"So-19":[[1,28,15.931,5.51794,15.676,0.92514,1.0,1,36]],"So-20":[[1,28,14.173,3.5328,14.173,0.59328,0.64,1,36]],"So-21":[[1,7,14.173,5.52,14.173,0.927,1.0,1,36]],"So-22":[[1,11,16.095,5.5186,16.773,0.9247,0.9982,1,34]],"So-23":[[1,7,14.173,5.52,14.173,0.927,1.0,1,36]],"So-24":[[1,36,14.994,5.46982,15.752,0.91777,0.9886,1,36]],"So-25":[[1,36,15.455,5.46034,15.751,0.91778,0.9886,1,36]],"So-26":[[1,38,16.071,5.12789,15.611,0.85725,0.9286,1,72]],"So-27":[[1,39,16.636,5.18203,15.359,0.86977,0.9414,1,72]],"So-28":[[1,40,16.412,4.30569,15.364,0.72345,0.7757,1,72]],"So-29":[[1,39,15.919,4.47543,15.204,0.74936,0.8095,1,72]],"So-30":[[1,40,16.322,4.96834,15.344,0.83215,0.9057,1,72]],"So-31":[[1,38,16.111,5.19046,15.355,0.86979,0.9429,1,72]],"So-32":[[1,39,16.682,5.02636,15.388,0.84051,0.9086,1,72]],"So-33":[[1,38,16.543,4.69419,15.512,0.78546,0.8552,1,72]],"So-34":[[1,48,15.784,3.977,15.17,0.66478,0.72,1,72]],"So-35":[[1,41,16.097,3.80748,15.352,0.63893,0.6873,1,74]],"So-36":[[1,41,16.224,4.19169,15.204,0.70408,0.7571,1,74]],"So-37":[[1,47,15.882,4.59215,15.262,0.76525,0.8257,1,74],[48,49,14.173,4.59215,15.262,0.76525,0.8257,1,74]],"So-38":[[1,47,15.734,5.18922,15.36,0.86977,0.94,1,72],[48,85,15.734,5.18922,15.36,0.86977,0.94,1,72]],"So-39":[[1,39,15.628,5.18814,15.357,0.86978,0.9414,1,72]],"So-40":[[1,42,16.219,4.74925,15.357,0.7945,0.8571,1,72]],"So-41":[[1,42,15.1,5.19291,15.359,0.86977,0.94,1,72]],"So-42":[[1,53,15.991,5.03223,15.384,0.84053,0.9086,1,68]],"So-43":[[1,54,15.804,5.37261,15.488,0.89488,0.9743,1,65]],"So-44":[[1,55,16.02,5.03302,15.392,0.84052,0.9086,1,68]],"So-45":[[1,53,16.144,5.1867,15.359,0.86978,0.9429,1,68]],"So-46":[[1,50,15.889,5.1352,15.366,0.85724,0.9279,1,68]],"So-47":[[1,42,15.057,4.86385,15.352,0.8154,0.8743,1,68]],"So-48":[[1,53,15.883,5.36394,15.488,0.89488,0.9743,1,65]],"So-49":[[1,39,16.397,4.91317,15.433,0.81963,0.8914,1,70]],"So-50":[[1,53,15.805,5.37259,15.489,0.89487,0.9714,1,65]],"So-51":[[1,56,16.07,5.03103,15.383,0.84053,0.9086,1,73]],"So-52":[[1,55,16.061,4.9177,15.424,0.81964,0.8914,1,73]],"So-53":[[1,48,15.803,5.37262,15.488,0.89487,0.9743,1,65]],"So-54":[[1,51,16.068,5.36292,15.489,0.89488,0.9743,1,65]],"So-55":[[1,55,15.996,5.36549,14.173,0.75605,0.9719,1,76]],"So-56":[[1,43,16.288,5.36248,15.488,0.89487,0.9743,1,68]],"So-57":[[1,41,15.651,5.18323,15.355,0.86978,0.9429,1,72]],"So-58":[[1,43,15.445,4.91372,15.42,0.81962,0.8914,1,72]],"So-59":[[1,46,15.642,5.1833,15.358,0.86977,0.9414,1,72]],"So-60":[[1,41,15.741,5.18015,15.358,0.86977,0.9414,1,72]],"So-61":[[1,39,15.527,5.19074,15.355,0.86979,0.9429,1,72]],"So-62":[[1,41,15.625,5.18316,15.357,0.86978,0.9429,1,72]],"So-63":[[1,44,15.962,5.0218,15.392,0.84051,0.9086,1,72]],"So-64":[[1,33,16.232,4.46782,15.301,0.74851,0.8079,1,75]],"So-65":[[1,40,15.974,5.02261,15.393,0.84049,0.9086,1,72]],"So-66":[[1,38,15.666,5.02587,15.385,0.84052,0.9086,1,72]],"So-67":[[1,39,15.983,4.91248,15.424,0.81962,0.8914,1,72]],"So-68":[[1,43,15.75,5.02312,15.392,0.84051,0.9086,1,72]],"So-69":[[1,57,16.034,5.02153,15.391,0.84052,0.9086,1,72]],"So-70":[[1,40,15.931,4.90912,15.424,0.81962,0.8914,1,72]],"So-71":[[1,37,15.957,5.02669,15.385,0.84052,0.9086,1,72]],"So-72":[[1,41,15.916,5.02394,15.393,0.84049,0.9086,1,72]],"So-73":[[1,55,15.959,5.02199,15.389,0.84052,0.9086,1,74],[56,57,14.173,5.02199,15.511,0.84014,0.9088,1,74]],"So-74":[[1,33,16.023,4.4677,15.298,0.7485,0.8079,1,75]],"So-75":[[1,42,15.906,5.18267,15.363,0.86977,0.9414,1,72]],"So-76":[[1,48,16.217,5.17799,15.365,0.86977,0.94,1,72]],"So-77":[[1,42,15.937,5.1852,15.367,0.86977,0.9429,1,72]],"So-78":[[1,43,15.834,5.18895,15.366,0.86977,0.9429,1,72]],"So-79":[[1,39,15.834,5.18135,15.357,0.86978,0.9414,1,72]],"So-80":[[1,43,15.649,5.1864,15.356,0.86978,0.9429,1,72]],"So-81":[[1,56,15.805,5.37259,15.488,0.89488,0.9743,1,65]],"So-82":[[1,54,15.803,5.3726,15.487,0.89488,0.9743,1,65]],"So-83":[[1,50,15.882,5.03536,15.384,0.84053,0.9086,1,69]],"So-84":[[1,60,15.978,5.36204,15.488,0.89488,0.9714,1,65]],"So-85":[[1,64,16.204,4.85849,15.331,0.81543,0.88,1,68]],"So-86":[[1,53,15.803,5.37262,15.489,0.89488,0.9743,1,65]],"So-87":[[1,52,15.892,5.36462,15.488,0.89488,0.9743,1,65]],"So-88":[[1,55,15.802,5.37261,15.487,0.89488,0.9743,1,65]],"So-89":[[1,54,15.902,5.36292,15.489,0.89488,0.9743,1,65]],"So-90":[[1,42,15.01,5.18534,15.357,0.86978,0.9414,1,72]],"So-91":[[1,37,15.573,5.19167,15.361,0.86977,0.94,1,72]],"So-92":[[1,39,15.991,5.18085,15.356,0.86978,0.9414,1,72]],"So-93":[[1,36,15.233,5.19634,15.359,0.86977,0.9414,1,72]],"So-94":[[1,39,15.774,5.18878,15.359,0.86977,0.9414,1,72]],"So-95":[[1,43,15.888,5.18957,15.359,0.86978,0.9414,1,72]],"So-96":[[1,40,15.623,5.18578,15.357,0.86978,0.9414,1,72]],"So-97":[[1,37,15.071,5.19179,15.358,0.86978,0.9414,1,72]],"So-98":[[1,40,15.917,5.18265,15.357,0.86978,0.9429,1,72]],"So-99":[[1,39,16.117,5.18289,15.358,0.86978,0.9414,1,72]],"So-100":[[1,39,15.68,5.19115,15.356,0.86978,0.9414,1,72]],"So-101":[[1,46,15.916,5.18374,15.358,0.86977,0.9414,1,72]],"So-102":[[1,47,16.065,5.17921,15.359,0.86977,0.94,1,72]],"So-103":[[1,40,15.631,5.19191,15.358,0.86978,0.94,1,72]],"So-104":[[1,39,15.828,5.02497,15.389,0.84051,0.9086,1,72]],"So-105":[[1,47,16.159,4.74905,15.355,0.7945,0.8571,1,72]],"So-106":[[1,39,15.817,5.18669,15.358,0.86978,0.9414,1,72],[40,80,15.817,5.18669,15.358,0.86978,0.9414,1,72]],"So-107":[[1,41,16.02,5.02158,15.39,0.84049,0.9086,1,72]],"So-108":[[1,42,16.085,4.74765,15.356,0.7945,0.8571,1,72]],"So-109":[[1,38,15.96,4.91093,15.417,0.81963,0.8914,1,72]],"So-110":[[1,43,16.026,5.02187,15.39,0.84051,0.9086,1,72]],"So-111":[[1,51,16.153,5.17829,15.363,0.86976,0.94,1,72],[52,90,16.153,5.17829,15.363,0.86976,0.94,1,72]],"So-112":[[1,37,15.582,5.19068,15.358,0.86978,0.9414,1,72]],"So-113":[[1,42,15.707,5.1859,15.357,0.86978,0.9414,1,72]],"So-114":[[1,38,15.728,5.18739,15.357,0.86977,0.9414,1,72]],"So-115":[[1,45,15.658,5.1927,15.355,0.86978,0.9429,1,72]],"So-116":[[1,43,15.615,5.19103,15.357,0.86978,0.9414,1,72]],"So-117":[[1,43,15.729,5.18839,15.358,0.86977,0.9414,1,72]],"So-118":[[1,43,15.619,5.19211,15.356,0.86978,0.9414,1,72]],"So-119":[[1,38,16.429,4.74453,15.359,0.79449,0.8571,1,72]],"So-120":[[1,43,15.903,5.18877,15.359,0.86977,0.9429,1,72]],"So-121":[[1,41,15.664,5.18532,15.358,0.86977,0.94,1,72]],"So-122":[[1,56,15.093,5.37072,15.505,0.89486,0.9736,1,65]],"So-123":[[1,55,15.887,4.92175,15.412,0.81965,0.8914,1,72]],"So-124":[[1,55,15.939,5.36527,15.491,0.89486,0.9743,1,64]],"So-125":[[1,55,16.11,5.36103,15.505,0.89486,0.9743,1,64]],"So-126":[[1,58,15.966,4.86332,15.331,0.81543,0.88,1,68]],"So-127":[[1,24,16.206,5.36294,15.499,0.89486,0.9736,1,65]],"So-128":[[1,51,16.146,4.9149,15.416,0.81964,0.8914,1,70]],"So-129":[[1,58,15.295,4.65201,15.268,0.77778,0.84,1,70]],"So-130":[[1,54,14.559,5.36817,15.509,0.89485,0.9743,1,64]],"So-131":[[1,60,16.33,5.02747,15.4,0.8405,0.9086,1,68]],"So-132":[[1,49,15.985,4.74739,15.367,0.79449,0.8571,1,73]],"So-133":[[1,59,16.134,4.91892,15.426,0.81963,0.8914,1,70]],"So-134":[[1,57,15.804,5.37259,15.488,0.89488,0.9743,1,65]],"So-135":[[1,57,15.806,5.37256,15.488,0.89488,0.9743,1,65],[58,59,14.173,5.37256,15.491,0.89487,0.9719,1,65]],"So-136":[[1,39,16.268,5.36268,15.499,0.89486,0.97,1,64]],"So-137":[[1,42,15.859,5.18192,15.357,0.86977,0.9414,1,72]],"So-138":[[1,42,15.873,5.18169,15.357,0.86978,0.94,1,72]],"So-139":[[1,46,15.954,5.18042,15.364,0.86976,0.94,1,72]],"So-140":[[1,37,15.808,5.18651,15.358,0.86977,0.9414,1,72]],"So-141":[[1,48,16.078,5.17916,15.362,0.86976,0.94,1,72]],"So-142":[[1,41,15.73,5.18575,15.357,0.86978,0.94,1,72]],"So-143":[[1,43,15.736,5.18697,15.352,0.86977,0.9429,1,72]],"So-144":[[1,52,25.178,4.26587,15.349,0.86978,0.9414,1,72]],"So-145":[[1,46,15.594,5.19207,15.357,0.86978,0.94,1,72],[47,58,15.594,5.19207,15.357,0.86978,0.94,1,72]],"So-146":[[1,43,15.737,5.18919,15.357,0.86978,0.9429,1,72]],"So-147":[[1,43,15.666,5.18919,15.356,0.86978,0.9429,1,72]],"So-148":[[1,45,16.064,5.18417,15.353,0.86977,0.9429,1,72]],"So-149":[[1,40,15.846,5.18341,15.358,0.86978,0.9414,1,72]],"So-150":[[1,44,15.832,5.18182,15.359,0.86978,0.94,1,72]],"So-151":[[1,42,15.893,5.1832,15.358,0.86978,0.9414,1,72]],"So-152":[[1,42,15.893,5.1832,15.358,0.86978,0.9414,1,72]],"So-153":[[1,48,15.954,5.02198,15.391,0.8405,0.9086,1,72]],"So-154":[[1,41,16.008,4.91224,15.416,0.81964,0.8914,1,72]],"So-155":[[1,39,15.953,4.91342,15.409,0.81964,0.8914,1,72]],"So-156":[[1,40,15.723,5.18964,15.354,0.86978,0.9429,1,72]],"So-157":[[1,37,15.909,5.18615,15.358,0.86978,0.9414,1,72]],"So-158":[[1,42,15.656,5.18714,15.36,0.86977,0.9414,1,72]],"So-159":[[1,41,15.633,5.18924,15.359,0.86978,0.9414,1,72]],"So-160":[[1,42,16.491,5.36283,15.49,0.89486,0.9731,1,68]],"So-161":[[1,41,16.576,5.02612,15.393,0.84052,0.9086,1,68]],"So-162":[[1,41,15.763,5.18758,15.357,0.86978,0.9414,1,72]],"So-163":[[1,40,15.938,5.18933,15.37,0.86976,0.9414,1,72]],"So-164":[[1,41,15.074,5.18583,15.357,0.86978,0.9414,1,72]],"So-165":[[1,38,15.768,5.18712,15.358,0.86978,0.9414,1,72]],"So-166":[[1,41,16.306,4.63625,15.205,0.777,0.84,1,68]],"So-167":[[1,41,16.393,5.35785,15.491,0.89487,0.9667,1,65]],"So-168":[[1,61,15.815,5.37227,15.488,0.89488,0.9743,1,65]],"So-169":[[1,56,15.992,4.86462,15.33,0.81543,0.88,1,68]],"So-170":[[1,55,15.804,5.37259,15.488,0.89488,0.9743,1,65]],"So-171":[[1,56,15.805,5.37258,15.488,0.89488,0.9743,1,65]],"So-172":[[1,44,16.079,5.35883,15.499,0.89485,0.9667,1,72]],"So-173":[[1,41,15.652,5.18938,15.362,0.86976,0.9414,1,72]],"So-174":[[1,37,15.814,5.18661,15.358,0.86977,0.9414,1,72]],"So-175":[[1,38,15.646,5.19144,15.36,0.86977,0.9414,1,72]],"So-176":[[1,43,15.348,5.19237,15.36,0.86977,0.9414,1,72]],"So-177":[[1,42,15.551,5.19303,15.361,0.86976,0.9414,1,72]],"So-178":[[1,40,15.721,5.18841,15.36,0.86976,0.9414,1,72]],"So-179":[[1,42,15.7,5.19113,15.357,0.86978,0.9414,1,72]]};
;
'use strict'
// Coordinates are in points. One layout is used for the dialog, PDF and printer.
const SoPrint=(()=>{
 const paper={A3S:[470,300],A3:[420,297],A4:[210,297]},pt=72/25.4
 let cached=null
 async function load(k){
  if(cached?.key===k)return cached
  cached=null
  await script('model-'+k+'.js')
  const z=await JSZip.loadAsync(window['printData'+k],{base64:true})
  const m=JSON.parse(await z.file('model.json').async('string'))
  m.key=k
  await Promise.all(['KSChu','KSNom'].map(s=>document.fonts.load('24px '+s)))
  return cached=m
 }
 function calculate(m,h){
  const input={}
  for(const [r,row] of Object.entries(toCells(h,0,m.key)))
   for(const [x,v] of Object.entries(row))input[r*20000+Number(x)]=v
  return SoCalc.create(m,input,h.members.map(v=>String(v.han||'').replace(/\s/g,'')))
 }
 const prefix=arr=>{let sum=0;return arr.map((n,i)=>i?sum+=n:0)}
 const isHan=/[\u2e80-\u9fff\uf900-\ufaff\u{20000}-\u{323af}]/u
 async function artImages(m,g){
  const images={}
  for(const item of g.art||[]){
   if(!item.image||images[item.image])continue
   const img=new Image()
   img.src='data:image/png;base64,'+m.images[item.image]
   await img.decode()
   images[item.image]=img
  }
  return images
 }
 function layout(m,f,c,images={}){
  const g=m.layout[f.s],X=prefix(g.widths),Y=prefix(g.heights)
  const [fonts,borders,xfs,formats]=m.styles
  const merges=new Map(g.merges.map(([x,y,u,v])=>[y*20000+x,[u,v]]))
  const [mw,mh]=paper[f.paper],W=mw*pt,H=mh*pt
  const pages=gridMetrics[f.n]
  if(!pages||pages.length!==f.pages)throw Error('Thiếu thông số trang in của mẫu '+f.s)
  // Use the entire logical sheet, including columns beyond the first print break.
  const grid=pages[0].slice()
  grid[1]=Math.max(...pages.map(z=>z[1]))
  grid[8]=Math.max(...pages.map(z=>z[8]))
  return [grid].map(([start,end,dx,sx,dy,sy,scale,top,bottom])=>{
   const cells=[],art=[]
   const left=i=>dx+(X[i]-X[start-1])*sx,up=j=>dy+(Y[j]-Y[top-1])*sy
   for(const [key,idx]of Object.entries(g.styled)){
    const x=key%20000,y=Math.floor(key/20000)
    if(x<start||x>end||y<top||y>bottom)continue
    const [u,v]=merges.get(+key)||[x,y]
    const a=left(x-1),b=up(y-1),w=left(Math.min(u,end))-a,h=up(Math.min(v,bottom))-b
    if(!(w>.4&&h>.4))continue
    const xf=xfs[idx],edge=borders[xf[5]],font=fonts[xf[0]]
    let value=c.get(f.s,x,y)
    if(value==null)value=''
    const format=formats[xf[6]]||''
    if(format===';;;'||value===0&&format.split(';')[2]==='')value=''
    if(value===''&&!edge.some(Boolean))continue
    const text=String(value).replace(/\r/g,'').replace(/\n+$/,'')
    cells.push({a,b,w,h,text,xf,edge,font,size:font[1]*scale,ref:column(x)+y})
   }
   for(const item of g.art||[]){
    const [x,y,ox,oy]=item.a
    if(x>=end||y>=bottom)continue
    const a=left(x)+ox*scale/12700,b=up(y)+oy*scale/12700
    let w,h
    if(item.b){
     const [u,v,tx,ty]=item.b
     if(u<start-1||v<top-1)continue
     w=left(Math.min(X.length-1,u))+tx*scale/12700-a
     h=up(Math.min(Y.length-1,v))+ty*scale/12700-b
    }else [w,h]=item.size.map(z=>z*scale/12700)
    if(w>0&&h>0)art.push({...item,a,b,w,h,pic:images[item.image]})
   }
   // Center the frame itself, ignoring the spreadsheet's original page offset.
   // Keep the same coordinates within the frame at every output resolution.
   let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
   for(const box of cells.concat(art)){
    l=Math.min(l,box.a);t=Math.min(t,box.b)
    r=Math.max(r,box.a+box.w);b=Math.max(b,box.b+box.h)
   }
   if(!(r>l&&b>t))throw Error('Không tìm thấy nội dung in của mẫu '+f.s)
   const cx=(l+r)/2,cy=(t+b)/2
   let halfW=(r-l)/2,halfH=(b-t)/2
   // Allow text to extend into adjacent blank cells without moving the frame.
   for(const box of cells){
    if(!box.text.trim())continue
    const {a,b,w,h,size,text,xf}=box
    if(text.length>6&&!xf[4]&&!isHan.test(text)&&!xf[7]&&xf[3]!==255){
     const extra=Math.max(0,Math.min(size*16,text.length*size*.62)-w)
     const start=xf[1]==='center'?extra/2:xf[1]==='right'?extra:0
     halfW=Math.max(halfW,cx-a+start,a+w+extra-start-cx)
    }
    halfH=Math.max(halfH,Math.abs(b+h/2-cy)+size*.59)
   }
   const ratio=Math.min(1,(W-18)/(2*halfW),(H-18)/(2*halfH))
   const tx=W/2-cx*ratio,ty=H/2-cy*ratio
   return {cells,art,mw,mh,W,H,ratio,tx,ty}
  })
 }
 function borders(ctx,{edge,a,b,w,h}){
  const pts=[[a,b,a,b+h],[a+w,b,a+w,b+h],[a,b,a+w,b],[a,b+h,a+w,b+h]]
  edge.forEach((kind,i)=>{
   if(!kind)return
   const [x,y,u,v]=pts[i]
   ctx.lineWidth=({hair:.3,thin:.6,medium:1.2,thick:2,double:1.5})[kind]||.6
   ctx.setLineDash(/dash/i.test(kind)?[3,2]:kind==='dotted'?[1,2]:[])
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
  })
 }
 function drawText(ctx,cell){
  let {a,b,w,h,text,xf,font,size}=cell
  if(!text.trim())return
  const [name,,color,bold,italic]=font,[,align,vert,rot,wrap]=xf
  const qu=name==='UVN Bo Quen',han=isHan.test(text)||/Khai|Hanh/.test(name)
  const face=han?'"'+name+'","Chu Nom Khai",KSChu,KSNom,serif':'"'+name+'","Times New Roman",KSChu,KSNom,serif'
  ctx.fillStyle='#'+color
  const useFont=()=>{ctx.font=(italic?'italic ':'')+(bold||qu?'bold ':'')+size+'px '+face}
  useFont()
  const step=han?1.30:qu?1.61:1.22
  const baseline=han?.32:qu?.39:.34
  if(rot===255){
   const cols=[]
   let count=Math.max(1,Math.floor(h/(size*step)+.04))
   for(const block of text.split('\n')){
    const letters=Array.from(block)
    for(let i=0;i<letters.length;i+=count)cols.push(letters.slice(i,i+count))
   }
   const pitch=Math.min(size*1.3,w/cols.length)
   size=Math.min(size,pitch*1.04,h/count)
   useFont()
   ctx.textAlign='center'
   const right=align==='left'?a+pitch*cols.length:align==='center'?a+(w+pitch*cols.length)/2:a+w
   for(let j=0;j<cols.length;j++){
    const line=cols[j],dy=Math.min(h/line.length,cell.size*step)
    const top=b+(vert==='center'?(h-line.length*dy)/2:vert==='bottom'?h-line.length*dy:0)
    for(let i=0;i<line.length;i++)ctx.fillText(line[i],right-(j+.5)*pitch,top+(i+.5)*dy+baseline*size,pitch)
   }
   return
  }
  const lines=[]
  for(let s of text.split('\n')){
   if(wrap&&h>size*2.2&&ctx.measureText(s).width>w+1){
    let line=''
    for(const part of s.match(/[\p{Script=Han}]|[^\s\p{Script=Han}]+|\s+/gu)||[]){
     if(line&&ctx.measureText(line+part).width>w+.3){lines.push(line.trimEnd());line=''}
     line+=part
    }
    lines.push(line.trimEnd())
   }else lines.push(s)
  }
  const pitch=Math.min(h/lines.length,size*step)
  if(lines.length>1&&size>pitch*.97){size=pitch*.97;useFont()}
  const pos=vert==='center'?(h-lines.length*pitch)/2:vert==='top'?0:h-lines.length*pitch
  const max=!wrap&&!han&&text.length>6&&!xf[7]?Math.max(w,Math.min(2*(a+w/2-5),size*16)):w
  ctx.textAlign=align==='center'?'center':align==='right'?'right':'left'
  const x=align==='center'?a+w/2:align==='right'?a+w-1:a+1
  for(let i=0;i<lines.length;i++){
   const y=b+pos+pitch*(i+.5)+size*baseline
   ctx.fillText(lines[i],x,y,Math.max(.5,max-.8))
  }
 }
 // Blank portions of merged cells and transparent artwork carry no ink.
 // Measure once at a fixed resolution so the preview and both export DPIs
 // use the same physical offset. Retain only the offset, never the pixels.
 const offsets=new WeakMap()
 function inkOffset(ctx,w,h){
  const pixels=new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer)
  let left=w,right=-1,top=h,bottom=-1
  for(let y=0,i=0;y<h;y++){
   for(let x=0;x<w;x++,i++){
    const px=pixels[i]
    if((px&255)>=237&&((px>>>8)&255)>=237&&((px>>>16)&255)>=237)continue
    if(x<left)left=x
    if(x>right)right=x
    if(y<top)top=y
    bottom=y
   }
  }
  return right<0?[0,0]:[(w-1-right-left)/2,(h-1-bottom-top)/2]
 }
 // The gallery uses static scans, separate from the filled print layout.
 function centerPreview(img){
  const w=img.naturalWidth,h=img.naturalHeight
  const cv=document.createElement('canvas')
  cv.width=w;cv.height=h
  try{
   const ctx=cv.getContext('2d',{willReadFrequently:true})
   if(!ctx)return
   ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)
   ctx.drawImage(img,0,0)
   const [x,y]=inkOffset(ctx,w,h).map(Math.round)
   if(!x&&!y)return
   ctx.fillRect(0,0,w,h)
   ctx.drawImage(img,x,y)
   img.src=cv.toDataURL()
  }finally{cv.width=cv.height=1}
 }
 function centerInk(p){
  if(offsets.has(p))return offsets.get(p)
  const sample=document.createElement('canvas')
  try{
   const ctx=sample.getContext('2d',{alpha:false,willReadFrequently:true})
   if(!ctx)throw Error('Thiết bị thiếu bộ nhớ để căn trang in.')
   render(sample,p,p.art.length?128:96,0,0)
   const {width:w,height:h}=sample
   const [x,y]=inkOffset(ctx,w,h)
   // An integer shift keeps thin lines of scanned artwork on the same pixels.
   const offset=p.art.length?[Math.round(x)*p.W/w,Math.round(y)*p.H/h]:[x*p.W/w,y*p.H/h]
   offsets.set(p,offset)
   return offset
  }finally{sample.width=sample.height=1}
 }
 function paint(canvas,p,dpi){
  render(canvas,p,dpi,...centerInk(p))
 }
 function render(canvas,p,dpi,dx,dy){
  const {W,H,cells,art}=p
  canvas.width=Math.round(W*dpi/72);canvas.height=Math.round(H*dpi/72)
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)throw Error('Thiết bị thiếu bộ nhớ. Hãy thử in từng hộ.')
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  ctx.fillStyle='white';ctx.fillRect(0,0,W,H)
  ctx.translate(p.tx+dx,p.ty+dy);ctx.scale(p.ratio,p.ratio)
  for(const cell of cells){
   if(cell.edge.some(Boolean))borders(ctx,cell)
   drawText(ctx,cell)
  }
  for(const el of art){
   const {a,b,w,h,lines,pic}=el
   if(pic){ctx.imageSmoothingQuality='high';ctx.drawImage(pic,a,b,w,h)}
   else if(lines){
    const rows=el.vert?Array.from(lines.join('')):lines
    const size=Math.min(h/rows.length*.93,w/Math.max(...rows.map(x=>Array.from(x).length),1))
    ctx.font='bold '+size+'px "CN-Hanh Khai",KSChu,KSNom,serif'
    ctx.textAlign='center';ctx.fillStyle='#'+el.color
    rows.forEach((s,i)=>ctx.fillText(s,a+w/2,b+h*(i+.5)/rows.length+.34*size,w))
   }
  }
 }
 // Store compressed page images as separate streams. Keep only one full-size
 // raster in memory during PDF generation, even for ten households.
 function pdf(images){
  const chunks=[],offsets=[0],enc=new TextEncoder()
  let length=0
  function push(x){const v=typeof x==='string'?enc.encode(x):x;chunks.push(v);length+=v.size??v.byteLength}
  function obj(n,body){offsets[n]=length;push(n+' 0 obj\n'+body+'\nendobj\n')}
  push('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n')
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
  obj(2,'<< /Type /Pages /Kids ['+images.map((v,i)=>(i*3+3)+' 0 R').join(' ')+'] /Count '+images.length+' >>')
  images.forEach(({width,height,blob,W,H},i)=>{
   const id=3+i*3,box=W.toFixed(4)+' '+H.toFixed(4)
   obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+box+'] /Resources << /XObject << /Im '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>')
   offsets[id+1]=length
   push((id+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+blob.size+' >>\nstream\n')
   push(blob);push('\nendstream\nendobj\n')
   const cmd='q '+W.toFixed(4)+' 0 0 '+H.toFixed(4)+' 0 0 cm /Im Do Q\n'
   obj(id+2,'<< /Length '+cmd.length+' >>\nstream\n'+cmd+'endstream')
  })
  const index=length
  push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
  for(const v of offsets.slice(1))push(String(v).padStart(10,'0')+' 00000 n \n')
  push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+index+'\n%%EOF\n')
  return new Blob(chunks,{type:'application/pdf'})
 }
 async function encode(pages,update,dpi=225){
  const c=document.createElement('canvas'),out=[]
  try{
   for(const page of pages){
    if(!update(out.length+1))return null
    paint(c,page,dpi)
    const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.97))
    if(!blob||blob.type!=='image/jpeg')throw Error('Thiết bị không tạo được ảnh in. Hãy đóng bớt ứng dụng rồi thử lại.')
    out.push({W:page.W,H:page.H,width:c.width,height:c.height,blob})
   }
   return out
  }finally{c.width=c.height=1}
 }
 async function print(images,{mw,mh}){
  const area=document.createElement('section'),style=document.createElement('style')
  area.id='sheets'
  style.textContent='@media print{@page{size:'+mw+'mm '+mh+'mm;margin:0}html,body{margin:0!important;padding:0!important;overflow:visible!important;background:white!important;height:auto!important}body>*:not(#sheets){display:none!important}#sheets{display:block}#sheets img{display:block;width:'+mw+'mm;height:'+mh+'mm;break-inside:avoid;break-after:page}#sheets img:last-child{break-after:auto}}'
  const clean=()=>{for(const i of area.children)URL.revokeObjectURL(i.src);area.remove();style.remove()}
  try{
   for(const item of images){
    const i=new Image();i.src=URL.createObjectURL(item.blob);area.append(i)
    await i.decode()
   }
   if(!$('proofCanvas')||!$('modal').open){clean();return}
   document.head.append(style);document.body.append(area)
   $('modal').close()
   window.addEventListener('afterprint',clean,{once:true})
   window.print()
  }catch(e){clean();throw e}
 }
 async function open(input,selected,job=null){
  const formsToPrint=Array.isArray(input)?input:[input],f=formsToPrint[0]
  const d=$('modal')
  modal('Đang lập sớ','<p id="preparing">Đang tính nội dung cho '+selected.length+' hộ…</p>')
  const marker=$('preparing')
  const alive=()=>d.open&&marker.isConnected
  try{
   const pages=[]
   for(const form of formsToPrint){
    if(form.paper!==f.paper)throw Error('Chọn cùng khổ giấy cho mỗi phần in.')
    const m=await load(form.k),images=await artImages(m,m.layout[form.s])
    if(!alive())return
    selected.forEach((h,i)=>{if(!job?.team||job.codes[i]===form.n)pages.push({...layout(m,form,calculate(m,h),images)[0],i,form})})
   }
   pages.sort((a,b)=>a.i-b.i)
   pages.forEach((p,j)=>p.j=j)
   let n=0,busy=false
   const {mw,mh}=pages[0]
   const note='<p class="proofWarn" id="proofWarn" role="status" hidden></p>'
   modal(job?'In theo lô':f.t,'<div class="proofInfo"><strong id="proofName"></strong><span id="proofPaper">'+books[f.k]+' · '+f.paper+' · '+mw+' × '+mh+' mm</span></div>'+note+
    '<div class="sheetView"><canvas role="img" id="proofCanvas"></canvas></div><div class="proofBar"><div class="proofSteps">'+
    (pages.length>1?'<button type="button" class="btn pale" id="proofPrev" aria-label="Trang trước">‹</button><span id="proofIndex" aria-live="polite"></span><button type="button" class="btn pale" id="proofNext" aria-label="Trang sau">›</button>':'<span id="proofIndex"></span>')+
    '</div><label>Độ nét <select id="proofDpi"><option value="225">225 dpi</option><option value="300">300 dpi</option></select></label><button id="zoomSheet" class="btn pale" type="button">Phóng to</button></div><p id="proofHint" role="status"></p>',
    (job&&!job.team?btn('returnJobs','Danh sách lô','','btn pale'):'')+'<button type="button" class="btn outline" id="savePDF">'+ic('FileDown')+'Tải PDF</button><button type="button" class="btn primary" id="sendPrint">In sớ</button>',true)
   d.classList.add('proof')
   const canvas=$('proofCanvas'),hint=$('proofHint'),save=$('savePDF'),send=$('sendPrint')
   const quality=$('proofDpi')
   const pref='kinhso.dpi.'+f.paper,last=retrieve(pref,'')
   quality.onchange=()=>persist(pref,quality.value)
   if(['225','300'].includes(last))quality.value=last
   else if(innerWidth>=900&&pages.some(p=>p.ratio<.8))quality.value='300'
   const active=()=>canvas.isConnected&&d.open
   const help='Chọn đúng khổ giấy và in ở tỷ lệ 100%. '+(pages.length>1?'Tệp gồm '+pages.length+' trang của '+selected.length+' hộ.':'')
   hint.textContent=help
   function show(){
    const p=pages[n]
    $('proofPaper').textContent=books[p.form.k]+' · '+p.form.paper+' · '+mw+' × '+mh+' mm'
    const warning=$('proofWarn'),messages=[]
    if(p.ratio<.995)messages.push('Mẫu đã thu còn '+Math.round(p.ratio*100)+'% để vừa một trang. Phóng to để soát chữ nhỏ.')
    const missing=p.cells.filter(c=>/[□�]/u.test(c.text)).map(c=>c.ref)
    if(missing.length)messages.push('Kiểm tra chữ Hán Nôm ở ô '+missing.slice(0,6).join(', ')+(missing.length>6?'…':'.'))
    warning.textContent=messages.join(' ')
    warning.hidden=!messages.length
    $('proofName').textContent=nameOf(selected[p.i])+(job?' · '+p.form.t+' ('+p.form.n+')':'')
    $('proofIndex').textContent='Trang '+(n+1)+' / '+pages.length
    canvas.setAttribute('aria-label',p.form.t+', '+$('proofName').textContent+', trang '+(p.j+1))
    paint(canvas,p,128)
    centerView()
    if(pages.length>1){$('proofPrev').disabled=!n;$('proofNext').disabled=n===pages.length-1}
   }
   if(pages.length>1){
    $('proofPrev').onclick=()=>{n--;show()}
    $('proofNext').onclick=()=>{n++;show()}
   }
   function centerView(){
    const view=canvas.parentElement
    view.scrollTo((view.scrollWidth-view.clientWidth)/2,0)
   }
   $('zoomSheet').onclick=()=>{
    $('zoomSheet').textContent=canvas.classList.toggle('zoomed')?'Thu nhỏ':'Phóng to'
    centerView()
   }
   async function output(printing){
    if(busy)return
    busy=quality.disabled=save.disabled=send.disabled=true
    try{
     const images=await encode(pages,i=>{hint.textContent='Đang tạo trang '+i+' / '+pages.length+'…';return active()},Number(quality.value))
     if(!images||!active())return
     if(job?.team){await job.issue();if(!active())return}
     if(printing)await print(images,pages[0])
     else download(pdf(images),'KinhSo-'+(job?.team?'Nhom-'+f.paper:job?'Lo-'+(jobs.indexOf(job)+1)+'-'+f.paper:f.n)+'-'+Date.now()+'.pdf')
     if(job)job.done=printing?'Đã mở hộp thoại in':'Đã tạo PDF'
     if(!job?.team)logOutput(pages,selected,printing?'Mở hộp thoại in':'Tạo PDF')
     hint.textContent=(printing?'Đã mở hộp thoại in. ':'Đã tạo PDF. ')+help
    }catch(e){if(active())hint.textContent=e.message+(quality.value==='300'?' Thử chọn 225 dpi để giảm bộ nhớ.':'');else notify(e.message)}
    finally{busy=quality.disabled=save.disabled=send.disabled=false}
   }
   save.onclick=()=>output(false);send.onclick=()=>output(true)
   show()
  }catch(e){
   if(alive()||d.open&&$('proofCanvas'))modal('Chưa lập được sớ','<p>'+html(e.message)+'</p><p>Kiểm tra lại thông tin và thử lại. Bạn cũng có thể tải sổ Excel trong phần chọn mẫu.</p>',btn('close','Đóng','','btn pale'))
  }
 }
 return {open,load,calculate,layout,centerPreview,paint,artImages,encode,pdf}
})()


;
'use strict'
const Team=(()=>{
 const url='https://kinhso-team-vaxb1910.checkin-license-server.workers.dev',key='kinhso.team.v2',uid=()=>crypto.randomUUID()
 const roles={owner:'Chủ sổ',entry:'Nhập liệu',review:'Soát sớ',print:'In',give:'Trả sớ'}
 const states={wait:'Chờ soát',back:'Cần bổ sung',approved:'Đã duyệt',cancel:'Đã hủy',ready:'Chờ in',locked:'Đang in',fail:'In lỗi',done:'Đã in',given:'Đã nhận'}
 let auth,s,event,q=[],busy=false,query='',warning='',save,chosen=new Set()
 const me=()=>s.members.find(m=>m.id===s.me),can=r=>me().roles.includes('owner')||me().roles.includes(r)
 const button=(a,label,v='',primary=false)=>'<button type="button" class="btn '+(primary?'primary':'outline')+'" data-team="'+html(a)+'" data-v="'+html(v)+'">'+html(label)+'</button>'
 const line=x=>'<div class="ksLine">'+x+'</div>',box=x=>'<section class="ksBox">'+x+'</section>'
 const input=(id,label,value='',type='text')=>'<label>'+html(label)+'<input autocomplete="off" type="'+type+'" id="ks'+id+'" value="'+html(value)+'"></label>'
 const val=k=>$('ks'+k).value.trim(),check=(k,label,on=false)=>'<label class="ksLine"><input type="checkbox" id="ks'+html(k)+'" '+(on?'checked':'')+'>'+html(label)+'</label>'
 const form=n=>forms.find(f=>f.n===n),title=n=>{const f=form(n);return f?n+' · '+f.t+' · '+f.paper:'Mẫu không hỗ trợ'}
 function dialog(name,content,callback,label='Lưu',wide=false){
  modal(name,'<div class="ksForm">'+content+'<p role="alert" id="ksError"></p></div>',callback?button('save',label,'',true):'',wide)
  save=callback
 }
 function need(ok,msg='Vui lòng điền đủ thông tin.'){if(!ok)throw Error(msg)}
 async function api(op,d={},id=uid(),a=auth){
  const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...a,id,op,d}),signal:AbortSignal.timeout(20000)})
  const data=await res.json()
  if(!res.ok){const e=Error(data.error||'Không thể đồng bộ.');e.denied=res.status===400;throw e}
  return data
 }
 async function queue(mode,items=[]){
  const a=auth,member=s.me
  return new Promise((resolve,reject)=>{
   const r=indexedDB.open('kinhso.team.2',1)
   r.onupgradeneeded=()=>r.result.createObjectStore('pending',{keyPath:'id'})
   r.onerror=()=>reject(r.error)
   r.onsuccess=()=>{
    const db=r.result,tr=db.transaction('pending','readwrite'),store=tr.objectStore('pending')
    for(const x of items)if(mode==='add')store.put({...x,room:a.room,member});else store.delete(x.id)
    const read=mode==='del'?null:store.getAll()
    tr.oncomplete=()=>{db.close();resolve((read?.result||[]).filter(x=>x.room===a.room&&x.member===member))}
    tr.onabort=()=>reject(tr.error)
   }
  })
 }
 async function sync(force=false){
  if(!auth)return
  force=force||!!warning
  warning=''
  try{
   const session=auth
   if(!s){const first=await api('read');if(auth!==session)return;s=first;force=true}
   q=await queue()
   if(q.length)force=true
   if(q.length&&view==='team')draw()
   let sent=0
   for(const x of q){
    if(auth!==session)return
    try{
     await api(x.op,x.d,x.id,session)
     if(auth!==session)return
     await queue('del',[x]);sent++
     if($('ksSync'))$('ksSync').textContent='Đã gửi '+sent+' / '+q.length
    }
    catch(e){if(!e.denied)throw e;warning='Cần soát xung đột hoặc kiểm tra quyền. '+e.message}
   }
   if(auth!==session)return
   const next=await api('read',{version:s?.version})
   if(auth!==session)return
   if(!next.same){s=next;q=await queue();force=true}
   else{
    if(s.tickets.some(t=>t.sheets.some(p=>p.state==='locked'&&p.until>s.now&&p.until<=next.now)))force=true
    s.now=next.now
    if(sent)q=await queue()
   }
  }catch(e){
   warning=e.denied?e.message:'Chưa đồng bộ. Kiểm tra kết nối và thử lại.'
   if(e.denied){s=null;q=[];event=null}
   else if(s)q=await queue().catch(()=>q)
   force=true
  }
  if(view==='team'&&(force||q.length||warning))draw()
 }
 async function enqueue(items){
  q=await queue('add',items.map(x=>({...x,id:uid()})))
  $('modal').close();draw();await sync(true)
 }
 function draw(){
  const top=hero(s?html(s.name):'Làm việc nhóm',s?html(me().name)+' · '+me().roles.map(r=>roles[r]).join(' / '):'Dùng chung phiếu theo đợt lễ. Sổ cá nhân vẫn ở trên máy này.')
  const status=(warning?'<div class="ksWarn">'+html(warning)+'</div>':'')
  let content
  if(!s&&auth)content=box(line(button('refresh','Kết nối lại')+button('logout','Đăng xuất')))
  else if(!s)content='<div class="ksPair">'+box('<h2>Tạo nhóm</h2>'+input('name','Tên nhóm')+input('user','Tên của bạn')+button('create','Tạo sổ chung','',true))+box('<h2>Tham gia nhóm</h2>'+input('code','Mã mời hoặc mã truy cập riêng','','password')+button('join','Kết nối'))+'</div><p>Chỉ dùng trên thiết bị tin cậy. Mã truy cập được lưu tại trình duyệt. Dữ liệu nhóm được lưu trên Cloudflare đến khi chủ sổ xóa nhóm. Chỉ chia sẻ hồ sơ khi có sự đồng ý.</p>'+btn('go:entry','Về chế độ cá nhân','House','btn outline')
  else{
   event=s.events.find(e=>e.id===event?.id)||s.events.at(-1)
   const admin=can('owner')
   const remind=admin&&s.tickets.length&&backupDue(auth.room)
   content=(admin&&(s.capacity>=80||remind)?line('<span class="ksWarn">'+(s.capacity>=80?'Sổ đã dùng '+s.capacity+'% ngưỡng nhận phiếu mới. Hãy chuẩn bị sổ mới. ':'')+'Nên tải bản sao lưu nhóm.</span>'+button('backup','Sao lưu nhóm')):'')+
   line('<strong id="ksSync">'+(q.length?q.length+' thay đổi chưa đồng bộ':warning?'Đang ngoại tuyến':'Đã đồng bộ')+'</strong>'+button('refresh','Đồng bộ')+button('words','Từ chung')+(admin?button('manage','Quản lý nhóm'):'')+button('access','Mã của tôi')+button('logout','Đăng xuất'))+
   q.map(x=>box(line('<strong>'+html(x.d.h.members[0].name)+'</strong>'+button('pending','Xem bản chờ',x.id)))).join('')+
   box(line((event?select('ksEvent',s.events.map(e=>[e.id,e.name+' · '+e.date+(e.closed?' · Đã đóng':'')]),event.id,'Đợt lễ'):'<strong>Chưa có đợt lễ</strong>')+(admin?button('newEvent','Tạo đợt lễ','',!event)+(event?button('editEvent','Chỉnh đợt'):''):'')+(event&&!event.closed&&can('entry')?button('share','Chọn hộ gửi soát','',true):''))+
   (event?'<small>'+html(ceremonyPlace(event.place))+' · '+html(event.hour)+' · Âm lịch '+moon(solarToLunar(event.date))+' · '+event.forms.length+' mẫu mặc định</small>':''))+
   (event?line('<input id="ksFind" type="search" aria-label="Tìm theo tên hoặc số phiếu" placeholder="Tìm tên hoặc số phiếu" value="'+html(query)+'">'+(can('give')?button('lookup','Tra mã nhận'):'')+(can('print')?button('batch','Nhận lô in'):'') )+'<div id="ksRows" class="ksTeam"></div>':'')
  }
  $('app').innerHTML=top+'<div class="ksTeam">'+status+content+'</div>'
  if($('ksRows')){rows();$('ksFind').oninput=e=>{query=e.target.value;rows()};$('ksEvent').onchange=e=>{event=s.events.find(x=>x.id===e.target.value);chosen.clear();query='';draw()}}
 }
 const moon=c=>c?html([c.day,c.month,c.year].join('/')+(c.leap?' nhuận':'')):'—'
 const tickets=()=>s.tickets.filter(t=>t.event===event.id)
 function rows(){
  const all=tickets(),counts=new Map()
  for(const t of all)if(t.status!=='cancel'){const n=fold(t.name);counts.set(n,(counts.get(n)||0)+1)}
  const list=all.filter(t=>!query||fold(t.name).includes(fold(query))||String(t.num)===query)
  $('ksRows').innerHTML='<small>'+list.length+' phiếu · '+list.flatMap(t=>t.sheets).filter(p=>p.state==='done').length+' tờ chờ trả</small>'+list.reverse().map(t=>{
   const a=(op,label,primary)=>button(op,label,t.id,primary)
   const duplicate=t.h&&t.status!=='cancel'&&counts.get(fold(t.name))>1
   return box(line('<h3>#'+html(t.num)+' · '+html(t.name)+'</h3>'+(duplicate?'<span class="ksWarn">Trùng tên</span>':'')+'<span class="ksState">'+html(states[t.status]||'Đã duyệt')+'</span>')+
   (t.h?'<small>'+html(addrText(t.h.addresses[0]||{}))+' · '+t.h.members.length+' người · '+t.forms.length+' mẫu</small>':'')+
   (t.reason?'<p>'+html(t.reason)+'</p>':'')+
   line((t.h?a('detail','Xem phiếu'):'')+(t.qr&&t.status!=='cancel'?a('qr','Mã nhận'):'')+
    (!event.closed&&['wait','back'].includes(t.status)?a('edit','Sửa phiếu')+a('cancel','Hủy phiếu')+(can('review')&&t.status==='wait'?a('back','Yêu cầu sửa')+a('review','Soát và duyệt',true):''):'')+
    (can('entry')&&t.h?a('reuse','Dùng lại hộ'):'') )+
   t.sheets.map(p=>{
    const act=(o,l)=>button(o,l,p.id),mine=p.holder===s.me
    return '<div class="ksLine ksSheet"><strong>'+html(title(p.form))+'</strong>'+'<span class="ksState">'+html(states[p.state])+'</span>'+
     (can('print')?(p.state==='ready'?check(p.id,'Chọn in',chosen.has(p.id))+act('lock','Nhận in'):p.state==='locked'?
      ((mine&&!p.issued&&p.until>s.now?act('preview','Xem và in'):'')+(p.until<=s.now?' · Hết hạn, kiểm tra giấy':'')+((mine||can('owner'))?((p.issued?act('done','Đã in giấy'):act('release','Trả lô'))+act('fail','Báo lỗi')):'')):act('retry','In lại')):'')+
     (can('give')&&p.state==='done'?act('give','Xác nhận giao'):'')+'</div>'
   }).join(''))
  }).join('')
  for(const x of $('ksRows').querySelectorAll('input[type=checkbox]'))x.onchange=()=>x.checked?chosen.add(x.id.slice(2)):chosen.delete(x.id.slice(2))
 }
 function picker(list){
  return '<details open><summary>Mẫu sớ</summary><input id="ksFilter" type="search" placeholder="Tìm tên, mã hoặc khổ giấy"><div class="ksList" id="ksForms">'+forms.slice().sort((a,b)=>Number(list.includes(b.n))-Number(list.includes(a.n))).map(f=>check(f.n,title(f.n),list.includes(f.n))).join('')+'</div></details>'
 }
 function filterForms(){$('ksFilter').oninput=()=>{for(const l of $('ksForms').children)l.hidden=!fold(l.textContent).includes(fold(val('Filter')))}}
 function selected(){const a=forms.filter(f=>$('ks'+f.n).checked).map(f=>f.n);need(a.length&&a.length<=30,'Chọn từ 1 đến 30 mẫu.');return a}
 const hanFor=m=>m.han||s.words.find(w=>w.ok&&w.word===m.name)?.han||toHan(m.name)
 const info=h=>'<p>'+h.members.map(m=>html([m.role,m.name,m.gender,m.year,hanFor(m).includes('□')?nameReading(m.name):hanFor(m)].filter(Boolean).join(' · '))).join('<br>')+'</p><p>'+h.addresses.map(a=>html(addrText(a))).join('<br>')+'</p><p>'+html(ceremonyPlace(h.ceremony.place))+' · '+moon(h.ceremony)+' · '+html(h.ceremony.hour)+'</p>'+['ancestors','departed','offerings','sutras'].map(k=>h[k].map(o=>'<p>'+html(Object.values(o).join(' · '))+'</p>').join('')).join('')
 const detail=t=>info(t.h)+'<p>'+t.forms.map(n=>html(title(n))).join('<br>')+'</p>'
 function cleanHome(x){
  const h=safeImport(x)
  const out={members:h.members,addresses:h.addresses,ancestors:h.ancestors,departed:h.departed,offerings:h.offerings,sutras:h.sutras,ceremony:h.ceremony}
  delete out.ceremony.note
  for(const a of out.addresses)delete a.note
  return out
 }
 function share(t){
  const list=t?[t.h]:db
  if(!list.length)return dialog('Chưa có hộ','Hãy nhập và lưu hộ trong sổ cá nhân trước.',()=>{$('modal').close();go('entry')},'Nhập nhanh')
  const events=s.events.filter(e=>!e.closed)
  need(events.length,'Cần có đợt đang mở.')
  dialog('Gửi phiếu lên nhóm',select('ksTarget',events.map(e=>[e.id,e.name]),event.id,'Chọn đợt')+
   '<p>Chỉ gửi gia quyến, địa chỉ, thông tin lễ, gia tiên, chính tiến, tiến mã và tụng kinh của các hộ đã chọn. Ảnh, nội dung đọc, ghi chú riêng và trạng thái cá nhân ở lại máy.</p><div class="ksList">'+list.map((h,i)=>check('h'+i,h.members[0].name+' · '+addrText(h.addresses[0]||{}),!!t)).join('')+'</div>'+
   check('keep','Giữ ngày, giờ và nơi cúng đã nhập cho từng hộ')+check('consent','Tôi đã kiểm tra và được phép chia sẻ các hộ đã chọn.'),async()=>{
    const e=events.find(x=>x.id===val('Target'))
    const picked=list.filter((_,i)=>$('ksh'+i).checked)
    need(e&&picked.length&&$('ksconsent').checked,'Chọn hộ và xác nhận chia sẻ.')
    const items=picked.map(x=>{
     const h=cleanHome(x),c=h.ceremony,base={...solarToLunar(e.date),hour:e.hour,place:ceremonyPlace(e.place)}
     h.ceremony=$('kskeep').checked?{...base,...c}:{...c,...base}
     need(!validate(h),validate(h))
     const map='ks.home.'+auth.room+'.'+x.id
     const home=t?.home||retrieve(map,null)||uid()
     if(!t)persist(map,home)
     return {op:'add',d:{ticket:uid(),home,h,forms:e.forms,event:e.id}}
    })
    event=e;query='';await enqueue(items)
   },'Gửi soát')
 }
 function edit(t,h=structuredClone(t.h),codes=t.forms,conflict=null){
  const fields=[]
  function fieldGroup(obj,labels){
   return '<div class="ksPair">'+Object.entries(labels).map(([k,label])=>{
    const id='f'+fields.length;const format=v=>k==='place'?ceremonyPlace(v):v
    fields.push(()=>obj[k]=format(val(id)));return input(id,label,format(obj[k]))
   }).join('')+'</div>'
  }
  dialog('Sửa phiếu #'+t.num,h.members.map(m=>fieldGroup(m,{name:'Họ tên',han:'Hán Nôm',year:'Năm sinh',gender:'Giới tính',role:'Xưng hô'})+
    '<small>'+html(hanFor(m).includes('□')?nameReading(m.name):'Gợi ý '+hanFor(m))+'</small>').join('')+
    h.addresses.map(a=>fieldGroup(a,{city:'Tỉnh / thành',district:'Huyện',ward:'Xã',detail:'Địa chỉ'})).join('')+
    fieldGroup(h.ceremony,{place:'Nơi cúng',hour:'Giờ cúng'})+
    '<div class="ksPair">'+input('year','Năm âm lịch',h.ceremony.year)+
    '<label>Tháng âm lịch<select id="ksmonth">'+options(['',...Array.from({length:12},(_,i)=>String(i+1))],String(+h.ceremony.month||''))+'</select></label>'+
    '<label>Ngày âm lịch<select id="ksday"></select></label>'+check('leap','Tháng nhuận',h.ceremony.leap)+'</div>'+
    '<p class="dateProblem" role="status" id="ksDateProblem"></p>'+picker(codes),async()=>{
     fields.forEach(f=>f())
     Object.assign(h.ceremony,readDate())
     need(!validate(h)&&validMoon(h.ceremony),validate(h)||'Ngày âm chưa hợp lệ.')
     const item={op:'edit',d:{ticket:t.id,rev:t.rev,h,forms:selected()}}
     if(conflict){await queue('add',[{...item,id:conflict.id}]);$('modal').close();await sync(true)}
     else await enqueue([item])
    },'Gửi soát lại',true)
  const readDate=()=>({year:val('year'),month:val('month'),day:val('day'),leap:$('ksleap').checked})
  const update=date=>{
   const issue=updateLunarControls(date,$('ksday'),$('ksleap'),$('ksDateProblem'))
   $('ksyear').setAttribute('aria-invalid',String(issue?.path==='ceremony.year'))
   $('modal').querySelector('[data-team="save"]').disabled=!!issue||!validMoon(date)
  }
  $('ksyear').maxLength=4
  $('ksyear').inputMode='numeric'
  for(const id of ['ksyear','ksmonth','ksday','ksleap'])$(id).oninput=()=>update(readDate())
  update(h.ceremony)
  filterForms()
 }
 async function mutate(op,d){
  await api(op,d)
  $('modal').close()
  await sync(true)
 }
 function credential(code,label){
  dialog(label,'<p>Giữ kín mã này. Chỉ chuyển cho đúng người bằng kênh riêng.</p><textarea readonly id="ksCopy">'+html(code)+'</textarea>',async()=>{await navigator.clipboard.writeText(code);$('modal').close();notify('Đã sao chép mã.')},'Sao chép')
 }
 function manage(){
  dialog('Quản lý nhóm',s.members.map(m=>line('<strong>'+html(m.name)+'</strong>'+m.roles.map(r=>roles[r]).join(', ')+(m.id!==s.me&&m.roles.length?button('role','Phân quyền',m.id)+button('revoke','Thu hồi',m.id):''))).join('')+
   line(button('invite','Tạo mã mời','',true)+button('backup','Sao lưu')+(!s.events.length?button('restore','Khôi phục'):'')+button('purge','Xóa nhóm'))+
   '<h3>Nhật ký gần đây</h3><div class="ksList">'+s.log.slice(0,100).map(l=>'<p>'+html(new Date(l.at).toLocaleString('vi-VN')+' · '+(s.members.find(m=>m.id===l.by)?.name||'—')+' · '+(actions[l.op]||l.op)+(l.affected?.length?' · '+l.affected.length+' tờ':'')+(l.num?' #'+l.num:'')+(l.reason?' · '+l.reason:''))+'</p>').join('')+'</div>')
 }
 const actions={release:'Trả lô chưa xuất',merge:'Gộp phiếu',add:'Tạo phiếu',edit:'Sửa phiếu',approve:'Duyệt',lock:'Nhận lô',output:'Xuất bản in',done:'In xong',give:'Trả sớ',fail:'In lỗi',retry:'In lại',cancel:'Hủy',back:'Yêu cầu sửa',event:'Cập nhật đợt',join:'Tham gia',invite:'Mời thành viên',role:'Đổi quyền',revoke:'Thu hồi quyền',create:'Tạo nhóm',restore:'Khôi phục',word:'Thêm từ',accept:'Duyệt từ'}
 function logout(){
  localStorage.removeItem(key);auth=null;s=null;event=null;chosen.clear();warning='';query='';q=[];$('modal').close();draw()
 }
 async function run(op,v){
  if(op==='save')return save()
  if(op==='refresh')return sync(true)
  if(op==='create'||op==='join'){
   need(window.isSecureContext,'Hãy dùng website HTTPS để kết nối nhóm.')
   need(storeOK,'Trình duyệt đang chặn lưu mã.')
   let a={room:uid(),key:uid()}
   if(op==='create'){need(val('name')&&val('user'));await api(op,{name:val('name'),user:val('user')},uid(),a)}
   else{
    const [room,secret]=val('code').split('.');need(room&&secret,'Kiểm tra mã.')
    a.room=room
    if(secret.startsWith('K')){a.key=secret.slice(1);await api('read',{},uid(),a)}
    else await api(op,{invite:secret},uid(),a)
   }
   auth=a;persist(key,a);await sync(true)
   return credential(a.room+'.K'+a.key,'Cất mã truy cập của bạn')
  }
  if(op==='access')return credential(auth.room+'.K'+auth.key,'Mã cá nhân')
  if(op==='logout')return dialog('Đăng xuất','Hãy cất mã cá nhân trước để có thể vào lại sổ. Các thay đổi chưa gửi sẽ ở lại thiết bị.',logout,'Đăng xuất')
  if(op==='manage')return manage()
  if(op==='purge')return dialog('Xóa vĩnh viễn dữ liệu nhóm',input('confirm','Nhập đúng tên nhóm để xóa toàn bộ sổ chung'),async()=>{need(val('confirm')===s.name);await api('purge',{confirm:s.name});logout()},'Xóa vĩnh viễn')
  if(op==='backup')return dialog('Sao lưu toàn bộ phiếu','Tệp chứa dữ liệu riêng tư. Hãy cất ở nơi an toàn. Mã truy cập không được xuất.',async()=>{
   const data=await api('backup');download(new Blob([JSON.stringify(data)],{type:'application/json'}),'KinhSo-Nhom-'+Date.now()+'.json');persist('kinhso.backup.'+auth.room,Date.now());$('modal').close();draw()
  },'Tải bản sao')
  if(op==='restore')return dialog('Khôi phục vào sổ trống','<p>Chỉ chọn bản sao đáng tin cậy. Phiếu thuộc về chủ sổ mới. Mã nhận được đổi, lô đang in sẽ cần kiểm tra lại. Thành viên cần được mời lại.</p><input id="ksFile" type="file" accept=".json">',async()=>{
   const file=$('ksFile').files[0];need(file&&file.size<1700000)
   const b=JSON.parse(await file.text());need(b.schema===2&&b.tickets.every(t=>t.forms.every(form)&&!validate(t.h)))
   await mutate('restore',b);notify('Đã khôi phục '+b.tickets.length+' phiếu.')
  },'Khôi phục')
  if(op==='invite'||op==='role'){
   const m=s.members.find(m=>m.id===v)
   return dialog(m?'Đổi quyền':'Mời một người',(!m?input('person','Tên thành viên'):html(m.name))+select('ksScope',[['','Tất cả đợt'],...s.events.map(e=>[e.id,e.name])],m?.event,'Phạm vi')+
    Object.entries(roles).slice(1).map(([k,n])=>check(k,n,m?.roles.includes(k))).join(''),async()=>{
     const invite=uid(),r=Object.keys(roles).slice(1).filter(k=>$('ks'+k).checked)
     need(r.length&&(m||val('person')),'Điền tên và chọn quyền.')
     await mutate(op,{name:m?.name||val('person'),roles:r,event:val('Scope'),invite,member:v})
     if(!m)credential(auth.room+'.'+invite,'Mã dùng một lần trong 24 giờ')
    })
  }
  if(op==='revoke')return dialog('Thu hồi quyền truy cập','Người này sẽ mất quyền truy cập trên mọi thiết bị.',()=>mutate(op,{member:v}),'Thu hồi')
  if(op==='words')return dialog('Từ chung',s.words.map(w=>line('<strong>'+html(w.word+' · '+w.han)+'</strong>'+(w.ok?'Đã duyệt':can('review')?button('accept','Duyệt',w.id):'Chờ duyệt'))).join('')+
   (can('entry')||can('review')?input('word','Họ tên')+input('han','Chữ Hán Nôm'):''),can('entry')||can('review')?()=>{need(/^\p{Script=Han}+$/u.test(val('han')));return mutate('word',{word:val('word'),han:val('han')})}:null,'Thêm từ')
  if(op==='accept')return mutate(op,{word:v})
  if(op==='newEvent'||op==='editEvent'){
   const e=op==='editEvent'?event:{}
   dialog('Đợt lễ',input('title','Tên đợt lễ',e.name)+input('date','Ngày dương lịch',e.date,'date')+input('place','Nơi cúng',ceremonyPlace(e.place))+select('ksHour',hourList.map(h=>[h,h]),e.hour,'Giờ cúng')+
    (e.id?check('closed','Đóng nhận phiếu',e.closed):'')+picker(e.forms||[]),async()=>{
     need(val('title')&&val('place')&&val('Hour')&&solarToLunar(val('date')))
     event=e;await mutate('event',{event:e.id,rev:e.rev,name:val('title'),date:val('date'),place:ceremonyPlace(val('place')),hour:val('Hour'),closed:!!$('ksclosed')?.checked,forms:selected()})
    },'Lưu đợt lễ')
   return filterForms()
  }
  if(op==='resolve'){
   const x=q.find(i=>i.id===v),live=tickets().find(t=>t.id===x.d.ticket)
   need(live&&['back','wait'].includes(live.status),'Phiếu không còn cho phép sửa.')
   return edit(live,structuredClone(x.d.h),x.d.forms,x)
  }
  if(op==='pending'){
   const x=q.find(i=>i.id===v),t=s.tickets.find(a=>a.id===x.d.ticket)
   return dialog('Đối chiếu thay đổi','<h3>Trên thiết bị</h3>'+detail(x.d)+(t?'<h3>Trên sổ chung</h3>'+detail(t):'')+(t&&['wait','back'].includes(t.status)&&x.op==='edit'?button('resolve','Sửa từ bản chờ',v):'')+button('refreshPending','Thử lại')+button('discard','Bỏ bản chờ',v))
  }
  if(op==='refreshPending'){$('modal').close();return sync(true)}
  if(op==='discard')return dialog('Bỏ bản chờ?', 'Thay đổi trên thiết bị này sẽ bị loại khỏi hàng đợi.',async()=>{q=await queue('del',[{id:v}]);$('modal').close();draw()},'Bỏ bản chờ')
  if(op==='lookup')return dialog('Tra mã nhận',input('qr','Nhập mã lấy từ QR'),async()=>{const r=await api('lookup',{code:val('qr')});await sync(true);event=s.events.find(e=>e.id===s.tickets.find(t=>t.num===r.num)?.event);query=String(r.num);$('modal').close();draw()},'Tra cứu')
  const t=s.tickets.find(a=>a.id===v)
  if(op==='share'||op==='reuse')return share(t)
  if(op==='edit')return edit(t)
  if(op==='qr'){
   if(typeof qrcode==='undefined')await script('vendor/qr.js')
   return dialog('Phiếu #'+t.num,'<div class="qr">'+qrcodeSvg(t.qr)+'</div>'+html(t.qr)+'<p>Hạn dùng '+new Date(t.until).toLocaleDateString('vi-VN')+'</p>')
  }
  if(op==='merge'){
   const [a,b]=v.split('.'),main=s.tickets.find(x=>x.id===a),other=s.tickets.find(x=>x.id===b)
   return dialog('Gộp phiếu đang chờ','Giữ thông tin gia đình và lễ của #'+html(main.num)+', hợp nhất danh sách mẫu và chuyển #'+html(other.num)+' sang Đã hủy. Bản cũ vẫn xem được. Bạn cần duyệt lại phiếu sau khi gộp.',()=>mutate('merge',{ticket:a,rev:main.rev,other:b,otherRev:other.rev}),'Xác nhận gộp')
  }
  if(op==='detail'||op==='review'){
   const check=screening([t.h]),missing=missingFields([t.h])
   const dup=tickets().filter(x=>x.h&&x!==t&&x.status!=='cancel'&&fold(x.name)===fold(t.name))
   return dialog('Phiếu #'+t.num,detail(t)+dup.map(x=>'<div class="ksWarn">Cùng tên với phiếu #'+html(x.num)+detail(x)+
     '<p>'+[['Gia quyến','members'],['Địa chỉ','addresses'],['Thông tin cúng','ceremony']].map(([label,k])=>label+(JSON.stringify(t.h[k])===JSON.stringify(x.h[k])?' trùng':' khác')).join(' · ')+'</p>'+
     (op==='review'&&['wait','back'].includes(x.status)?button('merge','Gộp vào #'+t.num,t.id+'.'+x.id):'')+'</div>').join('')+
    '<p class="ksWarn">'+html([...check.errors,...check.warnings,...missing.map(k=>'Thiếu '+checks[k])].join(' ')||'Hãy đối chiếu thông tin trước khi duyệt.')+'</p>',op==='review'?()=>{
     need(!check.errors.length&&!missing.length,'Hãy sửa thông tin còn thiếu hoặc sai trước khi duyệt.')
     return mutate('approve',{ticket:t.id,rev:t.rev,han:t.h.members.map(hanFor)})
    }:null,'Xác nhận duyệt')
  }
  if(op==='back'||op==='cancel')return dialog(actions[op],input('reason','Lý do'),()=>mutate(op,{ticket:v,rev:t.rev,reason:val('reason')}),'Xác nhận')
  const items=tickets().flatMap(t=>t.sheets.map(p=>({t,p}))).filter(({p})=>op==='batch'?chosen.has(p.id):p.id===v)
  need(items.length&&items.length<=20,'Chọn từ 1 đến 20 tờ cùng khổ giấy.')
  const data=()=>({rows:items.map(({t,p})=>({ticket:t.id,rev:t.rev,sheet:p.id}))})
  if(['lock','batch','preview'].includes(op)){
   const f=form(items[0].p.form)
   need(f&&items.every(({p})=>form(p.form)?.paper===f.paper),'Chọn các tờ cùng khổ giấy.')
   const first=data()
   if(op!=='preview'){
    await api('lock',first);chosen.clear()
    first.rows.forEach(r=>r.rev++)
    await sync(true)
   }
   return SoPrint.open([...new Set(items.map(({p})=>form(p.form)))],items.map(({t})=>structuredClone(t.h)),{team:true,codes:items.map(({p})=>p.form),issue:async()=>{await api('output',first);await sync(true)}})
  }
  if(op==='release'){
   const group=items[0].p.batch
   const rows=tickets().flatMap(t=>t.sheets.filter(p=>p.batch===group&&p.state==='locked'&&!p.issued).map(p=>({ticket:t.id,sheet:p.id,rev:t.rev})))
   return dialog('Trả lô chưa xuất',rows.length+' tờ chưa xuất sẽ về hàng chờ in. Các tờ đã xuất được giữ nguyên.',()=>mutate('release',{rows}),'Trả về hàng chờ')
  }
  const reason=['fail','retry'].includes(op)
  return dialog(actions[op],'<p>'+html(items[0].t.name+' · '+title(items[0].p.form))+'</p>'+(reason?input('why','Lý do'):'Hãy kiểm tra bản giấy trước khi xác nhận.'),()=>mutate(op,{...data(),reason:reason?val('why'):undefined}),'Xác nhận')
 }
 async function work(fn){
  if(busy)return
  busy=true
  try{await fn()}catch(e){
   const msg=e.message==='Failed to fetch'?'Chưa kết nối được máy chủ. Hãy thử lại.':e.message
   if($('modal').open&&$('ksError')){$('ksError').textContent=msg;$('ksError').scrollIntoView({block:'nearest'})}
   else notify(msg)
  }finally{busy=false}
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-team]')
  if(b)work(()=>run(b.dataset.team,b.dataset.v))
 })
 window.addEventListener('storage',e=>{
  if(e.key===key&&auth&&retrieve(key,null)?.key!==auth.key){
   auth=null;s=null;event=null;q=[];chosen.clear();query=''
   if(view==='team'){$('modal').close();draw()}
  }
 })
 function poll(){if(view==='team'&&auth&&!document.hidden&&!$('modal').open&&!document.activeElement.matches('input,select,textarea'))work(()=>sync())}
 setInterval(poll,30000);window.addEventListener('online',()=>{if(auth&&q.length&&!$('modal').open)work(()=>sync(true));else poll()});document.addEventListener('visibilitychange',poll)
 return {open(){
  const active=retrieve(key,null)
  if(active?.key!==auth?.key){s=null;event=null;q=[];chosen.clear();query=''}
  if(active?.key!==auth?.key||active?.room!==auth?.room)auth=active
  if(!auth){s=null;draw();return}
  if(s)draw();else $('app').innerHTML=hero('Làm việc nhóm','Đang kết nối…')
  work(()=>sync(true))
 }}
})()

;
'use strict';
const SAMPLE="Hộ 1: Nguyễn Văn Minh 1990, vợ Trần Thị Lan 1991, con trai Nguyễn Gia Bảo 2015. Địa chỉ 86 Kiên Thành, Trâu Quỳ, Gia Lâm, Hà Nội.\n\nHộ 2: Chủ hộ Lê Văn Bình sinh năm 1984, vợ Phạm Thị Mai 1986. Địa chỉ số 12 đường Trần Phú, phường Hà Đông, thành phố Hà Nội.";

const $=id=>document.getElementById(id),html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ic=(name,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.Info).map(([el,a])=>'<'+el+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const btn=(a,t,i='',cls='btn',tip='',disabled=false)=>'<button '+(a.startsWith('tab:')?'aria-pressed="'+(cls==='on')+'" ':'')+'type="button" data-act="'+html(a)+'" class="'+cls+'" '+(tip?'aria-label="'+html(tip)+'" title="'+html(tip)+'"':'')+(disabled?' disabled':'')+'>'+(i?ic(i):'')+t+'</button>'
const options=(arr,v)=>arr.map(x=>'<option '+(v===x?'selected':'')+' value="'+html(x)+'">'+html(x)+'</option>').join('')
const select=(i,pairs,sel,lab)=>'<select aria-label="'+lab+'" id="'+i+'">'+pairs.map(([k,v])=>'<option '+(String(sel)===String(k)?'selected':'')+' value="'+html(k)+'">'+html(v)+'</option>').join('')+'</select>'
const tabs=[['members','Gia quyến','UsersRound'],['addresses','Địa chỉ','MapPin'],['ceremony','Thông tin cúng','Flower2'],['departed','Chính tiến','Scroll'],['ancestors','Gia tiên','Landmark'],['offerings','Tiến mã','ScrollText'],['sutras','Tụng kinh','BookOpen'],['han','Hán Nôm','BookOpen'],['info','Thông tin chung','AlignLeft']]
const sections=[['entry','Nhập nhanh','Mic'],['records','Sổ gia đình','NotebookTabs'],['templates','Mẫu sớ','ScrollText'],['dict','Từ điển','BookOpen'],['team','Nhóm','UsersRound']]
const books={Qu:'Quốc Ngữ',Nh:'Nho',So:'Song Ngữ'}
const dbKey='kinhso.ho.v1',draftKey='kinhso.nhap.v1'
let storeOK=true
function retrieve(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{storeOK=false;return d}}
function persist(k,x){try{localStorage.setItem(k,JSON.stringify(x));return true}catch{storeOK=false;notify('Không lưu được trên trình duyệt. Hãy sao lưu ngay.');return false}}
const blank=()=>{const h=household();h.members=[{role:'Chủ hộ'}];return h}
let db=retrieve(dbKey,[]),draft=retrieve(draftKey,{}),batch=draft.batch?.length?draft.batch:[blank()],raw=draft.raw||'',active=0,tab='members',view='entry',marked=new Set,selectedBook='Qu',filter='',previewKey='Qu',page=0,term='',cat='',recordGroup='',editorDirty=!!draft.dirty,reco,editing=draft.editing||'',pending=[],undo=[],redo=[]
for(const h of [...db,...batch])if(h?.ceremony?.place)h.ceremony.place=ceremonyPlace(h.ceremony.place)
const current=()=>batch[active],nameOf=h=>h.label||h.members[0]?.name||'Hộ chưa đặt tên'
let parsedText=draft.parsed===false?'':batch.some(h=>h.source)?raw:''
function needsParse(){return !!raw.trim()&&raw!==parsedText}
function draftSnapshot(){return {batch,raw,editing,dirty:editorDirty,parsed:!needsParse()}}
function saveDraft(){persist(draftKey,draftSnapshot())}
function personalSnapshot(){
 const data={format:'kinhso-1',households:db,words:retrieve('kinhso.words.v1',[]),favorites:[...favorites]}
 if(editorDirty||raw.trim()||editing)data.draft=draftSnapshot()
 return data
}
function snap(){return JSON.stringify({batch,active,editing,raw,parsedText})}
function remember(){undo.push(snap());if(undo.length>25)undo.shift();redo=[]}
function restore(from,to){if(!from.length)return;if(reco)stopVoice();to.push(snap());({batch,active,editing,raw,parsedText}=JSON.parse(from.pop()));editorDirty=true;saveDraft();render()}
let timer
function notify(t){clearTimeout(timer);$('toast').textContent=t;$('toast').classList.add('show');timer=setTimeout(()=>$('toast').classList.remove('show'),4600)}
function modal(title,body,foot='',wide=false){
 const d=$('modal')
 d.className=wide?'wide':''
 d.innerHTML='<div class="modalHead"><h2 id="modalTitle">'+html(title)+'</h2>'+btn('close','','X','icon','Đóng')+'</div><div class="modalBody">'+body+'</div>'+(foot?'<div class="modalFoot">'+foot+'</div>':'')
 if(!d.open)d.showModal();d.querySelector('.modalBody').scrollTop=0
}
let confirmAction
function ask(title,note,f,label='Tiếp tục'){confirmAction=f;modal(title,'<p>'+html(note)+'</p>',btn('close','Quay lại','', 'btn pale')+btn('confirm',label,'','btn primary'))}
const loadingScripts=new Map()
function script(src){
 if(loadingScripts.has(src))return loadingScripts.get(src)
 const promise=new Promise((ok,no)=>{
 const el=document.createElement('script');el.src=src;el.onload=()=>{el.dataset.ready=src;ok()};el.onerror=()=>no(Error(location.protocol==='file:'?'Thiếu tệp '+src+'. Hãy giải nén đủ thư mục.':'Chưa tải được tài nguyên. Hãy kết nối mạng và thử lại.'));document.body.append(el)})
 loadingScripts.set(src,promise)
 promise.catch(()=>loadingScripts.delete(src))
 return promise
}
function brand(){return '<div class="brand"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTkiIGZpbGw9IiMxNDNmMzciLz48ZyBzdHJva2U9IiNmNWQwOGQiIGZpbGw9Im5vbmUiIHN0cm9rZS13aWR0aD0iMiI+PGNpcmNsZSBjeD0iMzIiIGN5PSIzMiIgcj0iMjciLz48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIyNCIgc3Ryb2tlLWRhc2hhcnJheT0iMSAzIi8+PHBhdGggZD0iTTE0IDI3UTE5IDMxIDMyIDE5UTQ0IDMwIDUwIDI3UTQ1IDMzIDMyIDMyUTE5IDMzIDE0IDI3Wk0xMiAzNVExNiAzOSAzMiAyOVE0NyAzOCA1MiAzNVE0OSA0MCAzMiA0MFQxMiAzNVpNMzIgMTVWMjFNMjIgNDBWNDZNMjcgNDBWNDZNMzcgNDBWNDZNNDIgNDBWNDZNMTkgNDZINDVNMjUgNTBIMzkiLz48L2c+PC9zdmc+DQo=" alt="">Kính Sớ</div>'}
function nav(){
 const links=sections.map(([key,t,i])=>btn('go:'+key,'<span>'+t+'</span>',i,'navItem '+(key===view?'on':''))).join('')
 $('side').innerHTML='<div class="shell">'+brand()+'<nav aria-label="Chức năng chính">'+links+'</nav><div class="utilities">'+btn('phone','','Smartphone','icon','Dùng trên điện thoại')+btn('guide','','CircleHelp','icon','Hướng dẫn')+btn('menu','Dữ liệu'+ic('ChevronDown',16),'DatabaseBackup','btn outline')+'</div></div>'
 $('mobile').innerHTML=brand()+'<div class="actions">'+btn('guide','','CircleHelp','icon','Hướng dẫn')+btn('menu','','Menu','icon','Dữ liệu và thiết bị')+'</div>'
 $('bottom').innerHTML=links
 document.querySelectorAll('.navItem.on').forEach(t=>t.setAttribute('aria-current','page'))
}
function dataMenu(){
 modal('Dữ liệu và thiết bị','<div class="menuLinks">'+(window.KSOffline?btn('offline','Cài đặt và ngoại tuyến','Download',''):'')+btn('import','Nhập hộ từ tệp','FileUp','')+btn('backup','Sao lưu sổ và bản nháp','Download','')+btn('phone','Mở trên điện thoại','Smartphone','')+btn('guide','Hướng dẫn sử dụng','CircleHelp','')+'</div><p class="privacy">'+(storeOK?'Bạn đã lưu '+db.length+' hộ trên trình duyệt này. Hãy sao lưu trước khi đổi máy hoặc xóa dữ liệu trình duyệt.':'Trình duyệt đang chặn lưu dữ liệu. Hãy tải bản sao trước khi đóng cửa sổ.')+'</p>')
}
function hero(title,sub,help=false){return '<div class="hero"><div class="sky"></div><div class="hero-text"><div class="headingLine"><h1>'+title+'</h1>'+(help?btn('help','Cách dùng','CircleHelp','howTo'):'')+'</div><p>'+sub+'</p></div></div>'}
function render(){
 stopGallery()
 nav();term=term||'';if(view==='team')return Team.open()
 $('app').innerHTML=({entry:entryPage,records:recordsPage,templates:templatesPage,dict:dictPage})[view]()
 if(view!=='entry')listResults()
 else {$('raw').value=raw;volumeUI();syncHistory();refreshLunarIssue()}
}
function volumeUI(){
 if(!$('mic'))return
 $('mic').setAttribute('aria-pressed',String(!!reco))
 $('mic').classList.toggle('listening',!!reco)
 $('mic').disabled=!!reco?.stopping
 $('mic').querySelector('b').textContent=reco?.stopping?'Đang nhận câu cuối…':reco?'Dừng nghe':'Nhấn để đọc'
 $('mic').querySelector('small').textContent=reco?.stopping?'Bạn có thể sửa trực tiếp trong ô Nội dung.':reco?'Đang nghe tiếng Việt…':'Đọc tên, năm sinh và địa chỉ'
 $('mic').querySelector('.micIcon').innerHTML=ic(reco?'Square':'Mic',34)
 window.KSMic?.sync()
 updateNext();$('char').textContent=raw.length.toLocaleString('vi-VN')+' / 30.000'
}
function syncHistory(){for(let a of ['undo','redo']){let b=document.querySelector('[data-act="'+a+'"]');if(b)b.disabled=!(a==='undo'?undo:redo).length}}
function entryPage(){
 const wave=[3,8,15,11,6,9,15,6,20,31,16,11,24,9,16,8,21,37,53,35,24,14,31,21,12,22,13,17,8,11,4].map((n,j)=>'<i style="height:'+n+'px;--n:'+j+'"></i>').join('')
 return hero('Nhập hộ gia đình','Nhập nội dung → Kiểm tra → Chọn mẫu và in',true)+
 '<div class="workspace"><section class="capture"><button data-act="mic" type="button" id="mic"><span class="sound"><span class="wave">'+wave+'</span><span class="micIcon"></span><span class="wave">'+wave+'</span></span><span class="voiceLabel"><b>Nhấn để đọc</b><small></small></span></button>'+
 '<div class="captureText">'+(window.KSMic?.controls()||'')+'<div class="row"><label for="raw">Nội dung</label>'+btn('photo','Nhập từ ảnh','','link')+btn('example','Dùng ví dụ','ClipboardPaste','link')+'</div><textarea id="raw" rows="6" maxlength="30000" placeholder="Nguyễn Văn Minh sinh năm 1990, vợ Trần Thị Lan sinh năm 1991. Địa chỉ số 86 Kiên Thành, Trâu Quỳ, Gia Lâm, Hà Nội."></textarea><div class="row editText"><small id="char"></small>'+btn('ai','Gợi ý AI','Sparkles','link aiButton')+btn('clear','Xóa','Trash2','muted')+'</div><div id="voiceChoices" class="ksBar" hidden></div><p class="voiceTip">Đọc tên, năm sinh rồi nói “nhà ở số…” hoặc “địa chỉ…”. Nói “hộ tiếp theo” để đổi hộ.</p>'+btn('parse','Tách thông tin','ScanText','btn primary')+'</div></section>'+
 '<div id="review">'+review()+'</div></div>'
}
function nextSteps(){
 const count=batch.filter(h=>h.checked).length
 if(needsParse())return '<div>'+ic('Info')+'<span>Nội dung chưa tách</span></div>'+btn('reviewRaw','Tách để kiểm tra','ScanText','btn primary')
 const ready=batch.some(h=>h.checked&&h.members[0]?.name?.trim())
 const invalid=firstDateIssue()
 if(invalid>=0)return '<div class="localNote">Hộ '+(invalid+1)+' cần sửa ngày cúng.</div>'+btn('fixDate:'+invalid,'Sửa ngày âm lịch','','btn primary')
 const save=btn('save',editing?'Lưu thay đổi':batch.length>1?'Lưu '+count+' hộ':'Lưu hộ','Save','btn '+(ready?'outline':'primary'),'',!count||!ready)
 return '<div class="localNote">'+ic('ShieldCheck',18)+'<span>'+(storeOK?'Chỉ lưu trên thiết bị này':'Chưa thể lưu trên thiết bị')+'</span></div><div class="nextBtns">'+save+(ready?btn('savePrint','Lưu và chọn mẫu','ScrollText','btn primary'):'')+'</div>'
}
function updateNext(){
 const el=$('nextSteps')
 if(!el)return
 const markup=nextSteps()
 if(el._last!==markup){el.innerHTML=markup;el._last=markup}
}
function review(){
 let multi=batch.length>1,h=current(),count=batch.filter(v=>v.checked).length
 return (multi?'<section class="batch card"><div class="row"><h3>Đã tách '+batch.length+' hộ</h3><label class="flex"><input type="checkbox" id="batchAll" '+(count===batch.length?'checked':'')+'> Chọn tất cả ('+count+'/'+batch.length+')</label></div><div class="tiles">'+batch.map((x,i)=>'<div class="tile '+(i===active?'on':'')+'"><input aria-label="Chọn hộ '+(i+1)+'" type="checkbox" data-pick="'+i+'" '+(x.checked?'checked':'')+'>'+btn('show:'+i,'<strong>Hộ '+(i+1)+', '+html(nameOf(x))+'</strong><small>'+x.members.filter(p=>p.name).length+' người / '+html(addrText(x.addresses[0])||'Chưa có địa chỉ')+'</small>','','')+'</div>').join('')+'</div></section>':'')+
 '<section class="editor"><div class="row reviewHead"><h2>'+(editing?'Chỉnh sửa hồ sơ':multi?'Hồ sơ hộ '+(active+1):'Hồ sơ gia đình')+'</h2><div class="actions">'+btn('undo','','Undo2','icon','Hoàn tác',!undo.length)+btn('redo','','Redo2','icon','Làm lại',!redo.length)+btn('new','Nhập mới','Plus','muted','Nhập mới')+'</div></div>'+
 '<div class="tabs">'+tabs.map(([t,n,i])=>{let c=Array.isArray(h[t])?h[t].filter(v=>v.name||addrText(v)).length:0
 return btn('tab:'+t,'<span>'+n+(c?' ('+c+')':'')+'</span>',i,t===tab?'on':'')}).join('')+'</div><div id="fields">'+fields()+'</div>'+
 '<div id="nextSteps" class="savebar">'+nextSteps()+'</div></section>'+
 '<div class="hint">'+ic('Info',17)+'<span>Trước khi lưu, hãy soát lại họ tên, giới tính, chữ Hán Nôm và địa chỉ.</span></div>'
}
const escapeAttr=html
function field(path,label,placeholder='',list=null,num=false,wide=false){
 let val=path.split('.').reduce((o,k)=>o?.[k],current())||''
 if(path==='ceremony.month'&&/^0[1-9]$/.test(val))val=String(+val)
 let attrs=' data-path="'+path+'" aria-label="'+html(label)+'"'
 let s=list?'<select'+attrs+'>'+(!list.includes(val)&&val?options([val],val):'')+(path.endsWith('.gender')?options(list,val).replace('value=""></option>','value="">Chưa rõ</option>'):options(list,val))+'</select>':'<input'+attrs+' '+(num?'inputmode="numeric" maxlength="4"':'maxlength="350"')+' value="'+html(val)+'" placeholder="'+html(placeholder)+'">'
 return '<label class="ctrl '+(wide?'full':'')+'"><span>'+html(label)+'</span>'+s+'</label>'
}
function hanLine(m,i){
 const value=m.han||nameReading(m.name)
 if(!m.han&&value.startsWith('Chưa tra được'))return btn('fillHan:'+i,html(value)+' · Bổ sung','','missingHan')
 return html(value)
}
// Offer a reversible correction for the old spoken-address parser. Never write to the saved book here.
function oldFamilyFix(h){
 if(!h.source||needsParse()||!h.members?.length)return
 const members=structuredClone(h.members),last=members.at(-1)
 const fresh=parseOne(h.source)
 const before=members.length,edits=[]
 let addresses=h.addresses
 if(before>1&&fresh.members.length===before-1&&fresh.addresses.length===1&&addrText(fresh.addresses[0])&&
    !addresses.some(a=>Object.values(a).some(Boolean))&&!last.year&&!last.gender&&!last.role&&!last.han&&
    /^(?:nhà ở|nhà số|ở tại|cư trú tại|số nhà|số \d)/iu.test(last.name||'')){
  const plain=v=>fold(v).replace(/[^\p{L}\d]/gu,'')
  if(!plain(h.source).endsWith(plain(last.name)))return
  addresses=fresh.addresses
  members.pop()
  edits.push('Địa chỉ chung gồm '+addrText(addresses[0])+'.')
 }
 if(fresh.members.length!==members.length)return
 for(const [i,m] of members.entries()){
  const next=fresh.members[i]
  if(!m.role&&!m.han&&next.role==='Người yêu'&&fold(m.name)===fold('Người yêu '+next.name)){
   m.name=next.name;m.role=next.role
   edits.push('Đưa “Người yêu” vào Xưng hô của '+next.name+'.')
  }
 }
 if(edits.length)return {members,addresses,description:edits.join(' ')}
}
function fields(){
 let h=current()
 h.offerings??=[];h.sutras??=[]
 const add=(t,icon='Plus')=>btn('add',t,icon,'link add')
 if(tab==='members'){
  const locations=h.addresses.map(addrText).filter(Boolean)
  const summary=locations.length?'<button type="button" data-act="showAddress" class="homePreview">'+ic('MapPin',18)+'<span><strong>Địa chỉ</strong> '+locations.map(html).join('<br>')+'</span><b>Sửa</b></button>':''
  const repair=oldFamilyFix(h)
  const correction=repair?'<div class="fixFamily"><span>Bản cũ có thể đã tách nhầm. '+html(repair.description)+'</span>'+btn('fixFamily','Sửa cách tách','','btn outline')+'</div>':''
  return correction+summary+'<div class="family"><div class="thead member"><span>Số</span><span>Xưng hô</span><span>Họ và tên</span><span>Giới tính</span><span>Năm sinh</span><span>Tuổi mụ / Can chi</span></div>'+
   h.members.map((m,i)=>{
    const p='members.'+i+'.',f=(k,l,ph='',a=null,num=false)=>field(p+k,l,ph,a,num)
    return '<div class="member person"><span class="sn">'+(i+1)+'</span>'+f('role','Xưng hô','',i===0?['Chủ hộ']:['',...Object.values(roleNames).filter((v,n,a)=>a.indexOf(v)===n&&v!=='Chủ hộ')])+
    '<div class="nameInput">'+f('name','Họ và tên',i?'Tên thành viên':'Tên chủ hộ')+'<small class="han" id="han'+i+'">'+hanLine(m,i)+'</small></div>'+f('gender','Giới tính','',['','Nam','Nữ'])+f('year','Năm sinh','Năm',null,true)+
    '<span class="age" id="age'+i+'">'+age(m)+'</span><div class="rowtools">'+(i?btn('head:'+i,'','House','icon','Đặt làm chủ hộ'):'')+btn('remove:'+i,'','X','icon','Bỏ thành viên')+'</div></div>'
   }).join('')+'</div>'+add('Thêm thành viên')
 }
 const box=(items)=>'<div class="grid">'+items.join('')+'</div>'
 if(tab==='han'){
  const words=savedWords(),rows=h.members.map((m,i)=>memoryField(m,i,words)).filter(Boolean)
  return '<p class="hint">Tên đồng âm có thể có nhiều cách viết. Nhập tên Hán Nôm đã xác nhận để dùng khi xem, in và tải PDF. Để trống nếu muốn dùng công thức của mẫu. Excel dùng từ điển riêng.</p>'+ (rows.length?box(rows):'<p>Điền họ tên trong Gia quyến trước.</p>')
 }
 if(tab==='offerings'||tab==='sutras'){
  const ma=tab==='offerings',label=ma?'Tiến mã':'Tụng kinh'
  return h[tab].map((v,i)=>{
   const p=tab+'.'+i+'.'
   return '<div class="row blocktitle"><strong>'+label+' '+(i+1)+'</strong>'+btn('remove:'+i,'','Trash2','icon','Xóa dòng')+'</div>'+box([field(p+'name',ma?'Loại mã':'Tên kinh'),field(p+'quantity',ma?'Số lượng':'Số bộ','1'),...(ma?[field(p+'unit','Đơn vị','kiện')]:[])])
  }).join('')+add(ma?'Thêm loại mã':'Thêm kinh')+box([field(tab+'Note','Ghi chú '+label.toLowerCase(),'',null,false,true)])
 }
 if(tab==='ceremony')return dateTool()+box([field('ceremony.place','Nơi cúng','',['',...lists.EV.slice(1)]),field('ceremony.year','Năm cúng','2026',null,true),field('ceremony.month','Tháng âm lịch','',['',...Array.from({length:12},(_,i)=>''+(i+1))]),field('ceremony.day','Ngày âm lịch','',['']),field('ceremony.hour','Giờ cúng','',['',...hourList]),field('ceremony.main','Ngạch sớ chính'),field('ceremony.sub','Ngạch sớ phụ'),field('ceremony.note','Ghi chú lễ')])
 if(tab==='info')return box([field('label','Tên hộ','Mặc định theo tên chủ hộ'),field('group','Nhóm','Ví dụ, Lễ đầu năm'),field('notes','Ghi chú','Thông tin bổ sung',null,false,true)])+(h.source?'<details><summary>Nội dung ban đầu</summary><p>'+html(h.source)+'</p></details>':'')
 const labels={addresses:'địa chỉ',departed:'chính tiến',ancestors:'gia tiên'}
 return h[tab].map((v,i)=>{
  const f=(k,...a)=>field(tab+'.'+i+'.'+k,...a)
  const fs=tab==='addresses'?[f('city','Tỉnh / thành phố','Thành phố Hà Nội'),f('district','Quận / huyện','Huyện Gia Lâm'),f('ward','Phường / xã','Thị trấn Trâu Quỳ'),f('detail','Số nhà, đường, thôn xóm','Số nhà 86, Kiên Thành'),f('type','Y vu / Nghệ vu','',['',...lists.BN]),f('note','Ghi chú')]:
    tab==='departed'?[f('name','Tên người mất'),f('sponsor','Người đứng cúng','',['',...lists.ER.slice(1)]),f('role','Xưng hô'),f('gender','Giới tính','',['','Nam','Nữ','Tăng','Ni']),f('week','Tuần cúng','',['',...lists.HF.slice(1)]),f('year','Năm sinh','',null,true),f('death','Ngày mất','Ngày/tháng/năm'),f('hour','Giờ mất'),f('burial','Nơi an táng')]:
    [f('role','Xưng hô'),f('name','Họ tên / tên hiệu'),f('death','Ngày mất'),f('burial','Táng tại')]
  return '<div class="row blocktitle"><strong>'+title(labels[tab])+' '+(i+1)+(v.inferred?' / Cần xác nhận địa danh':'')+'</strong>'+btn('remove:'+i,'','Trash2','icon','Xóa dòng')+'</div>'+box(fs)
 }).join('')+add('Thêm '+labels[tab])
}
function age(m){
 const y=Number(current().ceremony.year||currentYear())
 return m.year>1500&&m.year<=y?'<b>'+(y-m.year+1)+'</b> / '+lunar(m.year):'—'
}
function reviewAgain(){ $('review').innerHTML=review();refreshLunarIssue();scrollSave() }
function begin(h){if(reco)stopVoice();editing=h?.id||'';batch=[h?structuredClone(h):blank()];active=0;batch[0].checked=true;raw=parsedText='';editorDirty=false;tab='members';undo=[];redo=[];saveDraft();go('entry')}
function go(v){if(v!=='templates'){jobs=[];activeJob=null;onlyFav=false}if(v==='records'){statusFilter='';dayFilter=''}if(v!=='entry'){if(reco)stopVoice();window.KSMic?.release()}view=v;term='';page=0;cat='';recordGroup='';filter='';document.body.classList.remove('menuOpen');render();window.scrollTo(0,0)}

function search(ph){return '<label class="search">'+ic('Search')+'<input id="query" type="search" aria-label="Tìm" placeholder="'+ph+'" value="'+html(term)+'"></label>'}
const cardList=(s)=>'<section class="card listing"><div class="filters">'+s+'</div><div id="results"></div></section>'
function backupDue(k){
 const start='kinhso.backup.'+k,when=retrieve(start,0)
 if(!when){persist(start,Date.now());return false}
 return Date.now()-when>=7*86400000
}
function recordsPage(){
 let groups=[...new Set(db.map(h=>h.group).filter(Boolean))]
 return hero('Sổ gia đình','Chọn Viết sớ bên cạnh tên hộ hoặc đánh dấu nhiều hộ rồi chọn mẫu.',true)+(db.length&&backupDue('local')?'<div class="ksLine ksWarn">Đã đến kỳ sao lưu. Hãy cất bản sao ở nơi riêng tư.'+btn('backup','Sao lưu ngay','Download','btn outline')+'</div>':'')+progressTools()+cardList(search('Tìm theo tên, địa chỉ, nhóm…')+select('groupSelect',[['','Tất cả nhóm'],...groups.map(g=>[g,g])],recordGroup,'Nhóm')+btn('new','Thêm hộ','Plus','btn primary'))
}
function templatesPage(){
 const picked=db.filter(h=>marked.has(h.id))
 const who=picked.length===1?nameOf(picked[0]):picked.length+' hộ'
 return hero('Mẫu sớ',picked.length?'Đang viết cho <b>'+html(who.length>27?who.slice(0,26)+'…':who)+'</b>.': 'Chọn hộ trước khi viết sớ.',true)+templateTools()+queueBar()+cardList(search('Tìm mẫu, ví dụ Thổ Công…')+select('book',[['','Ba phiên bản'],...Object.entries(books)],filter,'Phiên bản')+btn('go:records','Chọn hộ','UsersRound','btn pale'))
}
function dictPage(){
 return hero('Từ điển Hán Nôm','Tra 34.132 mục từ theo chữ Quốc ngữ hoặc Hán Nôm.')+'<div class="ksBar">'+btn('personal','Từ điển cá nhân','','btn pale')+'</div>'+cardList(search('Gõ chữ Quốc ngữ hoặc Hán Nôm…')+select('cat',[['','Tất cả nhóm từ'],...Dict.cats.map((c,i)=>[i,c])],cat,'Nhóm từ'))
}
const size=12
function pager(n){
 let pages=Math.ceil(n/size)

 return pages<=1?'':'<div class="pages">'+btn('prev','','ChevronLeft','icon','Trang trước',page===0)+'<span>Trang '+(page+1)+' / '+pages+'</span>'+btn('next','','ChevronRight','icon','Trang sau',page+1>=pages)+'</div>'
}
function matchingRecords(){return db.filter(h=>(!statusFilter||stateOf(h)===statusFilter)&&(!dayFilter||h.updated&&localDay(h.updated)===dayFilter)&&(!recordGroup||recordGroup===h.group)&&fold([h.label,h.group,...h.members.map(m=>m.name),...h.addresses.map(addrText)].join(' ')).includes(fold(term)))}
const modeKey='kinhso.templates.mode'
let continuous=retrieve(modeKey,'pages')==='scroll',thumbObserver,moreObserver,showMore
function stopGallery(){
 thumbObserver?.disconnect()
 moreObserver?.disconnect()
 thumbObserver=moreObserver=showMore=null
}
function templateTile(v){
 return '<div class="ksTile">'+btn('preview:'+v.n,'<div class="printImage"><img data-thumb="'+v.n+'" alt="Mẫu '+html(v.s)+'"></div><strong>'+html(v.t)+'</strong><small>'+books[v.k]+' / '+v.paper+' / 1 trang</small>','','printCard')+(marked.size>0&&marked.size<=10?btn('write:'+v.n,'Viết sớ','ScrollText','btn pale directWrite'):'')+'<div class="ksTools">'+btn('fav:'+v.n,favorites.has(v.n)?'★ Bỏ thích':'☆ Yêu thích','','link')+'<label><input type="checkbox" data-form="'+v.n+'" '+(basket.has(v.n)?'checked':'')+'> Chọn '+v.n+'</label></div></div>'
}
function showGallery(res){
 const grid=document.querySelector('#results .gallery'),end=$('galleryEnd')
 const lazy=continuous&&'IntersectionObserver' in window
 let count=continuous?0:page*size
 const libraries=new Map()
 function showImage(img){
  const id=img.dataset.thumb,k=id.split('-')[0]
  if(!libraries.has(k))libraries.set(k,script('xem.js?v=2.10.0').catch(e=>{notify(e.message);libraries.delete(k)}))
  libraries.get(k).then(()=>{
   const png=window['preview'+k]?.[id]?.[0]
   if(png&&img.isConnected&&img.dataset.visible&&!img.hasAttribute('src'))loadPreview(img,png)
  })
 }
 if(lazy){
  thumbObserver=new IntersectionObserver(entries=>{
   for(const {target:img,isIntersecting} of entries){
    if(!img.isConnected)continue
    if(isIntersecting){img.dataset.visible='1';showImage(img)}
    else{delete img.dataset.visible;img.onload=null;img.removeAttribute('src')}
   }
  },{rootMargin:'900px 0px'})
  moreObserver=new IntersectionObserver(entries=>{
   if(end.isConnected&&entries.some(e=>e.isIntersecting))append(count+size)
  },{rootMargin:'360px 0px'})
 }
 function append(limit){
  const slice=res.slice(count,limit)
  if(!slice.length)return
  const previous=grid.childElementCount
  grid.insertAdjacentHTML('beforeend',slice.map(templateTile).join(''))
  count+=slice.length
  for(let i=previous;i<grid.childElementCount;i++){
   const img=grid.children[i].querySelector('img')
   if(lazy)thumbObserver.observe(img)
   else{img.dataset.visible='1';showImage(img)}
  }
  if(!continuous){
   end.innerHTML=pager(res.length)
   if(end.firstChild)end.firstChild.insertAdjacentHTML('beforeend',btn('galleryMode:scroll','Cuộn liên tục','','link'))
   return
  }
  page=Math.ceil(count/size)-1
  const more=count<res.length
  end.innerHTML='<div class="pages galleryFoot"><span role="status">Đã hiện '+count+' / '+res.length+' mẫu</span>'+
   (more?btn('moreTemplates','Xem thêm','','btn pale'):'')+btn('galleryMode:pages','Phân trang','','link')+'</div>'
  moreObserver?.disconnect()
  if(more)moreObserver?.observe(end)
 }
 showMore=()=>append(count+size)
 append((page+1)*size)
}
function changeGalleryMode(mode){
 const scroll=mode==='scroll'
 if(scroll===continuous)return
 const tiles=document.querySelectorAll('#results .ksTile')
 const index=Math.max(0,Array.from(tiles).findIndex(el=>el.getBoundingClientRect().bottom>0))
 const anchor=tiles[index],top=anchor?.getBoundingClientRect().top
 if(!scroll)page=Math.floor(index/size)
 const target=scroll?page*size+index:index%size
 continuous=scroll
 persist(modeKey,mode)
 render()
 const tile=document.querySelectorAll('#results .ksTile')[target]
 if(tile&&anchor)window.scrollBy(0,tile.getBoundingClientRect().top-top)
}
function listResults(){
 stopGallery()
 const container=$('results'),q=fold(term),start=page*size
 let s='',n=0
 if(view==='records'){
  const all=matchingRecords();n=all.length
  if(db.length)s=selectionBar(all)+'<div class="row picked"><span>'+n+' hộ / '+marked.size+' đã chọn</span><div class="actions">'+(marked.size?btn('deselect','Bỏ chọn','','muted'):'')+btn('go:templates','Chọn mẫu sớ','ScrollText','btn primary','',!marked.size)+'</div></div>'
  s+=all.slice(start,start+size).map(h=>'<article class="rec"><input aria-label="Chọn '+html(nameOf(h))+'" type="checkbox" data-mark="'+html(h.id)+'" '+(marked.has(h.id)?'checked':'')+'><div class="rcontent"><strong>'+html(nameOf(h))+'</strong><span>'+html(h.members.map(m=>m.name).join(', '))+'</span><small>'+html(addrText(h.addresses[0])||'Chưa nhập địa chỉ')+'</small>'+progressRow(h)+'</div><div class="actions">'+btn('compose:'+h.id,'Viết sớ','ScrollText','btn pale')+btn('edit:'+h.id,'','PenLine','icon','Sửa hộ')+btn('delete:'+h.id,'','Trash2','icon','Xóa hộ')+'</div></article>').join('')
 }else if(view==='templates'){
  const res=forms.filter(v=>(!onlyFav||favorites.has(v.n))&&(!filter||v.k===filter)&&fold([v.n,v.s,v.t,books[v.k]].join(' ')).includes(q)).sort((a,b)=>Number(b.t==='Thổ Công')-Number(a.t==='Thổ Công'))
  n=res.length
  page=Math.min(page,Math.max(0,Math.ceil(n/size)-1))
  const scrolling=continuous&&n>size
  s='<div class="row picked'+(scrolling?' scrollHeader':'')+'"><span>'+n+' mẫu / '+marked.size+' hộ đã chọn</span>'+
   (scrolling?btn('topTemplates','Về đầu','','link'):'<small>Ảnh minh họa</small>')+'</div>'
  if(n){
   container.innerHTML=s+'<div class="gallery"></div><div id="galleryEnd"></div>'
   showGallery(res)
   return
  }
 }else{
  const needle=q.replace(/\s/g,''),res=[],top=[]
  for(let r of Dict.words){
   if(cat!==''&&Number(cat)!==r[2])continue
   let t=fold(r[0]).replace(/\s/g,'')
   if(needle&&(t===needle||r[1]===term))top.push(r)
   else if(!needle||t.includes(needle)||r[1].includes(term))res.push(r)
  }
  let rows=top.concat(res);n=rows.length
  s='<div class="picked">'+n.toLocaleString('vi-VN')+' mục từ</div>'+rows.slice(start,start+size).map(r=>'<div class="word"><strong>'+html(r[0])+'</strong><b>'+html(r[1])+'</b><small>'+html(Dict.cats[r[2]])+'</small>'+btn('copy:'+encodeURIComponent(r[1]),'','Copy','icon','Sao chép chữ Hán Nôm')+'</div>').join('')
 }
 if(!n)s+='<div class="empty">'+ic(view==='records'?'NotebookTabs':'Search',42)+'<h3>'+(view==='records'&&!db.length?'Chưa có hộ gia đình':'Không tìm thấy kết quả')+'</h3>'+(view==='records'&&!db.length?'<p>Nhập bằng giọng nói, bàn phím hoặc chọn tệp từ máy.</p>'+btn('import','Nhập từ tệp','FileUp','btn pale'):'Thử một từ khóa khác.')+'</div>'
 container.innerHTML=s+pager(n)
}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000)}
function loadPreview(img,png){
 img.onload=()=>{img.onload=null;SoPrint.centerPreview(img)}
 img.src='data:image/png;base64,'+png
}
async function preview(n){
 let v=forms.find(a=>a.n===n)
 await script('xem.js?v=2.10.0')
 const picked=db.filter(x=>marked.has(x.id))
 if(picked.length>10){basket.add(n);jobs=[];listResults();buildJobs();return}
 modal(v.t,'<div class="row"><strong>'+books[v.k]+' / '+html(v.s)+'</strong><span>'+v.paper+' / 1 trang</span></div><p>Đây là ảnh mẫu. Chọn <b>Xem sớ và in</b> để xem nội dung của gia đình và tải PDF.</p><div class="preview">'+window['preview'+v.k][v.n].map((png,i)=>'<img alt="Trang '+(i+1)+'">').join('')+'</div>'+
 (picked.length?'<p><b>Xuất '+picked.length+' hộ</b> / '+html(picked.map(nameOf).join(', '))+'</p><p>Mỗi hộ in trên một tờ. Bạn có thể tải cả sổ Excel nếu muốn chỉnh sửa.</p>':'<p>Chọn hộ trong Sổ gia đình trước khi xuất tệp viết sớ.</p>'),btn('close','Đóng','','btn pale')+(picked.length?btn('export:'+n,'Tải sổ Excel','FileDown','btn outline')+btn('proof:'+n,'Xem sớ và in','','btn primary'):btn('selectHouse','Chọn hộ','UsersRound','btn primary')),true)
 document.querySelectorAll('#modal .preview img').forEach((img,i)=>loadPreview(img,window['preview'+v.k][v.n][i]))
}
function keyOf(h){let p=h.members[0];return fold((p?.name||'')+' '+(p?.year||'')+' '+addrText(h.addresses[0]))}
function commit(compose=false){
 if(reco)return finishVoice(parse)
 if(needsParse())return parse()
 const keep=batch.filter(h=>h.checked)
 if(!keep.length)return notify('Chọn ít nhất một hộ.')
 const invalid=firstDateIssue()
 if(invalid>=0)return focusDateIssue(invalid)
 for(let h of keep){let err=validate(h)
  if(err){active=batch.indexOf(h);tab=err.startsWith('Tiến mã')?'offerings':err.startsWith('Tụng kinh')?'sutras':err.startsWith('Chữ Hán')?'han':err.includes('cúng')?'ceremony':h.departed.some(x=>!x.name)?'departed':h.ancestors.some(x=>!x.name)?'ancestors':'members';reviewAgain();return notify(err)}}
 const seen=new Set(db.filter(h=>h.id!==editing).map(keyOf))
 let duplicate=false
 for(let h of keep){let key=keyOf(h);if(seen.has(key))duplicate=true;seen.add(key)}
 function finish(){
  let saved=keep.map(h=>({...h,members:h.members.filter(p=>p.name),updated:Date.now()}))
  let next=[...saved,...db.filter(h=>h.id!==editing)]
  if(!persist(dbKey,next))return
  db=next;marked=new Set(saved.map(h=>h.id))
  batch=[blank()];raw=parsedText='';active=0;tab='members';editorDirty=false;editing='';undo=[];redo=[];saveDraft()
  if(compose){basket.clear();onlyFav=false;jobs=[];activeJob=null;go('templates')}
  else go('records')
  notify('Đã lưu '+saved.length+' hộ. '+(compose?'Bấm Viết sớ dưới mẫu cần dùng.':'Bạn có thể chọn mẫu sớ.'))
 }
 if(duplicate)return ask('Có hộ trùng thông tin','Đã có chủ hộ trùng họ tên, năm sinh và địa chỉ. Bạn vẫn muốn lưu bản riêng?',finish,'Vẫn lưu')
 finish()
}
// AI only receives the text displayed in the explicit send dialog.
const suggestionURL='https://kinhso-goi-y.checkin-license-server.workers.dev/v1/reading'
function offerAI(){
 if(reco)return finishVoice(offerAI)
 if(location.protocol==='file:'||!window.isSecureContext)return modal('Gợi ý AI','<p>Gợi ý AI có trên <a href="https://vaxb1910.github.io/kinh-so-web/" target="_blank" rel="noopener noreferrer">website Kính Sớ</a>. Bạn vẫn có thể tách thông tin trên máy này.</p>',btn('close','Đóng','','btn pale'))
 const field=$('raw'),before=raw
 if(!before.trim()){field.focus();return notify('Hãy đọc hoặc nhập một câu trước khi hỏi AI.')}
 const partial=field.selectionEnd>field.selectionStart
 const start=partial?field.selectionStart:0,end=partial?field.selectionEnd:before.length
 const segment=before.slice(start,end),text=segment.trim().normalize('NFC')
 if(text.length<3||!/\p{L}/u.test(text))return notify('Chọn một đoạn có họ tên để AI phân tích.')
 if(text.length>1200||new TextEncoder().encode(text).length>2400){
  return modal('Chọn đoạn ngắn hơn','<p>Bôi đen một đoạn trong ô Nội dung rồi bấm Gợi ý AI. Mỗi lượt tối đa 1.200 ký tự và 2.400 byte. Bạn vẫn có thể tách toàn bộ trên máy.</p>',btn('close','Quay lại','','btn pale')+btn('localParse','Tách trên máy','','btn primary'))
 }
 const original='<div class="aiSource">'+html(text)+'</div>'
 const cancel=btn('close','Quay lại','','btn pale')
 const local=btn('localParse','Tách trên máy','','btn pale')
 const fail=message=>modal('Gợi ý AI','<p role="alert">'+html(message)+'</p><p>Nội dung gốc vẫn được giữ nguyên. Bạn có thể tách trên máy ngay.</p>',cancel+local)
 if(!navigator.onLine)return fail('Cần kết nối mạng để dùng AI.')
 modal('Gửi đoạn này cho AI?','<p>Cloudflare Workers AI sẽ nhận phần chữ bên dưới để gợi ý cách ghi. Hãy kiểm tra thông tin riêng tư trước khi gửi.</p>'+original+
  '<p class="aiTip">Không gửi âm thanh hay sổ gia đình. Muốn gửi ít hơn, hãy quay lại và bôi đen một đoạn. Nút Tách thông tin vẫn xử lý trên máy.</p>',
  cancel+'<button type="button" id="aiSend" class="btn primary">'+ic('Sparkles')+'Gửi cho AI</button>')
 $('aiSend').onclick=async()=>{
  const d=$('modal'),controller=new AbortController()
  modal('Gợi ý AI','<p id="aiPending" role="status">Đang đọc câu và đối chiếu thông tin…</p>',btn('close','Dừng chờ','','btn pale'))
  const pending=$('aiPending'),stop=()=>controller.abort()
  d.addEventListener('close',stop,{once:true})
  const timer=setTimeout(stop,30000)
  const currentRequest=()=>d.open&&$('aiPending')===pending&&view==='entry'&&raw===before
  try{
   const response=await fetch(suggestionURL,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:controller.signal})
   const data=await response.json()
   if(!currentRequest())return
   if(!response.ok||typeof data.text!=='string'||!data.text.trim()||data.text.length>2200||!Array.isArray(data.checks)){
    return fail(({slow:'Bạn đã gửi nhiều lần. Hãy thử lại sau một phút.',daily:'Đã hết lượt AI hôm nay. Lượt mới có từ 7 giờ sáng giờ Việt Nam.',unclear:'AI chưa phân tích được câu này. Hãy thử một đoạn ngắn hơn.'})[data.code]||'AI đang tạm ngưng. Hãy thử lại sau.')
   }
   const suggestion=data.text.trim().normalize('NFC')
   const combine=value=>before.slice(0,start)+segment.match(/^\s*/)[0]+value+segment.match(/\s*$/)[0]+before.slice(end)
   reviewAI(text,suggestion,data.checks,original,combine)
  }catch{if(currentRequest())fail('Chưa nhận được phản hồi từ AI. Hãy thử lại sau.')}
  finally{clearTimeout(timer);d.removeEventListener('close',stop)}
 }
}
// Cross-check only the snippet the user approved. Never match against the family book.
function aiIdentityChecks(source,suggestion){
 const words=s=>' '+s.normalize('NFC').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()+' '
 const original=words(source),proposed=words(suggestion),checks=new Set()
 const warn=s=>checks.add(s)
 const members=s=>parseBatch(s).flatMap(h=>h.members).filter(m=>m.name)
 try{
  const before=members(source),after=members(suggestion)
  for(const m of after){
   const name=m.name.replace(/ sinh năm(?: \d{1,2})?$/iu,'').trim()
   if(!name||name.length>85)continue
   const key=words(name)
   if(!original.includes(key)){
    const same=' '+fold(original)+' '
    if(same.includes(' '+fold(key)+' '))warn('Kiểm tra dấu trong tên “'+name+'”. AI đã đổi cách viết.')
    else warn('Không tìm thấy nguyên tên “'+name+'” trong bản gốc. Hãy đối chiếu lại.')
   }
   const found=before.filter(x=>words(x.name)===key)
   if(found.length===1&&found[0].year&&m.year&&m.year!==found[0].year)
    warn(name+' có năm sinh '+found[0].year+' trong bản gốc, AI ghi '+m.year+'.')
  }
  if(before.length>after.length)warn('Bản gốc có thể có '+before.length+' người, gợi ý chỉ còn '+after.length+'. Kiểm tra người bị thiếu.')
 }catch{/* A selected fragment may contain only part of a record. */}
 for(const role of ['vợ','chồng','con trai','con gái','con dâu','con rể','người yêu','bố','mẹ']){
  const count=s=>s.split(' '+role+' ').length-1
  if(count(original)>count(proposed))warn('Gợi ý có thể thiếu quan hệ “'+role+'”. Kiểm tra lại trước khi tách.')
 }
 return [...checks]
}

function reviewAI(source,suggestion,checks,original,combine){
 const years=s=>numbers(s).match(/(?<!\d)(?:1[5-9]|20)\d{2}(?!\d)/g)||[]
 const known=years(source)
 const extra=candidate=>{
  const left=known.slice()
  return years(candidate).filter(y=>{
   const i=left.indexOf(y)
   if(i<0)return true
   left.splice(i,1);return false
  })
 }
 const warnings=aiIdentityChecks(source,suggestion).concat(checks.filter(x=>typeof x==='string').slice(0,3))
 const added=extra(suggestion)
 if(added.length)warnings.unshift('AI tự thêm năm '+added.join(', ')+'. Hãy sửa hoặc xóa năm này trước khi tách.')
 const missing=known.filter(y=>!years(suggestion).includes(y))
 if(missing.length)warnings.push('Kiểm tra lại năm có trong bản gốc nhưng thiếu ở gợi ý: '+missing.join(', ')+'.')
 if(/con (?:trai|gái)/iu.test(suggestion)&&!/con (?:trai|gái)|bé (?:trai|gái)/iu.test(source))warnings.push('Kiểm tra cách gọi con trai hoặc con gái. Nếu chưa rõ, hãy ghi “Con”.')
 const list=warnings.length?'<div class="aiChecks"><b>Cần đối chiếu</b><ul>'+warnings.map(x=>'<li>'+html(x)+'</li>').join('')+'</ul></div>':''
 modal('Có phải ý bạn là…?','<div class="aiReview"><b>Bản gốc</b>'+original+
  '<label for="aiDraft">Gợi ý của AI · Có thể sửa</label><textarea id="aiDraft" rows="5" maxlength="2200"></textarea>'+list+
  '<p class="aiTip">AI tham khảo cách viết họ tên Việt Nam. Hãy soát lại tên, quan hệ, năm sinh và địa chỉ. Tách xong bạn vẫn cần bấm Lưu hộ.</p>'+
  (warnings.length?'<label class="aiVerify"><input id="aiVerify" type="checkbox">Tôi đã kiểm tra các điểm trên</label>':'')+
  '<div role="alert" id="aiProblem"></div></div>',btn('close','Giữ bản gốc','','btn pale')+
  '<button type="button" id="aiApply" class="btn primary">Dùng và tách</button>')
 const field=$('aiDraft'),apply=$('aiApply'),verified=$('aiVerify')
 field.value=suggestion
 const refresh=()=>{
  const value=field.value.trim()
  const problem=!value?'Hãy nhập nội dung cần tách.':combine(value).length>30000?'Nội dung sau khi ghép vượt quá 30.000 ký tự.':
   added.some(y=>extra(value).includes(y))?'Hãy bỏ năm do AI tự thêm. Bạn có thể điền năm đã xác minh trong hồ sơ.':''
  $('aiProblem').textContent=problem
  apply.disabled=!!problem||!!verified&&!verified.checked
 }
 field.oninput=refresh
 if(verified)verified.onchange=refresh
 refresh()
 apply.onclick=()=>{
  const value=combine(field.value.trim()).normalize('NFC')
  try{parseBatch(value)}catch(e){$('aiProblem').textContent=e.message;return}
  $('modal').close()
  parseReading(value)
 }
}

function clarifyReading(text,questions,acceptText=applyReading){
 const cards=questions.map(({start,end,phrase,prompt,choices},i)=>{
  const before=text.slice(Math.max(0,start-54),start).split('\n').pop()
  return '<fieldset><legend>'+html(prompt)+'</legend><p>'+html(before)+'<mark>'+html(phrase)+'</mark>'+html(text.slice(end,end+18).split('\n')[0])+'</p>'+
   choices.map(([label],j)=>'<label><input type="radio" name="q'+i+'" value="'+j+'"><span>'+html(label)+'</span></label>').join('')+
   '<button type="button" class="link" data-revise="'+i+'">Tự sửa đoạn này</button></fieldset>'
 }).join('')
 modal('Có phải ý bạn là…?','<div id="readingCheck"><p>Chọn cách hiểu đúng cho từng đoạn được tô màu.</p>'+cards+'</div>',
  btn('close','Quay lại','','btn pale')+'<button type="button" class="btn primary" id="acceptReading" disabled>Xác nhận và tách</button>')
 const box=$('readingCheck'),accept=$('acceptReading')
 box.onchange=()=>{accept.disabled=box.querySelectorAll('input:checked').length!==questions.length}
 for(const b of box.querySelectorAll('[data-revise]'))b.onclick=()=>{
  const q=questions[+b.dataset.revise]
  if(text!==raw){
   remember();raw=text;$('raw').value=raw;$('voiceChoices').hidden=true;volumeUI();saveDraft();syncHistory()
  }
  $('modal').close();$('raw').focus();$('raw').setSelectionRange(q.start,q.end)
 }
 accept.onclick=()=>{
  let corrected=text
  for(let i=questions.length-1;i>=0;i--){
   const q=questions[i],choice=box.querySelector('input[name="q'+i+'"]:checked')
   if(!choice)return
   corrected=corrected.slice(0,q.start)+q.choices[+choice.value][1]+corrected.slice(q.end)
  }
  $('modal').close()
  try{acceptText(corrected)}catch(e){notify(e.message)}
 }
}
function parse(){
 if(reco)return finishVoice(parse)
 const area=$('voiceChoices')
 const review=area?.review
 if(review&&!area.hidden&&review.raw===raw){
  return clarifyReading(raw,[review.question],corrected=>parseReading(corrected.normalize('NFC')))
 }
 parseReading(raw.normalize('NFC'))
}
function parseReading(text){
 text=normalizeBirthShortcut(householdBreaks(text))
 const questions=readingQuestions(text)
 if(questions.length)return clarifyReading(text,questions)
 applyReading(text)
}
function applyReading(text){
 const next=parseBatch(text)
 const use=()=>{remember()
 raw=normalizeNames(text,next);parsedText=raw;$('voiceChoices').hidden=true
 $('raw').value=raw;volumeUI()
 batch=next;editing='';active=0;tab='members';editorDirty=true;saveDraft()
 const invalid=firstDateIssue()
 if(invalid>=0){focusDateIssue(invalid);return}
 reviewAgain();if(innerWidth<=1070||$('review').getBoundingClientRect().top<0)$('review').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});notify(batch.length===1?'Đã tách '+current().members.length+' người · '+current().addresses.filter(a=>addrText(a)).length+' địa chỉ. Hãy kiểm tra rồi lưu hộ.':'Đã tách '+batch.length+' hộ. Hãy soát lại trước khi lưu.')}
 if(editorDirty||editing)ask('Tách lại thông tin?','Thao tác này thay thế phần đang chỉnh sửa và tạo hộ mới. Các hộ đã lưu vẫn được giữ nguyên.',use,'Tách lại')
 else use()
}
// A deliberate stop still needs the browser's final result. Editing cancels the pending callback.
function finishVoice(after){
 const r=reco
 if(!r)return
 if(after)r.after=after
 if(r.stopping)return
 r.stopping=true;volumeUI()
 if(r.pcm)return r.stop()
 r.fallback=setTimeout(()=>endVoice(r,true),2500)
 try{r.stop()}catch{endVoice(r,true)}
}
function endVoice(r,timeout=false){
 if(reco!==r)return
 clearTimeout(r.fallback)
 reco=null;r.onresult=null;volumeUI();saveDraft()
 if(timeout)try{r.abort()}catch{}
 if(timeout||r.unfinished)return notify('Chưa nhận đủ câu cuối. Hãy soát ô Nội dung rồi bấm Tách thông tin.')
 if(r.after){try{r.after()}catch(e){notify(e.message)}}
 else notify('Đã dừng nghe. Kiểm tra lại nội dung vừa đọc.')
}
function stopVoice(){
 const r=reco;if(!r)return;reco=null;r.onresult=null;clearTimeout(r.fallback)
 try{r.abort?r.abort():r.stop()}catch{}
 volumeUI();saveDraft()
}
function keyboardHelp(msg){
 modal('Nhập bằng giọng nói','<p>'+html(msg)+'</p><p>Trên điện thoại, chạm ô <b>Nội dung</b> rồi bấm mic trên bàn phím. Đọc tên, năm sinh và địa chỉ. Nói “Hộ thứ hai” khi chuyển hộ.</p><p>Trên Windows, đặt con trỏ vào ô nhập và mở chức năng đọc chính tả của máy nếu có hỗ trợ tiếng Việt.</p>',btn('focusRaw','Mở ô nhập','Keyboard','btn primary'))
}
function photoReader(){
 if(reco)stopVoice()
 modal('Nhập từ ảnh','<p>Chọn ảnh rõ, chữ nằm ngang, mỗi người một dòng. Ảnh được đọc trên thiết bị. Lần đầu tải khoảng 14 MB cho chữ in. Viết tay cần tải thêm mô hình lớn (khoảng 103 MB trước nén), nên dùng Wi-Fi.</p>'+
 '<div class="ksBar">'+btn('pickPhoto','Chọn ảnh','','btn primary')+btn('takePhoto','Chụp ảnh','','btn pale')+'<input type="file" accept="image/*" id="sourcePhoto" hidden></div>'+
 '<div id="photoEdit" hidden><div class="ksBar">'+select('photoMode',[["auto","Danh sách in"],["hand","Viết tay · một dòng"],["handList","Viết tay · nhiều dòng (thử nghiệm)"],["line","Một dòng"]],"auto","Cách đọc")+'<button type="button" class="link" id="rotatePhoto">Xoay 90°</button><button type="button" class="link" id="resetCrop">Toàn ảnh</button></div>'+
 '<p>Kéo trên ảnh để khoanh vùng cần đọc. Với danh sách viết tay, chọn tối đa 10 dòng cách nhau rõ. Nếu dính dòng, khoanh riêng từng dòng. Soát lại dấu và năm sinh.</p><div class="ksPhoto"><canvas id="photoView"></canvas></div>'+
 '<div class="ksBar"><button id="readPhoto" type="button" class="btn primary">Đọc vùng đã chọn</button><label><input id="photoAppend" type="checkbox"> Nối vào kết quả trước</label></div></div>'+
 '<p role="status" id="photoStatus"></p><div id="ocrCompare" class="ksList"></div><label class="ctrl">Kiểm tra và sửa kết quả<textarea id="photoText" rows="5" maxlength="30000" placeholder="Kiểm tra dấu, năm sinh và tên. Cách hai hộ bằng một dòng trống."></textarea></label>'+
 '<label class="ksCheck"><input type="checkbox" id="splitPhoto"> Mỗi dòng là một hộ riêng</label>',
 btn('close','Đóng','','btn pale')+btn('importPhoto','Thêm vào nội dung','','btn primary'),true)
 const input=$('sourcePhoto'),status=$('photoStatus'),view=$('photoView'),read=$('readPhoto'),text=$('photoText')
 const original=document.createElement('canvas')
 let crop,point,worker,url,serial=0,watch
 const alive=()=>status.isConnected&&$('modal').open
 function stop(){
  serial++;clearTimeout(watch);worker?.terminate();worker=null
  if(url)URL.revokeObjectURL(url)
  url=null;read.disabled=false
 }
 $('modal').addEventListener('close',()=>{stop();original.width=view.width=1},{once:true})
 function draw(){
  view.width=original.width;view.height=original.height
  const ctx=view.getContext('2d')
  ctx.drawImage(original,0,0)
  if(crop){
   const {x,y,w,h}=crop
   ctx.fillStyle='#123f3566';ctx.beginPath();ctx.rect(0,0,view.width,view.height);ctx.rect(x,y,w,h);ctx.fill('evenodd')
   ctx.strokeStyle='#008464';ctx.lineWidth=Math.max(2,view.width/220);ctx.strokeRect(x,y,w,h)
  }
 }
 function coord(e){
  const b=view.getBoundingClientRect()
  return [Math.max(0,Math.min(view.width,Math.round((e.clientX-b.left)*view.width/b.width))),Math.max(0,Math.min(view.height,Math.round((e.clientY-b.top)*view.height/b.height)))]
 }
 view.onpointerdown=e=>{if(read.disabled)return;point=coord(e);view.setPointerCapture(e.pointerId)}
 view.onpointermove=e=>{
  if(!point)return
  const [x,y]=coord(e),[a,b]=point
  crop={x:Math.min(x,a),y:Math.min(y,b),w:Math.abs(x-a),h:Math.abs(y-b)}
  draw()
 }
 view.onpointerup=view.onpointercancel=()=>{point=null;if(!crop||crop.w<10||crop.h<8)crop=null;draw()}
 $('resetCrop').onclick=()=>{stop();crop=null;draw()}
 $('rotatePhoto').onclick=()=>{
  stop();crop=null;draw();original.width=view.height;original.height=view.width
  const ctx=original.getContext('2d');ctx.translate(original.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(view,0,0);draw()
 }
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return
  input.value='';stop();const token=serial
  $('photoEdit').hidden=true;status.textContent='Đang mở ảnh…'
  try{
   const img=await createImageBitmap(file,{imageOrientation:'from-image'})
   if(!alive()||serial!==token){img.close();return}
   const ratio=Math.min(1,2400/Math.max(img.width,img.height))
   original.width=Math.round(img.width*ratio);original.height=Math.round(img.height*ratio)
   const ctx=original.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,original.width,original.height)
   ctx.drawImage(img,0,0,original.width,original.height);img.close();crop=null;draw()
   $('ocrCompare').replaceChildren();$('photoEdit').hidden=false;status.textContent='Có thể đọc toàn ảnh hoặc chọn vùng.'
  }catch{if(alive())status.textContent='Không mở được ảnh. Hãy thử ảnh JPEG hoặc PNG.'}
 }
 read.onclick=async()=>{
  stop();const token=serial;read.disabled=true;status.textContent='Đang nạp bộ nhận dạng trên thiết bị…'
  $('ocrCompare').replaceChildren()
  const fail=message=>{if(alive()&&serial===token){status.textContent=message;stop()}}
  watch=setTimeout(()=>fail('Đọc ảnh quá lâu. Thử chọn vùng nhỏ hơn.'),300000)
  try{
   const mode=$('photoMode').value,hand=mode==='hand'||mode==='handList'
   const lines=photoLines(original,crop,mode==='handList'?'auto':mode)
   if(hand&&lines.length>10)throw Error('Hãy khoanh tối đa 10 dòng viết tay mỗi lượt.')
   if(!window.ksWorkerCode)await script('libs.js?v=2.10.0')
   if(hand&&alive()&&serial===token){
    status.textContent='Đang nạp VietOCR cho chữ viết tay. Lần đầu có thể mất vài phút…'
    await Promise.all([script('encoder.js?v=2.10.0'),script('decoder.js?v=2.10.0')])
   }
   if(!alive()||serial!==token)return
   url=URL.createObjectURL(new Blob([window.ksWorkerCode],{type:'text/javascript'}))
   worker=new Worker(url)
   worker.onerror=()=>fail('Thiết bị không khởi động được bộ đọc. Hãy thử Chrome hoặc Edge mới.')
   worker.onmessage=({data})=>{
    if(!alive()||serial!==token)return
    if(data.error)return fail('Chưa đọc được ảnh. '+data.error)
    if(data.done){status.textContent='Đã đọc '+data.done+' / '+lines.length+' dòng…';return}
    const found=data.lines.map(x=>!x.text&&x.other?.text?{...x.other,score:0}:x)
    if(!found.some(x=>x.text))return fail('Chưa nhận ra chữ. Khoanh vùng sát một dòng và thử lại.')
    const low=found.map((r,i)=>r.score<.85?i+1:0).filter(Boolean)
    const before=$('photoAppend').checked?text.value.trim():''
    const offset=before?before.split('\n').length:0
    const result=found.map(r=>r.text||'[Chưa đọc được]').join('\n')
    const combined=(before?before+'\n':'')+result
    if(combined.length>30000)return fail('Tổng nội dung vượt 30.000 ký tự. Hãy nhập phần trước rồi thử lại.')
    text.value=combined
    status.textContent='Đã xử lý '+found.length+' dòng. '+(low.length?'Soát kỹ dòng '+low.join(', ')+'. ':'')+'Kiểm tra từng tên và năm trước khi nhập.'
    found.forEach((r,i)=>{
     if(!hand&&r.score>=.85&&r.text)return
     const card=document.createElement('div'),preview=document.createElement('canvas'),source=lines[i]
     preview.width=source.width;preview.height=source.height;preview.getContext('2d').putImageData(source,0,0)
     preview.setAttribute('aria-label','Ảnh dòng '+(i+1))
     card.append(preview)
     const alt=r.other?.text,years=v=>(v.match(/\d{4}/g)||[]).join(', ')
     const warn=alt&&years(alt)!==years(r.text)
     const note=document.createElement('small')
     note.textContent='Dòng '+(offset+i+1)+' · '+(warn?'Hai cách đọc khác nhau về năm. Kiểm tra trực tiếp trên ảnh.':!r.text?'Chưa nhận dạng được. Hãy nhập lại dòng này.':'Đối chiếu trước khi nhập.')
     if(warn)note.className='ksWarn'
     card.append(note)
     let previous=r.text||'[Chưa đọc được]'
     for(const option of [...new Set([r.text,alt].filter(Boolean))]){
      const b=document.createElement('button')
      b.type='button';b.className='btn outline'
      b.textContent=(option===r.text?(hand?'Bản đọc đầu':'Chữ in'):'Đối chiếu')+' · '+option
      b.onclick=()=>{
       const content=text.value.split('\n'),at=offset+i
       if(content[at]!==previous||content.length!==offset+found.length){
        status.textContent='Nội dung đã được sửa. Hãy kiểm tra và chọn phần cần thay trực tiếp trong ô kết quả.'
        return
       }
       content[at]=previous=option;text.value=content.join('\n')
       for(const button of card.querySelectorAll('button'))button.setAttribute('aria-pressed',String(b===button))
       note.textContent='Đã chọn cách đọc cho dòng '+(at+1)+'. Hãy kiểm tra lại.'
      }
      card.append(b)
     }
     $('ocrCompare').append(card)
    })
    $('photoAppend').checked=true
    stop();($('ocrCompare').childElementCount?$('ocrCompare'):text).scrollIntoView({block:'nearest'})
   }
   if(hand){
    status.textContent='Đang nhận dạng '+lines.length+' dòng viết tay…'
    const rows=lines.map(line=>{
     if(mode==='hand'){
      let extra=null
      try{extra=photoLines(original,crop,'line')[0]}catch{}
      if(!extra||extra.width<80)return {image:line,extra}
      line=extra
     }
     const c=document.createElement('canvas')
     c.width=line.width;c.height=line.height;c.getContext('2d').putImageData(line,0,0)
     return {image:photoLines(c,null,'hand')[0],extra:line}
    })
    worker.postMessage({rows,encoder:window.ksencoder,decoder:window.ksdecoder})
   }else worker.postMessage(lines)
  }catch(e){fail(e.message)}
 }
}
function photoLines(canvas,box,mode){
 const {x,y,w,h}=box||{x:0,y:0,w:canvas.width,h:canvas.height}
 if(mode==='hand'){
  if(w/h<1.6)throw Error('Hãy kéo để chọn một dòng viết tay nằm ngang, gồm cả dấu.')
  const tmp=document.createElement('canvas')
  tmp.width=Math.min(1024,Math.max(32,Math.round(32*w/h)));tmp.height=32
  const g=tmp.getContext('2d')
  g.drawImage(canvas,x,y,w,h,0,0,tmp.width,32)
  return [g.getImageData(0,0,tmp.width,32)]
 }
 const src=canvas.getContext('2d').getImageData(x,y,w,h).data
 const bins=new Uint32Array(256),gray=new Uint8Array(w*h)
 for(let i=0;i<gray.length;i++){gray[i]=(src[4*i]*3+src[4*i+1]*6+src[4*i+2])/10;bins[gray[i]]++}
 let total=0,ink=0,sum=0,best=0,cut=145
 for(let i=0;i<256;i++)total+=i*bins[i]
 for(let i=0;i<255;i++){
  ink+=bins[i];sum+=i*bins[i]
  if(!ink||ink===gray.length)continue
  const variance=(sum*gray.length-ink*total)**2/(ink*(gray.length-ink))
  if(variance>best){best=variance;cut=i}
 }
 cut=Math.min(208,cut+12)
 const rows=[],gap=Math.max(2,Math.min(10,Math.round(w/200)))
 for(let r=0;r<h;r++){
  let n=0,l=w,right=0
  for(let c=0;c<w;c++)if(gray[r*w+c]<cut){n++;l=Math.min(c,l);right=c}
  if(n<Math.max(2,w*.002)||n>w*.93)continue
  const last=rows.at(-1)
  if(!last||mode==='auto'&&r-last.b>gap)rows.push({t:r,b:r,l,right})
  else{last.b=r;last.l=Math.min(last.l,l);last.right=Math.max(last.right,right)}
 }
 const valid=rows.filter(a=>a.b-a.t>=4&&a.right-a.l>=6)
 if(!valid.length)throw Error('Không thấy dòng chữ rõ. Chọn lại vùng có chữ đậm trên nền sáng.')
 if(valid.length>60)throw Error('Có hơn 60 dòng. Hãy chia ảnh thành các vùng nhỏ hơn.')
 return valid.map(a=>{
  const height=a.b-a.t+1,pad=Math.max(2,Math.round(height*.12))
  const temp=document.createElement('canvas')
  temp.width=Math.max(12,Math.min(1280,Math.round(48*(a.right-a.l+1+2*pad)/(height+2*pad))));temp.height=48
  const ctx=temp.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,temp.width,48)
  ctx.drawImage(canvas,x+a.l-pad,y+a.t-pad,a.right-a.l+1+2*pad,height+2*pad,0,0,temp.width,48)
  const line=ctx.getImageData(0,0,temp.width,48)
  return line
 })
}

function dictated(text,final=true,continuing=false){
 let words=householdBreaks(text).replace(/\s*(?:sang hộ mới|chuyển hộ|hết hộ|cách một dòng)\s*/gi,'\n\n').replace(/[ \t]*(?:xuống dòng|sang dòng mới)[ \t]*/gi,'\n').replace(/[ \t]*dấu phẩy[ \t]*/gi,', ').replace(/[ \t]*chấm phẩy[ \t]*/gi,'; ').replace(/[ \t]*dấu hai chấm[ \t]*/gi,': ')
 if(!continuing)words=words.trimStart()
 if(!final)return words
 const converted=numbers(words)
 try{return normalizeNames(converted,parseBatch(converted))}catch{return converted}
}
function voice(){
 if(reco)return finishVoice()
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Recognition||!window.isSecureContext)return keyboardHelp('Trình duyệt hoặc kết nối hiện tại không cho dùng mic trực tiếp.')
 remember();syncHistory();$('voiceChoices').hidden=true
 const r=new Recognition(),before=raw.trim(),prefix=before?before+(/\n[ \t]*\n[ \t]*$/.test(raw)?'\n\n':' '):''
 r.lang='vi-VN';r.interimResults=true;r.continuous=true;r.maxAlternatives=3
 r.onresult=e=>{if(reco!==r)return
  const chunks=Array.from(e.results,s=>s[0].transcript.trim())
  const latest=e.results[e.results.length-1]
  if(!latest||!latest.length)return
  r.unfinished=!latest.isFinal
  const phrase=v=>{
   const segment=dictated([...chunks.slice(0,-1),v].join(' '),latest.isFinal,!!before)
   return ((segment.startsWith('\n\n')?before:prefix)+segment).slice(0,30000)
  }
  const variants=new Map()
  // Compare fully normalized sentences while keeping different Vietnamese tones distinct.
  for(const alt of Array.from(latest)){
   const v=alt.transcript.trim(),value=phrase(v)
   const key=value.toLowerCase().replace(/[ \t]+/g,' ').trimStart()
   if(!variants.has(key))variants.set(key,{value,label:latest.isFinal?dictated(v):v})
  }
  const choices=Array.from(variants.values())
  raw=choices[0].value;$('raw').value=raw;volumeUI();saveDraft()
  const area=$('voiceChoices')
  area.hidden=!(latest.isFinal&&(choices.length>1||latest[0].confidence>0&&latest[0].confidence<.8))
  area.review=null;area.textContent=''
  if(!area.hidden){
   const disputed=new Set(choices.map(c=>(c.value.match(/\d{4}/g)||[]).join(','))).size>1
   // A year may straddle two speech segments. Show more context if the last segment changed.
   const last=raw.length-choices[0].label.length
   const start=last>=prefix.length&&choices.every(c=>raw.slice(0,last)+c.label===c.value)?last:before.length
   const options=choices.map(c=>c.value.slice(start))
   if(choices.length>1&&(disputed||latest[0].confidence<.8))area.review={raw,question:{
    start,end:raw.length,phrase:raw.slice(start),prompt:'Mic nghe được nhiều cách. Bạn chọn câu nào?',
    choices:options.map(v=>[v.trim()||'Chuyển sang hộ mới',v])
   }}
   area.textContent=disputed?'Có phải bạn muốn nói năm khác? Chọn câu đúng.':choices.length>1?'Có phải ý bạn là…? Chọn câu đúng.':'Mic nghe chưa rõ. Hãy kiểm tra câu này.'
   for(const [i,choice] of choices.entries()){
    const button=document.createElement('button')
    button.type='button';button.className='link';button.textContent=options[i].trim()||'Chuyển sang hộ mới'
    button.onclick=()=>{stopVoice();remember();raw=choice.value;$('raw').value=raw;area.hidden=true;saveDraft();volumeUI();syncHistory()}
    area.append(button)
   }
  }
  if(raw.length>=30000){stopVoice();notify('Đã đạt giới hạn 30.000 ký tự.')}
 }
 r.onerror=e=>{if(reco!==r)return;stopVoice()
  if(e.error==='not-allowed'||e.error==='service-not-allowed')keyboardHelp('Trình duyệt chưa cho phép dùng mic. Kiểm tra quyền mic hoặc dùng bàn phím.')
  else keyboardHelp(e.error==='no-speech'?'Chưa nghe thấy giọng nói. Hãy thử lại.':'Chưa kết nối được dịch vụ nhận dạng tiếng Việt. Nội dung đã nhập được giữ lại.')
 }
 r.onend=()=>endVoice(r)
 try{reco=r;r.start();volumeUI()}catch{reco=null;volumeUI();keyboardHelp('Không khởi động được mic.')}
}
function importList(rows,extra={}){
 let keys=new Set(db.map(keyOf)),skip=0
 pendingExtras={words:[],favorites:[]}
 const known=retrieve('kinhso.words.v1',[])
 if(Array.isArray(extra.words))for(const w of extra.words){
  if(typeof w?.name==='string'&&w.name.length<=120&&typeof w.han==='string'&&/^\p{Script=Han}{1,50}$/u.test(w.han)&&!known.some(x=>x.name===w.name&&x.han===w.han))pendingExtras.words.push({name:w.name,han:w.han})
 }
 if(Array.isArray(extra.favorites))pendingExtras.favorites=extra.favorites.filter(n=>!favorites.has(n)&&forms.some(f=>f.n===n))
 pending=rows.filter(h=>{const key=keyOf(h)
  if(!h.members[0]?.name||keys.has(key)){skip++;return false}keys.add(key);return true})
 const d=extra.draft
 const hasDraft=d&&typeof d.raw==='string'&&d.raw.length<=30000&&Array.isArray(d.batch)&&d.batch.length>0&&d.batch.length<=10
 const allowDraft=hasDraft&&!editing&&!editorDirty&&!raw.trim()
 if(allowDraft)pendingExtras.draft={raw:d.raw,parsed:d.parsed===true,batch:d.batch.map(h=>{
  const row=safeImport(h)
  if(!row.members.length)row.members=[{role:'Chủ hộ'}]
  row.checked=h.checked!==false
  return row
 })}
 const draftInfo=!hasDraft?'':allowDraft?'<label class="ksCheck"><input type="checkbox" id="restoreDraft">Khôi phục bản nháp để tiếp tục nhập</label>':'<p>Tệp có bản nháp. Hãy lưu xong phần đang nhập rồi mở lại tệp để khôi phục bản nháp.</p>'
 modal('Kiểm tra dữ liệu nhập',draftInfo+'<p><strong>'+pending.length+' hộ mới</strong> · '+pendingExtras.words.length+' từ mới · '+pendingExtras.favorites.length+' mẫu yêu thích mới / Bỏ qua '+skip+' hộ trùng hoặc thiếu tên.</p><p>So trùng theo tên chủ hộ, năm sinh và địa chỉ. Không ghi đè hộ đã lưu.</p>'+pending.slice(0,12).map(h=>'<p>'+html(nameOf(h))+' / '+html(h.members[0].name)+' / '+h.members.length+' người</p>').join('')+(pending.length>12?'<p>Và '+(pending.length-12)+' hộ khác.</p>':''),btn('close','Hủy','','btn pale')+btn('acceptImport','Nhập '+pending.length+' hộ','Check','btn primary','',!pending.length&&!pendingExtras.words.length&&!pendingExtras.favorites.length&&!allowDraft))
 if(allowDraft&&!pending.length&&!pendingExtras.words.length&&!pendingExtras.favorites.length){
  const restore=$('restoreDraft'),accept=$('modal').querySelector('[data-act=acceptImport]')
  accept.textContent='Khôi phục bản nháp';accept.disabled=true;restore.onchange=()=>{accept.disabled=!restore.checked}
 }
}
function safeImport(h){
 const obj=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>/^[a-zA-Z]+$/.test(k)&&['string','number','boolean'].includes(typeof v)).map(([k,v])=>[k,typeof v==='boolean'?v:String(v).slice(0,30000)]))
 let x=household()
 for(const k of ['label','group','source','notes','offeringsNote','sutrasNote'])x[k]=String(h[k]||'').slice(0,30000)
 for(const k of ['members','departed','addresses','ancestors','offerings','sutras'])x[k]=(h[k]||[]).map(obj)
 if(!x.addresses.length)x.addresses=[{}]
 x.requests=Array.isArray(h.requests)?h.requests.filter(v=>typeof v==='string').slice(0,10):[]
 x.progress=stateOf(h);x.updated=Number(h.updated)||Date.now()
 x.ceremony=obj(h.ceremony)
 if(x.ceremony.place)x.ceremony.place=ceremonyPlace(x.ceremony.place)
 return x
}
$('importFile').onchange=async e=>{
 let file=e.target.files[0];e.target.value=''
 if(!file)return
 try{
  modal('Đang đọc tệp','<p>Đang kiểm tra dữ liệu trên thiết bị…</p>')
  if(file.size>50000000)throw Error('Tệp vượt 50 MB.')
  if(/\.xlsx$/i.test(file.name)){const rows=await readWorkbook(file);if($('modal').open)importList(rows)}
  else{let o=JSON.parse(await file.text());if(o.format!=='kinhso-1'||!Array.isArray(o.households))throw Error('Chọn đúng bản sao lưu Kính Sớ.');importList(o.households.map(safeImport),o)}
 }catch(e){$('modal').close();notify('Không đọc được tệp. '+e.message)}
}

const GUIDE_EXAMPLE='Nguyễn Văn Minh sinh năm 1990, vợ Trần Thị Lan sinh năm 1991. Nhà ở số 7, ngõ 12, đường Hoa Sen, Hà Nội.'
function guide(){
 const demo=!raw.trim()&&!editorDirty&&!editing&&!reco
 const steps=[
  ['Nhập cả hộ trong một đoạn','Gõ, dán, nhấn mic hoặc chọn <b>Nhập từ ảnh</b>. Thử câu sau.'],
  ['Bấm Tách thông tin','Ví dụ trên cho <b>1 hộ, 2 người và 1 địa chỉ</b>. Mỗi người nằm trên một dòng trong Gia quyến. Kiểm tra họ tên, giới tính, năm sinh và Hán Nôm. Bấm <b>Sửa</b> cạnh địa chỉ để chỉnh lại.'],
  ['Lưu hộ hoặc viết sớ ngay','Bấm <b>Lưu và chọn mẫu</b> để viết tiếp. Nếu chỉ muốn cất hồ sơ, bấm <b>Lưu hộ</b>. Lần sau vào <b>Sổ gia đình</b> và bấm <b>Viết sớ</b> cạnh tên hộ. Trong <b>Mẫu sớ</b>, chọn <b>Phân trang</b> hoặc <b>Cuộn liên tục</b> để xem thêm mẫu.'],
  ['Chọn mẫu, xem và in','Tìm tên mẫu, ví dụ <b>Thổ Công</b>. Bấm <b>Viết sớ</b> dưới mẫu phù hợp. Bổ sung ngày âm, giờ và nơi cúng nếu được hỏi. Soát bản đã điền rồi chọn <b>Tải PDF</b> hoặc <b>In sớ</b>. Chọn đúng khổ giấy và tỷ lệ 100%.']
 ]
 const topics=[
  ['Địa chỉ bị tách thành tên người','Đặt “nhà ở” hoặc “địa chỉ” ngay trước số nhà. Ví dụ “nhà ở số 7 ngách 12 trên 45, đường Hoa Sen, Hà Nội”. Kiểm tra lại cách ghi 12/45. Sau khi sửa Nội dung, bấm Tách thông tin lần nữa. Việc tách lại thay thế các ô đã sửa trong bản nháp.'],
  ['Tôi muốn nhập từng ô','Để trống Nội dung. Gõ tên chủ hộ ở Gia quyến, chọn Thêm thành viên rồi mở Địa chỉ. Các mục Gia tiên, Chính tiến, Tiến mã và Tụng kinh chỉ điền khi cần. Trong Hán Nôm, kiểm tra chữ gợi ý và bổ sung cả tên nếu có tiếng chưa tra được.'],
  ['Nhập nhiều hộ hoặc nhiều mẫu','Mỗi hộ cách nhau một dòng trống hoặc nói “hộ tiếp theo”. Tối đa 10 hộ mỗi lượt nhập. Trong Sổ gia đình, đánh dấu các hộ, bấm Chọn mẫu sớ, tích các mẫu rồi bấm Lập lô. Soát từng lô theo khổ giấy.'],
  ['Khi web hỏi “Có phải ý bạn là…?”','Ví dụ, “sinh năm 06” cần xác nhận năm đầy đủ. Chọn một phương án cho từng đoạn, rồi bấm <b>Xác nhận và tách</b>. Nếu đều sai, chọn <b>Tự sửa đoạn này</b>. Nút Tách thông tin phân tích văn bản trên thiết bị.'],
  ['Gợi ý AI có gửi dữ liệu đi không?','Chỉ khi bạn bấm <b>Gửi cho AI</b>, đoạn chữ đã xem trước mới được gửi tới Cloudflare Workers AI. Bạn có thể bôi đen một đoạn để gửi riêng. So sánh, sửa lại rồi chọn <b>Dùng và tách</b> hoặc <b>Giữ bản gốc</b>. AI cần mạng và có giới hạn lượt dùng trên website.'],
  ['Chọn micro trên website','<b>Mic thường</b> có thể gửi âm thanh qua mạng. Để nhận giọng ngay trên máy, chọn <b>Zipformer 30M</b> hoặc <b>Zipformer 150M</b> và tải qua Wi-Fi. Tải <b>Gipformer 68M</b> một lần để dùng cả bản gốc và bản <b>Gipformer Beam</b>. Bản Beam ưu tiên họ tên, năm sinh và địa chỉ. Chọn <b>Gipformer Beam</b>, bật <b>So sánh 2 bản Gipformer</b> và đọc một lần để đối chiếu. 30M được ưu tiên khi đã cài. Zipformer và Gipformer chỉ dùng phi thương mại.'],
  ['So sánh giọng đọc','Tải ít nhất hai gói. Chọn mic chạy trước, bật <b>So sánh cùng bản ghi</b>. Nếu đã cài ba gói trở lên, dùng <b>Chọn mic</b> để bỏ bớt những gói không muốn thử. Nhấn mic, đọc tối đa 30 giây rồi dừng. Máy sẽ chạy lần lượt. Bấm <b>Dùng bản này</b> để thêm kết quả vào ô Nội dung. Đóng bảng để giữ nguyên nội dung cũ.'],
  ['Đọc từ ảnh và giọng nói','Chọn ảnh, khoanh vùng rồi bấm Đọc vùng đã chọn. Soát tên, dấu và năm sinh trước khi bấm Thêm vào nội dung. Chỉ chọn Mỗi dòng là một hộ riêng nếu các dòng thuộc các hộ khác nhau. Có thể nói “dấu phẩy” hoặc “xuống dòng”. Giọng nói có thể dùng mạng của nhà cung cấp trình duyệt.'],
  ['Ngày lễ, gia tiên và Excel','Trong Thông tin cúng, chọn ngày dương để đổi sang âm lịch hoặc điền ngày âm và kiểm tra tháng nhuận. Ví dụ “Gia tiên ông Nguyễn Văn An, mất ngày 12/3/1990”. Để tải Excel, bấm vào ảnh mẫu rồi chọn Tải sổ Excel. Excel dùng từ điển riêng.'],
  ['Dùng chung với nhóm','Lưu hộ cá nhân trước. Vào Nhóm để tạo sổ hoặc tham gia bằng mã mời. Chủ sổ tạo đợt lễ. Người nhập chọn hộ gửi soát, người soát duyệt, bàn in nhận lô. Chỉ xác nhận đã in hoặc đã giao khi đã kiểm tra thực tế. Giữ kín mã cá nhân.'],
  ['Sao lưu và dùng khi mất mạng','Sổ cá nhân nằm trên thiết bị. Mở Dữ liệu → Sao lưu sổ và bản nháp. Sổ nhóm sao lưu riêng trong Quản lý nhóm. Trên website, chọn Dữ liệu → Cài đặt và ngoại tuyến rồi tải gói in khi còn mạng. Cần kết nối để duyệt và nhận lô nhóm.']
 ]
 const content=steps.map(([title,body],i)=>'<section><span>'+(i+1)+'</span><div><h3>'+title+'</h3><p>'+body+'</p>'+(i===0?'<blockquote>'+GUIDE_EXAMPLE+'</blockquote>':'')+'</div></section>').join('')+topics.map(([title,body])=>'<details><summary>'+title+'</summary><p>'+body+'</p></details>').join('')
 modal('Cách dùng Kính Sớ · '+document.querySelector('meta[name=application-version]').content,'<div class="quickGuide">'+content+'</div>',btn('close','Đóng','','btn pale')+btn('tryGuide',demo?'Thử ví dụ':'Về nhập nhanh','Mic','btn primary'))
}
function phone(){
 const url=location.origin+location.pathname
 modal("Dùng trên điện thoại",'<div class="qr">'+qrcodeSvg(url)+'</div><p>Quét mã bằng camera để mở Kính Sớ trên điện thoại.</p><p>Mã này chỉ mở trang web. Để chuyển hồ sơ, chọn <b>Sao lưu sổ và bản nháp</b> trên máy đang dùng, rồi chọn <b>Nhập hộ từ tệp</b> trên máy mới. Cất tệp sao lưu ở nơi riêng tư.</p>',btn("close","Đã hiểu","Check","btn primary"))
}
function qrcodeSvg(s){const q=qrcode(0,'M');q.addData(s);q.make();return q.createSvgTag({cellSize:5,margin:12,scalable:true})}
const checks={place:'Nơi cúng',day:'Ngày âm lịch',month:'Tháng âm lịch',year:'Năm âm lịch',hour:'Giờ cúng'}
const correct=(k,v)=>!!v&&({place:()=>!!clean(v),day:()=>/^\d{1,2}$/.test(v)&&+v>0&&+v<=30,month:()=>/^\d{1,2}$/.test(v)&&+v>0&&+v<=12,year:()=>/^(19|20)\d\d$/.test(v),hour:()=>!!normalizeHour(v)})[k]()
function validDateParts(c){return ['year','month','day'].every(k=>correct(k,c[k]))}
function missingFields(list){return Object.keys(checks).filter(k=>list.some(h=>!correct(k,h.ceremony[k])))}
function ceremonyPrompt(selected,key,keys,direct){
 const dates=selected.map(h=>h.ceremony)
 const choices={place:lists.EV.slice(1),hour:hourList,day:[]}
 const c=['place','year','month','day','hour'].filter(k=>keys.includes(k)).map(k=>{
  const input=choices[k]?'<select id="extra-'+k+'">'+options(['',...choices[k]],'')+'</select>':
   '<input id="extra-'+k+'" inputmode="numeric" maxlength="'+(k==='year'?4:2)+'" placeholder="'+(k==='year'?'Ví dụ 2026':'1 đến 12')+'">'
  return '<label class="ctrl"><span>'+checks[k]+'</span>'+input+'</label>'
 }).join('')
 const fullDate=['day','month','year'].every(k=>keys.includes(k)&&selected.every(h=>!correct(k,h.ceremony[k])))
 modal('Bổ sung thông tin cúng','<p>Phần bổ sung chỉ dùng cho những ô còn thiếu hoặc chưa hợp lệ trong lần lập sớ này. Số hộ đã chọn là '+selected.length+' hộ.</p>' + (fullDate?dateTool(true):'')+'<div class="extra">'+c+'</div>'+(!fullDate&&keys.includes('month')?'<label class="ksCheck"><input type="checkbox" id="extraLeap"> Tháng bổ sung là tháng nhuận</label>':'')+'<p class="dateProblem" role="alert" id="issue"></p>',btn('close','Hủy','','btn pale')+btn((direct?'prove:':'finish:')+key,direct?'Xem sớ':'Tải sổ Excel',direct?'':'FileDown','btn primary'))
 const update=()=>refreshExtraDates(dates)
 for(const el of $('modal').querySelectorAll('#extra-year,#extra-month,#extra-day,#extraLeap'))el.addEventListener('input',update)
 update()
}
function refreshExtraDates(dates){
 const day=$('extra-day'),leap=$('extraLeap'),line=$('issue')
 const button=$('modal').querySelector('.modalFoot .primary')
 const values=dates.map(c=>{
  const copy={...c}
  for(const key of ['year','month','day'])if(!correct(key,c[key]))copy[key]=$('extra-'+key)?.value.trim()||''
  if(!correct('month',c.month))copy.leap=!!leap?.checked
  if(!copy.year||!copy.month)copy.day=''
  return copy
 })
 const affected=values.filter((c,i)=>!correct('day',dates[i].day))
 const months=values.filter((c,i)=>!correct('month',dates[i].month))
 if(leap)leap.disabled=!leap.checked&&!months.every(c=>lunarChoices(c).canLeap)
 const limit=affected.length?Math.min(...affected.map(c=>lunarChoices(c).days)):0
 if(day){
  setLunarDays(day,limit,day.value)
  day.setAttribute('aria-describedby',line.id)
 }
 const error=values.map(lunarIssue).find(Boolean)
 line.textContent=error?.message||(day&&limit?'Chọn ngày từ 1 đến '+limit+'.':'')
 for(const key of ['year','month','day']){
  const el=$('extra-'+key)
  if(el)el.setAttribute('aria-invalid',String(error?.path==='ceremony.'+key))
 }
 button.disabled=!!error||!!(day&&!day.value)
}
async function action(a,b){
 const h=current(),j=Number(b)
 switch(a){
 case 'fillHan':{
  tab='han';reviewAgain()
  document.querySelector('[data-path="members.'+j+'.han"]')?.focus()
  break
 }
 case 'fixFamily':{
  const fix=oldFamilyFix(h)
  if(!fix){reviewAgain();notify('Thông tin đã thay đổi. Hãy kiểm tra lại gia quyến.');break}
  remember();h.members=fix.members;h.addresses=fix.addresses
  editorDirty=true;saveDraft();reviewAgain();syncHistory()
  notify('Đã sửa bản nháp. Kiểm tra lại rồi lưu hộ.');break
 }
 case 'fixDate':focusDateIssue(j);break
 case 'convert':convertDate(b==='extra');break
 case 'fixOutput':openOutputIssue(outputIssues[j]);break
 case 'resetFilters':statusFilter=dayFilter=recordGroup=term='';page=0;render();break
 case 'chooseAll':matchingRecords().forEach(h=>marked.add(h.id));listResults();break
 case 'personal':wordBook();break
 case 'applyWord':{
  const [index,word]=b.split(',')
  remember();current().members[index].han=decodeURIComponent(word);editorDirty=true;saveDraft();reviewAgain();break}
 case 'saveWord':{
  const name=clean($('wordName').value),han=$('wordHan').value.replace(/\s/g,'')
  if(!name||!/^\p{Script=Han}{1,50}$/u.test(han)){$('wordError').textContent='Nhập tên và từ 1 đến 50 chữ Hán Nôm.';break}
  const words=retrieve('kinhso.words.v1',[])
  if(words.some(w=>w.name===name&&w.han===han)){$('wordError').textContent='Đã có từ này.';break}
  if(persist('kinhso.words.v1',[{name,han},...words]))wordBook()
  break}
 case 'forgetWord':{
  const words=retrieve('kinhso.words.v1',[])
  ask('Xóa từ đã lưu?',words[j].name+' · '+words[j].han,()=>{words.splice(j,1);persist('kinhso.words.v1',words);wordBook()},'Xóa');break}
 case 'clearForms':basket.clear();jobs=[];render();$('query').value=term;break
 case 'queue':if(jobs.length)showJobs();else buildJobs();break
 case 'returnJobs':showJobs();break
 case 'runJob':activeJob=jobs[j];await action('proof','batch');break
 case 'history':viewLog();break
 case 'suggest':term=decodeURIComponent(b);$('query').value=term;page=0;listResults();break
 case 'fav':{
  const next=new Set(favorites)
  if(next.has(b))next.delete(b);else next.add(b)
  if(persist(favKey,[...next])){
   favorites=next
   if(onlyFav){if(!continuous)page=0;listResults()}
   else{
    const item=document.querySelector('[data-act="fav:'+CSS.escape(b)+'"]')
    if(item)item.textContent=favorites.has(b)?'★ Bỏ thích':'☆ Yêu thích'
    document.querySelector('[data-act="onlyFav"]').textContent='★ Yêu thích ('+favorites.size+')'
   }
  }
  break}
 case 'onlyFav':onlyFav=!onlyFav;page=0;term='';filter='';render();break
 case 'photo':photoReader();break
 case 'pickPhoto':case 'takePhoto':{
  const input=$('sourcePhoto')
  if(a==='takePhoto')input.setAttribute('capture','environment');else input.removeAttribute('capture')
  input.click();break}
 case 'importPhoto':{
  let value=$('photoText').value.trim()
  if(value.includes('[Chưa đọc được]')){$('photoStatus').textContent='Hãy sửa hoặc bỏ dòng chưa đọc được trước khi nhập.';return}
  if(!value){$('photoStatus').textContent='Chưa có nội dung để thêm.';break}
  if($('splitPhoto').checked)value=value.split(/\n+/).map(v=>v.trim()).filter(Boolean).join('\n\n')
  try{value=normalizeNames(value,parseBatch(value))}catch{}
  const next=(raw.trim()?raw.trim()+'\n\n':'')+value
  if(next.length>30000){$('photoStatus').textContent='Vượt 30.000 ký tự. Hãy chia thành các lượt nhỏ.';break}
  remember();raw=next;$('raw').value=raw;$('modal').close();volumeUI();syncHistory();saveDraft();$('raw').focus();break}
 case 'menu':dataMenu();break
 case 'offline':window.KSOffline?.open();break
 case 'help':case 'guide':guide();break
 case 'tryGuide':{
  $('modal').close()
  if(view!=='entry')go('entry')
  if(!raw.trim()&&!editing&&!editorDirty&&!reco){remember();raw=GUIDE_EXAMPLE;$('raw').value=raw;saveDraft();syncHistory();volumeUI()}
  $('raw').focus();break
 }
 case 'phone':phone();break
 case 'go':go(b);break
 case 'close':$('modal').close();break
 case 'confirm':$('modal').close();confirmAction?.();break
 case 'new':case 'edit':{
  const edit=()=>begin(db.find(h=>h.id===b))
  if(editorDirty||raw.trim()||editing)ask('Mở hồ sơ khác?','Nội dung nháp chưa lưu sẽ được thay thế.',edit);else edit()
  break}
 case 'example':{
  let fill=()=>{remember();$('voiceChoices').hidden=true;raw=SAMPLE;$('raw').value=raw;saveDraft();syncHistory();volumeUI()}
  if(reco)stopVoice()
  if(raw.trim()&&raw!==SAMPLE)ask('Dùng ví dụ?','Thay đoạn văn bản đang nhập bằng ví dụ hai hộ.',fill);else fill()
  break}
 case 'clear':if(reco)stopVoice();$('voiceChoices').hidden=true;remember();raw='';$('raw').value='';volumeUI();saveDraft();syncHistory();$('raw').focus();break
 case 'ai':offerAI();break
 case 'localParse':$('modal').close();parse();break
 case 'parse':parse();break
 case 'micMode':await window.KSMic.select(b);break
 case 'downloadVoice':await window.KSMic.install();break
 case 'mic':
  if(reco?.pcm){if(reco.stopping||reco.starting)stopVoice();else finishVoice();break}
  if(!reco&&window.KSMic&&window.KSMic.mode!=='browser'){await window.KSMic.start();break}
  if(!reco&&!retrieve('speechOK',false)&&window.isSecureContext&&(window.SpeechRecognition||window.webkitSpeechRecognition))ask('Nhận giọng nói tiếng Việt','Dịch vụ nhận dạng của trình duyệt có thể gửi âm thanh lên mạng. Bạn cũng có thể gõ hoặc dán nội dung.',()=>{persist('speechOK',true);voice()},'Bắt đầu nghe');else voice();break

 case 'focusRaw':$('modal').close();$('raw').focus();break
 case 'save':commit();break
 case 'savePrint':commit(true);break
 case 'reviewRaw':parse();break
 case 'show':active=j;reviewAgain();break
 case 'showAddress':tab='addresses';reviewAgain();break
 case 'tab':tab=b;reviewAgain();break
 case 'add':case 'remove':case 'head':{
  const list=h[tab],cap={members:50,addresses:3,departed:4,ancestors:50,offerings:30,sutras:10}[tab]
  if(a==='add'&&list.length>=cap)return notify('Sổ gốc cho phép tối đa '+cap+' dòng ở mục này.')
  let update=()=>{
   remember();editorDirty=true
   if(a==='remove'){list.splice(j,1);if(!list.length&&['members','addresses'].includes(tab))list.push({})}
   if(a==='head'){let p=list.splice(j,1)[0];list[0].role='';list.unshift(p)}
   if(a==='add')list.push({})
   if(tab==='members')list[0].role='Chủ hộ'
   saveDraft();reviewAgain()
   if(a==='add'){let inputs=$('fields').querySelectorAll('input[data-path]');Array.from(inputs).find(v=>v.dataset.path.startsWith(tab+'.'+(list.length-1)+'.'))?.focus()}
  }
  if(a==='remove'&&Object.values(list[j]).some(v=>v&&v!=='Chủ hộ'))ask('Xóa dòng này?','Bạn có thể hoàn tác trước khi lưu.',update,'Xóa dòng');else update()
  break}
 case 'undo':restore(undo,redo);break
 case 'redo':restore(redo,undo);break
 case 'deselect':marked.clear();listResults();break
 case 'delete':ask('Xóa hộ gia đình?','Xóa '+nameOf(db.find(h=>h.id===b))+' khỏi trình duyệt này. Tệp Excel cũ vẫn giữ nguyên.',()=>{const next=db.filter(x=>x.id!==b);if(persist(dbKey,next)){db=next;marked.delete(b);page=0;nav();listResults()}},'Xóa hộ');break
 case 'compose':marked=new Set([b]);go('templates');break
 case 'selectHouse':$('modal').close();go('records');break
 case 'galleryMode':changeGalleryMode(b);break
 case 'moreTemplates':showMore?.();break
 case 'topTemplates':window.scrollTo(0,0);document.querySelector('.galleryModes [aria-pressed=true]')?.focus({preventScroll:true});break
 case 'prev':case 'next':page+=a==='prev'?-1:1;listResults();window.scrollTo(0,0);break
 case 'preview':await preview(b);break
 case 'write':await action('proof',b);break
 case 'copy':{
  let txt=decodeURIComponent(b)
  try{await navigator.clipboard.writeText(txt);notify('Đã sao chép '+txt)}catch{modal('Sao chép chữ','<input id="toCopy" readonly value="'+html(txt)+'">');$('toCopy').select()}
  break}
 case 'proof':case 'prove':case 'export':case 'finish':{
  const direct=a==='proof'||a==='prove'
  const job=b==='batch'?activeJob:null
  let selected=job?job.houses:db.filter(x=>marked.has(x.id))
  if(!selected.length||!job&&selected.length>10){$('modal').close();return notify('Với trên 10 hộ, tích chọn mẫu rồi bấm Lập lô.')}
  const f=forms.find(v=>v.n===b)
  const missing=missingFields(selected)
  if((a==='export'||a==='proof')&&selected.some(h=>validDateParts(h.ceremony)&&lunarIssue(h.ceremony)))return reviewOutput(selected,()=>{})
  if((a==='export'||a==='proof')&&missing.length)return ceremonyPrompt(selected,b,missing,direct)
  selected=structuredClone(selected)
  const leap=!!$('extraLeap')?.checked
  for(const k of missing){
   const v=$('extra-'+k).value.trim()
   if(!correct(k,v)){$('issue').textContent='Kiểm tra lại '+checks[k].toLowerCase()+'.';$('extra-'+k).focus();return}
   selected.forEach(h=>{if(!correct(k,h.ceremony[k])){h.ceremony[k]=v;if(k==='month')h.ceremony.leap=leap}})
  }
  for(const item of selected){item.ceremony.hour=normalizeHour(item.ceremony.hour)}
  await reviewOutput(selected,async()=>{
  if(direct)return SoPrint.open(job?job.forms:f,selected,job)
  modal('Đang tạo sổ Excel','<p>Đang ghi '+selected.length+' hộ vào bản sao mới của '+html(f.f)+'…</p>')
  try{
   const blob=await makeWorkbook(selected,f)
   download(blob,'KinhSo-'+f.s.replace(/[^\p{L}\d-]/gu,'_')+'-'+Date.now()+'.xlsx')
   if($('modal').open)$('modal').close();notify('Đã tạo sổ mới. Mở trong Excel để tính và in.')
  }catch(e){modal('Chưa tạo được tệp','<p>'+html(e.message)+'</p>')}
  });break}
 case 'backup':{
  $('modal').close()
  const data=personalSnapshot()
  if(!data.households.length&&!data.draft&&!data.words.length&&!data.favorites.length)return notify('Chưa có dữ liệu cá nhân để sao lưu.')
  const json=JSON.stringify(data)
  download(new Blob([json],{type:'application/json'}),'KinhSo-RiengTu-'+Date.now()+'.json')
  window.KSOffline?.markBackup(json);persist('kinhso.backup.local',Date.now())
  if(view==='records')render();notify('Hãy kiểm tra tệp đã tải và cất ở nơi riêng tư.');break}
 case 'import':if(reco)stopVoice();document.body.classList.remove('menuOpen');modal('Nhập từ tệp','<p>Chọn bản sao sổ Excel đã khôi phục (.xlsx) hoặc tệp sao lưu của web (.json).</p><p>Với Excel, web đọc gia quyến, địa chỉ chính, thông tin cúng, chính tiến và gia tiên từ DANH SACH. Kiểm tra lại dữ liệu sau khi nhập. Tiến mã và tụng kinh cũng được nhập. Giữ sổ gốc để đối chiếu.</p><p>Tệp chỉ được đọc trên thiết bị này.</p>',btn('close','Đóng','','btn pale')+btn('chooseFile','Chọn tệp','FolderOpen','btn primary'));break
 case 'chooseFile':$('importFile').click();break
 case 'acceptImport':{let next=pending.concat(db);if(!persist(dbKey,next))break;db=next;pending=[];
 if(pendingExtras.words.length&&!persist('kinhso.words.v1',retrieve('kinhso.words.v1',[]).concat(pendingExtras.words)))break
 if(pendingExtras.favorites.length){const merged=new Set([...favorites,...pendingExtras.favorites]);if(!persist(favKey,[...merged]))break;favorites=merged}
 if($('restoreDraft')?.checked&&pendingExtras.draft&&!editing&&!editorDirty&&!raw.trim()){
  const d=pendingExtras.draft
  if(!persist(draftKey,{batch:d.batch,raw:d.raw,editing:'',dirty:true,parsed:d.parsed}))break
  batch=d.batch;raw=d.raw;parsedText=d.parsed?raw:'';active=0;tab='members';editorDirty=true;undo=[];redo=[]
  $('modal').close();go('entry');notify('Đã khôi phục bản nháp. Kiểm tra trước khi lưu hộ.');break
 }
 $('modal').close();go('records');notify('Đã nhập xong. Kiểm tra từng hộ trước khi in.');break}
 }
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-act]')
 if(target&&!target.disabled){let [a,b]=target.dataset.act.split(':');action(a,b).catch(err=>notify(err.message))}
})
$('overlay').onclick=()=>document.body.classList.remove('menuOpen')
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('menuOpen')})
document.addEventListener('focusin',e=>{if(e.target.dataset.path)e.target.dataset.fresh='1'})
document.addEventListener('input',e=>{
 const t=e.target,p=t.dataset.path
 if($('moonResult')&&(t.id==='solarDate'||p&&/^ceremony\.(day|month|year)$/.test(p)||/^(extra-(day|month|year)|leapMonth|extraLeap)$/.test(t.id)))$('moonResult').textContent=''
 if(t.id==='wordSearch')showWords()
 if(t.id==='raw'){if(reco)stopVoice();$('voiceChoices').hidden=true;raw=t.value;saveDraft();volumeUI()}
 if(p){
  if(t.dataset.fresh){remember();delete t.dataset.fresh;syncHistory()}
  let keys=p.split('.'),last=keys.pop(),obj=keys.reduce((o,k)=>o[k],current());obj[last]=t.value
  if(keys[0]==='members'){
   const i=keys[1]
   if(last==='name'&&obj.han){delete obj.han;notify('Đã đổi tên. Hãy xác nhận lại chữ Hán Nôm.')}
   if($('age'+i)){$('age'+i).innerHTML=age(obj);$('han'+i).innerHTML=hanLine(obj,i)}
   if(last==='gender')obj.guessed=false
   if(last==='name')updateNext()
  }
  editorDirty=true;saveDraft()
  if(/^ceremony\.(day|month|year)$/.test(p))refreshLunarIssue()
 }
 if(t.id==='query'){term=t.value;page=0;listResults()}
})
document.addEventListener('change',e=>{
 let t=e.target
 if(t.dataset.form){
  if(t.checked)basket.add(t.dataset.form);else basket.delete(t.dataset.form)
  jobs=[];$('queueBar').outerHTML=queueBar()
 }
 if(t.dataset.progress)setProgress(new Set([t.dataset.progress]),t.value)
 if(t.id==='setMany'&&t.value){
  const ids=new Set(marked),state=t.value
  t.value='';ask('Cập nhật tiến độ?',ids.size+' hộ đã chọn, kể cả hộ ngoài bộ lọc, sẽ chuyển sang “'+state+'”.',()=>setProgress(ids,state),'Cập nhật')
 }
 if(t.id==='stateFilter'||t.id==='dayFilter'){
  if(t.id==='stateFilter')statusFilter=t.value;else dayFilter=t.value
  page=0;listResults()
 }
 if(t.id==='leapMonth'){remember();current().ceremony.leap=t.checked;editorDirty=true;saveDraft();syncHistory();refreshLunarIssue()}
 if(t.dataset.pick!==undefined||t.id==='batchAll'){
  if(t.id==='batchAll')batch.forEach(h=>h.checked=t.checked);else batch[+t.dataset.pick].checked=t.checked
  reviewAgain();saveDraft()
 }
 if(t.dataset.mark){

  if(t.checked)marked.add(t.dataset.mark);else marked.delete(t.dataset.mark);listResults()
 }
 if(t.id==='groupSelect'||t.id==='cat'||t.id==='book'){
  if(t.id==='groupSelect')recordGroup=t.value
  if(t.id==='cat')cat=t.value
  if(t.id==='book')filter=t.value
  page=0;listResults()
 }
})
function scrollSave(){let el=document.querySelector('.editor');if(el)el.classList.toggle('ready',el.getBoundingClientRect().top<innerHeight*.40)}
window.addEventListener('scroll',scrollSave,{passive:true});
let pendingExtras={words:[],favorites:[]}
const basket=new Set(),states=['Chờ in','Đã in','Đã nhận','Thiếu thông tin']
let statusFilter='',dayFilter='',jobs=[],activeJob=null
const stateOf=h=>states.includes(h.progress)?h.progress:states[0]
const localDay=t=>new Date(t).toLocaleDateString('sv-SE')
function progressTools(){
 return '<div class="ksBar">'+select('stateFilter',[['','Mọi trạng thái'],...states.map(s=>[s,s])],statusFilter,'Lọc tiến độ')+'<label>Ngày cập nhật <input type="date" id="dayFilter" value="'+html(dayFilter)+'"></label>'+btn('resetFilters','Xóa lọc','','link')+btn('history','Lịch sử in và PDF','','btn pale')+'</div>'
}
function progressRow(h){
 const count=retrieve(logKey,[]).filter(r=>r.house===h.id&&r.kind==='Tạo PDF').length
 return '<div class="ksState"><select data-progress="'+html(h.id)+'" aria-label="Tiến độ '+html(nameOf(h))+'">'+options(states,stateOf(h))+'</select><small>'+count+' trang PDF trong lịch sử</small></div>'
}
function setProgress(ids,state){
 if(!states.includes(state)||!ids.size)return
 const next=db.map(h=>ids.has(h.id)?{...h,progress:state,updated:Date.now()}:h)
 if(persist(dbKey,next)){db=next;page=0;listResults();notify('Đã cập nhật '+ids.size+' hộ.')}
}
function selectionBar(list){
 const summary=states.map(s=>s+' '+list.filter(h=>stateOf(h)===s).length).join(' · ')
 return '<div class="ksSummary"><small>'+summary+'</small><div class="ksBar">'+btn('chooseAll','Chọn cả '+list.length+' hộ đang lọc','','link','',!list.length)+(marked.size?select('setMany',[['','Cập nhật '+marked.size+' hộ'],...states.map(s=>[s,s])],'','Đổi tiến độ các hộ đã chọn'):'')+'</div></div>'
}
function queueBar(){
 if(!basket.size)return '<div id="queueBar" hidden></div>'
 return '<div class="ksBar" id="queueBar">'+btn('queue',(jobs.length?'Xem lô · ':'Lập lô · ')+basket.size+' mẫu × '+marked.size+' hộ','','btn primary','',!basket.size||!marked.size)+(basket.size?btn('clearForms','Bỏ chọn mẫu','','link'):'')+'</div>'
}
function buildJobs(){
 const selected=db.filter(h=>marked.has(h.id))
 const chosen=[...basket].map(n=>forms.find(f=>f.n===n)).filter(Boolean)
 if(!chosen.length||!selected.length)return notify('Chọn ít nhất một hộ và một mẫu.')
 jobs=[]
 for(const paper of new Set(chosen.map(f=>f.paper))){
  const list=chosen.filter(f=>f.paper===paper)
  for(let i=0;i<list.length;i+=20){
   const part=list.slice(i,i+20),step=Math.max(1,Math.floor(20/part.length))
   for(let j=0;j<selected.length;j+=step)jobs.push({forms:part,houses:selected.slice(j,j+step),paper})
  }
 }
 if($('queueBar'))$('queueBar').outerHTML=queueBar()
 showJobs()
}
function showJobs(){
 modal('Lập sớ theo lô','<p>Mỗi hộ một trang cho từng mẫu. Các phần được chia theo khổ giấy, tối đa 20 trang mỗi phần. Kiểm tra trước khi in.</p><div class="ksList">'+jobs.map((j,i)=>'<div><strong>Phần '+(i+1)+' · '+j.paper+' · '+(j.forms.length*j.houses.length)+' trang</strong><p>'+html(j.forms.map(f=>f.t+' ('+f.n+')').join(', '))+'</p><p>'+html(j.houses.map(nameOf).join(', '))+'</p>'+btn('runJob:'+i,j.done?'Xem lại · '+j.done:'Xem sớ và in','','btn pale')+'</div>').join('')+'</div>',btn('close','Đóng','','btn pale'))
}
function savedWords(){
 const words=retrieve('kinhso.words.v1',[]).slice()
 const seen=new Set(words.map(w=>JSON.stringify([w.name,w.han])))
 for(const h of db)for(const m of h.members)if(m.name&&m.han){
  const key=JSON.stringify([m.name,m.han])
  if(!seen.has(key)){seen.add(key);words.push({name:m.name,han:m.han,source:true})}
 }
 return words
}
function memoryField(m,i,words){
 if(!m.name)return ''
 const matches=[...new Set(words.filter(w=>clean(w.name).toLowerCase()===clean(m.name).toLowerCase()).map(w=>w.han))]
 return '<div class="full">'+field('members.'+i+'.han',m.name+' · '+(toHan(m.name).includes('□')?nameReading(m.name):'Gợi ý '+toHan(m.name)),'Nhập chữ đã xác nhận',null,false,true)+(matches.length?'<div class="ksBar">Đã lưu '+matches.map(w=>btn('applyWord:'+i+','+encodeURIComponent(w),html(w),'','btn pale')).join('')+'</div>':'')+'</div>'
}
function wordBook(){
 modal('Từ điển cá nhân','<p>Họ tên đã xác nhận được gợi ý lại từ hồ sơ. Thêm tên hoặc địa danh để tra cứu và sao chép. Từ đã lưu không tự thay chữ trên sớ.</p><div class="ksBar"><input id="wordName" maxlength="120" placeholder="Tên hoặc địa danh" aria-label="Tên hoặc địa danh"><input id="wordHan" maxlength="100" placeholder="Chữ Hán Nôm" aria-label="Chữ Hán Nôm">'+btn('saveWord','Thêm từ','','btn primary')+'</div><p id="wordError" role="alert"></p><input id="wordSearch" placeholder="Tìm từ đã lưu" aria-label="Tìm từ đã lưu"><div class="ksList" id="personalList"></div>',btn('close','Đóng','','btn pale'))
 showWords()
}
function showWords(){
 const q=fold($('wordSearch').value)
 $('personalList').innerHTML=savedWords().map((w,i)=>fold(w.name+' '+w.han).includes(q)?'<div class="ksBar"><strong>'+html(w.name)+'</strong><b class="han">'+html(w.han)+'</b>'+btn('copy:'+encodeURIComponent(w.han),'Sao chép','','link')+(w.source?'<small>Từ hồ sơ</small>':btn('forgetWord:'+i,'Xóa','','muted'))+'</div>':'').join('')||'<p>Chưa có từ phù hợp.</p>'
}

const favKey='kinhso.favorites.v1',logKey='kinhso.print.v1'
let favorites=new Set(retrieve(favKey,[])),onlyFav=false
function logOutput(pages,selected,kind){
 const time=Date.now()
 const items=pages.map(p=>({time,house:selected[p.i].id,form:p.form.n,kind}))
 if(!persist(logKey,items.concat(retrieve(logKey,[])).slice(0,2000)))return
}
function viewLog(){
 const logs=retrieve(logKey,[]),byId=new Map(db.map(h=>[h.id,nameOf(h)]))
 modal('Lịch sử in và PDF','<p>Lưu tối đa 2.000 lượt gần nhất trên trình duyệt này. Mở hộp thoại in chưa xác nhận đã in giấy.</p><div class="ksList">'+(logs.length?logs.map(r=>'<div><strong>'+html(byId.get(r.house)||'Hộ đã xóa')+'</strong> · '+html(r.form)+'<br><small>'+new Date(r.time).toLocaleString('vi-VN')+' · '+html(r.kind)+'</small></div>').join(''):'Chưa có lượt in hoặc tải PDF.')+'</div>',btn('close','Đóng','','btn pale'))
}
function dateTool(extra=false){
 const id=extra?'extraLeap':'leapMonth'
 const checked=!extra&&current().ceremony.leap
 return '<div class="dateTools"><div class="dateRow"><label class="solarField" for="solarDate"><span>Ngày dương lịch</span><input lang="vi" type="date" id="solarDate" min="1900-01-31" max="2099-12-31"></label>'+
  btn('convert:'+(extra?'extra':'edit'),'Đổi sang âm lịch','','btn pale')+
  '<label class="leapField"><input type="checkbox" id="'+id+'" '+(checked?'checked':'')+'>Tháng nhuận</label></div><div id="moonResult" role="status"></div>'+
  (extra?'':'<p id="dateHint"></p><p class="dateProblem" id="dateProblem" role="status"></p>')+'</div>'
}
function convertDate(extra){
 const solar=$('solarDate').value,c=solarToLunar(solar)
 if(!c){$('moonResult').textContent='Chọn ngày từ 31/01/1900 đến 31/12/2099.';return}
 if(extra){
  $('extra-year').value=c.year
  $('extra-month').value=c.month
  $('extraLeap').checked=c.leap
  $('extra-month').dispatchEvent(new Event('input'))
  $('extra-day').value=c.day
  $('extra-day').dispatchEvent(new Event('input'))
 }else{
  remember();Object.assign(current().ceremony,c);editorDirty=true;saveDraft();reviewAgain();syncHistory()
  $('solarDate').value=solar
 }
 $('moonResult').textContent='Âm lịch '+[c.day,c.month,c.year].join('/')+(c.leap?' · Tháng nhuận, cần soát lại mẫu trước khi in.':'')
}
function lunarIssue(c){
 const {day,month,year,leap}=c
 const entered=day&&month&&year?'Bạn đã nhập '+[day,month,year].join('/')+' âm lịch'+(leap?' (tháng nhuận)':'')+'. ':''
 if(year&&!/^(19|20)\d{2}$/.test(year))return {path:'ceremony.year',message:entered+'Nhập năm từ 1900 đến 2099.'}
 if(month&&(!/^\d{1,2}$/.test(month)||+month<1||+month>12))return {path:'ceremony.month',message:entered+'Chọn tháng từ 1 đến 12.'}
 if(!year||!month){
  if(!day&&!leap)return null
  return {path:year?'ceremony.month':'ceremony.year',message:'Chọn năm và tháng âm lịch để kiểm tra ngày cúng.'}
 }
 const months=moonYear(+year)
 const current=months.find(m=>m.month===+month&&m.leap===!!leap)
 if(!current){
  const extra=months.find(m=>m.leap)
  const reason=extra?'Năm '+year+' chỉ có tháng '+extra.month+' nhuận.':'Năm '+year+' không có tháng nhuận.'
  return {path:'leapMonth',message:entered+reason+' Nếu cúng tháng thường, bỏ dấu chọn “Tháng nhuận” hoặc chọn lại tháng cúng.'}
 }
 if(day&&(!/^\d{1,2}$/.test(day)||+day<1||+day>current.days)){
  return {path:'ceremony.day',message:entered+'Tháng '+month+(leap?' nhuận':'')+' năm '+year+' có '+current.days+' ngày. Chọn ngày từ 1 đến '+current.days+' hoặc đổi từ ngày dương lịch.'}
 }
 return null
}
function lunarChoices(c){
 const months=correct('year',c.year)&&correct('month',c.month)?moonYear(+c.year).filter(m=>m.month===+c.month):[]
 const days=months.find(m=>m.leap===!!c.leap)?.days||0
 return {days,canLeap:months.some(m=>m.leap)}
}
function setLunarDays(day,days,value){
 const choices=Array.from({length:days},(_,i)=>String(i+1))
 const old=value&&!choices.includes(value)
 day.innerHTML='<option value="">'+(days?'Chọn ngày':'Chọn năm và tháng trước')+'</option>'+
  options(choices,value)+(old?'<option selected disabled value="'+html(value)+'">'+html(value)+' · Cần sửa</option>':'')
 day.disabled=!days&&!old
}
function updateLunarControls(c,day,leap,line){
 const {days,canLeap}=lunarChoices(c)
 const issue=lunarIssue(c)
 if(leap){
  leap.disabled=!canLeap&&!leap.checked
  leap.setAttribute('aria-invalid',String(issue?.path==='leapMonth'))
  leap.setAttribute('aria-describedby',line.id)
 }
 if(day){
  const value=String(c.day||'').replace(/^0(?=\d$)/,'')
  setLunarDays(day,days,value)
  day.setAttribute('aria-invalid',String(issue?.path==='ceremony.day'))
  day.setAttribute('aria-describedby',line.id)
 }
 line.textContent=issue?.message||''
 return issue
}
function refreshLunarIssue(){
 const line=$('dateProblem')
 if(!line)return
 const c=current().ceremony
 const day=document.querySelector('[data-path="ceremony.day"]')
 const issue=updateLunarControls(c,day,$('leapMonth'),line)
 for(const key of ['year','month']){
  const el=document.querySelector('[data-path="ceremony.'+key+'"]')
  el.setAttribute('aria-invalid',String(issue?.path===el.dataset.path))
  el.setAttribute('aria-describedby',line.id)
 }
 const {days,canLeap}=lunarChoices(c)
 $('dateHint').textContent=issue?'':days?'Tháng này có '+days+' ngày. '+(canLeap?'Có tháng nhuận.':'Chỉ có tháng thường.'):'Chọn năm và tháng âm lịch để xem các ngày hợp lệ.'
 updateNext()
}
function firstDateIssue(){
 return batch.findIndex(h=>h.checked&&lunarIssue(h.ceremony))
}
function focusDateIssue(index){
 active=index
 tab='ceremony'
 reviewAgain()
 const path=lunarIssue(current().ceremony)?.path
 const target=path==='leapMonth'?$('leapMonth'):document.querySelector('[data-path="'+path+'"]')
 target?.focus({preventScroll:true})
 target?.scrollIntoView({block:'center'})
}

const outputFieldLabels={leapMonth:'Tháng nhuận',...Object.fromEntries(Object.entries(checks).map(([key,label])=>['ceremony.'+key,label]))}
const outputSections={ceremony:'Thông tin cúng',members:'Gia quyến',han:'Hán Nôm',addresses:'Địa chỉ',departed:'Chính tiến',ancestors:'Gia tiên',offerings:'Tiến mã',sutras:'Tụng kinh'}
function inspectOutput(list){
 const errors=[],warnings=[]
 for(const h of list){
  const c=h.ceremony, bad=validate(h), date=lunarIssue(c)
  const add=(list,section,message,path)=>list.push({id:h.id,name:nameOf(h),section,message,path})
  if(date)add(errors,'ceremony',date.message,date.path)
  if(bad&&!(date&&bad.includes('ngày, tháng và năm cúng'))){
   const section=bad.startsWith('Tiến mã')?'offerings':bad.startsWith('Tụng kinh')?'sutras':bad.startsWith('Chữ Hán')?'han':bad.includes('cúng')?'ceremony':h.departed.some(x=>!x.name)?'departed':h.ancestors.some(x=>!x.name)?'ancestors':'members'
   add(errors,section,bad)
  }else if(!bad&&!date&&!validMoon(c)){
   const key=['day','month','year'].find(key=>!c[key])||'day'
   add(errors,'ceremony','Kiểm tra '+checks[key].toLowerCase()+' hoặc dùng ngày dương lịch để đổi.','ceremony.'+key)
  }
  if(c.leap&&!date&&validMoon(c))add(warnings,'ceremony','Tháng nhuận. Mẫu sớ gốc có thể hiển thị số tháng mà không ghi chữ “nhuận”. Soát bản sớ trước khi in.','leapMonth')
  const detail=h.addresses.findIndex(a=>(a.detail||'').split(/[,;\n]+/).filter(v=>v.trim()).length>10)
  if(detail>=0)add(errors,'addresses','Địa chỉ '+(detail+1)+' có hơn 10 phần chi tiết. Gộp các phần ngắn để còn tối đa 10.','addresses.'+detail+'.detail')
  if(!addrText(h.addresses[0]))add(warnings,'addresses','Chưa có địa chỉ.')
  const missing=h.members.filter(m=>!m.year||+m.year>+c.year).map(m=>m.name)
  if(missing.length)add(warnings,'members','Cần soát năm sinh của '+missing.join(', ')+'.')
  const unknown=h.members.filter(m=>!m.han&&toHan(m.name).includes('□')).map(m=>m.name)
  if(unknown.length)add(warnings,'han','Chưa tra đủ chữ Hán Nôm cho '+unknown.join(', ')+'.')
 }
 return {errors,warnings}
}
function screening(list){
 const {errors,warnings}=inspectOutput(list)
 const describe=issues=>issues.map(issue=>issue.name+' — '+issue.message)
 return {errors:describe(errors),warnings:describe(warnings)}
}
let outputIssues=[]
function openOutputIssue(issue){
 if(!issue)return
 const saved=db.find(h=>h.id===issue.id)
 if(!saved)return notify('Hộ này không còn trong sổ gia đình.')
 const open=()=>{
  $('modal').close()
  if(editing!==saved.id || view!=='entry')begin(saved)
  tab=issue.section
  reviewAgain()
  const target=issue.path==='leapMonth'?$('leapMonth'):issue.path?document.querySelector('[data-path="'+issue.path+'"]'):null
  if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'center'})}
  else $('review').scrollIntoView({block:'start'})
 }
 if((editorDirty||raw.trim())&&(editing!==saved.id||view!=='entry'))ask('Mở hộ cần sửa?','Nội dung nháp chưa lưu sẽ được thay thế.',open,'Mở hộ')
 else open()
}
function reviewOutput(list,run){
 const {errors,warnings}=inspectOutput(list)
 if(!errors.length&&!warnings.length)return run()
 outputIssues=errors.length?errors:warnings
 const message='<p>'+ (errors.length?'Mở đúng mục của từng hộ, sửa thông tin rồi lưu hộ trước khi lập lại sớ.':'Kiểm tra các mục dưới đây trước khi in hoặc tải sớ.')+'</p><ul class="outputIssues">'+
  outputIssues.map((issue,i)=>'<li><strong>'+html(issue.name)+' · '+outputSections[issue.section]+'</strong><p>'+html(issue.message)+'</p>'+
   (db.some(h=>h.id===issue.id)?btn('fixOutput:'+i,errors.length&&outputFieldLabels[issue.path]?'Sửa '+outputFieldLabels[issue.path].toLowerCase():'Mở '+outputSections[issue.section].toLowerCase(),'','btn pale'):'')+'</li>').join('')+'</ul>'
 confirmAction=()=>Promise.resolve(run()).catch(e=>notify(e.message))
 modal(errors.length?'Cần sửa trước khi lập sớ':'Soát thông tin trước khi xuất',message,btn('close','Quay lại','','btn pale')+(errors.length?'':btn('confirm','Đã soát, tiếp tục','','btn primary')))
}

function templateTools(){
 const requests=[...new Set(db.filter(h=>marked.has(h.id)).flatMap(h=>h.requests||[]))]
 const modes='<div class="galleryModes" role="group" aria-label="Cách xem mẫu sớ">'+
  '<button type="button" data-act="galleryMode:pages" aria-pressed="'+!continuous+'">Phân trang</button>'+
  '<button type="button" data-act="galleryMode:scroll" aria-pressed="'+continuous+'">Cuộn liên tục</button></div>'
 return '<div class="ksBar">'+btn('onlyFav',onlyFav?'Hiện tất cả':'★ Yêu thích ('+favorites.size+')','','btn pale')+requests.map(t=>btn('suggest:'+encodeURIComponent(t),'Tìm '+html(t),'','btn outline')).join('')+modes+'</div>'
}

render()
if(location.hash==='#dien-thoai'&&window.LAN)phone()



;(()=>{
const micPacks=["zip","zip150","zip68"],version="2.10.0",packs={"zip":["sherpa-onnx-wasm-web.js","sherpa-onnx-wasm-web.wasm","sherpa-onnx-asr.js","zip30/decoder.onnx","zip30/encoder.int8.onnx","zip30/joiner.int8.onnx","zip30/tokens.txt"],"zip150":["sherpa-onnx-wasm-web.js","sherpa-onnx-wasm-web.wasm","sherpa-onnx-asr.js","zip150/decoder.onnx","zip150/encoder.int8.onnx","zip150/joiner.int8.onnx","zip150/tokens.txt"],"zip68":["sherpa-onnx-wasm-web.js","sherpa-onnx-wasm-web.wasm","sherpa-onnx-asr.js","zip68/decoder.onnx","zip68/encoder.int8.onnx","zip68/joiner.int8.onnx","zip68/tokens.txt"],"core":["zip-worker.js","gip-context.js","mic-pcm.js","index.html","manifest.webmanifest","app-192.png","app-512.png","kinh-so.css","kinh-so.js","danh-muc.js"],"print":["so-khai.woff2","so-nom.woff2","model-Qu.js","model-Nh.js","model-So.js"],"preview":["xem.js"],"excel":["mau-Qu.js","mau-Nh.js","mau-So.js"],"ocr":["libs.js"],"hand":["encoder.js","decoder.js"]};
// Shared by the installed web app and the separate update page.
const UpdateSafety=(()=>{
 const key='kinhso.export.v1'
 function stored(){
  const read=(k,fallback)=>JSON.parse(localStorage.getItem(k)??JSON.stringify(fallback))
  const households=read('kinhso.ho.v1',[]),words=read('kinhso.words.v1',[]),favorites=read('kinhso.favorites.v1',[])
  const draft=read('kinhso.nhap.v1',null)
  if(![households,words,favorites].every(Array.isArray)||draft&&(!Array.isArray(draft.batch)||typeof draft.raw!=='string'||draft.batch.some(h=>!h||!Array.isArray(h.members))))throw Error()
  const data={format:'kinhso-1',households,words,favorites}
  if(draft&&(draft.raw.trim()||draft.dirty||draft.editing))data.draft={
   batch:draft.batch,raw:draft.raw,editing:draft.editing||'',dirty:!!draft.dirty,parsed:draft.parsed??(!draft.raw.trim()||draft.batch.some(h=>h.source))
  }
  return data
 }
 async function digest(json){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(json))
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
 }
 async function markBackup(json){
  try{localStorage.setItem(key,JSON.stringify({time:Date.now(),hash:await digest(json)}))}catch{}
 }
 function show(root,{live,blocked=false,back,proceed}){
  let saved,problem=blocked
  try{saved=stored()}catch{problem=true}
  const data=live||saved
  const json=JSON.stringify(data)
  if(live&&JSON.stringify(saved)!==json)problem=true
  const draft=data?.draft,count=data?.households.length||0
  const hasData=!!(count||draft||data?.favorites.length||data?.words.length)
  if(!problem&&!hasData)return proceed()
  root.innerHTML='<div class="updateCheck">'+
   '<div class="updateAlert" role="alert"><strong id="updateHeading"></strong><p id="updateDetail"></p></div>'+
   '<p id="updateBackupState" role="status"></p>'+
   (hasData?'<button type="button" id="updateBackup">Tải bản sao lưu'+(draft?' gồm cả bản nháp':'')+'</button>'+
    '<small>Tệp riêng tư gồm sổ cá nhân, từ điển và mẫu yêu thích. Sao lưu sổ nhóm riêng trong Quản lý nhóm.</small>':'')+
   '<button type="button" id="updateBack">Quay lại Kính Sớ</button>'+
   (!problem?'<label><input type="checkbox" id="updateAck"><span>Tôi đã kiểm tra dữ liệu và muốn tải lại trang.</span></label>'+
    '<button type="button" id="updateProceed" disabled>Tiếp tục cập nhật</button>':'')+'</div>'
  const get=id=>root.querySelector('#'+id)
  const status=get('updateBackupState'),heading=get('updateHeading')
  const n=draft?.batch.filter(h=>h.members?.some(m=>m.name)).length||0
  heading.textContent=problem?'Chưa thể cập nhật an toàn':draft?(n?'Bạn còn '+n+' hộ trong bản nháp':'Bạn còn nội dung chưa lưu'):'Kiểm tra bản sao lưu trước khi cập nhật'
  get('updateDetail').textContent=problem?'Không xác nhận được dữ liệu đã lưu trên thiết bị. Hãy kiểm tra dung lượng, quyền lưu trữ và các thẻ Kính Sớ khác trước khi tải lại.':
   'Sổ cá nhân có '+count+' hộ đã lưu. '+(draft?'Bản nháp chưa được ghi vào sổ. ':'')+
   'Cập nhật không xóa sổ hoặc bản nháp. Nếu trình duyệt xóa dữ liệu mà bạn chưa sao lưu, bạn có thể mất toàn bộ sổ cá nhân.'
  status.textContent=hasData?'Chưa xác nhận được bản sao lưu mới nhất.':'Hãy quay lại kiểm tra dữ liệu.'
  let downloaded=false
  if(hasData){
   digest(json).then(hash=>{
    const last=JSON.parse(localStorage.getItem(key))
    if(!downloaded&&last?.hash===hash)status.textContent='Đã yêu cầu tải bản sao của dữ liệu này lúc '+new Date(last.time).toLocaleString('vi-VN')+'. Hãy kiểm tra tệp đã tải.'
   }).catch(()=>{})
   get('updateBackup').onclick=()=>{
    try{
     const a=document.createElement('a')
     a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}))
     a.download='KinhSo-RiengTu-'+Date.now()+'.json'
     document.body.append(a);a.click();a.remove()
     setTimeout(()=>URL.revokeObjectURL(a.href),60000)
     downloaded=true;markBackup(json)
     status.textContent='Đã yêu cầu tải tệp. Kiểm tra thư mục tải xuống trước khi tiếp tục.'
     try{localStorage.setItem('kinhso.backup.local',String(Date.now()))}catch{}
    }catch{status.textContent='Chưa tải được tệp. Hãy quay lại và kiểm tra quyền tải xuống.'}
   }
  }
  get('updateBack').onclick=back
  if(problem)return
  const ack=get('updateAck'),next=get('updateProceed')
  ack.onchange=()=>{next.disabled=!ack.checked}
  next.onclick=()=>{
   if(!ack.checked||next.disabled)return
   try{
    if(JSON.stringify(stored())!==json)throw Error()
   }catch{
    ack.checked=false;ack.disabled=next.disabled=true
    get('updateBackup').disabled=true
    status.textContent='Dữ liệu đã thay đổi hoặc không còn đọc được. Quay lại kiểm tra rồi cập nhật lại.'
    return
   }
   next.disabled=ack.disabled=true
   proceed()
  }
 }
 return {show,markBackup}
})()

;const sizes={"zip":51,"zip150":174,"zip68":90,"print":16,"preview":16,"excel":35,"ocr":14,"hand":103},modelSizes={"zip":34,"zip150":158,"zip68":74};
// Included only in the HTTPS and localhost web build.
const Offline=(()=>{
 const supported=window.isSecureContext&&'serviceWorker' in navigator
 let reg,offer,message='',active='',refresh=false
 let runtimeSaved=false
 const sizeLabel=id=>((runtimeSaved&&modelSizes[id])||sizes[id])+' MB'
 const complete=state=>micPacks.filter(id=>state[id]===packs[id].length)
 const labels={zip:'Zipformer 30M',zip150:'Zipformer 150M',zip68:'Gipformer 68M và Beam',print:'In sớ và tải PDF',preview:'Ảnh xem trước 750 mẫu',excel:'Xuất sổ Excel',ocr:'Đọc chữ in',hand:'Bộ đọc chữ viết tay'}
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e})
 window.addEventListener('appinstalled',()=>{offer=null;notify('Đã cài Kính Sớ.')})
 function send(worker,op,pack){
  return new Promise((resolve,reject)=>{
   const c=new MessageChannel()
   const timer=setTimeout(()=>{c.port1.close();reject(Error('Chưa nhận được phản hồi. Hãy thử lại.'))},micPacks.includes(pack)?1200000:300000)
   c.port1.onmessage=({data})=>{
    if(data.progress){if($('ksDownload'))$('ksDownload').textContent='Đang xử lý '+data.progress;return}
    clearTimeout(timer);c.port1.close()
    if(data.more)return resolve(send(worker,op,pack))
    if(data.state)runtimeSaved=complete(data.state).length>0
    if(data.error)reject(Error(data.error));else resolve(data)
   }
   worker.postMessage({op,pack},[c.port2])
  })
 }
 function updated(){
  if(reg?.waiting&&navigator.serviceWorker.controller){
   notify('Có bản mới. Mở Dữ liệu → Cài đặt và ngoại tuyến để cập nhật.')
   if($('ksOffline'))panel()
  }
 }
 async function start(){
  try{
   reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
   const watch=w=>w?.addEventListener('statechange',()=>{
    if(w.state==='installed')setTimeout(updated,100)
    if(w.state==='redundant'&&!reg.active)message='Chưa lưu được ứng dụng. Kiểm tra dung lượng và tải lại trang.'
    if($('ksOffline'))panel()
   })
   watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));updated()
   await navigator.serviceWorker.ready
   if(navigator.serviceWorker.controller)send(reg.active,'status').then(({state})=>{
    window.KSMic.installed(complete(state))
   }).catch(()=>{})
   if($('ksOffline'))panel()
  }catch{message='Bộ nhớ ngoại tuyến không khả dụng trong trình duyệt này.'}
 }
 if(supported){
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refresh)location.reload()})
  window.addEventListener('load',start)
 }
 const act=(op,label,param='',main=false)=>'<button type="button" class="btn '+(main?'primary':'outline')+'" data-off="'+op+'" data-id="'+param+'" '+(active?'disabled':'')+'>'+label+'</button>'
 function confirmUpdate(){
  if(reco){
   modal('Micro vẫn đang nghe','<p>Hãy dừng micro và kiểm tra câu cuối trước khi cập nhật.</p>',btn('close','Quay lại','','btn pale'))
   return
  }
  modal('Trước khi cập nhật','<div id="updateGuard"></div>')
  const live=personalSnapshot()
  UpdateSafety.show($('updateGuard'),{live,blocked:!storeOK,
   back:()=>{$('modal').close();if(live.draft&&view!=='entry')go('entry')},
   proceed:async()=>{
    modal('Đang cập nhật','<p>Đang tải lại Kính Sớ…</p>')
    try{
     if(!reg?.waiting)throw Error('Không còn bản cập nhật chờ cài. Mở lại phần Cài đặt để kiểm tra.')
     refresh=true;await send(reg.waiting,'activate')
    }catch(e){refresh=false;modal('Chưa cập nhật được','<p>'+html(e.message)+'</p>',btn('close','Quay lại','','btn pale'))}
   }
  })
 }
 async function panel(){
  const root=$('ksOffline')
  if(!root)return
  let state={}
  if(reg?.active?.state==='activated'){
   try{state=(await send(reg.active,'status')).state}catch(e){message=e.message}
  }
  if(!root.isConnected)return
  const ready=state.core===packs.core.length
  const installing=reg?.waiting&&navigator.serviceWorker.controller
  root.innerHTML='<div class="ksLine"><strong>Kính Sớ '+version+'</strong>'+
   (installing?act('apply','Cập nhật ngay','',true):act('update','Kiểm tra bản mới'))+'</div>'+
   (installing?'<p>Đã có bản mới. Lưu công việc trước khi tải lại. Các gói có thay đổi cần tải lại.</p>':'')+
   (standalone()?'<small>Đang chạy như ứng dụng.</small>':(offer?act('install','Cài Kính Sớ','',true):
    '<small>Trên iPhone và iPad, chọn Chia sẻ → Thêm vào Màn hình chính. Trên Chrome hoặc Edge, tìm lệnh cài ứng dụng trong menu trình duyệt.</small>'))+
   '<div class="'+(ready?'ksState':'ksWarn')+'">'+(ready?'Đã lưu ứng dụng, nhập hộ và từ điển ngoại tuyến.':supported?'Đang chuẩn bị ứng dụng ngoại tuyến…':'Cần trình duyệt hỗ trợ và kết nối HTTPS.')+'</div>'+
   '<p role="status" id="ksDownload">'+html(active?'Đang xử lý '+labels[active]+'…':message)+'</p>'+
   (ready?Object.entries(labels).map(([id,label])=>{
     const done=state[id]===packs[id].length
     return (id==='zip'?'<h3>Mic ngoại tuyến</h3><small>Zipformer và Gipformer chỉ dùng phi thương mại và dùng chung thư viện khoảng 17 MB. Gipformer 68M và Beam dùng chung một gói. Gỡ gói này sẽ gỡ cả hai chế độ.</small>':id==='print'?'<h3>Các gói khác</h3>':'')+
      '<div class="ksLine ksSheet"><strong>'+label+'<br><small>'+sizeLabel(id)+' · '+(done?'Đã lưu':state[id]?'Đã lưu một phần':'Chưa lưu')+'</small></strong>'+
      (done?'':act('save',state[id]?'Tải tiếp':'Tải về',id))+(state[id]?act('delete','Gỡ gói',id):'')+'</div>'
   }).join(''):'')+
   '<small>Chữ viết tay cần cả gói Đọc chữ in. In cá nhân cần gói In sớ và tải PDF. Làm việc nhóm cần mạng để mở sổ, duyệt, nhận và xuất lô. Gói mic tải từ website và Hugging Face. Zipformer 30M và 150M của hynt dùng CC BY-NC-ND 4.0. Gipformer 1.5 của G-Group AI Lab dùng CC BY-NC 4.0. Mic thường tùy trình duyệt. Gỡ gói không xóa hồ sơ. Hãy sao lưu sổ riêng vì trình duyệt có thể dọn bộ nhớ.</small>'
 }
 document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-off]')
  if(!b||active)return
  const {off,id}=b.dataset
  message=''
  try{
   if(off==='install'&&offer){await offer.prompt();offer=null}
   else if(off==='update'){
    if(!reg)throw Error('Chưa kết nối được dịch vụ ngoại tuyến.')
    await reg.update();message=reg.installing?'Đang tải bản mới…':'Đã kiểm tra phiên bản.'
   }else if(off==='apply'){
    confirmUpdate()
   }else{
    active=id;panel()
    await send(reg.active,off,id)
    if(micPacks.includes(id)){if(off==='delete')window.KSMic.removed(id);else window.KSMic.installed([id],id)}
    message=labels[id]+(off==='save'?' đã sẵn sàng.':' đã được gỡ.')
   }
  }catch(err){refresh=false;message=err.message;notify(message)}
  finally{active='';panel()}
 })
 async function voicePack(op='status',pack='zip'){
  if(!micPacks.includes(pack))throw Error('Gói mic không hợp lệ.')
  if(!reg?.active||!navigator.serviceWorker.controller)throw Error('Hãy mở lại website khi có mạng để chuẩn bị chế độ ngoại tuyến.')
  if(op==='save'&&active)throw Error('Đang tải gói khác.')
  if(op==='save')active=pack
  try{
   const result=await send(reg.active,op,pack)
   return result.state[pack]===packs[pack].length
  }finally{
   if(op==='save'){active='';if($('ksOffline'))panel()}
  }
 }
 return {voicePack,micSize:sizeLabel,markBackup:UpdateSafety.markBackup,open(){modal('Cài đặt và ngoại tuyến','<div class="ksForm" id="ksOffline"></div>');panel()}}
})()

window.KSOffline=Offline
})()