/* Mossy English · Vườn nho
   Giàn nho của tuần: mỗi bài cô giao là một quả nho nhạt màu, tick xong thì đậu thành quả thật.
   Giữ chuỗi ngày học thì quả chín dần từ xanh sang tím. Tuần làm đủ 80% bài thì hái được một chùm bỏ giỏ.
   Chuông gió treo bên phải là huy hiệu, dải giấy bên trái là điều ước của em và lời nhắn của cô. */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const dk=d=>d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate());
const day0=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x};
const wd=d=>(d.getDay()+6)%7;
const monOf=d=>{const m=day0(d);m.setDate(m.getDate()-wd(m));return m};
const isoOf=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const inWk=(x,d)=>!x.wk||x.wk===isoOf(monOf(d));
const DN=['T2','T3','T4','T5','T6','T7','CN'];

const LEVELS=[[0,'Hạt nho'],[10,'Mầm nho'],[30,'Dây leo'],[60,'Lá xanh'],[100,'Ra hoa'],[150,'Đậu chùm'],[220,'Nho chín'],[300,'Vườn nho'],[400,'Mùa vang']];
const BADGES=[
  {id:'first',n:'Tiếng chuông đầu tiên',h:'Tick xong bài đầu tiên',c:'#F2A9BE',p:'#F7C9D6'},
  {id:'fullday',n:'Ngày tròn trịa',h:'Xong hết bài của một ngày',c:'#F2C94C',p:'#F8E08E'},
  {id:'s3',n:'Ba ngày liền',h:'Giữ chuỗi 3 ngày',c:'#7CC8B4',p:'#B5E3D6'},
  {id:'s7',n:'Một tuần không nghỉ',h:'Giữ chuỗi 7 ngày',c:'#7FA9E0',p:'#BCD3F2'},
  {id:'harvest',n:'Chùm nho đầu tiên',h:'Một tuần làm từ 80% số bài trở lên',c:'#A77BD0',p:'#D3BCEA'},
  {id:'four',n:'Đủ bốn kỹ năng',h:'Trong một tuần có bài L, R, W và S',c:'#F09A6E',p:'#F8C7AE'},
  {id:'g50',n:'Năm mươi quả nho',h:'Tick xong 50 bài',c:'#B2CF4E',p:'#D9EA9A'},
  {id:'moss',n:'Mười bài Moss',h:'Xong 10 bài trên YouPass hoặc DOL',c:'#6DB6DE',p:'#B4DBF0'},
  {id:'mock',n:'Lần thi thử đầu',h:'Làm xong một bài Thi thử',c:'#E57F9C',p:'#F3BCCB'},
  {id:'s14',n:'Nửa tháng bền bỉ',h:'Giữ chuỗi 14 ngày',c:'#5FAE7E',p:'#AAD8BB'},
  {id:'g100',n:'Một trăm quả nho',h:'Tick xong 100 bài',c:'#DDB547',p:'#EED897'},
  {id:'s30',n:'Ba mươi ngày',h:'Giữ chuỗi 30 ngày',c:'#C9709A',p:'#E8B7CE'}
];

function skillOf(x){
  const t=(x.task||'').trim(),a=x.link||'';
  const m=/^(L|R|W|S)\b/.exec(t);if(m)return m[1];
  if(/listening|dictation/i.test(a)||/^(Listening|Dictation)/i.test(t))return 'L';
  if(/reading/i.test(a)||/^Reading/i.test(t))return 'R';
  if(/matxich|writing/i.test(a)||/^Writing/i.test(t))return 'W';
  if(/luyennoi|speaking/i.test(a)||/^Speaking/i.test(t))return 'S';
  return '';
}

/* ---------- Tính dữ liệu từ lịch cô giao và dấu tick ---------- */
function compute(o){
  const items=Array.isArray(o.items)?o.items:[],done=o.done||{},prof=o.days||{};
  const byId={};items.forEach(x=>byId[x.id]=x);
  const today=day0(new Date()),tk=dk(today);
  const dset=new Set();let total=0,moss=0,mock=0;
  Object.keys(done).forEach(k=>{if(!done[k])return;const m=/^(\d{8})_(.+)$/.exec(k);if(!m)return;total++;dset.add(m[1]);
    const x=byId[m[2]];if(x){if(/youpass|dolenglish/.test(x.link||''))moss++;if(/^Thi thử/i.test(x.task||''))mock++}});
  Object.keys(prof).forEach(k=>{const v=prof[k];if(v&&Object.values(v).some(n=>n>0))dset.add(k.replace(/-/g,''))});
  /* chuỗi ngày */
  const d=new Date(today);const studiedToday=dset.has(tk);if(!studiedToday)d.setDate(d.getDate()-1);
  let cur=0;while(dset.has(dk(d))){cur++;d.setDate(d.getDate()-1)}
  let best=0,run=0,prev=null;[...dset].sort().forEach(k=>{const t=new Date(+k.slice(0,4),+k.slice(4,6)-1,+k.slice(6));run=prev&&Math.round((t-prev)/864e5)===1?run+1:1;best=Math.max(best,run);prev=t});
  const alive=cur>0;
  /* tuần này */
  const mon=monOf(today),week=[];
  for(let i=0;i<7;i++){const dt=new Date(mon);dt.setDate(mon.getDate()+i);const ago=Math.round((today-dt)/864e5);
    const L=items.filter(x=>x.day===i&&inWk(x,dt)).sort((a,b)=>String(a.time||'').localeCompare(String(b.time||'')));
    const slots=L.map(x=>{const on=!!done[dk(dt)+'_'+x.id];
      const r=on?Math.min(1,.06+Math.max(0,ago)*(alive?.34:.17)+Math.min(cur,7)*.03):0;
      return{id:x.id,task:x.task,on,r,state:on?'g':ago>0?'w':ago===0?'t':'f'}});
    week.push({i,dt,ago,slots,n:slots.length,ok:slots.filter(s=>s.on).length})}
  /* thu hoạch các tuần trước */
  let first=null;dset.forEach(k=>{if(!first||k<first)first=k});
  let harvest=0,fullday=false,four=false;
  const scanWeek=(m0)=>{let sch=0,ok=0;const sk=new Set();
    for(let i=0;i<7;i++){const dt=new Date(m0);dt.setDate(m0.getDate()+i);if(dt>today)break;
      const L=items.filter(x=>x.day===i&&inWk(x,dt));let dOk=0;
      L.forEach(x=>{if(done[dk(dt)+'_'+x.id]){ok++;dOk++;const s=skillOf(x);s&&sk.add(s)}});sch+=L.length;
      if(L.length&&dOk===L.length)fullday=true}
    if(sk.size===4)four=true;return{sch,ok}};
  if(first){const m0=monOf(new Date(+first.slice(0,4),+first.slice(4,6)-1,+first.slice(6)));
    for(let m=new Date(m0),guard=0;m<mon&&guard<80;m.setDate(m.getDate()+7),guard++){const w=scanWeek(new Date(m));if(w.sch&&w.ok/w.sch>=.8)harvest++}}
  scanWeek(mon);
  /* cấp độ */
  let li=0;LEVELS.forEach((l,i)=>{if(total>=l[0])li=i});
  const nx=LEVELS[li+1];
  const have={first:total>=1,fullday,s3:best>=3,s7:best>=7,harvest:harvest>=1,four,g50:total>=50,moss:moss>=10,mock:mock>=1,s14:best>=14,g100:total>=100,s30:best>=30};
  return{week,total,cur,best,alive,studiedToday,harvest,li,lv:LEVELS[li],nx,have,earned:BADGES.filter(b=>have[b.id])};
}

