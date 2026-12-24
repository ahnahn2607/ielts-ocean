// Live classroom - private lessons stay in the teacher collection.
(()=>{
const ABC=['A','B','C'], supported=['sheet','gapfill','vote','mcq_eliminate','info_gap','break']
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>'&#'+k.charCodeAt(0)+';')
const btn=(a,t,off=false)=>'<button data-act="'+esc(a)+'" '+(off?'disabled':'')+'>'+esc(t)+'</button>'
const list=x=>Array.isArray(x)?x:Object.values(x||{})
const display=x=>typeof x==='object'&&x?list(x).map(display).join(' / '):String(x??'')
const norm=x=>String(x??'').trim().toLowerCase().replace(/\s+/g,' ')
const pretty=x=>typeof x==='object'&&x?list(x).map(v=>'<div>'+pretty(v)+'</div>').join(''):/^https:\/\/drive\.google\.com\//.test(x)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(x)+'">Mở audio</a>':esc(x)
function safePage(html){
 const temp=document.createElement('template')
 temp.innerHTML=html
 for(const el of temp.content.querySelectorAll('*')){
  if(!['P','I','B','BR','TABLE','DIV','TBODY','TR','TD','TH','IMG'].includes(el.tagName)){el.remove();continue}
  for(const a of [...el.attributes]){
   if(a.name==='src'&&el.tagName==='IMG'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(a.value))continue
   if(a.name==='colspan'&&/^\d+$/.test(a.value))continue
   el.removeAttribute(a.name)
  }
 }
 return temp.innerHTML
}
let close=()=>{}
function start(f,user,group,resume){
 close()
 if(!user?.emailVerified){alert('Hãy xác minh email và đăng nhập lại trước khi vào phòng.');return}
 const me=user.email.toLowerCase(),host=window.IOWTest.TEACHERS.includes(me)
 const dlg=document.createElement('dialog')
 dlg.className='ml';document.body.append(dlg)
 dlg.innerHTML='<header><b>Mossy Live</b><span id="clock"></span><span id="msg" role="status"></span>'+btn('leave','Rời phòng')+'</header><main></main>'
 const $=q=>dlg.querySelector(q),main=$('main'),msg=t=>$('#msg').textContent=t
 dlg.showModal()
 let room,lesson,code,shared=true,turn='',part,card,rev={},data={},seen={},draft={},delay,offset,privateSeat='',pending=false,alive=true
 const watchers=[],subs=[]
 const doc=(...p)=>f.doc(f.db,...p),ref=(...p)=>doc('rooms',code,...p)
 const stop=a=>a.splice(0).forEach(fn=>fn())
 const key=()=>['ml',me,code,turn,room.phase].join(':')
 const read=async r=>(await f.getDoc(r)).data()
 const watch=(arr,r,fn)=>arr.push(f.onSnapshot(r,s=>{if(alive)fn(s.data())},()=>{if(alive&&arr===watchers&&r.path===ref().path){msg('Phòng đã đóng hoặc em không còn quyền truy cập.');main.innerHTML='';stop(subs)}}))
 const seat=()=>host?privateSeat:ABC.find(k=>room.seats[k]===me)
 const answer=k=>ref('answers',room.seats[k],'items',turn)
 const activity=()=>lesson?.activities.concat(lesson.extra||[]).find(a=>a.id===room.activity)
 const save=async(submitted=false)=>{
  clearTimeout(delay)
  if(!turn||room.locked||!seat()||!alive)return
  const k=key(),payload={fields:{...draft},submitted,phase:room.phase,at:f.serverTimestamp()}
  msg('Đang lưu…')
  try{await f.setDoc(answer(seat()),payload);if(alive&&key()===k){if(localStorage.getItem(k)===JSON.stringify(payload.fields))localStorage.removeItem(k);msg(submitted?'Đã nộp':'Đã lưu')}}
  catch{if(alive)msg('Chưa gửi được - bản nháp vẫn trên máy.')}
 }
 const heartbeat=async()=>{
  if(!room||room.status!=='open'||!alive||!navigator.onLine)return
  const r=ref('presence',me),before=performance.now()
  try{await f.setDoc(r,{at:f.serverTimestamp()});const stamp=(await read(r))?.at
   if(stamp)offset=stamp.toMillis()-(before+performance.now())/2
  }catch{if(alive)msg('Đang kết nối lại…')}
 }
 const now=()=>performance.now()+offset
 const tick=()=>{
  if(!room||offset==null||!room.start)return
  const mins=Math.floor((now()-room.start.toMillis())/60000),remain=Math.max(0,Math.ceil((room.timerEndsAt-now())/1000))
  $('#clock').textContent='Phút '+mins+(room.timerEndsAt?' - '+Math.floor(remain/60)+':'+String(remain%60).padStart(2,'0'):'')
  if($('#pace')&&room.opened&&!lesson.plan){
   const target=lesson.activities.slice(0,lesson.activities.indexOf(activity())).reduce((s,a)=>s+a.minutes,0)
   const diff=Math.round((room.opened.toMillis()-room.start.toMillis())/60000)-target
   $('#pace').textContent=diff===0?'Đúng lịch':(diff>0?'Chậm ':'Sớm ')+Math.abs(diff)+' phút'
  }
  for(const k of ABC){const el=$('#state'+k);if(el)el.textContent=room.seats[k]===me?'Cô nhận vai':!seen[k]||now()-seen[k]>35000?'Chưa kết nối':data[k]?.submitted&&data[k].phase===room.phase?'Đã nộp':'Đang làm'}
 }
 const timer=setInterval(tick,500),pulse=setInterval(heartbeat,15000)
 close=()=>{if(!alive)return;alive=false;stop(watchers);stop(subs);clearInterval(timer);clearInterval(pulse);clearTimeout(delay);dlg.remove()}
 dlg.oncancel=close
 const setup=()=>{
  const emails=group?.members.map(m=>m.email.toLowerCase())||[]
  main.innerHTML='<section class="join"><h2>'+(group?'Mở phòng học':'Vào phòng học')+'</h2>'+
  (group?'<p>'+esc(group.name)+'</p><label>Giáo án hoặc handout theo buổi (.json)<input type="file" accept=".json" id="file"></label>'+ABC.map((k,i)=>'<label>Ghế '+k+'<select id="seat'+k+'">'+emails.concat(me).map((e,j)=>'<option value="'+esc(e)+'" '+(j===i?'selected':'')+'>'+esc(e===me?'Cô nhận vai':e)+'</option>').join('')+'</select></label>').join('')+btn('create','Mở phòng học')+'<hr>':'')+
  '<label>Mã phòng<input maxlength="8" id="code" autocomplete="off" value="'+esc(sessionStorage.getItem('live:'+me)||'')+'"></label>'+btn('join','Vào phòng')+'</section>'
 }
 async function create(){
  if(!host||!group)return
  const seats=Object.fromEntries(ABC.map(k=>[k,$('#seat'+k).value])),members=Object.values(seats)
  if(new Set(members).size!==3||members.some(m=>!/^\S+@[^/\s]+\.\S+$/.test(m)))throw Error('Kiểm tra ba ghế và email khác nhau.')
  const file=$('#file').files[0]
  if(!file)throw Error('Chọn tệp JSON trên máy.')
  const json=await file.text(),j=JSON.parse(json)
  const sheet=j.activities?.every(x=>x.type==='sheet')
  if(!j.activities?.length||(sheet?j.totalMinutes!==120||!j.plan?.length:j.activities.reduce((s,a)=>s+a.minutes,0)!==120)||!j.activities.every(a=>a.public&&a.private))throw Error('Kiểm tra cấu trúc và thời lượng giáo án.')
  code=Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('')
  await f.runTransaction(f.db,async tx=>{
   if((await tx.get(ref())).exists())throw Error('Trùng mã, hãy mở lại.')
   const chunks=json.match(/[\s\S]{1,185000}/g)
   if(chunks.length>32)throw Error('Tệp quá lớn.')
   tx.set(doc('teacherLessons',code),{count:chunks.length,group:group.id})
   chunks.forEach((piece,i)=>tx.set(doc('teacherLessons',code+'_'+i),{piece}))
   tx.set(ref(),{seats,memberEmails:members.filter(m=>m!==me),teacherEmail:me,status:'open',start:f.serverTimestamp(),openActivity:'',locked:true,phase:0,timerEndsAt:0,points:0,skipped:[]})
  })
  await join(code)
 }
 async function join(c){
  code=c.trim().toUpperCase()
  const denial='Mã chưa đúng hoặc em chưa có trong lớp'
  if(!/^[A-Z0-9]{8}$/.test(code))throw Error(denial)
  const initial=await read(ref()).catch(()=>null)
  if(initial?.status!=='open')throw Error(denial)
  if(host){
   const head=await read(doc('teacherLessons',code))
   lesson=JSON.parse(head.json||(await Promise.all(Array.from({length:head.count},async(_,i)=>(await read(doc('teacherLessons',code+'_'+i))).piece))).join(''))
  }
  room=initial;sessionStorage.setItem('live:'+me,code)
  if(location.hash!=='#live')history.pushState(null,'','#live')
  if(host)for(const k of ABC)watch(watchers,ref('presence',room.seats[k]),d=>{seen[k]=d?.at?.toMillis();tick()})
  heartbeat()
  watch(watchers,ref(),r=>{
   if(!r||r.status!=='open'){main.textContent='Buổi học đã kết thúc.';stop(subs);stop(watchers);room=null;return}
   const changed=turn!==r.openActivity||room.phase!==r.phase
   room=r
   if(changed){
    clearTimeout(delay);delay=null;privateSeat='';stop(subs);turn=r.openActivity;data={};draft={};card=null;part=null;rev={}
    if(turn){
     const token=key()
     const sub=(path,fn)=>watch(subs,path,d=>{if(room&&token===key())fn(d)})
     sub(ref('content',turn),async d=>{
      if(!d)return
      try{
       const base=ref('content',turn)
       const raw=d.publicJson||(await Promise.all(Array.from({length:d.pieces},async(_,i)=>(await read(f.doc(base,'chunks',String(i)))).piece))).join('')
       if(!room||token!==key())return
       part={...d,public:JSON.parse(raw)};draw()
      }catch{if(room&&token===key())msg('Chưa tải được mục này. Hãy tải lại trang.')}
     })
     sub(ref('reveals',turn),d=>{rev=d||{};draw()})
     if(!host)sub(ref('cards',me,'items',turn),d=>{card=d;draw()})
     for(const k of host?ABC:[seat()])sub(answer(k),d=>{
      data[k]=d||{}
      if(!host||room.seats[k]===me){
       const cached=localStorage.getItem(key())
       if(!Object.keys(draft).length)draft=cached?JSON.parse(cached):{...d?.fields}
       if(cached&&!r.locked&&!delay&&!d?.submitted)delay=setTimeout(()=>save(),800)
       if(!main.contains(document.activeElement)||d?.submitted)draw()
      }else if(host){refresh();const b=$('[data-act=all]');if(b&&part?.type==='vote')b.disabled=!room.locked||!complete()||!!rev.all}
     })
    }
   }
   draw()
  })
 }
 function refresh(){
  for(const k of ABC){const el=$('#ans'+k);if(el)el.textContent=Object.entries(data[k]?.fields||{}).map(([id,v])=>id+' - '+display(v)).join('\n')}
  tick()
 }
 function draw(){
  if(!room)return
  const focus=document.activeElement,field=focus?.dataset?.field,pos=focus?.selectionStart
  const p=part,info='<div class="barlive"><strong>Phòng '+esc(code)+'</strong><span>Điểm nhóm '+room.points+'</span><progress max="'+(room.total||15)+'" value="'+(room.index||0)+'"></progress>'+(host?btn('share',shared?'Đang share - mở riêng':'Ẩn nội dung riêng')+btn('point','+1 điểm nhóm')+btn('end','Kết thúc'):'Ghế '+seat())+'</div>'
  main.innerHTML=info+'<div class="layout">'+(host?agenda():'')+'<section class="stage">'+(p?'<small>'+(p.type==='sheet'?'Handout - ':esc(p.minutes)+' phút - ')+(room.locked?'Đã khóa':'Đang mở')+'</small><h2>'+esc(p.title)+'</h2><p>'+esc(p.instruction)+'</p>'+(host?controls():'')+(room.phase===1?'<h3>Hãy bảo vệ đáp án</h3><p>Em giải thích lựa chọn và nộp lại một lần.</p>':'')+(host?'<div class="seats">'+ABC.map(k=>'<article><b>'+k+'</b> <small id="state'+k+'"></small>'+(!shared?'<pre id="ans'+k+'"></pre>':'')+'</article>').join('')+'</div>':'')+exercise()+results():'<h2>Chờ mở hoạt động</h2>')+'</section>'+(host&&!shared&&p?notes():'')+'</div>'
  refresh()
  if(field){const el=[...main.querySelectorAll('[data-field]')].find(e=>e.dataset.field===field);if(el&&!el.disabled){el.focus({preventScroll:true});if(pos!=null&&(el.type==='text'||el.type==='textarea'))el.setSelectionRange(pos,pos)}}
 }
 function agenda(){
  return '<nav><h3>'+esc(lesson.title||'Buổi 2')+' - 120 phút</h3>'+(lesson.plan?'<details><summary>Lịch dạy</summary>'+lesson.plan.map(r=>'<p>'+esc(r[0]+' - '+r[1])+'</p>').join('')+'</details>':'')+(turn?'<strong id="pace"></strong>':'')+lesson.checkpoints.map(x=>'<p>'+x.minute+'′ - '+esc(x.must)+'<br>'+esc(x.ifLate)+'</p>').join('')+lesson.activities.concat(lesson.extra||[]).map(a=>btn('open:'+a.id,(room.skipped.includes(a.id)?'Bỏ qua - ':room.activity===a.id?'▶ ':'')+a.title+(a.minutes?' - '+a.minutes+'′':''),!supported.includes(a.type))).join('')+'</nav>'
 }
 function notes(){
  const a=activity()
  return '<aside><h3>Chỉ giáo viên</h3>'+Object.entries(a.private).map(([k,v])=>'<h4>'+esc(k)+'</h4>'+pretty(v)).join('')+'</aside>'
 }

 const question=()=>part.public.questions?.[part.round]
 const complete=()=>ABC.every(k=>data[k]?.submitted&&data[k].phase===room.phase)
 const steps=()=>part.type==='vote'?part.public.questions.length:part.type==='info_gap'||part.type==='mcq_eliminate'?3:1
 function controls(){
  const vote=part.type==='vote',info=part.type==='info_gap',mine=ABC.find(k=>room.seats[k]===me)
  const ready=room.locked&&(!vote||complete())
  return '<div class="actions">'+btn('lock',room.locked?'Mở lại':'Khóa bài')+btn('timer','Đồng hồ')+btn('skip','Bỏ qua')+
   (steps()>1?btn('next','Tiếp '+(part.round+1)+'/'+steps(),part.round+1>=steps()||vote&&!rev.all):'')+
   (mine&&!shared?btn('stand','Nhận vai '+mine):'')+
   (part.type==='break'?'':btn('all',info?'Đối chiếu':'Lật tất cả',!ready||rev.all))+
   (lesson.knowledgeCards||[]).filter(x=>x.showAfter===room.activity).map(x=>btn('knowledge:'+x.id,'Thẻ kiến thức')).join('')+'</div>'
 }
 function exercise(){
  const p=part.public,k=seat(),student=!host||!!k
  const submitted=data[k]?.submitted&&data[k].phase===room.phase
  const disabled=!student||room.locked||submitted||!data[k]?'disabled':''
  const input=(id,options)=>{const v=draft[id]??'',attr=' data-field="'+esc(id)+'" '+disabled
   return options?'<select'+attr+'><option value="">Chọn…</option>'+options.map(o=>'<option '+(o===v?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>':'<input type="text" maxlength="350" autocomplete="off" '+attr+' value="'+esc(v)+'">'}
  const reveal=id=>host?btn('one:'+id,'Lật '+id,!room.locked||!!rev.rows?.[id]):''
  const forms={
   sheet:()=>'<div class="sheet">'+safePage(p.body)+'</div>'+(student?'<label>Câu trả lời của em<textarea data-field="reply" maxlength="8000" rows="6" '+disabled+'>'+esc(draft.reply)+'</textarea></label>':''),
   break:()=>'<p>Nghỉ 5 phút</p>',
   gapfill:()=>'<h3>'+esc(p.formTitle)+'</h3>'+esc(p.wordLimit)+(p.blanks?p.groups.map(g=>'<article>'+g.map(id=>'<label>'+esc(p.blanks.find(b=>b.id===id).label).replace('{}',()=>input(id))+reveal(id)+'</label>').join('')+'</article>').join(''):p.rows.map(r=>'<label>'+esc(r.label)+' '+esc(r.given||r.before)+(r.blank?input(r.blank)+esc(r.after)+reveal(r.blank):'')+'</label>').join(''))+(p.followUp?'<label>'+esc(p.followUp.prompt)+input(p.followUp.id)+reveal(p.followUp.id)+'</label>':''),
   vote:()=>'<h3>'+esc(question().prompt)+'</h3>'+input(question().id,question().options),
   mcq_eliminate:()=>'<h3>'+['1 - Ghi chú 2-4 từ','2 - Nghe và đánh dấu','3 - Tìm bẫy'][part.round]+'</h3>'+p.questions.filter(q=>part.round!==2||!k||q.id===p.trapHunt[k]).map(q=>'<article><b>'+esc(q.prompt)+'</b>'+q.options.map((o,i)=>'<label>'+esc(o)+' '+esc(room.carry?draft[q.id+'n'+i]:'')+' '+(part.round===2?esc(draft[q.id+'m'+i]):'')+input(q.id+['n','m','t'][part.round]+i,[null,p.marks,p.trapTypes][part.round])+'</label>').join('')+(part.round?input(q.id,q.options):'')+reveal(q.id)+'</article>').join(''),
   info_gap:()=>{
    const roles=p.rounds[part.round],r=Object.keys(roles).find(x=>roles[x]===k)
    if(!r)return '<p>'+esc(Object.entries(roles).map(([x,v])=>v+' - '+x).join(' / '))+'</p>'
    const content=r==='applicant'?pretty(card?.values||{})+pretty(card?.secretTask)+'<label>Đổi một mục'+input('change',p.fields)+'</label><label>Giá trị mới'+input('new')+'</label>':r==='interviewer'?p.fields.map((x,i)=>'<label>'+esc(x)+input('f'+i)+'</label>').join('')+pretty(p.usefulQuestions):p.observerChecklist.map((x,i)=>'<label><input type="checkbox" data-field="check'+i+'" '+(draft['check'+i]?'checked':'')+' '+disabled+'>'+esc(x)+'</label>').join('')
    return '<h3>'+esc(r)+'</h3>'+content
   }
  }
  return forms[part.type]()+((student&&part.type!=='break')?btn('submit',submitted?'Đã nộp':'Nộp bài',!!disabled):'')
 }
 function results(){
  if(host&&shared)return rev.knowledge?"<article>"+pretty(rev.knowledge)+"</article>":""
  return (rev.knowledge?'<article>'+pretty(rev.knowledge)+'</article>':'')+Object.entries(rev.rows||{}).map(([id,x])=>'<article><strong>'+esc(id)+' - '+esc(x.key)+'</strong><p>'+esc(x.why)+'</p><div class="seats">'+ABC.map(k=>'<div>'+k+' - '+esc(x.values[k])+' '+(x.ok?.[k]==null?'':x.ok[k]?'✓':'✗')+(host&&!shared&&x.ok?btn('mark:'+id+':'+k,'Đổi chấm'):'')+'</div>').join('')+'</div></article>').join('')
 }
 async function open(a,n=0){
  const id=a.id+'-'+n+'-'+crypto.randomUUID().slice(0,8),p=structuredClone(a.public),batch=f.writeBatch(f.db)
  if(a.type==='vote')for(const q of p.questions)for(let i=q.options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q.options[i],q.options[j]]=[q.options[j],q.options[i]]}
  const carry=a.type==='mcq_eliminate'&&n>0
  if(carry)for(const k of ABC)batch.set(ref('answers',room.seats[k],'items',id),{fields:data[k]?.fields||{},phase:0,submitted:false,at:f.serverTimestamp()})
  const raw=JSON.stringify(p), pieces=raw.match(/[\s\S]{1,185000}/g)
  const content=ref('content',id)
  batch.set(content,{type:a.type,title:a.title,minutes:a.minutes,instruction:a.instruction||'',...(pieces.length>1?{pieces:pieces.length}:{publicJson:raw}),round:n})
  if(pieces.length>1)pieces.forEach((piece,i)=>batch.set(f.doc(content,'chunks',String(i)),{piece}))
  if(a.type==='info_gap'){
   const c=a.private.cards[n]
   batch.set(ref('cards',room.seats[c.to],'items',id),{values:c.values,secretTask:c.secretTask||''})
  }
  batch.update(ref(),{openActivity:id,total:lesson.activities.length,activity:a.id,opened:f.serverTimestamp(),index:lesson.activities.indexOf(a)+1,locked:false,timerEndsAt:0,phase:0,carry})
  await batch.commit()
 }
 async function reveal(only){
  if(!room.locked)return
  const a=activity(),p=part.public,priv=a.private,rows={...rev.rows},vote=a.type==='vote'
  const answers=Object.fromEntries(await Promise.all(ABC.map(async k=>[k,(await read(answer(k)))||{}])))
  const values=id=>Object.fromEntries(ABC.map(k=>[k,String(answers[k].fields?.[id]??'')]))
  if(vote){
   if(!ABC.every(k=>answers[k].submitted&&answers[k].phase===room.phase))return
   if(!room.phase&&new Set(Object.values(values(question().id))).size>1){
    await f.setDoc(ref('teacher','first'+turn),values(question().id))
    await f.updateDoc(ref(),{locked:false,phase:1});return
   }
  }
  if(a.type==='sheet'){rows.reply={key:'Bài làm',values:values('reply')}}else if(a.type==='info_gap'){
   const roles=p.rounds[part.round],v=answers[roles.applicant].fields||{},base=priv.cards[part.round].values
   p.fields.forEach((name,i)=>{rows['f'+i]={key:name+' - '+(v.change===name?v.new:base[name]),values:values('f'+i)}})
  }else{
   const targets=[...priv.answers]
   if(p.followUp)targets.push({id:p.followUp.id,explain:priv.followUpAnswer})
   for(const x of targets){
    if((vote&&x.id!==question().id)||(only&&x.id!==only)||rows[x.id])continue
    const key=x.accept?.join(' / ')??(x.correct!=null?a.public.questions.find(q=>q.id===x.id).options[x.correct]:'')
    const vs=values(x.id),row={key,why:x.explain||x.evidence||'',values:vs}
    if(x.accept||x.correct!=null)row.ok=Object.fromEntries(ABC.map(k=>[k,(x.accept||[key]).some(v=>norm(v)===norm(vs[k]))]))
    if(vote&&room.phase){const first=await read(ref('teacher','first'+turn));for(const k of ABC)vs[k]=first[k]+' → '+vs[k]}
    rows[x.id]=row
   }
  }
  await f.setDoc(ref('reveals',turn),{rows,all:!only},{merge:true})
 }
 dlg.oninput=e=>{
  const el=e.target,id=el.dataset.field;if(!id)return
  draft[id]=el.type==='checkbox'?el.checked:el.value
  localStorage.setItem(key(),JSON.stringify(draft));clearTimeout(delay);delay=setTimeout(()=>save(),800)
 }
 async function action([a,b,c]){
  if(a==='leave'){close();history.replaceState(null,'','#');return}
  if(a==='join')return join($('#code').value)
  if(a==='create')return create()
  if(a==='submit'){
   if(part.type==='vote'&&!draft[question().id])throw Error('Em hãy chọn đáp án.')
   if(part.type==='info_gap'&&part.public.rounds[part.round].applicant===seat()&&(!draft.change||!draft.new?.trim()))throw Error('Em cần đổi một thông tin.')
   if(part.type==='mcq_eliminate'&&!part.round&&part.public.questions.some(q=>q.options.some((o,i)=>!/^\S+(?:\s+\S+){1,3}$/.test((draft[q.id+'n'+i]||'').trim()))))throw Error('Mỗi phương án cần 2-4 từ.')
   return save(true)
  }
  if(!host)return
  if(a==='share'){shared=!shared;privateSeat='';draft={};card=null;draw();return}
  if(a==='stand'&&!shared){privateSeat=ABC.find(k=>room.seats[k]===me);draft={...data[privateSeat]?.fields};card=await read(ref('cards',me,'items',turn));draw();return}
  if(a==='open')return open(lesson.activities.concat(lesson.extra||[]).find(v=>v.id===b))
  if(a==='next')return open(activity(),part.round+1)
  if(a==='all'||a==='one')return reveal(b)
  if(a==='mark')return f.updateDoc(ref('reveals',turn),{['rows.'+b+'.ok.'+c]:!rev.rows[b].ok[c]})
  if(a==='knowledge')return f.setDoc(ref('reveals',turn),{knowledge:lesson.knowledgeCards.find(x=>x.id===b)},{merge:true})
  if(a==='end'&&confirm('Đóng phòng cho cả lớp?'))return f.updateDoc(ref(),{locked:true,status:'closed'})
  if(a==='timer'){
   const seconds=Number(prompt('Số giây (0 để tắt)',part.public.roundSeconds||60))
   if(offset!=null&&seconds>=0&&seconds<=7200)return f.updateDoc(ref(),{timerEndsAt:seconds?Math.round(now()+seconds*1000):0})
  }
  if(a==='point')return f.updateDoc(ref(),{points:room.points+1})
  if(a==='lock')return f.updateDoc(ref(),{locked:!room.locked})
  if(a==='skip')return f.updateDoc(ref(),{skipped:[...new Set([...room.skipped,room.activity])],locked:true,openActivity:'',timerEndsAt:0})
 }
 dlg.onclick=async e=>{const a=e.target.dataset.act;if(!a||pending)return;pending=true;try{msg('');await action(a.split(':'))}catch(err){msg(err.code?'Không thể thực hiện - kiểm tra quyền và mạng.':err.message)}finally{pending=false}}
 setup()
 if(resume&&$('#code').value)join($('#code').value).catch(e=>msg(e.message))
}
window.MossyLive={start,close:()=>close()}
})()
