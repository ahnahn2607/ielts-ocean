/* IELTS Ocean · Hôm nay: ngày hiện tại, mục tiêu, sở thích học và gợi ý hôm nay. */
(function(){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HALF=['9.0','8.5','8.0','7.5','7.0','6.5','6.0','5.5','5.0','4.5','4.0'];
const SKILLS=[['L','Listening'],['R','Reading'],['W','Writing'],['S','Speaking']];
/* g = nhóm sở thích: m = chọn nhiều, s = chọn một */
const PREFS=[
  {k:'purpose',m:0,t:'Bạn thi IELTS để làm gì?',o:['Du học','Định cư','Chuẩn đầu ra, tốt nghiệp','Xin việc','Học bổng, trao đổi','Thử sức bản thân']},
  {k:'topics',m:1,t:'Chủ đề bạn thích nghe, đọc',h:'Dùng để chọn video Dictation, bài đọc và ví dụ từ vựng hợp gu.',o:['Marketing & kinh doanh','Công nghệ & AI','Tâm lý & phát triển bản thân','Phim & series','Âm nhạc & K-pop','Du lịch','Ẩm thực','Thời trang & làm đẹp','Thể thao & sức khỏe','Khoa học & tự nhiên','Môi trường','Xã hội & văn hóa','Gia đình & các mối quan hệ','Game & giải trí']},
  {k:'focus',m:1,t:'Muốn ưu tiên luyện gì?',h:'Để trống thì web tự chọn theo điểm yếu nhất bạn nhập ở "Luật rừng".',o:['Listening','Reading','Writing','Speaking','Từ vựng','Ngữ pháp','Phát âm']},
  {k:'accent',m:1,t:'Giọng muốn luyện nghe',o:['Anh–Mỹ','Anh–Anh','Úc','Đa dạng như đề thật']},
  {k:'format',m:1,t:'Dạng nội dung bạn thích',o:['Video ngắn dưới 10 phút','Video dài, podcast','Bài báo, blog','Flashcard','Viết ngắn mỗi ngày','Đề full có bấm giờ']},
  {k:'level',m:0,t:'Độ khó nội dung',o:['Vừa sức','Cao hơn mình 0.5 band','Thử thách mạnh']},
  {k:'rhythm',m:0,t:'Nhịp học',o:['Nhiều buổi ngắn 15 phút','Một buổi dài tập trung','Dồn vào cuối tuần']},
  {k:'slot',m:1,t:'Khung giờ hay học',o:['Sáng','Trưa','Chiều','Tối','Khuya']},
  {k:'feedback',m:0,t:'Kiểu góp ý khi chữa bài',o:['Thẳng thắn, chỉ ra hết lỗi','Ưu tiên lỗi lớn trước']},
  {k:'lang',m:0,t:'Ngôn ngữ giải thích',o:['Tiếng Việt','Song ngữ Việt–Anh','English only']}
];
const TOPIC2LIB={'Marketing & kinh doanh':'Công việc & sự nghiệp','Công nghệ & AI':'Khoa học, tâm lý & ngôn ngữ','Tâm lý & phát triển bản thân':'Bản thân & lối sống','Phim & series':'Bản thân & lối sống','Âm nhạc & K-pop':'Âm nhạc, người nổi tiếng & giới trẻ','Thời trang & làm đẹp':'Bản thân & lối sống','Thể thao & sức khỏe':'Sức khoẻ & cơ thể','Khoa học & tự nhiên':'Khoa học, tâm lý & ngôn ngữ','Gia đình & các mối quan hệ':'Gia đình & các mối quan hệ','Xã hội & văn hóa':'Gia đình & các mối quan hệ','Game & giải trí':'Âm nhạc, người nổi tiếng & giới trẻ'};
const CNAME={TA:'Task Achievement',TR:'Task Response',CC:'Mạch lạc & liên kết',LR:'Từ vựng',GRA:'Ngữ pháp',FC:'Trôi chảy',SLR:'Từ vựng',SGRA:'Ngữ pháp',P:'Phát âm'};
const PRAC={TA:'#writing',TR:'#writing',CC:'#writing',LR:'#tu-vung',GRA:'#writing',FC:'#dictation',SLR:'#tu-vung',SGRA:'#dictation',P:'#dictation'};
const SKC={w1:['TA','CC','LR','GRA'],w2:['TR','CC','LR','GRA'],sp:['FC','SLR','SGRA','P']};

let io=null,el=null,tab='today',timer=null;
const SKL={'#writing':'Writing','#dictation':'Listening','#tu-vung':'Từ vựng','#lrT':'Luật rừng','#nguon-listening':'Luyện đề'};

function css(){
  if(document.getElementById('hmCss'))return;
  const s=document.createElement('style');s.id='hmCss';s.textContent=`
.hm{margin:6px 0 18px;padding:22px;gap:14px;background:linear-gradient(140deg,var(--tint-2),var(--surface));border-color:var(--tint)}
.hm-top{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-end}
.hm-date{font:600 clamp(22px,3vw,30px)/1.2 Inter,sans-serif;margin:2px 0 0}
.hm-time{font:300 clamp(30px,4vw,44px)/1 Inter,sans-serif;color:var(--glow);letter-spacing:1px}
.hm-pills{display:flex;gap:8px;flex-wrap:wrap}
.pill{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:var(--inset);border:1px solid var(--line);font-size:13px}
.pill b{color:var(--glow);font-size:15px}
.pill.hot{border-color:rgba(255,170,120,.6);background:rgba(255,140,90,.14)}
.hm .tabs{grid-template-columns:repeat(auto-fit,minmax(120px,1fr));border-radius:22px;margin:0}
.strk{display:flex;gap:6px;align-items:flex-end;flex-wrap:wrap}
.strk span{display:grid;gap:4px;justify-items:center;font-size:11px;color:var(--mute)}
.strk i{display:block;width:22px;height:22px;border-radius:7px;background:var(--tint);border:1px solid var(--line)}
.strk i.on{background:linear-gradient(160deg,#2F6BFF,#7FD1FF);border-color:transparent;box-shadow:0 0 10px var(--tint)}
.strk i.td{outline:2px solid var(--glow);outline-offset:2px}
.sbox{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;padding:12px 14px;border-radius:14px;background:var(--inset);border:1px solid var(--line)}
.todo{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.todo li{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:var(--inset);border:1px solid var(--line);transition:border-color .2s,transform .2s}
.todo li:hover{border-color:var(--glow);transform:translateX(2px)}
.todo .min{font:600 13px Inter,sans-serif;color:var(--accent-ink);background:var(--glow);border-radius:999px;padding:4px 10px;white-space:nowrap}
.todo a{color:var(--glow);font-size:14px;white-space:nowrap}
.todo p{margin:2px 0 0;font-size:13px;color:var(--mute)}
.gl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.gl{border:1px solid var(--line);border-radius:16px;padding:14px;background:var(--inset)}
.gl h3,.pf h3{margin:0 0 8px;font-size:15px}
.gl label{display:grid;grid-template-columns:1fr 110px;gap:8px;align-items:center;margin:6px 0;font-size:14px}
.gl select,.gl input{height:38px;border-radius:999px;border:1px solid var(--line);background:var(--inset);color:var(--ink);padding:0 12px;font-size:14px;width:100%;color-scheme:dark}
.gl select:focus-visible,.gl input:focus-visible,.pf .chip:focus-visible{outline:2px solid var(--glow);outline-offset:2px}
.pf{display:grid;gap:16px}
.pf .chips{display:flex;gap:8px;flex-wrap:wrap}
.pf .chip:hover{border-color:var(--glow);color:var(--ink)}
.pf p{margin:0 0 8px}
.asg{display:grid;gap:10px}
.asg-pg{height:10px;border-radius:99px;background:rgba(90,35,72,.12);overflow:hidden}
.asg-pg i{display:block;height:100%;border-radius:99px;background:#66752A;transition:width .3s}
.asg h3{margin:0;font-size:15px}
.todo li.dn{opacity:.75}
.todo li.dn b{text-decoration:line-through}
.asg .old{margin:12px 0;padding:12px 14px;border-radius:14px;border:2px solid #C8325B;background:#FFF1F4}
.asg .old summary b{color:#A1203F;font-size:16px}
.asg .debt{margin:8px 0 0;padding:8px 12px;border-radius:12px;background:#C8325B;color:#fff;font-weight:600;font-size:14px}
.asg .old summary{cursor:pointer}
.asg .old .oldd{display:inline-block;margin-right:8px;padding:1px 8px;border-radius:99px;background:#F3DDE8;color:#7A2557;font-size:12px;font-weight:600}
#oldToast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9500;display:flex;gap:12px;align-items:center;max-width:min(420px,calc(100vw - 32px));padding:14px 16px;border-radius:18px;background:#FFF7FA;border:1px solid #F0C6D8;box-shadow:0 12px 32px rgba(90,35,72,.22);color:#5A2348;animation:otIn .35s cubic-bezier(.3,1.4,.5,1)}
#oldToast .cry{font-size:38px;line-height:1;animation:otCry 1s ease-in-out infinite alternate}
#oldToast b{font-size:15px}#oldToast p{margin:2px 0 0;font-size:14px}
#oldToast button{margin-left:auto;align-self:flex-start;border:0;background:none;font-size:20px;color:#9B3474;cursor:pointer}
#oldToast.out{opacity:0;transform:translate(-50%,12px);transition:.3s}
@keyframes otIn{from{opacity:0;transform:translate(-50%,20px) scale(.9)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes otCry{from{transform:rotate(-6deg)}to{transform:rotate(6deg) translateY(-2px)}}
@media (prefers-reduced-motion:reduce){#oldToast,#oldToast .cry{animation:none}}
.todo .needsc{margin-left:8px;font-size:11px;padding:2px 8px;border-radius:99px;background:rgba(102,117,42,.12);color:#4F5B1F;white-space:nowrap}
.todo .logl{color:#4F5B1F!important}
.lnk{background:none;border:0;padding:0;color:var(--glow);font:inherit;font-size:13px;text-decoration:underline;cursor:pointer}
.res-t{width:100%;border-collapse:collapse;font-size:13px}
.res-t th,.res-t td{text-align:left;padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:top}
.res-t th{color:var(--mute);font-weight:600}
.res-sum{display:flex;gap:8px;flex-wrap:wrap}
.todo .ck{width:22px;height:22px;accent-color:var(--glow);cursor:pointer;margin:0}
.todo .tm{font:600 13px Inter,sans-serif;color:var(--glow);white-space:nowrap}
.gb{display:grid;gap:12px}
.gb-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.gb input,.gb select{height:38px;border-radius:12px;border:1px solid var(--line);background:var(--inset);color:var(--ink);padding:0 10px;font-size:14px;color-scheme:dark;min-width:0}
.gb input:focus-visible,.gb select:focus-visible{outline:2px solid var(--glow);outline-offset:2px}
.gb-it{padding:10px;border:1px solid var(--line);border-radius:14px;display:grid;grid-template-columns:84px 120px minmax(160px,2fr) 150px minmax(110px,1fr) 38px;gap:8px;align-items:center}
.gb-it .x{height:38px;border-radius:12px;border:1px solid var(--line);background:none;color:var(--mute);cursor:pointer}
.gb-it .x:hover{color:var(--warn);border-color:var(--warn)}
.wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}
.wk>div{display:grid;gap:6px;align-content:start;padding:8px;border-radius:12px;background:var(--inset);border:1px solid var(--line);min-width:0}
.wk>div.td{border-color:var(--glow)}
.wk h4{margin:0;font:600 13px Inter,sans-serif;color:var(--glow)}
.wk .c{display:block;font-size:12px;line-height:1.35;padding:6px;border-radius:8px;background:var(--tint-2);border-left:3px solid var(--line);color:var(--ink);text-decoration:none;overflow-wrap:anywhere}
.wk .c.ok{border-left-color:var(--glow);opacity:.7}
.wk .c.ok .k::after{content:' ✓';color:var(--glow)}
.wk .c .k{display:block;color:var(--mute);font-size:11px}
.wk .e{font-size:12px;color:var(--mute)}
.gb textarea{min-height:120px;border-radius:12px;border:1px solid var(--line);background:var(--inset);color:var(--ink);padding:10px;font:13px/1.5 ui-monospace,monospace;width:100%;box-sizing:border-box}
@media(max-width:760px){.wk{grid-template-columns:1fr}}
@media(max-width:560px){.asg .todo li{grid-template-columns:auto 1fr}.asg .todo li>a,.asg .todo li>span:last-child{grid-column:2}}
.gb-wk{display:flex;gap:4px;align-items:center;grid-column:1/-1;font-size:12px;color:var(--mute)}
.gb-wk i{width:14px;height:14px;border-radius:4px;background:var(--tint);border:1px solid var(--line);display:block}
.gb-wk i.on{background:var(--glow);border-color:transparent}
.gb-wk i.na{opacity:.25}
@media(max-width:760px){.gb-it{grid-template-columns:1fr 1fr;}.gb-it .t,.gb-it .n{grid-column:1/-1}}

html body .df{display:grid;gap:14px;color:#3b2935}
html body .df-hero{padding:clamp(18px,3vw,28px);border:1px solid #e2b8c8;border-radius:18px;background:linear-gradient(115deg,#fff8f5,#f4e4eb);display:grid;gap:14px}
html body .df-hero.clear{background:linear-gradient(115deg,#eef3d9,#faf8ee);border-color:#c8d5a8}
html body .df-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
html body .df-kicker{font-size:12px;font-weight:700;color:#8b4566;text-transform:uppercase;letter-spacing:.07em}
html body .df-hero h2{font-size:clamp(23px,3vw,36px);margin:6px 0;color:#5a2348;line-height:1.12}
html body .df-hero p{margin:0;font-size:14px;color:#725764}
html body .df-count{color:#982e4d;flex:none;text-align:right;line-height:1}
html body .df-count strong{font-size:clamp(42px,6vw,68px);font-weight:750;letter-spacing:-.05em}
html body .df-count small{display:block;margin-top:5px;font-size:12px}
html body .df-hero.clear h2,html body .df-hero.clear .df-count{color:#526c31}
html body .df-segs{display:flex;gap:4px;height:12px;border-radius:5px;overflow:hidden;background:#e9d5dd}
html body .df-segs i{flex:1;min-width:0;background:#d4a0b5;border-radius:3px}
html body .df-segs i.done{background:#788c48}
html body .df-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
html body .df-stat{border:1px solid #e5d4dc;background:#fffdf9b5;border-radius:12px;padding:10px 12px}
html body .df-stat small{display:block;color:#745f6a;font-size:12px}
html body .df-stat b{display:block;color:#5a2348;font-size:21px}
html body .df-stat.bad b{color:#982e4d}
html body .df-deadline{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px}
html body .df-deadline input{width:110px;min-height:34px;background:#fffdf9;color:#5a2348;border:1px solid #ddbdcf;border-radius:8px;padding:4px 8px;font:inherit}
html body .df-clock{font-weight:650;color:#5a2348}
html body .df-clock.urgent{color:#982e4d}
html body .df-next{background:#fffdf9;border:1px solid #d8a5b9;border-left:4px solid #982e4d;border-radius:14px;padding:15px;display:flex;align-items:center;gap:12px;justify-content:space-between}
html body .df-next strong{font-size:17px;display:block;color:#5a2348;overflow-wrap:anywhere}
html body .df-next small{font-size:12px;color:#982e4d;font-weight:700}
html body .df-section{display:flex;align-items:center;justify-content:space-between;gap:10px}
html body .df-section h3{font-size:17px;color:#5a2348;margin:0}
html body .df-section span{font-size:12px;color:#982e4d;font-weight:700}
html body .df .todo li{background:#fffdf9;border:1px solid #dec3cf;border-left:4px solid #b26a88;padding:12px 14px;min-width:0}
html body .df .todo li.late{background:#fff2f5;border-color:#e4b6c4;border-left-color:#982e4d}
html body .df .todo li.next{outline:1px solid #a95c7e;outline-offset:2px}
html body .df .todo li.dn{opacity:1;background:#f0f2e7;border-color:#d9dfc4;border-left-color:#788c48}
html body .df .todo li.dn b{color:#5e6e40;text-decoration:line-through}
html body .df .todo li b{font-size:15px;overflow-wrap:anywhere}
html body .df .todo li input[type=checkbox]{width:24px;height:24px;accent-color:#66752a;cursor:pointer}
html body .df .todo li a{white-space:normal;text-align:right;color:#5a2348;font-weight:600}
html body .df-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:5px}
html body .df-tag{font-size:11px;color:#7c3d5d;background:#f3e5ec;padding:2px 7px;border-radius:6px;font-weight:650}
html body .df-tag.late{color:#982e4d;background:#f8dce5}
html body .df-del{border:0;background:transparent;color:#795d6c;text-decoration:underline;font-size:12px;cursor:pointer;padding:4px 0}
html body .df-extra{border:1px dashed #cdb2c0;border-radius:12px;padding:12px;background:#fffdf9}
html body .df-extra summary,html body .df-done summary{cursor:pointer;font-weight:650;color:#5a2348}
html body .df-add{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin-top:10px}
html body .df-add label{display:grid;gap:4px;font-size:12px;color:#715564;flex:1;min-width:95px}
html body .df-add label:first-child{flex:3;min-width:170px}
html body .df-add input{min-width:0;width:100%;padding:8px;border:1px solid #dfcbd5;border-radius:8px;background:#fffdf9;color:#392b36;font:inherit;font-size:14px}
html body .df-done{background:#f2f4e9;border:1px solid #d9dfc4;border-radius:14px;padding:12px}
html body .df-done ul{margin-top:10px}
html body .df-debt{border:1px solid #e3bdc9;border-radius:14px;padding:13px;background:#fff7f8;display:grid;gap:10px}
html body #dailyBadge{border:1px solid #d7a6b7;border-radius:999px;background:#fff0f4;color:#982e4d;font-weight:700;font-size:12px;padding:7px 12px;cursor:pointer;white-space:nowrap}
html body #dailyBadge.clear{color:#526c31;background:#edf2df;border-color:#cbd7ad}
html body #dailyBadge[hidden]{display:none!important}
html body #sideStreak.df-pending{background:#f6e4eb;border-color:#d7a6b7;color:#982e4d}
html body #sideStreak.df-pending strong{color:#982e4d}
@media(max-width:560px){html body .df-hero{padding:16px}html body .df-stats{gap:5px}html body .df-stat{padding:8px}html body .df-stat b{font-size:17px}html body .df-stat small{font-size:11px}html body .df-next{align-items:flex-start;flex-direction:column}html body .df-next .btn{width:100%}html body .df .todo li>a{text-align:left}html body #dailyBadge{font-size:11px;padding:5px 8px}}


/* Journey at the top of the overview, then a daily stamp collection. */
html body #dailyJourney{display:none;margin:0 0 18px}
html body.is-home #dailyJourney:not([hidden]){display:block}
html body .jrn{position:relative;overflow:hidden;background:#fffaf5;border:1px solid #dfc7d7;border-radius:22px;padding:clamp(18px,2.7vw,30px);color:#4d2742;box-shadow:0 8px 26px #5227470b}
html body .jrn-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}
html body .jrn-head h2{font-size:clamp(25px,3.5vw,40px);line-height:1.05;margin:5px 0;color:#5a2348}
html body .jrn-kicker{font-size:12px;font-weight:700;color:#867449;letter-spacing:.1em;text-transform:uppercase}
html body .jrn-head p{margin:4px 0;font-size:14px;color:#76616d}
html body .jrn-percent{font-size:clamp(36px,6vw,65px);line-height:1;letter-spacing:-.07em;color:#5a2348;font-weight:800;font-variant-numeric:tabular-nums}
html body .jrn-track{position:relative;height:22px;border-radius:999px;background:#e9e0e4;overflow:hidden;margin:20px 0 6px}
html body .jrn-track i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#a6ba60,#687d3f 48%,#87577d);transition:width .65s cubic-bezier(.2,.8,.2,1)}
html body .jrn-track i:after{content:"";display:block;height:100%;background:repeating-linear-gradient(115deg,transparent 0 9px,#ffffff21 9px 12px)}
html body .jrn-milestones{display:flex;justify-content:space-between;color:#806d78;font-size:11px;font-variant-numeric:tabular-nums}
html body .jrn-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:16px 0 10px}
html body .jrn-stat{padding:12px 14px;border-radius:13px;background:#f5edf2;min-width:0}
html body .jrn-stat:nth-child(1){background:#edf1d8}
html body .jrn-stat:nth-child(2){background:#f2e1e8}
html body .jrn-stat small{display:block;font-size:12px;color:#6d5965}
html body .jrn-stat b{display:block;font-size:clamp(19px,3vw,29px);line-height:1.25;color:#5a2348;font-variant-numeric:tabular-nums}
html body .jrn-stat:first-child b{color:#52652c}
html body .jrn-info{font-size:12px;color:#7d6873;margin:0;line-height:1.5}
html body .jrn-settings{margin-top:10px}
html body .jrn-settings summary{font-size:13px;font-weight:650;cursor:pointer;color:#5a2348}
html body .jrn-settings form{display:flex;align-items:end;gap:9px;flex-wrap:wrap;margin-top:10px}
html body .jrn-settings label{display:grid;gap:4px;font-size:12px;flex:1;min-width:130px;color:#735665}
html body .jrn-settings input{width:100%;border:1px solid #dbc6d1;background:#fffdf8;border-radius:9px;padding:8px;color:#4d2742}
html body .df .df-hero{background:linear-gradient(90deg,#fff9f3 0%,#fff9f2e8 54%,#fff9f290 100%),url("img/mossy-vineyard.webp") center 58%/cover;border-color:#d6c1c6;padding:clamp(16px,2.7vw,26px);gap:16px}
html body .df .df-hero.clear{background:linear-gradient(90deg,#f0f3d9 0%,#fbf9ede0 58%,#f9f8e766 100%),url("img/mossy-vineyard.webp") center 58%/cover;border-color:#b4c47d}
html body .df-head h2{font-size:clamp(27px,3.5vw,44px);letter-spacing:-.02em}
html body .df .df-count{background:#70284f;color:#fff8f0;border-radius:16px;padding:12px 17px;box-shadow:0 5px 0 #491831}
html body .df .df-count strong{font-size:clamp(40px,5vw,62px)}
html body .df .df-count small{color:#f4dbe7}
html body .df-hero.clear .df-count{background:#62773b;box-shadow:0 5px 0 #415326;color:#fffbed}
html body .df-hero.clear .df-count small{color:#f2f5d8}
html body .df-stampwrap{padding:15px;background:#fffdfaeb;border:1px solid #d9c1d1;border-radius:17px;box-shadow:inset 0 1px 0 #fff}
html body .df-stamphead{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}
html body .df-stamphead strong{font-size:16px;color:#5a2348}
html body .df-stamphead b{font-size:16px;color:#7d3059;font-variant-numeric:tabular-nums}
html body .df-stamps{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:8px}
html body .df-stamp{padding:7px 3px 8px;border:2px dashed #b35d85;border-radius:12px;background:#f6e0e9;color:#793556;cursor:pointer;display:grid;justify-items:center;gap:3px;min-width:0;transition:transform .2s,background .2s}
html body .df-stamp:hover{transform:translateY(-3px)}
html body .df-stamp .fruit{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;border:2px dashed #b35d85;background:#fff8f8;font-size:22px;font-weight:700;color:#a24d75}
html body .df-stamp small{font-size:10px;font-weight:700;color:inherit}
html body .df-stamp.ripe{background:#eef2da;border:1px solid #c2d198;color:#52652c}
html body .df-stamp.ripe .fruit{border:0;background:radial-gradient(circle at 31% 25%,#d48ac0 0,#9f5b93 35%,#5b2a52 78%);box-shadow:inset -2px -3px 3px #4d234955;color:#fff}
html body .df-stamp.current{outline:2px solid #5a2348;outline-offset:2px;border-style:solid}
html body .df-next{background:linear-gradient(130deg,#5a2348,#743a65);border:0;color:#fff8f2;box-shadow:0 5px 0 #411936}
html body .df-next strong,html body .df-next small{color:#fff8f2}
html body .df-next .btn.pri{background:#e5eca7!important;border-color:#e5eca7!important;color:#364721!important;font-weight:750}
html body .df .todo li:not(.dn){border-left:6px solid #b55b83;background:#fff7f9}
html body .df .todo li.next{border-left-color:#6f264d;background:#fff2f6;outline:2px solid #ae6188}
html body .df .todo li:not(.dn) .ck{appearance:none;border:2px solid #b35d85;background:#fff;border-radius:7px}
html body .df .todo li:not(.dn) .ck:checked{appearance:auto}
html body .df .todo li.dn .ck{accent-color:#63793e}
html body .df-debt{border:2px solid #ad426c;background:#f9e3ec}
html body .df-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
html body .df-day{display:grid;gap:4px;justify-items:center;background:#fffaf6;border:1px solid #e0cfd7;border-radius:9px;padding:7px 3px;color:#725767;font-size:11px}
html body .df-day.full{background:#e4edb7;color:#4c602b;border-color:#b9cd83}
html body .df-day.partial{background:#f6dce8;border-color:#d8abc1;color:#9a355b}
html body .df-day.today{outline:2px solid #5a2348;outline-offset:1px}
html body .df-day b{font-size:15px}
html body #dailyBadge:not(.clear){background:#71264e;color:#fff3f7;border-color:#71264e;box-shadow:0 2px 0 #461832;font-weight:800}
html body .df-pop{position:fixed;z-index:9500;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#fffaf4;border:2px solid #9cae6d;border-radius:17px;box-shadow:0 12px 30px #47243c26;padding:12px 18px;color:#52652c;width:max-content;max-width:calc(100vw - 30px);font-weight:700;animation:dfPop .35s cubic-bezier(.2,.8,.2,1.2)}
html body .df-pop b{color:#5a2348}
@keyframes dfPop{from{opacity:0;transform:translate(-50%,10px) scale(.94)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
@media(max-width:600px){html body .jrn{padding:16px}html body .jrn-stats{gap:5px}html body .jrn-stat{padding:9px 7px}html body .jrn-stat small{font-size:10px}html body .df-stamps{grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:6px}html body .df-stamp .fruit{width:29px;height:29px}html body .df-pop{bottom:calc(80px + env(safe-area-inset-bottom))}}
@media(prefers-reduced-motion:reduce){html body .df-pop{animation:none}html body .jrn-track i{transition:none}}

`;document.head.appendChild(s);
}

const P=()=>io.get()||{};
function put(p){p.at=Date.now();io.set(p)}
const B=()=>io.bands()||{};

function todayStr(d){
  const s=d.toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  return s.charAt(0).toUpperCase()+s.slice(1);
}
function greet(h){return h<5?'Khuya rồi, học nhẹ thôi':h<11?'Chào buổi sáng':h<14?'Chào buổi trưa':h<18?'Chào buổi chiều':'Chào buổi tối'}
function daysTo(iso){if(!iso)return null;const [y,m,d]=iso.split('-').map(Number);const t=new Date(y,m-1,d),n=new Date();n.setHours(0,0,0,0);return Math.round((t-n)/864e5)}
function fmtDate(iso){const [y,m,d]=iso.split('-');return d+'/'+m+'/'+y}
function overallOf(g){const v=SKILLS.map(([k])=>g[k]).filter(x=>x!=null);if(v.length<4)return null;return Math.round(v.reduce((a,b)=>a+ +b,0)/4*2+1e-9)/2}

/* Tiêu chí yếu nhất so với mục tiêu, lấy từ điểm ở "Luật rừng" */
function weakest(){
  const b=B(),out=[];
  [['w2','W',2],['w1','W',1],['sp','S',1]].forEach(([k,sk,w])=>{const o=b[k];if(!o)return;const t=sk==='W'?b.tw:b.ts;
    SKC[k].forEach(c=>{if(o[c]!=null)out.push({k,c,v:+o[c],gap:(t!=null?+t:7)-o[c],w})})});
  const L=out.filter(x=>x.v<9);L.sort((a,b)=>b.gap-a.gap||a.v-b.v||b.w-a.w);
  return L[0]||null;
}

const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function studied(days,k){const x=days[k];return !!x&&Object.values(x).some(v=>v>0)}
function streak(){
  const days=(P().days)||{},d=new Date();let cur=0,today=studied(days,dkey(d));
  if(!today)d.setDate(d.getDate()-1);
  while(studied(days,dkey(d))){cur++;d.setDate(d.getDate()-1)}
  const ks=Object.keys(days).filter(k=>studied(days,k)).sort();let best=0,run=0,prev=null;
  ks.forEach(k=>{const t=new Date(k+'T00:00:00');run=prev&&Math.round((t-prev)/864e5)===1?run+1:1;best=Math.max(best,run);prev=t});
  return{cur,best,today,days};
}
function plan(){
  const p=P(),g=p.goals||{},pr=p.prefs||{},min=+(g.min||30),out=[];
  const left=daysTo(g.exam),fmt=pr.format||[],topics=pr.topics||[],focus=pr.focus||[];
  const w=weakest();
  if(left!=null&&left>=0&&left<=21&&(fmt.includes('Đề full có bấm giờ')||left<=10))
    out.push({m:Math.max(30,Math.round(min*.6)),t:'Làm một phần đề có bấm giờ',d:'Còn '+left+' ngày: ưu tiên làm đề như thi thật rồi chữa kỹ.',a:'#nguon-listening',l:'Chọn đề →'});
  if(w){
    const label=(w.k==='sp'?'Speaking':w.k==='w2'?'Writing Task 2':'Writing Task 1')+' · '+CNAME[w.c];
    out.push({m:Math.round(min*.4),t:'Kéo điểm yếu nhất: '+label+' (đang '+w.v+')',d:'Xem bậc thang ở "Luật rừng" để biết bước '+w.v+' → '+(w.v+1)+' cần đổi gì.',a:PRAC[w.c],l:'Luyện →'});
  }else{
    out.push({m:Math.round(min*.4),t:'Nhập điểm từng tiêu chí ở "Luật rừng"',d:'Có điểm thì web mới biết nên kéo tiêu chí nào trước.',a:'#lrT',l:'Nhập điểm →'});
  }
  const lib=topics.map(t=>TOPIC2LIB[t]).find(Boolean);
  const band=pr.level==='Thử thách mạnh'?'7.0–9.0':pr.level==='Vừa sức'?'5.0–7.0':null;
  if(!focus.length||focus.some(f=>['Listening','Speaking','Phát âm'].includes(f)))
    out.push({m:Math.round(min*.3),t:'Dictation'+(lib?' chủ đề "'+lib+'"':''),d:(band?'Chọn video gắn tag '+band+'. ':'')+(pr.accent&&pr.accent.length?'Giọng: '+pr.accent.join(', ')+'. ':'')+'Chép xong thì shadowing lại 3–5 câu khó nhất.',a:'#dictation',l:'Mở Dictation →'});
  if(!focus.length||focus.some(f=>['Từ vựng','Reading','Writing'].includes(f)))
    out.push({m:Math.max(10,Math.round(min*.3)),t:'Học tiếp bài từ vựng đang mở',d:'Mỗi lượt 10 từ; gõ đúng thì đọc cả 3 ví dụ và từ gần nghĩa.',a:'#tu-vung',l:'Học từ →'});
  if(focus.includes('Writing')&&(!w||w.k==='sp'))
    out.push({m:Math.round(min*.3),t:'Viết một đoạn thân bài Task 2',d:'Dùng Writing Mắt Xích để dựng chuỗi lập luận không nhảy cóc.',a:'#writing',l:'Viết →'});
  /* chia lại phút cho khớp tổng thời gian */
  const L=out.slice(0,3),sum=L.reduce((a,x)=>a+x.m,0)||1;
  L.forEach(x=>x.m=Math.max(5,Math.round(x.m/sum*min/5)*5));
  return L;
}

function render(target,api){
  el=target;io=api;css();loadAsg();
  const now=new Date(),p=P(),g=p.goals||{},bd=B(),left=daysTo(g.exam),ov=g.O!=null?+g.O:overallOf({L:g.L,R:g.R,W:bd.tw,S:bd.ts});
  el.innerHTML=`<section class="card hm" aria-labelledby="hmD">
    <div class="hm-top">
      ${mail()?'<button type="button" class="btn" id="mlEnter">Vào phòng học</button>':''}
      <div><h2 class="hm-title">Hôm nay<span>từng việc một</span></h2>
        <p class="hm-sub"><span id="hmG">${greet(now.getHours())}</span> · <span id="hmD">${todayStr(now)}</span> · <span id="hmT" aria-label="Giờ hiện tại">${now.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}</span></p></div>
    </div>
    <div class="hm-pills" id="hmPills">
      ${ov!=null?`<span class="pill">Mục tiêu <b>${ov.toFixed(1)}</b>${g.type?' · '+esc(g.type):''}</span>`:'<span class="pill">Chưa đặt band mục tiêu</span>'}
      ${left!=null?(left>=0?`<span class="pill${left<=30?' hot':''}">Còn <b>${left}</b> ngày đến ngày thi ${fmtDate(g.exam)}</span>`:`<span class="pill">Ngày thi ${fmtDate(g.exam)} đã qua</span>`):'<span class="pill">Chưa đặt ngày thi</span>'}
      ${(()=>{const k=streak();return `<span class="pill${k.cur>=3?' hot':''}">Chuỗi <b>${k.cur}</b> ngày${k.best>k.cur?' · kỷ lục '+k.best:''}</span>`})()}
      <span class="pill">Mỗi ngày <b>${g.min||30}</b> phút${g.days?' · '+g.days+' ngày/tuần':''}</span>
      ${left!=null&&left>0&&g.min?`<span class="pill">≈ <b>${Math.round(left*(+(g.days||7))/7*(+g.min)/60)}</b> giờ học dự kiến đến ngày thi</span>`:''}
    </div>
    <div class="tabs" role="tablist">
      <button class="tab" role="tab" data-hm="today" aria-selected="${tab==='today'}">Hôm nay</button>
      <button class="tab" role="tab" data-hm="goals" aria-selected="${tab==='goals'}">Mục tiêu</button>
      <button class="tab" role="tab" data-hm="prefs" aria-selected="${tab==='prefs'}">Sở thích học</button>
      <button class="tab" role="tab" data-hm="test" aria-selected="${tab==='test'}">Test đầu vào</button>
      ${hasAsg()?`<button class="tab" role="tab" data-hm="lich" aria-selected="${tab==='lich'}">Lịch học</button>`:''}
      ${isT()?`<button class="tab" role="tab" data-hm="giao" aria-selected="${tab==='giao'}">Giao bài</button><button class="tab" role="tab" data-hm="classroom" aria-selected="${tab==='classroom'}">Lớp học</button>`:''}
    </div>
    <div id="hmBody"></div>
  </section>`;
  {const hp=document.getElementById('mhPills'),pl=el.querySelector('#hmPills');if(hp&&pl){hp.innerHTML=pl.innerHTML;pl.remove()}}
  el.querySelector('#mlEnter')?.addEventListener('click',()=>window.MossyLive.start(F(),U()));
  el.querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-hm]');if(!b)return;tab=b.dataset.hm;render(el,io)};
  {const ss=document.getElementById('sideStreak');if(ss){const k=streak();ss.querySelector('strong').textContent=k.cur+' ngày';ss.querySelector('p').textContent=k.cur?(k.today?'Hôm nay bạn đã học rồi. Mai quay lại nhé.':'Học một chút hôm nay để giữ chuỗi.'):'Bắt đầu chuỗi bằng một bài nhỏ hôm nay.'}}
  document.querySelectorAll('.sign-no').forEach(x=>{x.textContent=ov!=null?ov.toFixed(1):'★';x.title=ov!=null?'Band mục tiêu của bạn':'Đặt band mục tiêu ở tab Mục tiêu'});
  if((tab==='giao'||tab==='classroom')&&!isT())tab='today';
  if(tab==='lich'&&!hasAsg())tab='today';
  if(tab!=='lich'&&tab!=='giao'&&window.MossyCal)window.MossyCal.close();
  ({today:renderToday,goals:renderGoals,prefs:renderPrefs,test:renderTest,giao:renderGiao,lich:renderLich,classroom:renderClassroom})[tab]();
  if(tab!=='today'){const gd=document.getElementById('gdBox');if(gd){gd.hidden=true;gd.replaceChildren()}renderJourney()}
  clearInterval(timer);
  timer=setInterval(()=>{const t=document.getElementById('hmT');if(!t){clearInterval(timer);return}const n=new Date();t.textContent=n.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
    const d=document.getElementById('hmD');if(d&&d.textContent!==todayStr(n))render(el,io);else{const gg=document.getElementById('hmG');if(gg)gg.textContent=greet(n.getHours());focusUpdateClock()}},20000);
}

function compactGarden(box){
 const gd=box.querySelector('.gd'),stats=gd?.querySelector('.gd-stats');if(!gd||!stats)return;
 // Keep the interactive art, the shop bar, and compact level stats visible. Secondary garden controls live behind one disclosure.
 const detail=document.createElement('details');detail.className='gd-more';const sum=document.createElement('summary');sum.textContent='Điều ước, chuông gió và chi tiết vườn';detail.append(sum);
 for(const node of [...gd.children])if(node.matches('.gd-row,.gd-wish,details')&&node!==detail)detail.append(node);
 if(detail.children.length>1)gd.append(detail);
}
function renderToday(){
  const b=el.querySelector('#hmBody'),p=P();
  const k=streak(),t0=new Date(),strip=[];
  for(let i=13;i>=0;i--){const d=new Date(t0);d.setDate(d.getDate()-i);const key=dkey(d);strip.push(`<span title="${d.toLocaleDateString('vi-VN')}"><i class="${studied(k.days,key)?'on':''}${i===0?' td':''}"></i>${i===0?'Nay':d.getDate()}</span>`)}
  const td=k.days[dkey(t0)]||{},bits=[td.d?td.d+' câu dictation':'',td.v?td.v+' lượt từ vựng':'',td.s?td.s+' bài đã tick':'',td.sp?td.sp+' lượt chấm speaking':'',td.x?'học ngoài web':''].filter(Boolean);
  const QK=['Giữ chuỗi {n} ngày đi ông ơii','Chuỗi {n} ngày rồi, đứt là tiếc lắm nhaa','{n} ngày liền rồi đó, nay nghỉ là hơi phí đấyy','Học một tí thôii, giữ chuỗi {n} ngày cái đã','Chuỗi {n} ngày đang đợi bạn tick nốt hôm nay nèe'];
  const QS=['Học một tí thôii','Kỉ luật lên mới đạt aim đượcc','Lười là ra dại nầyy','Mở sách ra cái đã, rồi tính tiếpp','5 phút thôi mà, làm đi rồi tính','Band không tự lên đâu nhaa','Hôm nay học, mai khỏi hốii','Một bài thôi, hứa là không đau đâuu','Aim cao mà nằm lì là không được đâu nhaa','Bắt đầu chuỗi mới đi, hôm nay là ngày 1 nèe'];
  const pick=(L,n)=>{const d=new Date(),i=(d.getFullYear()*372+d.getMonth()*31+d.getDate())%L.length;return L[i].replace('{n}',n)};
  const msg=k.today?'Hôm nay: '+bits.join(' · '):k.cur?pick(QK,k.cur):pick(QS,0);
  if(hasAsg()&&window.MossyGarden){
    const stH=window.MossyLog&&window.MossyLog.statsHTML?window.MossyLog.statsHTML(ASG.doc.items,ASG.doc.done||{},30):'';
    b.innerHTML=asgHTML()+(stH?`<details class="sbox" style="margin-top:12px" ${localStorage.getItem('mossy.st.open')?'open':''} id="stBox"><summary style="cursor:pointer;font-weight:600">Tiến bộ và lỗi sai (30 ngày)</summary>${stH}</details>`:'');
    {const sb=b.querySelector('#stBox');if(sb)sb.ontoggle=()=>{try{sb.open?localStorage.setItem('mossy.st.open','1'):localStorage.removeItem('mossy.st.open')}catch(e){}}}
    const box=document.getElementById('gdBox');if(box){box.hidden=false;gardenMount(box,{msgLine:msg,extra:`<div class="gd-row"><button class="btn" type="button" data-off style="height:36px">${td.x?'Bỏ đánh dấu học ngoài web':'Hôm nay tôi học ngoài web'}</button></div>`});compactGarden(box);const off=box.querySelector('[data-off]');if(off)off.onclick=()=>{const p=P(),d=p.days=p.days||{},key=dkey(new Date());d[key]=d[key]||{};d[key].x=d[key].x?0:1;put(p);render(el,io)}}
  }else{
  const box=document.getElementById('gdBox');if(box){box.hidden=true;box.replaceChildren()}
  b.innerHTML=asgHTML()+`<div class="sbox"><div><b style="font-size:15px">${esc(msg)}</b><div class="strk" style="margin-top:8px" aria-label="14 ngày gần nhất">${strip.join('')}</div></div>
    <button class="btn" type="button" data-off style="height:38px">${td.x?'Bỏ đánh dấu học ngoài web':'Hôm nay tôi học ngoài web'}</button></div>
  `;}
  renderJourney();
  const debt=b.querySelector('.df-debt');if(debt)debt.ontoggle=()=>{OLD_OPEN=debt.open};
  if(!hasAsg()&&window.MossyGarden?.demo){
    const wrap=document.createElement('details');wrap.className='sbox';wrap.style.display='block';
    wrap.innerHTML='<summary style="cursor:pointer">Chơi thử trang trí vườn · 1 xu cho mỗi ngày đủ bài</summary><div></div>';
    b.append(wrap);wrap.ontoggle=()=>{if(wrap.open&&!wrap.lastElementChild.childElementCount)window.MossyGarden.demo(wrap.lastElementChild)};
  }
  b.onchange=e=>{const c=e.target.closest('[data-ak]');if(c){tickAsg(c.dataset.ak,c.checked);return}
 const own=e.target.closest('[data-own]');if(own){ownChange(own.dataset.date,own.dataset.own,own.checked,false);return}
 if(e.target.id==='dfCutoff'&&timeMin(e.target.value)!=null){const p=P();p.dailyCutoff=e.target.value;put(p);renderToday()}};
 const add=b.querySelector('#dfAdd');if(add)add.onsubmit=e=>{e.preventDefault();const task=add.elements.task.value.trim(),dur=Number(add.elements.dur.value);
 if(!task||!Number.isFinite(dur)||dur<1||dur>240)return;
 const p=P(),key=dkey(new Date());p.dailyFocus=p.dailyFocus||{};const day=p.dailyFocus[key]||(p.dailyFocus[key]={tasks:[]});day.tasks.push({id:uid()+'-'+Date.now().toString(36),task:task.slice(0,160),dur,done:false});put(p);renderToday()};
  b.onclick=e=>{const stamp=e.target.closest('[data-df-stamp]');if(stamp){const row=b.querySelector('[data-df-row="'+Number(stamp.dataset.dfStamp)+'"]');if(row){const details=row.closest('details');if(details)details.open=true;row.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});row.querySelector('input')?.focus({preventScroll:true})}return}
 if(e.target.closest('[data-asg-retry]')){ASG.who=null;ASG.error=false;renderToday();return}const del=e.target.closest('[data-own-del]');if(del){ownChange(del.dataset.date,del.dataset.ownDel,false,true);return}
 if(e.target.closest('[data-focus-next]')){const row=b.querySelector('.df .todo li.next');const group=row?.closest('details');if(group)group.open=true;row?.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});row?.querySelector('input')?.focus({preventScroll:true});return}
 if(e.target.closest('[data-golich]')){tab='lich';render(el,io);return}
    const nt=e.target.closest('[data-note]');if(nt){noteAsg(nt.dataset.note);return}
    if(e.target.closest('[data-off]')){const p=P(),d=p.days=p.days||{},key=dkey(new Date());d[key]=d[key]||{};d[key].x=d[key].x?0:1;put(p);render(el,io);return}
    const a=e.target.closest('[data-jump]');if(!a)return;e.preventDefault();const t=document.getElementById('lrT');t&&t.scrollIntoView({behavior:'smooth',block:'start'});const m=document.querySelector('[data-lrtab=me]');m&&m.click()};
}

