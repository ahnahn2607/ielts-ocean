/* Mossy English · Vườn nho
   Giàn nho của tuần: mỗi bài cô giao là một quả nho trong suốt, tick xong thì đậu thành quả thật.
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
function grapeCol(r){return r<.4?mix('#A3C25A','#8E6A86',r/.4):mix('#8E6A86','#3E1A48',(r-.4)/.6)}

/* xếp quả thành chùm: hàng trên rộng, hẹp dần xuống dưới */
function bunchPos(n){const seq=n<=6?[3,2,1,1]:[3,3,2,2,1,1,1,1,1,1];const rows=[];let left=n,i=0;while(left>0){const k=Math.min(seq[Math.min(i,seq.length-1)],left);rows.push(k);left-=k;i++}
  const P=[];rows.forEach((k,ri)=>{for(let j=0;j<k;j++)P.push([(j-(k-1)/2)*27+(ri%2?2:-2),ri*23])});return P}

const BG=(document.currentScript&&document.currentScript.src?document.currentScript.src.replace(/garden\.js.*$/,''):'')+'img/garden-bg.jpg?v=2';
const BX=i=>160+i*84, BEAM=60, CH=[[726,60],[758,104],[790,72],[820,114],[848,66]];

function scene(D,o){
  const W=900,H=340,src=BG;
  let s=`<svg class="gd-svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="gdT gdS"><title id="gdT">Giàn nho tuần này</title><desc id="gdS">${D.week.reduce((a,d)=>a+d.ok,0)} trên ${D.week.reduce((a,d)=>a+d.n,0)} bài của tuần đã thành quả nho. ${D.earned.length} chuông gió đã treo.</desc>
  <defs>
    <clipPath id="gdClip"><rect width="${W}" height="${H}" rx="18"/></clipPath>
    <radialGradient id="gdGl" cx=".32" cy=".28" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".35"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#FFF6C0" stop-opacity=".45"/></radialGradient>
${Array.from({length:8},(_,q)=>{const c=grapeCol(q/7);return `<radialGradient id="gdG${q}" cx=".6" cy=".66" r=".72" fx=".64" fy=".72"><stop offset="0" stop-color="${mix(c,'#FFE3A0',.55)}"/><stop offset=".38" stop-color="${mix(c,'#FFE3A0',.12)}"/><stop offset=".78" stop-color="${c}"/><stop offset="1" stop-color="${mix(c,'#12051A',.62)}"/></radialGradient>`}).join('')}
    <radialGradient id="gdBloom" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#E9E2F2" stop-opacity=".45"/><stop offset=".6" stop-color="#E9E2F2" stop-opacity=".12"/><stop offset="1" stop-color="#E9E2F2" stop-opacity="0"/></radialGradient>
    <radialGradient id="gdBead" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#FFFDF0" stop-opacity=".6"/><stop offset=".7" stop-color="#EEF4D0" stop-opacity=".42"/><stop offset="1" stop-color="#FFFDF0" stop-opacity=".4"/></radialGradient>
    <filter id="gdBlur1" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="1.2"/></filter>
    <radialGradient id="gdBud" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFFDE8"/><stop offset=".6" stop-color="#F4F3C4"/><stop offset="1" stop-color="#D9E79A"/></radialGradient>
    <radialGradient id="gdHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFFDE6" stop-opacity=".9"/><stop offset="1" stop-color="#FFFDE6" stop-opacity="0"/></radialGradient>
    <linearGradient id="gdGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".5" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></linearGradient>
    <filter id="gdPaint" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.5"/></filter>
    <filter id="gdSoft2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="gdShadow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
  </defs>
  <g clip-path="url(#gdClip)">
  <image href="${src}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>`;
  /* chùm nho theo ngày */
  D.week.forEach(d=>{
    const x=BX(d.i),top=BEAM+66,P=bunchPos(d.n),isT=d.ago===0;
    const tip=DN[d.i]+' '+d.dt.getDate()+'/'+(d.dt.getMonth()+1)+(d.n?': '+d.ok+'/'+d.n+' bài xong':': nghỉ');
    s+=`<g class="gd-b${isT?' gd-today':''}" data-day="${d.i}" tabindex="0" role="button" aria-label="${esc(tip)}"><title>${esc(tip+(d.n?'\n'+d.slots.map(z=>(z.on?'✓ ':'○ ')+z.task).join('\n'):''))}</title>`;
    s+=`<rect class="gd-hit" x="${x-42}" y="${BEAM+30}" width="84" height="${200}" rx="14" fill="#FFFBE0" fill-opacity="0"/>`;
    if(d.n){
      const bot=top+(P.length?P[P.length-1][1]:0);
      s+=`<ellipse cx="${x}" cy="${(top+bot)/2+10}" rx="38" ry="${(bot-top)/2+26}" fill="#3E5A20" opacity=".22" filter="url(#gdShadow)"/>`;
      s+=`<path d="M${x},${BEAM+30} C${x-7},${BEAM+44} ${x+6},${top-24} ${x},${top-10}" fill="none" stroke="#6C5A2E" stroke-width="3.2" stroke-linecap="round"/>`;
      s+=`<g fill="none" stroke="#7C7A3A" stroke-width="1.6" stroke-linecap="round" opacity=".7">`+P.map(([dx,dy])=>{const vx=dx,vy=dy+10,L=Math.hypot(vx,vy)||1,ex=x+dx-vx/L*13,ey=top+dy-vy/L*13;return L<16?'':`<path d="M${x},${top-10} Q${x+dx*.3},${top+dy*.3} ${ex.toFixed(1)},${ey.toFixed(1)}"/>`}).join('')+'</g>';
      s+=`<g class="gd-bunch">`;
      P.forEach(([dx,dy],j)=>{const z=d.slots[j],cx=x+dx,cy=top+dy;
        const rr=14+((j*7+d.i*3)%5)*.35;
        if(z.state==='g'){const q=Math.min(7,Math.round(z.r*7));
          s+=`<g class="gd-g${o.fresh&&o.fresh.has(d.dt.getDate()+'_'+z.id)?' gd-pop':''}" style="transform-origin:${cx}px ${cy}px">
            <circle cx="${cx}" cy="${cy}" r="${rr}" fill="url(#gdG${q})"/>
            <circle cx="${cx}" cy="${cy}" r="${rr}" fill="url(#gdBloom)"/>
            <circle cx="${cx-rr*.38}" cy="${cy-rr*.42}" r="${rr*.2}" fill="#FFFDF4" opacity=".75" filter="url(#gdBlur1)"/></g>`}
        else{const w=z.state==='w',t=z.state==='t';
          s+=`<g opacity="${w?.4:1}">${t?`<circle cx="${cx}" cy="${cy}" r="${rr+7}" fill="url(#gdHalo)"/>`:''}
            <circle cx="${cx}" cy="${cy}" r="${rr-1}" fill="url(#gdBead)" stroke="#FFFDF0" stroke-opacity="${t?.95:.7}" stroke-width="1.1"/>
            <path d="M${cx-rr*.62},${cy-rr*.15} A${rr*.66},${rr*.66} 0 0 1 ${cx-rr*.05},${cy-rr*.68}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/></g>`}});
      s+='</g>';
    }else{s+=`<path d="M${x},${BEAM+28} c6,14 -8,22 0,32 c6,8 14,-2 7,-8 c-5,-4 -9,2 -5,6" fill="none" stroke="#7E9A3C" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`}
    const ly=Math.max(top+(P.length?P[P.length-1][1]:0)+40,BEAM+186);
    s+=`<g transform="translate(${x} ${ly})"><rect x="-27" y="-13" width="54" height="23" rx="11.5" fill="${isT?'#5A2348':'#FFFDF2'}" fill-opacity="${isT?.95:.78}"/><text text-anchor="middle" y="3.5" class="gd-tx" fill="${isT?'#FFFBF6':'#3A1530'}">${isT?'Nay':DN[d.i]}${d.n?' '+d.ok+'/'+d.n:''}</text></g>`;
    s+='</g>';
  });
  /* dải giấy ước và lời nhắn của cô */
  const strip=(x,len,w,h,col,key,label,empty)=>`<g class="gd-sw" data-strip="${key}" tabindex="0" role="button" aria-label="${esc(label)}" style="transform-origin:${x}px ${BEAM}px;animation-delay:-${(x%7)*.4}s"><title>${esc(label)}</title><line x1="${x}" y1="${BEAM}" x2="${x}" y2="${BEAM+len}" stroke="#7A5636" stroke-width="1.3"/><circle cx="${x}" cy="${BEAM+len}" r="2.4" fill="#C0392B"/>
    <rect x="${x-w/2+2}" y="${BEAM+len+5}" width="${w}" height="${h}" rx="2" fill="#3E5A20" opacity=".18" filter="url(#gdSoft2)"/>
    <rect x="${x-w/2}" y="${BEAM+len+2}" width="${w}" height="${h}" rx="2" fill="${empty?'#FFFDF2':col}" fill-opacity="${empty?.6:.95}" stroke="${empty?'#5A2348':'none'}" stroke-opacity=".45" stroke-dasharray="${empty?'4 3':'none'}" filter="url(#gdPaint)"/>
    ${empty?`<text x="${x}" y="${BEAM+len+2+h/2+5}" text-anchor="middle" class="gd-tx" fill="#5A2348">+</text>`:Array.from({length:Math.floor((h-16)/9)},(_,i)=>`<circle cx="${x-w/2+6+((i*7)%(w-10))}" cy="${BEAM+len+10+i*9}" r="${1.6+(i%3)*.6}" fill="${['#fff','#F6E7A0',mix(col,'#5A2348',.35)][i%3]}" opacity=".85"/>`).join('')}</g>`;
  s+=strip(74,26,26,118,'#F7C6D3','wish',o.wish?'Điều ước: '+o.wish:'Viết điều ước của em',!o.wish);
  if(o.tmsg)s+=strip(110,44,22,92,'#CFE3F4','tmsg','Lời nhắn của cô: '+o.tmsg,false);
  /* chuông gió huy hiệu: chuông thuỷ tinh kiểu fūrin */
  const show=D.earned.slice(-5);
  const bell=(x,len,b,ghost)=>{const y=BEAM+len,c=ghost?'#FFFFFF':b.c;
    return `<g class="gd-sw" data-badge="${ghost?'':b.id}" tabindex="0" role="button" aria-label="${esc(ghost?'Chuông gió đầu tiên: tick xong một bài':'Chuông gió: '+b.n)}" style="transform-origin:${x}px ${BEAM}px;animation-delay:-${(x%11)*.35}s" opacity="${ghost?.65:1}">
      <title>${esc(ghost?'Tick xong bài đầu tiên để treo chuông gió đầu tiên':b.n+' · '+b.h)}</title>
      <line x1="${x}" y1="${BEAM}" x2="${x}" y2="${y}" stroke="#7A5636" stroke-width="1.1" opacity=".85"/>
      ${ghost?'':`<circle cx="${x}" cy="${y+12}" r="20" fill="${b.c}" opacity=".35" filter="url(#gdShadow)"/>`}
      <path d="M${x-15},${y+23} C${x-15},${y+4} ${x-8},${y} ${x},${y} C${x+8},${y} ${x+15},${y+4} ${x+15},${y+23} Z" fill="${c}" fill-opacity="${ghost?.3:.5}" stroke="${ghost?'#5A2348':'#fff'}" stroke-opacity="${ghost?.45:.8}" stroke-width="1" stroke-dasharray="${ghost?'3 3':'none'}"/>
      ${ghost?'':`<path d="M${x-15},${y+23} C${x-15},${y+4} ${x-8},${y} ${x},${y} C${x+8},${y} ${x+15},${y+4} ${x+15},${y+23} Z" fill="url(#gdGlass)" opacity=".7"/>
      <circle cx="${x-6}" cy="${y+13}" r="2.6" fill="${mix(b.c,'#3A1530',.3)}" opacity=".75"/><circle cx="${x+5}" cy="${y+16}" r="2.2" fill="${mix(b.c,'#3A1530',.15)}" opacity=".7"/><circle cx="${x+1}" cy="${y+8}" r="1.7" fill="#fff"/><circle cx="${x+8}" cy="${y+9}" r="1.3" fill="#F6E7A0"/>
      <path d="M${x-10},${y+7} C${x-9},${y+3} ${x-5},${y+1.5} ${x-2},${y+1.5}" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/>`}
      <ellipse cx="${x}" cy="${y+23}" rx="15" ry="2.6" fill="none" stroke="${ghost?'#5A2348':'#fff'}" stroke-opacity="${ghost?.4:.85}" stroke-width="1.2"/>
      <line x1="${x}" y1="${y+10}" x2="${x}" y2="${y+36}" stroke="#7A5636" stroke-width="1"/><circle cx="${x}" cy="${y+26}" r="2" fill="#C0392B"/>
      <rect x="${x-6.5}" y="${y+36}" width="13" height="40" rx="1.5" fill="${ghost?'#FFFDF2':b.p}" fill-opacity="${ghost?.55:.95}" stroke="${ghost?'#5A2348':'none'}" stroke-opacity=".4" stroke-dasharray="${ghost?'3 3':'none'}" filter="url(#gdPaint)"/>
      ${ghost?'':[0,1,2,3].map(i=>`<circle cx="${x-2+(i%2)*4}" cy="${y+44+i*8}" r="${1.4+(i%2)*.6}" fill="${i%2?'#fff':mix(b.p,'#3A1530',.35)}" opacity=".8"/>`).join('')}
    </g>`};
  if(show.length)show.forEach((b,i)=>{s+=bell(CH[i][0],CH[i][1],b,false)});else s+=bell(CH[1][0],CH[1][1],null,true);
  /* nho trong giỏ (giỏ đã vẽ sẵn trong tranh nền) */
  const bxX=772,bxY=290;
  s+=`<g class="gd-basket" data-basket tabindex="0" role="button" aria-label="Giỏ nho: ${D.harvest} chùm"><title>Giỏ nho: ${D.harvest} chùm đã hái (tuần làm từ 80% số bài)</title><rect x="${bxX-52}" y="${bxY-50}" width="104" height="84" fill="transparent"/>`;
  const pile=Math.min(D.harvest,5);
  for(let k=0;k<pile;k++){const px=bxX-30+k*15,py=bxY-(k%2)*5;for(let q=0;q<6;q++){const qx=px+[0,9,4.5,-4.5,4.5,0][q]-4,qy=py+[0,0,8,8,15,0][q]-20;s+=`<circle cx="${qx}" cy="${qy}" r="6.2" fill="url(#gdG${6+(k+q)%2})"/><circle cx="${qx}" cy="${qy}" r="6.2" fill="url(#gdBloom)"/>`}}
  s+=`<g transform="translate(${bxX} ${bxY+16})"><rect x="-24" y="-11" width="48" height="21" rx="10.5" fill="#FFFDF2" fill-opacity=".88"/><text text-anchor="middle" y="4" class="gd-tx" fill="#3A1530">${D.harvest} chùm</text></g></g>`;
  s+='</g></svg>';
  return s;
}

