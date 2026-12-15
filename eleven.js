/* Dictation từ văn bản, đọc bằng giọng ElevenLabs (cùng giọng ElevenReader).
   Chỉ hiện cho tài khoản trong OWNERS. API key chỉ lưu trong trình duyệt này (localStorage), không gửi đi đâu ngoài api.elevenlabs.io. */
(function(){
const OWNERS=['lethucanh2607@gmail.com'];
const KS='mossy-el-src',KF='mossy-el-free',KK='mossy-el-key',KV='mossy-el-voice',KM='mossy-el-model',KL='mossy-el-lessons';
const API='https://api.elevenlabs.io/v1';
const MODELS=[['eleven_flash_v2_5','Flash v2.5 · rẻ, nhanh'],['eleven_multilingual_v2','Multilingual v2 · tự nhiên nhất']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const lessons=()=>{try{const a=JSON.parse(ls.get(KL)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
const saveLessons=a=>ls.set(KL,JSON.stringify(a));

/* ---- chia câu ---- */
const ABBR=/\b(Mr|Mrs|Ms|Dr|Prof|St|Mt|vs|etc|e\.g|i\.e|U\.S|U\.K|No|approx)\.$/i;
function split(text){
  const t=String(text||'').replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/\n{2,}/g,'\n').trim();
  const out=[];
  t.split('\n').forEach(par=>{
    let buf='';
    par.split(/(?<=[.!?…]["”’)]?)\s+(?=["“‘(]?[A-Z0-9])/).forEach(p=>{buf=buf?buf+' '+p:p;if(!ABBR.test(buf.trim()))(out.push(buf.trim()),buf='')});
    if(buf.trim())out.push(buf.trim());
  });
  // câu quá dài thì tách ở dấu phẩy gần giữa câu cho vừa sức chép
  const res=[];
  out.forEach(s=>{
    const w=s.split(/\s+/);
    if(w.length<=24){res.push(s);return}
    const parts=s.split(/(?<=[,;:])\s+/);let cur='';
    parts.forEach(p=>{if(cur&&(cur+' '+p).split(/\s+/).length>18){res.push(cur);cur=p}else cur=cur?cur+' '+p:p});
    if(cur)res.push(cur);
  });
  return res.filter(s=>/[A-Za-z]/.test(s));
}

/* ---- chấm: so khớp theo từ (LCS) ---- */
const norm=w=>w.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'%£$€]/g,'');
function grade(target,typed){
  const T=target.split(/\s+/).filter(Boolean),U=typed.split(/\s+/).filter(Boolean);
  const a=T.map(norm),b=U.map(norm),n=a.length,m=b.length;
  const dp=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=a[i]&&a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  const html=[];let i=0,j=0,ok=0;
  while(i<n||j<m){
    if(i<n&&!a[i]){html.push(esc(T[i]));i++;continue}
    if(j<m&&!b[j]){j++;continue}
    if(i<n&&j<m&&a[i]===b[j]){html.push(`<span class="el-ok">${esc(T[i])}</span>`);ok++;i++;j++}
    else if(j<m&&(i>=n||dp[i][j+1]>=dp[i+1][j])){html.push(`<s class="el-x">${esc(U[j])}</s>`);j++}
    else{html.push(`<span class="el-miss">${esc(T[i])}</span>`);i++}
  }
  const total=a.filter(Boolean).length||1;
  return{html:html.join(' '),pct:Math.round(ok/total*100)};
}

/* ---- cache audio bằng IndexedDB để nghe lại không tốn credit ---- */
let dbp=null;
function db(){if(!dbp)dbp=new Promise((res,rej)=>{const r=indexedDB.open('mossy-eleven',1);r.onupgradeneeded=()=>r.result.createObjectStore('aud');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return dbp}
async function cget(k){try{const d=await db();return await new Promise(r=>{const q=d.transaction('aud').objectStore('aud').get(k);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)})}catch(e){return null}}
async function cset(k,v){try{const d=await db();d.transaction('aud','readwrite').objectStore('aud').put(v,k)}catch(e){}}
async function hash(s){const b=await crypto.subtle.digest('SHA-1',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

async function tts(text){
  const key=ls.get(KK),voice=ls.get(KV),model=ls.get(KM)||MODELS[0][0];
  if(!key)throw new Error('Chưa có API key.');if(!voice)throw new Error('Chưa chọn giọng.');
  const k=await hash(voice+'|'+model+'|'+text);
  let blob=await cget(k);
  if(!blob){
    const r=await fetch(`${API}/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_64`,{method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json',Accept:'audio/mpeg'},body:JSON.stringify({text,model_id:model})});
    if(!r.ok){let m='';try{const j=await r.json();m=(j.detail&&(j.detail.message||j.detail.status))||''}catch(e){}
      throw new Error(r.status===401?'API key sai hoặc đã bị thu hồi.':r.status===429||/quota/i.test(m)?'Hết credit tháng này hoặc gọi quá nhanh, thử lại sau.':'ElevenLabs báo lỗi '+r.status+(m?': '+m:''))}
    blob=await r.blob();cset(k,blob);
  }
  return blob;
}

/* ---- giọng miễn phí của trình duyệt (Web Speech) ---- */
const src=()=>ls.get(KS)||'free';
const good=v=>/natural|online|neural/i.test(v.name)?2:/premium|enhanced|google/i.test(v.name)?1:0;
function freeVoices(){try{return speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)).sort((a,b)=>good(b)-good(a)||a.lang.localeCompare(b.lang))}catch(e){return[]}}
function freeVoice(){const L=freeVoices(),n=ls.get(KF);return L.find(v=>v.name===n)||L.find(good)||L[0]||null}
function speakFree(text,rate){return new Promise((res,rej)=>{
  if(!('speechSynthesis' in window))return rej(new Error('Trình duyệt này không có giọng đọc sẵn, thử Chrome hoặc Edge.'));
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text),v=freeVoice();
  if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';u.rate=rate||1;u.onend=res;u.onerror=e=>e.error==='interrupted'||e.error==='canceled'?res():rej(new Error('Không đọc được: '+e.error));
  speechSynthesis.speak(u)})}
try{speechSynthesis.onvoiceschanged=()=>{const sel=box&&box.querySelector('#elFree');if(!sel)return;const fv=freeVoice();sel.innerHTML=freeVoices().map(v=>`<option value="${esc(v.name)}"${fv&&fv.name===v.name?' selected':''}>${esc(v.name)} · ${esc(v.lang)}</option>`).join('')}}catch(e){}

/* ---- giao diện ---- */
const CSS=`.el{margin:0 0 18px}.el h2{margin:0 0 4px}.el .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}
.el input,.el select,.el textarea{border:1px solid var(--vien,#E6DAE2);border-radius:12px;background:#fff;color:inherit;padding:8px 10px;font:inherit;font-size:15px;min-width:0}
.el textarea{width:100%;box-sizing:border-box}.el .grow{flex:1 1 220px}.el .small{font-size:13px;opacity:.8}
.el .sent{font-size:13px;opacity:.75;margin:10px 0 4px}.el .res{margin:10px 0;padding:12px;border-radius:12px;background:#fff;line-height:1.7;font-size:16px}
.el-ok{color:#3B4210}.el-miss{color:#9B3474;text-decoration:underline;text-decoration-style:wavy;font-weight:600}.el-x{color:#9B3474;opacity:.7}
.el .list{display:grid;gap:6px;margin-top:8px}.el .list button.it{text-align:left;padding:10px 12px;border-radius:12px;border:1px solid var(--vien,#E6DAE2);background:#fff;cursor:pointer;font:inherit}
.el .bar{height:6px;border-radius:6px;background:#F1E1F0;overflow:hidden}.el .bar i{display:block;height:100%;background:#66752A}`;
let box=null,cur=null,audio=null,busy=false,url=null;

function mount(el,io){
  box=el;if(!box)return;
  const u=io&&io.user&&io.user();
  if(!u||!OWNERS.includes(String(u.email||'').toLowerCase())){box.innerHTML='';box.hidden=true;return}
  box.hidden=false;
  if(!document.getElementById('el-css')){const s=document.createElement('style');s.id='el-css';s.textContent=CSS;document.head.appendChild(s)}
  cur?practice():home();
}
function home(msg){
  const L=lessons(),key=ls.get(KK);
  box.innerHTML=`<div class="panel el">
   <h2>Dictation giọng ElevenLabs <span class="tag b" style="font-size:11px;vertical-align:middle">chỉ bạn thấy</span></h2>
   <p class="small">Dán đoạn văn bạn đang nghe trên ElevenReader, web chia câu và đọc từng câu bằng giọng ElevenLabs. Câu nào đã đọc sẽ được lưu lại, nghe lại không tốn credit.</p>
   <div class="row"><select id="elSrc"><option value="free"${src()==='free'?' selected':''}>Giọng miễn phí của trình duyệt</option><option value="el"${src()==='el'?' selected':''}>Giọng ElevenLabs (tốn credit)</option></select></div>
   ${src()==='free'?`<div class="row"><select id="elFree" class="grow">${freeVoices().map(v=>`<option value="${esc(v.name)}"${freeVoice()&&freeVoice().name===v.name?' selected':''}>${esc(v.name)} · ${esc(v.lang)}</option>`).join('')||'<option>Đang tải giọng…</option>'}</select><button class="btn" type="button" data-a="test">▶ Nghe thử</button></div><p class="small">Giọng có chữ Natural hoặc Online nghe tự nhiên nhất (Edge có nhiều nhất). Không tốn credit.</p>`:''}
   <details ${src()==='el'&&!(key&&ls.get(KV))?'open':''}${src()==='el'?'':' hidden'}><summary class="small" style="cursor:pointer">Cài đặt ElevenLabs ${key&&ls.get(KV)?'· đã có key và giọng':''}</summary>
    <div class="row"><input id="elKey" class="grow" type="password" autocomplete="off" placeholder="Dán API key (elevenlabs.io → Developers → API Keys)" value="${esc(key||'')}"><button class="btn" type="button" data-a="key">Lưu key</button></div>
    <div class="row"><select id="elVoice" class="grow"><option value="">${key?'Bấm "Tải giọng" để chọn':'Lưu key trước'}</option>${ls.get(KV)?`<option value="${esc(ls.get(KV))}" selected>Giọng đã chọn (${esc(ls.get(KV))})</option>`:''}</select><button class="btn" type="button" data-a="voices">Tải giọng</button></div>
    <div class="row"><input id="elVid" class="grow" placeholder="Hoặc dán Voice ID của giọng bạn nghe trên ElevenReader"><button class="btn" type="button" data-a="vid">Dùng ID này</button></div>
    <div class="row"><select id="elModel">${MODELS.map(([v,n])=>`<option value="${v}"${(ls.get(KM)||MODELS[0][0])===v?' selected':''}>${n}</option>`).join('')}</select><span class="small">Flash tốn khoảng nửa credit so với Multilingual.</span></div>
   </details>
   <div class="row"><input id="elTitle" class="grow" maxlength="100" placeholder="Tên bài (không bắt buộc)"></div>
   <textarea id="elText" style="height:150px" placeholder="Dán đoạn văn tiếng Anh ở đây"></textarea>
   <div class="row"><button class="btn pri" type="button" data-a="make">Tạo bài</button><span class="small" id="elInfo"></span></div>
   ${msg?`<p class="small" style="color:#9B3474">${esc(msg)}</p>`:''}
   ${L.length?`<div class="list">${L.map(l=>{const done=Object.keys(l.res||{}).length,p=Math.round(done/l.sents.length*100);return`<button class="it" type="button" data-open="${l.id}"><b>${esc(l.title)}</b><span class="small"> · ${done}/${l.sents.length} câu</span><div class="bar" style="margin-top:6px"><i style="width:${p}%"></i></div></button>`}).join('')}</div>`:''}
  </div>`;
  const tx=box.querySelector('#elText'),info=box.querySelector('#elInfo');
  tx.oninput=()=>{const s=split(tx.value),c=s.join(' ').length;const fl=(ls.get(KM)||MODELS[0][0]).includes('flash'),cr=n=>Math.round(n*(fl?.5:1)).toLocaleString('vi-VN'),c20=s.slice(0,20).join(' ').length;
    info.textContent=s.length&&src()==='free'?`${s.length} câu · giọng miễn phí, không tốn credit.`:s.length?`${s.length} câu. Credit chỉ bị trừ khi bấm Nghe từng câu: 20 câu đầu tốn khoảng ${cr(c20)} credit, cả bài khoảng ${cr(c)} nếu chép hết.`:''};
  box.onclick=async e=>{
    const b=e.target.closest('[data-a],[data-open],[data-del]');if(!b)return;
    if(b.dataset.open){cur=lessons().find(l=>l.id===b.dataset.open);practice();return}
    const a=b.dataset.a;
    if(a==='test'){speakFree('The museum opens at nine on Sundays, and tickets are twelve pounds.',1).catch(er=>home(er.message));return}
    if(a==='key'){ls.set(KK,box.querySelector('#elKey').value.trim()||null);home('Đã lưu key trong trình duyệt này.');return}
    if(a==='vid'){const v=box.querySelector('#elVid').value.trim();if(v){ls.set(KV,v);home('Đã chọn giọng theo ID.')}return}
    if(a==='voices'){const key=ls.get(KK);if(!key){home('Lưu API key trước đã.');return}
      b.disabled=true;b.textContent='Đang tải…';
      try{const r=await fetch(API+'/voices',{headers:{'xi-api-key':key}});if(!r.ok)throw new Error(r.status===401?'API key sai.':'Lỗi '+r.status);
        const j=await r.json(),sel=box.querySelector('#elVoice'),cv=ls.get(KV);
        sel.innerHTML='<option value="">Chọn giọng</option>'+(j.voices||[]).map(v=>`<option value="${esc(v.voice_id)}"${v.voice_id===cv?' selected':''}>${esc(v.name)}${v.labels&&v.labels.accent?' · '+esc(v.labels.accent):''}</option>`).join('');
        sel.onchange=()=>ls.set(KV,sel.value||null);b.textContent='Tải giọng';b.disabled=false}
      catch(er){home(er.message)}return}
    if(a==='make'){const s=split(tx.value);if(!s.length){home('Chưa có câu nào để chép.');return}
      const t=box.querySelector('#elTitle').value.trim()||s[0].split(/\s+/).slice(0,7).join(' ')+'…';
      const L=lessons();cur={id:'e'+Date.now(),title:t,sents:s,pos:0,res:{},created:Date.now()};L.unshift(cur);saveLessons(L);practice();return}
  };
  box.querySelector('#elModel').onchange=e=>ls.set(KM,e.target.value);
  box.querySelector('#elSrc').onchange=e=>{ls.set(KS,e.target.value);home()};
  const fv=box.querySelector('#elFree');if(fv)fv.onchange=()=>ls.set(KF,fv.value);
}
function persist(){const L=lessons(),i=L.findIndex(l=>l.id===cur.id);if(i>=0)L[i]=cur;else L.unshift(cur);saveLessons(L)}
function practice(msg){
  const s=cur.sents,i=Math.min(cur.pos||0,s.length-1),done=Object.keys(cur.res||{}).length;
  const avg=done?Math.round(Object.values(cur.res).reduce((a,b)=>a+b,0)/done):0;
  box.innerHTML=`<div class="panel el">
   <div class="row" style="justify-content:space-between"><button class="btn" type="button" data-a="back">← Danh sách</button><span class="small">${done}/${s.length} câu · đúng trung bình ${avg}%</span></div>
   <h2 style="font-size:18px">${esc(cur.title)}</h2>
   <div class="bar"><i style="width:${Math.round(done/s.length*100)}%"></i></div>
   <p class="sent">Câu ${i+1}/${s.length}${cur.res[i]!=null?` · lần trước ${cur.res[i]}%`:''}</p>
   <div class="row"><button class="btn pri" type="button" data-a="play">▶ Nghe</button><button class="btn" type="button" data-a="slow">Nghe chậm 0.75×</button><span class="small">Tab: nghe lại · Enter: chấm · Enter lần nữa: câu tiếp</span></div>
   <textarea id="elIn" style="height:90px" placeholder="Gõ lại câu vừa nghe" autocomplete="off" spellcheck="false"></textarea>
   <div id="elRes"></div>
   <div class="row"><button class="btn" type="button" data-a="prev"${i?'':' disabled'}>← Câu trước</button><button class="btn" type="button" data-a="check">Chấm</button><button class="btn" type="button" data-a="show">Xem đáp án</button><button class="btn" type="button" data-a="next"${i<s.length-1?'':' disabled'}>Câu sau →</button><button class="btn" type="button" data-a="del" style="margin-left:auto">Xoá bài</button></div>
   ${msg?`<p class="small" style="color:#9B3474">${esc(msg)}</p>`:''}
  </div>`;
  const inp=box.querySelector('#elIn'),res=box.querySelector('#elRes');let checked=false;
  const play=async rate=>{if(busy)return;busy=true;const pb=box.querySelector('[data-a="play"]');pb&&src()==='el'&&(pb.textContent='Đang tải…');
    try{if(src()==='free'){await speakFree(s[i],rate||1);return}
      const blob=await tts(s[i]);if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);if(audio)audio.pause();audio=new Audio(url);audio.playbackRate=rate||1;await audio.play()}
    catch(er){practice(er.message)}finally{busy=false;const p2=box.querySelector('[data-a="play"]');p2&&(p2.textContent='▶ Nghe')}};
  const check=()=>{const g=grade(s[i],inp.value);res.innerHTML=`<div class="res">${g.html}</div><p class="small">Đúng ${g.pct}%. Chữ gạch sóng là phần bạn thiếu, chữ gạch ngang là phần gõ thừa hoặc sai.</p>`;cur.res[i]=g.pct;persist();checked=true};
  const go=d=>{cur.pos=Math.max(0,Math.min(s.length-1,i+d));persist();practice();setTimeout(()=>{const n=box.querySelector('#elIn');n&&n.focus();play()},50)};
  inp.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();play();return}if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();checked&&i<s.length-1?go(1):check()}};
  box.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='back'){cur=null;if(audio)audio.pause();try{speechSynthesis.cancel()}catch(e){}home();return}
    if(a==='play')play(1);if(a==='slow')play(.75);if(a==='check')check();
    if(a==='show'){res.innerHTML=`<div class="res">${esc(s[i])}</div>`;}
    if(a==='prev')go(-1);if(a==='next')go(1);
    if(a==='del'&&confirm('Xoá bài này khỏi máy?')){saveLessons(lessons().filter(l=>l.id!==cur.id));cur=null;home()}
  };
  inp.focus();
}
window.IOEleven={mount,_split:split,_grade:grade};
})();