function sel(name,v,list,ph,attrs){return `<select ${attrs}>${'<option value="">'+ph+'</option>'+list.map(x=>`<option value="${x}"${v!=null&&String(v)===String(x)?' selected':''}>${x}</option>`).join('')}</select>`}

function renderGoals(){
  const b=el.querySelector('#hmBody'),p=P(),g=p.goals||{},bd=B();
  const sk=k=>k==='W'?(bd.tw!=null?bd.tw.toFixed(1):g.W):k==='S'?(bd.ts!=null?bd.ts.toFixed(1):g.S):g[k];
  const ov=overallOf({L:sk('L'),R:sk('R'),W:sk('W'),S:sk('S')});
  b.innerHTML=`<div class="gl-grid">
    <div class="gl"><h3>Band mục tiêu</h3>
      <label>Overall${sel('O',g.O!=null?(+g.O).toFixed(1):null,HALF,'—','data-g="O"')}</label>
      ${SKILLS.map(([k,n])=>`<label>${n}${sel(k,sk(k)!=null?(+sk(k)).toFixed(1):null,HALF,'—','data-g="'+k+'"')}</label>`).join('')}
      <button class="btn" type="button" data-fill style="height:36px;margin-top:6px">Đặt 4 kỹ năng bằng overall</button>
      ${ov!=null&&g.O!=null&&ov<+g.O?`<p class="small" style="margin:8px 0 0;color:var(--warn)">4 kỹ năng hiện chỉ cộng ra ${ov.toFixed(1)}, thấp hơn overall ${(+g.O).toFixed(1)}.</p>`:''}
      <p class="small" style="margin:8px 0 0">Mục tiêu Writing và Speaking dùng chung với phần "Luật rừng".</p></div>
    <div class="gl"><h3>Kỳ thi</h3>
      <label>Loại bài thi${sel('type',g.type,['Academic','General Training'],'—','data-g="type"')}</label>
      <label>Hình thức${sel('mode',g.mode,['Thi trên máy','Thi trên giấy'],'—','data-g="mode"')}</label>
      <label>Ngày thi<input type="date" data-g="exam" value="${g.exam||''}"></label>
      <label>Band hiện tại${sel('now',g.now,HALF,'—','data-g="now"')}</label></div>
    <div class="gl"><h3>Thời gian học</h3>
      <label>Mỗi ngày${sel('min',g.min,[15,30,45,60,90,120],'—','data-g="min"')}</label>
      <label>Số ngày/tuần${sel('days',g.days,[3,4,5,6,7],'—','data-g="days"')}</label>
      <p class="small" style="margin:8px 0 0">${g.now&&g.O?`Khoảng cách ${(+g.O-+g.now).toFixed(1)} band. Thường cần nhiều tuần học đều cho mỗi 0.5 band, nên đặt ngày thi và thời gian học sao cho thực tế.`:'Nhập band hiện tại để xem khoảng cách tới mục tiêu.'}</p></div>
  </div>`;
  b.onchange=e=>{const t=e.target,k=t.dataset.g;if(!k)return;const p=P();p.goals=p.goals||{};const v=t.value===''?null:t.value;
    if(k==='W'||k==='S'){const bd=B();bd[k==='W'?'tw':'ts']=v==null?null:+v;io.setBands(bd)}
    else p.goals[k]=v;
    put(p);render(el,io)};
  b.querySelector('[data-fill]').onclick=()=>{const p=P(),g=p.goals=p.goals||{};if(g.O==null){alertBox();return}
    g.L=g.R=g.O;const bd=B();bd.tw=bd.ts=+g.O;io.setBands(bd);put(p);render(el,io)};
}
function alertBox(){const s=el.querySelector('select[data-g=O]');s&&s.focus()}

