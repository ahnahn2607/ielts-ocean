/* Dictation từ văn bản: dán đoạn văn hoặc nhập sách EPUB, web đọc từng câu bằng giọng có sẵn của trình duyệt (miễn phí).
   Chỉ hiện cho tài khoản trong OWNERS. Sách EPUB và ảnh bìa chỉ lưu trong trình duyệt này (IndexedDB), không tải lên đâu cả. */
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
  const t=String(text||'').replace(/(\w)([—–])(?=\w)/g,'$1$2 ').replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/\n{2,}/g,'\n').trim();
  const out=[];
  t.split('\n').forEach(par=>{
    let buf='';
    par.split(/(?<=[.!?…]["”’)]?)\s+(?=["“‘(]?[A-Z0-9])/).forEach(p=>{buf=buf?buf+' '+p:p;if(!ABBR.test(buf.trim()))(out.push(buf.trim()),buf='')});
    if(buf.trim())out.push(buf.trim());
  });
  // câu dài thì chia nhỏ: ưu tiên dấu — ; : , và trước liên từ, mỗi đoạn khoảng 4–8 từ
  const res=[];
  out.forEach(x=>{const w=x.split(/\s+/);if(w.length<=9){res.push(x);return}shorten(w).forEach(p=>res.push(p))});
  return res.filter(s=>/[A-Za-z]/.test(s));
}

