'use strict';
const fold=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[Đđ]/g,'d').toLowerCase().replace(/\s+/g,' ').trim()
const clean=s=>String(s??'').normalize('NFC').replace(/[\u0000-\u001f]/g,' ').replace(/\s+/g,' ').replace(/^[\s,;:.\-–]+|[\s,;:.\-–]+$/g,'').trim()
const title=s=>clean(s).toLowerCase().replace(/(^|[\s-])\p{L}/gu,m=>m.toUpperCase())
const currentYear=()=>new Date().getFullYear()
const lunar=y=>y>1000?('Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý'.split(' ')[(y-4)%10]+' '+'Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi'.split(' ')[(y-4)%12]):''
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10)
function household(){return {id:id(),label:'',group:'',members:[],addresses:[{}],ceremony:{},departed:[],ancestors:[],notes:'',checked:true,source:''}}
const roleNames={'chủ hộ':'Chủ hộ','tín chủ':'Chủ hộ','gia chủ':'Chủ hộ','chồng':'Chồng','vợ':'Vợ','con trai':'Con trai','con gái':'Con gái','con':'Con','con dâu':'Con dâu','con rể':'Con rể','trưởng nam':'Trưởng nam','thứ nam':'Thứ nam','trưởng nữ':'Trưởng nữ','thứ nữ':'Thứ nữ','cha':'Cha','mẹ':'Mẹ','bố':'Bố','ông nội':'Ông nội','bà nội':'Bà nội','ông ngoại':'Ông ngoại','bà ngoại':'Bà ngoại','cháu':'Cháu','anh':'Anh','chị':'Chị','em':'Em','ông':'Ông','bà':'Bà','cụ':'Cụ'}
function guess(name,role){
 if(/^(vợ|mẹ|chị|bà.*|.*(gái|nữ|dâu))$/i.test(role))return 'Nữ'
 if(/^(chồng|cha|bố|anh|ông.*|.*(trai|nam|rể))$/i.test(role))return 'Nam'
 if(/ thị | (lan|mai|tuyết|nhung|hương|ngọc|thảo|trang|hà|hoa|linh|yến|hằng|thúy|phương|quỳnh|hồng|hạnh|oanh|loan)$/i.test(name))return 'Nữ'
 if(/ văn | (hồ|minh|hiếu|hùng|dũng|nam|hải|khánh|tuấn|hòa|sơn|đức|dương|kiên|quang|tùng|an|bình|phúc|long)$/i.test(name))return 'Nam'
 return ''
}
function numbers(s){
 const digit={'không':0,'một':1,'mốt':1,'hai':2,'ba':3,'bốn':4,'tư':4,'năm':5,'lăm':5,'sáu':6,'bảy':7,'tám':8,'chín':9}
 let a=s.replace(/(?:hai (?:nghìn|ngàn)(?: không trăm)?|(?:một )?(?:nghìn|ngàn) chín trăm) (?:(\p{L}+)\s+mươi|mười|linh|lẻ)(?:\s+(\p{L}+))?/giu,(v,x,y)=>{let n=x?digit[x.toLowerCase()]:(/mười/i.test(v)?1:0),u=y?digit[y.toLowerCase()]:0;return n==null?v:(/^hai/i.test(v)?2000:1900)+n*10+(u||0)+(y&&u==null?' '+y:'')})
 return a.replace(/(?:[12]|một|hai)\s*(?:9|0|không|chín)(?:\s*(?:\d|không|một|hai|ba|bốn|tư|năm|sáu|bảy|tám|chín)){2}(?!\d)/giu,m=>{const r=m.toLowerCase().replace(/\p{L}+/gu,a=>digit[a]??a).replace(/\s/g,'');return /^\d{4}$/.test(r)?r:m})
}
function people(str){
 let arr=[],s=clean(str.replace(/\n/g,';')).replace(/(?:gia quyến|họ và tên|họ tên|thành viên)(?: số \d+)?\s*[:\-]?/gi,' ').replace(/(?:sinh (?:vào )?năm|năm sinh|sinh)\s*[:\-]?\s*(?=\d)/gi,' ')
 s=s.replace(/(\d{4})\s*\)?\s*(?:,?\s*(?:giới tính\s*)?(nam|nữ))(?=$|[,.;\s])/gi,'$1 $2;').replace(/(\d{4})(?!\d)(?!\s+(?:nam|nữ);)/gi,'$1;')
 for(let part of s.split(/[;\n]+/)){
  part=clean(part.replace(/\b\d{1,2}[\/.]\d{1,2}[\/.](?=\d{4})/g,'').replace(/[(),]/g,' ').replace(/^(?:và |gồm |tiếp theo |người (?:thứ |số )?\d+[:. ]+)+/i,''))
  if(!part)continue
  let year=part.match(/\b(?:1[6-9]|20)\d{2}\b/)?.[0]||''
  let g=part.match(/(?:giới tính\s*[: ]+\s*|\d{4}\s+)(nam|nữ)(?!\p{L})/iu)?.[1]
  part=clean(part.replace(/giới tính\s*[: ]+\s*(nam|nữ)/gi,'').replace(/\d{4}(?:\s+(?:nam|nữ))?/gi,''))
  if(!part)continue
  let role=Object.keys(roleNames).sort((a,b)=>b.length-a.length).find(k=>part.toLowerCase().startsWith(k+' ')||part.toLowerCase().startsWith(k+':'))
  if(role)part=clean(part.slice(role.length)).replace(/^(?:là |tên |tên là )/i,'')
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
 let s=clean(raw).replace(/\b(TP\.?)\s+/gi,'thành phố ')
 if(!s)return {}
 s=s.replace(/((?:[,\s]|^))(Hà Nội|Hồ Chí Minh|Đà Nẵng|Hải Phòng|Cần Thơ|Huế)$/i,(m,a,b,i,str)=>/(?:thành phố|tỉnh|phường|xã|đường|quận|huyện)\s*$/i.test(str.slice(0,i))?m:a+'thành phố '+b)
 let matches=[...s.matchAll(new RegExp('(?:^|[ ,;])('+streetLabels+')(?=[ :])','giu'))],x={detail:''},p=[]
 const first=clean(s.slice(0,matches.length?matches[0].index:s.length));if(first)p.push(first)
 for(let i=0;i<matches.length;i++){
  const m=matches[i],label=m[1].toLowerCase(),name=clean(s.slice(m.index+m[0].length,matches[i+1]?.index))
  const key=/^tỉnh|^thành phố|^tp/.test(label)?'city':/^(quận|huyện|thị xã)$/.test(label)?'district':/^(xã|phường|thị trấn)$/.test(label)?'ward':''
  if(key&&name){if(x[key])p.push(x[key]);x[key]=label+' '+title(name)}
  else p.push(clean(label+' '+name))
 }
 x.detail=p.join(', ')
 return infer(x)
}
function addrText(a={}){return [a.detail,a.ward,a.district,a.city].filter(Boolean).join(', ')}
const adminRe=/^(tỉnh|thành phố|thị trấn|quận|huyện|thị xã|phường|xã|thôn|xóm|đường|phố|tổ dân phố|khu phố|ngõ|ngách|ấp|bản|số nhà|số|tầng|tổ|khu)\s+(.+)$/i
function oldAddr(s){const m=s?.match(adminRe);return m?m[2]+' '+m[1].toLowerCase():s}
function normalAddr(s){return clean(s).replace(/^(.+?) (thành phố|tỉnh|phường|xã|quận|huyện|thị xã|thị trấn|thôn|xóm|phố|đường|số nhà|tổ dân phố)$/i,'$2 $1')}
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
function parseOne(raw){
 const h=household();h.source=raw;h.addresses=[]
 let s=numbers(raw).replace(/\r/g,'').replace(/(?:địa chỉ|nơi ở|trú tại|ngụ tại)\s*(?:là\s+)?(?:số\s*([123])\s*:|:)?/gi,(_,n)=>'|address|').replace(/(?:chính tiến|chánh tiến)\s*[:]?/gi,'|departed|').replace(/gia tiên\s*[:]?/gi,'|ancestors|').replace(/(?:nơi cúng|cúng tại)\s*[:]?/gi,'|place|').replace(/(?:ngày cúng|ngày lễ|cúng ngày)\s*[:]?/gi,'|date|').replace(/giờ cúng\s*[:]?/gi,'|hour|').replace(/ghi chú\s*[:]?/gi,'|notes|')
 const a=s.split('|')
 h.members=people(a[0].replace(/\n/g,';'))
 for(let i=1;i<a.length;i+=2){
  const k=a[i],v=clean(a[i+1])
  if(!v)continue
  if(k==='address')h.addresses.push(address(v))
  if(['departed','ancestors'].includes(k))h[k].push(...v.split(/\s*;\s*/).filter(Boolean).map(t=>deceased(t,k==='ancestors')))
  if(k==='place')h.ceremony.place=v
  if(k==='hour')h.ceremony.hour=v
  if(k==='date'){const nums=v.match(/\d+/g)||[];[h.ceremony.day,h.ceremony.month,h.ceremony.year]=nums;if(!nums.length)h.notes+=' Ngày cúng '+v}
  if(k==='notes')h.notes+=v
 }
 if(!h.addresses.length)h.addresses=[{}]
 return h
}
function parseBatch(text){
 const s=text.normalize('NFC').replace(/\r/g,'').trim()
 const parts=s.replace(/(?:^|[,. ;\n])(?:hộ(?: gia đình)?|gia đình)\s*(?:số |thứ )?(?:\d{1,2}|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)(?!\p{L})\s*[:.,\-]?/giu,'\n\n').split(/\n\s*\n+/).map(v=>v.trim()).filter(Boolean)
 if(parts.length>10)throw Error('Tối đa 10 hộ một lần. Vui lòng chia nội dung thành nhiều lượt.')
 if(!parts.length)throw Error('Hãy nhập ít nhất một họ tên.')
 return parts.map(parseOne)
}
function validate(h){
 let a=h.members.filter(x=>x.name)
 if(!a.length||!h.members[0]?.name)return 'Cần có họ tên chủ hộ.'
 if(h.members.some(x=>!x.name&&(x.gender||x.year||x.role))||[...h.departed,...h.ancestors].some(x=>!x.name))return 'Hãy điền họ tên hoặc xóa dòng còn thiếu.'
 if(a.some(x=>x.year&&(!/^\d{4}$/.test(x.year)||+x.year<1500||+x.year>currentYear()+1)))return 'Năm sinh cần đủ 4 chữ số và phù hợp.'
 const c=h.ceremony
 if((c.day&&(+c.day>30||+c.day<1))||(c.month&&(+c.month>12||+c.month<1))||(c.year&&!/^\d{4}$/.test(c.year)))return 'Kiểm tra lại ngày, tháng và năm cúng âm lịch.'
 return ''
}

