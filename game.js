/* Mossy English · game hoá: XP, cấp rêu, chuỗi ngày, mục tiêu ngày, bảng xếp hạng tuần.
   MossyGame.init({fb, user}) · MossyGame.award(xp, lý do) · MossyGame.hud(el)
   XP lưu trong máy theo từng tài khoản, đồng bộ lên Firestore board/{uid} để xếp hạng. Trang khác (Mắt Xích) để XP chờ ở localStorage 'mossy.game.pending'. */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LV=[[0,'Bào tử','🌱'],[100,'Rêu non','🌿'],[300,'Rêu xanh','🍀'],[700,'Thảm rêu','🪴'],[1500,'Đồi rêu','⛰️'],[3000,'Rừng rêu','🌳'],[6000,'Thần rừng rêu','🦌']];
const GOAL=50;
let io=null,saveT=null,boardErr='';
const dk=d=>{const x=d||new Date();return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const wkKey=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return dk(d)};
const who=()=>{const u=io&&io.user&&io.user();return u&&u.email?u.email.toLowerCase():'khach'};
const KEY=()=>'mossy.game.'+who();
function load(){try{const s=JSON.parse(localStorage.getItem(KEY())||'{}');return{xp:+s.xp||0,days:s.days||{},best:+s.best||0,earned:s.earned||{}}}catch(e){return{xp:0,days:{},best:0,earned:{}}}}
function store(s){try{localStorage.setItem(KEY(),JSON.stringify(s))}catch(e){}}
function level(xp){let i=0;while(i<LV.length-1&&xp>=LV[i+1][0])i++;const cur=LV[i],nx=LV[i+1];return{i,name:cur[1],icon:cur[2],from:cur[0],to:nx?nx[0]:null,next:nx?nx[1]:null}}
function streak(s){let n=0;const d=new Date();if(!((s.days[dk(d)]||0)>=10))d.setDate(d.getDate()-1);
  while((s.days[dk(d)]||0)>=10){n++;d.setDate(d.getDate()-1)}return n}
function weekXp(s){const d=new Date(),out=[];d.setHours(0,0,0,0);const m=new Date(d);m.setDate(d.getDate()-((d.getDay()+6)%7));let t=0;
  for(let i=0;i<7;i++){const x=new Date(m);x.setDate(m.getDate()+i);t+=s.days[dk(x)]||0}return t}

/* ---- cộng XP ---- */
function award(n,why,eventId){
  n=Math.round(+n||0);if(n<=0)return;
  const s=load(),before=level(s.xp).i,today=dk();
  if(eventId && Object.prototype.hasOwnProperty.call(s.earned,eventId))return;
  if(eventId)s.earned[eventId]=1;
  s.xp+=n;s.days[today]=(s.days[today]||0)+n;
  const keys=Object.keys(s.days).sort();while(keys.length>120)delete s.days[keys.shift()];
  const st=streak(s);if(st>s.best)s.best=st;store(s);
  const after=level(s.xp);
  pop('+'+n+' XP'+(why?' · '+why:''));
  if(after.i>before)setTimeout(()=>pop(after.icon+' Lên cấp: '+after.name+'!',true),700);
  if((s.days[today]-n)<GOAL&&s.days[today]>=GOAL)setTimeout(()=>pop('🎯 Xong mục tiêu hôm nay!',true),1200);
  paint();sync();
}
function pending(){try{const p=JSON.parse(localStorage.getItem('mossy.game.pending')||'[]');if(p.length){localStorage.removeItem('mossy.game.pending');p.forEach(([n,w])=>award(n,w))}}catch(e){}}

/* ---- thông báo nổi ---- */
function pop(t,big){
  let w=document.getElementById('mgPop');if(!w){w=document.createElement('div');w.id='mgPop';w.setAttribute('aria-live','polite');document.body.appendChild(w)}
  const e=document.createElement('div');e.className='mg-pop'+(big?' big':'');e.textContent=t;w.appendChild(e);
  setTimeout(()=>e.classList.add('out'),big?2600:1500);setTimeout(()=>e.remove(),big?3100:2000);
}

