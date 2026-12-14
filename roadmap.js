/* Mossy English · Lộ trình chặng cho từng học sinh (thay chỗ Luật rừng ở Tổng quan).
   MossyRoadmap.render(el,{email, teacher, openRules}) */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SK=[['L','Listening','#2F6FC4'],['R','Reading','#C8333A'],['W','Writing','#C9971A'],['S','Speaking','#2E8B4E']];
const PLANS={
 'khaau8899@gmail.com':{name:'Khả Âu',exam:'tháng 3/2027',start:'2026-12-14',
  base:{L:5,R:5,W:4,S:4.5,O:4.5},baseNote:'L, R theo bài làm; W, S ước lượng vì chưa có bài chấm',
  stages:[
   {from:'2026-12-14',to:'2027-01-17',t:{L:5.5,R:5.5,W:4.5,S:5,O:5},name:'Dựng khung Writing và Speaking',
    focus:['Writing đang thấp nhất: mỗi tuần 1 bài Task 1 và 1 bài Task 2 viết đủ, nộp cô chữa','Speaking: đi hết Part 1, trả lời dài 3–4 câu, không ậm ừ','Reading: Passage 1 (điền ghi chú, bảng, TRUE/FALSE/NOT GIVEN), Listening: Part 1–2'],
    week:['Reading: 3 passage (Moss 17–18), mỗi bài 50 phút gồm chữa','Listening: 4 part + 2 buổi dictation','Writing: 1 Task 1 + 1 Task 2 đầy đủ, 1 bài chép lại đoạn đã chữa','Speaking: 8 câu Part 1, ghi âm và chấm','Từ vựng: 1 topic'],
    check:{d:'2027-01-17',what:'Thi thử: Listening + Reading đủ 1 đề Cam 19 trên YouPass, Writing Full đề 60 phút trên Mắt Xích, Speaking Part 1 + Part 2 ghi âm',need:'Overall 5.0, không kỹ năng nào dưới 4.5'}},
   {from:'2027-01-18',to:'2027-02-21',t:{L:6,R:6,W:5,S:5.5,O:5.5},name:'Thêm dạng mới, viết đủ giờ',
    focus:['Reading thêm Passage 2 (Matching Headings, Matching Information), Listening thêm Part 3','Writing Task 2 viết đủ 40 phút mỗi tuần, chữa theo tiêu chí TR và CC','Speaking bắt đầu Part 2: nói đủ 2 phút theo cue card'],
    week:['Reading: 4 passage, có 1 lần làm liền 2 passage bấm giờ','Listening: 4 part (có Part 3) + 1 dictation','Writing: 2 bài đủ giờ (1 Task 1, 1 Task 2)','Speaking: 2 cue card Part 2 + 4 câu Part 1','Từ vựng: 1 topic theo chủ đề Writing đang học'],
    note:'Tuần Tết (khoảng 6–12/2) giảm còn một nửa khối lượng, giữ Listening và Từ vựng.',
    check:{d:'2027-02-21',what:'Thi thử đủ 4 kỹ năng: 1 đề Cam 19 (L + R) trên YouPass, Writing Full đề, Speaking đủ 3 part',need:'Overall 5.5, Writing ít nhất 5.0'}},
   {from:'2027-02-22',to:'2027-03-31',t:{L:6.5,R:6.5,W:5.5,S:6,O:6},name:'Luyện đề đủ giờ tới ngày thi',
    focus:['Mỗi tuần 1 đề Listening + Reading đủ giờ liên tục, chữa theo lỗi lặp lại','Writing: viết đủ 60 phút cả hai task, sửa đúng 3 lỗi hay gặp nhất','Speaking thêm Part 3: trả lời có lý do và ví dụ'],
    week:['1 đề L + R đủ giờ (Cam 19–20 trên YouPass) + chữa','Writing: 1 Full đề 60 phút + 1 bài Task 2 lẻ','Speaking: 1 lượt đủ 3 part ghi âm','Từ vựng: ôn lại sổ, không học topic mới'],
    check:{d:'2027-03-14',what:'Thi thử cuối cùng đủ 4 kỹ năng 2 tuần trước ngày thi',need:'Overall 6.0'}}]},
 'trunghieu102009@gmail.com':{name:'Trung Hiếu',exam:'tháng 4/2027',start:'2026-12-14',
  base:{L:4,R:4,W:4,S:4,O:4},baseNote:'Theo bài test tháng 11 (L 10/40, R 12/40)',
  cond:'Muốn lên đều 0.5 mỗi tháng thì cần ít nhất 2 buổi học với cô mỗi tuần và tự học khoảng 1,5 giờ mỗi ngày, 6 ngày một tuần. Tháng 11 em mới học 2 buổi.',
  stages:[
   {from:'2026-12-14',to:'2027-01-17',t:{L:4.5,R:4.5,W:4.5,S:4.5,O:4.5},name:'Sửa nền ngữ pháp',
    focus:['Ngữ pháp: chia động từ, từ loại, cấu trúc câu, dấu câu (lỗi đặc trưng band 4)','Writing: viết đủ ý theo đề, đủ bố cục, mỗi luận điểm có giải thích','Speaking: bớt từ đệm, trả lời Part 1 thành 2–3 câu','Listening Part 1, Reading Passage 1 dạng điền và TRUE/FALSE/NOT GIVEN'],
    week:['Ngữ pháp: 3 buổi, mỗi buổi 1 chủ đề và bài tập','Listening: 3 part 1 + 3 buổi dictation ngắn (10 câu)','Reading: 2 passage 1, mỗi bài 50 phút gồm chữa','Writing: 1 đoạn Task 1 + 1 đoạn thân bài Task 2, nộp cô chữa','Speaking: 6 câu Part 1 ghi âm','Từ vựng: 1 topic'],
    check:{d:'2027-01-17',what:'Thi thử: Listening + Reading 1 đề Cam 17 trên YouPass, Writing Task 1 + Task 2, Speaking Part 1',need:'Overall 4.5, Listening và Reading mỗi phần ít nhất 13/40'}},
   {from:'2027-01-18',to:'2027-02-21',t:{L:5.5,R:5,W:4.5,S:5,O:5},name:'Khung đủ 4 kỹ năng',
    focus:['Listening Part 2, Reading Passage 2','Writing: viết đủ bài Task 1 và Task 2 (chưa cần bấm giờ)','Speaking Part 2: nói đủ 1,5–2 phút'],
    week:['Listening: 4 part + 2 dictation','Reading: 3 passage','Writing: 1 Task 1 + 1 Task 2 đầy đủ','Speaking: 6 câu Part 1 + 1 cue card','Ngữ pháp: 1 buổi ôn lỗi của chính mình','Từ vựng: 1 topic'],
    note:'Tuần Tết (khoảng 6–12/2) giảm còn một nửa khối lượng.',
    check:{d:'2027-02-21',what:'Thi thử đủ 4 kỹ năng',need:'Overall 5.0'}},
   {from:'2027-02-22',to:'2027-03-21',t:{L:6,R:5.5,W:5,S:5.5,O:5.5},name:'Viết đủ giờ, làm đủ section',
    focus:['Listening Part 3, Reading Passage 3','Writing đủ 60 phút cả hai task','Speaking thêm Part 3'],
    week:['1 đề Listening + 1 đề Reading đủ giờ + chữa','Writing: 1 Full đề + 1 Task 2 lẻ','Speaking: 1 lượt đủ 3 part','Từ vựng: 1 topic'],
    check:{d:'2027-03-21',what:'Thi thử đủ 4 kỹ năng',need:'Overall 5.5'}},
   {from:'2027-03-22',to:'2027-04-30',t:{L:6.5,R:6,W:5.5,S:6,O:6},name:'Luyện đề tới ngày thi',
    focus:['2 đề Listening + Reading đủ giờ mỗi tuần','Writing và Speaking: sửa đúng lỗi lặp lại'],
    week:['2 đề L + R đủ giờ (Cam 19–20) + chữa','Writing: 1 Full đề 60 phút','Speaking: 2 lượt đủ 3 part','Từ vựng: ôn sổ'],
    check:{d:'2027-04-11',what:'Thi thử cuối cùng 2 tuần trước ngày thi',need:'Overall 6.0'}}]}
};
const fmt=s=>{const [y,m,d]=s.split('-');return +d+'/'+ +m};
const day0=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x};
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const b1=v=>Number(v).toFixed(1);
function css(){
 if(document.getElementById('rmCss'))return;const s=document.createElement('style');s.id='rmCss';s.textContent=`
#rules.rm-off{display:none}
.rm{background:var(--nen-the,#FFFBF6);border:1px solid var(--vien,#E6DAE2);border-radius:22px;padding:22px clamp(16px,3vw,28px);display:grid;gap:18px;margin-bottom:22px}
.rm h2{margin:4px 0 0;font:600 clamp(22px,3vw,28px)/1.2 var(--f-head,'Lexend',sans-serif);color:var(--chinh,#5A2348)}
.rm .who{display:flex;flex-wrap:wrap;gap:6px}
.rm .who button{height:34px;padding:0 14px;border-radius:999px;border:1px solid var(--vien,#E6DAE2);background:#fff;font:inherit;font-size:13px;cursor:pointer}
.rm .who button[aria-pressed=true]{background:var(--chinh,#5A2348);border-color:var(--chinh,#5A2348);color:#fff}
.rm-sk{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.rm-sk div{border-radius:14px;padding:10px 12px;background:#fff;border:1px solid var(--vien,#E6DAE2);border-top:4px solid var(--c)}
.rm-sk span{display:block;font-size:12px;color:var(--chu-phu,#6E5C66)}
.rm-sk b{font:600 20px var(--f-head,'Lexend',sans-serif)}
.rm-sk small{font-size:12px;color:var(--chu-phu,#6E5C66)}
.rm-tl{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:6px;list-style:none;margin:0;padding:0}
.rm-tl li{position:relative;padding:12px 12px 10px;border-radius:14px;background:#F6F0F3;cursor:pointer;border:2px solid transparent}
.rm-tl li[aria-current=true]{background:var(--nhan-nhat,#F1E1F0);border-color:var(--chinh,#5A2348)}
.rm-tl li.done{background:var(--tien-bo-nhat,#EFF2C8)}
.rm-tl li:focus-visible{outline:2px solid var(--chinh,#5A2348);outline-offset:2px}
.rm-tl .m{font-size:12px;color:var(--chu-phu,#6E5C66)}
.rm-tl .o{display:block;font:600 22px var(--f-head,'Lexend',sans-serif);color:var(--chinh,#5A2348)}
.rm-tl .n{font-size:13px;line-height:1.35}
.rm-tl .bar{height:5px;border-radius:9px;background:rgba(90,35,72,.12);margin-top:8px;overflow:hidden}
.rm-tl .bar i{display:block;height:100%;background:var(--chinh,#5A2348)}
.rm-d{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px}
.rm-d h3{margin:0 0 6px;font:600 16px var(--f-head,'Lexend',sans-serif)}
.rm-d ul{margin:0;padding-left:18px;display:grid;gap:4px;font-size:14px}
.rm-ck{background:#fff;border:1px dashed var(--chinh,#5A2348);border-radius:14px;padding:12px 14px;font-size:14px;display:grid;gap:4px}
.rm-ck b{color:var(--chinh,#5A2348)}
.rm-tg{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}
.rm-tg span{font-size:12.5px;padding:3px 10px;border-radius:999px;background:#fff;border:1px solid var(--vien,#E6DAE2)}
.rm-tg span i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--c);margin-right:5px}
.rm-rule{font-size:13.5px;background:var(--khich-le-nhat,#F4F6D6);border-radius:12px;padding:10px 14px;margin:0}
.rm-cond{font-size:13.5px;background:#FBEFF5;color:#6B1E4E;border-radius:12px;padding:10px 14px;margin:0}
.rm-foot{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
.rm-foot .small{margin:0}
@media (max-width:520px){.rm-sk{grid-template-columns:repeat(2,minmax(0,1fr))!important}.rm-sk b{font-size:17px}.rm-sk div:last-child{grid-column:1/-1}}
@media (max-width:820px){.rm-sk{grid-template-columns:repeat(3,minmax(0,1fr))}.rm-tl{grid-template-columns:repeat(2,minmax(0,1fr))}.rm-d{grid-template-columns:minmax(0,1fr)}}
`;document.head.appendChild(s);
}
const st={who:null,sel:{}};
function render(el,o){
 css();const em=(o.email||'').toLowerCase(),keys=Object.keys(PLANS);
 const mine=PLANS[em]?[em]:o.teacher?keys:[];
 if(!mine.length){el.innerHTML='';el.hidden=true;return false}
 el.hidden=false;if(!mine.includes(st.who))st.who=mine[0];
 const P=PLANS[st.who],now=day0(new Date());
 let cur=P.stages.findIndex(s=>now>=pd(s.from)&&now<=pd(s.to));if(cur<0)cur=now<pd(P.stages[0].from)?0:P.stages.length-1;
 const sel=st.sel[st.who]!=null?st.sel[st.who]:cur,S=P.stages[sel],last=P.stages[P.stages.length-1];
 const prog=s=>{const a=pd(s.from),b=pd(s.to);return Math.max(0,Math.min(100,Math.round((now-a)/(b-a)*100)))};
 el.innerHTML=`<section class="rm" aria-labelledby="rmT">
  <div class="rm-foot"><div><span class="tag b">Lộ trình chặng</span><h2 id="rmT">${esc(P.name)}: ${b1(P.base.O)} → ${b1(last.t.O)} trước kỳ thi ${esc(P.exam)}</h2></div>
   ${mine.length>1?`<div class="who" role="group" aria-label="Chọn học sinh">${mine.map(k=>`<button type="button" data-who="${esc(k)}" aria-pressed="${k===st.who}">${esc(PLANS[k].name)}</button>`).join('')}</div>`:''}</div>
  <div class="rm-sk">${[...SK,['O','Overall','#5A2348']].map(([k,n,c])=>`<div style="--c:${c}"><span>${n}</span><b>${b1(P.base[k])} → ${b1(last.t[k])}</b><br><small>tháng này cần ${b1(P.stages[cur].t[k])}</small></div>`).join('')}</div>
  <p class="small" style="margin:-8px 0 0">Điểm hiện tại: ${esc(P.baseNote)}. Mỗi chặng khoảng 1 tháng, cộng 0.5 overall.</p>
  ${P.cond?`<p class="rm-cond">${esc(P.cond)}</p>`:''}
  <ol class="rm-tl" style="--n:${P.stages.length}">${P.stages.map((s,i)=>`<li tabindex="0" role="button" data-st="${i}" aria-current="${i===sel}" class="${pd(s.to)<now?'done':''}"><span class="m">Chặng ${i+1} · ${fmt(s.from)}–${fmt(s.to)}</span><span class="o">${b1(s.t.O)}</span><span class="n">${esc(s.name)}</span>${i===cur?`<div class="bar" title="Đã đi ${prog(s)}% chặng"><i style="width:${prog(s)}%"></i></div>`:''}</li>`).join('')}</ol>
  <div class="rm-d">
   <div><h3>Chặng ${sel+1}${sel===cur?' (đang ở đây)':''}: cần đạt</h3>
    <div class="rm-tg">${SK.map(([k,n,c])=>`<span style="--c:${c}"><i></i>${n} ${b1(S.t[k])}</span>`).join('')}<span style="--c:#5A2348"><i></i>Overall ${b1(S.t.O)}</span></div>
    <h3>Trọng tâm</h3><ul>${S.focus.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
    <h3 style="margin-top:12px">Mỗi tuần</h3><ul>${S.week.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${S.note?`<p class="small" style="margin:8px 0 0">${esc(S.note)}</p>`:''}</div>
   <div style="display:grid;gap:12px;align-content:start">
    <div class="rm-ck"><b>Mốc kiểm tra ${fmt(S.check.d)}</b><span>${esc(S.check.what)}</span><span>Cần: ${esc(S.check.need)}</span></div>
    <p class="rm-rule">Nếu mốc kiểm tra thiếu: chặng sau giữ nguyên mục tiêu cũ thêm 2 tuần, dồn thêm 2 buổi mỗi tuần vào kỹ năng thấp nhất, rồi kiểm tra lại.</p>
   </div></div>
  <div class="rm-foot"><p class="small">Bài từng ngày nằm ở tab Lịch học.</p>${o.openRules?'<button class="btn sm" type="button" data-rules>Luật rừng: band descriptors và nhập điểm</button>':''}</div>
 </section>`;
 el.onclick=e=>{const w=e.target.closest('[data-who]');if(w){st.who=w.dataset.who;render(el,o);return}
  const s=e.target.closest('[data-st]');if(s){st.sel[st.who]=+s.dataset.st;render(el,o);return}
  if(e.target.closest('[data-rules]'))o.openRules()};
 el.onkeydown=e=>{const s=e.target.closest('[data-st]');if(s&&(e.key==='Enter'||e.key===' ')){e.preventDefault();st.sel[st.who]=+s.dataset.st;render(el,o);const n=el.querySelector(`[data-st="${s.dataset.st}"]`);n&&n.focus()}};
 return true;
}
window.MossyRoadmap={render,PLANS};
})();
