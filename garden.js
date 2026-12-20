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


const atlas=new URL('img/orchard-collection.webp',document.currentScript?.src||document.baseURI).href;
const goods=[
 ['glass','Nhà kính',6,0,103],['tea','Bàn trà tử đằng',4,1,98],['gazebo','Chòi hoa hồng',6,2,101],['bath','Bồn tắm chim',2,3,67],
 ['bench','Ghế gỗ',2,4,82],['swing','Xích đu dây leo',4,7,97],['cottage','Nhà mái rêu',7,20,103],['lamp','Đèn đá',3,6,60],
 ['fence','Hàng rào gỗ',2,5,84],['lavender','Xe hoa gỗ',1,9,69],['daisy','Chậu cúc trắng',1,8,46],['fern','Dương xỉ gốm lam',1,10,50],
 ['sakura','Anh đào',4,11,101],['snow','Mèo trắng',5,18,49],['ink','Mèo đen',5,19,49]
];
const spots=[[76,395,1],[158,353,.78],[242,398,1],[527,398,1],[615,353,.78],[700,393,.94]];
const closet={
 wear:[['sage','Yếm xanh rêu',0],['hood','Áo choàng đỏ',2],['sun','Tạp dề tím và mũ cói',3],['blue','Áo mưa hồ xanh',2],['berry','Lễ hội nho',0,14]],
 hat:[['','Theo bộ',0],['leaf','Mầm non',0],['beret','Bê rê mận',1],['daisyHat','Vòng cúc',0,5],['bow','Nơ lụa',1],['vine','Vương miện nho',0,21]],
 charm:[['','Tháo ra',0],['specs','Kính tròn',0],['scarf','Khăn ca rô',1],['bag','Túi thư',2],['butterfly','Bướm tím',0,10]],
 hand:[['','Theo bộ',0],['book','Sổ tay',0],['can','Bình tưới',1],['bloom','Hoa đồng nội',0,7],['basket','Giỏ nho',2],['light','Đèn đom đóm',0,28]]
};
const groups={wear:'Quần áo',hat:'Mũ và tóc',charm:'Phụ kiện',hand:'Cầm tay'};
const keys=Object.keys(groups);
const catalog=Object.values(closet).flat().filter(r=>r[0]);
const prizes=catalog.filter(r=>r[3]).sort((a,b)=>a[3]-b[3]);
const available=(w,r)=>w.days.length>=(r[3]||3)&&(!r[2]||!!w.paid[r[0]]);
const worn=w=>Object.fromEntries(keys.map(k=>[k,w[k]||(k==='wear'?'sage':'')]));
function quote(w,look){
 const items=keys.map(k=>closet[k].find(r=>r[0]===look[k]));
 if(items.some(r=>!r))throw Error('Invalid look');
 const need=Math.max(3,...items.map(r=>r[3]||0));
 const buy=items.filter(r=>r[2]&&!w.paid[r[0]]);
 return {need,buy,total:buy.reduce((a,r)=>a+r[2],0)};
}
// Every layer shares a 100 × 132 coordinate system, including the shop thumbnails.
function gardener(who,{wear,hat,charm,hand},pos=''){
 const girl=who==='girl',hood=wear==='hood',coat=wear==='blue',cap=!hat&&(hood||coat);
 const [cloth,shade,lit]=({sage:['#829451','#565e32','#aaba77'],hood:['#b54665','#842f4b','#e78fa3'],sun:['#ac83ae','#764e7e','#edcde1'],blue:['#699da4','#3b6579','#b1d4cf'],berry:['#81406d','#522747','#cf86b2']})[wear];
 const hair=girl?'#70453f':'#583638',skin='#ffdbc1',ink='#542d42',cream='#fff4dd';
 const p=(c,d,s='none',v=1)=>`<path fill="${c}" d="${d}" stroke="${s}" stroke-width="${v}"/>`;
 const el=(c,x,y,r,h=r)=>`<ellipse fill="${c}" cx="${x}" cy="${y}" rx="${r}" ry="${h}"/>`;
 const line=(d,c=ink,v=1.35)=>p('none',d,c,v);
 const flower=(x,y,k=1,c=cream)=>petals(x,y,k,c);
 const leaf=(x,y,a,k)=>sprig(x,y,a,k);
 const grapes=(x,y)=>`<g transform="translate(${x} ${y})">`+[[0,0],[6,0],[3,5],[9,5],[5,10]].map(([u,v],i)=>el(i%2?'#683356':'#984e81',u,v,3.6)+el('#efbad2',u-1,v-1,1)).join('')+'</g>';
 const sage=wear==='sage',sun=wear==='sun',cape=hood||coat;
 const together=hood&&!hand&&charm!=='bag',bouquet=sun&&!hand&&charm!=='bag';
 const pair=(shape,axis=50)=>shape+'<g transform="translate('+(axis*2)+' 0) scale(-1 1)">'+shape+'</g>';
 const edge='#69444a',green='#829451',dark='#566634',pale='#b1bd83';
 const ribbon=(x,y,k,c,d)=>`<g transform="translate(${x} ${y}) scale(${k})">`+
  pair(p(c,'M0 0L-3 14L-7 11L-2 0Z')+p(c,'M0 0C-17-13-14 13 0 1Z',d,.65)+p(d,'M-2 0C-11-6-10 7-2 0'),0)+el(c,0,0,2.4,2.7)+'</g>';
 let a='';
 // Back layers are hidden by the shoulders and the fringe.
 if(sun&&!hat)a+=el('#c99e72',50,31,39,13);
 if(cape)a+=p(shade,'M40 46Q19 68 8 110Q48 127 92 110Q82 70 60 46Z',edge,.9);
 if(cap)a+=p(cloth,'M49 54C7 47 22 34 27 6Q28 1 33 4C51 8 74 4 80 35Q85 49 49 54Z',shade,1.2)+p(shade,'M28 42Q26 26 51 15Q73 19 74 42Q49 57 28 42');
 a+=pair(p('#745044','M38 111L48 111L47 126Q47 130 34 129Q28 128 35 122Z','#54363a',.9)+p('#93695a','M37 119L45 119L44 122L36 123Z'));
 const trousers=sage||(!girl&&wear!=='blue');
 if(trousers){
  a+=pair(p(green,'M50 68H34Q26 96 28 114Q37 118 49 116L50 88',dark,.9)+p(pale,'M27 111Q37 113 49 112L49 118Q35 119 27 116Z',dark,.55));
  a+=p(dark,'M50 80L52 113L49 113Z');
 }else{
  a+=p(hood?cream:green,'M36 74L64 74L81 116Q50 122 19 116Z',hood?edge:dark,.9);
 }
 a+=p(cream,'M34 51Q50 44 66 51L66 74H34Z','#b99780',.9);
 a+=p(skin,'M46 41V49Q50 52 54 49V41Z');
 if(!girl)a+=pair(p('#fffbeb','M44 47L50 51L45 56L40 50Z','#cdb49e',.6));
 if(sage||sun||wear==='berry'){
  a+=pair(p(cloth,'M36 49Q41 50 41 61L37 62Q36 54 33 51Z',shade,.75));
  a+=p(cloth,'M37 58H63L66 74Q50 78 34 74Z',shade,.85)+pair(el('#e9c382',39,60,2.25)+el('#fff0b3',38.4,59.3,.8));
  if(!sage)a+=p(cloth,'M34 72H66L78 109Q54 116 22 109Z',shade,.95)+p(shade,'M63 75Q65 87 74 108L66 109Z')+p(lit,'M34 71Q50 73 66 71L67 76Q50 78 33 76Z')+ribbon(51,75,1.12,lit,shade);
  a+=pair(p(lit,'M31 82L44 83L43 96Q37 99 29 95Z',shade,.65)+line('M32 85L42 86',cream,.6));
  if(wear==='berry')a+=grapes(45,60);
 }
 if(cape){
  if(girl||coat)a+=p(cloth,'M40 52H60L80 111Q50 118 20 111Z',shade,.85);
  if(coat)a+=line('M50 60V114',shade)+[71,83,95].map(y=>el(cream,53,y,1.5)).join('');
  a+=pair(p(cloth,'M50 52Q31 47 27 63L7 109Q16 110 21 114L50 66Z',shade,1)+p(lit,'M33 57Q25 75 13 100L28 61Z'));
 }
 const sleeve=p(cream,'M34 51Q26 52 23 76Q22 81 31 81Q38 74 36 58Z','#b69a88',.8)+p('#f0e3cd','M23 75L33 78L32 82L22 79Z','#c7ab98',.6)+p(skin,'M24 80L30 81Q31 90 26 91Q20 90 24 80Z','#cd8a74',.65);
 if(together){
  a+=pair(p(cream,'M38 61Q24 72 44 83L49 77L43 62Z','#c6a48d',.8));
  a+=line('M39 99Q49 65 61 99','#be885b',3);
  a+=pair(el(skin,46,81,4.1,4.4));
  a+=pair(leaf(50,99,215,.62)+leaf(46,101,189,.55));
  a+=flower(43,97,.65)+flower(51,95,.78)+flower(58,98,.6);
  a+=p('#d4a06a','M36 99H64L61 111Q50 115 39 111Z','#865037',.9)+line('M36 101H64','#efc695',2);
 }else if(bouquet){
  a+=sleeve+line('M25 87L21 99','#805848',3)+p('#879594','M17 96Q13 105 16 111Q25 107 25 98Z','#526667',.8);
  a+=p(cream,'M65 51Q78 58 77 75Q72 81 65 75Z','#b69a88',.9)+line('M68 85L77 58M69 85L69 61',dark,2.3);
  a+=leaf(71,73,-11,.64)+leaf(71,68,242,.46)+leaf(73,65,-33,.5)+flower(68,59,.83)+flower(77,56,.87)+flower(82,63,.7)+flower(73,66,.63)+el(skin,71,74,4.8,5);
 }else a+=pair(sleeve);
 if(cape)a+=p(cloth,'M49 51L33 48Q25 55 24 69Q42 67 50 57Q58 67 76 69Q75 55 67 48Z',shade,.95)+ribbon(50,55,.96,lit,shade);
 // Twin plaits and soft, offset locks.
 if(girl)a+=pair(p(hair,'M32 29C23 33 23 39 26 42Q21 46 24 51Q19 55 21 59Q17 61 14 61Q12 69 22 68L25 61Q31 60 30 55Q36 53 34 48Q40 43 38 33Z','#57333a',.7)+p('#9a6254','M26 42Q32 42 34 48Q29 44 26 42M24 51Q30 52 30 55Z')+line('M20 59L25 61',cloth,1.75));
 a+=el(skin,50,30,16.6,14.7)+pair(el(skin,34,35,3.5,3.4));
 const locks=girl?'M33 34Q25 26 32 16Q39 4 50 7Q61 2 70 19Q75 27 67 33Q66 28 62 26Q55 22 54 16Q53 23 48 25Q50 21 49 17Q47 24 39 27Q35 28 33 34Z':'M33 34Q25 34 26 29Q20 28 24 23Q19 20 24 17Q29 16 27 11Q31 14 37 9Q44 2 52 7Q57 3 64 10Q69 15 74 12Q72 19 78 20Q74 22 76 26Q77 31 67 34Q67 29 62 26Q57 23 55 18Q53 26 46 26Q49 23 48 19Q45 26 38 27Q34 28 33 34Z';
 a+='<g transform="'+(cap?'translate(9 9) scale(.82 .76)':'')+'">'+p(hair,locks,'#57333a',.85)+p('#986153','M33 21Q37 9 48 10Q39 13 33 21')+'</g>';
 if(cap)a+=p(cloth,'M23 36Q30 22 48 17Q64 13 77 38Q75 13 56 10L29 5Z')+p(shade,'M24 40Q33 17 52 16Q70 17 77 39Q66 16 51 18Q32 22 24 40');
 a+=pair(el(ink,43,33,1.65,2.15)+el('#f5a394',39,37,2.6,1.35))+line('M47.5 37Q50 40 52.5 37','#a65652',1.05);
 a+='<g transform="translate(10 0) scale(.8 .68)">';
 if(hat==='leaf')a+=line('M48 18Q46 12 50 8','#59712f',1.8)+leaf(49,11,198,.56)+leaf(48,13,-9,.65);
 if(hat==='beret')a+=p('#90365e','M23 33Q10 13 44 10L46 5L50 6L49 10Q72 8 76 25Q52 19 23 33',ink)+p('#c66689','M25 24Q24 15 42 14Q31 17 25 24')+flower(32,23,.7);
 if(hat==='bow')a+=p('#d46180','M33 20Q8 0 16 27L31 22L35 38L40 32L36 22Q61 20 48 6Z',ink)+el('#f2a7ae',34,20,4);
 if(hat==='daisyHat'||hat==='vine'){
  for(let i=0;i<6;i++){const x=24+i*10,y=18+(i-2.5)**2*1.7;a+=leaf(x,y,230+i*12,.47)+flower(x,y,.83,i%2?cream:'#efb4d0')}
  if(hat==='vine')a+=grapes(21,27)+grapes(65,22)+leaf(48,18,-28,.6);
 }
 a+='</g>';
 if(!hat&&sun)a+=p('#e9c793','M13 29Q17 22 29 18Q35 2 50 3Q65 2 71 18Q83 21 87 29Q50 10 13 29Z','#9c704f',.9)+line('M29 18Q48 11 71 18','#b48258',2.5)+leaf(70,16,239,.62)+leaf(70,17,-1,.46)+flower(69,15,.87);
 if(charm==='specs')a+=line('M37 33a6 5.6 0 1 0 12 0a6 5.6 0 1 0 -12 0M51 33a6 5.6 0 1 0 12 0a6 5.6 0 1 0 -12 0M49 32Q50 31 51 32',ink,1.15);
 a+='<g transform="translate(5 0) scale(.9 .92)">';
 if(charm==='scarf')a+=p('#b83856','M33 55Q53 64 68 54L69 62L59 65L72 84L61 82L52 66Q39 66 32 61Z',ink)+line('M42 59L40 64M51 60L50 65M58 74L65 71M61 79L68 76',cream,1.7);
 if(charm==='bag')a+=line('M37 58L68 90','#844735',3)+p('#c27a4e','M56 83L78 79L80 95L60 99Z',ink)+p('#f0b977','M56 83L69 90L78 79Z')+el(ink,69,90,1.6);
 if(charm==='butterfly')a+=p('#c588ce','M71 58Q54 40 60 59L65 61Q62 73 72 62Q84 68 81 58Q94 38 71 58',shade)+line('M70 63L72 55L76 51');
 a+='</g><g transform="translate(6 -2)">';
 if(hand==='book')a+=p('#793258','M10 86L30 90L26 112L6 108Z',ink)+line('M8 105L25 109',cream,2)+flower(18,97,.67);
 if(hand==='basket'||hand==='bloom'){
  a+=line('M8 101Q18 74 31 101','#804430',2);
  a+=leaf(19,101,220,.68)+leaf(17,100,-15,.65);
  a+=hand==='basket'?grapes(10,94)+grapes(20,93):flower(12,93,1)+flower(21,96,1.1,'#d678a2')+flower(28,93,.8);
  a+=p('#dc9f63','M5 100H34L30 114Q19 117 10 114Z',ink)+line('M7 104H33M10 110H30','#f9da9a',2);
 }
 if(hand==='can')a+=line('M15 98Q23 76 32 98','#456766',3)+p('#78b7ab','M13 96H35V112H13L2 94L7 92L14 101Z','#3d5650')+flower(24,104,.78);
 if(hand==='light')a+=line('M12 99Q20 78 28 99')+p('#ffdc78','M11 98H30L27 116H14Z',ink,2)+el(cream,21,107,5,7)+line('M10 98H31M12 116H29',ink,3);
 return `<svg ${pos} viewBox="0 0 100 132" aria-hidden="true">${a}</g></svg>`;
}
const actors=[['girl','Nữ'],['boy','Nam']];
const unlocked=w=>w.days.length>=3;
const tile=(n,size,x,y)=>`<svg style="filter:contrast(1.08)" x="${x-size/2}" y="${y-size}" width="${size}" height="${size}" viewBox="${200*(n%7)} ${200*Math.floor(n/7)} 200 200" overflow="hidden" aria-hidden="true"><image width="1400" height="600" href="${atlas}"/></svg>`;
const sample=n=>`<span class="oc-sample" aria-hidden="true" style="background-position:${n%7*100/6}% ${Math.floor(n/7)*50}%"></span>`;