const CONJ=/^(and|but|because|so|or|which|who|when|while|although|though|if|then|where|until|unless|since|as|before|after)$/i;
function shorten(w){
  const n=w.length,bonus=w.map((x,i)=>{let b=0;if(/[—–]$|[;:]["”’)]*$/.test(x))b=3;else if(/,["”’)]*$/.test(x))b=2.2;else if(/[—–]/.test(x))b=2.5;
    const nx=w[i+1];if(nx&&CONJ.test(nx.replace(/[^\w']/g,'')))b=Math.max(b,b>=2?b+.5:1.3);return b});
  const pen=l=>l<3?14:l<4?5:l<=8?0:l<=10?(l-8)*1.5:3+(l-10)*3;
  const cost=new Array(n+1).fill(Infinity),from=new Array(n+1).fill(0);cost[0]=0;
  for(let j=1;j<=n;j++)for(let i=Math.max(0,j-16);i<j;i++){if(cost[i]===Infinity)continue;const c=cost[i]+pen(j-i)+(j===n?0:(bonus[j-1]>0?-bonus[j-1]:3));if(c<cost[j]){cost[j]=c;from[j]=i}}
  const cuts=[];for(let j=n;j>0;j=from[j])cuts.unshift(w.slice(from[j],j).join(' '));
  /* tách dấu gạch dài dính liền hai từ (lad—he) */
  return cuts;
}

/* ---- chấm: so khớp theo từ (LCS) ---- */
const norm=w=>w.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'%£$€]/g,'');
function grade(target,typed,hide){
  typed=expandAbbr(typed);
  const T=target.split(/\s+/).filter(Boolean),U=typed.split(/\s+/).filter(Boolean);
  const a=T.map(norm),b=U.map(norm),n=a.length,m=b.length;
  const dp=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=a[i]&&a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  const html=[];let i=0,j=0,ok=0;
  while(i<n||j<m){
    if(i<n&&!a[i]){if(!hide)html.push(esc(T[i]));i++;continue}
    if(j<m&&!b[j]){j++;continue}
    if(i<n&&j<m&&a[i]===b[j]){html.push(`<span class="el-ok" data-w="${esc(T[i])}">${esc(T[i])}</span>`);ok++;i++;j++}
    else if(j<m&&(i>=n||dp[i][j+1]>=dp[i+1][j])){html.push(`<s class="el-x">${esc(U[j])}</s>`);j++}
    else{html.push(hide?'<span class="el-gap">＿</span>':`<span class="el-miss" data-w="${esc(T[i])}">${esc(T[i])}</span>`);i++}
  }
  const total=a.filter(Boolean).length||1;
  return{html:html.join(' '),pct:Math.round(ok/total*100)};
}

/* ---- viết tắt tên nhân vật: HCS = He Chu San ---- */
const KA='mossy-el-abbr';
const getAbbr=()=>{try{return JSON.parse(ls.get(KA)||'{}')||{}}catch(e){return{}}};
const setAbbr=o=>ls.set(KA,JSON.stringify(o));
function expandAbbr(t){const A=getAbbr();return t.replace(/[A-Za-z]+(?:['’]s)?/g,m=>{const pos=/['’]s$/.test(m),k=(pos?m.slice(0,-2):m).toUpperCase(),v=A[k];return v&&k.length>=2?v+(pos?m.slice(-2):''):m})}
/* đoán tên nhân vật: cụm 2–3 chữ viết hoa lặp lại nhiều lần trong chương */
function guessNames(text){
  const c={};(text.match(/\b[A-Z][a-z]+(?:\s[A-Z][a-z]+){1,2}\b/g)||[]).forEach(n=>{if(!/^(The|A|An|But|And|He|She|It|They|This|That|When|What|Brother|Sister|Mr|Mrs|Miss)\s/.test(n)||/^He\s[A-Z][a-z]+\s[A-Z]/.test(n))c[n]=(c[n]||0)+1});
  return Object.entries(c).filter(([n,k])=>k>=3).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([n])=>n);
}
function autoAbbr(text){const A=getAbbr(),have=new Set(Object.values(A));let ch=0;
  guessNames(text).forEach(n=>{const k=n.split(/\s+/).map(x=>x[0]).join('').toUpperCase();if(!have.has(n)&&!A[k]&&k.length>=2){A[k]=n;have.add(n);ch++}});if(ch)setAbbr(A)}

/* ---- tra nghĩa khi bấm vào từ trong đáp án ---- */
const MEAN={},KVI='mossy-el-vi';
/* nghĩa tiếng Việt: lưu sẵn trong máy, rồi thử Google Dịch, cuối cùng MyMemory; bỏ qua mọi câu báo lỗi hay báo hết lượt */
async function viMean(k){
  let C={};try{C=JSON.parse(ls.get(KVI)||'{}')||{}}catch(e){}
  if(C[k])return C[k];
  const bad=v=>!v||/MYMEMORY|WARNING|USAGE ?LIMIT|QUERY LENGTH|INVALID/i.test(v);
  let v='';
  try{const j=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&dt=bd&q='+encodeURIComponent(k)).then(r=>r.json());
    const main=((j[0]||[]).map(x=>x[0]).join('')||'').trim(),alt=(j[1]||[]).map(x=>(x[0]?x[0]+': ':'')+(x[1]||[]).slice(0,4).join(', ')).slice(0,3).join(' · ');
    v=alt?main+(alt?' · '+alt:''):main}catch(e){}
  if(bad(v))try{const j=await fetch('https://api.mymemory.translated.net/get?langpair=en|vi&q='+encodeURIComponent(k)).then(r=>r.json());v=(j.responseData&&j.responseData.translatedText)||''}catch(e){}
  if(bad(v))return '';
  C[k]=v;const ks=Object.keys(C);if(ks.length>3000)delete C[ks[0]];ls.set(KVI,JSON.stringify(C));return v;
}
async function lookup(w){
  const k=w.toLowerCase().replace(/[^a-z'-]/g,'').replace(/'s$/,'');if(!k)return null;if(MEAN[k])return MEAN[k];
  const [vi,en]=await Promise.all([
    viMean(k),
    fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(k)).then(r=>r.ok?r.json():[]).then(j=>{const m=(j[0]&&j[0].meanings)||[];return{ph:(j[0]&&(j[0].phonetic||((j[0].phonetics||[]).find(x=>x.text)||{}).text))||'',defs:m.slice(0,2).map(x=>({pos:x.partOfSpeech,d:(x.definitions[0]||{}).definition||''}))}}).catch(()=>({ph:'',defs:[]}))]);
  return MEAN[k]={k,vi:vi&&vi.toLowerCase()!==k?vi:'',ph:en.ph,defs:en.defs};
}

/* ---- kho sách trong IndexedDB ---- */
let dbp=null;
function db(){if(!dbp)dbp=new Promise((res,rej)=>{const r=indexedDB.open('mossy-eleven',2);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('aud'))d.createObjectStore('aud');if(!d.objectStoreNames.contains('books'))d.createObjectStore('books')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return dbp}
async function bget(k){const d=await db();return new Promise(r=>{const q=d.transaction('books').objectStore('books').get(k);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)})}
async function ball(){const d=await db();return new Promise(r=>{const q=d.transaction('books').objectStore('books').getAll();q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])})}
async function bput(v){const d=await db();return new Promise((r,j)=>{const t=d.transaction('books','readwrite');t.objectStore('books').put(v,v.id);t.oncomplete=()=>r();t.onerror=()=>j(t.error)})}
async function bdel(k){const d=await db();return new Promise(r=>{const t=d.transaction('books','readwrite');t.objectStore('books').delete(k);t.oncomplete=()=>r();t.onerror=()=>r()})}

/* ---- đọc EPUB ngay trong trình duyệt (EPUB là file zip) ---- */
async function unzip(buf){
  const u=new Uint8Array(buf),dv=new DataView(buf);let e=-1;
  for(let i=u.length-22;i>=Math.max(0,u.length-70000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw new Error('File không phải EPUB hợp lệ.');
  const cnt=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const files={};
  for(let k=0;k<cnt;k++){
    const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
    const name=new TextDecoder().decode(u.subarray(p+46,p+46+nl));files[name]={meth,csz,off};p+=46+nl+xl+cl}
  const read=async name=>{const f=files[name];if(!f)return null;const ln=dv.getUint16(f.off+26,true),lx=dv.getUint16(f.off+28,true),st=f.off+30+ln+lx,raw=u.subarray(st,st+f.csz);
    if(f.meth===0)return raw;
    const ds=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return new Uint8Array(await new Response(ds).arrayBuffer())};
  return{names:Object.keys(files),text:async n=>{const b=await read(n);return b?new TextDecoder().decode(b):null}};
}
const dirOf=p=>p.includes('/')?p.slice(0,p.lastIndexOf('/')+1):'';
const joinP=(d,h)=>{const parts=(d+decodeURIComponent(h.split('#')[0])).split('/'),o=[];parts.forEach(x=>{if(x==='..')o.pop();else if(x&&x!=='.')o.push(x)});return o.join('/')};
async function parseEpub(file){
  const z=await unzip(await file.arrayBuffer()),X=s=>new DOMParser().parseFromString(s,'application/xml');
  const cont=await z.text('META-INF/container.xml');const opfP=cont&&(X(cont).querySelector('rootfile')||{}).getAttribute?X(cont).querySelector('rootfile').getAttribute('full-path'):z.names.find(n=>n.endsWith('.opf'));
  const opf=X(await z.text(opfP)),base=dirOf(opfP);
  const title=((opf.getElementsByTagName('dc:title')[0]||{}).textContent||file.name.replace(/\.epub$/i,'')).trim();
  const man={};[...opf.getElementsByTagName('item')].forEach(i=>man[i.getAttribute('id')]=i.getAttribute('href'));
  const chapters=[];
  for(const r of [...opf.getElementsByTagName('itemref')]){
    const h=man[r.getAttribute('idref')];if(!h)continue;const raw=await z.text(joinP(base,h));if(!raw)continue;
    let d=new DOMParser().parseFromString(raw,'application/xhtml+xml');if(d.querySelector('parsererror'))d=new DOMParser().parseFromString(raw,'text/html');
    const hd=d.querySelector('h1,h2,h3'),paras=[...d.querySelectorAll('p')].map(x=>x.textContent.replace(/\s+/g,' ').trim()).filter(Boolean);
    const txt=paras.join(' ');if(txt.length<200)continue;
    let t=(hd?hd.textContent:(d.querySelector('title')||{}).textContent||'').replace(/\s+/g,' ').trim();
    t=t.replace(/^.{1,12}?\s[–-]\s(?=(Prologue|Chapter|Extra|Epilogue|Side))/i,'')||('Phần '+(chapters.length+1));
    chapters.push({t,p:paras});
  }
  if(!chapters.length)throw new Error('Không đọc được chương nào trong file này.');
  return{id:'b'+Date.now(),title,chapters,ch:Math.max(0,chapters.findIndex(c=>/chapter\s*9\b/i.test(c.t))),created:Date.now()};
}
function shrinkImg(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const w=320,h=Math.round(im.height*w/im.width),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);res(c.toDataURL('image/jpeg',.82))};im.onerror=()=>rej(new Error('Không mở được ảnh.'));im.src=r.result};r.readAsDataURL(file)})}

