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
  cond:'Ưu tiên một đề full chưa làm mỗi buổi. Đối chiếu lịch sử Real IELTS Exams trước khi chọn đề; đề đã làm chỉ ôn lại câu sai khi cần.',
  docs:[['Đề realieltsexams Vol 5–10','https://realieltsexams.com/san-pham/listening/'],['Lịch sử làm bài Real IELTS Exams','https://realieltsexams.com/tai-khoan/lich-su/'],['Đề thi thật DOL','https://tuhoc.dolenglish.vn/luyen-thi-ielts/ielts-listening-practice']],
  stages:[
   {from:'2026-12-15',to:'2026-12-27',t:{L:8.5,O:8.5},name:'Vào nhịp đề thật',
    cls:'Vol 5 T1–T8, mỗi ngày 1 đề làm trên máy tính lúc 16:30, chữa 15′, rồi 2 bài lẻ của đề thi thật.',
    focus:['Mỗi đề từ 37/40 trở lên (Vol 5 T1 được 36, T3 được 39)','Ưu tiên đề full chưa làm, tránh giao trùng đề đã hoàn thành','Mỗi câu sai ghi 3 ý: section, dạng, vì sao sai; câu đoán mò mà đúng cũng ghi'],
    phases:[{w:'15/12–21/12',items:['Xem điểm các đề đã hoàn thành trong lịch sử làm bài','8 bài lẻ YouPass và DOL, phần lớn 8–10/10','Lỗi nhiều nhất: không nghe kịp (4), lạc vị trí câu (2), không biết từ (2)']},
            {w:'22/12–27/12',items:['Làm các đề Vol 5 còn thiếu theo lịch đã cập nhật, không lặp đề đã xong','2 bài lẻ: Section 4 điền từ và Section 2–3 Matching hoặc Multiple Choice, bỏ Section 1','22:30 nghe lại đúng đoạn chứa câu sai, tốc độ 1.25x']}],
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
 if(document.getElementById('rmCss'))return;
 const tag=document.createElement('style');tag.id='rmCss';tag.textContent=`
 #rules.rm-off{display:none}
 #roadmap,#rm{min-width:0;scroll-margin-top:90px}
 .rm{--wine:#58223f;--leaf:#526127;--muted:#715d67;--edge:#e8ddd8;background:#fffbf6;color:#3f3037;font:400 15px/1.55 'Be Vietnam Pro',system-ui,sans-serif;border:1px solid var(--edge);border-radius:24px;padding:clamp(12px,2vw,24px);margin-bottom:20px;display:grid;gap:18px;overflow-wrap:anywhere}
 .rm *{min-width:0;box-sizing:border-box}
 .rm p,.rm h2,.rm h3,.rm h4{margin:0}
 .rm :is(h2,h3,h4){color:var(--wine);font-family:Lexend,system-ui,sans-serif;line-height:1.3;font-weight:600;text-transform:none;letter-spacing:normal}
 .rm h2{font-size:clamp(22px,3vw,31px)}.rm h3{font-size:21px}.rm h4{font-size:16px}
 .rm .r-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
 .rm button{border:1px solid var(--edge);background:#fff;color:var(--wine);border-radius:22px;padding:9px 15px;cursor:pointer;font:600 13px/1.4 'Be Vietnam Pro',system-ui,sans-serif;white-space:normal;height:auto}
 .rm button:hover{border-color:#92557c}.rm button:focus-visible,.rm summary:focus-visible{outline:3px solid #a75482;outline-offset:2px}
 .rm .r-person{display:flex;gap:6px;flex-wrap:wrap}.rm .r-person [aria-pressed=true],.rm .r-go{color:#fffaf8;background:var(--wine);border-color:var(--wine)}
 .rm .r-hero{padding:clamp(18px,3vw,32px);border-radius:18px;background:linear-gradient(90deg,#f8f4e7 0%,#faf5e9f5 37%,#faf5e900 81%),url(img/mossy-vineyard.webp) center 73%/cover;border:1px solid #ebe3cd}
 .rm .r-hero>div{max-width:min(55%,510px);display:grid;gap:7px}
 .rm small,.rm .r-muted{font-size:13px;color:var(--muted)}
 .rm .r-over{font-size:12px;letter-spacing:.09em;color:var(--leaf);font-weight:700;text-transform:uppercase}
 .rm .r-meter{display:grid;gap:6px;font-size:14px}.rm .r-meter strong{color:var(--wine);font-size:17px}
 .rm .r-hero .r-meter{margin-top:8px}
 .rm .r-track{background:#e6dedc;border-radius:40px;height:10px;overflow:hidden}
 .rm .r-track i{height:100%;border-radius:inherit;display:block;background:#8a9949;transition:width .35s}
 .rm .r-hero .r-track i{background:#79355d}
 .rm .r-path{display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:9px}
 .rm .r-path button{padding:13px 14px;text-align:left;display:flex;flex-direction:column;align-items:stretch;gap:6px;border-radius:16px;background:#fffdf9}
 .rm .r-path button[aria-pressed=true]{background:#f6ebf0;border-color:#8c4972;box-shadow:inset 0 0 0 1px #8c4972}
 .rm .r-path b{font-size:15px}.rm .r-path small{font-size:12px;font-weight:400;margin-top:auto}
 .rm .r-path em{font:600 11px/1.55 'Be Vietnam Pro',sans-serif;color:#43541b;background:#e3eca8;border-radius:20px;padding:2px 7px}
 .rm .r-cols{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:18px;align-items:start}
 .rm .r-stack{display:grid;gap:14px}
 .rm .r-goals{display:flex;gap:6px;flex-wrap:wrap}.rm .r-goals span{font-size:13px;background:#f6eff1;color:var(--wine);padding:5px 10px;border-radius:9px}
 .rm .r-card{display:grid;gap:9px;border-radius:17px;padding:17px;background:#f1f3dd;color:#414827;font-size:14px}
 .rm .r-card h4{color:var(--leaf)}
 .rm .r-check{background:#f7edf0;color:var(--wine)}.rm .r-check h4{color:var(--wine)}
 .rm ul{margin:7px 0 0;padding-left:19px}.rm li{padding:2px 0;font-size:14px}.rm li::marker{color:#829336}
 .rm details{border-top:1px solid var(--edge);padding:11px 0;margin:0;font-size:14px}.rm summary{cursor:pointer;font-weight:600;color:var(--wine)}
 .rm details p,.rm details a{display:block;margin-top:8px}.rm a{color:#672647;text-decoration:underline}
 .rm .r-foot{border-top:1px solid var(--edge);padding-top:12px}
 @media(max-width:800px){.rm .r-path{grid-template-columns:repeat(2,minmax(0,1fr))}.rm .r-cols{grid-template-columns:1fr}.rm .r-hero>div{max-width:80%}.rm .r-hero{background-image:linear-gradient(90deg,#fff9ed 2%,#fff9edec 63%,#fff9ed22),url(img/mossy-vineyard.webp)}}
 @media(max-width:540px){.rm{gap:14px}.rm .r-hero{padding:16px 14px 62px;background-image:linear-gradient(#fff9ed 0%,#fff9edfa 56%,#fff9ed00 94%),url(img/mossy-vineyard.webp);background-position:center bottom}.rm .r-hero>div{max-width:none}.rm .r-path button{padding:10px;gap:4px}.rm .r-path b{font-size:13px}.rm .r-path .r-row{gap:4px}.rm .r-path em{font-size:10px}.rm .r-person button{font-size:12px;padding:8px 10px}.rm .r-card{padding:14px}.rm h3{font-size:18px}}
  
 .rm .r-hero{position:relative;isolation:isolate;overflow:hidden}
 .rm .r-cats{position:absolute;right:4%;bottom:5%;display:flex;align-items:end;pointer-events:none;z-index:-1;filter:drop-shadow(0 4px 2px #361d3940)}
 .rm .r-cats i{width:clamp(78px,9vw,115px);aspect-ratio:1;background:url(img/orchard-collection.webp) 66.6667% 100%/700% 300% no-repeat}
 .rm .r-cats i+i{background-position:83.3333% 100%;margin-left:-23px;transform:scale(.94);transform-origin:bottom}
 .rm .r-win{position:absolute;right:5%;top:15%;color:#5a2348;background:#fffaf2f5;box-shadow:0 4px 14px #5a234819;border-radius:16px 16px 3px 16px;padding:8px 14px;font-size:14px;font-weight:600}
 .rm .r-win:empty,.rm .r-daily:empty{display:none}
 .rm .r-daily{background:linear-gradient(110deg,#f7ecf1,#fff4ea);border-radius:19px;padding:15px 20px;display:flex;align-items:center;gap:17px;border:1px solid #ead7df}
 .rm .r-daily svg{width:76px;flex:none;overflow:visible}
 .rm .r-daily>div{flex:1;display:grid;gap:4px}
 .rm .r-daily h3{font-size:18px}
 .rm .r-daily .r-go{padding:12px 18px}
 .rm .r-daily small{font-weight:600;color:#765067}
 .rm .r-daily p{font-size:14px}
 .rm .r-daily.is-full{background:#f1f5db;border-color:#dce4b6}
 .rm .r-coin{display:inline-grid;place-items:center;vertical-align:middle;color:#754322;background:#ffdf91;border:1px solid #c89348;border-radius:50%;width:19px;height:19px;font:700 13px serif;margin:0 3px}
 .rm .r-badges{display:flex;justify-content:space-between;gap:5px}
 .rm .r-badges span{flex:1;padding:5px 0;border-radius:9px;background:#fffaf6b0;color:#726772;text-align:center;font-size:12px}
 .rm .r-badges .ripe{background:#64752f;color:white;font-weight:600}
 .rm .r-card [data-count]{gap:8px}
 .rm .r-next{font-weight:600;font-size:14px;color:#4d5b23}
 .rm .r-path button[aria-pressed=true]{background:#f8ecf2}
 .rm .r-path .r-now{background:#e2e9a6}
 @media(prefers-reduced-motion:no-preference){
  .rm .r-pop{transform-box:fill-box;transform-origin:center;animation:rm-ripen .45s ease-out both}
  @keyframes rm-ripen{0%{transform:scale(.65)}65%{transform:scale(1.18)}100%{transform:scale(1)}}
 }
 @media(max-width:800px){.rm .r-hero>div{max-width:64%}.rm .r-win{font-size:12px;right:2%;padding:6px 9px}.rm .r-cats{right:1%}.rm .r-cats i{width:75px}}
 @media(max-width:600px){
  .rm .r-hero>div{max-width:none}.rm .r-hero{padding:16px 14px 92px;background-image:linear-gradient(#fff9ed 0%,#fff9edfa 52%,#fff9ed00 94%),url(img/mossy-vineyard.webp);background-position:center bottom}
  .rm .r-cats{bottom:2%;right:3%}.rm .r-win{bottom:10%;top:auto;left:4%;right:auto;max-width:50%}
  .rm .r-daily{padding:14px;display:grid;grid-template-columns:53px minmax(0,1fr);gap:12px}
  .rm .r-daily svg{width:53px}.rm .r-daily button{grid-column:1/-1}.rm .r-daily h3{font-size:16px}
 }
.rm .r-daily>div:only-child{grid-column:1/-1}
 .rm .r-hero .r-cats{display:flex}
 `;document.head.appendChild(tag);
}
const st={who:null,sel:{}};
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
// Match the schedule's recurring and week-specific assignments.
function dailyTasks(doc,d){
 const day=(d.getDay()+6)%7,mon=new Date(d);mon.setDate(d.getDate()-day);
 const week=dateKey(mon),prefix=dateKey(d).replace(/-/g,'')+'_';
 return (Array.isArray(doc.items)?doc.items:[]).filter(x=>x.day===day&&(!x.wk||x.wk===week))
  .sort((a,b)=>String(a.time||'').localeCompare(String(b.time||'')))
  .map(x=>({task:x.task,id:prefix+x.id,done:!!doc.done?.[prefix+x.id]}));
}
function bunch(n,done){
 const cols=Math.max(2,Math.ceil(Math.sqrt(n*1.5))),rows=Math.ceil(n/cols);
 const r=Math.min(14,41/cols,38/rows);
 let fruit='',i=0;
 for(let row=0;row<rows;row++){
  const count=Math.min(n-i,cols);
  for(let j=0;j<count;j++,i++){
   const x=48+(j-(count-1)/2)*r*1.97,y=28+r+row*r*1.8;
   const ripe=i<done;
   fruit+=`<g${ripe&&i===done-1?' class="r-pop"':''}><circle cx="${x}" cy="${y}" r="${r*.92}" fill="${ripe?'url(#rmGrape)':'#fffaf8'}" stroke="${ripe?'#613255':'#bf97b2'}" stroke-width="1.3" ${ripe?'':'stroke-dasharray="3 2"'}/><circle cx="${x-r*.32}" cy="${y-r*.33}" r="${r*.18}" fill="${ripe?'#fff1de':'#ebd6e4'}"/></g>`;
  }
 }
 return `<svg aria-hidden="true" viewBox="0 0 96 ${32+r*rows*1.88}"><defs><linearGradient id="rmGrape" x2=".7" y2="1"><stop stop-color="#ba77a2"/><stop offset=".8" stop-color="#5a2043"/></linearGradient></defs>
 <path d="M48 34Q39 18 51 4M47 21C66 1 80 20 75 23S69 17 73 16" fill="none" stroke="#6a7831" stroke-width="2"/>
 <path fill="#95a739" d="M45 23Q37 4 11 15Q24 30 45 23M48 17Q52 2 68 4Q61 16 48 17"/>
 <path d="M45 23L21 16M48 17L60 9" stroke="#667522" fill="none"/>${fruit}</svg>`;
}
function todayCard(el,doc,today,own){
 const box=el.querySelector('.r-daily'),tasks=dailyTasks(doc,today);
 const next=tasks.find(x=>!x.done),n=tasks.length,done=tasks.filter(x=>x.done).length;
 const full=n>0&&!next;
 const title=!n?'Hôm nay nghỉ nhé!':full?'Chùm nho hôm nay đã chín!':done===0?'Bắt đầu với một bài nhé':n-done===1?'Chỉ còn một bài nữa!':done>=n/2?'Đã xong ít nhất một nửa rồi!':'Thêm một bài, thêm một quả nho';
 const coin='<span class="r-coin" aria-hidden="true">✦</span>';
 box.classList.toggle('is-full',full);
 box.innerHTML=(n?bunch(n,done):'')+`<div><small>Hôm nay · ${fmt(dateKey(today))}${n?'　'+done+'/'+n+' bài đã xong':''}</small>
 <h3>${title}</h3>
 ${next?`<p>${esc(next.task)}</p><small>${coin} Hoàn thành đủ bài hôm nay để nhận 1 xu.</small>`:full?`<p>${coin} Đã làm đủ bài hôm nay · 1 xu cho vườn của em.</p>`:'<p>Không có bài được giao. Nghỉ một ngày vẫn giữ nguyên số xu trong vườn.</p>'}</div>
 ${own&&n?`<button type="button" class="r-go" data-mission="${next?esc(next.id):''}">${full?'Vào vườn':'Đến bài này'} →</button>`:''}`;
}
function completed(doc,stage,today){
 let n=0,done=0;
 for(let d=pd(stage.from),end=pd(stage.to);d<=end&&d<=today;d.setDate(d.getDate()+1)){
  for(const x of dailyTasks(doc,d)){n++;if(x.done)done++}
 }
 return {n,done};
}
const meter=(label,n,total)=>{
 const pct=Math.round(100*n/total);
 return `<div class="r-meter"><div class="r-row"><b>${esc(label)}</b><strong>${pct}%</strong></div><div class="r-track" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}" aria-valuetext="${n} / ${total} · ${pct}%"><i style="width:${pct}%"></i></div></div>`;
};
function clear(el){
 el._stopRoad?.();el._stopRoad=null;el.onclick=null;
}
function render(el,o){
 css();clear(el);
 const em=(o.email||'').toLowerCase(),keys=Object.keys(PLANS);
 const mine=o.teacher?(PLANS[em]?[em,...keys.filter(k=>k!==em)]:keys):PLANS[em]?[em]:[];
 if(!mine.length){el.innerHTML='';el.hidden=true;return false}
 el.hidden=false;
 if(!mine.includes(st.who))st.who=mine[0];
 let stop=null,doc,active=true;
 el._stopRoad=()=>{active=false;stop?.()};
 function progress(){
  const target=el.querySelector('[data-count]');if(!target)return;
  const s=PLANS[st.who].stages[+target.dataset.count],today=day0(new Date());
  const plan=PLANS[st.who];
  if(doc){
   const total=completed(doc,{from:plan.stages[0].from,to:plan.stages.at(-1).to},today);
   el.querySelector('.r-win').textContent=total.done?'✦ Đã xong '+total.done+' bài':'';
   if(today>=pd(plan.stages[0].from)&&today<=pd(plan.stages.at(-1).to))todayCard(el,doc,today,!o.parent&&st.who===em);
  }else{
   el.querySelector('.r-win').textContent='';
   el.querySelector('.r-daily').replaceChildren();
  }
  if(today<pd(s.from)){target.textContent='Bắt đầu tính bài từ '+fmt(s.from)+'.';return}
  if(!doc){target.textContent=doc===null?'Chưa tải được tiến độ bài tập.':'Đang tải tiến độ bài tập…';return}
  const {done,n}=completed(doc,s,today);
  const marks=[25,50,75,100],next=marks.find(k=>100*done<n*k);
  const more=next?Math.ceil(n*next/100)-done:0;
  target.innerHTML=n?meter('Bài tập chặng '+(+target.dataset.count+1),done,n)+
   `<div class="r-badges">${marks.map(k=>`<span class="${done*100>=n*k?'ripe':''}">${done*100>=n*k?'✓ ':''}${k}%</span>`).join('')}</div>
   <span class="r-next">${next?'Thêm '+more+' bài để chạm mốc '+next+'%.':'Đã hoàn thành tất cả bài được giao đến nay!'}</span>
   <small>${done}/${n} bài đã xong · ${fmt(s.from)} – ${fmt(dateKey(today<pd(s.to)?today:pd(s.to)))}</small>`:
   'Chưa có bài được giao đến hôm nay trong chặng này.';
 }
 function watch(){
  stop?.();stop=null;doc=undefined;
  const who=st.who;
  const update=value=>{if(active&&who===st.who){doc=value;progress()}};
  if(o.watch)stop=o.watch(who,update);
  else update(o.data===undefined?null:o.data);
 }
 function paint(){
 const P=PLANS[st.who],today=day0(new Date()),skills=P.skills?SK.filter(x=>P.skills.includes(x[0])):SK;
 const first=P.stages[0],last=P.stages.at(-1),start=pd(first.from),end=pd(last.to);
 const cur=P.stages.findIndex(s=>today>=pd(s.from)&&today<=pd(s.to));
 const sel=st.sel[st.who]??(cur>=0?cur:today<start?0:P.stages.length-1),S=P.stages[sel];
 const days=Math.round((end-start)/86400000)+1,elapsed=Math.max(0,Math.min(days,Math.round((today-start)/86400000)+1));
 const status=cur>=0?'Đang học chặng '+(cur+1)+'/'+P.stages.length:today<start?'Sắp bắt đầu':'Đã hết thời gian dự kiến';
 const go=o.parent?'Xem bài tập':st.who===em?'Mở lịch học':'';
 el.innerHTML=`<section class="rm" aria-labelledby="rmT">
 ${mine.length>1?`<div class="r-person" role="group" aria-label="Chọn học sinh">${mine.map(k=>`<button type="button" data-who="${esc(k)}" aria-pressed="${k===st.who}">${esc(PLANS[k].name)}</button>`).join('')}</div>`:''}
 <div class="r-hero"><div>
 <span class="r-over">Lộ trình học · ${esc(P.name)}</span>
 <h2 id="rmT">${P.skills?'Listening':'Overall'} ${b1(P.base.O)} → ${b1(last.t.O)}</h2>
 <p>${status} · Thi ${esc(P.exam)}</p>
 ${meter('Thời gian lộ trình',elapsed,days)}
 <small>${today<start?'Bắt đầu '+fmt(first.from):'Ngày '+elapsed+'/'+days} · ${fmt(first.from)} – ${fmt(last.to)}${cur>=0?' (tính cả hôm nay)':''}</small>
 </div><span class="r-cats" aria-hidden="true"><i></i><i></i></span><span class="r-win"></span></div>
 <div class="r-daily" aria-live="polite"></div>
 <div class="r-path" style="--count:${P.stages.length}" role="group" aria-label="Xem từng chặng">
 ${P.stages.map((s,i)=>`<button type="button" data-st="${i}" aria-pressed="${sel===i}"><span class="r-row">Chặng ${i+1}${i===cur?'<em>Đang học</em>':''}</span><b>${esc(s.name)}</b><small>${fmt(s.from)} – ${fmt(s.to)} · ${b1(s.t.O)}</small></button>`).join('')}
 </div>
 <div class="r-cols">
 <div class="r-stack">
 <div class="r-card"><div class="r-stack" data-count="${sel}" aria-live="polite"></div></div>
 <div><h3>${esc(S.name)}</h3></div>
 <div class="r-goals">${skills.map(([k,n])=>`<span>${n} <b>${b1(S.t[k])}</b></span>`).join('')}${P.skills?'':`<span>Overall <b>${b1(S.t.O)}</b></span>`}</div>
 <div><h4>Trọng tâm chặng ${sel+1}</h4><ul>${S.focus.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 <div>${S.phases.map(ph=>`<details><summary>${esc(ph.w)}</summary><ul>${ph.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}</div>
 </div>
 <div class="r-stack">
 <div class="r-card r-check"><h4>Mốc kiểm tra · ${fmt(S.check.d)}</h4><p>${esc(S.check.what)}</p><b>${esc(S.check.need)}</b>
 <details><summary>Nếu chưa đạt mục tiêu</summary><p>${esc(P.rule||'Giữ mục tiêu cũ thêm 2 tuần, dồn thêm 2 buổi mỗi tuần vào kỹ năng thấp nhất rồi kiểm tra lại.')}</p></details></div>
 <div><h4>${esc(P.clsLabel||'Học trên lớp')}</h4><p>${esc(S.cls)}</p>
 ${(o.parent?[]:P.docs||[]).map(([t,u])=>`<p><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a></p>`).join('')}</div>
 ${P.cond?`<p class="r-muted">${esc(P.cond)}</p>`:''}
 <details><summary>Điểm đầu vào và đích đến</summary>
 ${skills.map(([k,n])=>`<p class="r-row">${n} <b>${b1(P.base[k])} → ${b1(last.t[k])}</b></p>`).join('')}
 <p>${esc(P.baseNote)}</p><p>${esc(P.note||'Mỗi chặng khoảng 1 tháng, tăng 0.5 overall.')}</p></details>
 </div></div>
 <div class="r-row r-foot">${go?`<button type="button" class="r-go" data-calendar>${go} →</button>`:''}${o.openRules?'<button type="button" data-rules>Luật rừng · Tiêu chí và nhập điểm</button>':''}</div></section>`;
 progress();
 }
 el.onclick=e=>{
  const w=e.target.closest('[data-who]'),s=e.target.closest('[data-st]');
  if(w){st.who=w.dataset.who;doc=undefined;paint();watch();el.querySelector('[data-who][aria-pressed=true]').focus({preventScroll:true});return}
  if(s){st.sel[st.who]=+s.dataset.st;paint();el.querySelector('[data-st][aria-pressed=true]').focus({preventScroll:true});return}
  const action=e.target.closest('[data-mission]');
  if(action){
   const tab=document.querySelector('#home [data-hm="today"]');
   if(tab&&tab.getAttribute('aria-selected')!=='true')tab.click();
   const id=action.dataset.mission;
   const task=id&&Array.from(document.querySelectorAll('#home [data-ak]')).find(c=>c.dataset.ak===id);
   const dest=task?task.closest('li'):document.querySelector(id?'#home .asg':'#home #gdBox');
   (dest||document.getElementById('home'))?.scrollIntoView({behavior:'smooth',block:'center'});
   if(task){task.focus({preventScroll:true});if(!window.matchMedia('(prefers-reduced-motion:reduce)').matches)dest?.animate?.([{backgroundColor:'#e5efad'},{backgroundColor:'transparent'}],{duration:2200})}
   return;
  }
  if(e.target.closest('[data-rules]'))o.openRules?.();
  if(e.target.closest('[data-calendar]')){
   if(!o.parent){const tab=document.querySelector('#home [data-hm="lich"]');if(!tab){e.target.textContent='Chưa có lịch học';return}tab.click()}
   document.getElementById(o.parent?'days':'home')?.scrollIntoView({behavior:'smooth',block:'start'});
  }
 };
 paint();watch();return true;
}
window.MossyRoadmap={render,PLANS,clear};
})();