function renderPrefs(){
  const b=el.querySelector('#hmBody'),pr=(P().prefs)||{};
  b.innerHTML=`<p class="small" style="margin:0">Chọn những gì hợp với bạn. Web dùng các lựa chọn này cho "Gợi ý hôm nay" ngay bây giờ, và để chọn nội dung học (video, bài đọc, ví dụ từ vựng, cách chữa bài) ở các phần sau. Có thể đổi bất cứ lúc nào.</p>
    <div class="pf">${PREFS.map(q=>{const cur=pr[q.k];return `<div role="group" aria-label="${esc(q.t)}"><h3>${esc(q.t)} <span class="small">· ${q.m?'chọn nhiều':'chọn một'}</span></h3>${q.h?`<p class="small">${esc(q.h)}</p>`:''}
      <div class="chips">${q.o.map(o=>{const on=q.m?(cur||[]).includes(o):cur===o;return `<button type="button" class="chip" data-pk="${q.k}" data-pv="${esc(o)}" aria-pressed="${on}">${esc(o)}</button>`}).join('')}</div></div>`}).join('')}</div>`;
  b.onclick=e=>{const c=e.target.closest('[data-pk]');if(!c)return;const p=P();p.prefs=p.prefs||{};const q=PREFS.find(x=>x.k===c.dataset.pk),v=c.dataset.pv;
    if(q.m){const a=p.prefs[q.k]||[];p.prefs[q.k]=a.includes(v)?a.filter(x=>x!==v):[...a,v]}
    else p.prefs[q.k]=p.prefs[q.k]===v?null:v;
    put(p);
    const on=q.m?p.prefs[q.k].includes(v):p.prefs[q.k]===v;
    if(q.m)c.setAttribute('aria-pressed',on);else b.querySelectorAll('[data-pk="'+q.k+'"]').forEach(x=>x.setAttribute('aria-pressed',x===c&&on))};
}

