(function(){
const mqEscape=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const path=states=>`<div class="mq-path" aria-hidden="true">${states.map(s=>`<span class="${s}"></span>`).join('')}</div>`;
const trail=(n,i)=>path(Array.from({length:n},(_,j)=>j<i?'hit':j===i?'now':''));
function feature(host,skill){
 if(skill==='Speaking'){
  host.innerHTML='<div class="mq mq-cover"><div><h3>Thử thách nói một lượt</h3><p>Rút câu hỏi, chuẩn bị ý rồi nói theo đồng hồ.</p><a class="mq-btn mq-main" href="#cham-speaking">Vào luyện nói →</a></div></div>';return;
 }
 if(skill!=='Reading')return;
 const tasks=[
 ['Which sentence shows that people could borrow books for longer?',['The library opened a new reading room in May.','The loan period was extended from two weeks to four.','Most readers visited the library on Fridays.'],1,'borrow books for longer ↔ the loan period was extended'],
 ['Which change reduced the amount of water used?',['Drip irrigation cut water consumption by one third.','The farm employed three additional workers.','A larger tank allowed the farm to store more rainwater.'],0,'reduced the amount used ↔ cut consumption. Bể lớn hơn chỉ nói về sức chứa.'],
 ['What evidence suggests the experiment needs to be repeated?',['Participants completed the task in pairs.','The experiment took place in a quiet room.','The sample was too small to draw firm conclusions.'],2,'too small to draw firm conclusions cho thấy chưa đủ bằng chứng để kết luận.'],
 ['Which sentence describes a benefit that researchers did not predict?',['As expected, the new route shortened travel times.','To the team’s surprise, local shops also attracted more customers.','The trial ran for six weeks.'],1,'did not predict ↔ to the team’s surprise'],
 ['Which sentence challenges the idea that all birds migrated?',['The researchers attached tags to twenty birds.','Most of the birds flew south in September.','Three tagged birds stayed in the valley all winter.'],2,'all bị bác bỏ bởi ba cá thể ở lại suốt mùa đông.'],
 ['Which sentence shows that cost prevented wider use?',['Many schools could not afford the equipment.','Teachers were given a week of training.','Several pupils asked to use the devices at home.'],0,'cost prevented wider use ↔ could not afford'],
 ['Where is the change attributed to several causes?',['The river level fell sharply in July.','Both lower rainfall and increased irrigation contributed to the decline.','Scientists measured the water level every day.'],1,'several causes ↔ both … and … contributed to'],
 ['Which sentence indicates that the improvement was temporary?',['The team collected data for two years.','The new system was introduced in spring.','By autumn, waiting times had returned to their original levels.'],2,'temporary ↔ returned to their original levels'],
 ['Which sentence shows that the service was available at no extra cost?',['Admission to the exhibition was included in the ticket price.','The museum offered a discount to students.','Visitors could book guided tours online.'],0,'at no extra cost ↔ included in the ticket price. Giảm giá vẫn có thể phải trả thêm.']
 ];
 const mix=a=>{const b=a.slice();for(let i=b.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 let pool,i,miss;
 const box=document.createElement('div');host.replaceChildren(box);
 function intro(){
  box.className='mq mq-cover';
  box.innerHTML='<div><span class="mq-label">Reading · 3 câu mỗi lượt</span><h3>Săn bằng chứng</h3><p>Đọc câu hỏi và tìm câu tiếng Anh chứa bằng chứng phù hợp.</p><div class="mq-line"><button type="button" class="mq-main">Chơi ngay →</button><a class="mq-btn" href="rvocab.html">Ghép cặp từ Reading</a></div></div>';
  box.querySelector('button').onclick=()=>begin(mix(tasks).slice(0,3));
 }
 function begin(list){pool=list;i=0;miss=[];show()}
 function show(){
  box.className='mq';
  if(i===pool.length){
   box.innerHTML=`<h3>Đúng ${i-miss.length}/${i} câu</h3>${trail(i,i)}<div class="mq-line"><button type="button" class="mq-main">${miss.length?'Thử lại câu sai':'Chơi lượt mới'}</button><button type="button" data-exit>Về Reading</button></div>`;
   box.querySelector('button').onclick=()=>begin(miss.length?miss:mix(tasks).slice(0,3));box.querySelector('[data-exit]').onclick=intro;return;
  }
  const [q,answers,key,why]=pool[i],order=mix([0,1,2]);
  box.innerHTML=`<div class="mq-line mq-space"><b class="mq-label">Săn bằng chứng · Câu ${i+1}/${pool.length}</b><button type="button" class="mq-small">Thoát</button></div>${trail(pool.length,i)}<h3>${q}</h3><div class="mq-stack">${order.map((n,j)=>`<button type="button" class="mq-answer"><b>${'ABC'[j]}</b>${answers[n]}</button>`).join('')}</div><div role="status"></div>`;
  box.querySelector('button').onclick=intro;
  const opts=[...box.querySelectorAll('.mq-answer')];
  opts.forEach((b,j)=>b.onclick=()=>{
   opts.forEach(x=>x.disabled=true);opts[order.indexOf(key)].classList.add('mq-right');
   const ok=order[j]===key;if(!ok){miss.push(pool[i]);b.classList.add('mq-wrong')}
   const fb=box.lastElementChild;fb.innerHTML=`<p class="mq-win"><b>${ok?'Đúng rồi!':'Bằng chứng ở câu '+ 'ABC'[order.indexOf(key)]+'.'}</b> ${why}</p><button class="mq-main" type="button">${i+1===pool.length?'Xem kết quả':'Câu tiếp →'}</button>`;
   fb.querySelector('button').onclick=()=>{i++;show()};fb.querySelector('button').focus({preventScroll:true});
  });
 }
 intro();
}
function listen(box,cur,idx,go){
 const start=Math.floor(idx/5)*5, list=cur.segs.slice(start,start+5).map((_,i)=>start+i),self=cur.selfCheck;
 const states=list.map(i=>self?(cur.selfDone?.[i]?'hit':''):cur.scores?.[i]==null?'':cur.scores[i]===100?'hit':'miss');
 const n=states.filter(Boolean).length,bad=list.filter((_,j)=>states[j]==='miss'),perfect=n-bad.length;
 const msg=n===list.length?(bad.length?'Đã xong chặng · Còn '+bad.length+' câu cần nghe lại':self?'Đã đối chiếu cả chặng':'Trọn chặng chính xác!'):`${n}/${list.length} ${self?'đoạn đã đối chiếu':'câu đã làm'}`;
 box.innerHTML=`<div class="mq-line mq-space"><b class="mq-label">Chặng ${1+start/5}/${Math.ceil(cur.segs.length/5)}</b><span class="mq-chip">${msg}</span></div>${path(states.map((s,j)=>s||(list[j]===idx?'now':'')))}<div class="mq-line mq-space"><small>${self?'Tự đối chiếu với phụ đề':perfect+' câu đúng hoàn toàn'}</small>${bad.length?'<button class="mq-small" type="button">Nghe lại câu sai</button>':n===list.length&&start+n<cur.segs.length?'<button type="button" class="mq-small">Sang chặng tiếp →</button>':''}</div>`;
 const btn=box.querySelector('button');if(btn)btn.onclick=()=>go(bad.find(i=>i!==idx)??bad[0]??start+n,true);
}
function puzzle(box,items){
 const pool=items.map(([en,,vi])=>[en.replace(/\([^)]*\)/g,' ').replace(/\s+/g,' ').trim(),vi]).filter(([s])=>s.length>1&&s.length<=72&&!s.includes('/')).slice(0,5);
 if(!pool.length){box.hidden=true;return}
 let i=0,first=0;
 box.hidden=false;
 const fold=()=>{box.innerHTML='<div class="mq-line mq-space"><b class="mq-label">Ôn nhanh các từ vừa học</b><button type="button" class="mq-small">Chơi ráp từ →</button></div>';box.querySelector('button').onclick=()=>{i=first=0;draw()}};
 function draw(){
  if(i===pool.length){box.innerHTML=`<h3>Ráp đúng ngay lần đầu ${first}/${i}</h3><button type="button">Đóng</button>`;box.querySelector('button').onclick=fold;return}
  const [target,meaning]=pool[i],sep=target.includes(' ')?' ':'',parts=target.split(sep),order=parts.map((_,j)=>j);
  for(let k=order.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[order[k],order[j]]=[order[j],order[k]]}
  if(order.map(j=>parts[j]).join(sep)===target)order.push(order.shift());
  let chosen=[],clean=true;
  box.innerHTML=`<div class="mq-line mq-space"><b class="mq-label">Ráp ${sep?'cụm từ':'chữ'} · ${i+1}/${pool.length}</b><button type="button" data-stop>Thoát</button></div>${trail(pool.length,i)}<h3>${mqEscape(meaning)}</h3><div class="mq-bowl mq-focus" aria-live="polite"></div><div class="mq-line" data-pieces>${order.map(j=>`<button type="button">${mqEscape(parts[j])}</button>`).join('')}</div><p role="status"></p><div class="mq-line"><button type="button" data-undo>Gỡ mảnh cuối</button><button type="button" data-hint>Xem gợi ý</button><button type="button" class="mq-main" hidden>Tiếp →</button></div>`;
  const qs=s=>box.querySelector(s),buttons=[...box.querySelectorAll('[data-pieces] button')];
  qs('[data-stop]').onclick=fold;qs('[data-undo]').onclick=()=>{chosen.pop();paint()};
  qs('[data-hint]').onclick=()=>{clean=false;qs('[role=status]').textContent=target};
  qs('.mq-main').onclick=()=>{i++;draw()};
  function paint(){
   const val=chosen.map(j=>parts[j]).join(sep);
   qs('.mq-bowl').textContent=val||'Chọn các mảnh theo đúng thứ tự';
   buttons.forEach((b,k)=>b.disabled=chosen.includes(order[k]));
   qs('[data-undo]').disabled=!chosen.length;qs('[role=status]').textContent='';
   if(val===target){
    if(clean)first++;qs('[role=status]').textContent='Chính xác!';qs('.mq-main').hidden=false;qs('[data-undo]').disabled=true;qs('[data-hint]').disabled=true;
   }else if(chosen.length===parts.length){clean=false;qs('[role=status]').textContent='Chưa khớp. Gỡ mảnh cuối hoặc xem gợi ý nhé.'}
  }
  buttons.forEach((b,k)=>b.onclick=()=>{chosen.push(order[k]);paint()});paint();
 }
 fold();
}
window.MossyQuests={feature,listen,puzzle,trail};
})();