function css(){
  if(document.getElementById('gdCss'))return;
  const st=document.createElement('style');st.id='gdCss';st.textContent=`
.gd{display:grid;gap:12px}
.gd-art{border-radius:18px;overflow:hidden;line-height:0;border:1px solid var(--line);background:#DDEB9C}
.gd-hint{display:none;margin:-6px 0 0;font-size:12px;color:var(--mute)}
.gd-svg{width:100%;height:auto;display:block}
.gd-tx{font:600 12px 'Be Vietnam Pro',system-ui,sans-serif}
.gd-b,.gd-sw,.gd-basket{cursor:pointer;outline:none}
.gd-b:focus-visible .gd-hit,.gd-b:hover .gd-hit{fill-opacity:.28}
.gd-sw:focus-visible,.gd-basket:focus-visible{filter:drop-shadow(0 0 4px #fff)}
.gd-sw{animation:gdSw 3.6s ease-in-out infinite alternate;transform-box:view-box}
.gd-g{transform-box:view-box}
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
@media(max-width:640px){.gd-art{overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.gd-art::-webkit-scrollbar{display:none}.gd-svg{width:700px;max-width:none}.gd-hint{display:block}.gd-stats{grid-template-columns:1fr 1fr}.gd-stats .gd-st:first-child{grid-column:1/-1}}
`;document.head.appendChild(st);
}