/* ---- giọng miễn phí của trình duyệt (Web Speech) ---- */
const src=()=>'free';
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
.el-ok{color:#3B4210}.el .res [data-w]{cursor:pointer;border-radius:4px}.el .res [data-w]:hover{background:#F1E1F0}.el .mean{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#F7F9E6;border:1px solid #DDE7B4;display:grid;gap:3px}.el-miss{color:#9B3474;text-decoration:underline;text-decoration-style:wavy;font-weight:600}.el-x{color:#9B3474;opacity:.7}.el-gap{color:#9B3474;font-weight:700;letter-spacing:2px}.el .btn[disabled]{opacity:.45;cursor:not-allowed}
.el .list{display:grid;gap:6px;margin-top:8px}.el .list button.it{text-align:left;padding:10px 12px;border-radius:12px;border:1px solid var(--vien,#E6DAE2);background:#fff;cursor:pointer;font:inherit}
.el .bkc{display:flex;gap:14px;padding:12px;border:1px solid var(--vien,#E6DAE2);border-radius:14px;background:#fff;margin-top:8px}.el .bkc img,.el .nocov{width:92px;height:128px;object-fit:cover;border-radius:10px;flex:none}.el .nocov{display:flex;align-items:center;justify-content:center;background:#F1E1F0;color:#5A2348;font-size:13px}.el .bki{display:grid;gap:2px;align-content:start;flex:1;min-width:0}.el .bki select{max-width:100%}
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
  const L=lessons().filter(l=>!l.book);
  box.innerHTML=`<div class="panel el">
   <h2>Dictation từ văn bản <span class="tag b" style="font-size:11px;vertical-align:middle">chỉ bạn thấy</span></h2>
   <p class="small">Dán một đoạn văn hoặc nhập sách EPUB. Web chia câu và đọc từng câu bằng giọng có sẵn của trình duyệt, nghe bao nhiêu cũng miễn phí.</p>
   <div class="row"><select id="elFree" class="grow">${freeVoices().map(v=>`<option value="${esc(v.name)}"${freeVoice()&&freeVoice().name===v.name?' selected':''}>${esc(v.name)} · ${esc(v.lang)}</option>`).join('')||'<option>Đang tải giọng…</option>'}</select><button class="btn" type="button" data-a="test">▶ Nghe thử</button></div>
   <p class="small">Giọng có chữ Natural hoặc Online nghe tự nhiên và êm nhất. Trình duyệt Edge có nhiều giọng loại này nhất.</p>
   <h3 style="margin:18px 0 4px;font-size:16px">Sách EPUB</h3>
   <div class="row"><button class="btn" type="button" data-a="epub">+ Nhập EPUB</button><input type="file" id="elEpub" accept=".epub,application/epub+zip" hidden><span class="small" id="elBk">File chỉ lưu trong trình duyệt này, không tải lên đâu cả.</span></div>
   <input type="file" id="elCov" accept="image/*" hidden>
   <div class="bk" id="elBooks"></div>
   <h3 style="margin:18px 0 4px;font-size:16px">Dán đoạn văn</h3>
   <div class="row"><input id="elTitle" class="grow" maxlength="100" placeholder="Tên bài (không bắt buộc)"></div>
   <textarea id="elText" style="height:130px" placeholder="Dán đoạn văn tiếng Anh ở đây"></textarea>
   <div class="row"><button class="btn pri" type="button" data-a="make">Tạo bài</button><span class="small" id="elInfo"></span></div>
   ${msg?`<p class="small" style="color:#9B3474">${esc(msg)}</p>`:''}
   ${L.length?`<div class="list">${L.map(l=>{const n=l.n||(l.sents||[]).length||1,done=Object.keys(l.res||{}).length,p=Math.round(done/n*100);return`<button class="it" type="button" data-open="${l.id}"><b>${esc(l.title)}</b><span class="small"> · ${done}/${n} câu</span><div class="bar" style="margin-top:6px"><i style="width:${p}%"></i></div></button>`}).join('')}</div>`:''}
  </div>`;
  drawBooks();
  const tx=box.querySelector('#elText'),info=box.querySelector('#elInfo');
  tx.oninput=()=>{const s=split(tx.value);info.textContent=s.length?s.length+' câu.':''};
  const ep=box.querySelector('#elEpub'),cv=box.querySelector('#elCov');
  ep.onchange=async()=>{const f=ep.files[0];if(!f)return;const st=box.querySelector('#elBk');st.textContent='Đang đọc sách…';
    try{const bk=await parseEpub(f);await bput(bk);st.textContent=`Đã nhập ${bk.chapters.length} chương. Mặc định bắt đầu từ ${bk.chapters[bk.ch].t.replace(/\.$/,'')}.`;drawBooks()}catch(er){st.textContent=er.message}ep.value=''};
  cv.onchange=async()=>{const f=cv.files[0],id=cv.dataset.book;cv.value='';if(!f||!id)return;try{const bk=await bget(id);bk.cover=await shrinkImg(f);await bput(bk);drawBooks()}catch(er){home(er.message)}};
  box.onclick=async e=>{
    const b=e.target.closest('[data-a],[data-open],[data-bk]');if(!b)return;
    if(b.dataset.open){openLesson(b.dataset.open);return}
    if(b.dataset.bk){const id=b.dataset.bk,act=b.dataset.act;
      if(act==='cover'){cv.dataset.book=id;cv.click();return}
      if(act==='del'){if(confirm('Xoá sách này khỏi máy? Tiến độ các chương cũng mất.')){await bdel(id);saveLessons(lessons().filter(l=>l.book!==id));drawBooks()}return}
      if(act==='go'){const sel=box.querySelector(`[data-chsel="${id}"]`);openChapter(id,+sel.value);return}}
    const a=b.dataset.a;
    if(a==='epub'){ep.click();return}
    if(a==='test'){speakFree('The museum opens at nine on Sundays, and tickets are twelve pounds.',1).catch(er=>home(er.message));return}
    if(a==='make'){const s=split(tx.value);if(!s.length){home('Chưa có câu nào để chép.');return}
      const t=box.querySelector('#elTitle').value.trim()||s[0].split(/\s+/).slice(0,7).join(' ')+'…';
      const L=lessons();cur={id:'e'+Date.now(),title:t,sents:s,pos:0,res:{},sp:2,created:Date.now()};L.unshift(cur);saveLessons(L);practice();return}
  };
  const fv=box.querySelector('#elFree');if(fv)fv.onchange=()=>ls.set(KF,fv.value);
}
async function drawBooks(){
  const el=box&&box.querySelector('#elBooks');if(!el)return;
  let B=[];try{B=(await ball()).sort((a,b)=>b.created-a.created)}catch(e){}
  const LS=lessons();
  el.innerHTML=B.map(bk=>{const done=bk.chapters.map((c,i)=>{const l=LS.find(x=>x.id===bk.id+'_'+i);return l&&l.n&&Object.keys(l.res||{}).length>=l.n?'✓ ':''});
    return `<div class="bkc">${bk.cover?`<img src="${bk.cover}" alt="">`:`<div class="nocov">EPUB</div>`}<div class="bki"><b>${esc(bk.title)}</b><span class="small">${bk.chapters.length} chương</span>
     <div class="row"><select data-chsel="${bk.id}" class="grow" aria-label="Chọn chương">${bk.chapters.map((c,i)=>`<option value="${i}"${i===bk.ch?' selected':''}>${done[i]}${esc(c.t)}</option>`).join('')}</select></div>
     <div class="row"><button class="btn pri" type="button" data-bk="${bk.id}" data-act="go">Học chương này</button><button class="btn" type="button" data-bk="${bk.id}" data-act="cover">${bk.cover?'Đổi ảnh bìa':'Thêm ảnh bìa'}</button><button class="btn" type="button" data-bk="${bk.id}" data-act="del">Xoá sách</button></div></div></div>`}).join('');
}
async function openChapter(bid,ci){
  const bk=await bget(bid);if(!bk||!bk.chapters[ci])return;
  bk.ch=ci;bput(bk);
  const id=bid+'_'+ci,sents=split(bk.chapters[ci].p.join('\n'));
  let L=lessons(),l=L.find(x=>x.id===id);
  autoAbbr(bk.chapters[ci].p.join(' '));
  if(l&&l.n!==sents.length){const r=(l.pos||0)/(l.n||1);l.pos=Math.min(sents.length-1,Math.round(r*sents.length));l.res={};l.n=sents.length;saveLessons(L)}
  if(!l){l={id,book:bid,ch:ci,title:bk.title.replace(/^CD\s*[–-]\s*/,'')+' · '+bk.chapters[ci].t,n:sents.length,pos:0,res:{},created:Date.now()};L.unshift(l);saveLessons(L)}
  cur=Object.assign({},l,{sents,last:ci>=bk.chapters.length-1});practice();
}
function openLesson(id){const L=lessons(),l=L.find(x=>x.id===id);if(!l)return;if(l.book){openChapter(l.book,l.ch);return}
  /* bài dán từ trước: chia lại câu theo cách mới (ngắn hơn), giữ vị trí tương đối */
  if(l.sp!==3&&Array.isArray(l.sents)){const ns=split(l.sents.join(' '));if(ns.length!==l.sents.length){const r=(l.pos||0)/(l.sents.length||1);l.pos=Math.min(ns.length-1,Math.round(r*ns.length));l.res={};l.sents=ns}l.sp=3;saveLessons(L)}
  cur=l;practice()}
function persist(){const L=lessons(),i=L.findIndex(l=>l.id===cur.id),v=Object.assign({},cur);if(v.book){delete v.sents;delete v.last;v.n=cur.sents.length}if(i>=0)L[i]=v;else L.unshift(v);saveLessons(L)}
function practice(msg,autoplay){
  const s=cur.sents,i=Math.min(cur.pos||0,s.length-1),done=Object.keys(cur.res||{}).length;
  const avg=done?Math.round(Object.values(cur.res).reduce((a,b)=>a+b,0)/done):0;
  box.innerHTML=`<div class="panel el">
   <div class="row" style="justify-content:space-between"><button class="btn" type="button" data-a="back">← Danh sách</button><span class="small">${done}/${s.length} câu · đúng trung bình ${avg}%</span></div>
   <h2 style="font-size:18px">${esc(cur.title)}</h2>
   <div class="bar"><i style="width:${Math.round(done/s.length*100)}%"></i></div>
   <p class="sent">Câu ${i+1}/${s.length}${cur.res[i]!=null?` · lần trước ${cur.res[i]}%`:''}</p>
   <div class="row"><button class="btn pri" type="button" data-a="play">▶ Nghe</button><button class="btn" type="button" data-a="slow">Nghe chậm 0.75×</button><span class="small">Tab: nghe lại · Enter: chấm · Enter lần nữa: câu tiếp</span></div>
   <textarea id="elIn" style="height:90px" placeholder="Gõ lại câu vừa nghe" autocomplete="off" spellcheck="false"></textarea>
   <div id="elRes"></div><div id="elMean"></div>
   <details class="abbr"><summary class="small" style="cursor:pointer">Viết tắt tên nhân vật (${Object.keys(getAbbr()).length})</summary>
    <p class="small">Mỗi dòng một tên, dạng <b>HCS = He Chu San</b>. Gõ chữ tắt trong câu trả lời, web tự hiểu là tên đầy đủ.</p>
    <textarea id="elAbbr" style="height:90px">${esc(Object.entries(getAbbr()).map(([k,v])=>k+' = '+v).join('\n'))}</textarea>
    <div class="row"><button class="btn" type="button" data-a="abbr">Lưu viết tắt</button></div></details>
   <div class="row"><button class="btn" type="button" data-a="prev"${i?'':' disabled'}>← Câu trước</button><button class="btn" type="button" data-a="check">Chấm</button><button class="btn" type="button" data-a="show" disabled title="Chấm ít nhất một lần, sai thì nghe lại rồi chấm lần hai">Xem đáp án</button>${i<s.length-1?'<button class="btn" type="button" data-a="next">Câu sau →</button>':cur.book&&!cur.last?'<button class="btn pri" type="button" data-a="nextch">Chương tiếp →</button>':''}<button class="btn" type="button" data-a="del" style="margin-left:auto">Xoá bài</button></div>
   ${msg?`<p class="small" style="color:#9B3474">${esc(msg)}</p>`:''}
  </div>`;
  const inp=box.querySelector('#elIn'),res=box.querySelector('#elRes');let checked=false;
  const play=async rate=>{if(busy)return;busy=true;const pb=box.querySelector('[data-a="play"]');pb&&src()==='el'&&(pb.textContent='Đang tải…');
    try{await speakFree(s[i],rate||1)}
    catch(er){practice(er.message)}finally{busy=false;const p2=box.querySelector('[data-a="play"]');p2&&(p2.textContent='▶ Nghe')}};
  let tries=0;const showBtn=box.querySelector('[data-a="show"]'),unlock=()=>{showBtn&&(showBtn.disabled=false,showBtn.title='')};
  const check=()=>{
    if(!inp.value.trim())return;
    const first=tries===0;tries++;const g=grade(s[i],inp.value,false);
    if(first&&g.pct<100){const h=grade(s[i],inp.value,true);
      res.innerHTML=`<div class="res">${h.html}</div><p class="small">Còn sai hoặc thiếu chỗ (đúng ${g.pct}%). Dấu ＿ là chỗ bạn còn thiếu từ, chữ gạch ngang là từ gõ sai hoặc thừa. Web đọc lại câu một lần: bạn sửa trong ô rồi Enter để chấm lần hai.</p>`;
      setTimeout(()=>{play(1);inp.focus()},350);return}
    res.innerHTML=`<div class="res">${g.html}</div><p class="small">${first?'Đúng hết ngay lần đầu.':'Lần hai: đúng '+g.pct+'%.'} Chữ gạch sóng là phần bạn thiếu, chữ gạch ngang là phần gõ thừa hoặc sai. Bấm vào một từ để xem nghĩa.</p>`;
    if(g.pct===100&&cur.res[i]!==100&&window.MossyGame)MossyGame.award(first?3:2,'dictation');
    cur.res[i]=g.pct;persist();checked=true;unlock()};
  const go=d=>{try{speechSynthesis.cancel()}catch(e){}busy=false;cur.pos=Math.max(0,Math.min(s.length-1,i+d));persist();practice(null,true)};
  inp.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();play();return}if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();checked&&i<s.length-1?go(1):check()}};
  box.onclick=async e=>{
    const wd=e.target.closest('[data-w]');if(wd){const mb=box.querySelector('#elMean'),w=wd.dataset.w;mb.innerHTML=`<div class="mean"><b>${esc(w.replace(/^[^\w]+|[^\w']+$/g,''))}</b> <span class="small">đang tra…</span></div>`;
      const r=await lookup(w);if(!r){mb.innerHTML='';return}
      mb.innerHTML=`<div class="mean"><b>${esc(r.k)}</b>${r.ph?` <span class="small">${esc(r.ph)}</span>`:''}${r.vi?`<div>${esc(r.vi)}</div>`:''}${r.defs.map(d=>`<div class="small"><i>${esc(d.pos)}</i> · ${esc(d.d)}</div>`).join('')}${!r.vi&&!r.defs.length?'<div class="small">Chưa tìm thấy nghĩa, có thể là tên riêng.</div>':''}</div>`;return}
    const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='back'){cur=null;if(audio)audio.pause();try{speechSynthesis.cancel()}catch(e){}home();return}
    if(a==='play')play(1);if(a==='slow')play(.75);if(a==='check')check();
    if(a==='show'){if(b.disabled)return;res.innerHTML=`<div class="res">${s[i].split(/\s+/).map(w=>`<span data-w="${esc(w)}">${esc(w)}</span>`).join(' ')}</div>`;}
    if(a==='abbr'){const o={};box.querySelector('#elAbbr').value.split('\n').forEach(l=>{const m=/^\s*([A-Za-z]{2,8})\s*[=:]\s*(.+?)\s*$/.exec(l);if(m)o[m[1].toUpperCase()]=m[2]});setAbbr(o);b.textContent='Đã lưu';setTimeout(()=>{b.textContent='Lưu viết tắt'},1200)}
    if(a==='prev')go(-1);if(a==='next')go(1);if(a==='nextch'){openChapter(cur.book,cur.ch+1);return}
    if(a==='del'&&confirm(cur.book?'Xoá tiến độ chương này?':'Xoá bài này khỏi máy?')){saveLessons(lessons().filter(l=>l.id!==cur.id));cur=null;home()}
  };
  inp.focus();
  if(autoplay)setTimeout(()=>play(),80);
}
window.IOEleven={mount,_split:split,_grade:grade};
})();