function placed(n,size,x,y,slot,who){
 const human=typeof n==="object",small=human||n>=12&&n<20,foot=y-size*(small?.017:.043),w=size*(small?.21:.39);

 const patch=`M${-w*1.25} 2 Q${-w*.9} -6 ${-w*.5} -2 Q${-w*.18} 1 ${w*.12} -.8 Q${w*.44} -3 ${w*.65} -2 Q${w} -5 ${w*1.22} 1 V10 H${-w*1.25}Z`;
 const tuft=(u,v,k)=>`<g transform="translate(${u} ${v}) scale(${k})"><path fill="#6c7726" d="M0 1Q-6-1-10-10Q-2-8 0 1M0 1Q-1-9 5-14Q6-6 0 1M1 1Q6-5 14-6Q11-1 1 1"/><path d="M0 1Q-1-5-6-12Q0-11 0 1M1 1Q2-6 10-10Q8-4 1 1" fill="#a5ae48"/>${petals(4,-6,.59,slot%2?'#f6edcd':'#cc91b7')}</g>`;
 return `<g><ellipse cx="${x+size*.07}" cy="${foot}" rx="${w*1.35}" ry="${size*.072}" fill="url(#ocShade)"/>
 ${human?gardener(who,n,`x="${x-size*.38}" y="${y-size}" width="${size*.76}" height="${size}"`):tile(n,size,x,y)}
 <g transform="translate(${x} ${foot})"><clipPath id="soil${slot}"><path d="${patch}"/></clipPath>
 <g clip-path="url(#soil${slot})"><image href="${BG}" x="${-x}" y="${-foot}" width="900" height="405" preserveAspectRatio="none"/></g>
 ${tuft(-w*.77,1,small?.42:.72)}${tuft(w*.82,0,small?.35:.55)}
 </g></g>`;
}
function composition(slots,who,look){
 const parts=slots.map((id,i)=>{
  const item=goods.find(g=>g[0]===id);if(!item)return null;
  const [x,y,k]=spots[i];
  const crowded=i%3===1 ? slots[i-1]||slots[i+1] : slots[i%3===0?i+1:i-1];
  return {y,html:placed(item[3],Math.min(y-231,item[4]*1.62*k,crowded?(i%3===1?96:124):168),x,y,i)};
 }).filter(Boolean);
 if(who)parts.push({y:401,html:placed(look,125,349,401,6,who)});
 return '<defs><radialGradient id="ocShade"><stop stop-color="#361c3a" stop-opacity=".65"/><stop offset="1" stop-color="#422040" stop-opacity="0"/></radialGradient></defs>'+parts.sort((a,b)=>a.y-b.y).map(x=>x.html).join('');
}