/* ---- khung HUD trên Tổng quan ---- */
let hudEl=null;
function hud(el){hudEl=el;paint()}
function paint(){
  if(!hudEl)return;
  const s=load(),L=level(s.xp),st=streak(s),td=s.days[dk()]||0,pct=L.to?Math.round((s.xp-L.from)/(L.to-L.from)*100):100;
  const monday=new Date();monday.setHours(0,0,0,0);monday.setDate(monday.getDate()-((monday.getDay()+6)%7));
  const week=['T2','T3','T4','T5','T6','T7','CN'].map((label,i)=>{const d=new Date(monday);d.setDate(d.getDate()+i);const xp=s.days[dk(d)]||0,now=dk(d)===dk();return `<div class="mg-day ${xp>=10?'grown':''} ${now?'today':''}" title="${label}: ${xp} XP" ${now?'aria-current="date"':''}><span>${label}</span><i aria-hidden="true">${xp>=10?'✿':xp?'·':'○'}</i><small>${xp} XP</small></div>`}).join('');
  const ranks=LV.map((r,i)=>`<div class="mg-rank ${i<L.i?'passed':i===L.i?'current':''}" title="${esc(r[1])} · ${r[0]} XP" ${i===L.i?'aria-current="step"':''}><span aria-hidden="true">${r[2]}</span><small>${esc(r[1])}</small></div>`).join('');
  hudEl.innerHTML=`<section class="mg-hud mg-forest" aria-label="Tiến độ học tập"><div class="mg-landscape"><div class="mg-level-art" aria-hidden="true">${L.icon}</div><div class="mg-overview"><span>Khu rừng của em</span><h3>${esc(L.name)}</h3><strong>${s.xp.toLocaleString('vi-VN')} XP</strong><div class="mg-bar" role="progressbar" aria-label="Tiến độ lên cấp" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div><small>${L.to?`Còn ${(L.to-s.xp).toLocaleString('vi-VN')} XP lên ${esc(L.next)}`:'Đã đạt cấp cao nhất'}</small></div></div>
  <div class="mg-details"><div class="mg-metrics"><div><b>${st} ngày</b><small>Chuỗi học · tốt nhất ${Math.max(s.best,st)}</small></div><div><b>${td}/${GOAL} XP</b><small>${td>=GOAL?'Đã đạt mục tiêu':'Mục tiêu hôm nay'}</small></div><div><b>${weekXp(s)} XP</b><small>Tuần này</small></div></div><div class="mg-week" aria-label="Hoạt động tuần này">${week}</div><div class="mg-rankpath" aria-label="Các cấp độ rêu">${ranks}</div><button class="btn" type="button" data-mgboard>🏆 Bảng xếp hạng</button></div></section>
  <details class="mg-help"><summary>Cách kiếm XP và giữ chuỗi học</summary><p class="small">Xong bài trong lịch +10 · từ vựng đúng ngay +2, xong lượt +10, xong màn +50 · dictation đúng hết một câu +2 · câu mở bài Mắt Xích đạt +5. Học từ 10 XP mỗi ngày để giữ chuỗi.</p></details>`;
  hudEl.querySelector('[data-mgboard]').onclick=board;
}
/* ---- Firestore: board/{uid} ---- */
const FB='https://www.gstatic.com/firebasejs/10.12.2/';
let FS=null;
async function fs(){
  if(FS)return FS;
  try{const [A,F,U]=await Promise.all([import(FB+'firebase-app.js'),import(FB+'firebase-firestore.js'),import(FB+'firebase-auth.js')]);
    const app=A.getApp();FS={F,db:F.getFirestore(app),auth:U.getAuth(app)};return FS}catch(e){return null}
}
function nameOf(u){const n=(u.displayName||'').trim();if(n)return n.split(/\s+/).slice(-1)[0].slice(0,20);return (u.email||'Học viên').split('@')[0].replace(/[0-9._-]+$/,'').slice(0,12)||'Học viên'}
function sync(){clearTimeout(saveT);saveT=setTimeout(async()=>{
  const f=await fs();if(!f)return;const u=f.auth.currentUser;if(!u)return;
  const s=load(),L=level(s.xp);
  try{await f.F.setDoc(f.F.doc(f.db,'board',u.uid),{name:nameOf(u),xp:s.xp,wxp:weekXp(s),wk:wkKey(),streak:streak(s),lv:L.i,at:f.F.serverTimestamp()});boardErr=''}
  catch(e){boardErr=String(e&&e.code||e)}
},1500)}
async function board(){
  let m=document.getElementById('mgBoard');
  if(!m){m=document.createElement('div');m.id='mgBoard';m.className='mg-modal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Bảng xếp hạng');document.body.appendChild(m);
    m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-mgclose]'))m.hidden=true;const t=e.target.closest('[data-mgtab]');if(t){m.dataset.tab=t.dataset.mgtab;fill(m)}});
    addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden)m.hidden=true})}
  m.hidden=false;m.dataset.tab=m.dataset.tab||'w';m.innerHTML='<div class="mg-box"><p class="small">Đang tải bảng xếp hạng…</p></div>';
  sync();await new Promise(r=>setTimeout(r,1700));fill(m);
}
async function fill(m){
  const tab=m.dataset.tab,f=await fs(),me=f&&f.auth.currentUser;let rows=[],err='';
  if(!f||!me)err='Đăng nhập để vào bảng xếp hạng.';
  else try{const q=await f.F.getDocs(f.F.query(f.F.collection(f.db,'board'),f.F.orderBy(tab==='w'?'wxp':'xp','desc'),f.F.limit(30)));
    rows=q.docs.map(d=>Object.assign({id:d.id},d.data())).filter(r=>tab!=='w'||r.wk===wkKey());}
  catch(e){err=/permission/i.test(String(e&&e.code||e))?'Bảng xếp hạng chưa mở: cô cần thêm quy tắc "board" vào Firestore Rules.':'Chưa tải được bảng xếp hạng. Thử lại sau.'}
  const medal=i=>['🥇','🥈','🥉'][i]||(i+1);
  m.innerHTML=`<div class="mg-box"><div class="mg-bh"><h3>🏆 Bảng xếp hạng</h3><button class="btn" type="button" data-mgclose aria-label="Đóng">✕</button></div>
   <div class="seg" role="tablist"><button type="button" role="tab" data-mgtab="w" aria-selected="${tab==='w'}">Tuần này</button><button type="button" role="tab" data-mgtab="a" aria-selected="${tab==='a'}">Tổng</button></div>
   ${err?`<p class="small">${esc(err)}</p>`:rows.length?`<ol class="mg-rows">${rows.map((r,i)=>`<li class="${me&&r.id===me.uid?'me':''}"><span class="mg-rk">${medal(i)}</span><span class="mg-nm">${LV[r.lv|0]?LV[r.lv|0][2]:''} ${esc(r.name||'Học viên')}${me&&r.id===me.uid?' (em)':''}</span><span class="mg-xp">${(tab==='w'?r.wxp:r.xp)|0} XP</span><span class="small">🔥${r.streak|0}</span></li>`).join('')}</ol>`:'<p class="small">Tuần này chưa ai có XP. Làm một bài để lên bảng đầu tiên!</p>'}
   <p class="small">Bảng tuần tính lại từ thứ Hai. Chỉ hiện tên gọi, không hiện email.</p></div>`;
}