const wordMap=Array.from({length:8},()=>new Map)
const compact=s=>s.toLowerCase().replace(/\s+/g,'')
for(let [s,z,k] of Dict.words)if(k<8&&!wordMap[k].has(compact(s)))wordMap[k].set(compact(s),z)
function toHan(s,area=false){
 let t=clean(s).split(/\s+/)
 let out=t.map((v,i)=>area?wordMap[7].get(compact(v))||v:wordMap[i?3:2].get(compact(v))||'□')
 return s?out.join(''):''
}
function infer(x){
 let parts=x.detail.replace(/,/g,' ').split(/\s+/).filter(Boolean)
 for(const [key,k,rx,unit]of [['city',4,/省$/,'tỉnh'],['district',5,/縣$/,'huyện'],['ward',6,/社$/,'xã']]){
  if(x[key]||(k<6&&x.ward))continue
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

;
'use strict';
// This adapter only writes a new copy of a supplied blank workbook.
function column(i){return i>0?column(Math.floor((i-1)/26))+String.fromCharCode(65+(i-1)%26):''}
function numeric(s){return [...s].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)}
const xmlEscape=s=>String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const xmlUnesc=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&')
function toCells(h,n){
 const c=3+4*n, rows={}
 function put(r,j,v,num=false){
  if(v===undefined||v===null||v==='')return
  const data=String(v).trim()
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
 ;[v.place,v.year,v.month,v.day,v.hour,v.main,v.sub,v.note].forEach((a,i)=>put(74+i,0,a,i>=1&&i<=3))
 h.departed.forEach((v,j)=>{
  let [day,month,year]=(v.death||'').split(/[-/.]/)
  if(day?.length===4&&!month){year=day;day=''}
  ;[v.sponsor,v.name,v.gender?.toLowerCase(),v.year,year,month,day,v.hour,v.week,v.role,v.burial].forEach((a,i)=>put(83+i+(i===10?1:0),j,a,i>2&&i<7))
 })
 h.ancestors.forEach((v,i)=>[v.role,v.name,v.death,v.burial].forEach((a,j)=>put(102+i,j,a)))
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
async function makeWorkbook(list,tmpl){
 let k=tmpl.k
 await script('mau-'+k+'.js')
 const z=await JSZip.loadAsync(window['book'+k],{base64:true})
 const {xml,sheet}=await workbookInfo(z), ds=sheet('DANH SACH'),target=sheet(tmpl.s),ch=sheet('Chọn')
 let rows={}
 list.forEach((h,n)=>{for(const [r,v]of Object.entries(toCells(h,n)))Object.assign(rows[r]??={},v)})
 const read=p=>z.file(p.path).async('string')
 z.file(ds.path,inject(await read(ds),rows).replace(/ tabSelected="1"/g,''))
 z.file(ch.path,inject(await read(ch),{1:{2:1}}))
 z.file(target.path,(await read(target)).replace('<sheetView ','<sheetView tabSelected="1" '))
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
 let ss=[],s=await read('xl/sharedStrings.xml')
 for(let a of s.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g))ss.push([...a[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map(v=>xmlUnesc(v[1])).join(''))
 let ds=await read(sheet('DANH SACH').path),data=new Map()
 for(const row of ds.matchAll(/<row\b[^>]*\br="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)){
  let r=+row[1];if(r<6||r>202||[57,73,82,93,100,101,152,153,184,185,197].includes(r))continue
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
   if(a===0||addrText(x))h.addresses.push(x)
  }
  ;['place','year','month','day','hour','main','sub','note'].forEach((k,n)=>h.ceremony[k]=g(n+74))
  for(let j=0;j<4;j++)if(g(84,j))h.departed.push({name:g(84,j),sponsor:g(83,j),gender:title(g(85,j)),year:g(86,j),death:[g(89,j),g(88,j),g(87,j)].filter(Boolean).join('/'),hour:g(90,j),week:g(91,j),role:g(92,j),burial:g(94,j)})
  for(let r=102;r<=151;r++)if(g(r,1))h.ancestors.push({role:g(r),name:g(r,1),death:g(r,2),burial:g(r,3)})
  h.notes=g(202);out.push(h)
 }
 return out
}

;
'use strict';
const SAMPLE="Hộ 1: Nguyễn Văn Minh 1990, vợ Trần Thị Lan 1991, con trai Nguyễn Gia Bảo 2015. Địa chỉ 86 Kiên Thành, Trâu Quỳ, Gia Lâm, Hà Nội.\n\nHộ 2: Chủ hộ Lê Văn Bình sinh năm 1984, vợ Phạm Thị Mai 1986. Địa chỉ số 12 đường Trần Phú, phường Hà Đông, thành phố Hà Nội.";

const $=id=>document.getElementById(id),html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ic=(name,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.Info).map(([el,a])=>'<'+el+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const btn=(a,t,i='',cls='btn',tip='',disabled=false)=>'<button '+(a.startsWith('tab:')?'aria-pressed="'+(cls==='on')+'" ':'')+'type="button" data-act="'+html(a)+'" class="'+cls+'" '+(tip?'aria-label="'+html(tip)+'" title="'+html(tip)+'"':'')+(disabled?' disabled':'')+'>'+(i?ic(i):'')+t+'</button>'
const options=(arr,v)=>arr.map(x=>'<option '+(v===x?'selected':'')+' value="'+html(x)+'">'+html(x)+'</option>').join('')
const select=(i,pairs,sel,lab)=>'<select aria-label="'+lab+'" id="'+i+'">'+pairs.map(([k,v])=>'<option '+(String(sel)===String(k)?'selected':'')+' value="'+html(k)+'">'+html(v)+'</option>').join('')+'</select>'
const tabs=[['members','Gia quyến','UsersRound'],['addresses','Địa chỉ','MapPin'],['ceremony','Thông tin cúng','Flower2'],['departed','Chính tiến','Scroll'],['ancestors','Gia tiên','Landmark'],['info','Thông tin chung','AlignLeft']]
const sections=[['entry','Nhập nhanh','Mic'],['records','Sổ gia đình','NotebookTabs'],['templates','Mẫu sớ','ScrollText'],['dict','Từ điển','BookOpen']]
const books={Qu:'Quốc Ngữ',Nh:'Nho',So:'Song Ngữ'}
const dbKey='kinhso.ho.v1',draftKey='kinhso.nhap.v1'
let storeOK=true
function retrieve(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{storeOK=false;return d}}
function persist(k,x){try{localStorage.setItem(k,JSON.stringify(x));return true}catch{storeOK=false;notify('Không lưu được trên trình duyệt. Hãy sao lưu ngay.');return false}}
const blank=()=>{const h=household();h.members=innerWidth<=680?[{role:'Chủ hộ'}]:[{role:'Chủ hộ'},{},{}];return h}
let db=retrieve(dbKey,[]),draft=retrieve(draftKey,{}),batch=draft.batch?.length?draft.batch:[blank()],raw=draft.raw||'',active=0,tab='members',view='entry',marked=new Set,selectedBook='Qu',filter='',previewKey='Qu',page=0,term='',cat='',recordGroup='',editorDirty=!!draft.dirty,reco,editing=draft.editing||'',pending=[],undo=[],redo=[]
const current=()=>batch[active],nameOf=h=>h.label||h.members[0]?.name||'Hộ chưa đặt tên'
function saveDraft(){persist(draftKey,{batch,raw,editing,dirty:editorDirty})}
function snap(){return JSON.stringify({batch,active,editing,raw})}
function remember(){undo.push(snap());if(undo.length>25)undo.shift();redo=[]}
function restore(from,to){if(!from.length)return;to.push(snap());({batch,active,editing,raw}=JSON.parse(from.pop()));editorDirty=true;saveDraft();render()}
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
function script(src){return new Promise((ok,no)=>{if(document.querySelector('script[data-ready="'+src+'"]'))return ok()
 const el=document.createElement('script');el.src=src;el.onload=()=>{el.dataset.ready=src;ok()};el.onerror=()=>no(Error('Thiếu tệp '+src+'. Hãy giải nén đủ thư mục.'));document.body.append(el)})}
function brand(){return '<div class="brand"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTkiIGZpbGw9IiMxNDNmMzciLz48ZyBzdHJva2U9IiNmNWQwOGQiIGZpbGw9Im5vbmUiIHN0cm9rZS13aWR0aD0iMiI+PGNpcmNsZSBjeD0iMzIiIGN5PSIzMiIgcj0iMjciLz48Y2lyY2xlIGN4PSIzMiIgY3k9IjMyIiByPSIyNCIgc3Ryb2tlLWRhc2hhcnJheT0iMSAzIi8+PHBhdGggZD0iTTE0IDI3UTE5IDMxIDMyIDE5UTQ0IDMwIDUwIDI3UTQ1IDMzIDMyIDMyUTE5IDMzIDE0IDI3Wk0xMiAzNVExNiAzOSAzMiAyOVE0NyAzOCA1MiAzNVE0OSA0MCAzMiA0MFQxMiAzNVpNMzIgMTVWMjFNMjIgNDBWNDZNMjcgNDBWNDZNMzcgNDBWNDZNNDIgNDBWNDZNMTkgNDZINDVNMjUgNTBIMzkiLz48L2c+PC9zdmc+DQo=" alt="">Kính Sớ</div>'}
function nav(){
 const links=sections.map(([key,t,i])=>btn('go:'+key,'<span>'+t+'</span>',i,'navItem '+(key===view?'on':''))).join('')
 $('side').innerHTML='<div class="shell">'+brand()+'<nav aria-label="Chức năng chính">'+links+'</nav><div class="utilities">'+btn('phone','','Smartphone','icon','Dùng trên điện thoại')+btn('guide','','CircleHelp','icon','Hướng dẫn')+btn('menu','Dữ liệu'+ic('ChevronDown',16),'DatabaseBackup','btn outline')+'</div></div>'
 $('mobile').innerHTML=brand()+'<div class="actions">'+btn('guide','','CircleHelp','icon','Hướng dẫn')+btn('menu','','Menu','icon','Dữ liệu và thiết bị')+'</div>'
 $('bottom').innerHTML=links
 document.querySelectorAll('.navItem.on').forEach(t=>t.setAttribute('aria-current','page'))
}
function dataMenu(){
 modal('Dữ liệu và thiết bị','<div class="menuLinks">'+btn('import','Nhập hộ từ tệp','FileUp','')+btn('backup','Sao lưu sổ gia đình','Download','')+btn('phone','Mở trên điện thoại','Smartphone','')+btn('guide','Hướng dẫn sử dụng','CircleHelp','')+'</div><p class="privacy">'+(storeOK?'Bạn đã lưu '+db.length+' hộ trên trình duyệt này. Hãy sao lưu trước khi đổi máy hoặc xóa dữ liệu trình duyệt.':'Trình duyệt đang chặn lưu dữ liệu. Hãy tải bản sao trước khi đóng cửa sổ.')+'</p>')
}
function hero(title,sub){return '<div class="hero"><div class="sky"></div><div class="hero-text"><h1>'+title+'</h1><p>'+sub+'</p></div></div>'}
function render(){
 nav();term=term||''
 $('app').innerHTML=({entry:entryPage,records:recordsPage,templates:templatesPage,dict:dictPage})[view]()
 if(view!=='entry')listResults()
 else {$('raw').value=raw;volumeUI();syncHistory()}
}
function volumeUI(){
 if(!$('mic'))return
 $('mic').setAttribute('aria-pressed',String(!!reco))
 $('mic').classList.toggle('listening',!!reco)
 $('mic').querySelector('b').textContent=reco?'Dừng nghe':'Nhấn để đọc'
 $('mic').querySelector('small').textContent=reco?'Đang nghe tiếng Việt…':'Đọc tên, năm sinh và địa chỉ'
 $('mic').querySelector('.micIcon').innerHTML=ic(reco?'Square':'Mic',34)
 $('char').textContent=raw.length.toLocaleString('vi-VN')+' / 30.000'
}
function syncHistory(){for(let a of ['undo','redo']){let b=document.querySelector('[data-act="'+a+'"]');if(b)b.disabled=!(a==='undo'?undo:redo).length}}
function entryPage(){
 const wave=[3,8,15,11,6,9,15,6,20,31,16,11,24,9,16,8,21,37,53,35,24,14,31,21,12,22,13,17,8,11,4].map((n,j)=>'<i style="height:'+n+'px;--n:'+j+'"></i>').join('')
 return hero('Nhập hộ gia đình','Đọc hoặc gõ thông tin của tối đa 10 hộ mỗi lần.')+
 '<div class="workspace"><section class="capture"><button data-act="mic" type="button" id="mic"><span class="sound"><span class="wave">'+wave+'</span><span class="micIcon"></span><span class="wave">'+wave+'</span></span><span class="voiceLabel"><b>Nhấn để đọc</b><small></small></span></button>'+
 '<div class="captureText"><div class="row"><label for="raw">Nội dung</label>'+btn('example','Dùng ví dụ','ClipboardPaste','link')+'</div><textarea id="raw" rows="6" maxlength="30000" placeholder="Nguyễn Văn Minh sinh năm 1990, vợ Trần Thị Lan sinh năm 1991. Địa chỉ số 86 Kiên Thành, Trâu Quỳ, Gia Lâm, Hà Nội."></textarea><div class="row editText"><small id="char"></small>'+btn('clear','Xóa','Trash2','muted')+'</div><p class="voiceTip">Mỗi hộ cách một dòng trống, hoặc đọc “Hộ thứ hai”.</p>'+btn('parse','Tách thông tin','ScanText','btn primary')+'</div></section>'+
 '<div id="review">'+review()+'</div></div>'
}
function review(){
 let multi=batch.length>1,h=current(),count=batch.filter(v=>v.checked).length
 return (multi?'<section class="batch card"><div class="row"><h3>Đã tách '+batch.length+' hộ</h3><label class="flex"><input type="checkbox" id="batchAll" '+(count===batch.length?'checked':'')+'> Chọn tất cả ('+count+'/'+batch.length+')</label></div><div class="tiles">'+batch.map((x,i)=>'<div class="tile '+(i===active?'on':'')+'"><input aria-label="Chọn hộ '+(i+1)+'" type="checkbox" data-pick="'+i+'" '+(x.checked?'checked':'')+'>'+btn('show:'+i,'<strong>Hộ '+(i+1)+', '+html(nameOf(x))+'</strong><small>'+x.members.filter(p=>p.name).length+' người / '+html(addrText(x.addresses[0])||'Chưa có địa chỉ')+'</small>','','')+'</div>').join('')+'</div></section>':'')+
 '<section class="editor"><div class="row reviewHead"><h2>'+(editing?'Chỉnh sửa hồ sơ':multi?'Hồ sơ hộ '+(active+1):'Hồ sơ gia đình')+'</h2><div class="actions">'+btn('undo','','Undo2','icon','Hoàn tác',!undo.length)+btn('redo','','Redo2','icon','Làm lại',!redo.length)+btn('new','Nhập mới','Plus','muted','Nhập mới')+'</div></div>'+
 '<div class="tabs">'+tabs.map(([t,n,i])=>{let c=Array.isArray(h[t])?h[t].filter(v=>v.name||addrText(v)).length:0
 return btn('tab:'+t,'<span>'+n+(c?' ('+c+')':'')+'</span>',i,t===tab?'on':'')}).join('')+'</div><div id="fields">'+fields()+'</div>'+
 '<div class="savebar"><div>'+ic('ShieldCheck',19)+'<span>'+(storeOK?'Chỉ lưu trên thiết bị này':'Chưa thể lưu trên thiết bị')+'</span></div>'+btn('save',editing?'Lưu thay đổi':multi?'Lưu '+count+' hộ':'Lưu hộ','Save','btn primary','',!count)+'</div></section>'+
 '<div class="hint">'+ic('Info',17)+'<span>Trước khi lưu, hãy soát lại họ tên, giới tính, chữ Hán Nôm và địa chỉ.</span></div>'
}
const escapeAttr=html
function field(path,label,placeholder='',list=null,num=false,wide=false){
 const val=path.split('.').reduce((o,k)=>o?.[k],current())||''
 let attrs=' data-path="'+path+'" aria-label="'+html(label)+'"'
 let s=list?'<select'+attrs+'>'+(!list.includes(val)&&val?options([val],val):'')+options(list,val)+'</select>':'<input'+attrs+' '+(num?'inputmode="numeric" maxlength="4"':'maxlength="350"')+' value="'+html(val)+'" placeholder="'+html(placeholder)+'">'
 return '<label class="ctrl '+(wide?'full':'')+'"><span>'+html(label)+'</span>'+s+'</label>'
}
function fields(){
 let h=current()
 const add=(t,icon='Plus')=>btn('add',t,icon,'link add')
 if(tab==='members'){
  return '<div class="family"><div class="thead member"><span>Số</span><span>Xưng hô</span><span>Họ và tên</span><span>Giới tính</span><span>Năm sinh</span><span>Tuổi mụ / Can chi</span></div>'+
   h.members.map((m,i)=>{
    const p='members.'+i+'.',f=(k,l,ph='',a=null,num=false)=>field(p+k,l,ph,a,num)
    return '<div class="member person"><span class="sn">'+(i+1)+'</span>'+f('role','Xưng hô','',i===0?['Chủ hộ']:['',...Object.values(roleNames).filter((v,n,a)=>a.indexOf(v)===n&&v!=='Chủ hộ')])+
    '<div class="nameInput">'+f('name','Họ và tên',i?'Tên thành viên':'Tên chủ hộ')+'<small class="han" id="han'+i+'">'+html(toHan(m.name))+'</small></div>'+f('gender','Giới tính','',['','Nam','Nữ'])+f('year','Năm sinh','Năm',null,true)+
    '<span class="age" id="age'+i+'">'+age(m)+'</span><div class="rowtools">'+(i?btn('head:'+i,'','House','icon','Đặt làm chủ hộ'):'')+btn('remove:'+i,'','X','icon','Bỏ thành viên')+'</div></div>'
   }).join('')+'</div>'+add('Thêm thành viên')
 }
 const box=(items)=>'<div class="grid">'+items.join('')+'</div>'
 if(tab==='ceremony')return box([field('ceremony.place','Nơi cúng','',['',...lists.EV.slice(1)]),field('ceremony.year','Năm cúng','2026',null,true),field('ceremony.month','Tháng âm lịch','',['',...Array.from({length:12},(_,i)=>''+(i+1))]),field('ceremony.day','Ngày âm lịch','',['',...Array.from({length:30},(_,i)=>''+(i+1))]),field('ceremony.hour','Giờ cúng','',['',...hourList]),field('ceremony.main','Ngạch sớ chính'),field('ceremony.sub','Ngạch sớ phụ'),field('ceremony.note','Ghi chú lễ')])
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
function reviewAgain(){ $('review').innerHTML=review();scrollSave() }
function begin(h){if(reco)stopVoice();editing=h?.id||'';batch=[h?structuredClone(h):blank()];active=0;batch[0].checked=true;raw='';editorDirty=false;tab='members';undo=[];redo=[];saveDraft();go('entry')}
function go(v){if(reco&&v!=='entry')stopVoice();view=v;term='';page=0;cat='';recordGroup='';filter='';document.body.classList.remove('menuOpen');render();window.scrollTo(0,0)}

function search(ph){return '<label class="search">'+ic('Search')+'<input id="query" type="search" aria-label="Tìm" placeholder="'+ph+'" value="'+html(term)+'"></label>'}
const cardList=(s)=>'<section class="card listing"><div class="filters">'+s+'</div><div id="results"></div></section>'
function recordsPage(){
 let groups=[...new Set(db.map(h=>h.group).filter(Boolean))]
 return hero('Sổ gia đình','Chọn các hộ cần viết sớ rồi tìm mẫu phù hợp.')+cardList(search('Tìm theo tên, địa chỉ, nhóm…')+select('groupSelect',[['','Tất cả nhóm'],...groups.map(g=>[g,g])],recordGroup,'Nhóm')+btn('new','Thêm hộ','Plus','btn primary'))
}
function templatesPage(){
 return hero('Mẫu sớ','Tìm trong 750 mẫu Quốc Ngữ, Nho và Song Ngữ.')+cardList(search('Tìm tên mẫu hoặc trang tính…')+select('book',[['','Ba phiên bản'],...Object.entries(books)],filter,'Phiên bản')+btn('go:records','Chọn hộ','UsersRound','btn pale'))
}
function dictPage(){
 return hero('Từ điển Hán Nôm','Tra 34.132 mục từ theo chữ Quốc ngữ hoặc Hán Nôm.')+cardList(search('Gõ chữ Quốc ngữ hoặc Hán Nôm…')+select('cat',[['','Tất cả nhóm từ'],...Dict.cats.map((c,i)=>[i,c])],cat,'Nhóm từ'))
}
const size=12
function pager(n){
 let pages=Math.ceil(n/size)

 return pages<=1?'':'<div class="pages">'+btn('prev','','ChevronLeft','icon','Trang trước',page===0)+'<span>Trang '+(page+1)+' / '+pages+'</span>'+btn('next','','ChevronRight','icon','Trang sau',page+1>=pages)+'</div>'
}
function matchingRecords(){return db.filter(h=>(!recordGroup||recordGroup===h.group)&&fold([h.label,h.group,...h.members.map(m=>m.name),...h.addresses.map(addrText)].join(' ')).includes(fold(term)))}
function listResults(){
 const container=$('results'),q=fold(term),start=page*size
 let s='',n=0
 if(view==='records'){
  const all=matchingRecords();n=all.length
  if(db.length)s='<div class="row picked"><span>'+n+' hộ / '+marked.size+' đã chọn</span><div class="actions">'+(marked.size?btn('deselect','Bỏ chọn','','muted'):'')+btn('go:templates','Chọn mẫu sớ','ScrollText','btn primary','',!marked.size)+'</div></div>'
  s+=all.slice(start,start+size).map(h=>'<article class="rec"><input aria-label="Chọn '+html(nameOf(h))+'" type="checkbox" data-mark="'+html(h.id)+'" '+(marked.has(h.id)?'checked':'')+'><div class="rcontent"><strong>'+html(nameOf(h))+'</strong><span>'+html(h.members.map(m=>m.name).join(', '))+'</span><small>'+html(addrText(h.addresses[0])||'Chưa nhập địa chỉ')+'</small></div><div class="actions">'+btn('compose:'+h.id,'Viết sớ','ScrollText','btn pale')+btn('edit:'+h.id,'','PenLine','icon','Sửa hộ')+btn('delete:'+h.id,'','Trash2','icon','Xóa hộ')+'</div></article>').join('')
 }else if(view==='templates'){
  const res=forms.filter(v=>(!filter||v.k===filter)&&fold([v.s,v.t,books[v.k]].join(' ')).includes(q)).sort((a,b)=>Number(b.t==='Thổ Công')-Number(a.t==='Thổ Công'))
  n=res.length
  s='<div class="row picked"><span>'+n+' mẫu / '+marked.size+' hộ đã chọn</span><small>Ảnh minh họa</small></div><div class="gallery">'+res.slice(start,start+size).map(v=>btn('preview:'+v.n,'<div class="printImage"><img data-thumb="'+v.n+'" alt="Mẫu '+html(v.s)+'"></div><strong>'+html(v.t)+'</strong><small>'+books[v.k]+' / '+v.paper+' / '+v.pages+' trang</small>','','printCard')).join('')+'</div>'
  for(const k of new Set(res.slice(start,start+size).map(v=>v.k)))script('xem-'+k+'.js').then(()=>{for(let img of document.querySelectorAll('img[data-thumb^="'+k+'-"]'))img.src='data:image/png;base64,'+window['preview'+k][img.dataset.thumb][0]}).catch(e=>notify(e.message))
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
async function preview(n){
 let v=forms.find(a=>a.n===n)
 await script('xem-'+v.k+'.js')
 const picked=db.filter(x=>marked.has(x.id))
 modal(v.t,'<div class="row"><strong>'+books[v.k]+' / '+html(v.s)+'</strong><span>'+v.paper+' / '+v.pages+' trang</span></div><p>Ảnh minh họa dùng dữ liệu mẫu. Mở tệp xuất bằng Excel để tính và in thông tin của hộ đã chọn.</p><div class="preview">'+window['preview'+v.k][v.n].map((png,i)=>'<img alt="Trang '+(i+1)+'" src="data:image/png;base64,'+png+'">').join('')+'</div>'+
 (picked.length?'<p><b>Xuất '+picked.length+' hộ</b> / '+html(picked.map(nameOf).join(', '))+'</p><p>Trong Excel, mẫu mở ở hộ số 1. Đổi số hộ tại Chọn!B1. Bật tính tự động và xem trước bằng Ctrl+P. Giữ nguyên khổ giấy và trang tràn.</p>':'<p>Chọn hộ trong Sổ gia đình trước khi xuất tệp viết sớ.</p>'),btn('close','Đóng','','btn pale')+(picked.length?btn('export:'+n,'Tải sổ Excel','FileDown','btn primary'):btn('selectHouse','Chọn hộ','UsersRound','btn primary')),true)
}
function keyOf(h){let p=h.members[0];return fold((p?.name||'')+' '+(p?.year||'')+' '+addrText(h.addresses[0]))}
function commit(){
 if(reco)stopVoice()
 const keep=batch.filter(h=>h.checked)
 if(!keep.length)return notify('Chọn ít nhất một hộ.')
 for(let h of keep){let err=validate(h)
  if(err){active=batch.indexOf(h);tab=err.includes('cúng')?'ceremony':h.departed.some(x=>!x.name)?'departed':h.ancestors.some(x=>!x.name)?'ancestors':'members';reviewAgain();return notify(err)}}
 const seen=new Set(db.filter(h=>h.id!==editing).map(keyOf))
 let duplicate=false
 for(let h of keep){let key=keyOf(h);if(seen.has(key))duplicate=true;seen.add(key)}
 function finish(){
  let saved=keep.map(h=>({...h,members:h.members.filter(p=>p.name),updated:Date.now()}))
  let next=[...saved,...db.filter(h=>h.id!==editing)]
  if(!persist(dbKey,next))return
  db=next;marked=new Set(saved.map(h=>h.id))
  batch=[blank()];raw='';active=0;tab='members';editorDirty=false;editing='';undo=[];redo=[];saveDraft()
  go('records');notify('Đã lưu '+saved.length+' hộ. Bạn có thể chọn mẫu sớ.')
 }
 if(duplicate)return ask('Có hộ trùng thông tin','Đã có chủ hộ trùng họ tên, năm sinh và địa chỉ. Bạn vẫn muốn lưu bản riêng?',finish,'Vẫn lưu')
 finish()
}
function parse(){
 if(reco)stopVoice()
 let next=parseBatch(raw)
 const use=()=>{remember();batch=next;editing='';active=0;tab='members';editorDirty=true;saveDraft();reviewAgain();$('review').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});notify('Đã tách '+batch.length+' hộ. Hãy soát lại trước khi lưu.')}
 if(editorDirty||editing)ask('Tách lại thông tin?','Thao tác này thay thế phần đang chỉnh sửa và tạo hộ mới. Các hộ đã lưu vẫn được giữ nguyên.',use,'Tách lại')
 else use()
}
function stopVoice(){
 const r=reco;if(!r)return;reco=null;r.onresult=null
 try{r.stop()}catch{}
 volumeUI();saveDraft()
}
function keyboardHelp(msg){
 modal('Nhập bằng giọng nói','<p>'+html(msg)+'</p><p>Trên điện thoại, chạm ô <b>Nội dung</b> rồi bấm mic trên bàn phím. Đọc tên, năm sinh và địa chỉ. Nói “Hộ thứ hai” khi chuyển hộ.</p><p>Trên Windows, đặt con trỏ vào ô nhập và mở chức năng đọc chính tả của máy nếu có hỗ trợ tiếng Việt.</p>',btn('focusRaw','Mở ô nhập','Keyboard','btn primary'))
}
function voice(){
 if(reco){stopVoice();return}
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Recognition||!window.isSecureContext)return keyboardHelp('Trình duyệt hoặc kết nối hiện tại không cho dùng mic trực tiếp.')
 let r=new Recognition(),before=raw.trim(),prefix=before?before+' ':''
 r.lang='vi-VN';r.interimResults=true;r.continuous=true;r.maxAlternatives=1
 r.onresult=e=>{if(reco!==r)return
  const t=Array.from(e.results,s=>s[0].transcript.trim()).join(' ')
  raw=(prefix+t).slice(0,30000);$('raw').value=raw;volumeUI();saveDraft()
  if(raw.length>=30000){stopVoice();notify('Đã đạt giới hạn 30.000 ký tự.')}
 }
 r.onerror=e=>{if(reco!==r)return;stopVoice()
  if(e.error==='not-allowed'||e.error==='service-not-allowed')keyboardHelp('Trình duyệt chưa cho phép dùng mic. Kiểm tra quyền mic hoặc dùng bàn phím.')
  else keyboardHelp(e.error==='no-speech'?'Chưa nghe thấy giọng nói. Hãy thử lại.':'Chưa kết nối được dịch vụ nhận dạng tiếng Việt. Nội dung đã nhập được giữ lại.')
 }
 r.onend=()=>{if(reco!==r)return;reco=null;volumeUI();saveDraft();notify('Đã dừng nghe. Kiểm tra lại nội dung vừa đọc.')}
 try{r.start();reco=r;volumeUI()}catch{keyboardHelp('Không khởi động được mic.')}
}
function importList(rows){
 let keys=new Set(db.map(keyOf)),skip=0
 pending=rows.filter(h=>{const key=keyOf(h)
  if(!h.members[0]?.name||keys.has(key)){skip++;return false}keys.add(key);return true})
 modal('Kiểm tra dữ liệu nhập','<p><strong>'+pending.length+' hộ mới</strong> / Bỏ qua '+skip+' hộ trùng hoặc thiếu tên.</p><p>So trùng theo tên chủ hộ, năm sinh và địa chỉ. Không ghi đè hộ đã lưu.</p>'+pending.slice(0,12).map(h=>'<p>'+html(nameOf(h))+' / '+html(h.members[0].name)+' / '+h.members.length+' người</p>').join('')+(pending.length>12?'<p>Và '+(pending.length-12)+' hộ khác.</p>':''),btn('close','Hủy','','btn pale')+btn('acceptImport','Nhập '+pending.length+' hộ','Check','btn primary','',!pending.length))
}
function safeImport(h){
 const obj=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>/^[a-zA-Z]+$/.test(k)&&['string','number','boolean'].includes(typeof v)).map(([k,v])=>[k,typeof v==='boolean'?v:String(v).slice(0,30000)]))
 let x=household()
 for(const k of ['label','group','source','notes'])x[k]=String(h[k]||'').slice(0,30000)
 for(const k of ['members','departed','addresses','ancestors'])x[k]=(h[k]||[]).map(obj)
 if(!x.addresses.length)x.addresses=[{}]
 x.ceremony=obj(h.ceremony)
 return x
}
$('importFile').onchange=async e=>{
 let file=e.target.files[0];e.target.value=''
 if(!file)return
 try{
  modal('Đang đọc tệp','<p>Đang kiểm tra dữ liệu trên thiết bị…</p>')
  if(file.size>50000000)throw Error('Tệp vượt 50 MB.')
  if(/\.xlsx$/i.test(file.name)){const rows=await readWorkbook(file);if($('modal').open)importList(rows)}
  else{let o=JSON.parse(await file.text());if(o.format!=='kinhso-1'||!Array.isArray(o.households))throw Error('Chọn đúng bản sao lưu Kính Sớ.');importList(o.households.map(safeImport))}
 }catch(e){$('modal').close();notify('Không đọc được tệp. '+e.message)}
}

function guide(){
 modal('Cách sử dụng', '<div class="guide"><h3>1. Nhập nhanh</h3><p>Bấm Nhấn để đọc hoặc gõ tên, năm sinh, giới tính và địa chỉ. Ngăn cách các hộ bằng một dòng trống hoặc nói “Hộ một”, “Hộ hai”. Tối đa 10 hộ mỗi lần.</p><blockquote>Chủ hộ Nguyễn Văn Minh 1990, vợ Trần Thị Lan 1991. Địa chỉ 86 Kiên Thành, Trâu Quỳ, Gia Lâm, Hà Nội. Nơi cúng Tự xứ. Ngày cúng 15/01/2026. Giờ cúng Thìn.</blockquote><p>Thêm mục bằng từ khóa “Gia tiên ông Nguyễn Văn An, mất ngày 12/3/1990” hoặc “Chính tiến con cúng cha, Nguyễn Văn Bình, nam, tuần cúng 49 ngày”. Nếu thiếu năm sinh hãy tách mỗi người bằng dấu chấm phẩy. Nên đọc rõ từng giới tính, đơn vị hành chính và kiểm tra lại.</p><h3>2. Kiểm tra và lưu</h3><p>Bấm Tách thông tin, chọn hộ và sửa trực tiếp từng ô. Giới tính, địa danh và chữ Hán Nôm là gợi ý theo quy tắc và từ điển cũ. Ô vuông là chữ chưa tra được. Excel sẽ dùng công thức của sổ gốc. Tuổi mụ được ước tính theo năm cúng hoặc năm hiện tại. Ngày cúng nhập theo âm lịch.</p><h3>3. Chọn mẫu viết sớ</h3><p>Trong Sổ gia đình, chọn từ 1 đến 10 hộ rồi chọn Mẫu sớ. Chọn Tải sổ Excel. Nếu còn thiếu thông tin cúng, điền rồi tải tệp. Mở bằng Microsoft Excel trên máy đã cài đủ phông chữ của bộ sớ gốc. Nếu chưa tính lại, chọn Automatic rồi Ctrl+Alt+F9. Với Thổ Công, chọn Canon LBP8730 LIPSLX và A3S 300 × 470 mm. Không ép tất cả mẫu về một trang.</p><h3>Quyền riêng tư</h3><p>Web lưu dữ liệu tại trình duyệt, không tự đồng bộ. Sao lưu trước khi đổi máy, đổi đường dẫn hay xóa dữ liệu duyệt web. Dịch vụ đọc tiếng Việt của trình duyệt hoặc bàn phím có thể xử lý âm thanh qua mạng. Dùng bàn phím thường nếu muốn tránh truyền giọng nói.</p></div>',btn('close','Đã hiểu','Check','btn primary'))
}
function phone(){
 const url=location.origin+location.pathname
 modal("Dùng trên điện thoại",'<div class="qr">'+qrcodeSvg(url)+'</div><p>Quét mã bằng camera để mở Kính Sớ trên điện thoại.</p><p>Mã này chỉ mở trang web. Để chuyển hồ sơ, chọn <b>Sao lưu sổ gia đình</b> trên máy đang dùng, rồi chọn <b>Nhập hộ từ tệp</b> trên máy mới. Cất tệp sao lưu ở nơi riêng tư.</p>',btn("close","Đã hiểu","Check","btn primary"))
}
function qrcodeSvg(s){const q=qrcode(0,'M');q.addData(s);q.make();return q.createSvgTag({cellSize:5,margin:12,scalable:true})}
const checks={place:'Nơi cúng',day:'Ngày âm lịch',month:'Tháng âm lịch',year:'Năm âm lịch',hour:'Giờ cúng'}
const correct=(k,v)=>!!v&&({place:()=>!!clean(v),day:()=>/^\d{1,2}$/.test(v)&&+v>0&&+v<=30,month:()=>/^\d{1,2}$/.test(v)&&+v>0&&+v<=12,year:()=>/^(19|20)\d\d$/.test(v),hour:()=>!!normalizeHour(v)})[k]()
function missingFields(list){return Object.keys(checks).filter(k=>list.some(h=>!correct(k,h.ceremony[k])))}
function ceremonyPrompt(selected,key,keys){
 const c=keys.map(k=>'<label class="ctrl"><span>'+checks[k]+'</span>'+(['place','hour'].includes(k)?'<select id="extra-'+k+'">'+options(['',...(k==='place'?lists.EV.slice(1):hourList)],'')+'</select>':'<input id="extra-'+k+'" inputmode="numeric" maxlength="'+(k==='year'?4:2)+'" placeholder="'+(k==='year'?'Ví dụ 2026':k==='day'?'1 đến 30':'1 đến 12')+'">')+'</label>').join('')
 modal('Bổ sung thông tin cúng','<p>Sổ Excel cần các thông tin sau để tính sớ. Phần bổ sung chỉ áp dụng cho ô còn thiếu hoặc chưa hợp lệ trong bản tải về của '+selected.length+' hộ.</p><div class="extra">'+c+'</div><p role="alert" id="issue"></p>',btn('close','Hủy','','btn pale')+btn('finish:'+key,'Tải sổ Excel','FileDown','btn primary'))
}
async function action(a,b){
 const h=current(),j=Number(b)
 switch(a){
 case 'menu':dataMenu();break
 case 'guide':guide();break
 case 'phone':phone();break
 case 'go':go(b);break
 case 'close':$('modal').close();break
 case 'confirm':$('modal').close();confirmAction?.();break
 case 'new':case 'edit':{
  const edit=()=>begin(db.find(h=>h.id===b))
  if(editorDirty||raw.trim()||editing)ask('Mở hồ sơ khác?','Nội dung nháp chưa lưu sẽ được thay thế.',edit);else edit()
  break}
 case 'example':{
  let fill=()=>{remember();raw=SAMPLE;$('raw').value=raw;saveDraft();syncHistory();volumeUI()}
  if(reco)stopVoice()
  if(raw.trim()&&raw!==SAMPLE)ask('Dùng ví dụ?','Thay đoạn văn bản đang nhập bằng ví dụ hai hộ.',fill);else fill()
  break}
 case 'clear':if(reco)stopVoice();remember();raw='';$('raw').value='';volumeUI();saveDraft();syncHistory();$('raw').focus();break
 case 'parse':parse();break
 case 'mic':if(!reco&&!retrieve('speechOK',false)&&window.isSecureContext&&(window.SpeechRecognition||window.webkitSpeechRecognition))ask('Nhận giọng nói tiếng Việt','Dịch vụ nhận dạng của trình duyệt có thể gửi âm thanh lên mạng. Bạn cũng có thể gõ hoặc dán nội dung.',()=>{persist('speechOK',true);voice()},'Bắt đầu nghe');else voice();break

 case 'focusRaw':$('modal').close();$('raw').focus();break
 case 'save':commit();break
 case 'show':active=j;reviewAgain();break
 case 'tab':tab=b;reviewAgain();break
 case 'add':case 'remove':case 'head':{
  const list=h[tab],cap={members:50,addresses:3,departed:4,ancestors:50}[tab]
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
 case 'prev':case 'next':page+=a==='prev'?-1:1;listResults();window.scrollTo(0,0);break
 case 'preview':await preview(b);break
 case 'copy':{
  let txt=decodeURIComponent(b)
  try{await navigator.clipboard.writeText(txt);notify('Đã sao chép '+txt)}catch{modal('Sao chép chữ','<input id="toCopy" readonly value="'+html(txt)+'">');$('toCopy').select()}
  break}
 case 'export':case 'finish':{
  let selected=db.filter(x=>marked.has(x.id))
  if(!selected.length||selected.length>10)return notify('Chọn từ 1 đến 10 hộ.')
  const f=forms.find(v=>v.n===b)
  const missing=missingFields(selected)
  if(a==='export'&&missing.length)return ceremonyPrompt(selected,b,missing)
  selected=structuredClone(selected)
  for(const k of missing){
   const v=$('extra-'+k).value.trim()
   if(!correct(k,v)){$('issue').textContent='Kiểm tra lại '+checks[k].toLowerCase()+'.';$('extra-'+k).focus();return}
   selected.forEach(h=>{if(!correct(k,h.ceremony[k]))h.ceremony[k]=v})
  }
  for(const item of selected){item.ceremony.hour=normalizeHour(item.ceremony.hour)}
  modal('Đang tạo sổ Excel','<p>Đang ghi '+selected.length+' hộ vào bản sao mới của '+html(f.f)+'…</p>')
  try{
   const blob=await makeWorkbook(selected,f)
   download(blob,'KinhSo-'+f.s.replace(/[^\p{L}\d-]/gu,'_')+'-'+Date.now()+'.xlsx')
   if($('modal').open)$('modal').close();notify('Đã tạo sổ mới. Mở trong Excel để tính và in.')
  }catch(e){modal('Chưa tạo được tệp','<p>'+html(e.message)+'</p>')}
  break}
 case 'backup':$('modal').close();
  if(!db.length)return notify('Chưa có hộ đã lưu để sao lưu.')
  download(new Blob([JSON.stringify({format:'kinhso-1',households:db})],{type:'application/json'}),'KinhSo-RiengTu-'+Date.now()+'.json');notify('Bản sao có dữ liệu riêng tư. Hãy cất ở nơi an toàn.');break
 case 'import':document.body.classList.remove('menuOpen');modal('Nhập từ tệp','<p>Chọn bản sao sổ Excel đã khôi phục (.xlsx) hoặc tệp sao lưu của web (.json).</p><p>Với Excel, web đọc gia quyến, địa chỉ chính, thông tin cúng, chính tiến và gia tiên từ DANH SACH. Kiểm tra lại dữ liệu sau khi nhập. Hãy giữ sổ cũ cho các trường khác, gồm tiến mã, tụng kinh và ghi chú riêng.</p><p>Tệp chỉ được đọc trên thiết bị này.</p>',btn('close','Đóng','','btn pale')+btn('chooseFile','Chọn tệp','FolderOpen','btn primary'));break
 case 'chooseFile':$('importFile').click();break
 case 'acceptImport':{let next=pending.concat(db);if(!persist(dbKey,next))break;db=next;pending=[];$('modal').close();go('records');notify('Đã nhập xong. Kiểm tra từng hộ trước khi in.');break}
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
 if(t.id==='raw'){raw=t.value;saveDraft();volumeUI()}
 if(p){
  if(t.dataset.fresh){remember();delete t.dataset.fresh;syncHistory()}
  let keys=p.split('.'),last=keys.pop(),obj=keys.reduce((o,k)=>o[k],current());obj[last]=t.value
  if(keys[0]==='members'){
   const i=keys[1]
   $('age'+i).innerHTML=age(obj);$('han'+i).textContent=toHan(obj.name)
   if(last==='gender')obj.guessed=false
  }
  editorDirty=true;saveDraft()
 }
 if(t.id==='query'){term=t.value;page=0;listResults()}
})
document.addEventListener('change',e=>{
 let t=e.target
 if(t.dataset.pick!==undefined||t.id==='batchAll'){
  if(t.id==='batchAll')batch.forEach(h=>h.checked=t.checked);else batch[+t.dataset.pick].checked=t.checked
  reviewAgain();saveDraft()
 }
 if(t.dataset.mark){
  if(t.checked&&marked.size>=10){t.checked=false;return notify('Chọn tối đa 10 hộ.')}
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
render()
if(location.hash==='#dien-thoai'&&window.LAN)phone()


