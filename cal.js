/* Mossy English · Lịch học kiểu Google Calendar cho bài cô giao.
   MossyCal.mount(el,{id,items,done,mode:'student'|'teacher',akey,feat,onTick,onChange}) */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DOW=['T2','T3','T4','T5','T6','T7','CN'];
const DOWL=['Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy','Chủ Nhật'];
const BYDAY=['MO','TU','WE','TH','FR','SA','SU'];
const CATS=[
  {k:'L',n:'Listening',c:'#2F6FC4',m:['#dictation','#nguon-listening','listening-basics.html']},
  {k:'R',n:'Reading',c:'#C8333A',m:['#reading']},
  {k:'W',n:'Writing',c:'#E8B21C',t:'#3A2A00',m:['#writing','#writing-test']},
  {k:'S',n:'Speaking',c:'#2E8B4E',m:['#speaking','#cham-speaking']},
  {k:'V',n:'Từ vựng',c:'#7B4A9E',m:['#hoc-tu-vung','#tu-vung','#nguon-tu-vung']},
  {k:'C',n:'Học với cô',c:'#8A7468',m:[]},
  {k:'O',n:'Việc khác',c:'#9A8A93',m:[]}];
const VIEWS=[['day','Ngày'],['week','Tuần'],['month','Tháng'],['agenda','Lịch biểu']];
const DURS=[15,30,45,60,90,120,150,180];
const H=48, TZ='Asia/Ho_Chi_Minh';
const p2=n=>String(n).padStart(2,'0');
const wd=d=>(d.getDay()+6)%7;
const dk=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const day0=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const monOf=d=>addD(day0(d),-wd(d));
const fromKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const mins=t=>{const m=/^(\d{1,2}):(\d{2})$/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
const hm=m=>p2(Math.floor(m/60)%24)+':'+p2(m%60);
function durOf(x){
  if(+x.dur>0)return +x.dur;
  const m=/(\d{1,2})[:h](\d{2})\s*[–—-]\s*(\d{1,2})[:h](\d{2})/.exec(x.note||''),s=mins(x.time);
  if(m){const a=+m[1]*60+ +m[2],b=+m[3]*60+ +m[4];if(b>a&&(s==null||Math.abs(a-s)<=60))return b-a}
  return 60;
}
const rng=x=>{const s=mins(x.time);return s==null?'Cả ngày':hm(s)+' – '+hm(Math.min(s+durOf(x),1439))};
const durTxt=m=>m<60?m+' phút':(m%60?Math.floor(m/60)+' giờ '+m%60+' phút':m/60+' giờ');
function catOf(x){
  const l=x.link||'';const c=CATS.find(c=>c.m.includes(l));if(c)return c;
  if(/youpass\.vn\/(practice|thi-thu)\/reading|dolenglish.*-reading/.test(l))return CATS[1];
  if(/dolenglish.*-listening|realieltsexams\.com\/san-pham\/listening\//.test(l))return CATS[0];
  if(/luyennoi\.com/.test(l))return CATS[3];
  if(/youpass\.vn\/(practice|thi-thu)\/listening/.test(l))return CATS[0];
  if(/^xemphim/.test(l))return CATS[0];
  if(/^rvocab/.test(l))return CATS[1];
  if(/^matxich/.test(l))return CATS[2];
  const t=(x.task||'')+' '+(x.note||'');
  if(/với cô|phụ đạo|giáo trình|buổi học/i.test(x.task||''))return CATS[5];
  if(/dictation|listen|nghe/i.test(t))return CATS[0];
  if(/reading|đọc/i.test(t))return CATS[1];
  if(/writing|viết|task ?[12]/i.test(t))return CATS[2];
  if(/speaking|nói|part ?[123]/i.test(t))return CATS[3];
  if(/từ vựng|vocab/i.test(t))return CATS[4];
  return CATS[6];
}
const uid=()=>Math.random().toString(36).slice(2,8);
const ST={};
let host=null;

function css(){
  if(document.getElementById('mcCss'))return;
  const s=document.createElement('style');s.id='mcCss';s.textContent=`
.mc{--mc-line:#E7DFE4;--mc-mute:#6E5C66;--mc-ink:#2E1F28;--mc-acc:#5A2348;--mc-bg:#FFFFFF;--mc-hov:#F6F0F3;--mc-now:#D0342C;
  container-type:inline-size;background:var(--mc-bg);border:1px solid var(--mc-line);border-radius:18px;color:var(--mc-ink);font:14px/1.4 var(--f-body,'Be Vietnam Pro',system-ui,sans-serif);overflow:hidden}
.mc button{font:inherit;color:inherit;cursor:pointer}
.mc-bar{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--mc-line);flex-wrap:wrap}
.mc-today{height:36px;padding:0 16px;border-radius:999px;border:1px solid var(--mc-line);background:#fff;font-weight:500}
.mc-today:hover,.mc-ic:hover{background:var(--mc-hov)}
.mc-ic{width:36px;height:36px;border-radius:50%;border:0;background:none;font-size:22px;line-height:1;display:grid;place-items:center;color:var(--mc-mute)}
.mc .mc-ttl{margin:0 auto 0 6px;font:500 20px/1.2 var(--f-head,'Lexend',sans-serif);color:var(--mc-ink)}
.mc-views{display:flex;border:1px solid var(--mc-line);border-radius:999px;overflow:hidden}
.mc-views button{height:34px;padding:0 13px;border:0;background:#fff;font-size:13px;color:var(--mc-mute)}
.mc-views button+button{border-left:1px solid var(--mc-line)}
.mc-views button[aria-pressed=true]{background:#F1E1F0;color:var(--mc-acc);font-weight:600}
.mc-gc{height:36px;padding:0 14px;border-radius:999px;border:0;background:var(--mc-acc);color:#FFFBF6!important;font-weight:500;display:inline-flex;align-items:center;gap:8px}
.mc-gc:hover{filter:brightness(1.12)}
.mc-gc svg{flex:none}
.mc-main{display:grid;grid-template-columns:232px minmax(0,1fr)}
.mc-side{border-right:1px solid var(--mc-line);padding:14px 12px;display:grid;gap:18px;align-content:start}
.mc-new{justify-self:start;height:46px;padding:0 20px 0 16px;border-radius:16px;border:0;background:#fff;box-shadow:0 1px 2px rgba(46,31,40,.2),0 2px 8px rgba(46,31,40,.12);font-weight:500;display:inline-flex;align-items:center;gap:10px}
.mc-new:hover{background:#FBF6F9;box-shadow:0 2px 4px rgba(46,31,40,.2),0 6px 14px rgba(46,31,40,.14)}
.mc-new b{font-size:26px;line-height:1;font-weight:300;color:var(--mc-acc)}
.mc-mini h5{display:flex;align-items:center;justify-content:space-between;margin:0 0 4px;font:500 14px var(--f-head,'Lexend',sans-serif)}
.mc-mini h5 span{display:flex}
.mc-mini h5 button{width:28px;height:28px;border:0;background:none;border-radius:50%;font-size:17px;color:var(--mc-mute)}
.mc-mini h5 button:hover{background:var(--mc-hov)}
.mc-mg7{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:11px}
.mc-mg7 span{color:var(--mc-mute);padding:3px 0}
.mc-mg7 button{width:28px;height:28px;margin:1px auto;border:0;border-radius:50%;background:none;font-size:11.5px;position:relative}
.mc-mg7 button:hover{background:var(--mc-hov)}
.mc-mg7 button.out{color:#B9AAB3}
.mc-mg7 button.inw{background:#F1E1F0;border-radius:0}
.mc-mg7 button.inw.w0{border-radius:14px 0 0 14px}.mc-mg7 button.inw.w6{border-radius:0 14px 14px 0}
.mc-mg7 button.td{background:var(--mc-acc);color:#fff;border-radius:50%}
.mc-mg7 button.has::after{content:"";position:absolute;left:50%;bottom:3px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--mc-mute)}
.mc-mg7 button.td.has::after{background:#fff}
.mc-flt h5,.mc-prog h5{margin:0 0 6px;font:500 14px var(--f-head,'Lexend',sans-serif)}
.mc-flt label{display:flex;align-items:center;gap:10px;padding:4px 6px;border-radius:8px;cursor:pointer;font-size:13.5px}
.mc-flt label:hover{background:var(--mc-hov)}
.mc .mc-flt input{appearance:none;width:18px;height:18px;border-radius:3px;border:2px solid var(--c);margin:0;display:grid;place-items:center;cursor:pointer}
.mc .mc-flt input:checked{background:var(--c)}
.mc .mc-flt input:checked::after{content:"";width:5px;height:10px;border:solid #fff;border-width:0 2px 2px 0;transform:translateY(-1px) rotate(45deg)}
.mc .mc-flt input:focus-visible{outline:2px solid var(--mc-acc);outline-offset:2px}
.mc-flt em{margin-left:auto;font-style:normal;color:var(--mc-mute);font-size:12px}
.mc-prog p{margin:0 0 6px;font-size:13px;color:var(--mc-mute)}
.mc-prog .bar{height:8px;border-radius:99px;background:#EFE7EC;overflow:hidden}
.mc-prog .bar i{display:block;height:100%;background:#66752A;border-radius:99px}
.mc-view{min-width:0}
.mc-grid{--minc:0px;overflow-x:auto}
.mc-row{display:grid;grid-template-columns:56px repeat(var(--cols),minmax(var(--minc),1fr));min-width:calc(56px + var(--cols) * var(--minc))}
.mc-dh{text-align:center;padding:8px 0 6px;display:grid;justify-items:center;gap:2px}
.mc-dh span{font-size:11px;font-weight:500;color:var(--mc-mute);letter-spacing:.3px}
.mc-dh button{width:44px;height:44px;border-radius:50%;border:0;background:none;font:400 24px/1 var(--f-head,'Lexend',sans-serif);color:var(--mc-ink)}
.mc-dh button:hover{background:var(--mc-hov)}
.mc-dh.td span{color:var(--mc-acc)}
.mc-dh.td button{background:var(--mc-acc);color:#fff}
.mc-dh.ps button{color:#8C7A85}
.mc-ad{border-left:1px solid var(--mc-line);border-bottom:1px solid var(--mc-line);padding:2px 3px;display:grid;gap:2px;align-content:start;min-height:26px}
.mc-gut{font-size:10px;color:var(--mc-mute);text-align:right;padding-right:8px}
.mc-adl{border-bottom:1px solid var(--mc-line);padding-top:6px}
.mc-scroll{max-height:min(600px,68vh);overflow-y:auto;border-top:1px solid var(--mc-line)}
.mc-body{position:relative}
.mc-hrs{position:relative}
.mc-hrs span{position:absolute;right:8px;transform:translateY(-50%);font-size:10px;color:var(--mc-mute)}
.mc-col{position:relative;border-left:1px solid var(--mc-line);background:repeating-linear-gradient(to bottom,transparent 0,transparent ${H-1}px,var(--mc-line) ${H-1}px,var(--mc-line) ${H}px)}
.mc-col.td{background-color:#FDFAFC}
.mc-t .mc-col{cursor:cell}
.mc-ev{position:absolute;margin:0 2px;padding:3px 7px;border-radius:6px;border:1px solid #fff;background:var(--c);color:var(--tc,#fff)!important;text-align:left;overflow:hidden;display:block;font-size:12px;line-height:1.3;box-sizing:border-box}
.mc-ev b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mc-ev span{display:block;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mc-ev.sh b,.mc-ev.sh span{display:inline}
.mc-ev:hover{box-shadow:0 2px 6px rgba(46,31,40,.3);z-index:3}
.mc-ev:focus-visible,.mc-ch:focus-visible,.mc-agr button:focus-visible{outline:2px solid var(--mc-ink);outline-offset:1px;z-index:4}
.mc-ev.dn,.mc-ch.dn{opacity:.55}
.mc-ev.dn b,.mc-ch.dn .tt,.mc-agr.dn .tt{text-decoration:line-through}
.mc-ev.ps:not(.dn){background:color-mix(in srgb,var(--c) 70%,#fff)}
.mc-now{position:absolute;left:-1px;right:0;height:2px;background:var(--mc-now);z-index:5;pointer-events:none}
.mc-now::before{content:"";position:absolute;left:-6px;top:-5px;width:12px;height:12px;border-radius:50%;background:var(--mc-now)}
.mc-ch{display:flex;align-items:center;gap:6px;width:100%;border:0;background:none;padding:1px 6px;border-radius:5px;font-size:12px;text-align:left;white-space:nowrap;overflow:hidden}
.mc-ch:hover{background:var(--mc-hov)}
.mc-ch i{flex:none;width:8px;height:8px;border-radius:50%;background:var(--c)}
.mc-ch .tt{overflow:hidden;text-overflow:ellipsis}
.mc-ch .tm{color:var(--mc-mute);flex:none}
.mc-ch.ad{background:var(--c);color:var(--tc,#fff);border-radius:5px}
.mc-ch.ad:hover{filter:brightness(1.1);background:var(--c)}
.mc-ch.ad.ps:not(.dn){background:color-mix(in srgb,var(--c) 70%,#fff)}
.mc-mh{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-bottom:1px solid var(--mc-line)}
.mc-mh span{text-align:center;font-size:11px;font-weight:500;color:var(--mc-mute);padding:8px 0 4px}
.mc-mgr{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-auto-rows:minmax(112px,auto)}
.mc-mc{border-right:1px solid var(--mc-line);border-bottom:1px solid var(--mc-line);padding:4px 3px 6px;display:grid;gap:1px;align-content:start;min-width:0}
.mc-mc:nth-child(7n){border-right:0}
.mc-t .mc-mc{cursor:cell}
.mc-mc .dn0{justify-self:center;width:26px;height:26px;border-radius:50%;border:0;background:none;font-size:12px;font-weight:500;margin-bottom:2px}
.mc-mc .dn0:hover{background:var(--mc-hov)}
.mc-mc.out .dn0{color:#B9AAB3}
.mc-mc.td .dn0{background:var(--mc-acc);color:#fff}
.mc-more{border:0;background:none;text-align:left;font-size:12px;font-weight:600;padding:1px 6px;border-radius:5px;color:var(--mc-mute)}
.mc-more:hover{background:var(--mc-hov)}
.mc-ag{padding:6px 0}
.mc-agd{display:grid;grid-template-columns:110px minmax(0,1fr);gap:8px;padding:8px 14px;border-bottom:1px solid var(--mc-line)}
.mc-agl{display:flex;align-items:flex-start;gap:8px}
.mc-agl b{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font:400 20px var(--f-head,'Lexend',sans-serif)}
.mc-agl span{font-size:11px;color:var(--mc-mute);padding-top:9px;text-transform:uppercase;letter-spacing:.3px}
.mc-agd.td .mc-agl b{background:var(--mc-acc);color:#fff}
.mc-agd.td .mc-agl span{color:var(--mc-acc)}
.mc-agi{display:grid;gap:2px}
.mc-agr{display:grid;grid-template-columns:22px 118px 10px minmax(0,1fr);gap:8px;align-items:center;padding:6px 8px;border-radius:8px}
.mc-agr:hover{background:var(--mc-hov)}
.mc .mc-agr input{width:18px;height:18px;accent-color:#66752A;margin:0;cursor:pointer}
.mc .mc-agr input:disabled{cursor:not-allowed;opacity:.45}
.mc-agr .tm{font-size:13px;color:var(--mc-mute)}
.mc-agr i{width:10px;height:10px;border-radius:50%;background:var(--c)}
.mc-agr button{border:0;background:none;text-align:left;padding:0;font-size:14px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mc-agr.dn{opacity:.6}
.mc-empty{padding:40px 16px;text-align:center;color:var(--mc-mute)}
@container (max-width:860px){.mc-main{grid-template-columns:minmax(0,1fr)}.mc-side{border-right:0;border-bottom:1px solid var(--mc-line);display:flex;flex-wrap:wrap;gap:10px 28px;align-items:center;padding:12px 14px}.mc-side .mc-mini{display:none}.mc-new{height:40px}.mc-prog{flex:1 1 220px}.mc-flt{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:2px 4px}.mc-flt h5{margin:0 6px 0 0}.mc .mc-flt label{padding:3px 8px}.mc-flt em{margin-left:2px}.mc .mc-ttl{font-size:17px}}
@container (max-width:560px){.mc-bar{gap:6px;padding:8px 10px}.mc .mc-ttl{order:-1;flex:1 0 100%;margin:0 0 2px}.mc-views{order:5}.mc-views button{padding:0 9px}.mc-gc{order:6}.mc-grid{--minc:84px}.mc-mgr{grid-auto-rows:minmax(78px,auto)}.mc-mc .mc-ch .tm{display:none}.mc-agd{grid-template-columns:64px minmax(0,1fr);padding:8px}.mc-agl{flex-direction:column;gap:0}.mc-agl span{padding:0}.mc-agr{grid-template-columns:22px minmax(0,1fr) 10px;grid-template-areas:"c t d" "c m m"}.mc-agr input{grid-area:c}.mc-agr .tm{grid-area:m;font-size:12px}.mc-agr i{grid-area:d}.mc-agr button{grid-area:t}.mc-side{display:none}}
.mc-host{position:fixed;inset:0;z-index:9999;pointer-events:none}
.mc-host.modal{pointer-events:auto;background:rgba(46,31,40,.32);display:grid;place-items:center;padding:16px}
.mc-pop{position:fixed;pointer-events:auto;width:min(420px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;background:#fff;color:#2E1F28;border-radius:14px;box-shadow:0 12px 28px rgba(46,31,40,.28),0 2px 6px rgba(46,31,40,.18);padding:8px 8px 16px;font:14px/1.45 var(--f-body,'Be Vietnam Pro',system-ui,sans-serif)}
.mc-host.modal .mc-pop{position:relative;width:min(560px,100%)}
.mc-pop button{font:inherit;cursor:pointer}
.mc-ptop{display:flex;justify-content:flex-end;gap:2px}
.mc-ptop button{width:36px;height:36px;border-radius:50%;border:0;background:none;color:#6E5C66;font-size:16px}
.mc-ptop button:hover{background:#F6F0F3}
.mc-pr{display:grid;grid-template-columns:40px minmax(0,1fr);gap:4px 6px;align-items:start;padding:5px 12px 5px 4px}
.mc-pr>.ic{display:grid;place-items:center;height:24px;color:#6E5C66}
.mc-sq{width:14px;height:14px;border-radius:4px;background:var(--c)}
.mc-pop h4{margin:0;font:400 21px/1.3 var(--f-head,'Lexend',sans-serif)}
.mc-pop h4.dn{text-decoration:line-through;color:#6E5C66}
.mc-host .mc-pop p,.mc-host .mc-pop h4,.mc .mc-mini h5,.mc .mc-flt h5,.mc .mc-prog h5.mc-host .mc-pop p{margin:0;max-width:none}
.mc-pop .mc-sub{color:#6E5C66;font-size:13px}
.mc-pop a{color:#5A2348;font-weight:500}
.mc-chk{display:flex;align-items:center;gap:10px;margin:8px 12px 0 44px;padding:9px 14px;border-radius:999px;background:#EFF2C8;color:#3B4210;font-weight:600;cursor:pointer;width:max-content;max-width:calc(100% - 56px)}
.mc-chk input{width:18px;height:18px;margin:0;accent-color:#66752A}
.mc-chk.off{background:#F3EEF1;color:#6E5C66;font-weight:500;cursor:not-allowed}
.mc-gl{display:inline-flex;align-items:center;gap:8px;margin:12px 12px 0 44px;font-size:13.5px}
.mc-f{display:grid;gap:8px;padding:0 12px 0 16px}
.mc-f input,.mc-f select{height:38px;border:1px solid #E6DAE2;border-radius:10px;padding:0 10px;font:inherit;background:#fff;color:#2E1F28;min-width:0}
.mc-f input.big{height:auto;border:0;border-bottom:2px solid #E6DAE2;border-radius:0;font:400 21px var(--f-head,'Lexend',sans-serif);padding:4px 2px}
.mc-f input.big:focus{outline:0;border-bottom-color:#5A2348}
.mc-f input:focus-visible,.mc-f select:focus-visible{outline:2px solid #5A2348;outline-offset:1px}
.mc-f .lk{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px}
.mc-f .lk button{height:38px;padding:0 14px;border-radius:10px;border:1px solid #E6DAE2;background:#F1E1F0;color:#5A2348;font-weight:600}
.mc-f .lk button:hover{background:#E9D2E8}
.mc-f .r{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.mc-f label{display:grid;gap:3px;font-size:12px;color:#6E5C66}
.mc-f .act{display:flex;justify-content:flex-end;gap:8px;margin-top:6px}
.mc-f .act button{height:36px;padding:0 18px;border-radius:999px;border:1px solid #E6DAE2;background:#fff}
.mc-f .act .pri{background:#5A2348;border-color:#5A2348;color:#fff}
.mc-f .act .del{margin-right:auto;color:#9B3474}
.mc-f .st{font-size:13px;color:#6E5C66;margin:0}
.mc-gcp{padding:0 16px;display:grid;gap:12px}
.mc-gcp h4{font-size:19px}
.mc-gcp ol{margin:0;padding:0;list-style:none;display:grid;gap:4px;max-height:300px;overflow:auto}
.mc-gcp li{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 8px;border-radius:8px}
.mc-gcp li:hover{background:#F6F0F3}
.mc-gcp li i{width:10px;height:10px;border-radius:50%;background:var(--c)}
.mc-gcp li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mc-gcp li small{color:#6E5C66}
.mc-gcp li a{font-size:13px;white-space:nowrap;text-decoration:none;border:1px solid #E6DAE2;border-radius:999px;padding:5px 12px}
.mc-gcp li a:hover{background:#F1E1F0}
.mc-gcp .dl{justify-self:start;height:38px;padding:0 16px;border-radius:999px;border:0;background:#5A2348;color:#fff;font-weight:500}
.mc-gcp .note{font-size:13px;color:#6E5C66;background:#F6F0EC;border-radius:10px;padding:10px 12px}
@media (prefers-reduced-motion:no-preference){.mc-pop{animation:mcIn .14s ease-out}@keyframes mcIn{from{opacity:0;transform:scale(.97)}}}
`;document.head.appendChild(s);
}

const GCAL_ICON='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 13v5M9.5 15.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

function st(id){return ST[id]||(ST[id]={view:null,cur:day0(new Date()),mini:null,hide:{},pop:null,scroll:null})}
const absUrl=l=>{try{return new URL(l,location.href).href}catch(e){return l}};
const nextOn=x=>{if(x.wk)return addD(fromKey(x.wk),x.day);const t=day0(new Date());return addD(t,(x.day-wd(t)+7)%7)};
const ymd=d=>d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate());
function detailsOf(x,o){
  const a=[];if(x.note)a.push(x.note);
  if(x.link)a.push('Mở '+(o.feat[x.link]||'bài')+' trên Mossy English: '+absUrl(x.link));
  a.push('Tick hoàn thành tại: '+absUrl('./#tong-quan'));
  return a.join('\n');
}
function gcalUrl(x,o){
  const d=nextOn(x),s=mins(x.time);let dates;
  if(s==null)dates=ymd(d)+'/'+ymd(addD(d,1));
  else{const e=Math.min(s+durOf(x),1439);dates=ymd(d)+'T'+p2(Math.floor(s/60))+p2(s%60)+'00/'+ymd(d)+'T'+p2(Math.floor(e/60))+p2(e%60)+'00'}
  const q=new URLSearchParams({action:'TEMPLATE',text:'Mossy · '+(x.task||'Bài cô giao'),dates,ctz:TZ,details:detailsOf(x,o)});if(!x.wk)q.set('recur','RRULE:FREQ=WEEKLY;BYDAY='+BYDAY[x.day]);
  return 'https://calendar.google.com/calendar/render?'+q.toString();
}
function icsEsc(s){return String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n')}
function fold(line){
  const enc=new TextEncoder();if(enc.encode(line).length<=74)return line;
  const out=[];let cur='',n=0;
  for(const ch of line){const b=enc.encode(ch).length;if(n+b>(out.length?73:74)){out.push(cur);cur='';n=0}cur+=ch;n+=b}
  out.push(cur);return out.join('\r\n ');
}
function icsOf(items,o,name){
  const now=new Date(),stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mossy English//Lich hoc//VI','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+icsEsc(name),'X-WR-TIMEZONE:'+TZ,
    'BEGIN:VTIMEZONE','TZID:'+TZ,'BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:+0700','TZOFFSETTO:+0700','TZNAME:+07','END:STANDARD','END:VTIMEZONE'];
  items.forEach(x=>{const d=nextOn(x),s=mins(x.time);
    L.push('BEGIN:VEVENT','UID:'+x.id+'-'+BYDAY[x.day]+(x.wk?'-'+x.wk:'')+'@mossy-english','DTSTAMP:'+stamp);
    if(s==null)L.push('DTSTART;VALUE=DATE:'+ymd(d),'DTEND;VALUE=DATE:'+ymd(addD(d,1)));
    else{const e=Math.min(s+durOf(x),1439);L.push('DTSTART;TZID='+TZ+':'+ymd(d)+'T'+p2(Math.floor(s/60))+p2(s%60)+'00','DTEND;TZID='+TZ+':'+ymd(d)+'T'+p2(Math.floor(e/60))+p2(e%60)+'00')}
    if(!x.wk)L.push('RRULE:FREQ=WEEKLY;BYDAY='+BYDAY[x.day]);L.push('SUMMARY:'+icsEsc('Mossy · '+(x.task||'Bài cô giao')),'DESCRIPTION:'+icsEsc(detailsOf(x,o)));
    if(x.link)L.push('URL:'+absUrl(x.link));
    L.push('END:VEVENT')});
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n')+'\r\n';
}

function mount(el,o){
  css();o.feat=o.feat||{};
  const S=st(o.id);S.o=o;S.el=el;
  if(!S.view){let v=null;try{v=localStorage.getItem('mossy.cal.view.'+o.mode)}catch(e){}S.view=v||(el.clientWidth&&el.clientWidth<560?'agenda':'week')}
  draw(S);
  if(S.pop)reopen(S);
}
const shown=(S,x)=>!S.hide[catOf(x).k];
const onDay=(S,d)=>S.o.items.filter(x=>x.day===wd(d)&&(!x.wk||x.wk===dk(monOf(d)))&&shown(S,x)).sort((a,b)=>(mins(a.time)??-1)-(mins(b.time)??-1));
const isDone=(S,d,x)=>!!(S.o.done||{})[S.o.akey(d,x.id)];
function title(S){
  const c=S.cur;
  if(S.view==='day')return c.getDate()+' tháng '+(c.getMonth()+1)+', '+c.getFullYear();
  if(S.view==='week'){const a=monOf(c),b=addD(a,6);
    if(a.getMonth()===b.getMonth())return 'Tháng '+(a.getMonth()+1)+', '+a.getFullYear();
    return 'Th '+(a.getMonth()+1)+(a.getFullYear()!==b.getFullYear()?' '+a.getFullYear():'')+' – Th '+(b.getMonth()+1)+', '+b.getFullYear()}
  if(S.view==='agenda'){const b=addD(c,13);return c.getDate()+'/'+(c.getMonth()+1)+' – '+b.getDate()+'/'+(b.getMonth()+1)+', '+b.getFullYear()}
  return 'Tháng '+(c.getMonth()+1)+', '+c.getFullYear();
}
function draw(S){
  const o=S.o,el=S.el,T=o.mode==='teacher';
  const sc=el.querySelector('.mc-scroll');if(sc)S.scroll=sc.scrollTop;
  el.innerHTML=`<div class="mc${T?' mc-t':''}">
   <div class="mc-bar">
     <button type="button" class="mc-today" data-nav="0">Hôm nay</button>
     <button type="button" class="mc-ic" data-nav="-1" aria-label="Lùi lại">‹</button><button type="button" class="mc-ic" data-nav="1" aria-label="Tới trước">›</button>
     <h3 class="mc-ttl" aria-live="polite">${esc(title(S))}</h3>
     <div class="mc-views" role="group" aria-label="Kiểu xem">${VIEWS.map(([k,n])=>`<button type="button" data-view="${k}" aria-pressed="${S.view===k}">${n}</button>`).join('')}</div>
     ${T?'':`<button type="button" class="mc-gc" data-gc>${GCAL_ICON}Thêm vào Google Calendar</button>`}
   </div>
   <div class="mc-main"><aside class="mc-side">${side(S)}</aside><div class="mc-view">${S.view==='month'?month(S):S.view==='agenda'?agenda(S):grid(S)}</div></div></div>`;
  const s2=el.querySelector('.mc-scroll');
  if(s2){if(S.scroll!=null)s2.scrollTop=S.scroll;else{const ts=o.items.map(x=>mins(x.time)).filter(v=>v!=null);s2.scrollTop=Math.max(0,((ts.length?Math.min(...ts):480)-60)/60*H)}}
  bind(S);
}
function side(S){
  const o=S.o,T=o.mode==='teacher',m=S.mini||new Date(S.cur.getFullYear(),S.cur.getMonth(),1);
  const first=monOf(m),td=dk(new Date()),wk=monOf(S.cur);
  let cells='';for(let i=0;i<42;i++){const d=addD(first,i),k=dk(d),inw=S.view==='week'&&d>=wk&&d<addD(wk,7);
    cells+=`<button type="button" data-goday="${k}" class="${d.getMonth()!==m.getMonth()?'out':''}${k===td?' td':''}${inw?' inw w'+wd(d):''}${o.items.some(x=>x.day===wd(d)&&(!x.wk||x.wk===dk(monOf(d))))?' has':''}" aria-label="${d.getDate()}/${d.getMonth()+1}">${d.getDate()}</button>`}
  const shownWeek=o.items.filter(x=>!x.wk||x.wk===dk(wk));
  const cnt=k=>shownWeek.filter(x=>catOf(x).k===k).length;
  const mon=monOf(new Date()),tdy=day0(new Date()),thisWeek=o.items.filter(x=>!x.wk||x.wk===dk(mon));let tot=0,dn=0;
  for(let i=0;i<7;i++){const d=addD(mon,i);if(d>tdy)break;thisWeek.filter(x=>x.day===i).forEach(x=>{tot++;if(isDone(S,d,x))dn++})}
  const all=thisWeek.length;
  return `${T?`<button type="button" class="mc-new" data-new><b>+</b>Tạo bài</button>`:''}
   <div class="mc-mini"><h5>${'Tháng '+(m.getMonth()+1)+', '+m.getFullYear()}<span><button type="button" data-mini="-1" aria-label="Tháng trước">‹</button><button type="button" data-mini="1" aria-label="Tháng sau">›</button></span></h5>
     <div class="mc-mg7">${DOW.map(d=>`<span>${d}</span>`).join('')}${cells}</div></div>
   <div class="mc-prog"><h5>Tuần này</h5><p>${tot?`${T?'Em đã xong':'Đã xong'} ${dn}/${tot} bài tính đến hôm nay`:'Chưa tới bài nào trong tuần'}${all>tot?` · còn ${all-tot} bài các ngày tới`:''}</p><div class="bar"><i style="width:${tot?Math.round(dn/tot*100):0}%"></i></div></div>
   <div class="mc-flt"><h5>Kỹ năng</h5>${CATS.filter(c=>cnt(c.k)).map(c=>`<label style="--c:${c.c}"><input type="checkbox" data-cat="${c.k}" ${S.hide[c.k]?'':'checked'}>${c.n}<em>${cnt(c.k)}</em></label>`).join('')||'<p class="small" style="margin:0;color:#6E5C66">Chưa có bài.</p>'}</div>`;
}
function layout(list){
  const ev=list.map(x=>{const s=mins(x.time);return{x,s,e:s+Math.max(durOf(x),25)}}).sort((a,b)=>a.s-b.s||b.e-a.e);
  const groups=[];let cur=[],end=-1;
  ev.forEach(e=>{if(cur.length&&e.s>=end){groups.push(cur);cur=[];end=-1}cur.push(e);end=Math.max(end,e.e)});
  if(cur.length)groups.push(cur);
  groups.forEach(g=>{const cols=[];g.forEach(e=>{let i=cols.findIndex(c=>c<=e.s);if(i<0){i=cols.length;cols.push(0)}cols[i]=e.e;e.col=i});g.forEach(e=>e.n=cols.length)});
  return ev;
}
function evBtn(S,d,e){
  const x=e.x,c=catOf(x),dn=isDone(S,d,x),ps=d<day0(new Date()),ht=Math.max(durOf(x),25)/60*H-2,short=ht<40;
  return `<button type="button" class="mc-ev${dn?' dn':''}${ps?' ps':''}${short?' sh':''}" data-ev="${esc(x.id)}" data-date="${dk(d)}" style="--c:${c.c};--tc:${c.t||'#fff'};top:${e.s/60*H}px;height:${ht}px;left:calc(${e.col}/${e.n}*100%);width:calc(100%/${e.n} - 4px)" aria-label="${esc((x.task||'Bài')+', '+rng(x)+(dn?', đã xong':''))}"><b>${dn?'✓ ':''}${esc(x.task||'(chưa đặt tên)')}</b>${short?', ':''}<span>${rng(x)}</span></button>`;
}
function chip(S,d,x,ad){
  const c=catOf(x),dn=isDone(S,d,x),s=mins(x.time),ps=d<day0(new Date());
  return `<button type="button" class="mc-ch${ad?' ad':''}${dn?' dn':''}${ps?' ps':''}" data-ev="${esc(x.id)}" data-date="${dk(d)}" style="--c:${c.c};--tc:${c.t||'#fff'}">${ad?'':'<i></i>'}${!ad&&s!=null?`<span class="tm">${hm(s)}</span>`:''}<span class="tt">${dn?'✓ ':''}${esc(x.task||'(chưa đặt tên)')}</span></button>`;
}
function grid(S){
  const n=S.view==='day'?1:7,start=S.view==='day'?day0(S.cur):monOf(S.cur),days=[...Array(n)].map((_,i)=>addD(start,i));
  const now=new Date(),td=dk(now),t0=day0(now),T=S.o.mode==='teacher';
  const anyAd=days.some(d=>onDay(S,d).some(x=>mins(x.time)==null));
  let hrs='';for(let h=1;h<24;h++)hrs+=`<span style="top:${h*H}px">${p2(h)}:00</span>`;
  return `<div class="mc-grid" style="--cols:${n}">
    <div class="mc-row">${'<div></div>'+days.map(d=>`<div class="mc-dh${dk(d)===td?' td':''}${d<t0?' ps':''}"><span>${n===1?DOWL[wd(d)].toUpperCase():DOW[wd(d)]}</span><button type="button" data-goday="${dk(d)}" data-forceday aria-label="Xem ngày ${d.getDate()}/${d.getMonth()+1}">${d.getDate()}</button></div>`).join('')}</div>
    ${anyAd||T?`<div class="mc-row"><div class="mc-gut mc-adl">Cả ngày</div>${days.map(d=>`<div class="mc-ad" data-adday="${dk(d)}">${onDay(S,d).filter(x=>mins(x.time)==null).map(x=>chip(S,d,x,true)).join('')}</div>`).join('')}</div>`:''}
    <div class="mc-scroll"><div class="mc-row mc-body" style="height:${24*H}px"><div class="mc-hrs">${hrs}</div>
      ${days.map(d=>{const L=layout(onDay(S,d).filter(x=>mins(x.time)!=null));const isT=dk(d)===td;
        return `<div class="mc-col${isT?' td':''}" data-colday="${dk(d)}">${L.map(e=>evBtn(S,d,e)).join('')}${isT?`<div class="mc-now" style="top:${(now.getHours()*60+now.getMinutes())/60*H}px"></div>`:''}</div>`}).join('')}
    </div></div></div>`;
}
function month(S){
  const c=S.cur,first=monOf(new Date(c.getFullYear(),c.getMonth(),1)),last=new Date(c.getFullYear(),c.getMonth()+1,0);
  const weeks=Math.ceil((wd(last)+1+Math.round((last-first)/864e5))/7),td=dk(new Date());
  let cells='';
  for(let i=0;i<weeks*7;i++){const d=addD(first,i),L=onDay(S,d),max=3,more=L.length>max?L.length-max+1:0,sh=more?L.slice(0,max-1):L;
    cells+=`<div class="mc-mc${d.getMonth()!==c.getMonth()?' out':''}${dk(d)===td?' td':''}" data-mday="${dk(d)}"><button type="button" class="dn0" data-goday="${dk(d)}" data-forceday aria-label="Xem ngày ${d.getDate()}/${d.getMonth()+1}">${d.getDate()===1?d.getDate()+'/'+(d.getMonth()+1):d.getDate()}</button>${sh.map(x=>chip(S,d,x,mins(x.time)==null)).join('')}${more?`<button type="button" class="mc-more" data-goday="${dk(d)}" data-forceday>+${more} bài nữa</button>`:''}</div>`}
  return `<div class="mc-mh">${DOW.map(d=>`<span>${d}</span>`).join('')}</div><div class="mc-mgr">${cells}</div>`;
}
function agenda(S){
  const o=S.o,T=o.mode==='teacher',t0=day0(new Date()),td=dk(t0);let h='';
  for(let i=0;i<14;i++){const d=addD(day0(S.cur),i),L=onDay(S,d);if(!L.length)continue;const fut=d>t0;
    h+=`<div class="mc-agd${dk(d)===td?' td':''}"><div class="mc-agl"><b>${d.getDate()}</b><span>${DOW[wd(d)]}, th ${d.getMonth()+1}</span></div><div class="mc-agi">${L.map(x=>{const dn=isDone(S,d,x),k=o.akey(d,x.id);
      return `<div class="mc-agr${dn?' dn':''}" style="--c:${catOf(x).c}">${T?`<span aria-hidden="true">${dn?'✓':''}</span>`:`<input type="checkbox" data-tick="${esc(k)}" ${dn?'checked':''} ${fut?'disabled title="Tới ngày mới tick được"':''} aria-label="Đã xong: ${esc(x.task)}">`}<span class="tm">${rng(x)}</span><i></i><button type="button" data-ev="${esc(x.id)}" data-date="${dk(d)}"><span class="tt">${esc(x.task||'(chưa đặt tên)')}</span></button></div>`}).join('')}</div></div>`}
  return `<div class="mc-ag">${h||`<p class="mc-empty">${o.items.length?'Hai tuần này không có bài nào khớp bộ lọc.':T?'Chưa có bài. Bấm "Tạo bài" hoặc bấm vào một ô trên lịch tuần.':'Cô chưa giao bài nào.'}</p>`}</div>`;
}
function go(S,dir){
  const c=S.cur;
  if(dir===0)S.cur=day0(new Date());
  else if(S.view==='day')S.cur=addD(c,dir);
  else if(S.view==='week')S.cur=addD(c,7*dir);
  else if(S.view==='agenda')S.cur=addD(c,7*dir);
  else S.cur=new Date(c.getFullYear(),c.getMonth()+dir,1);
  S.mini=null;S.scroll=S.view==='week'||S.view==='day'?S.scroll:null;
}
function bind(S){
  const el=S.el,o=S.o,T=o.mode==='teacher';
  el.onclick=e=>{
    const t=e.target;
    const nv=t.closest('[data-nav]');if(nv){go(S,+nv.dataset.nav);draw(S);return}
    const vw=t.closest('[data-view]');if(vw){S.view=vw.dataset.view;try{localStorage.setItem('mossy.cal.view.'+o.mode,S.view)}catch(_){ }S.scroll=null;draw(S);return}
    const mn=t.closest('[data-mini]');if(mn){const m=S.mini||new Date(S.cur.getFullYear(),S.cur.getMonth(),1);S.mini=new Date(m.getFullYear(),m.getMonth()+ +mn.dataset.mini,1);draw(S);return}
    const gd=t.closest('[data-goday]');if(gd){S.cur=fromKey(gd.dataset.goday);if(gd.hasAttribute('data-forceday'))S.view='day';else if(S.view==='month'||S.view==='agenda'){}S.mini=null;S.scroll=null;draw(S);return}
    if(t.closest('[data-gc]')){gcPanel(S);return}
    if(t.closest('[data-new]')){const d=day0(new Date());openEdit(S,{id:uid(),day:wd(d),time:'',dur:60,task:'',link:'',note:'',_new:1},dk(d),null);return}
    const ev=t.closest('[data-ev]');if(ev){S.pop={id:ev.dataset.ev,date:ev.dataset.date};openPop(S,ev);return}
    if(!T)return;
    const col=t.closest('[data-colday]');if(col&&t===col){const r=col.getBoundingClientRect(),m=Math.max(0,Math.min(23*60+30,Math.floor((e.clientY-r.top)/H*2)*30)),d=fromKey(col.dataset.colday);
      openEdit(S,{id:uid(),day:wd(d),time:hm(m),dur:60,task:'',link:'',note:'',_new:1},col.dataset.colday,{x:e.clientX,y:e.clientY});return}
    const ad=t.closest('[data-adday]')||t.closest('[data-mday]');if(ad&&(t===ad)){const k=ad.dataset.adday||ad.dataset.mday,d=fromKey(k);
      openEdit(S,{id:uid(),day:wd(d),time:'',dur:60,task:'',link:'',note:'',_new:1},k,{x:e.clientX,y:e.clientY});return}
  };
  el.onchange=e=>{
    const c=e.target.closest('[data-cat]');if(c){S.hide[c.dataset.cat]=!c.checked;draw(S);return}
    const k=e.target.closest('[data-tick]');if(k&&o.onTick)o.onTick(k.dataset.tick,k.checked);
  };
}
/* ---------- popover ---------- */
function hostEl(modal){
  if(!host){host=document.createElement('div');host.className='mc-host';document.body.appendChild(host);
    document.addEventListener('mousedown',e=>{if(host.firstChild&&!host.classList.contains('modal')&&!e.target.closest('.mc-pop')&&!e.target.closest('[data-ev]'))closePop()},true);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&host.firstChild)closePop()});
    host.addEventListener('mousedown',e=>{if(e.target===host)closePop()})}
  host.classList.toggle('modal',!!modal);return host;
}
let popOwner=null,popReturn=null;
function closePop(){if(!host)return;host.innerHTML='';host.classList.remove('modal');if(popOwner)popOwner.pop=null;const r=popReturn;popOwner=popReturn=null;if(r&&document.contains(r))r.focus()}
function place(pop,anchor,pt){
  const vw=innerWidth,vh=innerHeight,w=pop.offsetWidth,h=pop.offsetHeight;let x,y;
  if(vw<560){pop.style.left=Math.max(12,(vw-w)/2)+'px';pop.style.top=Math.max(12,vh-h-12)+'px';return}
  if(anchor){const r=anchor.getBoundingClientRect();x=r.right+8;if(x+w>vw-12)x=r.left-w-8;if(x<12)x=Math.min(vw-w-12,Math.max(12,r.left));y=r.top}
  else if(pt){x=pt.x+12;if(x+w>vw-12)x=pt.x-w-12;y=pt.y-40}
  else{x=(vw-w)/2;y=(vh-h)/2}
  y=Math.max(12,Math.min(y,vh-h-12));x=Math.max(12,Math.min(x,vw-w-12));
  pop.style.left=x+'px';pop.style.top=y+'px';
}
function reopen(S){const a=S.el.querySelector(`[data-ev="${CSS.escape(S.pop.id)}"][data-date="${S.pop.date}"]`);openPop(S,a)}
function openPop(S,anchor){
  const o=S.o,x=o.items.find(i=>i.id===S.pop.id);if(!x){closePop();return}
  if(o.mode==='teacher'){openEdit(S,x,S.pop.date,null,anchor);return}
  const d=fromKey(S.pop.date),c=catOf(x),k=o.akey(d,x.id),dn=!!(o.done||{})[k],fut=d>day0(new Date());
  const h=hostEl(false);popOwner=S;popReturn=anchor||popReturn;
  h.innerHTML=`<div class="mc-pop" role="dialog" aria-label="${esc(x.task||'Bài cô giao')}" style="--c:${c.c}">
    <div class="mc-ptop"><button type="button" data-close aria-label="Đóng">✕</button></div>
    <div class="mc-pr"><span class="ic"><i class="mc-sq"></i></span><div><h4 class="${dn?'dn':''}">${esc(x.task||'(chưa đặt tên)')}</h4><p class="mc-sub">${DOWL[wd(d)]}, ${d.getDate()} tháng ${d.getMonth()+1} · ${rng(x)}</p><p class="mc-sub">${x.wk?'Bài chỉ giao trong tuần này':'Lặp lại hằng tuần vào '+DOWL[x.day]}</p></div></div>
    ${x.note?`<div class="mc-pr"><span class="ic" aria-hidden="true">≡</span><p>${esc(x.note)}</p></div>`:''}
    ${x.link?`<div class="mc-pr"><span class="ic" aria-hidden="true">↗</span><p><a href="${esc(x.link)}" data-closego${/^https:/.test(x.link)?' target="_blank" rel="noopener"':''}>${o.featName?esc(o.featName(x.link)):'Mở '+esc(o.feat[x.link]||'bài học')}</a></p></div>`:''}
    <div class="mc-pr"><span class="ic"><i class="mc-sq"></i></span><p class="mc-sub">${c.n}</p></div>
    <label class="mc-chk${fut?' off':''}"><input type="checkbox" data-tick="${esc(k)}" ${dn?'checked':''} ${fut?'disabled':''}>${fut?'Tới ngày mới tick được':dn?'Đã xong':'Đánh dấu đã xong'}</label>
    ${dn&&!fut&&o.onEdit?`<button type="button" class="mc-gl" data-edit-result>Sửa kết quả / ghi chú</button>`:''}
    <a class="mc-gl" href="${esc(gcalUrl(x,o))}" target="_blank" rel="noopener">${GCAL_ICON}Thêm bài này vào Google Calendar</a>
  </div>`;
  const pop=h.firstChild;place(pop,anchor,null);
  pop.onclick=e=>{if(e.target.closest('[data-close]'))closePop();else if(e.target.closest('[data-closego]'))closePop();else if(e.target.closest('[data-edit-result]')){closePop();o.onEdit(k)}};
  pop.onchange=e=>{const t=e.target.closest('[data-tick]');if(t&&o.onTick)o.onTick(t.dataset.tick,t.checked)};
  const f=pop.querySelector('[data-tick]:not(:disabled)')||pop.querySelector('[data-close]');f&&f.focus({preventScroll:true});
}
function openEdit(S,x0,dateKey,pt,anchor){
  const o=S.o,x=Object.assign({},x0),d=fromKey(dateKey),k=o.akey(d,x.id),dn=!!(o.done||{})[k],fut=d>day0(new Date());
  const h=hostEl(false);popOwner=S;popReturn=anchor||document.activeElement;S.pop=x._new?null:{id:x.id,date:dateKey};
  const feats=Object.entries(o.feat);if(x.link&&!o.feat[x.link])feats.push([x.link,o.featName?o.featName(x.link):x.link]);
  h.innerHTML=`<div class="mc-pop" role="dialog" aria-label="${x._new?'Tạo bài mới':'Sửa bài'}" style="--c:${catOf(x).c}">
    <div class="mc-ptop"><button type="button" data-close aria-label="Đóng">✕</button></div>
    <form class="mc-f" novalidate>
      <input class="big" name="task" value="${esc(x.task||'')}" placeholder="Thêm tên bài" maxlength="200" aria-label="Tên bài" required>
      <div class="r">
        <label>Thứ<select name="day">${DOWL.map((n,i)=>`<option value="${i}"${x.day===i?' selected':''}>${n}</option>`).join('')}</select></label>
        <label>Giờ bắt đầu<input type="time" name="time" value="${esc(x.time||'')}"></label>
        <label>Lặp lại<select name="wk"><option value="">Hằng tuần</option><option value="${dk(monOf(d))}"${x.wk?' selected':''}>Chỉ tuần ${monOf(d).getDate()}/${monOf(d).getMonth()+1}</option></select></label>
        <label>Thời lượng<select name="dur">${DURS.map(m=>`<option value="${m}"${durOf(x)===m?' selected':''}>${durTxt(m)}</option>`).join('')}</select></label>
      </div>
      <label>Mở chức năng<span class="lk"><select name="link">${feats.map(([v,n])=>`<option value="${esc(v)}"${(x.link||'')===v?' selected':''}>${esc(n)}</option>`).join('')}</select><button type="button" data-golink aria-label="Mở chức năng này">Mở ↗</button></span></label>
      <label>Ghi chú cho học sinh<input name="note" value="${esc(x.note||'')}" maxlength="200" placeholder="VD: nghe 2 lần rồi mới chép"></label>
      <p class="st">${x._new?'Để trống giờ thì bài nằm ở dòng Cả ngày.':`${DOWL[wd(d)]} ${d.getDate()}/${d.getMonth()+1}: ${fut?'chưa tới ngày.':dn?'em đã tick xong.':'em chưa tick.'}`}</p>
      <div class="act">${x._new?'':'<button type="button" class="del" data-del>Xoá bài</button>'}<button type="button" data-close>Huỷ</button><button type="submit" class="pri">Lưu</button></div>
    </form></div>`;
  const pop=h.firstChild,f=pop.querySelector('form');place(pop,anchor,pt);
  f.task.focus({preventScroll:true});
  pop.onclick=e=>{if(e.target.closest('[data-close]'))closePop();
    else if(e.target.closest('[data-golink]')){const v=f.link.value;if(!v)return;if(/^https?:/.test(v))window.open(v,'_blank','noopener');else{closePop();location.href=v}}
    else if(e.target.closest('[data-del]')){closePop();S.pop=null;o.onChange&&o.onChange({type:'del',id:x.id})}};
  f.onsubmit=e=>{e.preventDefault();const task=f.task.value.trim();if(!task){f.task.focus();f.task.placeholder='Cần đặt tên bài';return}
    const it={id:x.id,day:+f.day.value,time:f.time.value||'',dur:+f.dur.value||60,task:task.slice(0,200),link:f.link.value,note:f.note.value.trim().slice(0,200)};if(f.wk.value)it.wk=f.wk.value;else it.wk='';
    closePop();S.pop=null;if(it.day!==wd(d))S.cur=addD(monOf(d),it.day);o.onChange&&o.onChange({type:'save',item:it})};
}
function gcPanel(S){
  const o=S.o,h=hostEl(true);popOwner=S;popReturn=S.el.querySelector('[data-gc]');S.pop=null;
  const t0=day0(new Date()),L=o.items.filter(x=>!x.wk||nextOn(x)>=t0).sort((a,b)=>(a.wk||'')<(b.wk||'')?-1:(a.wk||'')>(b.wk||'')?1:a.day-b.day||(mins(a.time)??-1)-(mins(b.time)??-1));
  h.innerHTML=`<div class="mc-pop" role="dialog" aria-modal="true" aria-label="Thêm vào Google Calendar">
    <div class="mc-ptop"><button type="button" data-close aria-label="Đóng">✕</button></div>
    <div class="mc-gcp">
      <h4>Đưa lịch học sang Google Calendar</h4>
      <p class="mc-sub">Bấm <b>Thêm</b> ở từng bài, Google Calendar sẽ mở sẵn sự kiện lặp lại hằng tuần, bạn chỉ cần bấm Lưu. Thêm một lần là đủ cho các tuần sau.</p>
      <ol>${L.map(x=>`<li style="--c:${catOf(x).c}"><i></i><span>${esc(x.task||'(chưa đặt tên)')}<br><small>${DOWL[x.day]}${x.wk?' '+nextOn(x).getDate()+'/'+(nextOn(x).getMonth()+1)+' (một lần)':''} · ${rng(x)}</small></span><a href="${esc(gcalUrl(x,o))}" target="_blank" rel="noopener">Thêm ↗</a></li>`).join('')||'<li>Chưa có bài.</li>'}</ol>
      ${L.length?`<button type="button" class="dl" data-ics>Tải cả lịch (.ics, ${L.length} bài)</button>
      <p class="note">Dùng file .ics khi muốn thêm tất cả một lần: trên máy tính, mở Google Calendar, vào Cài đặt, chọn Nhập và xuất rồi chọn file vừa tải. Nên tạo trước một lịch riêng tên "Mossy English" và nhập vào lịch đó, để khi cô đổi bài bạn chỉ cần xoá lịch cũ rồi nhập file mới.</p>
      <p class="note">Dấu tick hoàn thành vẫn bấm trên web này. Google Calendar chỉ nhắc giờ học, không gửi dấu tick ngược về web.</p>`:''}
    </div></div>`;
  const pop=h.firstChild;
  pop.onclick=e=>{if(e.target.closest('[data-close]'))closePop();
    if(e.target.closest('[data-ics]')){const b=new Blob([icsOf(L,o,'Mossy English')],{type:'text/calendar;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='mossy-lich-hoc.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}};
  pop.querySelector('[data-close]').focus();
}
window.MossyCal={mount,catOf,CATS,gcalUrl,icsOf,close:closePop};
})();