const prevDone={};
function mount(box,o){
  if(!box)return;css();
  const D=compute(o),key=o.id||'me';
  /* quả mới tick từ lần vẽ trước sẽ bật ra */
  const nowSet=new Set();D.week.forEach(d=>d.slots.forEach(z=>{if(z.on)nowSet.add(d.dt.getDate()+'_'+z.id)}));
  const fresh=new Set();if(prevDone[key])nowSet.forEach(k=>{if(!prevDone[key].has(k))fresh.add(k)});prevDone[key]=nowSet;
  const wkN=D.week.reduce((a,d)=>a+d.n,0),wkOk=D.week.reduce((a,d)=>a+d.ok,0);
  const lvPct=D.nx?Math.round((D.total-D.lv[0])/(D.nx[0]-D.lv[0])*100):100;
  const who=o.teacher?(o.name||'em'):'em';
  const defCap=o.teacher?`Tuần này ${esc(o.name||'em')} đã làm ${wkOk}/${wkN} bài. Bấm vào chùm nho để xem bài từng ngày.`:'Mỗi bài cô giao là một quả nho trong suốt, tick xong thì quả đậu thành nho thật. Giữ chuỗi ngày học thì nho chín tím nhanh hơn. Bấm vào chùm nho, chuông gió hay dải giấy để xem.';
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
  if(art.scrollWidth>art.clientWidth+4){const t=art.querySelector('.gd-today');const i=t?+t.dataset.day:0;art.scrollLeft=Math.max(0,(160+i*84)/900*art.scrollWidth-art.clientWidth/2)}
  art.onclick=e=>act(e.target);
  art.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&act(e.target))e.preventDefault()};
  function openWish(){const w=box.querySelector('#gdWish');if(!w)return;
    w.innerHTML=`<input id="gdWi" maxlength="120" placeholder="Reading 6.0 vào tháng 3" value="${esc(o.wish||'')}" aria-label="Điều ước"><button class="btn" type="button" data-wsave style="height:38px">Treo lên giàn</button>`;
    const i=w.querySelector('#gdWi');i.focus();
    const sv=()=>{const v=i.value.trim().slice(0,120);o.onWish&&o.onWish(v)};
    w.querySelector('[data-wsave]').onclick=sv;i.onkeydown=e=>{if(e.key==='Enter')sv()}}
  const we=box.querySelector('[data-wedit]');if(we)we.onclick=openWish;
}
window.MossyGarden={mount,compute,BADGES,LEVELS};
})();