/* ---- CSS ---- */
const css=`.mg-hud{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;padding:14px 16px;border-radius:18px;background:var(--m-card,#FFFBF6);border:1px solid var(--m-line,#E6DAE2);margin:0 0 6px}
.mg-hud>div{display:flex;gap:10px;align-items:center}.mg-hud b{display:block;font-size:15px}.mg-hud .small{display:block}
.mg-lv{flex:1 1 240px}.mg-lv>div{flex:1}.mg-ic{font-size:30px;line-height:1}.mg-bar{height:8px;border-radius:8px;background:#F1E1F0;overflow:hidden;margin-top:6px}.mg-bar i{display:block;height:100%;background:linear-gradient(90deg,#66752A,#9DB04A);transition:width .5s cubic-bezier(.23,1,.32,1)}
.mg-fl{font-size:28px}.mg-fl.off{filter:grayscale(1);opacity:.45}.mg-how{margin:0 0 14px}
#mgPop{position:fixed;left:50%;bottom:88px;transform:translateX(-50%);display:grid;gap:6px;justify-items:center;z-index:9999;pointer-events:none}
.mg-pop{padding:8px 14px;border-radius:999px;background:#3A1530;color:#FFFBF6;font-weight:700;font-size:14px;box-shadow:0 8px 24px rgba(58,21,48,.25);transition:opacity .4s,transform .4s cubic-bezier(.23,1,.32,1);@starting-style{opacity:0;transform:translateY(10px) scale(.96)}}
.mg-pop.big{background:#66752A;font-size:16px;padding:10px 18px}.mg-pop.out{opacity:0;transform:translateY(-8px)}
.mg-modal{position:fixed;inset:0;background:rgba(46,31,40,.45);display:grid;place-items:center;z-index:9998;padding:16px}.mg-modal[hidden]{display:none}
.mg-box{background:#FFFBF6;border-radius:20px;padding:18px;width:min(460px,100%);max-height:85vh;overflow:auto}.mg-bh{display:flex;justify-content:space-between;align-items:center}.mg-bh h3{margin:0}
.mg-box .seg{display:flex;gap:6px;margin:10px 0}.mg-box .seg button{flex:1;padding:8px;border-radius:10px;border:1px solid #E6DAE2;background:#fff;font:inherit;cursor:pointer}.mg-box .seg [aria-selected=true]{background:#5A2348;color:#FFFBF6;border-color:#5A2348}
.mg-rows{list-style:none;margin:0;padding:0;display:grid;gap:6px}.mg-rows li{display:grid;grid-template-columns:36px 1fr auto auto;gap:8px;align-items:center;padding:8px 10px;border-radius:12px;background:#F8F1F4}.mg-rows li.me{background:#E3EA9A}
.mg-rk{font-weight:700;text-align:center}.mg-xp{font-weight:700}
@media (prefers-reduced-motion:reduce){.mg-pop,.mg-bar i{transition:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

function init(o){io=o;pending();paint();sync()}
window.MossyGame={init,award,hud,level,LV,_load:load};
addEventListener('focus',pending);
})();