function renderTest(){
  const b=el.querySelector('#hmBody'),p=P();
  if(!window.IOTest){b.innerHTML='<p class="small">Đang tải bài test…</p>';return}
  window.IOTest.render(b,{last:(p.tests||[]).slice(-1)[0],onSave:R=>{const p=P();p.tests=(p.tests||[]).concat([{at:R.at,O:R.O,L:R.L,R:R.R,W:R.W,S:R.S}]).slice(-10);p.goals=p.goals||{};p.goals.now=R.O.toFixed(1);put(p);
    const pills=el.querySelector('.hm-pills');pills&&pills.insertAdjacentHTML('beforeend','<span class="pill">Band hiện tại <b>'+R.O.toFixed(1)+'</b> (test)</span>')}});
}

/* ---------- Giao bài theo từng học sinh (Firestore: assignments/{email}) ---------- */
const DAYS=['T2','T3','T4','T5','T6','T7','CN'];
const FEAT=[['','Không gắn link'],['https://realieltsexams.com/san-pham/listening/','Làm đề Real IELTS Exams'],['https://realieltsexams.com/tai-khoan/lich-su/','Lịch sử Real IELTS Exams'],['#dictation','Dictation'],['#nguon-listening','Nguồn Listening'],['listening-basics.html','Listening cơ bản'],['#reading','Reading'],['#writing','Writing'],['#writing-test','Làm bài Writing'],['#speaking','Speaking'],['#cham-speaking','Chấm Speaking'],['#hoc-tu-vung','Học từ vựng'],['#tu-vung','Sổ từ vựng'],['#nguon-tu-vung','Nguồn từ vựng'],['#cong-cu','Công cụ'],['#lrT','Luật rừng (Tổng quan)']];
const FL=Object.fromEntries(FEAT);
const realTestLink=x=>/^(Vol\s+\d+\s+T\d+:|MOCK\s+\d).*$/i.test(x.task||'')&&(x.link==='#nguon-listening'||(!x.link&&/realieltsexams/i.test(x.note||'')))?'https://realieltsexams.com/san-pham/listening/':x.link||'';
const XLINK=/^(xemphim\.html#[a-z0-9]{4,12}|rvocab\.html(#[a-z0-9-]+(\/(ghep|chon))?)?|matxich\.html#mo-\d{2}\.\d{2}|matxich\.html#(thi|de)-\d{2}\.\d{2}-(1|2|full)|https:\/\/youpass\.vn\/(practice|thi-thu)\/(reading|listening)\/\d{1,7}|https:\/\/tuhoc\.dolenglish\.vn\/luyen-thi-ielts\/[a-z0-9-]{10,160}|https:\/\/luyennoi\.com\/question-answer\/part[123]|https:\/\/youpass\.vn\/luyen-thi\/ielts\/(reading|listening)|https:\/\/theieltsdictionary\.com\/practice\/grammar\/grm-[a-z-]{3,40})$/;
const okLink=a=>a===''||Object.prototype.hasOwnProperty.call(FL,a)||XLINK.test(a);
const featName=a=>FL[a]||(/^xemphim/.test(a)?'Bấm giờ xem phim':/^rvocab/.test(a)?'Luyện từ của đề':/theieltsdictionary/.test(a)?'Làm bài ngữ pháp':/#mo-/.test(a)?'Viết câu mở bài':/luyennoi/.test(a)?'Mở Luyện Nói':/dolenglish/.test(a)?'Làm đề full trên DOL':/youpass\.vn\/luyen-thi/.test(a)?'Tìm bài trên YouPass':/youpass/.test(a)?'Làm trên YouPass':/#thi-/.test(a)?'Thi thử Writing':/matxich/.test(a)?'Writing Mắt Xích':'Mở bài');
const extA=a=>/^https:/.test(a)?' target="_blank" rel="noopener"':'';
const featOpts=x=>{const L=FEAT.slice();if(x&&x.link&&!FL[x.link]&&XLINK.test(x.link))L.push([x.link,featName(x.link)]);return L};
const TEACH=()=>(window.IOWTest&&window.IOWTest.TEACHERS)||['lethucanh2607@gmail.com'];
const U=()=>io&&io.user?io.user():null;
const F=()=>io&&io.fb?io.fb():null;
const mail=()=>{const u=U();return u&&u.email?u.email.toLowerCase():''};
const isT=()=>{const m=mail();return !!m&&TEACH().includes(m)};
const wd=d=>(d.getDay()+6)%7;
const akey=(d,id)=>dkey(d).replace(/-/g,'')+'_'+id;
/* x.wk = ngày thứ Hai (YYYY-MM-DD) nếu bài chỉ dành cho một tuần; không có wk là bài lặp hằng tuần */
const wkOf=d=>{const m=new Date(d);m.setHours(0,0,0,0);m.setDate(m.getDate()-wd(m));return dkey(m)};
const inWk=(x,d)=>!x.wk||x.wk===wkOf(d);
const wkTxt=k=>{const [y,m,d]=k.split('-').map(Number),a=new Date(y,m-1,d),b=new Date(y,m-1,d+6);return a.getDate()+'/'+(a.getMonth()+1)+'–'+b.getDate()+'/'+(b.getMonth()+1)};
const dmy2wk=v=>{const m=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/.exec(v||'');if(!m)return '';const t=new Date();let y=m[3]?+m[3]:t.getFullYear();if(y<100)y+=2000;
  const d=new Date(y,+m[2]-1,+m[1]);if(!m[3]&&d<new Date(t.getFullYear(),t.getMonth()-6,1))d.setFullYear(y+1);return isNaN(d)?'':wkOf(d)};
const ASG={who:null,doc:null,busy:false};
function loadAsg(){
 const m=mail(),f=F();
 if(!m||!f){ASG.who=null;ASG.doc=null;ASG.busy=false;ASG.loading=null;ASG.error=false;return}
 if(ASG.who===m||ASG.loading===m)return;
 ASG.doc=null;ASG.who=null;ASG.busy=true;ASG.loading=m;ASG.error=false;const badge=document.getElementById('dailyBadge');if(badge)badge.hidden=true;
 f.getDoc(f.doc(f.db,'assignments',m)).then(s=>{if(ASG.loading===m&&mail()===m)ASG.doc=s.exists()?s.data():null}).catch(e=>{if(ASG.loading===m&&mail()===m)ASG.error=true;console.warn('assignments',e)})
 .finally(()=>{if(ASG.loading!==m||mail()!==m)return;ASG.busy=false;ASG.loading=null;ASG.who=m;if(el&&document.contains(el.querySelector('#hmBody'))){if(tab==='today'||tab==='lich')render(el,io);else renderJourney()}});
}
function sortIt(a){return a.slice().sort((x,y)=>x.day-y.day||String(x.time||'').localeCompare(String(y.time||'')))}
function itemLi(x,d,showDay){
  const k=akey(d,x.id),on=!!(ASG.doc.done||{})[k],a=okLink(realTestLink(x))?realTestLink(x):'';
  const v=(ASG.doc.done||{})[k],L=window.MossyLog,need=L&&L.kind(x),sm=L&&on?L.summary(v,true):'';
  return `<li class="${on?'dn':''}"><input type="checkbox" class="ck" data-ak="${esc(k)}" ${on?'checked':''} aria-label="Đánh dấu đã xong: ${esc(x.task)}">
    <div><b>${esc(x.task)}</b>${need&&!on?'<span class="needsc">nhập điểm khi xong</span>':''}<p>${[showDay?DAYS[x.day]:'',x.time&&!(x.note||'').includes(x.time.replace(/^0/,''))?esc(x.time):'',x.note?esc(x.note):''].filter(Boolean).join(' · ')}</p>
    ${on?`<p class="logl">${sm?esc(sm)+' ':''}<button type="button" class="lnk" data-note="${esc(k)}">${sm?'Sửa':'+ Ghi chú'}</button></p>`:''}</div>
    ${a?`<a href="${esc(a)}"${a==='#lrT'?' data-jump':''}${extA(a)}>${esc(featName(a))} →</a>`:'<span></span>'}</li>`;
}
function weekGrid(items,done,teacher){
  const t=new Date(),w=wd(t),mon=new Date(t);mon.setDate(t.getDate()-w);
  return `<div class="wk">${DAYS.map((d,i)=>{const day=new Date(mon);day.setDate(mon.getDate()+i);
    const L=sortIt(items.filter(x=>x.day===i&&inWk(x,day)));
    return `<div class="${i===w?'td':''}"><h4>${d} · ${day.getDate()}/${day.getMonth()+1}</h4>${L.map(x=>{const ok=!!(done||{})[akey(day,x.id)],a=okLink(x.link||'')?x.link:'';
      const inner=`<span class="k">${x.time?esc(x.time):'Cả ngày'}${a?' · '+esc(featName(a)):''}</span>${esc(x.task)}`;
      return !teacher&&a?`<a class="c${ok?' ok':''}" href="${esc(a)}"${a==='#lrT'?' data-jump':''}>${inner}</a>`:`<span class="c${ok?' ok':''}" title="${esc(x.note||'')}">${inner}</span>`}).join('')||'<span class="e">Nghỉ</span>'}</div>`}).join('')}</div>`;
}

/* Teacher assignments keep their existing completion path. Personal checklist
   snapshots live in the same synced profile as the learner's preferences. */
const timeMin=v=>{const m=/^(\d{1,2}):(\d{2})$/.exec(v||'');return m&&+m[1]<24&&+m[2]<60?+m[1]*60+ +m[2]:null};
const cutoffOf=p=>timeMin(p.dailyCutoff)!=null?p.dailyCutoff:'22:00';
const clockText=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function estimate(x){
 const range=/(\d{1,2}:\d{2})\s*[–—-]\s*(\d{1,2}:\d{2})/.exec(x.note||'');
 if(range){const a=timeMin(range[1]),b=timeMin(range[2]);if(a!=null&&b!=null&&b>a)return [b-a,false]}
 if(Number(x.dur)>0&&Number(x.dur)<=1440)return [+x.dur,false];
 const m=/(\d{1,3})\s*(?:phút|minutes?|[’′'])/i.exec((x.task||'')+' '+(x.note||''));
 return m&&+m[1]>0?[+m[1],false]:[15,true];
}
function focusState(t,create=false){
 const D=hasAsg()?ASG.doc:null,p=P(),key=dkey(t),cutoff=cutoffOf(p);
 const own=p.dailyFocus||{},today=[],debt=[];
 if(create&&!D&&!own[key]){
   own[key]={tasks:plan().map((x,i)=>({id:'suggest'+i,task:x.t,note:x.d,link:x.a,dur:x.m,done:false}))};
   p.dailyFocus=own;put(p);
 }
 function row(x,d,personal){
   const k=personal?x.id:akey(d,x.id),[mins,estimated]=estimate(x),date=dkey(d);
   return{x,k,date,d,personal,done:personal?!!x.done:!!(D.done||{})[k],mins,estimated,time:timeMin(x.time),late:date<key};
 }
 if(D){sortIt(D.items.filter(x=>x.day===wd(t)&&inWk(x,t))).forEach(x=>today.push(row(x,t,false)));oldList(t).forEach(([x,d])=>debt.push(row(x,d,false)))}
 for(const [date,day] of Object.entries(own)){
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>key||!Array.isArray(day.tasks))continue;
   const d=new Date(date+'T12:00:00');if(isNaN(d))continue;
   day.tasks.forEach(x=>{const r=row(x,d,true);if(date===key)today.push(r);else if(!r.done)debt.push(r)});
 }
 const deadline=timeMin(cutoff),now=t.getHours()*60+t.getMinutes();
 const todo=today.filter(r=>!r.done).sort((a,b)=>(a.time??deadline)-(b.time??deadline)||Number(a.personal)-Number(b.personal));
 const done=today.filter(r=>r.done);debt.sort((a,b)=>a.date.localeCompare(b.date)||(a.time??1440)-(b.time??1440));
 return{today,todo,done,debt,deadline,cutoff,now,mins:todo.reduce((s,r)=>s+r.mins,0),estimated:todo.some(r=>r.estimated),next:todo[0]||debt[0],left:todo.length+debt.length};
}

function journeyMinutes(){
 const p=P();let mins=0;
 const today=dkey(new Date());
 for(const [date,day] of Object.entries(p.dailyFocus||{})){if(date>today||!Array.isArray(day.tasks))continue;for(const x of day.tasks)if(x.done)mins+=estimate(x)[0]}
 if(hasAsg()){
  const D=ASG.doc,items=new Map(D.items.map(x=>[x.id,x]));
  for(const [key,val] of Object.entries(D.done||{})){if(!val||!/^\d{8}_/.test(key)||key.slice(0,8)>today.replace(/-/g,''))continue;const x=items.get(key.slice(9));if(x)mins+=estimate(x)[0]}
 }
 return mins;
}
const hourLabel=n=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(n)+' giờ';
function journeyState(create=false){
 const p=P(),g=p.goals||{},j=p.studyJourney||{},tracked=journeyMinutes()/60,prior=Math.max(0,Number(j.prior)||0),hours=tracked+prior;
 const d=daysTo(g.exam),perWeek=(Number(g.min)||30)*(Number(g.days)||7)/60;
 const remaining=d!=null&&d>0?perWeek*d/7:perWeek*12;
 let target=Number(j.target);
 if(!Number.isFinite(target)||target<=0){target=Math.max(1,Math.ceil(hours+remaining));if(create){p.studyJourney={target,prior,source:d!=null&&d>0?'exam':'12weeks'};put(p)}}
 const band=g.O!=null&&Number.isFinite(Number(g.O))?Number(g.O).toFixed(1):isT()?'8.0':null;
 return{hours,target,remaining:Math.max(0,target-hours),pct:Math.min(100,Math.floor(hours/target*100+1e-7)),band,prior,source:j.source|| (d!=null&&d>0?'exam':'12weeks')};
}
function renderJourney(){
 const root=document.getElementById('dailyJourney');if(!root)return;
 if(mail()&&F()&&(ASG.who!==mail()||ASG.error)){root.hidden=true;return}
 const s=journeyState(true);root.hidden=false;
 const open=!!root.querySelector('details[open]');
 root.innerHTML='<section class="jrn jrn-compact" aria-label="Lộ trình học IELTS"><div class="jrn-head"><div><h2>'+ (s.band?'Mục tiêu IELTS '+esc(s.band):'Mục tiêu IELTS')+'</h2><span class="jrn-info">'+hourLabel(s.hours)+' / '+hourLabel(s.target)+' đã học · còn <strong>'+hourLabel(s.remaining)+'</strong></span></div><div class="jrn-percent" aria-label="Đã hoàn thành '+s.pct+' phần trăm kế hoạch">'+s.pct+'%</div></div><div class="jrn-track" role="progressbar" aria-label="Tiến độ mục tiêu giờ học" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+s.pct+'"><i style="width:'+s.pct+'%"></i></div><details class="jrn-settings" '+(open?'open':'')+'><summary>Điều chỉnh giờ học</summary><form><label>Tổng giờ mục tiêu<input type="number" name="target" min="1" max="10000" step="0.5" required value="'+s.target+'"></label><label>Giờ học ngoài web / trước đây<input type="number" name="prior" min="0" max="10000" step="0.5" required value="'+s.prior+'"></label><button type="submit" class="btn pri">Lưu</button></form><p class="jrn-info">Tính theo thời lượng ước tính của bài hoàn thành và giờ nhập thêm. Tiến độ này không phải band điểm dự đoán. '+(s.source==='12weeks'?'Mục tiêu ban đầu dựa trên kế hoạch 12 tuần.':s.source==='exam'?'Mục tiêu ban đầu dựa trên lịch học đến ngày thi.':'Bạn đã tự đặt mục tiêu giờ học.')+'</p></details></section>';
 root.querySelector('form').onsubmit=e=>{e.preventDefault();const f=e.target,target=Number(f.elements.target.value),prior=Number(f.elements.prior.value);if(!Number.isFinite(target)||target<1||target>10000||!Number.isFinite(prior)||prior<0||prior>10000)return;const p=P();p.studyJourney={target,prior,source:'custom'};put(p);renderJourney()};
}
function fullWeek(t){
 const p=P(),D=hasAsg()?ASG.doc:null;
 return Array.from({length:7},(_,i)=>{const d=new Date(t);d.setDate(d.getDate()-6+i);const tasks=p.dailyFocus?.[dkey(d)]?.tasks||[];
 let total=tasks.length,done=tasks.filter(x=>x.done).length;
 if(D){const list=D.items.filter(x=>x.day===wd(d)&&inWk(x,d));total+=list.length;done+=list.filter(x=>(D.done||{})[akey(d,x.id)]).length}
 return{d,total,done};
 });
}
function stampHTML(s){
 if(!s.today.length)return '';
 const pct=Math.round(s.done.length/s.today.length*100);
 return '<div class="df-stampwrap"><div class="df-stamphead"><strong>Chùm nho hôm nay</strong><b>'+s.done.length+'/'+s.today.length+' quả · '+pct+'%</b></div><div class="df-stamps" role="group" aria-label="Từng bài học hôm nay">'+s.today.map((r,i)=>'<button type="button" class="df-stamp '+(r.done?'ripe':'')+(s.next===r?' current':'')+'" data-df-stamp="'+i+'" aria-label="'+esc(r.x.task+' · '+(r.done?'Đã hoàn thành':'Chưa hoàn thành'))+'" title="'+esc(r.x.task)+'"><span class="fruit" aria-hidden="true">'+(r.done?'✓':'')+'</span><small>Bài '+(i+1)+'</small><small>'+(r.done?'Đã xong':'Chưa xong')+'</small></button>').join('')+'</div></div>';
}
function weekHTML(){
 const data=fullWeek(new Date());const completed=data.filter(x=>x.total&&x.done===x.total).length;
 return '<div class="df-stampwrap"><div class="df-stamphead"><strong>7 ngày gần nhất</strong><b>'+completed+' ngày đủ bài</b></div><div class="df-week">'+data.map((x,i)=>'<div class="df-day '+(x.total?x.done===x.total?'full':'partial':'')+(i===6?' today':'')+'" title="'+x.d.toLocaleDateString('vi-VN')+'"><span>'+(i===6?'Hôm nay':DAYS[wd(x.d)])+'</span><b>'+(x.total?x.done===x.total?'✓':x.done+'/'+x.total:'–')+'</b><small>'+x.d.getDate()+'/'+(x.d.getMonth()+1)+'</small></div>').join('')+'</div><p class="jrn-info">Tính theo lịch giao bài hiện tại và nhiệm vụ cá nhân đã lưu.</p></div>';
}
function focusCelebrate(){
 if(!document.getElementById('dailyFocusBoard'))return;
 const s=focusState(new Date()),j=journeyState(false);
 const old=document.querySelector('.df-pop');old?.remove();
 const toast=document.createElement('div');toast.className='df-pop';toast.setAttribute('role','status');
 toast.innerHTML=s.today.length&&!s.todo.length?'<b>✓ Hoàn thành toàn bộ bài hôm nay!</b> · '+j.pct+'% kế hoạch giờ học':'<b>✓ Thêm một bài đã hoàn thành</b> · '+s.todo.length+' bài hôm nay còn lại';
 document.body.appendChild(toast);setTimeout(()=>toast.remove(),3600);
}

function focusChrome(s){
 document.title=(s.left?'('+s.left+') ':'')+document.title.replace(/^\(\d+\)\s*/,'');
 const badge=document.getElementById('dailyBadge');
 if(badge){badge.hidden=false;badge.classList.toggle('clear',!s.left);badge.textContent=(s.todo.length?s.todo.length+' việc hôm nay':s.today.length?'✓ Hôm nay xong':'Nhiệm vụ hôm nay')+(s.debt.length?' · '+s.debt.length+' bài cũ':'');badge.setAttribute('aria-label','Mở bảng nhiệm vụ, '+s.left+' việc chưa xong')}
 const hero=document.getElementById('mhStart');if(hero)hero.textContent=s.todo.length?'Còn '+s.todo.length+' việc hôm nay · Bắt đầu':s.debt.length?'Làm bù '+s.debt.length+' bài cũ':'Xem nhiệm vụ hôm nay';
 const side=document.getElementById('sideStreak');if(side){side.classList.toggle('df-pending',!!s.left);side.querySelector('small').textContent='Nhiệm vụ hôm nay';side.querySelector('strong').textContent=s.today.length?s.done.length+'/'+s.today.length+' xong':'Chưa có bài';side.querySelector('p').textContent=s.todo.length?'Còn '+s.todo.length+' việc · trước '+s.cutoff:s.debt.length?'Còn '+s.debt.length+' bài cũ':s.today.length?'Hôm nay hoàn thành!':'Thêm một việc để bắt đầu.'}
}
function focusClock(s){
 if(!s.todo.length)return ['Bạn không còn nhiệm vụ nào cần làm hôm nay.',false];
 const remain=s.deadline-s.now,slack=remain-s.mins;
 if(remain<=0)return ['Đã qua giờ dự kiến hoàn thành '+s.cutoff+' · tiếp tục làm các bài còn lại nhé.',true];
 if(slack<0)return ['Thiếu khoảng '+Math.ceil(-slack)+' phút để hoàn thành đúng giờ.',true];
 if(slack<=10)return ['Bắt đầu ngay để hoàn thành trước '+s.cutoff+'.',true];
 return ['Nên bắt đầu trước '+clockText(Math.max(0,s.deadline-s.mins))+' · còn '+remain+' phút đến mốc.',false];
}
function focusRow(r,s){
 const {x,k,personal,done,mins,estimated,date,time,late}=r,a=okLink(realTestLink(x))?realTestLink(x):'';
 const L=window.MossyLog,need=!personal&&L,sm=done&&!personal&&L?L.summary((ASG.doc.done||{})[k],true):'';
 const tags=[late?'<span class="df-tag late">Quá hạn · ngày '+r.d.getDate()+'/'+(r.d.getMonth()+1)+'</span>':'',!late&&!done&&time!=null?'<span class="df-tag '+(time<s.now?'late':'')+'">'+(time<s.now?'Đã qua giờ học dự kiến ':'Bắt đầu ')+esc(x.time)+'</span>':'','<span class="df-tag">'+(estimated?'~':'')+mins+' phút</span>',personal?'<span class="df-tag">Cá nhân</span>':'',need&&!done?'<span class="df-tag">Cần nộp ảnh'+(L.external(asgProofX(x))?' + số câu':'')+'</span>':!personal&&done&&!L?.hasProof((ASG.doc.done||{})[k])?'<span class="df-tag late">Chưa có ảnh minh chứng</span>':''].join('');
 return '<li data-df-row="'+s.today.indexOf(r)+'" class="'+(done?'dn':late?'late':'')+(s.next===r?' next':'')+'"><input type="checkbox" class="ck" '+(personal?'data-own="'+esc(k)+'" data-date="'+esc(date)+'"':'data-ak="'+esc(k)+'"')+(done?' checked':'')+' aria-label="Đánh dấu đã xong: '+esc(x.task)+'"><div><b>'+esc(x.task)+'</b><div class="df-meta">'+tags+'</div>'+(x.note?'<p>'+esc(x.note)+'</p>':'')+(done&&!personal?'<p class="logl">'+(sm?esc(sm)+' ':'')+'<button type="button" class="lnk" data-note="'+esc(k)+'">'+(sm?'Xem / sửa minh chứng':'Nộp minh chứng')+'</button></p>':'')+(personal?'<button type="button" class="df-del" data-own-del="'+esc(k)+'" data-date="'+esc(date)+'">Bỏ việc này</button>':'')+'</div>'+(!done&&a?'<a href="'+esc(a)+'"'+(a==='#lrT'?' data-jump':'')+extA(a)+'>'+esc(featName(a))+' →</a>':'<span></span>')+'</li>';
}
function asgHTML(){
 loadAsg();
 if(mail()&&F()&&ASG.who!==mail())return '<p class="small" role="status">Đang tải nhiệm vụ hôm nay…</p>';if(ASG.error)return '<p role="status">Chưa tải được lịch giao bài. <button type="button" class="btn" data-asg-retry>Thử lại</button></p>';
 const s=focusState(new Date(),true),{today,todo,done,debt,next,mins,cutoff}=s;
 const finished=today.length>0&&!todo.length,clear=finished&&!debt.length,[clock,urgent]=focusClock(s);
 focusChrome(s);const link=next&&okLink(realTestLink(next.x))?realTestLink(next.x):'';
 const header=clear?'Đủ 100% rồi!':todo.length===1?'Chỉ còn 1 bài nữa!':todo.length?'Hoàn thành 100% hôm nay':debt.length?'Vẫn còn bài quá hạn':'Thêm bài cần làm hôm nay';
 const sub=todo.length?'Đánh dấu từng bài sau khi hoàn thành.':debt.length?'Sau khi làm xong bài hôm nay, hãy làm bù các bài còn thiếu.':clear?'Tất cả nhiệm vụ đã hoàn thành.':'Chọn những việc quan trọng nhất cần làm.';
 return '<section class="df asg" id="dailyFocusBoard" aria-label="Nhiệm vụ hằng ngày"><div class="df-hero '+(clear?'clear':'')+'"><div class="df-head"><div><span class="df-kicker">Tiến độ học hôm nay</span><h2>'+header+'</h2><p>'+sub+'</p></div><div class="df-count"><strong>'+todo.length+'</strong><small>bài còn lại</small></div></div>'+stampHTML(s)+'<div class="df-stats"><div class="df-stat"><small>Đã hoàn thành</small><b>'+done.length+'/'+today.length+'</b></div><div class="df-stat"><small>Thời gian cần thêm</small><b>'+(s.estimated?'~':'')+mins+'p</b></div><div class="df-stat '+(debt.length?'bad':'')+'"><small>Bài quá hạn</small><b>'+debt.length+'</b></div></div><div class="df-deadline"><label for="dfCutoff">Giờ dự kiến hoàn thành</label><input type="time" id="dfCutoff" value="'+esc(cutoff)+'"><span id="dfClock" class="df-clock '+(urgent?'urgent':'')+'">'+esc(clock)+'</span></div>'+(s.estimated?'<p class="small">~ Ước tính 15 phút cho bài chưa có thời lượng.</p>':'')+'</div>'+
 (next?'<div class="df-next"><div><small>'+(next.late?'Làm bù · '+next.d.getDate()+'/'+(next.d.getMonth()+1):'Việc tiếp theo · '+next.mins+' phút')+'</small><strong>'+esc(next.x.task)+'</strong></div>'+(link?'<a class="btn pri" href="'+esc(link)+'"'+(link==='#lrT'?' data-jump':'')+extA(link)+'>Làm ngay</a>':'<button class="btn pri" type="button" data-focus-next>Tập trung vào việc này</button>')+'</div>':'')+
 '<div class="df-section"><h3>Chưa hoàn thành hôm nay</h3><span>'+todo.length+' bài</span></div>'+(todo.length?'<ul class="todo">'+todo.map(r=>focusRow(r,s)).join('')+'</ul>':'<p class="small">'+(finished?'✓ Đã hoàn thành toàn bộ bài hôm nay.':'Chưa có bài nào cần làm.')+'</p>')+
 (debt.length?'<details class="df-debt" '+(OLD_OPEN||!todo.length?'open':'')+'><summary>Bài quá hạn <strong>'+debt.length+' chưa xong</strong></summary><p class="small">Gồm bài cá nhân chưa xong, bài cô giao trong 7 ngày qua và bài giao riêng từ tuần trước.</p><ul class="todo">'+debt.map(r=>focusRow(r,s)).join('')+'</ul></details>':'')+
 (done.length?'<details class="df-done" '+(finished?'open':'')+'><summary>✓ Đã hoàn thành · '+done.length+' bài</summary><ul class="todo">'+done.map(r=>focusRow(r,s)).join('')+'</ul></details>':'')+
 '<details class="df-history"><summary>Tiến độ 7 ngày gần nhất</summary>'+weekHTML()+'</details>'+
 '<details class="df-extra"><summary>＋ Thêm việc cá nhân</summary><form class="df-add" id="dfAdd"><label>Việc cần làm<input name="task" required maxlength="160" placeholder="VD: chữa 5 câu Reading"></label><label>Thời lượng (phút)<input name="dur" type="number" min="1" max="240" required value="15"></label><button class="btn pri" type="submit">Thêm việc</button></form></details>'+
 (hasAsg()?'<div class="gb-row"><button class="btn" type="button" data-golich>Mở lịch học</button><span class="small">Bài được giao vẫn đồng bộ với lịch và vườn nho.</span></div>':'')+'</section>';
}
function focusUpdateClock(){
 const e=document.getElementById('dfClock');if(!e)return;const [txt,urgent]=focusClock(focusState(new Date()));e.textContent=txt;e.classList.toggle('urgent',urgent);
}
function ownChange(date,id,done,remove){
 const p=P(),d=p.dailyFocus?.[date];if(!d||!Array.isArray(d.tasks))return;
 const row=d.tasks.find(x=>x.id===id);if(!row)return;const was=row.done;
 if(remove)d.tasks=d.tasks.filter(x=>x.id!==id);else{row.done=done;row.doneAt=done?Date.now():0}
 put(p);renderToday();if(done&&!remove&&!was)focusCelebrate();
}
/* Bài cũ còn nợ: 7 ngày gần nhất, chưa tick */
let OLD_OPEN=false;
function oldList(t){
  const D=ASG.doc,out=[];
  for(let b=7;b>=1;b--){const d=new Date(t);d.setDate(t.getDate()-b);d.setHours(12,0,0,0);
    sortIt(D.items.filter(x=>x.day===wd(d)&&inWk(x,d))).forEach(x=>{if(!(D.done||{})[akey(d,x.id)])out.push([x,d])})}
  for(const x of D.items){if(!/^\d{4}-\d{2}-\d{2}$/.test(x.wk||''))continue;const d=new Date(x.wk+'T12:00:00');d.setDate(d.getDate()+x.day);
    if(dkey(d)<dkey(t)&&!(D.done||{})[akey(d,x.id)]&&!out.some(([y,day])=>y.id===x.id&&dkey(day)===dkey(d)))out.push([x,d])}
  return out.sort((a,b)=>dkey(a[1]).localeCompare(dkey(b[1]))||String(a[0].time||'').localeCompare(String(b[0].time||'')));
}
function oldHTML(t){
  const out=oldList(t);
  if(!out.length)return '';
  return `<details class="old" open><summary><b>Còn nợ ${out.length} bài</b> <span class="small">của 7 ngày qua, bài cũ nhất ở trên cùng. Làm bù rồi tick ở đây.</span></summary>
    <ul class="todo">${out.map(([x,d])=>itemLi(x,d,true).replace('<b>',`<span class="oldd">${d.getDate()}/${d.getMonth()+1}</span><b>`)).join('')}</ul></details>`;
}
function oldToast(){
  let el=document.getElementById('oldToast');if(el)el.remove();
  el=document.createElement('div');el.id='oldToast';el.setAttribute('role','status');
  el.innerHTML=`<span class="cry" aria-hidden="true">✓</span><div><b>Đã hoàn thành thêm một bài quá hạn</b><p>Quay lại bảng nhiệm vụ để tiếp tục.</p></div><button type="button" aria-label="Đóng">×</button>`;
  document.body.appendChild(el);const x=()=>{el.classList.add('out');setTimeout(()=>el.remove(),300)};
  el.querySelector('button').onclick=x;setTimeout(x,5000);
}
const itemOfKey=(items,k)=>{const id=k.slice(9);return (items||[]).find(i=>i.id===id)};
const dateOfKey=k=>k.slice(6,8)+'/'+k.slice(4,6);
function reAsg(){if(tab==='lich'){renderLich();renderJourney()}else if(tab==='today')renderToday()}
/* Proofs are private assignment data. A separate document avoids the parent
   document size limit when proof rules are installed; compact inline fallback
   keeps previously deployed rules functional. */
const pendingAsg=new Set();
const asgProofX=x=>({...x,link:realTestLink(x)});
const proofPath=(f,m,k)=>f.doc(f.db,'assignments',m,'proofs',k);
async function readAsgProof(m,k,v){
  const L=window.MossyLog;if(!L)return '';
  if(L.validProof(v?.proof))return v.proof;
  if(v?.proofRef===true){const f=F(),s=await f.getDoc(proofPath(f,m,k)),image=s.exists()?s.data().image:'';
    if(L.validProof(image))return image;
    throw new Error('Không tìm thấy ảnh đã nộp. Hãy thử tải lại hoặc nộp lại ảnh.')}
  return '';
}
async function showAsgProof(m,k,v,title){
 try{const image=await readAsgProof(m,k,v);if(image)window.MossyLog.viewProof(image,title);else alert('Bài cũ này chưa có ảnh minh chứng.')}
 catch(e){alert(e.message||'Không tải được ảnh minh chứng.')}
}
async function openAsgProof(k){
 const x=itemOfKey(ASG.doc?.items||[],k),L=window.MossyLog,m=mail();if(!x||!L){reAsg();alert('Không mở được phần nộp minh chứng. Hãy tải lại trang.');return}
 const prev=ASG.doc.done?.[k],p=L.isLog(prev)?{...prev}:{};
 if(p.proofRef){try{p.proof=await readAsgProof(m,k,p)}catch(e){alert(e.message||'Không tải được ảnh cũ. Em có thể nộp lại ảnh.');delete p.proofRef}}
 if(mail()!==m)return;
 L.modal({x:asgProofX(x),date:dateOfKey(k),prev:p,proofRequired:true,onSave:v=>{if(mail()!==m)throw Error('Tài khoản đã thay đổi. Hãy mở lại bài.');return commitAsg(k,v)},onCancel:reAsg});
}
function tickAsg(k,on){
 const f=F(),m=mail();if(!f||!m||!ASG.doc)return;
 if(window.MossyCal)window.MossyCal.close();reAsg();
 if(on){if(!pendingAsg.has(m+'|'+k))openAsgProof(k);return}
 commitAsg(k,false).catch(e=>alert(e.message||'Chưa lưu được. Thử lại nhé.'));
}
async function commitAsg(k,val){
 const f=F(),m=mail(),D=ASG.doc,L=window.MossyLog,lock=m+'|'+k;
 if(!f||!m||!D)throw Error('Hãy đăng nhập và mở lại lịch học.');
 const x=itemOfKey(D.items,k);if(!x)throw Error('Bài này không còn trong lịch học.');
 if(val&&(!L?.validProof(val.proof)||(L.external(asgProofX(x))&&!L.validCount(val))))throw Error('Cần ảnh minh chứng và đủ thông tin trước khi tick.');
 if(pendingAsg.has(lock))throw Error('Bài đang được lưu. Đợi một chút nhé.');
 pendingAsg.add(lock);const account=gardenAccount(),was=D.done?.[k],ref=f.doc(f.db,'assignments',m);
 let saved=val;
 try{
  if(val){
   const {proof,...meta}=val;
   try{
    const batch=f.writeBatch(f.db);
    saved={...meta,proofRef:true};
    batch.set(proofPath(f,m,k),{image:proof,at:f.serverTimestamp()});
    batch.update(ref,{['done.'+k]:saved});
    await batch.commit();
   }catch(e){
    if(!/permission-denied|PERMISSION_DENIED/.test(String(e.code||e.message)))throw e;
    const compact=proof.length<=45000?proof:await L.imageProof(proof,45000);
    saved={...meta,proof:compact};
    const snap=await f.getDoc(ref);
    const current=snap.exists()?snap.data():D;
    const bytes=new TextEncoder().encode(JSON.stringify({...current,done:{...(current.done||{}),[k]:saved}})).length;
    if(bytes>850000)throw Error('Kho minh chứng tạm thời đã đầy. Báo cô để mở rộng lưu trữ. Bài vẫn chưa được tick.');
    await f.updateDoc(ref,{['done.'+k]:saved});
   }
  }else await f.updateDoc(ref,{['done.'+k]:false});
  if(mail()!==m||ASG.doc!==D)return;
  D.done=D.done||{};D.done[k]=saved;
  if(val&&!was){const p=P(),d=p.days=p.days||{},key=dkey(new Date());d[key]=d[key]||{};d[key].s=(d[key].s||0)+1;put(p)}
  reAsg();
  if(val&&account)window.MossyShop?.refresh(account);
  if(val&&!was&&window.MossyGame)MossyGame.award(10,'xong bài','assignment:'+k);
  if(val&&!was)focusCelebrate();
 }catch(e){console.warn('assignment proof',e);if(mail()===m)reAsg();throw Error(e.message?.startsWith('Kho minh chứng')?e.message:'Chưa lưu được minh chứng. Kiểm tra mạng rồi thử lại; bài vẫn chưa được tick.')}
 finally{pendingAsg.delete(lock)}
}
function noteAsg(k){return openAsgProof(k)}

const hasAsg=()=>!!(ASG.doc&&Array.isArray(ASG.doc.items)&&ASG.doc.items.length);
/* Vườn nho: điều ước lưu trong hồ sơ của em, gửi kèm sang lịch để cô cũng đọc được */
function gardenAccount(){
 const f=F(),uid=U()?.uid,email=mail();
 if(uid&&email&&f?.runTransaction&&ASG.who===email)return {f,uid,email,active:()=>U()?.uid===uid&&mail()===email};
}
function gardenMount(box,o){
  const D=ASG.doc,p=P();
  window.MossyGarden.mount(box,Object.assign({id:'me',shop:gardenAccount(),items:D.items,done:D.done||{},days:p.days||{},wish:p.wish||(D.done||{})._wish||D.wish||'',tmsg:D.tmsg||'',
    onWish:v=>{const p=P();p.wish=v;put(p);D.done=D.done||{};D.done._wish=v;const f=F(),m=mail();
      if(f&&m)f.updateDoc(f.doc(f.db,'assignments',m),{'done._wish':v}).catch(e=>console.warn('wish',e));
      renderToday()}},o));
}
function calMount(box,o){
  if(!box)return;
  if(!window.MossyCal){box.innerHTML='<p class="small">Đang tải lịch…</p>';setTimeout(()=>{if(document.contains(box))calMount(box,o)},300);return}
  window.MossyCal.mount(box,Object.assign({akey,feat:FL,featName,okLink},o));
}
function renderLich(){
  const b=el.querySelector('#hmBody');if(!b)return;const D=ASG.doc;
  if(!hasAsg()){b.innerHTML='<p class="small" style="margin:0">Cô chưa giao bài nào cho bạn.</p>';return}
  b.innerHTML=`<p class="small" style="margin:0">Bài cô giao lặp lại hằng tuần. Bấm vào một bài để mở phần cần học và nộp ảnh minh chứng trước khi đánh dấu hoàn thành; bài của những ngày đã qua vẫn tick bù được.</p><div id="mcS"></div>`;
  calMount(b.querySelector('#mcS'),{id:'stu',mode:'student',items:D.items.map(x=>({...x,link:realTestLink(x)})),done:D.done||{},onTick:(k,on)=>tickAsg(k,on),onEdit:k=>noteAsg(k)});
}
const GB={email:'',name:'',items:[],done:{},list:null,msg:''};
const uid=()=>Math.random().toString(36).slice(2,8);
function gbList(){
  const f=F();if(!f||GB.list)return;GB.list=[];
  f.getDocs(f.query(f.collection(f.db,'assignments'),f.where('teacher','==',mail()))).then(q=>{GB.list=q.docs.map(d=>({email:d.id,name:d.data().name||''}));if(tab==='giao')renderGiao()}).catch(e=>{console.warn(e)});
}
function gbOpen(email){
  const f=F();email=(email||'').trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){GB.msg='Email chưa đúng dạng.';renderGiao();return}
  GB.msg='Đang mở…';renderGiao();
  f.getDoc(f.doc(f.db,'assignments',email)).then(s=>{const d=s.exists()?s.data():{};GB.email=email;GB.name=d.name||'';GB.wish=d.wish||'';GB.tmsg=d.tmsg||'';GB.items=Array.isArray(d.items)?d.items:[];GB.done=d.done||{};GB.msg=s.exists()?'':'Học sinh này chưa có lịch. Thêm bài rồi bấm Lưu.';renderGiao()})
   .catch(e=>{console.warn(e);GB.msg='Không mở được. Kiểm tra Firestore Rules đã dán chưa.';renderGiao()});
}
const DMAP={'t2':0,'t3':1,'t4':2,'t5':3,'t6':4,'t7':5,'cn':6};
function parseLines(txt){
  const out=[],bad=[];
  txt.split(/\r?\n/).forEach((ln,n)=>{ln=ln.trim();if(!ln||ln.startsWith('#'))return;
    const c=ln.split('|').map(x=>x.trim());const ds=(c[0]||'').toLowerCase().split(/[,\s]+/).filter(Boolean).map(x=>DMAP[x]);
    let link=(c[3]||'').trim();if(link&&!okLink(link)){const f=FEAT.find(([v,nm])=>nm.toLowerCase()===link.toLowerCase());link=f?f[0]:''}
    if(!ds.length||ds.some(x=>x==null)||!c[2]){bad.push(n+1);return}
    const tm=/^\d{1,2}:\d{2}$/.test(c[1]||'')?(c[1].length===4?'0'+c[1]:c[1]):'';
    const wk=dmy2wk(c[5]);if(c[5]&&!wk){bad.push(n+1);return}
    const rg=/^(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/.exec(c[4]||''),dur=rg?(+rg[3]*60+ +rg[4])-(+rg[1]*60+ +rg[2]):0;
    ds.forEach(d=>out.push(Object.assign({id:uid(),day:d,time:tm,task:c[2].slice(0,200),link,note:(c[4]||'').slice(0,200)},wk?{wk}:{},dur>0&&dur!==60?{dur}:{})))});
  return{out,bad};
}
function weekDots(x){
  if(x.wk)return `<span class="gb-wk">Chỉ tuần ${wkTxt(x.wk)}</span>`;
  const t=new Date(),mon=new Date(t);mon.setDate(t.getDate()-wd(t));let h='';
  for(let i=0;i<4;i++){const d=new Date(mon);d.setDate(mon.getDate()+x.day-7*(3-i));const fut=d>t;h+=`<i class="${GB.done[akey(d,x.id)]?'on':''}${fut?' na':''}" title="${d.toLocaleDateString('vi-VN')}"></i>`}
  return `<span class="gb-wk">4 tuần gần nhất: ${h}</span>`;
}
function resultsHTML(items,done){
  const L=window.MossyLog;if(!L)return '';
  const rows=Object.keys(done||{}).filter(k=>/^\d{8}_/.test(k)&&!!done[k]).sort().reverse();
  if(!rows.length)return '<h3>Kết quả làm bài</h3><p class="small" style="margin:0">Chưa có bài hoàn thành. Ảnh minh chứng và số câu đã làm sẽ hiện ở đây khi em nộp.</p>';
  const t0=Date.now()-14*864e5,agg={};
  rows.forEach(k=>{const v=done[k],x=itemOfKey(items,k);if(!L.isLog(v)||!x||v.at<t0)return;const sk=L.skill(x)||'?';const a=agg[sk]=agg[sk]||{s:0,t:0,u:0,un:0,b:0,bn:0,n:0};a.n++;if(v.t){a.s+=v.s;a.t+=v.t}if(v.u){a.u+=v.u;a.un++}if(v.b!=null){a.b+=v.b;a.bn++}});
  const SN={L:'Listening',R:'Reading',W:'Writing',S:'Speaking','?':'Khác'};const sum=Object.entries(agg).map(([sk,a])=>`<span class="pill">${SN[sk]||sk} · ${a.n} bài${a.t?` · đúng <b>${Math.round(a.s/a.t*100)}%</b>`:''}${a.un?` · tự thấy hiểu ~${Math.round(a.u/a.un)}%`:''}${a.bn?` · band TB <b>${(a.b/a.bn).toFixed(1)}</b>`:''}</span>`).join('');
  const stH=L.statsHTML?L.statsHTML(items,done,30):'';
  return `<h3>Kết quả làm bài</h3>${stH}${sum?`<div class="res-sum">${sum}</div><p class="small" style="margin:0">Tính trong 14 ngày gần nhất. Nếu % đúng cao hơn hẳn mức em tự thấy hiểu, có thể em đang đoán đúng nhiều.</p>`:''}
    <div style="overflow-x:auto"><table class="res-t"><thead><tr><th>Ngày</th><th>Bài</th><th>Kết quả</th><th>Minh chứng</th></tr></thead><tbody>${rows.slice(0,30).map(k=>{const x=itemOfKey(items,k);return `<tr><td>${dateOfKey(k)}</td><td>${esc(x?x.task:'(bài đã xoá)')}</td><td>${esc(L.summary(done[k])||'Đã tick')}</td><td>${L.hasProof(done[k])?`<button type="button" class="btn" data-viewproof="${esc(k)}">Xem ảnh</button>`:'<span class="small" style="color:#9b3474">Chưa có ảnh (bài cũ)</span>'}</td></tr>`}).join('')}</tbody></table></div>`;
}
function renderGiao(){
  const b=el.querySelector('#hmBody');if(!b)return;gbList();
  const chips=(GB.list||[]).map(s=>`<button type="button" class="chip" data-gopen="${esc(s.email)}" aria-pressed="${s.email===GB.email}">${esc(s.name||s.email)}</button>`).join('');
  const it=sortIt(GB.items);
  b.innerHTML=`<div class="gb pf">
   <p class="small" style="margin:0">Học sinh đăng nhập bằng đúng email này sẽ thấy bài trong mục "Gợi ý hôm nay". Dãy ô nhỏ dưới mỗi bài cho biết 4 tuần gần nhất, ô sáng là em đã tick xong.</p>
   ${chips?`<div class="chips">${chips}</div>`:''}
   <div class="gb-row"><input type="email" id="gbE" placeholder="Email học sinh" value="${esc(GB.email)}" style="flex:1 1 220px"><button class="btn" type="button" data-gload style="height:38px">Mở lịch</button></div>
   ${GB.msg?`<p class="small" style="margin:0">${esc(GB.msg)}</p>`:''}
   ${GB.email?`<div class="gb-row"><input id="gbN" placeholder="Tên hiển thị (VD: Khả Âu)" value="${esc(GB.name)}" style="flex:1 1 220px"></div>
   <section id="mw-report" class="mw-sheet"></section><h3>Vườn nho của ${esc(GB.name||GB.email)}</h3><div id="gdT"></div>
   <div id="gbRes"></div>
   <div class="gb-row"><input id="gbM" maxlength="160" placeholder="Lời nhắn treo lên giàn cho em (tuỳ chọn)" value="${esc(GB.tmsg||'')}" style="flex:1 1 260px" aria-label="Lời nhắn cho học sinh"></div>
   <h3>Lịch của ${esc(GB.name||GB.email)}</h3><p class="small" style="margin:0">Bấm vào ô trống trên lịch để tạo bài ở đúng thứ và giờ đó, bấm vào một bài để sửa. Bài nhạt màu là ngày đã qua, có dấu ✓ và gạch ngang là em đã tick xong. Sửa xong nhớ bấm Lưu lịch.</p><div id="mcT"></div>
   ${it.length?`<h3>Sửa từng bài</h3>`:''}
   <div class="gb">${it.map(x=>`<div class="gb-it" data-id="${esc(x.id)}">
      <select data-f="day" aria-label="Thứ">${DAYS.map((d,i)=>`<option value="${i}"${x.day===i?' selected':''}>${d}</option>`).join('')}</select>
      <input data-f="time" type="time" value="${esc(x.time||'')}" aria-label="Giờ">
      <input class="t" data-f="task" value="${esc(x.task||'')}" placeholder="Việc cần làm" aria-label="Việc cần làm">
      <select data-f="link" aria-label="Mở chức năng">${featOpts(x).map(([v,n])=>`<option value="${v}"${(x.link||'')===v?' selected':''}>${n}</option>`).join('')}</select>
      <input class="n" data-f="note" value="${esc(x.note||'')}" placeholder="Ghi chú (tuỳ chọn)" aria-label="Ghi chú">
      <button type="button" class="x" data-del aria-label="Xoá bài">✕</button>
      ${weekDots(x)}</div>`).join('')||'<p class="small" style="margin:0">Chưa có bài nào.</p>'}</div>
   <div class="gb-row"><button class="btn" type="button" data-add style="height:38px">+ Thêm bài</button><button class="btn" type="button" data-save style="height:38px;background:var(--glow);color:var(--accent-ink)">Lưu lịch</button></div>
   <details><summary class="small" style="cursor:pointer">Dán nhiều bài một lúc</summary>
     <p class="small">Mỗi dòng một bài: <code>Thứ | giờ | việc | chức năng | ghi chú | tuần</code>. Cột tuần là một ngày bất kỳ trong tuần đó, VD <code>21/12</code>: bài chỉ hiện đúng tuần ấy. Bỏ trống cột tuần thì bài lặp lại hằng tuần. Thứ viết T2…T7, CN, nhiều thứ thì cách nhau bằng dấu phẩy. Chức năng là mã như <code>#dictation</code> hoặc tên trong danh sách, để trống nếu không cần link.</p>
     <textarea id="gbP" placeholder="T2 | 09:00 | Nghe số và tên riêng | listening-basics.html | 9:00–10:00"></textarea>
     <div class="gb-row" style="margin-top:8px"><button class="btn" type="button" data-imp="add" style="height:38px">Thêm vào lịch</button><button class="btn" type="button" data-imp="rep" style="height:38px">Thay cả lịch</button></div></details>`:''}
  </div>`;
  const sync=()=>{b.querySelectorAll('.gb-it').forEach(r=>{const x=GB.items.find(i=>i.id===r.dataset.id);if(!x)return;r.querySelectorAll('[data-f]').forEach(i=>{x[i.dataset.f]=i.dataset.f==='day'?+i.value:i.value.trim()})});const n=b.querySelector('#gbN');if(n)GB.name=n.value.trim();const mm=b.querySelector('#gbM');if(mm)GB.tmsg=mm.value.trim().slice(0,160)};
  b.onclick=e=>{
    const proof=e.target.closest('[data-viewproof]');if(proof){const k=proof.dataset.viewproof;showAsgProof(GB.email,k,GB.done[k],itemOfKey(GB.items,k)?.task);return}
    const o=e.target.closest('[data-gopen]');if(o){gbOpen(o.dataset.gopen);return}
    if(e.target.closest('[data-gload]')){gbOpen(b.querySelector('#gbE').value);return}
    if(e.target.closest('[data-add]')){sync();const last=GB.items[GB.items.length-1];GB.items.push({id:uid(),day:last?last.day:wd(new Date()),time:last?last.time:'',task:'',link:'',note:''});GB.msg='';renderGiao();const r=b.querySelectorAll('.gb-it .t');r.length&&r[r.length-1].focus();return}
    const d=e.target.closest('[data-del]');if(d){sync();const id=d.closest('.gb-it').dataset.id;GB.items=GB.items.filter(i=>i.id!==id);renderGiao();return}
    const im=e.target.closest('[data-imp]');if(im){sync();const r=parseLines(b.querySelector('#gbP').value);
      if(!r.out.length){GB.msg='Không đọc được dòng nào. Kiểm tra lại định dạng.';renderGiao();return}
      GB.items=im.dataset.imp==='rep'?r.out:GB.items.concat(r.out);
      GB.msg=`Đã thêm ${r.out.length} bài${r.bad.length?', bỏ qua dòng '+r.bad.join(', '):''}. Kiểm tra rồi bấm Lưu lịch.`;renderGiao();return}
    if(e.target.closest('[data-save]')){sync();const f=F();const items=GB.items.filter(x=>x.task).map(x=>Object.assign({id:x.id,day:x.day,time:x.time||'',task:x.task.slice(0,200),link:okLink(x.link)?x.link:'',note:(x.note||'').slice(0,200)},+x.dur>0&&+x.dur!==60?{dur:+x.dur}:{},/^\d{4}-\d{2}-\d{2}$/.test(x.wk||'')?{wk:x.wk}:{}));
      GB.msg='Đang lưu…';renderGiao();
      f.setDoc(f.doc(f.db,'assignments',GB.email),{email:GB.email,name:GB.name,teacher:mail(),items,tmsg:GB.tmsg||'',updatedAt:f.serverTimestamp()},{merge:true})
       .then(()=>{GB.items=items;GB.msg='Đã lưu. Học sinh tải lại trang là thấy.';GB.list=null;renderGiao()})
       .catch(e=>{console.warn(e);GB.msg='Chưa lưu được. Kiểm tra Firestore Rules đã dán chưa.';renderGiao()})}
  };
  b.onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='gbE')gbOpen(e.target.value)};
  if(GB.email)window.MW?.watch(b.querySelector("#mw-report"),F(),GB.email);
  if(GB.email&&window.MossyGarden)window.MossyGarden.mount(b.querySelector('#gdT'),{id:'t:'+GB.email,teacher:true,name:GB.name,items:GB.items,done:GB.done,wish:(GB.done||{})._wish||GB.wish,tmsg:GB.tmsg});
  {const rb=b.querySelector('#gbRes');if(rb)rb.innerHTML=resultsHTML(GB.items,GB.done)}
  if(GB.email)calMount(b.querySelector('#mcT'),{id:'tch:'+GB.email,mode:'teacher',items:it,done:GB.done,onChange:op=>{sync();
    if(op.type==='del')GB.items=GB.items.filter(i=>i.id!==op.id);
    else{const i=GB.items.findIndex(x=>x.id===op.item.id);if(i>=0)GB.items[i]=Object.assign({},GB.items[i],op.item);else GB.items.push(op.item)}
    GB.msg=op.type==='del'?'Đã xoá trên lịch. Bấm Lưu lịch để gửi cho học sinh.':'Đã sửa trên lịch. Bấm Lưu lịch để gửi cho học sinh.';renderGiao()}});
}
function renderClassroom(){
  if(!isT())return;
  const b=el.querySelector('#hmBody');if(!b)return;
  if(!window.MossyClassroom){b.textContent='Không tải được lớp học. Hãy tải lại trang.';return}
  window.MossyClassroom.mount(b,{get:()=>P().classroom||{classes:[]},set:s=>{const p=P();p.classroom=s;put(p)},live:c=>window.MossyLive.start(F(),U(),c),mail,fb:F});
}
window.IOHome={render};
})();
