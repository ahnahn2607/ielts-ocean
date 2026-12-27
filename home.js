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
  el=target;io=api;css();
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
      ${left!=null&&left>0&&g.min?`<span class="pill">≈ <b>${Math.round(left*(+(g.days||7))/7*(+g.min)/60)}</b> giờ học còn lại</span>`:''}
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
  clearInterval(timer);
  timer=setInterval(()=>{const t=document.getElementById('hmT');if(!t){clearInterval(timer);return}const n=new Date();t.textContent=n.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
    const d=document.getElementById('hmD');if(d&&d.textContent!==todayStr(n))render(el,io);else{const gg=document.getElementById('hmG');if(gg)gg.textContent=greet(n.getHours())}},20000);
}

function renderToday(){
  const b=el.querySelector('#hmBody'),p=P(),L=plan();
  const noPref=!p.prefs||!Object.keys(p.prefs).length;
  const k=streak(),t0=new Date(),strip=[];
  for(let i=13;i>=0;i--){const d=new Date(t0);d.setDate(d.getDate()-i);const key=dkey(d);strip.push(`<span title="${d.toLocaleDateString('vi-VN')}"><i class="${studied(k.days,key)?'on':''}${i===0?' td':''}"></i>${i===0?'Nay':d.getDate()}</span>`)}
  const td=k.days[dkey(t0)]||{},bits=[td.d?td.d+' câu dictation':'',td.v?td.v+' lượt từ vựng':'',td.s?td.s+' bài đã tick':'',td.sp?td.sp+' lượt chấm speaking':'',td.x?'học ngoài web':''].filter(Boolean);
  const QK=['Giữ chuỗi {n} ngày đi ông ơii','Chuỗi {n} ngày rồi, đứt là tiếc lắm nhaa','{n} ngày liền rồi đó, nay nghỉ là hơi phí đấyy','Học một tí thôii, giữ chuỗi {n} ngày cái đã','Chuỗi {n} ngày đang đợi bạn tick nốt hôm nay nèe'];
  const QS=['Học một tí thôii','Kỉ luật lên mới đạt aim đượcc','Lười là ra dại nầyy','Mở sách ra cái đã, rồi tính tiếpp','5 phút thôi mà, làm đi rồi tính','Band không tự lên đâu nhaa','Hôm nay học, mai khỏi hốii','Một bài thôi, hứa là không đau đâuu','Aim cao mà nằm lì là không được đâu nhaa','Bắt đầu chuỗi mới đi, hôm nay là ngày 1 nèe'];
  const pick=(L,n)=>{const d=new Date(),i=(d.getFullYear()*372+d.getMonth()*31+d.getDate())%L.length;return L[i].replace('{n}',n)};
  const msg=k.today?'Hôm nay: '+bits.join(' · '):k.cur?pick(QK,k.cur):pick(QS,0);
  if(hasAsg()&&window.MossyGarden){
    const stH=window.MossyLog&&window.MossyLog.statsHTML?window.MossyLog.statsHTML(ASG.doc.items,ASG.doc.done||{},30):'';
    b.innerHTML=asgHTML()+(stH?`<details class="sbox" style="margin-top:12px" ${localStorage.getItem('mossy.st.open')?'open':''} id="stBox"><summary style="cursor:pointer;font-weight:600">Tiến bộ và lỗi sai (30 ngày)</summary>${stH}</details>`:'')+'<div id="gdBox"></div>';
    {const sb=b.querySelector('#stBox');if(sb)sb.ontoggle=()=>{try{sb.open?localStorage.setItem('mossy.st.open','1'):localStorage.removeItem('mossy.st.open')}catch(e){}}}
    gardenMount(b.querySelector('#gdBox'),{msgLine:msg,extra:`<div class="gd-row"><button class="btn" type="button" data-off style="height:36px">${td.x?'Bỏ đánh dấu học ngoài web':'Hôm nay tôi học ngoài web'}</button></div>`});
  }else
  b.innerHTML=asgHTML()+`<div class="sbox"><div><b style="font-size:15px">${esc(msg)}</b><div class="strk" style="margin-top:8px" aria-label="14 ngày gần nhất">${strip.join('')}</div></div>
    <button class="btn" type="button" data-off style="height:38px">${td.x?'Bỏ đánh dấu học ngoài web':'Hôm nay tôi học ngoài web'}</button></div>
  ${hasAsg()?'':`<ul class="todo plan">${L.map((x,i)=>`<li data-i="${i}"><span class="min">${x.m} phút</span><span class="skl">${SKL[x.a]||'Hôm nay'}</span><div><b>${esc(x.t)}</b><p>${esc(x.d)}</p></div><a href="${x.a}"${x.a==='#lrT'?' data-jump':''}>${x.l}</a></li>`).join('')}</ul>
    ${noPref?'<p class="small" style="margin:0">Chọn sở thích học ở tab bên cạnh để gợi ý hợp gu hơn.</p>':''}`}`;
  if(!hasAsg()&&window.MossyGarden?.demo){
    const wrap=document.createElement('details');wrap.className='sbox';wrap.style.display='block';
    wrap.innerHTML='<summary style="cursor:pointer">Chơi thử trang trí vườn · 1 xu cho mỗi ngày đủ bài</summary><div></div>';
    b.append(wrap);wrap.ontoggle=()=>{if(wrap.open&&!wrap.lastElementChild.childElementCount)window.MossyGarden.demo(wrap.lastElementChild)};
  }
  b.onchange=e=>{const c=e.target.closest('[data-ak]');if(c)tickAsg(c.dataset.ak,c.checked)};
  b.onclick=e=>{if(e.target.closest('[data-golich]')){tab='lich';render(el,io);return}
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
const XLINK=/^(rvocab\.html(#[a-z0-9-]+(\/(ghep|chon))?)?|matxich\.html#mo-\d{2}\.\d{2}|matxich\.html#(thi|de)-\d{2}\.\d{2}-(1|2|full)|https:\/\/youpass\.vn\/(practice|thi-thu)\/(reading|listening)\/\d{1,7}|https:\/\/tuhoc\.dolenglish\.vn\/luyen-thi-ielts\/[a-z0-9-]{10,160}|https:\/\/luyennoi\.com\/question-answer\/part[123]|https:\/\/youpass\.vn\/luyen-thi\/ielts\/(reading|listening)|https:\/\/theieltsdictionary\.com\/practice\/grammar\/grm-[a-z-]{3,40})$/;
const okLink=a=>a===''||Object.prototype.hasOwnProperty.call(FL,a)||XLINK.test(a);
const featName=a=>FL[a]||(/^rvocab/.test(a)?'Luyện từ của đề':/theieltsdictionary/.test(a)?'Làm bài ngữ pháp':/#mo-/.test(a)?'Viết câu mở bài':/luyennoi/.test(a)?'Mở Luyện Nói':/dolenglish/.test(a)?'Làm đề full trên DOL':/youpass\.vn\/luyen-thi/.test(a)?'Tìm bài trên YouPass':/youpass/.test(a)?'Làm trên YouPass':/#thi-/.test(a)?'Thi thử Writing':/matxich/.test(a)?'Writing Mắt Xích':'Mở bài');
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
  if(!m||!f){ASG.who=null;ASG.doc=null;return}
  if(ASG.who===m||ASG.busy)return;
  ASG.busy=true;
  f.getDoc(f.doc(f.db,'assignments',m)).then(s=>{ASG.doc=s.exists()?s.data():null}).catch(e=>{console.warn('assignments',e);ASG.doc=null})
   .finally(()=>{ASG.busy=false;ASG.who=m;if(el&&(tab==='today'||tab==='lich'))render(el,io)});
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
function asgHTML(){
  loadAsg();
  const D=ASG.doc;if(!D||!Array.isArray(D.items)||!D.items.length)return '';
  const t=new Date(),w=wd(t),L=sortIt(D.items.filter(x=>x.day===w&&inWk(x,t)));
  const mon=new Date(t);mon.setDate(t.getDate()-w);
  const done=L.filter(x=>(D.done||{})[akey(t,x.id)]).length;
  const pct=L.length?Math.round(done/L.length*100):0;
  const debt=oldList(t),dn=debt[0];
  const next=dn?dn[0]:L.find(x=>!(D.done||{})[akey(t,x.id)]),link=next&&okLink(realTestLink(next))?realTestLink(next):'';
  const left=debt.length+L.length-done;
  try{if(!window.__baseTitle)window.__baseTitle=document.title.replace(/^\(\d+\)\s*/,'');document.title=(left?'('+left+') ':'')+window.__baseTitle}catch(e){}
  const action=next?'<div class="hm-next"><div><span class="hm-next-label">'+(dn?'Trả nợ trước · bài ngày '+dn[1].getDate()+'/'+(dn[1].getMonth()+1):'Bài tiếp theo')+'</span><strong>'+esc(next.task)+'</strong></div>'+(link?'<a class="btn pri" href="'+esc(link)+'"'+(link==='#lrT'?' data-jump':'')+extA(link)+'>Làm ngay →</a>':'')+'</div>':'';
  return `<div class="asg"><h3>Bài cần làm hôm nay${L.length?` · ${done}/${L.length} xong`:''}</h3>
    ${L.length?`<div class="asg-pg" role="progressbar" aria-valuemin="0" aria-valuemax="${L.length}" aria-valuenow="${done}" aria-label="Tiến độ hôm nay"><i style="width:${pct}%"></i></div><p class="small" style="margin:0">${done===L.length?(debt.length?'Bài hôm nay xong rồi, nhưng vẫn còn nợ bài cũ.':'Xong hết bài hôm nay.'):`Còn ${L.length-done} bài. Tick ô bên trái khi làm xong.`}</p>`:''}
    ${debt.length?`<p class="debt">Còn nợ ${debt.length} bài của mấy ngày trước. Chừng nào trả hết nợ thì hôm nay mới tính là xong.</p>`:''}
    ${action}
    ${oldHTML(t)}
    ${L.length?`<ul class="todo">${L.map(x=>itemLi(x,t,false)).join('')}</ul>`:'<p class="small" style="margin:0">Hôm nay cô không giao bài. Bạn có thể nghỉ hoặc luyện nghe theo sở thích.</p><a class="btn" href="#dictation">Luyện dictation →</a>'}
    <div class="gb-row"><button class="btn" type="button" data-golich style="height:36px">Mở lịch học (${D.items.filter(x=>!x.wk||x.wk===wkOf(t)).length} bài tuần này)</button><span class="small">Xem theo ngày, tuần, tháng, tick bài các ngày trước và thêm vào Google Calendar.</span></div></div>`;
}
/* Bài cũ còn nợ: 7 ngày gần nhất, chưa tick */
let OLD_OPEN=false;
function oldList(t){
  const D=ASG.doc,out=[];
  for(let b=7;b>=1;b--){const d=new Date(t);d.setDate(t.getDate()-b);d.setHours(12,0,0,0);
    sortIt(D.items.filter(x=>x.day===wd(d)&&inWk(x,d))).forEach(x=>{if(!(D.done||{})[akey(d,x.id)])out.push([x,d])})}
  return out;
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
  el.innerHTML=`<span class="cry" aria-hidden="true">😭</span><div><b>Nhớ hoàn thành đủ bài đúng ngày nhen</b><p>Chị biết, chị buồn lắm đó huhu.</p></div><button type="button" aria-label="Đóng">×</button>`;
  document.body.appendChild(el);const x=()=>{el.classList.add('out');setTimeout(()=>el.remove(),300)};
  el.querySelector('button').onclick=x;setTimeout(x,5000);
}
const itemOfKey=(items,k)=>{const id=k.slice(9);return (items||[]).find(i=>i.id===id)};
const dateOfKey=k=>k.slice(6,8)+'/'+k.slice(4,6);
function reAsg(){if(tab==='lich')renderLich();else if(tab==='today')renderToday()}
function tickAsg(k,on){
  const f=F(),m=mail();if(!f||!m||!ASG.doc)return;
  const x=itemOfKey(ASG.doc.items,k),L=window.MossyLog;
  if(on&&x&&L&&L.kind(x)){if(window.MossyCal)window.MossyCal.close();
    L.modal({x,date:dateOfKey(k),prev:(ASG.doc.done||{})[k],onSave:v=>commitAsg(k,v),onCancel:reAsg});reAsg();return}
  commitAsg(k,on);
}
function commitAsg(k,val){
  const f=F(),m=mail();if(!f||!m||!ASG.doc)return;
  const account=gardenAccount();ASG.doc.done=ASG.doc.done||{};const was=ASG.doc.done[k];ASG.doc.done[k]=val;
  if(val&&!was&&k.slice(0,8)<akey(new Date(),'').slice(0,8))setTimeout(oldToast,150);
  if(val&&!was){const p=P(),d=p.days=p.days||{},key=dkey(new Date());d[key]=d[key]||{};d[key].s=(d[key].s||0)+1;put(p)}
  f.updateDoc(f.doc(f.db,'assignments',m),{['done.'+k]:val}).then(()=>{if(val&&account)window.MossyShop?.refresh(account);if(val&&!was&&window.MossyGame)MossyGame.award(10,'xong bài','assignment:'+k)}).catch(e=>{console.warn(e);ASG.doc.done[k]=was;alert('Chưa lưu được. Kiểm tra mạng rồi thử lại.');reAsg()});
  reAsg();
}
function noteAsg(k){
  const x=itemOfKey(ASG.doc&&ASG.doc.items,k);if(!x||!window.MossyLog)return;
  window.MossyLog.modal({x,date:dateOfKey(k),prev:ASG.doc.done[k],onSave:v=>commitAsg(k,v)});
}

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
  b.innerHTML=`<p class="small" style="margin:0">Bài cô giao lặp lại hằng tuần. Bấm vào một bài để xem chi tiết, mở đúng phần cần học và tick khi làm xong; bài của những ngày đã qua vẫn tick bù được.</p><div id="mcS"></div>`;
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
  const rows=Object.keys(done||{}).filter(k=>/^\d{8}_/.test(k)&&L.isLog(done[k])).sort().reverse();
  if(!rows.length)return '<h3>Kết quả làm bài</h3><p class="small" style="margin:0">Chưa có kết quả nào. Khi em tick xong bài làm đề, web bắt em nhập số câu đúng và mức hiểu bài, kết quả hiện ở đây.</p>';
  const t0=Date.now()-14*864e5,agg={};
  rows.forEach(k=>{const v=done[k],x=itemOfKey(items,k);if(!x||v.at<t0)return;const sk=L.skill(x)||'?';const a=agg[sk]=agg[sk]||{s:0,t:0,u:0,un:0,b:0,bn:0,n:0};a.n++;if(v.t){a.s+=v.s;a.t+=v.t}if(v.u){a.u+=v.u;a.un++}if(v.b!=null){a.b+=v.b;a.bn++}});
  const SN={L:'Listening',R:'Reading',W:'Writing',S:'Speaking','?':'Khác'};const sum=Object.entries(agg).map(([sk,a])=>`<span class="pill">${SN[sk]||sk} · ${a.n} bài${a.t?` · đúng <b>${Math.round(a.s/a.t*100)}%</b>`:''}${a.un?` · tự thấy hiểu ~${Math.round(a.u/a.un)}%`:''}${a.bn?` · band TB <b>${(a.b/a.bn).toFixed(1)}</b>`:''}</span>`).join('');
  const stH=L.statsHTML?L.statsHTML(items,done,30):'';
  return `<h3>Kết quả làm bài</h3>${stH}${sum?`<div class="res-sum">${sum}</div><p class="small" style="margin:0">Tính trong 14 ngày gần nhất. Nếu % đúng cao hơn hẳn mức em tự thấy hiểu, có thể em đang đoán đúng nhiều.</p>`:''}
    <div style="overflow-x:auto"><table class="res-t"><thead><tr><th>Ngày</th><th>Bài</th><th>Kết quả</th></tr></thead><tbody>${rows.slice(0,30).map(k=>{const x=itemOfKey(items,k);return `<tr><td>${dateOfKey(k)}</td><td>${esc(x?x.task:'(bài đã xoá)')}</td><td>${esc(L.summary(done[k]))}</td></tr>`}).join('')}</tbody></table></div>`;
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
   <h3>Vườn nho của ${esc(GB.name||GB.email)}</h3><div id="gdT"></div>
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
      f.setDoc(f.doc(f.db,'assignments',GB.email),{email:GB.email,name:GB.name,teacher:mail(),items,done:GB.done,tmsg:GB.tmsg||'',updatedAt:f.serverTimestamp()},{merge:true})
       .then(()=>{GB.items=items;GB.msg='Đã lưu. Học sinh tải lại trang là thấy.';GB.list=null;renderGiao()})
       .catch(e=>{console.warn(e);GB.msg='Chưa lưu được. Kiểm tra Firestore Rules đã dán chưa.';renderGiao()})}
  };
  b.onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='gbE')gbOpen(e.target.value)};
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
