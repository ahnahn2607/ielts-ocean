(()=>{
const courses=window.MossyCourses, E=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';'),art=n=>'<span aria-hidden="true" class="mw-art" style="--x:'+n%4*100/3+'%;--y:'+Math.floor(n/4)%4*100/3+'%"></span>',by=id=>document.getElementById(id),btn=(k,t,c='')=>'<button type="button" class="btn '+c+'" data-do="'+k+'">'+E(t)+'</button>';
let ready,api,track='g',sid=0,sheets={},dbRef,active;
const records=()=>api.data().__mw??={}, rec=k=>records()[k]||{}, save=()=>api.save(),status=s=>{if(by('mw-status'))by('mw-status').textContent=s};
function init(a){
 api=a;sid++;dbRef=null;sheets={};active=null;by('mw').replaceChildren();by('mw').hidden=true;by('vLib').hidden=false;
 const id=sid,f=a.fb(),m=a.mail();
 courses.length=0;
 ready=courseCatalog({}, {},()=>id===sid);
 if(!f||!m)return;
 const ref=f.doc(f.db,'assignments',m);
 ready=Promise.all([ready,f.getDoc(ref)]).then(async ([,s])=>{if(id!==sid||a.mail()!==m||!s.exists())return;
 if(s.data().teacher)dbRef=ref;
 await courseCatalog(s.data().gtKeys,s.data().mwLessons,()=>id===sid);if(id!==sid||!s.data().teacher)return;sheets=s.data().sheets||{};if(by('mw-paper'))paper();for(const [k,r] of Object.entries(records()))if(r.pending)push(k,r)}).catch(()=>status('Chưa kết nối được với giáo viên.'));
}
function push(key,r){
 const f=api.fb(),id=sid,ref=dbRef;
 if(!ref){status('Đã lưu trong hồ sơ học. Chưa kết nối với giáo viên.');return}
 const {pending,...data}=r;status('Đang gửi…');
 f.updateDoc(ref,{['done._study.'+key]:data}).then(()=>{if(sid!==id||rec(key)!==r)return;delete r.pending;save();if(active===key)status('Giáo viên đã có thể xem tiến độ.')}).catch(()=>{if(id===sid&&active===key)status('Chưa gửi được. Mở lại trang để thử đồng bộ.')})
}
function log(k,d){active=k;let r=records()[k]={...d,at:Date.now(),pending:true};save();push(k,r)}
function report(data){
 const rows=Object.values(data?.done?._study||{}).filter(r=>r&&r.title&&Number.isFinite(r.at)).sort((a,b)=>b.at-a.at);
 if(!rows.length)return 'Chưa ghi nhận bài học trên Mossy.';
 return rows.filter(r=>r.finished).length+'/'+rows.length+' bài đã hoàn thành · '+rows.filter(r=>!r.finished).length+' bài đang làm';
}
function watch(container,f,email){
 if(!container||!f||!email)return;
 const ref=f.doc(f.db,'assignments',email),off=f.onSnapshot(ref,s=>{
 if(!container.isConnected)return;
 const d=s.data()||{},rows=Object.values(d.done?._study||{}).filter(r=>r&&r.title&&Number.isFinite(r.at)).sort((a,b)=>b.at-a.at);
 container.innerHTML='<h3>Tiến độ trên Mossy</h3><p><a target="_blank" rel="noopener" href="https://mossy-live-demo-2607.politeturtle257.chatgpt.site/">Tải handout từ Mossy Live ↗</a></p><b>'+report(d)+'</b>'+rows.map(r=>'<details><summary>'+E(r.title)+' · '+E(r.count)+'/'+E(r.total)+(r.correct!=null?' · Đúng '+E(r.correct):'')+' · '+(r.finished?'Đã xong':'Đang làm')+'</summary><small>Cập nhật '+new Date(r.at).toLocaleString('vi-VN')+'</small><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+E(r.answer||'')+'</p></details>').join('')+'<p><label>Gửi handout từ Mossy Live <input type="file" accept=".json" style="max-width:100%"></label></p><small role="status"></small>';
 container.querySelector('input').onchange=async e=>{let msg=container.querySelector('[role=status]');try{let file=e.target.files[0];if(!file)return;let {lessons}=JSON.parse(await file.text());if(!Array.isArray(lessons)||!lessons.length||lessons.length>15)throw Error();
 const patch={};for(const l of lessons){if(!/^[gu]([1-9]|1[0-5])$/.test(l.id)||!Array.isArray(l.parts)||!Array.isArray(l.words)||typeof l.sheet!=='string'||l.sheet.length>50000||!l.sheet.toUpperCase().includes(l.title.toUpperCase()))throw Error();
 const {id,title,parts,words,skills,sheet,goal}=l;patch['mwLessons.'+id]={id,title,parts,words,skills,sheet,goal}}
 if(!container.isConnected||!confirm('Gửi '+lessons.length+' buổi ('+lessons[0].title+'…) cho '+email+'?'))return;
 await f.updateDoc(ref,patch);container.querySelector('[role=status]').textContent='Đã gửi. Học sinh tải lại trang để nhận.'}catch{msg.textContent='Chưa gửi được. Kiểm tra tệp và lịch học sinh.'}}
 },()=>container.textContent='Không đọc được tiến độ. Kiểm tra quyền truy cập.');
 const ob=new MutationObserver(()=>{if(!container.isConnected){off();ob.disconnect()}});ob.observe(document.body,{subtree:true,childList:true})
}
function library(nodes,next){
 const box=by('vList'),cur=nodes.find(x=>x.id===next)||nodes[0];if(!cur)return;
 const total=nodes.reduce((s,x)=>s+x.st.l,0);
 box.innerHTML='<div class="mw-banner"><div><small>B1–B2 · Đã học '+total+'/'+nodes.length*40+' từ và cụm từ</small><h2>'+E(cur.name)+'</h2><div class="mw-row"><button class="btn pri" data-vt="'+cur.id+'">'+(cur.st.started?'Học tiếp':'Bắt đầu')+' →</button>'+btn('course','Giáo trình & Mossy Test')+'</div></div>'+art(nodes.indexOf(cur))+'</div><div class="mw-tools"><b>Chủ đề của bạn</b><input aria-label="Tìm chủ đề" placeholder="Tìm chủ đề…" type="search"></div><div class="mw-grid"></div>';
 box.querySelector('[data-do]').onclick=()=>open();
 const draw=q=>box.querySelector('.mw-grid').innerHTML=nodes.map((x,n)=>!x.name.toLowerCase().includes(q)?'':'<article class="mw-card"><button data-vt="'+x.id+'">'+art(n===16?14:n)+'<b>'+E(x.name)+'</b></button><progress aria-label="Đã học" value="'+x.st.l+'" max="40"></progress><small>'+x.st.l+'/40 đã học · '+x.st.m+' đã thuộc</small><div class="mw-row"><button class="btn" data-vt="'+x.id+'">'+(x.st.done?'Ôn lại':x.st.started?'Học tiếp':'Bắt đầu')+'</button>'+(x.st.started?'<button class="linkbtn" data-vreset="'+x.id+'">Đặt lại</button>':'')+'</div></article>').join('')||'Không có chủ đề phù hợp.';
 draw('');box.querySelector('input').oninput=e=>draw(e.target.value.trim().toLowerCase())
}
let lesson;
function paper(){let b=by('mw-paper');if(!b)return;b.textContent=lesson.sheet||sheets[lesson.id]||'Dùng handout giáo viên gửi kèm để xem đề, hình và audio.'}
function screen(html,click){
 const b=by('mw');b.hidden=false;by('vLib').hidden=true;by('vLearn').hidden=true;
 b.innerHTML=html+'<p class="small" role="status" id="mw-status"></p>';b.onclick=e=>{let k=e.target.closest('[data-do]')?.dataset.do;if(k)click(k)};b.scrollIntoView({block:'start'})
}
async function open(id){
 const token=sid;await ready;if(token!==sid)return;
 if(id)track=id[0];history.replaceState(null,'',id&&id.length>1?'#bai-'+id:'#tu-vung');
 lesson=courses.find(x=>x.id===id);
 if(!lesson){screen('<div class="mw-tools">'+btn('back','← Từ vựng')+'<div class="mw-row">'+btn('g','Lớp nhóm',track==='g'?'pri':'')+btn('u','1 kèm 1',track==='u'?'pri':'')+btn('g15','Mossy Test')+'</div></div><div class="mw-grid">'+courses.filter(l=>l.id[0]===track).map((l,i)=>'<article class="mw-card"><button data-do="'+l.id+'">'+art(i)+'<b>'+E(l.title)+'</b></button><small>Buổi '+(i+1)+' · '+E(l.skills)+'</small>'+btn(l.id,'Mở buổi học')+'</article>').join('')+'</div>',k=>{if(k==='back'){by('mw').hidden=true;by('vLib').hidden=false}else open(k)});return}
 const match=lesson;
 if(match.read){screen('<p>Đang mở handout…</p>',()=>{});try{await match.read()}catch{status('Không tải được handout.')}if(token!==sid||match!==lesson)return}
 const l=lesson,parts=l.id==='g15'?[['Listening · 40 câu'],['Reading · 40 câu'],['Writing Task 1'],['Writing Task 2']]:l.parts;
 const key=i=>l.id+'p'+i,done=parts.filter((_,i)=>rec(key(i)).finished).length;
 const header='<div class="mw-tools">'+btn('list','← Các buổi học')+'<small>Buổi '+id.slice(1)+' · '+E(l.skills)+'</small></div>',sheet='<a href="'+l.link+'" target="_blank" rel="noopener">Mở giáo trình gốc ↗</a><details><summary>Handout của buổi học</summary><div id="mw-paper" style="white-space:pre-wrap;max-height:48vh;overflow:auto"></div></details>';
 if(!parts.length){screen(header+'<div class="mw-sheet"><h2>'+E(l.title)+'</h2><p>Chưa nhận bài cho buổi này. Hãy kiểm tra tài khoản hoặc nhờ giáo viên gửi handout.</p>'+sheet+'</div>',()=>open());paper();return}
 screen(header+'<div class="mw-banner"><div><small>'+done+'/'+parts.length+' bài đã nộp</small><h2>'+E(l.title)+'</h2>'+(l.words.length?btn('quiz',rec(id+'v').finished?'Ôn lại từ vựng':'Ghép nghĩa · '+l.words.length+' từ','pri'):'Giáo viên sẽ phát đề khi bắt đầu từng phần. Speaking thi trực tiếp.')+'</div>'+art(+id.slice(1)-1)+'</div><div class="mw-sheet">'+sheet+(l.goal?'<details><summary>Mục tiêu buổi học</summary>'+E(l.goal)+'</details>':'')+parts.map(([x,hw],i)=>(hw&&!parts[i-1]?.[1]?'<h3>Bài tập về nhà</h3>':'')+btn('p'+i,(rec(key(i)).finished?'✓ ':rec(key(i)).answer?'Đang làm · ':'')+x,'mw-select')).join('')+'</div>',k=>{if(k==='list')open();else if(k==='quiz')quiz(l);else edit(+k.slice(1))});paper();
 function edit(i){
 const k=key(i),r=rec(k),n=id==='g15'&&i<2?40:1,values=n===40?(r.values||[]):[r.answer||''],title=l.title+' · '+parts[i][0];
 screen('<div class="mw-sheet">'+btn('return','← '+l.title)+'<h2>'+E(parts[i][0])+'</h2>'+sheet+(n===40?'<div class="mw-answers">'+Array.from({length:n},(_,j)=>'<label>'+(j+1)+'<input maxlength="70" autocomplete="off" value="'+E(values[j])+'"></label>').join('')+'</div>':'<textarea aria-label="Bài làm" maxlength="6500" spellcheck="false" placeholder="Nhập câu trả lời theo thứ tự trong handout…">'+E(values[0])+'</textarea>')+'<p id="mw-count"></p><div class="mw-row">'+btn('save','Lưu nháp')+btn('finish','Nộp bài','pri')+'</div></div>',a=>{if(a==='return'){if(dirty)write(false);open(id);return}write(a==='finish')});paper();
 const inputs=[...by('mw').querySelectorAll('textarea,input')];let dirty=false,timer;
 const read=()=>inputs.map(x=>x.value.trim()),count=()=>by('mw-count').textContent=n===40?read().filter(Boolean).length+'/40 câu đã điền':(read()[0].match(/\S+/g)||[]).length+' từ';
 function write(finish){clearTimeout(timer);let values=read(),c=values.filter(Boolean).length;if(!c||finish&&c<n){status('Điền đủ câu trả lời trước khi nộp.');return}
 dirty=false;log(k,{title,count:c,total:n,finished:finish,answer:n===1?values[0]:values.map((x,j)=>(j+1)+'. '+x).join('\n'),...(n===40?{values}:{})});by('mw-count').textContent=finish?'Đã nộp trong hồ sơ học.':'Đã lưu nháp.'}
 count();if(r.finished)by('mw-count').textContent='Đã nộp';for(let x of inputs)x.oninput=()=>{dirty=true;count();clearTimeout(timer);let s=sid;timer=setTimeout(()=>{if(s===sid&&x.isConnected&&dirty)write(false)},1100)}
 }
}
function quiz(l){
 const k=l.id+'v',words=l.words,old=rec(k),answers=old.finished?[]:[...(old.choices||[])],shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function draw(){
 const i=answers.length,w=words[i],right=answers.filter((x,n)=>x===n).length;
 if(!w){screen('<div class="mw-sheet">'+art(0)+'<h2>Đúng '+right+'/'+i+' câu</h2>'+answers.map((x,n)=>x===n?'':'<p>'+E(words[n][0])+' · '+E(words[n][1])+'</p>').join('')+btn('back','Về buổi học')+btn('again','Ôn lại','pri')+'</div>',a=>a==='back'?open(l.id):quiz(l));return}
 const options=shuffle([i,...shuffle(words.map((_,n)=>n).filter(n=>n!==i)).slice(0,3)]);
 let locked=false;
 screen('<div class="mw-sheet"><div class="mw-tools">'+btn('back','← '+l.title)+'<small>Câu '+(i+1)+'/'+words.length+'</small></div><progress max="'+words.length+'" value="'+i+'"></progress><div class="mw-tools"><h2>'+E(w[0])+'</h2>'+art(+l.id.slice(1)-1)+'</div>'+options.map(n=>btn('a'+n,words[n][1],'mw-select')).join('')+'<div id="feedback" aria-live="polite"></div></div>',a=>{
 if(a==='back')return open(l.id);if(a==='next')return draw();if(locked)return;locked=true;
 const j=+a.slice(1);answers.push(j);
 for(const b of by('mw').querySelectorAll('.mw-select')){b.disabled=true;if(b.dataset.do==='a'+i)b.classList.add('good');else if(b.dataset.do===a)b.classList.add('bad')}
 by('feedback').innerHTML='<p>'+(j===i?'Đúng rồi!':'Đáp án đúng là '+E(w[1])+'.')+'</p><p>'+E(w[2])+'</p>'+btn('next',i+1===words.length?'Xem kết quả':'Câu tiếp →','pri');
 log(k,{title:l.title+' · Ghép nghĩa',choices:answers.slice(),correct:right+Number(j===i),count:i+1,total:words.length,finished:i+1===words.length})
 })
 }draw()
}
window.MW={open,init,library,art,report,watch,log,reset(){sid++;courses.length=0;lesson=null;sheets={};dbRef=null;by('mw').replaceChildren();by('mw').hidden=true}}
})();
