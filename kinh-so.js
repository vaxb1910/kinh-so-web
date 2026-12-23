'use strict';
const fold=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[Đđ]/g,'d').toLowerCase().replace(/\s+/g,' ').trim()
const clean=s=>String(s??'').normalize('NFC').replace(/[\u0000-\u001f]/g,' ').replace(/\s+/g,' ').replace(/^[\s,;:.\-–]+|[\s,;:.\-–]+$/g,'').trim()
const title=s=>clean(s).toLowerCase().replace(/(^|[\s-])\p{L}/gu,m=>m.toUpperCase())
const currentYear=()=>new Date().getFullYear()
const lunar=y=>y>1000?('Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý'.split(' ')[(y-4)%10]+' '+'Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi'.split(' ')[(y-4)%12]):''
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10)
function household(){return {id:id(),label:'',group:'',members:[],addresses:[{}],ceremony:{},departed:[],ancestors:[],offerings:[],sutras:[],notes:'',checked:true,source:''}}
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
function toHan(s,area=false){
 let t=clean(s).split(/[\s‐‑-]+/u).filter(Boolean)
 let out=t.map((v,i)=>area?wordMap[7].get(compact(v))||v:/^\p{Script=Han}+$/u.test(v)?v:wordMap[i?3:2].get(compact(v))||'□')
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
 ;[v.place,v.year,v.month,v.day,v.hour,v.main,...(offset?[v.sub]:[]),v.note].forEach((a,i)=>put(74+i,0,a,i>=1&&i<=3))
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
    case 'VLOOKUP':case 'HLOOKUP':return lookup(arg(0),range(a[1],c),u(2),op==='HLOOKUP')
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
   // Leave blank styled rows out of the fitting calculation. Include shapes,
   // the ink above and below short rows, and both sides of long footer labels.
   let right=0,base=0,minX=0,minY=0
   for(const box of cells.concat(art)){
    const extra=box.text&&box.text.length>6&&!box.xf[4]&&!isHan.test(box.text)&&!box.xf[7]?Math.max(0,(Math.min(box.size*16,box.text.length*box.size*.62)-box.w)/2):0
    const pad=box.text?Math.max(0,(box.size*1.18-box.h)/2):0
    minX=Math.min(minX,box.a-extra-9)
    minY=Math.min(minY,box.b-pad-9)
    right=Math.max(right,box.a+box.w+extra)
    base=Math.max(base,box.b+box.h+pad)
   }
   const ratio=Math.min(1,(W-10)/(right-minX),(H-10)/(base-minY))
   const x0=(W-(right-minX)*ratio-10)*.5
   const y0=(H-(base-minY)*ratio-10)*.5
   const tx=(ratio<1?x0:0)-minX*ratio,ty=(ratio<1?y0:0)-minY*ratio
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
 function paint(canvas,p,dpi){
  const {W,H,cells,art}=p
  canvas.width=Math.round(W*dpi/72);canvas.height=Math.round(H*dpi/72)
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)throw Error('Thiết bị thiếu bộ nhớ. Hãy thử in từng hộ.')
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  ctx.fillStyle='white';ctx.fillRect(0,0,W,H)
  ctx.translate(p.tx,p.ty);ctx.scale(p.ratio,p.ratio)
  for(const cell of cells){
   if(cell.edge.some(Boolean))borders(ctx,cell)
   drawText(ctx,cell)
  }
  for(const el of art){
   const {a,b,w,h,lines,pic}=el
   if(pic)ctx.drawImage(pic,a,b,w,h)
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
 async function open(f,selected){
  const d=$('modal')
  modal('Đang lập sớ','<p id="preparing">Đang tính nội dung cho '+selected.length+' hộ…</p>')
  const marker=$('preparing')
  const alive=()=>d.open&&marker.isConnected
  try{
   const m=await load(f.k),images=await artImages(m,m.layout[f.s])
   if(!alive())return
   const pages=selected.flatMap((h,i)=>layout(m,f,calculate(m,h),images).map((p,j)=>({...p,i,j})))
   let n=0,busy=false
   const {mw,mh}=pages[0]
   const note='<p class="proofWarn" id="proofWarn" role="status" hidden></p>'
   modal(f.t,'<div class="proofInfo"><strong id="proofName"></strong><span>'+books[f.k]+' · '+f.paper+' · '+mw+' × '+mh+' mm</span></div>'+note+
    '<div class="sheetView"><canvas role="img" id="proofCanvas"></canvas></div><div class="proofBar"><div class="proofSteps">'+
    (pages.length>1?'<button type="button" class="btn pale" id="proofPrev" aria-label="Trang trước">‹</button><span id="proofIndex" aria-live="polite"></span><button type="button" class="btn pale" id="proofNext" aria-label="Trang sau">›</button>':'<span id="proofIndex"></span>')+
    '</div><label>Độ nét <select id="proofDpi"><option value="225">225 dpi</option><option value="300">300 dpi</option></select></label><button id="zoomSheet" class="btn pale" type="button">Phóng to</button></div><p id="proofHint" role="status"></p>',
    '<button type="button" class="btn outline" id="savePDF">'+ic('FileDown')+'Tải PDF</button><button type="button" class="btn primary" id="sendPrint">In sớ</button>',true)
   d.classList.add('proof')
   const canvas=$('proofCanvas'),hint=$('proofHint'),save=$('savePDF'),send=$('sendPrint')
   const quality=$('proofDpi')
   if(innerWidth>=900&&pages.some(p=>p.ratio<.8))quality.value='300'
   const active=()=>canvas.isConnected&&d.open
   const help='Chọn đúng khổ giấy và in ở tỷ lệ 100%. '+(pages.length>1?'Tệp gồm '+pages.length+' trang của '+selected.length+' hộ.':'')
   hint.textContent=help
   function show(){
    const p=pages[n]
    const warning=$('proofWarn'),messages=[]
    if(p.ratio<.995)messages.push('Mẫu đã thu còn '+Math.round(p.ratio*100)+'% để vừa một trang. Phóng to để soát chữ nhỏ.')
    const missing=p.cells.filter(c=>/[□�]/u.test(c.text)).map(c=>c.ref)
    if(missing.length)messages.push('Kiểm tra chữ Hán Nôm ở ô '+missing.slice(0,6).join(', ')+(missing.length>6?'…':'.'))
    warning.textContent=messages.join(' ')
    warning.hidden=!messages.length
    $('proofName').textContent=nameOf(selected[p.i])
    $('proofIndex').textContent='Trang '+(n+1)+' / '+pages.length
    canvas.setAttribute('aria-label',f.t+', '+$('proofName').textContent+', trang '+(p.j+1))
    paint(canvas,p,128)
    canvas.parentElement.scrollTo(0,0)
    if(pages.length>1){$('proofPrev').disabled=!n;$('proofNext').disabled=n===pages.length-1}
   }
   if(pages.length>1){
    $('proofPrev').onclick=()=>{n--;show()}
    $('proofNext').onclick=()=>{n++;show()}
   }
   $('zoomSheet').onclick=()=>{$('zoomSheet').textContent=canvas.classList.toggle('zoomed')?'Thu nhỏ':'Phóng to'}
   async function output(printing){
    if(busy)return
    busy=quality.disabled=save.disabled=send.disabled=true
    try{
     const images=await encode(pages,i=>{hint.textContent='Đang tạo trang '+i+' / '+pages.length+'…';return active()},Number(quality.value))
     if(!images||!active())return
     if(printing)await print(images,pages[0])
     else download(pdf(images),'KinhSo-'+f.n+'-'+Date.now()+'.pdf')
     hint.textContent=help
    }catch(e){if(active())hint.textContent=e.message+(quality.value==='300'?' Thử chọn 225 dpi để giảm bộ nhớ.':'');else notify(e.message)}
    finally{busy=quality.disabled=save.disabled=send.disabled=false}
   }
   save.onclick=()=>output(false);send.onclick=()=>output(true)
   show()
  }catch(e){
   if(alive()||d.open&&$('proofCanvas'))modal('Chưa lập được sớ','<p>'+html(e.message)+'</p><p>Kiểm tra lại thông tin và thử lại. Bạn cũng có thể tải sổ Excel trong phần chọn mẫu.</p>',btn('close','Đóng','','btn pale'))
  }
 }
 return {open,load,calculate,layout,paint,artImages,encode,pdf}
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
 h.offerings??=[];h.sutras??=[]
 const add=(t,icon='Plus')=>btn('add',t,icon,'link add')
 if(tab==='members'){
  return '<div class="family"><div class="thead member"><span>Số</span><span>Xưng hô</span><span>Họ và tên</span><span>Giới tính</span><span>Năm sinh</span><span>Tuổi mụ / Can chi</span></div>'+
   h.members.map((m,i)=>{
    const p='members.'+i+'.',f=(k,l,ph='',a=null,num=false)=>field(p+k,l,ph,a,num)
    return '<div class="member person"><span class="sn">'+(i+1)+'</span>'+f('role','Xưng hô','',i===0?['Chủ hộ']:['',...Object.values(roleNames).filter((v,n,a)=>a.indexOf(v)===n&&v!=='Chủ hộ')])+
    '<div class="nameInput">'+f('name','Họ và tên',i?'Tên thành viên':'Tên chủ hộ')+'<small class="han" id="han'+i+'">'+html(m.han||toHan(m.name))+'</small></div>'+f('gender','Giới tính','',['','Nam','Nữ'])+f('year','Năm sinh','Năm',null,true)+
    '<span class="age" id="age'+i+'">'+age(m)+'</span><div class="rowtools">'+(i?btn('head:'+i,'','House','icon','Đặt làm chủ hộ'):'')+btn('remove:'+i,'','X','icon','Bỏ thành viên')+'</div></div>'
   }).join('')+'</div>'+add('Thêm thành viên')
 }
 const box=(items)=>'<div class="grid">'+items.join('')+'</div>'
 if(tab==='han'){
  const rows=h.members.map((m,i)=>m.name?field('members.'+i+'.han',m.name+' · Gợi ý '+toHan(m.name),'Nhập chữ đã xác nhận',null,false,true):'').filter(Boolean)
  return '<p class="hint">Gợi ý có thể sai với tên đồng âm. Chữ bạn nhập dùng cho tên Hán Nôm khi xem, in và tải PDF. Excel dùng từ điển riêng. Để trống để dùng công thức của mẫu.</p>'+ (rows.length?box(rows):'<p>Điền họ tên trong Gia quyến trước.</p>')
 }
 if(tab==='offerings'||tab==='sutras'){
  const ma=tab==='offerings',label=ma?'Tiến mã':'Tụng kinh'
  return h[tab].map((v,i)=>{
   const p=tab+'.'+i+'.'
   return '<div class="row blocktitle"><strong>'+label+' '+(i+1)+'</strong>'+btn('remove:'+i,'','Trash2','icon','Xóa dòng')+'</div>'+box([field(p+'name',ma?'Loại mã':'Tên kinh'),field(p+'quantity',ma?'Số lượng':'Số bộ','1'),...(ma?[field(p+'unit','Đơn vị','kiện')]:[])])
  }).join('')+add(ma?'Thêm loại mã':'Thêm kinh')+box([field(tab+'Note','Ghi chú '+label.toLowerCase(),'',null,false,true)])
 }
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
  s='<div class="row picked"><span>'+n+' mẫu / '+marked.size+' hộ đã chọn</span><small>Ảnh minh họa</small></div><div class="gallery">'+res.slice(start,start+size).map(v=>btn('preview:'+v.n,'<div class="printImage"><img data-thumb="'+v.n+'" alt="Mẫu '+html(v.s)+'"></div><strong>'+html(v.t)+'</strong><small>'+books[v.k]+' / '+v.paper+' / 1 trang</small>','','printCard')).join('')+'</div>'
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
 modal(v.t,'<div class="row"><strong>'+books[v.k]+' / '+html(v.s)+'</strong><span>'+v.paper+' / 1 trang</span></div><p>Đây là ảnh mẫu. Chọn <b>Xem sớ và in</b> để xem nội dung của gia đình và tải PDF.</p><div class="preview">'+window['preview'+v.k][v.n].map((png,i)=>'<img alt="Trang '+(i+1)+'" src="data:image/png;base64,'+png+'">').join('')+'</div>'+
 (picked.length?'<p><b>Xuất '+picked.length+' hộ</b> / '+html(picked.map(nameOf).join(', '))+'</p><p>Mỗi hộ in trên một tờ. Bạn có thể tải cả sổ Excel nếu muốn chỉnh sửa.</p>':'<p>Chọn hộ trong Sổ gia đình trước khi xuất tệp viết sớ.</p>'),btn('close','Đóng','','btn pale')+(picked.length?btn('export:'+n,'Tải sổ Excel','FileDown','btn outline')+btn('proof:'+n,'Xem sớ và in','','btn primary'):btn('selectHouse','Chọn hộ','UsersRound','btn primary')),true)
}
function keyOf(h){let p=h.members[0];return fold((p?.name||'')+' '+(p?.year||'')+' '+addrText(h.addresses[0]))}
function commit(){
 if(reco)stopVoice()
 const keep=batch.filter(h=>h.checked)
 if(!keep.length)return notify('Chọn ít nhất một hộ.')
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
 for(const k of ['label','group','source','notes','offeringsNote','sutrasNote'])x[k]=String(h[k]||'').slice(0,30000)
 for(const k of ['members','departed','addresses','ancestors','offerings','sutras'])x[k]=(h[k]||[]).map(obj)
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
 modal('Cách sử dụng · '+document.querySelector('meta[name=application-version]').content, '<div class="guide"><h3>1. Nhập nhanh</h3><p>Trong hồ sơ, mở Tiến mã hoặc Tụng kinh để thêm từng dòng. Mở Hán Nôm để xác nhận tên dùng cho bản in và PDF. Excel dùng từ điển riêng.</p><p>Bấm Nhấn để đọc hoặc gõ tên, năm sinh, giới tính và địa chỉ. Ngăn cách các hộ bằng một dòng trống hoặc nói “Hộ một”, “Hộ hai”. Tối đa 10 hộ mỗi lần.</p><blockquote>Chủ hộ Nguyễn Văn Minh 1990, vợ Trần Thị Lan 1991. Địa chỉ 86 Kiên Thành, Trâu Quỳ, Gia Lâm, Hà Nội. Nơi cúng Tự xứ. Ngày cúng 15/01/2026. Giờ cúng Thìn.</blockquote><p>Thêm mục bằng từ khóa “Gia tiên ông Nguyễn Văn An, mất ngày 12/3/1990” hoặc “Chính tiến con cúng cha, Nguyễn Văn Bình, nam, tuần cúng 49 ngày”. Nếu thiếu năm sinh hãy tách mỗi người bằng dấu chấm phẩy. Nên đọc rõ từng giới tính, đơn vị hành chính và kiểm tra lại.</p><h3>2. Kiểm tra và lưu</h3><p>Bấm Tách thông tin, chọn hộ và sửa trực tiếp từng ô. Giới tính, địa danh và chữ Hán Nôm là gợi ý theo quy tắc và từ điển cũ. Ô vuông là chữ chưa tra được. Bản in tính theo công thức của sổ gốc. Tuổi mụ được ước tính theo năm cúng hoặc năm hiện tại. Ngày cúng nhập theo âm lịch.</p><h3>3. Chọn mẫu viết sớ</h3><p>Trong Sổ gia đình, chọn từ 1 đến 10 hộ rồi chọn Mẫu sớ. Chọn Xem sớ và in, bổ sung thông tin cúng nếu thiếu rồi soát từng trang. Bấm Tải PDF hoặc In sớ. Mỗi hộ dùng một tờ. Với Thổ Công và Cầu An Bản Mệnh, chọn A3S ngang 470 × 300 mm và in một mặt. Muốn chỉnh sửa bằng Excel, bấm Tải sổ Excel và đổi số hộ tại ô B1 trang Chọn.</p><h3>Quyền riêng tư</h3><p>Web lưu dữ liệu tại trình duyệt, không tự đồng bộ. Sao lưu trước khi đổi máy, đổi đường dẫn hay xóa dữ liệu duyệt web. Dịch vụ đọc tiếng Việt của trình duyệt hoặc bàn phím có thể xử lý âm thanh qua mạng. Dùng bàn phím thường nếu muốn tránh truyền giọng nói.</p></div>',btn('close','Đã hiểu','Check','btn primary'))
}
function phone(){
 const url=location.origin+location.pathname
 modal("Dùng trên điện thoại",'<div class="qr">'+qrcodeSvg(url)+'</div><p>Quét mã bằng camera để mở Kính Sớ trên điện thoại.</p><p>Mã này chỉ mở trang web. Để chuyển hồ sơ, chọn <b>Sao lưu sổ gia đình</b> trên máy đang dùng, rồi chọn <b>Nhập hộ từ tệp</b> trên máy mới. Cất tệp sao lưu ở nơi riêng tư.</p>',btn("close","Đã hiểu","Check","btn primary"))
}
function qrcodeSvg(s){const q=qrcode(0,'M');q.addData(s);q.make();return q.createSvgTag({cellSize:5,margin:12,scalable:true})}
const checks={place:'Nơi cúng',day:'Ngày âm lịch',month:'Tháng âm lịch',year:'Năm âm lịch',hour:'Giờ cúng'}
const correct=(k,v)=>!!v&&({place:()=>!!clean(v),day:()=>/^\d{1,2}$/.test(v)&&+v>0&&+v<=30,month:()=>/^\d{1,2}$/.test(v)&&+v>0&&+v<=12,year:()=>/^(19|20)\d\d$/.test(v),hour:()=>!!normalizeHour(v)})[k]()
function missingFields(list){return Object.keys(checks).filter(k=>list.some(h=>!correct(k,h.ceremony[k])))}
function ceremonyPrompt(selected,key,keys,direct){
 const c=keys.map(k=>'<label class="ctrl"><span>'+checks[k]+'</span>'+(['place','hour'].includes(k)?'<select id="extra-'+k+'">'+options(['',...(k==='place'?lists.EV.slice(1):hourList)],'')+'</select>':'<input id="extra-'+k+'" inputmode="numeric" maxlength="'+(k==='year'?4:2)+'" placeholder="'+(k==='year'?'Ví dụ 2026':k==='day'?'1 đến 30':'1 đến 12')+'">')+'</label>').join('')
 modal('Bổ sung thông tin cúng','<p>Phần bổ sung chỉ dùng cho những ô còn thiếu hoặc chưa hợp lệ trong lần lập sớ này. Số hộ đã chọn là '+selected.length+' hộ.</p><div class="extra">'+c+'</div><p role="alert" id="issue"></p>',btn('close','Hủy','','btn pale')+btn((direct?'prove:':'finish:')+key,direct?'Xem sớ':'Tải sổ Excel',direct?'':'FileDown','btn primary'))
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
 case 'prev':case 'next':page+=a==='prev'?-1:1;listResults();window.scrollTo(0,0);break
 case 'preview':await preview(b);break
 case 'copy':{
  let txt=decodeURIComponent(b)
  try{await navigator.clipboard.writeText(txt);notify('Đã sao chép '+txt)}catch{modal('Sao chép chữ','<input id="toCopy" readonly value="'+html(txt)+'">');$('toCopy').select()}
  break}
 case 'proof':case 'prove':case 'export':case 'finish':{
  const direct=a==='proof'||a==='prove'
  let selected=db.filter(x=>marked.has(x.id))
  if(!selected.length||selected.length>10)return notify('Chọn từ 1 đến 10 hộ.')
  const f=forms.find(v=>v.n===b)
  const missing=missingFields(selected)
  if((a==='export'||a==='proof')&&missing.length)return ceremonyPrompt(selected,b,missing,direct)
  selected=structuredClone(selected)
  for(const k of missing){
   const v=$('extra-'+k).value.trim()
   if(!correct(k,v)){$('issue').textContent='Kiểm tra lại '+checks[k].toLowerCase()+'.';$('extra-'+k).focus();return}
   selected.forEach(h=>{if(!correct(k,h.ceremony[k]))h.ceremony[k]=v})
  }
  for(const item of selected){item.ceremony.hour=normalizeHour(item.ceremony.hour)}
  if(direct){await SoPrint.open(f,selected);break}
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
   if(last==='name'&&obj.han){delete obj.han;notify('Đã đổi tên. Hãy xác nhận lại chữ Hán Nôm.')}
   if($('age'+i)){$('age'+i).innerHTML=age(obj);$('han'+i).textContent=obj.han||toHan(obj.name)}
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