/* ---------- Vẽ ---------- */
const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>p2(Math.round(v+(B[i]-v)*t).toString(16))).join('')};
/* Grape clusters, paper wishes and fūrin use the same plum and moss inks as the site. */
const BG=new URL('img/mossy-vineyard.webp',document.currentScript?.src||document.baseURI).href;
const BX=i=>156+i*87;
const inks=['#97AF37','#839636','#888149','#956578','#A45387','#983B79','#7C2D68','#5A2348'];
function bunchPos(n){
  const small=[[],[1],[2],[2,1],[3,1],[3,2],[3,2,1],[2,3,2],[3,2,2,1],[3,3,2,1]];
  const rows=small[n]||[];
  if(n>=10){
    const cols=Math.max(4,Math.ceil(Math.sqrt(n*.8)));
    let left=n;
    while(left>6){const k=Math.min(left-3,cols-rows.length%2);rows.push(k);left-=k}
    rows.push(...small[left]);
  }
  const cols=Math.max(1,...rows),r=Math.min(n<3?18:14,39/cols,48/Math.max(1,rows.length));
  const points=rows.flatMap((count,y)=>Array.from({length:count},(_,i)=>[(i-(count-1)/2)*1.88*r+(y%2?1:-1),y*1.6*r]));
  return {points,r};
}
const petals=(x,y,r,color)=>`<g transform="translate(${x} ${y}) scale(${r})" fill="${color}">${[0,72,144,216,288].map(a=>`<ellipse transform="rotate(${a})" cy="-3" rx="2.1" ry="3.2"/>`).join('')}<circle r="1.6" fill="#F3EC9E"/></g>`;
const sprig=(x,y,a,k=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path fill="#809025" d="M0 0Q4-18 29-14Q25 3 0 0"/><path fill="#BCC94D" d="M0 0Q4-18 29-14Q15-8 0 0"/><path d="M1 0L23 -12M10-5L12-12M14-7L21-6" stroke="#67762A" stroke-width="1" fill="none"/></g>`;
function scene(D,o){
  const desc=D.week.reduce((a,d)=>a+d.ok,0)+' trên '+D.week.reduce((a,d)=>a+d.n,0)+' bài đã hoàn thành. '+D.earned.length+' chuông gió đã treo.';
  let s=`<svg class="gd-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 405" role="group" aria-label="Giàn nho tuần này. ${desc}">
  <defs>${inks.map((c,i)=>`<linearGradient id="gdG${i}" x1="0%" y1="0%" x2="65%" y2="100%"><stop stop-color="${mix(c,'#FFEECC',.32)}"/><stop offset=".64" stop-color="${c}"/><stop offset="1" stop-color="${mix(c,'#47183F',.32)}"/></linearGradient>`).join('')}
  <linearGradient id="gdPearl" x2="1" y2="1"><stop stop-color="#fffdf5"/><stop offset="1" stop-color="#EDD3EA"/></linearGradient>
  <pattern id="gdWoven" width="14" height="8" patternUnits="userSpaceOnUse"><rect width="14" height="8" fill="#AE6A4E"/><path d="M0 2H12M7 6H14M0 6H5" stroke="#F1C88D" stroke-width="3"/></pattern></defs>
  <image href="${BG}" width="900" height="405" preserveAspectRatio="none" aria-hidden="true"/>`;
  D.week.forEach(d=>{
    const x=BX(d.i),top=[107,94,114,99,115,95,108][d.i],{points,r}=bunchPos(d.n),today=d.ago===0;
    const start=[21,14,18,13,12,12,17][d.i],a=d.i%2?1:-1;
    const label=DN[d.i]+' '+d.dt.getDate()+'/'+(d.dt.getMonth()+1)+(d.n?': '+d.ok+'/'+d.n+' bài xong':': nghỉ');
    s+=`<g class="gd-b${today?' gd-today':''}" data-day="${d.i}" tabindex="0" role="button" aria-label="${esc(label)}"><title>${esc(label+(d.n?'\n'+d.slots.map(z=>(z.on?'✓ ':'○ ')+z.task).join('\n'):''))}</title>
      <rect class="gd-hit" x="${x-42}" y="52" width="84" height="178" rx="22" fill="#FFFBE0" fill-opacity="0"/>
      <path d="M${x-a*8} ${start} C${x+a*19} 43 ${x-a*15} ${top-33} ${x} ${top-6}" fill="none" stroke="#6C6031" stroke-width="2.9" stroke-linecap="round"/>
      <path transform="translate(${x-a*3} ${top-31}) scale(${a} 1)" d="M0 0C-14 -15 -36 -2 -27 7C-19 14 -12 2 -21 1" fill="none" stroke="#8C9336" stroke-width="1.6" stroke-linecap="round"/>
      ${sprig(x-a*2,top-24,a===1?-10:204,.92)}${sprig(x-a*2,top-24,a===1?224:-27,.62)}`;
    if(d.n){
      s+=`<g class="gd-bunch">${points.map(([dx,dy])=>`<path d="M${x} ${top-17} Q${x+dx*.45} ${top-17+dy*.6} ${x+dx} ${top+dy}" fill="none" stroke="#798339" stroke-width="1.6"/>`).join('')}`;
      points.forEach(([dx,dy],j)=>{
        const z=d.slots[j],cx=x+dx,cy=top+dy,q=Math.min(7,Math.max(0,Math.round(z.r*7)));
        const fresh=o.fresh?.has(d.dt.getDate()+'_'+z.id);
        s+=`<g transform="translate(${cx} ${cy}) scale(${r/14})"><g class="gd-g${fresh?' gd-pop':''}"><circle r="13.7" fill="${z.on?'url(#gdG'+q+')':'url(#gdPearl)'}" stroke="${z.on?'#FFFAEA':today?'#9B3474':'#AD82A3'}" stroke-width="${z.on?1:1.5}" ${!z.on&&d.ago>0?'stroke-dasharray="3 2"':''}/>
          <path d="M-9-4 Q-7-9 -2-9" fill="none" stroke="#FFFCF1" stroke-opacity=".89" stroke-width="2.6" stroke-linecap="round"/>
          ${z.on?'<circle cx="7" cy="5" r="1.3" fill="#FFEAB8" opacity=".48"/><circle cx="4" cy="8" r=".85" fill="#FFF7D4" opacity=".55"/>':'<circle r="2.2" fill="#BF94B6"/>'}</g></g>`;
      });s+='</g>';
    }else{s+=petals(x,top-3,1.7,'#CA8DC6')}
    const full=d.n>0&&d.ok===d.n,ink=today?'#FFFBF6':full?'#424D16':'#5A2348';
    if(full) s+=`<path transform="translate(${x+31} ${top-21})" d="M0 -8Q1 -1 6 0Q1 1 0 8Q-1 1-6 0Q-1 -1 0 -8" fill="#A6B533"/><circle cx="${x+36}" cy="${top-28}" r="1.7" fill="#C88BC8"/>`;
    s+=`<g transform="translate(${x} 212)"><rect x="-35" y="-14" width="70" height="29" rx="14.5" fill="#5A2348" opacity=".16"/><rect class="gd-tag" x="-35" y="-16" width="70" height="29" rx="14.5" fill="${today?'#5A2348':full?'#E3EA9A':'#FFFBF6'}" stroke="${today?'#FFFBF6':full?'#939E34':'#D7B7D0'}" stroke-width="1.4"/><text text-anchor="middle" y="3" class="gd-tx" style="font-size:${d.n>=10?11.5:13}px" fill="${ink}">${today?'Nay':DN[d.i]}${d.n?' '+d.ok+'/'+d.n:' nghỉ'}</text></g></g>`;
  });

  const strip=(x,y,key,label,empty)=>`<g class="gd-sw" data-strip="${key}" tabindex="0" role="button" aria-label="${esc(label)}" style="transform-origin:${x}px 27px;animation-delay:-1.2s"><title>${esc(label)}</title>
    <path d="M${x} 27V${y+9}" stroke="#5A2348" stroke-width="1.6"/>
    <g transform="translate(${x} ${y}) rotate(${key==='wish'?4:-4})"><rect x="-19" width="38" height="101" fill="#ffffff" fill-opacity="0"/>
    <path d="M-14 0H14V97L0 91L-14 97Z" fill="${empty?'#FFFBF6':key==='wish'?'#E6A9D2':'#DCE995'}" stroke="#773466" stroke-width="1.35"/>
    <circle cy="7" r="3" fill="#5A2348"/>
    ${petals(-4,23,1,'#9B3474')}${petals(6,33,.75,'#FFFBF6')}${petals(2,76,1.18,'#9B3474')}
    ${empty?'<path d="M-6 50H6M0 44V56" stroke="#5A2348" stroke-width="2" stroke-linecap="round"/>':'<path d="M1 69Q-6 58 3 40" fill="none" stroke="#66752A" stroke-width="1.4"/>'+sprig(-1,55,-32,.46)+sprig(-2,62,218,.42)}
    </g></g>`;
  s+=strip(65,83,'wish',o.wish?'Điều ước: '+o.wish:'Viết điều ước của em',!o.wish);
  if(o.tmsg)s+=strip(101,67,'tmsg','Lời nhắn của cô: '+o.tmsg,false);
  const bells=D.earned.slice(-5);
  (bells.length?bells:[null]).forEach((b,i)=>{
    const x=[768,813,852,734,794][i],y=[97,121,107,69,59][i],color=b?['#D58CBE','#B5C74B','#B996D6','#DC97BD','#A2B969'][i]:'#FFFBF6';
    const name=b?'Chuông gió: '+b.n:'Chuông gió đầu tiên: tick xong một bài';
    s+=`<g class="gd-sw" data-badge="${b?.id||''}" role="button" tabindex="0" aria-label="${esc(name)}" style="transform-origin:${x}px 24px;animation-delay:-${i*.72}s"><title>${esc(name)}</title>
      <path d="M${x} 24V${y}" stroke="#5A2348" stroke-width="1.4"/>
      <g transform="translate(${x} ${y})"><rect x="-17" width="34" height="76" fill="#ffffff" fill-opacity="0"/>
        <path d="M0 19V41" stroke="#5A2348" stroke-width="1.4"/><circle cy="29" r="3" fill="#9B3474"/>
        <path d="M-16 22C-16-8 16-8 16 22Q0 26-16 22Z" fill="${color}" stroke="#5A2348" stroke-width="1.35" ${b?'':'stroke-dasharray="3 2"'}/>
        <path d="M-11 13Q-10 6-5 5" fill="none" stroke="#FFFBF6" stroke-width="3" stroke-linecap="round"/>
        ${petals(5,13,.76,'#FFFBF6')}<ellipse cy="22" rx="16" ry="2.7" fill="#692859"/>
        <path d="M-6 38H6Q5 56 10 70L-3 73Q-7 58-6 38Z" fill="${color}" stroke="#5A2348" stroke-width="1"/>
        ${petals(0,48,.58,'#FFFBF6')}${petals(2,61,.6,'#FFFBF6')}</g></g>`;
  });
  s+=`<g class="gd-basket" transform="translate(828 340)" data-basket="" tabindex="0" role="button" aria-label="Giỏ nho: ${D.harvest} chùm"><title>Giỏ nho: ${D.harvest} chùm đã hái</title>
  <rect x="-58" y="-51" width="116" height="102" fill="#ffffff" fill-opacity="0"/><ellipse cy="42" rx="57" ry="8" fill="#481736" opacity=".3"/>
  <path d="M-34 4C-34-55 34-55 34 4" fill="none" stroke="#65304C" stroke-width="8"/><path d="M-34 4C-34-55 34-55 34 4" fill="none" stroke="#E9BF88" stroke-width="4"/>
  <ellipse rx="48" ry="9" fill="#713456"/>`;
  for(let i=0;i<Math.min(5,D.harvest);i++){
    const x=[0,-21,21,-12,12][i],y=i<3?-6:-17;
    s+=sprig(x,y-9,i%2?212:-15,.65);
    for(const [dx,dy] of [[-7,0],[7,0],[0,-8],[0,4]])s+=`<circle cx="${x+dx}" cy="${y+dy}" r="7.6" fill="url(#gdG${5+i%3})" stroke="#F2CAED" stroke-width=".7"/>`;
  }
  s+=`<path d="M-48 0H48L38 39Q0 47-38 39Z" fill="url(#gdWoven)" stroke="#67324A" stroke-width="2"/><rect x="-52" y="-4" width="104" height="9" rx="4.5" fill="#F3CC8C" stroke="#67324A" stroke-width="2"/>
    <rect x="-32" y="10" width="64" height="24" rx="12" fill="#FFFBF6"/><text text-anchor="middle" class="gd-tx" y="26" fill="#5A2348">${D.harvest} chùm</text></g></svg>`;
  return s;
}
function css(){
  if(document.getElementById('gdCss'))return;
  const st=document.createElement('style');st.id='gdCss';st.textContent=`
.gd{display:grid;grid-template-columns:minmax(0,1fr);min-width:0;gap:12px}
.gd-art{min-width:0;isolation:isolate}
.gd-b:focus-visible .gd-tag,.gd-b:hover .gd-tag{stroke:#9B3474;stroke-width:3}
.gd-b:focus-visible .gd-bunch,.gd-b:hover .gd-bunch{transform:translateY(-3px)}
.gd-bunch{transition:transform .2s ease}
.gd-sw:focus-visible,.gd-basket:focus-visible{outline:2px solid #9B3474;outline-offset:1px}
.gd .gd-st:first-child{background:linear-gradient(105deg,#F5F6E5,#FFFBF6);border-color:#DFE5B9}
.gd .gd-st:nth-child(2){background:#F8F1F4}
.gd .gd-st:last-child{background:linear-gradient(115deg,#F1E1F0,#FFFBF6)}
.gd .gd-st b{color:var(--m-green,#5A2348)}
.gd .gd-bar i{background:linear-gradient(95deg,#A8B83B,#9B3474,#5A2348)}
.gd .gd-cap{background:#FFFBF6;border:1px solid #E6DAE2;color:var(--m-ink,#3A1530)}
.gd-art{border-radius:18px;overflow:hidden;line-height:0;border:1px solid var(--line);background:#FFFBF6}
.gd-hint{display:none;margin:-6px 0 0;font-size:12px;color:var(--mute)}
.gd-svg{width:100%;height:auto;display:block}
.gd-tx{font:650 13px 'Be Vietnam Pro',system-ui,sans-serif}
.gd-b,.gd-sw,.gd-basket{cursor:pointer;outline:none}
.gd-b:focus-visible .gd-hit,.gd-b:hover .gd-hit{fill-opacity:.28}
.gd-sw:focus-visible,.gd-basket:focus-visible{filter:drop-shadow(0 0 4px #fff)}
.gd-sw{animation:gdSw 3.6s ease-in-out infinite alternate;transform-box:view-box}
.gd-g{transform-box:fill-box;transform-origin:center}
.gd-pop{animation:gdPop .6s cubic-bezier(.3,1.6,.5,1) both}
@keyframes gdSw{from{transform:rotate(-3.5deg)}to{transform:rotate(3.5deg)}}
@keyframes gdLf{from{transform:rotate(-.35deg)}to{transform:rotate(.35deg)}}
@keyframes gdBk{from{transform:translateY(0)}to{transform:translateY(-10px)}}
@keyframes gdPop{0%{transform:scale(0)}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.gd-sw,.gd-pop{animation:none}}
.gd-stats{display:grid;grid-template-columns:minmax(0,1.6fr) repeat(2,minmax(0,1fr));gap:10px}
.gd-st{padding:10px 14px;border-radius:14px;background:var(--inset);border:1px solid var(--line);display:grid;gap:4px;align-content:start}
.gd-st small{font-size:12px;color:var(--mute)}
.gd-st b{font-size:16px;color:var(--ink)}
.gd-st b em{font-style:normal;color:#66752A}
.gd-bar{height:8px;border-radius:99px;background:rgba(90,35,72,.1);overflow:hidden}
.gd-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#A9C94E,#7B3A7E)}
.gd-cap{margin:0;padding:10px 14px;border-radius:14px;background:#F7F9E6;border:1px solid #DDE7B4;font-size:14px;color:var(--ink)}
.gd-cap ul{margin:6px 0 0;padding-left:18px}
.gd-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:14px}
.gd-row .lbl{color:var(--mute)}
.gd-wish{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.gd-wish input{flex:1 1 220px;height:38px;border-radius:12px;border:1px solid var(--line);background:var(--inset);color:var(--ink);padding:0 12px;font-size:14px}
.gd-wish input:focus-visible{outline:2px solid #78966d;outline-offset:2px}
.gd-bd{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;margin-top:8px}
.gd-bd div{display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:12px;border:1px solid var(--line);background:var(--inset);font-size:13px;line-height:1.35}
.gd-bd div.off{opacity:.55}
.gd-bd i{width:14px;height:20px;border-radius:7px 7px 3px 3px;flex:none;border:1px solid rgba(46,31,40,.2)}
.gd-bd small{display:block;color:var(--mute);font-size:12px}
.gd details summary{cursor:pointer;font-size:14px;color:var(--mute)}
@media(max-width:760px){.gd-art{overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.gd-art::-webkit-scrollbar{display:none}.gd-svg{width:750px;max-width:none}.gd-hint{display:block}.gd-stats{grid-template-columns:1fr 1fr}.gd-stats .gd-st:first-child{grid-column:1/-1}}
`;document.head.appendChild(st);
}

const prevDone={};


const atlas=new URL('img/orchard-story.webp',document.currentScript?.src||document.baseURI).href;
const goods=[
 ['glass','Nhà kính',6,0,103],['tea','Bàn trà tử đằng',4,1,98],['gazebo','Chòi hoa hồng',6,2,101],['bath','Bồn tắm chim',2,3,67],
 ['bench','Ghế gỗ',2,4,82],['swing','Xích đu dây leo',4,7,97],['cottage','Nhà mái rêu',7,20,103],['lamp','Đèn đá',3,6,60],
 ['fence','Hàng rào gỗ',2,5,84],['lavender','Xe hoa gỗ',1,9,69],['daisy','Chậu cúc trắng',1,8,46],['fern','Dương xỉ gốm lam',1,10,50],
 ['sakura','Anh đào',4,11,101],['snow','Mèo trắng',5,18,49],['ink','Mèo đen',5,19,49]
];
const spots=[[76,395,1],[158,353,.78],[242,398,1],[527,398,1],[615,353,.78],[700,393,.94]];
const outfits=[['sage','Yếm xanh rêu',0],['hood','Áo choàng đỏ',2],['sun','Tạp dề tím và mũ cói',3]];
const actors=[['girl','Nữ'],['boy','Nam']];
const unlocked=w=>w.days.length>=3;
const person=(who,wear)=>(who==='boy'?15:12)+Math.max(0,outfits.findIndex(t=>t[0]===wear));
const tile=(n,size,x,y)=>`<svg style="filter:saturate(.78) contrast(.88) brightness(1.04)" x="${x-size/2}" y="${y-size}" width="${size}" height="${size}" viewBox="${200*(n%7)} ${200*Math.floor(n/7)} 200 200" overflow="hidden" aria-hidden="true"><image width="1400" height="600" href="${atlas}"/></svg>`;
const sample=n=>`<span class="oc-sample" aria-hidden="true" style="background-position:${n%7*100/6}% ${Math.floor(n/7)*50}%"></span>`;

function placed(n,size,x,y,slot){
 const small=n>=12&&n<20,foot=y-size*(small?.017:.043),w=size*(small?.21:.39);

 const patch=`M${-w*1.25} 2 Q${-w*.9} -6 ${-w*.5} -2 Q${-w*.18} 1 ${w*.12} -.8 Q${w*.44} -3 ${w*.65} -2 Q${w} -5 ${w*1.22} 1 V10 H${-w*1.25}Z`;
 const tuft=(u,v,k)=>`<g transform="translate(${u} ${v}) scale(${k})"><path fill="#6c7726" d="M0 1Q-6-1-10-10Q-2-8 0 1M0 1Q-1-9 5-14Q6-6 0 1M1 1Q6-5 14-6Q11-1 1 1"/><path d="M0 1Q-1-5-6-12Q0-11 0 1M1 1Q2-6 10-10Q8-4 1 1" fill="#a5ae48"/>${petals(4,-6,.59,slot%2?'#f6edcd':'#cc91b7')}</g>`;
 return `<g><ellipse cx="${x+size*.07}" cy="${foot}" rx="${w*1.35}" ry="${size*.072}" fill="url(#ocShade)"/>
 ${tile(n,size,x,y)}
 <g transform="translate(${x} ${foot})"><clipPath id="soil${slot}"><path d="${patch}"/></clipPath>
 <g clip-path="url(#soil${slot})"><image href="${BG}" x="${-x}" y="${-foot}" width="900" height="405" preserveAspectRatio="none"/></g>
 ${tuft(-w*.77,1,small?.42:.72)}${tuft(w*.82,0,small?.35:.55)}
 </g></g>`;
}
function composition(slots,who,wear){
 const parts=slots.map((id,i)=>{
  const item=goods.find(g=>g[0]===id);if(!item)return null;
  const [x,y,k]=spots[i];
  const crowded=i%3===1 ? slots[i-1]||slots[i+1] : slots[i%3===0?i+1:i-1];
  return {y,html:placed(item[3],Math.min(y-231,item[4]*1.62*k,crowded?(i%3===1?96:124):168),x,y,i)};
 }).filter(Boolean);
 if(who)parts.push({y:401,html:placed(person(who,wear),116,349,401,6)});
 return '<defs><radialGradient id="ocShade"><stop stop-color="#361c3a" stop-opacity=".65"/><stop offset="1" stop-color="#422040" stop-opacity="0"/></radialGradient></defs>'+parts.sort((a,b)=>a.y-b.y).map(x=>x.html).join('');
}

function styleChange(w,a,coins){
 if(!unlocked(w))return 'Hoàn thành đủ bài trong 3 ngày để mở khóa nhân vật.';
 if(a.kind==='actor'&&actors.some(x=>x[0]===a.id)){
  w.actor=a.id;return 'Đã chọn nhân vật.';
 }
 if(a.kind==='hide'){w.actor='';return 'Đã ẩn nhân vật trong vườn.'}
 if(!w.actor)return 'Chọn nhân vật trước nhé.';
 const set=outfits.find(x=>x[0]===a.id);
 if(!set)return 'Không tìm thấy bộ đồ.';
 if(set[2]&&!w.paid[a.id]){
  if(a.kind!=='dressBuy'||coins<set[2])return 'Chưa mua bộ đồ này.';
  w.paid[a.id]=set[2];
 }
 w.wear=a.id;return 'Đã mặc bộ '+set[1].toLowerCase()+'.';
}
function fullDays(doc,today=dk(new Date())){
 const done=doc.done||{},items=Array.isArray(doc.items)?doc.items:[],result=[];
 const keys=new Set(Object.keys(done).filter(k=>done[k]&&/^\d{8}_.+/.test(k)).map(k=>k.slice(0,8)));
 for(const k of keys){
  const d=new Date(+k.slice(0,4),+k.slice(4,6)-1,+k.slice(6));
  if(k>today||dk(d)!==k)continue;
  const tasks=items.filter(x=>x.day===wd(d)&&inWk(x,d));
  if(tasks.length&&tasks.every(x=>!!done[k+'_'+x.id]))result.push(k);
 }
 return result;
}
function ledger(previous,dates,action){
 const w={actor:previous?.actor||'',wear:previous?.wear||'sage',days:[...new Set([...(previous?.days||[]),...dates])],paid:{...previous?.paid},slots:Array.from({length:spots.length},(_,i)=>previous?.slots?.[i]||'')};
 const coins=()=>w.days.length-Object.values(w.paid).reduce((a,b)=>a+b,0);
 let note=w.days.length>(previous?.days?.length||0)?`+${w.days.length-(previous?.days?.length||0)} xu từ các ngày đã làm đủ bài.`:'';
 if(action&&['actor','wear','dressBuy','hide'].includes(action.kind))note=styleChange(w,action,coins());
 else if(action){
  const g=goods.find(x=>x[0]===action.id);
  if(!g)throw Error('item');
  const [id,name,cost]=g;
  if(action.kind==='buy'){
   if(w.paid[id])note='Món này đã có trong kho.';
   else if(coins()<cost)note='Chưa đủ xu. Hãy kiểm tra lại số dư.';
   else{w.paid[id]=cost;note=`Đã mua ${name}. Chọn vị trí để đặt vào vườn.`}
  }else if(w.paid[id]){
   if(action.kind==='put'&&Number.isInteger(action.at)&&spots[action.at]){
    const prev=w.slots.indexOf(id),old=w.slots[action.at];
    if(prev>=0)w.slots[prev]=old;
    w.slots[action.at]=id;
    note=old&&old!==id?(prev>=0?'Đã đổi chỗ hai món.':'Đã cất món cũ vào kho.'):'Đã trang trí vườn.';
   }else if(action.kind==='remove'){w.slots=w.slots.map(x=>x===id?'':x);note='Đã cất vào kho.'}
  }
 }
 return {w,coins:coins(),note};
}
const shops=new Map();
async function transact(api,action){
 const {f,uid,email}=api,ref=f.doc(f.db,'users',uid),assign=f.doc(f.db,'assignments',email);
 return f.runTransaction(f.db,async tx=>{
  const a=await tx.get(assign),p=await tx.get(ref);
  if(!p.exists())throw Error('profile');
  const prev=p.data().orchard,dates=fullDays(a.exists()?a.data():{});
  const result=ledger(prev,dates,action);
  if((dates.length||action)&&JSON.stringify(prev)!==JSON.stringify(result.w))tx.update(ref,{orchard:result.w});
  return result;
 });
}
function shop(box,api,D){
 const root=document.createElement('div');root.className='mq mq-mini';
 const art=box.querySelector('.gd-svg');
 box.querySelector('.gd-hint').after(root);
 const layer=document.createElementNS('http://www.w3.org/2000/svg','g');layer.setAttribute('pointer-events','none');art.append(layer);
 let state=null,opened=false,selected='glass',busy=false,queued=false,page='decor',trying='',look='',testing=false;
 const title=id=>goods.find(g=>g[0]===id)?.[1]||'Trống';
 const valid=()=>root.isConnected&&api.active();
function draw(){
 const {w,coins,note}=state;
 const t=D.week.find(d=>d.ago===0),remaining=t.n-t.ok;
 const ready=unlocked(w),ward=page==='wear';
 const g=goods.find(x=>x[0]===selected);
 const avatar=ready&&w.actor;
 const previewActor=trying||avatar||'girl',dress=look||w.wear;
 const stage=w.slots.slice();
 if(testing&&!ward&&g&&!stage.includes(selected)){
  const i=[2,3,0,5,1,4].find(i=>!stage[i])??2;stage[i]=selected;
 }
 layer.innerHTML=composition(stage,testing&&ward?previewActor:avatar,testing&&ward?dress:w.wear);
 layer.setAttribute('aria-label',[...w.slots.map(title).filter(t=>t!=='Trống'),avatar?'Người làm vườn':''].filter(Boolean).join(', '));
 const btn=(attr,label,on=false,disabled=false)=>`<button type="button" ${attr} aria-pressed="${on}" ${disabled?'disabled':''}>${label}</button>`;
 const view=(n,label)=>`<div class="oc-window">${sample(n)}</div><b>${label}</b>`;
 const tabs=[['decor','Nội thất'],['garden','Cây và mèo'],['wear','Nhân vật và tủ đồ'],['mine','Kho đồ']];
 const list=goods.filter((a,i)=>page==='mine'?w.paid[a[0]]:page==='decor'?i<10:i>=10);
 const outfit=outfits.find(x=>x[0]===dress);
 const owned=!outfit[2]||!!w.paid[dress];
 const outfitControls=!ready?`<p>Còn ${3-w.days.length} ngày làm đủ bài. Các ngày không cần liên tiếp.</p>`:
 !avatar||previewActor!==avatar?`<button type="button" class="mq-main" data-actor="${previewActor}">Chọn nhân vật ${previewActor==='girl'?'nữ':'nam'} · Miễn phí</button>`:
 !owned?`<button type="button" class="mq-main" data-dressbuy="${dress}" ${coins<outfit[2]?'disabled':''}>Mua và mặc · ${outfit[2]} xu</button>${coins<outfit[2]?`<small>Thiếu ${outfit[2]-coins} xu</small>`:''}`:
 dress!==w.wear?`<button type="button" class="mq-main" data-wear="${dress}">Mặc vào vườn</button>`:'<span class="mq-label">Đang mặc trong vườn</span>';
 const wardrobe=`<div class="oc-grid"><div><h4>Người làm vườn</h4>
 <div class="oc-items oc-people">${actors.map(([id,name])=>btn(`data-try="${id}"`,sample(person(id,dress))+`<b>${name}</b>`,previewActor===id)).join('')}</div>
 <h4>Trang phục</h4><div class="oc-items oc-clothes">${outfits.map(([id,name,price])=>btn(`data-look="${id}"`,sample(person(previewActor,id))+`<b>${name}</b><small>${!price?'Miễn phí':w.paid[id]?'Đã có':price+' xu'}</small>`,dress===id)).join('')}</div></div>
 <div class="oc-preview">${view(person(previewActor,dress),outfit[1])}${outfitControls}<small>Đổi nhân vật miễn phí. Hai nhân vật dùng chung tủ đồ.</small>${avatar?'<button type="button" data-hideactor>Ẩn nhân vật</button>':''}</div></div>`;
 const shelf=`<div class="oc-grid"><div class="oc-items">${list.map(([id,name,cost,n])=>btn(`data-pick="${id}"`,sample(n)+`<b>${name}</b><small>${w.slots.includes(id)?'Trong vườn':w.paid[id]?'Trong kho':cost+' xu'}</small>`,id===selected)).join('')||'<p>Kho còn trống. Chọn một món trong cửa hàng để xem thử.</p>'}</div>
 ${g?`<div class="oc-preview">${view(g[3],g[1])}${!w.paid[selected]?`<button type="button" data-buy class="mq-main" ${coins<g[2]?'disabled':''}>Mua · ${g[2]} xu</button>${coins<g[2]?`<small>Còn thiếu ${g[2]-coins} xu</small>`:''}`:`<small>Vị trí từ trái sang phải</small><div class="oc-spots">${spots.map((_,i)=>btn(`data-put="${i}"`,`${i+1} · ${title(w.slots[i])}`,w.slots[i]===selected,w.slots[i]===selected)).join('')}</div><small>${w.slots.includes(selected)?'Chọn ô đã có đồ để đổi chỗ.':'Món cũ ở ô được chọn sẽ về kho.'}</small>${w.slots.includes(selected)?'<button type="button" data-remove>Cất vào kho</button>':''}`}</div>`:''}</div>`;
 root.innerHTML=`<div class="mq-line mq-space"><div><span class="mq-number">${coins} xu</span> <span class="mq-label">· Vườn của em</span><div class="mq-info">${api.demo?'Vườn mẫu':!t.n?'Hôm nay nghỉ':w.days.includes(dk(t.dt))?'Đã nhận 1 xu hôm nay':remaining?'Còn '+remaining+' bài để nhận 1 xu':'Đang kiểm tra phần thưởng'}</div></div>
 <div class="mq-line"><button type="button" data-ward>${ready?(avatar?'Tủ đồ':'Chọn nhân vật'):`Nhân vật · ${w.days.length}/3 ngày`}</button><button class="mq-main" type="button" data-shop aria-expanded="${opened}">${opened?'Đóng cửa hàng':'Trang trí vườn'}</button></div></div>
 <div role="status" class="mq-label">${testing?'Đang xem thử · Chưa lưu thay đổi.':esc(note)}</div>${opened?`<div class="mq-line oc-tabs">${tabs.map(([id,label])=>btn(`data-page="${id}"`,label,page===id)).join('')}</div><div class="mq-line oc-try">${ward||g?'<button type="button" data-preview>'+(testing?'Trở về vườn thật':'Xem thử trong vườn')+'</button>':''}</div>${ward?wardrobe:shelf}
 <details ${api.demo?'hidden':''}><summary>Lịch sử · ${w.days.length} xu đã nhận · ${w.days.length-coins} xu đã dùng</summary><p>Hoàn thành đủ bài một ngày được 1 xu, kể cả làm bù.</p><p>${w.days.slice().sort().reverse().map(k=>k.slice(6)+'/'+k.slice(4,6)+'/'+k.slice(0,4)).join(' · ')||'Chưa có ngày hoàn thành.'}</p></details>`:''}`;
}
 async function refresh(action){
  if(!valid()){if(api.active()&&!api.demo)transact(api).catch(()=>{});return}
  if(busy){if(!action)queued=true;return}
  busy=true;root.setAttribute('aria-busy','true');
  if(!state)root.textContent='Đang kiểm tra xu trong vườn…';
  try{
   state=api.demo?ledger(state?.w,Array.from({length:22},(_,i)=>'202611'+p2(i+1)),action):await transact(api,action);if(api.demo)state.note='Bản chơi thử · Xu và đồ chỉ dùng để xem trước, không lưu.';
   if(valid())draw();
  }catch(e){
   if(valid())root.innerHTML='<span role="alert">Chưa đồng bộ được vườn.</span> <button type="button" data-retry>Kiểm tra lại</button>';
  }finally{busy=false;root.removeAttribute('aria-busy');if(queued){queued=false;refresh()}}
 }
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b||busy||!valid())return;
  const a=b.dataset;
  if('retry'in a)return refresh();
  if('preview'in a){testing=!testing;draw();if(testing){art.parentElement.scrollLeft=Math.max(0,art.parentElement.scrollWidth*(ward?.38:.3)-art.parentElement.clientWidth/2);art.scrollIntoView({block:'center'})}return}
  testing=false;
  if('shop'in a){opened=!opened;if(opened){page='decor';selected='glass'}}
  if('ward'in a){opened=true;page='wear';testing=true;trying='';look=''}
  if(a.page){page=a.page;testing=page==='wear';selected=page==='mine'?(goods.find(x=>state.w.paid[x[0]])?.[0]||''):page==='garden'?'daisy':'glass';trying='';look=''}
  if(a.try){trying=a.try;testing=true}
  if(a.look){look=a.look;testing=true}
  if(a.actor){trying='';return refresh({kind:'actor',id:a.actor})}
  if(a.dressbuy||a.wear){look='';return refresh({kind:a.dressbuy?'dressBuy':'wear',id:a.dressbuy||a.wear})}
  if('hideactor'in a){trying='';look='';return refresh({kind:'hide'})}
  if(a.pick)selected=a.pick;
  if('buy'in a)return refresh({kind:'buy',id:selected});
  if('put'in a)return refresh({kind:'put',id:selected,at:+a.put});
  if('remove'in a)return refresh({kind:'remove',id:selected});
  state.note='';draw();
  if((a.pick||a.look||a.try)&&window.matchMedia('(max-width: 650px)').matches)root.querySelector('.oc-preview')?.scrollIntoView({block:'nearest'});
 };
 if(!api.demo){shops.clear();shops.set(api.uid,refresh)}refresh();
}
window.MossyShop={mount:shop,refresh:api=>{if(!api?.active())return;const fn=shops.get(api.uid);if(fn)fn();else transact(api).catch(()=>{})}};

function mount(box,o){
  if(!box)return;css();
  const D=compute(o),key=o.id||'me';
  /* quả mới tick từ lần vẽ trước sẽ bật ra */
  const nowSet=new Set();D.week.forEach(d=>d.slots.forEach(z=>{if(z.on)nowSet.add(d.dt.getDate()+'_'+z.id)}));
  const fresh=new Set();if(prevDone[key])nowSet.forEach(k=>{if(!prevDone[key].has(k))fresh.add(k)});prevDone[key]=nowSet;
  const wkN=D.week.reduce((a,d)=>a+d.n,0),wkOk=D.week.reduce((a,d)=>a+d.ok,0);
  const lvPct=D.nx?Math.round((D.total-D.lv[0])/(D.nx[0]-D.lv[0])*100):100;
  const who=o.teacher?(o.name||'em'):'em';
  const defCap=o.teacher?`Tuần này ${esc(o.name||'em')} đã làm ${wkOk}/${wkN} bài. Bấm vào chùm nho để xem bài từng ngày.`:'Nho nhạt màu là bài chưa làm. Hoàn thành bài để nho chuyển xanh, giữ chuỗi học để nho chín tím. Chọn một chùm để xem bài trong ngày.';
  box.innerHTML=`<div class="gd">
    <div class="gd-art">${scene(D,{wish:o.wish,tmsg:o.tmsg,fresh})}</div>
    <p class="gd-hint">Vuốt ngang để xem cả giàn nho.</p>
    <div class="gd-stats">
      <div class="gd-st"><small>Cấp ${D.li+1} · ${D.total} quả nho</small><b>${esc(D.lv[1])}${D.nx?` <em>· còn ${D.nx[0]-D.total} quả lên ${esc(D.nx[1])}</em>`:''}</b><div class="gd-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${lvPct}" aria-label="Tiến độ lên cấp"><i style="width:${lvPct}%"></i></div></div>
      <div class="gd-st"><small>Chuỗi ngày học</small><b>${D.cur} ngày</b><small>${D.best>D.cur?'Kỷ lục '+D.best+' ngày':D.cur?(D.studiedToday?'Hôm nay xong rồi':'Hôm nay chưa học'):'Bắt đầu hôm nay nhé'}</small></div>
      <div class="gd-st"><small>Giỏ nho</small><b>${D.harvest} chùm</b><small>Tuần làm từ 80% bài thì hái được 1 chùm</small></div>
    </div>
    <div class="gd-cap" id="gdCap" aria-live="polite">${defCap}</div>
    ${o.msgLine?`<div class="gd-row"><b>${esc(o.msgLine)}</b></div>`:''}
    ${o.teacher?`<div class="gd-row"><span class="lbl">Điều ước của ${esc(who)}:</span> ${o.wish?esc(o.wish):'<span class="lbl">chưa viết</span>'}</div>`:
     `<div class="gd-wish" id="gdWish">${o.wish?`<span class="gd-row"><span class="lbl">Điều ước của em:</span> <b>${esc(o.wish)}</b></span><button class="btn" type="button" data-wedit style="height:34px">Sửa</button>`:`<span class="gd-row lbl">Viết một điều ước cho chặng này rồi treo lên giàn, VD "Reading 6.0 vào tháng 3".</span><button class="btn" type="button" data-wedit style="height:34px">Viết điều ước</button>`}</div>
     ${o.tmsg?`<div class="gd-row"><span class="lbl">Lời nhắn của cô:</span> ${esc(o.tmsg)}</div>`:''}`}
    <details><summary>Chuông gió đã treo: ${D.earned.length}/${BADGES.length}</summary><div class="gd-bd">${BADGES.map(b=>`<div class="${D.have[b.id]?'':'off'}"><i style="background:${D.have[b.id]?b.c:'transparent'}"></i><span>${esc(b.n)}<small>${D.have[b.id]?'Đã treo':esc(b.h)}</small></span></div>`).join('')}</div></details>
    ${o.extra||''}
  </div>`;
  if(o.shop&&!o.teacher)shop(box,o.shop,D);
  const cap=box.querySelector('#gdCap');
  const say=h=>{cap.innerHTML=h};
  const act=t=>{
    const b=t.closest('.gd-b');if(b){const d=D.week[+b.dataset.day];
      say(`<b>${DN[d.i]} ${d.dt.getDate()}/${d.dt.getMonth()+1}</b> · ${d.n?d.ok+'/'+d.n+' bài xong':'không có bài, nghỉ ngơi nhé'}${d.n?'<ul>'+d.slots.map(z=>`<li>${z.on?'✓':'○'} ${esc(z.task)}</li>`).join('')+'</ul>':''}`);return true}
    const c=t.closest('[data-badge]');if(c){const bd=BADGES.find(x=>x.id===c.dataset.badge);say(bd?`<b>${esc(bd.n)}</b> · ${esc(bd.h)}.`:'Chuông gió đầu tiên sẽ treo lên khi em tick xong bài đầu tiên.');return true}
    const s=t.closest('[data-strip]');if(s){if(s.dataset.strip==='tmsg')say('<b>Lời nhắn của cô</b> · '+esc(o.tmsg));else if(o.wish)say('<b>Điều ước</b> · '+esc(o.wish));else if(!o.teacher)openWish();else say('Em chưa viết điều ước.');return true}
    if(t.closest('[data-basket]')){say(`<b>Giỏ nho: ${D.harvest} chùm</b> · Mỗi tuần làm từ 80% số bài cô giao thì hái được một chùm. Tuần này: ${wkOk}/${wkN} bài.`);return true}
    return false};
  const art=box.querySelector('.gd-art');
  if(art.scrollWidth>art.clientWidth+4){const t=art.querySelector('.gd-today');const i=t?+t.dataset.day:0;art.scrollLeft=Math.max(0,BX(i)/900*art.scrollWidth-art.clientWidth/2)}
  art.onclick=e=>act(e.target);
  art.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&act(e.target))e.preventDefault()};
  function openWish(){const w=box.querySelector('#gdWish');if(!w)return;
    w.innerHTML=`<input id="gdWi" maxlength="120" placeholder="Reading 6.0 vào tháng 3" value="${esc(o.wish||'')}" aria-label="Điều ước"><button class="btn" type="button" data-wsave style="height:38px">Treo lên giàn</button>`;
    const i=w.querySelector('#gdWi');i.focus();
    const sv=()=>{const v=i.value.trim().slice(0,120);o.onWish&&o.onWish(v)};
    w.querySelector('[data-wsave]').onclick=sv;i.onkeydown=e=>{if(e.key==='Enter')sv()}}
  const we=box.querySelector('[data-wedit]');if(we)we.onclick=openWish;
}
function demo(box){
 const d=compute({items:[]});
 box.innerHTML='<div class="gd"><div class="gd-art">'+scene(d,{})+'</div><p class="gd-hint">Vuốt ngang để xem vườn.</p></div>';
 shop(box,{demo:true,active:()=>true},d);
}
window.MossyGarden={mount,demo,compute,BADGES,LEVELS};
})();