function styleChange(w,a,coins){
 if(!unlocked(w))return 'Hoàn thành đủ bài trong 3 ngày để mở khóa nhân vật.';
 if(a.kind==='hide'){w.actor='';return 'Đã ẩn nhân vật trong vườn.'}
 if(!actors.some(([id])=>id===a.id))return 'Chọn nhân vật trước nhé.';
 const look=worn(a.look),{need,buy,total}=quote(w,look);
 if(need>w.days.length)return 'Chưa đủ ngày để nhận quà.';
 if(total>coins||total!==a.price)return 'Số xu thay đổi. Hãy kiểm tra lại.';
 for(const [id,,price] of buy)w.paid[id]=price;
 Object.assign(w,look,{actor:a.id});
 return 'Đã lưu bộ đồ vào vườn.';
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
 const w={actor:previous?.actor||'',...worn(previous||{}),days:[...new Set([...(previous?.days||[]),...dates])],paid:{...previous?.paid},slots:Array.from({length:spots.length},(_,i)=>previous?.slots?.[i]||'')};
 const coins=()=>w.days.length-Object.values(w.paid).reduce((a,b)=>a+b,0);
 let note=w.days.length>(previous?.days?.length||0)?`+${w.days.length-(previous?.days?.length||0)} xu từ các ngày đã làm đủ bài.`:'';
 if(action&&['saveLook','hide'].includes(action.kind))note=styleChange(w,action,coins());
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
 let state=null,opened=false,selected='glass',busy=false,queued=false,page='decor',trying='',draft=null,category='wear',testing=false;
 const title=id=>goods.find(g=>g[0]===id)?.[1]||'Trống';
 const valid=()=>root.isConnected&&api.active();
function draw(){
 const {w,coins,note}=state;
 const t=D.week.find(d=>d.ago===0),remaining=t.n-t.ok;
 const ready=unlocked(w),ward=page==='wear';
 const g=goods.find(x=>x[0]===selected);
 const avatar=ready&&w.actor;
 const previewActor=trying||avatar||'girl';if(!draft||!ward)draft=worn(w);
 const stage=w.slots.slice();
 if(testing&&!ward&&g&&!stage.includes(selected)){
  const i=[2,3,0,5,1,4].find(i=>!stage[i])??2;stage[i]=selected;
 }
 layer.innerHTML=composition(stage,testing&&ward?previewActor:avatar,testing&&ward?draft:worn(w));
 layer.setAttribute('aria-label',[...w.slots.map(title).filter(t=>t!=='Trống'),avatar?'Người làm vườn':''].filter(Boolean).join(', '));
 const btn=(attr,label,on=false,disabled=false)=>`<button type="button" ${attr} aria-pressed="${on}" ${disabled?'disabled':''}>${label}</button>`;
 const view=(n,label)=>`<div class="oc-window">${sample(n)}</div><b>${label}</b>`;
 const tabs=[['decor','Nội thất'],['garden','Cây và mèo'],['wear','Nhân vật và tủ đồ'],['mine','Kho đồ']];
 const list=goods.filter((a,i)=>page==='mine'?w.paid[a[0]]:page==='decor'?i<10:i>=10);
 const outfit=closet[category];
 const {need,buy,total}=quote(w,draft);
 const missing=Math.max(0,need-w.days.length),next=prizes.find(r=>r[3]>w.days.length);
 const changed=avatar!==previewActor||keys.some(k=>draft[k]!==worn(w)[k]);
 const saveLabel=missing?'Còn '+missing+' ngày đủ bài':total>coins?'Thiếu '+(total-coins)+' xu':total?'Mua và mặc · '+total+' xu':changed?'Mặc vào vườn':'Đang mặc';
 const wardrobe=`<div class="oc-progress"><b>${catalog.filter(r=>available(w,r)).length}/${catalog.length} món</b>
 <progress max="${next?.[3]||28}" value="${Math.min(28,w.days.length)}" aria-label="Ngày hoàn thành"></progress>
 <span>${next?'Còn '+(next[3]-w.days.length)+' ngày đủ bài để nhận '+next[1]:'Đã mở hết quà ngày học'}</span></div>
 <div class="oc-grid oc-room">
 <div class="oc-preview">
 <div class="oc-window">${gardener(previewActor,draft)}</div>
 <div class="mq-line">${actors.map(([id,name])=>btn('data-try="'+id+'"',name,previewActor===id)).join('')}</div>
 ${buy.length?'<small>Mua thêm '+buy.map(r=>r[1]).join(' · ')+'</small>':''}
 <button class="mq-main" type="button" data-save-look ${!changed||missing||total>coins?'disabled':''}>${saveLabel}</button>
 <div class="mq-line"><button type="button" data-shuffle>Phối ngẫu nhiên</button>${avatar?'<button type="button" data-hideactor>Ẩn nhân vật</button>':''}</div></div>
 <div><div class="mq-line oc-sections">${keys.map(k=>btn('data-section="'+k+'"',groups[k],k===category)).join('')}</div>
 <div class="oc-items oc-options">${outfit.map(([id,name,price,day])=>btn('data-option="'+id+'"',gardener(previewActor,{...draft,[category]:id})+'<b>'+name+'</b><small>'+(day?(day>w.days.length?'Quà ngày '+day:'Đã nhận'):!price?'Miễn phí':w.paid[id]?'Đã có':price+' xu')+'</small>',draft[category]===id)).join('')}</div>
 <small>Mỗi ngày làm đủ bài được 1 xu. Ngày nhận quà tính cộng dồn, không cần liên tiếp. Hai nhân vật dùng chung tủ đồ.</small>
 </div></div>`;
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
  if('preview'in a){testing=!testing;draw();if(testing){art.parentElement.scrollLeft=Math.max(0,art.parentElement.scrollWidth*(page==='wear' ? .38 : .3)-art.parentElement.clientWidth/2);art.scrollIntoView({block:'center'})}return}
  testing=false;
  if('shop'in a){opened=!opened;if(opened){page='decor';selected='glass'}}
  if('ward'in a){opened=true;page='wear';testing=true;trying='';draft=null;category='wear'}
  if(a.page){page=a.page;testing=page==='wear';selected=page==='mine'?(goods.find(x=>state.w.paid[x[0]])?.[0]||''):page==='garden'?'daisy':'glass';trying='';draft=null;category='wear'}
  if(a.try){trying=a.try;testing=true}
  if(a.section){category=a.section;testing=true}
  if('option' in a){draft[category]=a.option;testing=true}
  if('shuffle' in a){
   for(const k of keys){
    const choices=closet[k].filter(r=>available(state.w,r)||!r[2]&&!r[3]);
    draft[k]=choices[Math.floor(Math.random()*choices.length)][0];
   }
   testing=true;
  }
  if('saveLook' in a){
   const action={kind:'saveLook',id:trying||state.w.actor||'girl',price:quote(state.w,draft).total,look:{...draft}};
   trying='';draft=null;return refresh(action)
  }
  if('hideactor'in a){trying='';draft=null;category='wear';return refresh({kind:'hide'})}
  if(a.pick)selected=a.pick;
  if('buy'in a)return refresh({kind:'buy',id:selected});
  if('put'in a)return refresh({kind:'put',id:selected,at:+a.put});
  if('remove'in a)return refresh({kind:'remove',id:selected});
  state.note='';draw();
  if((a.pick)&&window.matchMedia('(max-width: 650px)').matches)root.querySelector('.oc-preview')?.scrollIntoView({block:'nearest'});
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

