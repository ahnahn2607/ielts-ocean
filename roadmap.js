/* Mossy English · Lộ trình chặng cho từng học sinh (thay chỗ Luật rừng ở Tổng quan).
   MossyRoadmap.render(el,{email, teacher, openRules}) */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SK=[['L','Listening','#2F6FC4'],['R','Reading','#C8333A'],['W','Writing','#C9971A'],['S','Speaking','#2E8B4E']];
const DOC='https://docs.google.com/document/d/';
const PLANS={
 'lethucanh2607@gmail.com':{name:'Thục Anh - retake Listening',exam:'14/1/2027',start:'2026-12-15',skills:['L'],clsLabel:'Đề luyện của chặng',rule:'Nếu mốc kiểm tra thiếu: chặng sau thay một bài lẻ mỗi buổi bằng làm lại đúng section hay sai nhất, giữ mục tiêu cũ tới khi đạt.',
  base:{L:7.5,O:7.5},baseNote:'Listening 7.5 ở lần thi trước',
  note:'Quy đổi: 35–36/40 là 8.0, 37–38/40 là 8.5, 39–40/40 là 9.0. Chặng nào cũng phải giữ điểm đề full, không tính điểm bài lẻ.',
  cond:'Đề realieltsexams mỗi ngày là phần không được bỏ: lỡ một đề thì cả lịch lùi một ngày và mất một đề cuối.',
  docs:[['Đề realieltsexams Vol 5–10','https://realieltsexams.com/san-pham/listening/'],['Đề thi thật DOL','https://tuhoc.dolenglish.vn/luyen-thi-ielts/ielts-listening-practice']],
  stages:[
   {from:'2026-12-15',to:'2026-12-27',t:{L:8.5,O:8.5},name:'Vào nhịp đề thật',
    cls:'Vol 5 T1–T8, mỗi ngày 1 đề 40′ liền + chữa 15′, thêm 2 bài lẻ đúng dạng hay sai.',
    focus:['Mỗi đề từ 37/40 trở lên (Vol 5 T1 được 36, T3 được 39)','Không bỏ đề full: 20/12 và 21/12 đã lỡ 2 đề','Ghi lý do sai cho từng câu trong sheet LISTENING'],
    phases:[{w:'15/12–21/12',items:['Đã làm Vol 5 T1 (36/40) và T3 (39/40)','8 bài lẻ YouPass và DOL, phần lớn 8–10/10','Lỗi nhiều nhất: không nghe kịp (4), lạc vị trí câu (2), không biết từ (2)']},
            {w:'22/12–27/12',items:['Vol 5 T4–T8, mỗi ngày 1 đề','2 bài lẻ mỗi buổi: Gap Filling Section 1 và 4, Multiple Choice, Matching','Nghe audio 15′ trước khi ngủ: đoạn Section 3 hoặc 4 vừa sai']}],
    check:{d:'2026-12-27',what:'Trung bình 5 đề gần nhất trong sheet',need:'Từ 37/40 trở lên, không đề nào dưới 35'}},
   {from:'2026-12-28',to:'2027-01-07',t:{L:9,O:9},name:'Giữ 39/40, hết lỗi nghe không kịp',
    cls:'Vol 5 T9–T10, Vol 6 T3–T6, Vol 7 T1–T4, thêm 2 bài lẻ đề thi thật DOL mỗi buổi.',
    focus:['Mỗi đề từ 39/40 trở lên','Section 3 và 4: không còn câu sai vì nghe không kịp hay lạc vị trí','Soát s/es và chính tả trước khi nộp'],
    phases:[{w:'28/12–7/1',items:['Mỗi ngày 1 đề realieltsexams + 2 bài lẻ, thứ Bảy nghỉ','Audio 15′ mỗi tối','30/12: đăng ký thi lại nếu chưa đăng ký']}],
    check:{d:'2027-01-07',what:'Trung bình 5 đề gần nhất',need:'Từ 39/40 trở lên'}},
   {from:'2027-01-08',to:'2027-01-14',t:{L:9,O:9},name:'Thi thử và chữa lỗi cuối',
    cls:'MOCK Vol 4 T1 (8/1) và Vol 4 T2 (11/1), làm lại câu sai Vol 5–7.',
    focus:['Làm MOCK đúng điều kiện thi thật, không dừng băng','Chỉ ôn lỗi của chính mình, không thêm đề mới','13/1 nghe nhẹ một section rồi ngủ sớm'],
    phases:[{w:'8/1–13/1',items:['8/1 MOCK 1, 10/1 làm lại câu sai Vol 5','11/1 MOCK 2, 12/1 làm lại câu sai Vol 6–7 và bài lẻ','13/1 khởi động nhẹ']}],
    check:{d:'2027-01-11',what:'MOCK 2 (Vol 4 T2)',need:'Từ 39/40 trở lên'}}]},
 'khaau8899@gmail.com':{name:'Khả Âu',exam:'tháng 3/2027',start:'2026-12-14',
  base:{L:5,R:5,W:4,S:4.5,O:4.5},baseNote:'L, R theo bài làm; W, S ước lượng vì chưa có bài chấm',
  docs:[['Bài học trên lớp (EM ÂU AE)',DOC+'1zHD2zNFyer-i6VKt3ooTNp6Zi_JUJ2ZWHnxnn9IdDfQ/edit'],['Phụ đạo (PĐ em Âu)',DOC+'1P4yH_Nj1m1MVQkj-redk_H8wu3IJYgC4k5Xp3kI1aoc/edit']],
  stages:[
   {from:'2026-12-14',to:'2027-01-17',t:{L:5.5,R:5.5,W:4.5,S:5,O:5},name:'Làm quen, dựng khung Writing',
    cls:'Stage 2 · Unit 01 (Animal minds) và Unit 02, Listening LS2-L01–L02. Bài tự học dùng đúng dạng vừa học ở unit đó.',
    focus:['Writing thấp nhất nên đi từng phần: mở bài, tổng quan, rồi mới tới cả bài','Speaking: hết Part 1, trả lời 3–4 câu, không ậm ừ','Reading Passage 1 và Listening Part 1–2 với các dạng đã học'],
    phases:[{w:'Quy tắc bài về nhà',items:['Bài tự học chỉ dùng đúng phần vừa học trên lớp và ở buổi phụ đạo: đang học câu mở bài Task 1 thì chỉ luyện câu mở bài','Speaking chưa học trên lớp nên chưa giao','Bài lẻ Listening, Reading: Moss 17–18 và YouPass Collect, chỉ các dạng đã học']},
            {w:'Khung giờ cố định mỗi ngày',items:['14:00–14:30 Từ vựng, học liền một mạch','Ngày học với cô: 14:30 bài về nhà của buổi sáng, 15:30 một bài YouPass Collect','Ngày phụ đạo: 14:30 một bài Moss, 15:15 Writing câu mở bài trên Mắt Xích, 19:00 phụ đạo, 20:05 chép lỗi']},
            {w:'Dạng đã học tới 15/12',items:['Reading: điền bảng, TRUE/FALSE/NOT GIVEN, điền tóm tắt','Listening Part 1–2: điền mẫu đơn, nối, trắc nghiệm một đáp án','Writing: câu mở bài Task 1']}],
    check:{d:'2027-01-17',what:'Thi thử: Listening + Reading đề full DOL CAM Inspired 19 Test 1, Writing Full đề 60 phút trên Mắt Xích, Speaking Part 1 + Part 2 ghi âm',need:'Overall 5.0, không kỹ năng nào dưới 4.5'}},
   {from:'2027-01-18',to:'2027-02-21',t:{L:6,R:6,W:5,S:5.5,O:5.5},name:'Thêm dạng mới, viết đủ giờ',
    cls:'Stage 2 · 3 unit tiếp theo, khoảng 1 unit mỗi tuần.',
    focus:['Reading thêm Passage 2, Listening thêm Part 3','Writing Task 2 viết đủ 40 phút mỗi tuần, chữa theo TR và CC','Speaking Part 2 nói đủ 2 phút'],
    phases:[{w:'18/1–5/2',items:['Reading: 4 passage, 1 lần làm liền 2 passage bấm giờ','Listening: 4 part (có Part 3) + 1 dictation','Writing: 2 bài đủ giờ (1 Task 1, 1 Task 2)','Speaking: 2 cue card + 4 câu Part 1','Từ vựng: 1 topic']},
            {w:'6/2–14/2 · tuần Tết',items:['Giảm còn một nửa: 2 passage, 2 part, 1 bài Writing, Từ vựng']},
            {w:'15/2–21/2',items:['Như 18/1–5/2, cuối tuần thi thử']}],
    check:{d:'2027-02-21',what:'Thi thử đủ 4 kỹ năng: L + R đề full DOL CAM Inspired 19 Test 2, Writing Full đề, Speaking đủ 3 part',need:'Overall 5.5, Writing ít nhất 5.0'}},
   {from:'2027-02-22',to:'2027-03-31',t:{L:6.5,R:6.5,W:5.5,S:6,O:6},name:'Luyện đề đủ giờ tới ngày thi',
    cls:'các unit còn lại của Stage 2 và chữa đề.',
    focus:['Đề Listening + Reading đủ giờ liên tục, chữa theo lỗi lặp lại','Writing đủ 60 phút cả hai task','Speaking thêm Part 3'],
    phases:[{w:'22/2–14/3',items:['1 đề L + R full trên DOL (CAM Inspired 19–21) + chữa','Writing: 1 Full đề + 1 Task 2 lẻ','Speaking: 1 lượt đủ 3 part']},
            {w:'15/3 tới ngày thi',items:['2 đề L + R full trên DOL mỗi tuần','Writing: 1 Full đề, chỉ sửa 3 lỗi hay gặp nhất','Speaking: 2 lượt đủ 3 part','Từ vựng: ôn sổ, không học topic mới']}],
    check:{d:'2027-03-14',what:'Thi thử cuối cùng đủ 4 kỹ năng 2 tuần trước ngày thi (DOL CAM Inspired 19 Test 3)',need:'Overall 6.0'}}]},
 'trunghieu102009@gmail.com':{name:'Trung Hiếu',exam:'tháng 4/2027',start:'2026-12-14',
  base:{L:4,R:4,W:4,S:4,O:4},baseNote:'Theo bài test tháng 11 (L 10/40, R 12/40)',
  cond:'Muốn lên đều 0.5 mỗi tháng thì cần ít nhất 2 buổi học với cô mỗi tuần và tự học khoảng 1,5 giờ mỗi ngày, 6 ngày một tuần. Tháng 11 em mới học 2 buổi.',
  docs:[['Bài học trên lớp (HIẾU)',DOC+'17EG-IRY7m8RVQvb-oDhb5uDdaX5nUvQh3P-xT-K9Yy0/edit']],
  stages:[
   {from:'2026-12-14',to:'2027-01-17',t:{L:4.5,R:4.5,W:4.5,S:4.5,O:4.5},name:'Làm quen, sửa nền ngữ pháp',
    cls:'Stage 2 · Unit 01 (Animal minds) và Unit 02 (Saving nature). Bài tự học bám đúng dạng của unit.',
    focus:['Ngữ pháp: chia động từ, từ loại, cấu trúc câu, dấu câu','Writing: viết đủ ý theo đề, đủ bố cục, mỗi luận điểm có giải thích','Speaking: bớt từ đệm, trả lời Part 1 thành 2–3 câu'],
    phases:[{w:'14/12–10/1 · làm quen với Cam 17',items:['Ngữ pháp: 2 buổi','Moss 17 nhẹ: mỗi Chủ nhật 1 part 1 + 1 passage 1, xong Test 1–4 vào 10/1','Listening căn bản và dictation ngắn trong tuần','Writing: 1 đoạn Task 1 + 1 đoạn thân bài Task 2','Speaking: 4 câu Part 1','Từ vựng: 1 topic']},
            {w:'11/1–17/1 · tăng nhẹ',items:['Ngữ pháp: 3 buổi','Listening: 3 part + 3 dictation','Reading: 2 passage','Writing: như trên, thêm chữa lại bài cũ','Speaking: 6 câu Part 1','Từ vựng: 1 topic']}],
    check:{d:'2027-01-17',what:'Thi thử: Listening + Reading đề full DOL CAM Inspired 15 Test 1, Writing Task 1 + Task 2, Speaking Part 1',need:'Overall 4.5, Listening và Reading mỗi phần ít nhất 13/40'}},
   {from:'2027-01-18',to:'2027-02-21',t:{L:5.5,R:5,W:4.5,S:5,O:5},name:'Khung đủ 4 kỹ năng',
    cls:'Stage 2 · Unit 03 trở đi.',
    focus:['Listening Part 2, Reading Passage 2','Writing đủ bài Task 1 và Task 2 (chưa cần bấm giờ)','Speaking Part 2 nói đủ 1,5–2 phút'],
    phases:[{w:'18/1–5/2',items:['Listening: 4 part + 2 dictation','Reading: 3 passage','Writing: 1 Task 1 + 1 Task 2 đầy đủ','Speaking: 6 câu Part 1 + 1 cue card','Ngữ pháp: 1 buổi ôn lỗi của chính mình']},
            {w:'6/2–14/2 · tuần Tết',items:['Giảm còn một nửa, giữ Listening và Từ vựng']},
            {w:'15/2–21/2',items:['Như 18/1–5/2, cuối tuần thi thử']}],
    check:{d:'2027-02-21',what:'Thi thử đủ 4 kỹ năng',need:'Overall 5.0'}},
   {from:'2027-02-22',to:'2027-03-21',t:{L:6,R:5.5,W:5,S:5.5,O:5.5},name:'Viết đủ giờ, làm đủ section',
    cls:'các unit tiếp theo của Stage 2.',
    focus:['Listening Part 3, Reading Passage 3','Writing đủ 60 phút cả hai task','Speaking thêm Part 3'],
    phases:[{w:'22/2–21/3',items:['1 đề Listening + 1 đề Reading full trên DOL + chữa','Writing: 1 Full đề + 1 Task 2 lẻ','Speaking: 1 lượt đủ 3 part','Từ vựng: 1 topic']}],
    check:{d:'2027-03-21',what:'Thi thử đủ 4 kỹ năng',need:'Overall 5.5'}},
   {from:'2027-03-22',to:'2027-04-30',t:{L:6.5,R:6,W:5.5,S:6,O:6},name:'Luyện đề tới ngày thi',
    cls:'chữa đề và lỗi lặp lại.',
    focus:['2 đề Listening + Reading đủ giờ mỗi tuần','Writing và Speaking: sửa đúng lỗi lặp lại'],
    phases:[{w:'22/3 tới ngày thi',items:['2 đề L + R full trên DOL (CAM Inspired 15–16) + chữa','Writing: 1 Full đề 60 phút','Speaking: 2 lượt đủ 3 part','Từ vựng: ôn sổ']}],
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
.rm-ph{margin:8px 0 4px;font-size:13px;font-weight:600;color:var(--chinh,#5A2348)}
.rm-cls{background:#fff;border:1px solid var(--vien,#E6DAE2);border-radius:14px;padding:12px 14px;font-size:14px;display:grid;gap:5px}
.rm-cls b{color:var(--chinh,#5A2348)}
.rm-cls a{color:var(--chinh,#5A2348);font-weight:500}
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
 const mine=o.teacher?(PLANS[em]?[em,...keys.filter(k=>k!==em)]:keys):PLANS[em]?[em]:[];
 if(!mine.length){el.innerHTML='';el.hidden=true;return false}
 el.hidden=false;if(!mine.includes(st.who))st.who=mine[0];
 const P=PLANS[st.who],now=day0(new Date()),SKP=P.skills?SK.filter(x=>P.skills.includes(x[0])):SK;
 let cur=P.stages.findIndex(s=>now>=pd(s.from)&&now<=pd(s.to));if(cur<0)cur=now<pd(P.stages[0].from)?0:P.stages.length-1;
 const sel=st.sel[st.who]!=null?st.sel[st.who]:cur,S=P.stages[sel],last=P.stages[P.stages.length-1];
 const prog=s=>{const a=pd(s.from),b=pd(s.to);return Math.max(0,Math.min(100,Math.round((now-a)/(b-a)*100)))};
 el.innerHTML=`<section class="rm" aria-labelledby="rmT">
  <div class="rm-foot"><div><span class="tag b">Lộ trình chặng</span><h2 id="rmT">${esc(P.name)}: ${b1(P.base.O)} → ${b1(last.t.O)} trước kỳ thi ${esc(P.exam)}</h2></div>
   ${mine.length>1?`<div class="who" role="group" aria-label="Chọn học sinh">${mine.map(k=>`<button type="button" data-who="${esc(k)}" aria-pressed="${k===st.who}">${esc(PLANS[k].name)}</button>`).join('')}</div>`:''}</div>
  <div class="rm-sk"${P.skills?' style="grid-template-columns:minmax(0,340px)"':''}>${(P.skills?SKP:[...SK,['O','Overall','#5A2348']]).map(([k,n,c])=>`<div style="--c:${c}"><span>${n}</span><b>${b1(P.base[k])} → ${b1(last.t[k])}</b><br><small>${P.skills?'chặng này cần':'tháng này cần'} ${b1(P.stages[cur].t[k])}</small></div>`).join('')}</div>
  <p class="small" style="margin:-8px 0 0">Điểm hiện tại: ${esc(P.baseNote)}. ${esc(P.note||'Mỗi chặng khoảng 1 tháng, cộng 0.5 overall.')}</p>
  ${P.cond?`<p class="rm-cond">${esc(P.cond)}</p>`:''}
  <ol class="rm-tl" style="--n:${P.stages.length}">${P.stages.map((s,i)=>`<li tabindex="0" role="button" data-st="${i}" aria-current="${i===sel}" class="${pd(s.to)<now?'done':''}"><span class="m">Chặng ${i+1} · ${fmt(s.from)}–${fmt(s.to)}</span><span class="o">${b1(s.t.O)}</span><span class="n">${esc(s.name)}</span>${i===cur?`<div class="bar" title="Đã đi ${prog(s)}% chặng"><i style="width:${prog(s)}%"></i></div>`:''}</li>`).join('')}</ol>
  <div class="rm-d">
   <div><h3>Chặng ${sel+1}${sel===cur?' (đang ở đây)':''}: cần đạt</h3>
    <div class="rm-tg">${SKP.map(([k,n,c])=>`<span style="--c:${c}"><i></i>${n} ${b1(S.t[k])}</span>`).join('')}${P.skills?'':`<span style="--c:#5A2348"><i></i>Overall ${b1(S.t.O)}</span>`}</div>
    <h3>Trọng tâm</h3><ul>${S.focus.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
    <h3 style="margin-top:12px">Mỗi tuần (tăng dần)</h3>${S.phases.map(ph=>`<p class="rm-ph">${esc(ph.w)}</p><ul>${ph.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div>
   <div style="display:grid;gap:12px;align-content:start">
    <div class="rm-cls"><b>${esc(P.clsLabel||'Học trên lớp')}</b><span>${esc(S.cls)}</span>${(o.parent?[]:(P.docs||[])).map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join('')}</div>
    <div class="rm-ck"><b>Mốc kiểm tra ${fmt(S.check.d)}</b><span>${esc(S.check.what)}</span><span>Cần: ${esc(S.check.need)}</span></div>
    <p class="rm-rule">${esc(P.rule||'Nếu mốc kiểm tra thiếu: chặng sau giữ nguyên mục tiêu cũ thêm 2 tuần, dồn thêm 2 buổi mỗi tuần vào kỹ năng thấp nhất, rồi kiểm tra lại.')}</p>
   </div></div>
  <div class="rm-foot"><p class="small">${o.parent?'Bài từng ngày nằm ở phần Bài tập về nhà bên dưới.':'Bài từng ngày nằm ở tab Lịch học.'}</p>${o.openRules?'<button class="btn sm" type="button" data-rules>Luật rừng: band descriptors và nhập điểm</button>':''}</div>
 </section>`;
 el.onclick=e=>{const w=e.target.closest('[data-who]');if(w){st.who=w.dataset.who;render(el,o);return}
  const s=e.target.closest('[data-st]');if(s){st.sel[st.who]=+s.dataset.st;render(el,o);return}
  if(e.target.closest('[data-rules]'))o.openRules()};
 el.onkeydown=e=>{const s=e.target.closest('[data-st]');if(s&&(e.key==='Enter'||e.key===' ')){e.preventDefault();st.sel[st.who]=+s.dataset.st;render(el,o);const n=el.querySelector(`[data-st="${s.dataset.st}"]`);n&&n.focus()}};
 return true;
}
window.MossyRoadmap={render,PLANS};
})();
