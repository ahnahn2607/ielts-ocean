/* Mossy · Teacher classroom workspace, lesson plans and shared-device activities. */
(function(){
'use strict';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const days=['T2','T3','T4','T5','T6','T7','CN'];
const links=[['','Không gắn link'],['#reading','Reading'],['#writing','Writing'],['#dictation','Dictation'],['#speaking','Speaking'],['#cham-speaking','Chấm Speaking'],['#hoc-tu-vung','Từ vựng']];
const plans=[
{title:'Starting Somewhere New · Reading & Writing',skills:'True / False / Not Given · Table Completion · Task 1: Introduction & Overview',steps:[[10,'Warm-up · New beginnings'],[20,'Dạy cách tìm evidence và phân biệt F / NG'],[20,'Evidence Hunt — mỗi bạn chọn đáp án và giải thích'],[15,'Paraphrase Match & Table Completion'],[10,'Nghỉ'],[20,'Dạy Introduction & Overview từ biểu đồ tĩnh'],[15,'Overview Lab — cùng chọn hai đặc điểm chính'],[10,'Exit ticket cá nhân & chữa lỗi']],games:['evidence','paraphrase','overview'],hw:[['Reading: luyện 5 câu TFNG, ghi evidence','#reading',15],['Writing: viết Introduction + Overview cho biểu đồ đã học','#writing',15],['Ôn 5 cụm từ Unit 1','#hoc-tu-vung',10]]},
{title:'Starting Somewhere New · Listening & Speaking',skills:'Form Completion · Prediction · Speaking Part 1: answer + reason/detail',steps:[[10,'Ôn bài cũ theo lỗi từng bạn'],[15,'Dự đoán loại từ và cách ghi số, tên'],[20,'Information Gap — xoay vòng vai'],[15,'Listening Form Completion và chữa spelling'],[10,'Nghỉ'],[15,'Speaking Part 1: direct answer + reason/detail'],[25,'Speaking Carousel — 3 vòng, đổi vai'],[10,'Exit ticket & feedback']],games:['gap','speaking'],hw:[['Listening: nghe lại form đã học, sửa spelling và số','#dictation',15],['Speaking: thu âm 3 câu Part 1 theo cấu trúc đã học','#cham-speaking',15]]}];
const quiz={
evidence:{name:'Evidence Hunt',desc:'Mỗi bạn chọn đáp án riêng; cả nhóm tìm câu chứng minh trước khi lật đáp án.',context:'New Roots Club began in September with 18 students. At first, the club met in the library, but in November it moved to a larger room near the school garden. Members practise English in pairs and share tips about settling into a new school. Joining is free, although members must bring their own notebook. The club now meets every Wednesday.',qs:[
['The club started with 18 students.',['True','False','Not Given'],0,'“began in September with 18 students” — trùng trực tiếp.'],
['The club still meets in the library.',['True','False','Not Given'],1,'Tháng 11 đã chuyển sang phòng khác.'],
['Most members are international students.',['True','False','Not Given'],2,'Không nói quốc tịch hoặc tỷ lệ thành viên.'],
['Members pay a fee to join.',['True','False','Not Given'],1,'“Joining is free” — trái với pay a fee.'],
['The club meets once a week on Wednesday.',['True','False','Not Given'],0,'“every Wednesday” — mỗi thứ Tư.']]},
paraphrase:{name:'Paraphrase Match',desc:'Chọn cách diễn đạt tương đương, giải thích từ khóa.',qs:[
['be accustomed to',['be used to','be afraid of','be opposed to'],0,'be accustomed to = be used to'],
['adapt to a new environment',['avoid change','adjust to new surroundings','leave a familiar place'],1,'adapt = adjust'],
['perceive something as useful',['consider it useful','make it useful','find it difficult'],0,'perceive ... as = regard / consider ... as'],
['place a high value on independence',['lose independence','highly appreciate independence','depend on others'],1,'place a high value on = highly appreciate'],
['be intrigued by a new culture',['be curious about it','be disappointed by it','be familiar with it'],0,'intrigued = interested / curious']]},
overview:{name:'Overview Lab',desc:'Cùng tìm điểm nổi bật từ dữ liệu tĩnh, chưa cần viết cả bài.',context:'Số thành viên các CLB ở một trường (2026): Art 45 · Sport 80 · Music 30 · English 65.',qs:[
['Đặc điểm nào nổi bật nhất?',['Sport cao nhất, Music thấp nhất','Art cao nhất','Tất cả bằng nhau'],0,'80 là lớn nhất và 30 thấp nhất.'],
['Overview nào phù hợp?',['Sport attracted the most members, while Music was the least popular.','Sport had exactly 80 members and Music had 30.','The chart proves sport improves health.'],0,'Overview nêu xu hướng/đặc điểm chính, không suy diễn.'],
['Intro nào giữ đúng phạm vi của đề?',['The bar chart compares membership in four school clubs in 2026.','The chart forecasts club membership in 2030.','Students prefer sport because it is cheaper.'],0,'Paraphrase đúng đối tượng, thời gian, đơn vị.']]}
};
const rotations={
gap:{name:'Information Gap',desc:'Chuyền thiết bị để đọc thẻ bí mật, sau đó hỏi đáp bằng tiếng Anh. Người quan sát ghi lỗi spelling.',roles:['Applicant','Interviewer','Observer'],prompts:[
['Name: Maya Green · Phone: 07942 618305 · Preferred day: Tuesday · Club: Photography','Ask for full name, phone number, preferred day and club. Write the answers on paper. Do not look at the applicant card.','Observe: Did the interviewer clarify spelling and digits? Compare the form with the applicant after the round.'],
['Name: Leo Park · Phone: 07831 604219 · Preferred day: Friday · Club: Music','Complete the same four fields by asking questions in English.','Check numbers and spelling; ask both learners to repair one mistake.'],
['Name: Nina Bell · Phone: 07754 921630 · Preferred day: Wednesday · Club: Drama','Complete the same four fields by asking questions in English.','Check whether the interviewer confirmed the details. Give one suggestion.']]},
speaking:{name:'Speaking Carousel',desc:'Mỗi bạn lần lượt làm thí sinh, người phỏng vấn và người quan sát.',roles:['Speaker','Interviewer','Feedback buddy'],prompts:[
['Do you like meeting new people? Answer directly, then give a reason or detail.','Ask the question, then one short follow-up: Why? / Can you give an example?','Check: direct answer, reason/detail, natural delivery. Give one specific improvement.'],
['Do you prefer studying at home or at school?','Ask the question and one follow-up. Do not interrupt the main answer.','Check direct answer, reason/detail and one useful collocation.'],
['How do you feel when you visit a new place?','Ask the question and one follow-up.','Check whether the answer is clear and developed. Note one grammar or pronunciation issue.']]}
};
const names=x=>x.members.map((m,i)=>m.name||'Bạn '+(i+1));
const css=()=>{if(document.getElementById('mossy-classroom-css'))return;const s=document.createElement('style');s.id='mossy-classroom-css';s.textContent=`
.mcroom{--mc-leaf:#61783f;--mc-ink:#52263f;--mc-cream:#faf8ef;display:grid;gap:14px;color:var(--mc-ink)}.mcroom *{box-sizing:border-box}.mcroom h3,.mcroom h4,.mcroom p{margin:0}.mcroom p{line-height:1.55}.mcroom h3{font-size:19px}.mcroom h4{font-size:15px}.mcroom .mc-head{position:relative;overflow:hidden;background:linear-gradient(120deg,#edf0d7,#f8f3e7 55%,#e9d6e4);border:1px solid #d9dfbd;border-radius:18px;padding:22px}.mcroom .mc-head:after{content:'✳';position:absolute;font-size:110px;right:8px;top:-29px;color:#a7bd8840;pointer-events:none}.mcroom .mc-head>*{position:relative;z-index:1}.mcroom .mc-panel{background:var(--mc-cream);border:1px solid #ddd8cd;border-radius:16px;padding:16px;display:grid;gap:12px}.mcroom .mc-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.mcroom .mc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.mcroom .mc-stat{background:#fffdf8;border:1px solid #e3ded4;border-radius:12px;padding:12px;display:grid;gap:3px}.mcroom .mc-stat strong{font-size:21px}.mcroom small{color:#766b70}.mcroom button{cursor:pointer;border:1px solid #d6c9d4;color:var(--mc-ink);border-radius:10px;padding:8px 12px;background:#fffdf7;font:inherit;font-weight:600}.mcroom button:hover{border-color:#748c49}.mcroom button:disabled{opacity:.55;cursor:not-allowed}.mcroom button.mc-primary,.mcroom button[aria-pressed=true]{background:#61354e;color:white;border-color:#61354e}.mcroom input,.mcroom select,.mcroom textarea{font:inherit;width:100%;min-width:0;background:#fffefa;border:1px solid #d8d0d5;border-radius:9px;padding:9px;color:#432b3b}.mcroom label{display:grid;gap:4px;font-size:13px}.mcroom textarea{resize:vertical}.mcroom .mc-progress{height:10px;background:#e7e5d9;border-radius:12px;overflow:hidden}.mcroom .mc-progress i{display:block;height:100%;background:linear-gradient(90deg,#a5b965,#773e66);border-radius:12px}.mcroom .mc-timeline{display:grid;gap:0}.mcroom .mc-step{display:grid;grid-template-columns:62px 1fr;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #e9e3db}.mcroom .mc-step:last-child{border:0}.mcroom .mc-time{font-weight:700;color:#63753f}.mcroom .mc-note{background:#edf0de;padding:12px;border-radius:10px}.mcroom .mc-game{background:#fffdf9;border:1px solid #d9cfdd;border-radius:12px;padding:16px;display:grid;gap:12px}.mcroom .mc-answers{display:grid;gap:6px}.mcroom .mc-answers button{text-align:left}.mcroom .mc-context{background:#f1ecd9;padding:12px;border-radius:8px;line-height:1.65}.mcroom .mc-good{color:#476428;font-weight:700}.mcroom .mc-error{color:#a04255}.mcroom .mc-mobile{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mcroom label.mc-check{display:flex;align-items:center;gap:6px}.mcroom .mc-check input{width:auto}.mcroom .mc-timer{font-size:30px;font-variant-numeric:tabular-nums}.mcroom .mc-milestones{display:grid;grid-template-columns:repeat(8,1fr);gap:5px}.mcroom .mc-milestones i{height:7px;border-radius:8px;background:#ddd9ca}.mcroom .mc-milestones i.done{background:#81964c}@media(max-width:620px){.mcroom .mc-mobile{grid-template-columns:1fr}.mcroom .mc-panel{padding:12px}.mcroom .mc-head{padding:16px}}`;document.head.appendChild(s)};
function mount(root,api){
if(!root)return;
css();root.classList.add('mcroom');
let selected='',lesson=0,view='overview',game='',q=0,votes=[],revealed=false,score=[0,0,0],round=0,openRole=-1,endTime=0,interval=null,notice='',busy=false,report=null;
const state=()=>{const x=api.get();return x&&Array.isArray(x.classes)?x:{classes:[]}};
const current=()=>state().classes.find(c=>c.id===selected);
const update=fn=>{const s=state();fn(s);api.set(s)};
const modify=fn=>update(s=>{const c=s.classes.find(x=>x.id===selected);if(c)fn(c)});
const record=c=>c.lessons[lesson]||{};
const saveRecord=patch=>modify(c=>{c.lessons[lesson]={...record(c),...patch}});
const stop=()=>{clearInterval(interval);interval=null;endTime=0};
const resetGame=()=>{stop();game='';q=0;votes=[];revealed=false;score=[0,0,0];round=0;openRole=-1};
const selectClass=c=>{if(!c)return;resetGame();selected=c.id;const next=c.lessons.findIndex(x=>!x?.done);lesson=next<0?31:next;view='overview';notice='';report=null;draw()};
function collect(form){return new FormData(form)}
function taskDraft(c){const r=record(c);return r.draft||[]}
function renderGame(c){
if(!game)return '<div class="mc-note">Chọn một hoạt động để bắt đầu. Dùng chung màn hình hoặc chuyền thiết bị giữa ba bạn.</div>';
const nm=names(c);
if(quiz[game]){const g=quiz[game],item=g.qs[q];if(!item)return `<div class="mc-game"><h3>Hoàn thành ${E(g.name)}!</h3><div class="mc-grid">${nm.map((n,i)=>`<div class="mc-stat"><small>${E(n)}</small><strong>${score[i]}/${g.qs.length}</strong></div>`).join('')}</div><p>Chọn một lỗi cả nhóm cần ôn lại.</p><button data-action="restart">Chơi lại</button></div>`;
return `<div class="mc-game"><div class="mc-row"><h3>${E(g.name)}</h3><small>Câu ${q+1}/${g.qs.length}</small></div><div class="mc-progress"><i style="width:${q/g.qs.length*100}%"></i></div>${g.context?`<div class="mc-context">${E(g.context)}</div>`:''}<h4>${E(item[0])}</h4>${!revealed?`<p><strong>${E(nm[votes.length]||'Cả nhóm')}</strong> ${votes.length<3?'chọn đáp án (không hiển thị lựa chọn trước đó).':'đã chọn xong. Hãy thống nhất evidence!'}</p>${votes.length<3?`<div class="mc-answers">${item[1].map((a,i)=>`<button data-action="vote" data-i="${i}">${E(a)}</button>`).join('')}</div>`:`<button class="mc-primary" data-action="reveal">Lật đáp án</button>`}<small>${votes.length}/3 lượt đã chọn</small>`:`<div class="mc-note"><strong>Đáp án: ${E(item[1][item[2]])}</strong><p>${E(item[3])}</p></div><div class="mc-grid">${nm.map((n,i)=>`<div class="mc-stat"><small>${E(n)}</small><span class="${votes[i]===item[2]?'mc-good':'mc-error'}">${E(item[1][votes[i]])}</span></div>`).join('')}</div><button class="mc-primary" data-action="next">Câu tiếp theo</button>`}</div>`;
}
const g=rotations[game];if(round>=3)return `<div class="mc-game"><h3>Đã hoàn thành 3 vòng!</h3><p>Mỗi bạn đã có cơ hội trải nghiệm cả ba vai. Ghi lại lỗi chung trong nhật ký buổi học.</p><button data-action="restart">Chơi lại</button></div>`;
return `<div class="mc-game"><div class="mc-row"><h3>${E(g.name)}</h3><small>Vòng ${round+1}/3</small></div><p>${E(g.desc)}</p><div class="mc-grid">${g.roles.map((r,i)=>`<div class="mc-stat"><small>${E(nm[(i+round)%3])}</small><strong style="font-size:15px">${E(r)}</strong><button data-action="role" data-i="${i}">${openRole===i?'Ẩn thẻ':'Mở thẻ riêng'}</button></div>`).join('')}</div>${openRole>=0?`<div class="mc-context">${E(g.prompts[round][openRole])}</div>`:'<small>Chỉ mở thẻ khi đến lượt người đó. Giấu thẻ trước khi chuyền.</small>'}<div class="mc-row"><strong class="mc-timer" data-clock>03:00</strong><button data-action="timer">Bắt đầu 3 phút</button><button class="mc-primary" data-action="round">Vòng tiếp theo</button></div></div>`;
}
function draw(){
if(!root.isConnected||!api.mail())return;
const list=state().classes||[],c=current(),p=plans[lesson],r=c?record(c):{},done=c?c.lessons.filter(l=>l?.done).length:0;
root.innerHTML=`<div class="mc-head"><small>Góc giáo viên · Mossy English</small><h3>Vườn học chung</h3><p>Quản lý lớp nhỏ, từng buổi một. 2 buổi mỗi tuần · 120 phút/buổi.</p></div><div class="mc-row">${list.map(x=>`<button data-action="class" data-id="${E(x.id)}" aria-pressed="${x.id===selected}">${E(x.name)}</button>`).join('')}<button data-action="new">＋ Tạo lớp</button></div>${notice?`<div class="mc-note" role="status">${E(notice)}</div>`:''}
${!c?'<div class="mc-panel"><h3>Chưa chọn lớp</h3><p>Tạo lớp rồi nhập tên và email của ba bạn. Chưa có bài nào được giao tự động.</p></div>':`
<div class="mc-panel"><div class="mc-row" style="justify-content:space-between"><h3>${E(c.name)}</h3><button data-action="live" class="mc-primary">Mossy Live</button><small>${done}/32 buổi hoàn thành</small></div><div class="mc-progress" role="progressbar" aria-label="Tiến độ khóa" aria-valuemin="0" aria-valuemax="32" aria-valuenow="${done}"><i style="width:${done/32*100}%"></i></div><div class="mc-milestones">${Array.from({length:32},(_,i)=>`<i class="${c.lessons[i]?.done?'done':''}" title="Buổi ${i+1}"></i>`).join('')}</div><div class="mc-grid"><div class="mc-stat"><small>Thành viên</small><strong>${c.members.filter(m=>m.email).length}/3</strong></div><div class="mc-stat"><small>Tuần hiện tại</small><strong>${Math.floor(lesson/2)+1}/16</strong></div><div class="mc-stat"><small>Buổi đang xem</small><strong>${lesson+1}</strong></div></div><div class="mc-row">${[['overview','Buổi học'],['activities','Trò chơi'],['homework','Bài tập & tiến độ'],['settings','Thành viên']].map(([v,t])=>`<button data-action="view" data-id="${v}" aria-pressed="${view===v}">${t}</button>`).join('')}</div></div>
${view==='settings'?`<form class="mc-panel" data-form="settings"><h3>Thiết lập lớp</h3><label>Tên lớp<input name="name" maxlength="80" required value="${E(c.name)}"></label><div class="mc-mobile"><label>Ngày bắt đầu (tùy chọn)<input type="date" name="start" value="${E(c.start||'')}"></label><label>Lịch cố định<input name="schedule" maxlength="80" placeholder="VD: T3 và T6, 19:00–21:00" value="${E(c.schedule||'')}"></label></div>${c.members.map((m,i)=>`<div class="mc-mobile"><label>Tên bạn ${i+1}<input name="n${i}" maxlength="80" value="${E(m.name)}"></label><label>Email đăng nhập<input name="e${i}" type="email" value="${E(m.email)}"></label></div>`).join('')}<button class="mc-primary" type="submit">Lưu thông tin lớp</button></form>`:`
<div class="mc-panel"><label>Chọn buổi<select data-lesson>${Array.from({length:32},(_,i)=>`<option value="${i}" ${i===lesson?'selected':''}>Buổi ${i+1}${plans[i]?' · '+E(plans[i].title):''}${c.lessons[i]?.done?' ✓':''}</option>`).join('')}</select></label>
${view==='overview'?`<h3>${E(p?.title||'Kế hoạch buổi '+(lesson+1))}</h3>${p?`<p>${E(p.skills)}</p><div class="mc-timeline">${p.steps.map(([m,t])=>`<div class="mc-step"><span class="mc-time">${m} phút</span><span>${E(t)}</span></div>`).join('')}</div>`:'<p>Chưa có giáo án mẫu cho buổi này. Thêm mục tiêu và ghi chú sau khi xác định tiến độ lớp.</p>'}<form data-form="lesson" class="mc-panel"><h4>Nhật ký buổi học</h4><label>Ngày học<input type="date" name="date" value="${E(r.date||'')}"></label><label>Kiến thức thực sự đã dạy / mục tiêu<textarea rows="3" name="taught">${E(r.taught||'')}</textarea></label><h4>Điểm danh</h4><div class="mc-row">${names(c).map((n,i)=>`<label class="mc-check"><input type="checkbox" name="a${i}" ${r.attendance?.[i]?'checked':''}>${E(n)}</label>`).join('')}</div><label>Nhận xét & nội dung cần catch-up<textarea name="note" rows="3">${E(r.note||'')}</textarea></label>${names(c).map((n,i)=>`<label>${E(n)} · lỗi cần sửa riêng<textarea rows="2" name="f${i}">${E(r.feedback?.[i]||'')}</textarea></label>`).join('')}<label class="mc-check"><input name="done" type="checkbox" ${r.done?'checked':''}> Đã hoàn thành buổi này</label><button class="mc-primary" type="submit">Lưu tiến độ</button></form>`:view==='activities'?`<h3>Hoạt động nhóm</h3><small>Chọn hoạt động mẫu; có thể tái sử dụng khi ôn tập.</small><div class="mc-grid">${(p?.games||Object.keys({...quiz,...rotations})).map(k=>{const a=quiz[k]||rotations[k];return `<button data-action="game" data-id="${k}" aria-pressed="${game===k}">${E(a.name)}</button>`}).join('')}</div>${renderGame(c)}`:`<h3>Giao bài sau buổi học</h3><div class="mc-note">Chỉ giao nội dung đã học. Gợi ý dưới đây là bản nháp, không tự gửi. Xác nhận nội dung và hạn nộp trước khi giao.</div>${p?`<div class="mc-grid">${p.hw.map((a,i)=>`<button data-action="suggest" data-i="${i}">＋ ${E(a[0])} · ${a[2]}p</button>`).join('')}</div>`:''}<form class="mc-panel" data-form="draft"><label>Nội dung bài<input name="task" maxlength="180" required></label><div class="mc-mobile"><label>Hạn làm<input name="date" type="date" required></label><label>Thời lượng (phút)<input name="dur" type="number" min="5" max="120" value="15" required></label></div><label>Đường dẫn<select name="link">${links.map(([k,t])=>`<option value="${k}">${E(t)}</option>`).join('')}</select></label><label>Giao cho<select name="who"><option value="all">Cả lớp</option>${names(c).map((n,i)=>`<option value="${i}">${E(n)}</option>`).join('')}</select></label><button type="submit">Thêm bản nháp</button></form><h4>Bản nháp (${taskDraft(c).length})</h4>${taskDraft(c).map(d=>`<div class="mc-row"><span style="flex:1"><b>${E(d.task)}</b><br><small>${E(d.date)} · ${d.dur}p · ${d.who==='all'?'Cả lớp':E(names(c)[+d.who])}${d.sent?' · Đã giao':''}</small></span>${!d.sent?`<button data-action="remove" data-id="${E(d.id)}">Xóa</button>`:''}</div>`).join('')||'<small>Chưa có bản nháp.</small>'}<div class="mc-row"><button class="mc-primary" data-action="send" ${busy||!taskDraft(c).some(d=>!d.sent)?'disabled':''}>${busy?'Đang xử lý…':'Xác nhận giao bản nháp'}</button><button data-action="report" ${busy?'disabled':''}>Xem tiến độ bài lớp</button></div>${report?`<div class="mc-grid">${report.map(z=>`<div class="mc-stat"><small>${E(z.name)}</small><strong>${E(z.result)}</strong><small>${E(z.note||'')}</small></div>`).join('')}</div>`:''}`}</div>`}`}`;
if(endTime)tick();
}
function tick(){if(!root.isConnected){stop();return}const t=root.querySelector('[data-clock]');if(!t){stop();return}const n=Math.max(0,Math.ceil((endTime-Date.now())/1000));t.textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');if(!n)stop()}
const recipients=(c,d)=>d.who==='all'?c.members:[c.members[+d.who]];
const valid=m=>m&&m.name&&/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(m.email);
async function send(){
const c=current(),ds=taskDraft(c).filter(d=>!d.sent),teacher=api.mail(),f=api.fb();if(!ds.length||busy)return;if(!f?.runTransaction||!teacher){notice='Cần đăng nhập và kết nối Firebase.';draw();return}
const wanted=ds.flatMap(d=>recipients(c,d));if(wanted.some(m=>!valid(m))||new Set(c.members.filter(m=>m.email).map(m=>m.email)).size!==c.members.filter(m=>m.email).length){notice='Hãy nhập đủ tên và email khác nhau cho người nhận.';view='settings';draw();return}
if(!confirm('Xác nhận các nội dung này đã được dạy và giao '+ds.length+' bài nháp cho đúng người nhận?'))return;
const classId=c.id,l=lesson;busy=true;notice='';draw();
try{
const ms=[...new Map(wanted.map(m=>[m.email,m])).values()];
await f.runTransaction(f.db,async tx=>{
const refs=ms.map(m=>f.doc(f.db,'assignments',m.email)),snaps=await Promise.all(refs.map(r=>tx.get(r)));
ms.forEach((m,i)=>{
const old=snaps[i].exists()?snaps[i].data():{};
if(old.teacher&&old.teacher!==teacher)throw Error('Một học sinh thuộc giáo viên khác.');
const items=Array.isArray(old.items)?old.items.slice():[];
ds.filter(d=>recipients(c,d).some(v=>v.email===m.email)).forEach(d=>{
const dt=new Date(d.date+'T00:00:00'),day=(dt.getDay()+6)%7,mon=new Date(dt);mon.setDate(mon.getDate()-day);
const item={id:'cl_'+d.id,day,wk:dateKey(mon),time:'',task:d.task,link:d.link,note:'Lớp '+c.name+' · Buổi '+(l+1),dur:d.dur};
if(!items.some(x=>x.id===item.id))items.push(item);
});
tx.set(refs[i],{email:m.email,name:old.name||m.name,teacher,items,done:old.done||{},updatedAt:f.serverTimestamp()},{merge:true});
});
});
if(api.mail()!==teacher)return;
update(s=>{const cl=s.classes.find(x=>x.id===classId);if(cl)cl.lessons[l].draft=cl.lessons[l].draft.map(d=>ds.some(x=>x.id===d.id)?{...d,sent:true}:d)});
notice='Đã giao bài. Học sinh tải lại lịch để xem.';
}catch(e){console.warn(e);notice='Chưa giao được; không thay đổi lịch. '+(e.message||'Kiểm tra quyền Firebase.')}finally{busy=false;report=null;draw()}
}
async function progress(){
const c=current(),f=api.fb(),teacher=api.mail();if(!f||busy)return;busy=true;draw();
try{const sent=c.lessons.flatMap(l=>l?.draft||[]).filter(d=>d.sent);report=await Promise.all(c.members.map(async(m,i)=>{if(!valid(m))return {name:names(c)[i],result:'Chưa nhập email'};try{const snap=await f.getDoc(f.doc(f.db,'assignments',m.email)),d=snap.exists()?snap.data():{};if(d.teacher&&d.teacher!==teacher)throw Error();const assigned=sent.filter(x=>x.who==='all'||+x.who===i);let count=0;for(const x of assigned){const k=x.date.replace(/-/g,'')+'_cl_'+x.id;if(d.done?.[k])count++}return {name:m.name,result:count+'/'+assigned.length+' bài',note:assigned.length?'Đã tick trong lịch học':'Chưa giao bài lớp'}}catch{return {name:m.name,result:'Không đọc được',note:'Kiểm tra quyền truy cập'}}}));}finally{busy=false;draw()}
}
root.onclick=e=>{const b=e.target.closest('[data-action]');if(!b||busy)return;const a=b.dataset.action,c=current(),i=+b.dataset.i;
if(a==='live'){api.live(c);return}
if(a==='new'){const cl={id:id(),name:'Lớp IELTS mới',start:'',schedule:'',members:Array.from({length:3},()=>({name:'',email:''})),lessons:Array.from({length:32},()=>({}))};update(s=>s.classes.push(cl));selectClass(cl);view='settings';draw();return}
if(a==='class'){selectClass(state().classes.find(x=>x.id===b.dataset.id));return}
if(!c)return;
if(a==='view'){resetGame();view=b.dataset.id;notice=''}
else if(a==='game'){resetGame();game=b.dataset.id}
else if(a==='restart'){const old=game;resetGame();game=old}
else if(a==='vote'&&votes.length<3&&!revealed)votes.push(i)
else if(a==='reveal'&&votes.length===3){revealed=true;votes.forEach((v,j)=>{if(v===quiz[game].qs[q][2])score[j]++})}
else if(a==='next'&&revealed){q++;revealed=false;votes=[]}
else if(a==='role')openRole=openRole===i?-1:i
else if(a==='timer'){stop();endTime=Date.now()+180000;interval=setInterval(tick,250)}
else if(a==='round'){stop();round++;openRole=-1}
else if(a==='suggest'){const t=plans[lesson].hw[i],form=root.querySelector('[data-form="draft"]');form.elements.task.value=t[0];form.elements.link.value=t[1];form.elements.dur.value=t[2];form.elements.date.focus();return}
else if(a==='remove'){saveRecord({draft:taskDraft(c).filter(d=>d.id!==b.dataset.id||d.sent)})}
else if(a==='send'){send();return}
else if(a==='report'){progress();return}
draw()
};
root.onchange=e=>{if(e.target.matches('[data-lesson]')){lesson=+e.target.value;resetGame();notice='';draw()}};
root.onsubmit=e=>{const form=e.target;if(!form.dataset.form)return;e.preventDefault();if(busy)return;const f=collect(form),c=current();
if(form.dataset.form==='settings'){
const members=Array.from({length:3},(_,i)=>({name:String(f.get('n'+i)).trim(),email:String(f.get('e'+i)).trim().toLowerCase()}));const emails=members.filter(m=>m.email).map(m=>m.email);
if(new Set(emails).size!==emails.length){notice='Email của các thành viên phải khác nhau.';draw();return}
if(c.lessons.some(l=>l.draft?.some(d=>d.sent))&&members.some((m,i)=>m.email!==c.members[i].email)){notice='Lớp đã có bài được giao. Không đổi email ở lớp này để tránh sai lịch sử.';draw();return}
modify(x=>Object.assign(x,{name:String(f.get('name')).trim()||'Lớp IELTS',start:f.get('start'),schedule:f.get('schedule'),members}));notice='Đã lưu thông tin lớp.';
}else if(form.dataset.form==='lesson'){saveRecord({date:f.get('date'),taught:f.get('taught'),attendance:Array.from({length:3},(_,i)=>f.has('a'+i)),note:f.get('note'),feedback:Array.from({length:3},(_,i)=>f.get('f'+i)),done:f.has('done')});notice='Đã lưu nhật ký buổi học.'}
else if(form.dataset.form==='draft'){const task=String(f.get('task')).trim(),date=String(f.get('date'));if(!task||!/^\d{4}-\d{2}-\d{2}$/.test(date))return;saveRecord({draft:[...taskDraft(c),{id:id(),task,date,dur:+f.get('dur'),link:f.get('link'),who:f.get('who'),sent:false}]});notice='Đã thêm bản nháp, chưa giao.'}
draw()};
const first=state().classes[0];if(first)selectClass(first);else draw();
}
window.MossyClassroom={mount};
})();
