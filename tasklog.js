/* Mossy English · Ghi kết quả khi tick xong một bài.
   Bài làm đề (Listening, Reading) phải nhập số câu đúng; bài thi thử Writing, Speaking phải nhập band.
   Kết quả lưu ngay trong dấu tick: done[key] = {v:1, at, s, t, b, u, e:[...], n}. */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function skill(x){
  const t=(x.task||'').trim(),a=x.link||'';
  const m=/^(?:Thi thử\s*·\s*)?(L|R|W|S)\b/.exec(t);if(m)return m[1];
  const nt=t+' '+(x.note||'');
  if(/(practice|thi-thu)\/listening|-listening$|dictation/i.test(a)||/listening|YouPass (Gap|Multiple|Map|Matching)/i.test(nt))return 'L';
  if(/(practice|thi-thu)\/reading|-reading$/i.test(a)||/reading|passage/i.test(nt))return 'R';
  if(/matxich|writing/i.test(a)||/writing|task [12]/i.test(t))return 'W';
  if(/luyennoi|speaking/i.test(a)||/speaking/i.test(t))return 'S';
  return '';
}
/* kind: 'lr' = nhập số câu đúng, 'band' = nhập band, '' = chỉ ghi chú (không bắt buộc) */
function kind(x){
  const t=x.task||'',a=x.link||'',sk=skill(x);
  const test=/youpass\.vn\/(practice|thi-thu)|dolenglish\.vn|matxich\.html#thi-/.test(a)||/^Thi thử|YouPass|Moss \d|Cam \d|Vol \d|\bTest \d|\bT\d\b.*\b(P|Part|Passage|Section)\s*\d/i.test(t);
  if(/^rvocab\.html#|theieltsdictionary\.com\/practice\/grammar/.test(a))return 'lr';
  if(!test)return '';
  if(sk==='L'||sk==='R')return 'lr';
  if(sk==='W'||sk==='S')return 'band';
  return 'lr';
}
function total(x){
  const t=x.task||'',a=x.link||'';
  if(+x.tot>0)return +x.tot;
  {const sec=new Set([...t.matchAll(/\b(?:Section|Sec)\s*([1-4])\b/gi)].map(m=>m[1]));if(sec.size&&!/cả đề|full/i.test(t))return 10*sec.size;if(/\bPart\s*[1-4]\b/i.test(t)&&!/cả đề|full/i.test(t))return 10}
  if(/dolenglish|^Thi thử|full|cả đề|Vol \d|\bT\d\b(?!.*\b(P|Part|Passage|Section)\s*\d)/i.test(t+' '+a))return 40;
  if(/passage|^R\b/i.test(t)||/practice\/reading/.test(a))return 13;
  return 10;
}
const isLog=v=>v&&typeof v==='object';
const external=x=>{
 const link=String(x.link||'').trim();
 if(/^https?:\/\//i.test(link)){try{return new URL(link).origin!==location.origin}catch(_){return true}}
 return /\b(?:youpass|real\s*ielts\s*exams|realieltsexams|dolenglish|luyennoi|theieltsdictionary)\b|Luyện Nói|https?:\/\//i.test((x.task||'')+' '+(x.note||''));
};
const validProof=s=>typeof s==='string'&&s.length<=300000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);
const validCount=v=>Number.isInteger(v?.c)&&Number.isInteger(v?.ct)&&v.c>0&&v.c===v.ct&&v.ct<=1000;
const hasProof=v=>isLog(v)&&(validProof(v.proof)||v.proofRef===true);
function imageProof(file,max=260000){
 return new Promise((resolve,reject)=>{
  const src=typeof file==='string'?file:URL.createObjectURL(file),img=new Image();
  const clean=()=>{if(typeof file!=='string')URL.revokeObjectURL(src)};
  img.onerror=()=>{clean();reject(new Error('Không đọc được ảnh. Hãy chọn ảnh PNG, JPEG hoặc WebP.'))};
  img.onload=()=>{try{
   const cv=document.createElement('canvas'),cx=cv.getContext('2d');let scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight)),data='';
   for(let i=0;i<11;i++){
    cv.width=Math.max(1,Math.round(img.naturalWidth*scale));cv.height=Math.max(1,Math.round(img.naturalHeight*scale));
    cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(img,0,0,cv.width,cv.height);
    data=cv.toDataURL('image/jpeg',Math.max(.38,.83-i*.055));
    if(data.length<=max&&validProof(data)){resolve(data);return}scale*=.83;
   }
   reject(new Error('Ảnh quá lớn. Hãy cắt vùng hiển thị kết quả rồi thử lại.'));
  }catch(e){reject(e)}finally{clean()}};
  img.src=src;
 });
}
function viewProof(src,title){
 if(!validProof(src))return;
 css();const bg=document.createElement('div');bg.className='tl-bg';bg.innerHTML='<div class="tl tl-view" role="dialog" aria-modal="true"><div class="tl-acthead"><h3>'+esc(title||'Minh chứng làm bài')+'</h3><button type="button" class="btn" data-close>Đóng</button></div><img alt="Ảnh minh chứng của học sinh" src="'+src+'"><a class="btn" download="minh-chung.jpg" href="'+src+'">Tải ảnh</a></div>';
 const close=()=>{bg.remove();document.removeEventListener('keydown',kd)},kd=e=>{if(e.key==='Escape')close()};bg.onclick=e=>{if(e.target===bg||e.target.closest('[data-close]'))close()};document.body.appendChild(bg);document.addEventListener('keydown',kd);bg.querySelector('button').focus();
}
function summary(v,short){
  if(!isLog(v))return '';
  const b=[];
  if(v.c!=null&&v.ct)b.push('Đã làm '+v.c+'/'+v.ct+' câu');
  if(v.s!=null&&v.t)b.push(v.s+'/'+v.t+' câu ('+Math.round(v.s/v.t*100)+'%)');
  if(v.b!=null)b.push('band '+(+v.b).toFixed(1));
  if(v.u)b.push('hiểu ~'+v.u+'%');
  if(!short&&v.w&&v.w.length){const c={};v.w.forEach(w=>c[w.ty]=(c[w.ty]||0)+1);b.push('sai: '+Object.entries(c).map(([t,n])=>t+' ×'+n).join(', '))}
  if(!short&&v.e&&v.e.length)b.push('lý do: '+v.e.join(', '));
  if(hasProof(v))b.push('Có minh chứng');
  if(v.n)b.push(short?'“'+(v.n.length>40?v.n.slice(0,40)+'…':v.n)+'”':'“'+v.n+'”');
  return b.join(' · ');
}
const ERR={L:['Không nghe kịp','Không biết từ','Bẫy, đổi ý','Chính tả, số','Lạc vị trí câu'],R:['Hết giờ','Không biết từ','Không tìm ra chỗ','Bẫy paraphrase','Hiểu sai câu hỏi'],'':['Hết giờ','Không biết từ','Hiểu sai đề']};
const QT={
  L:['Form / Note / Table completion','Sentence completion','Summary completion','Multiple choice (1 đáp án)','Multiple choice (nhiều đáp án)','Matching','Map / Plan labelling','Diagram / Flow-chart','Short answer'],
  R:['True / False / Not Given','Yes / No / Not Given','Matching headings','Matching information','Matching features','Matching sentence endings','Multiple choice','Sentence completion','Summary / Note / Table completion','Diagram labelling','Short answer']};
QT['']=QT.L.concat(QT.R.filter(x=>!QT.L.includes(x)));
const WHY={L:['Không nghe kịp','Không biết từ','Bẫy, đổi ý','Chính tả, số ít/nhiều','Lạc vị trí câu','Sai dạng từ, ngữ pháp','Đoán mò'],
  R:['Hết giờ','Không biết từ','Không tìm ra chỗ','Bẫy paraphrase','Hiểu sai câu hỏi','Nhầm Not Given với False','Đoán mò']};
WHY['']=WHY.L.concat(WHY.R.filter(x=>!WHY.L.includes(x)));
const BANDS=['3.0','3.5','4.0','4.5','5.0','5.5','6.0','6.5','7.0','7.5','8.0','8.5','9.0'];

function css(){
  if(document.getElementById('tlCss'))return;
  const s=document.createElement('style');s.id='tlCss';s.textContent=`
.tl-bg{position:fixed;inset:0;z-index:9000;background:rgba(46,31,40,.38);display:flex;align-items:center;justify-content:center;padding:16px}
.tl{width:min(460px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--m-card,#FFFBF6);color:var(--ink);border-radius:20px;border:1px solid var(--line);box-shadow:0 18px 50px rgba(46,31,40,.25);padding:20px;display:grid;gap:14px}
.tl h3{margin:0;font-size:17px}
.tl .sub{margin:-8px 0 0!important;padding:0!important;text-indent:0;font-size:13px;color:var(--mute)}
.tl .hint2{font-weight:400;color:var(--mute);font-size:13px}
.tl label.q{display:grid;gap:6px;font-size:14px;font-weight:600}
.tl .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-weight:400}
.tl input[type=number],.tl input[type=text],.tl select{height:40px;border-radius:12px;border:1px solid var(--line);background:var(--inset);color:var(--ink);padding:0 12px;font-size:15px}
.tl input[type=number]{width:76px;text-align:center}
.tl input[type=text]{width:100%;box-sizing:border-box}
.tl .pct{font-size:14px;color:var(--mute)}
.tl .chips{display:flex;gap:6px;flex-wrap:wrap}
.tl .chip{font-size:13px;padding:6px 12px}
.tl .err{color:var(--bad,#9B3474);font-size:13px;margin:0;min-height:0}
.tl .act{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
.tl .act .btn{height:40px}
.tl .act .go{background:var(--glow);color:var(--accent-ink);border-color:transparent}
.tl .wl{display:grid;gap:6px}
.tl .wr{display:grid;grid-template-columns:62px minmax(0,1.4fr) minmax(0,1fr) 28px;gap:6px;align-items:center}
.tl .wr .wn{grid-column:1/4;height:34px;font-size:13px}
.tl .wr input,.tl .wr select{height:36px;font-size:13px;padding:0 8px;width:100%;box-sizing:border-box}
.tl .wr .wq{width:100%}
.tl .wx{grid-row:1;grid-column:4;border:0;background:none;font-size:20px;color:var(--mute);cursor:pointer}
.tl .wr{padding-bottom:6px;border-bottom:1px dashed var(--line)}
.tl{width:min(560px,100%)}
.tl :focus-visible{outline:2px solid #78966d;outline-offset:2px}
.tl-proof{border:1.5px dashed #b28aa2;border-radius:15px;background:#f9eff5;padding:13px;display:grid;gap:8px;color:#60334e}.tl-proof strong{font-size:14px}.tl-proof p{font-size:12px;margin:0;color:#74606a}.tl-proof .tl-paste{border:1px solid #cba9be;border-radius:10px;padding:12px;background:white;cursor:pointer;text-align:center;font-size:13px}.tl-proof img{width:100%;max-height:240px;object-fit:contain;border-radius:9px;background:#fff}.tl-proof .tl-file{display:flex;gap:8px;flex-wrap:wrap}.tl-proof input[type=file]{max-width:100%;font-size:12px}.tl-proof [hidden]{display:none!important}.tl-proof .tl-status{font-size:12px;color:#536e3a}.tl-proof .tl-status.bad{color:#9b3474}.tl-required{color:#9b3474;font-size:12px;font-weight:700}.tl-view{width:min(850px,100%)}.tl-view img{width:100%;max-height:75vh;object-fit:contain;background:#f3efec}.tl-acthead{display:flex;align-items:center;justify-content:space-between;gap:10px}
`;document.head.appendChild(s);
}

/* o: {x, date:'15/12', prev, onSave(v), onCancel()} */
function modal(o){
  css();
  const x=o.x,k=kind(x),sk=skill(x),p=isLog(o.prev)?o.prev:{},proofRequired=!!o.proofRequired,outside=proofRequired&&external(x),need=!!k||proofRequired;
  const tt=p.t||total(x),hearT=sk==='R'?'Em đọc hiểu được khoảng bao nhiêu bài?':'Em nghe hiểu được khoảng bao nhiêu?';
  const bg=document.createElement('div');bg.className='tl-bg';
  bg.innerHTML=`<div class="tl" role="dialog" aria-modal="true" aria-labelledby="tlH">
    <h3 id="tlH">${proofRequired?'Nộp minh chứng hoàn thành':need?'Ghi kết quả rồi tick xong':'Ghi chú cho bài này'}</h3>
    <p class="sub">${esc(x.task)}${o.date?' · '+esc(o.date):''}</p>
    ${proofRequired?`<div class="tl-proof"><strong>Ảnh minh chứng <span class="tl-required">* Bắt buộc</span></strong><p>Chụp màn hình có kết quả bài làm của em. Dán bằng Ctrl+V / Cmd+V hoặc tải ảnh từ máy.</p><button type="button" class="tl-paste" id="tlPaste">Bấm vào đây rồi dán ảnh / thả ảnh vào đây</button><input type="file" id="tlFile" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"><img id="tlPreview" alt="Xem trước ảnh minh chứng" hidden><div class="tl-file"><button type="button" class="btn" data-removeproof hidden>Bỏ ảnh</button></div><span class="tl-status" id="tlProofState" role="status">Chưa có ảnh</span></div>`:''}
    ${outside?`<label class="q">Số câu đã hoàn thành <span class="tl-required">* Bắt buộc</span><span class="row"><input id="tlC" type="number" min="1" max="1000" step="1" inputmode="numeric" value="${p.c??''}" aria-label="Số câu đã làm"> / <input id="tlCT" type="number" min="1" max="1000" step="1" inputmode="numeric" value="${p.ct??''}" aria-label="Tổng số câu được giao"> câu được giao</span><span class="hint2">Nhập số câu hoặc phần việc cô giao. Bài không có câu hỏi: tính 1 phần việc. Chỉ tick khi làm đủ.</span></label>`:''}
    ${k==='lr'?`<label class="q">Số câu đúng <span class="row"><input type="number" id="tlS" min="0" max="60" inputmode="numeric" value="${p.s!=null?p.s:''}" aria-label="Số câu đúng"> / <input type="number" id="tlT" min="1" max="60" inputmode="numeric" value="${tt}" aria-label="Tổng số câu"> <span class="pct" id="tlP"></span></span></label>`:''}
    ${k==='band'?`<label class="q">Band của bài này <select id="tlB"><option value="">Chọn band</option>${BANDS.map(b=>`<option${p.b!=null&&(+p.b).toFixed(1)===b?' selected':''}>${b}</option>`).join('')}</select></label>`:''}
    ${k==='lr'?`<div class="q" style="display:grid;gap:6px;font-size:14px;font-weight:600">${hearT}<div class="chips" role="group" aria-label="${esc(hearT)}">${[25,50,75,100].map(u=>`<button type="button" class="chip" data-u="${u}" aria-pressed="${p.u===u}">${u===100?'Gần hết':'~'+u+'%'}</button>`).join('')}</div></div>
     <div class="q" style="display:grid;gap:6px;font-size:14px;font-weight:600"><span>Các câu sai <small class="hint2">mỗi câu chọn dạng bài, lý do nếu biết</small></span><div id="tlW" class="wl"></div><button type="button" class="btn" data-addw style="justify-self:start;height:34px">+ Thêm câu sai</button></div>`:''}
    <label class="q"><span>Ghi chú ngắn <small class="hint2">(không bắt buộc)</small></span><input type="text" id="tlN" maxlength="160" value="${esc(p.n||'')}" placeholder="${k==='lr'?(sk==='R'?'VD: câu 9 không tìm ra chỗ đoạn C':'VD: câu 7 nghe nhầm fifteen với fifty'):k==='band'?'VD: hết giờ, chưa viết kết bài':'VD: còn 5 từ chưa nhớ'}"></label>
    <p class="err" id="tlE" aria-live="polite"></p>
    <div class="act"><button type="button" class="btn" data-x>Huỷ</button><button type="button" class="btn go" data-ok>${need?'Lưu và tick xong':'Lưu ghi chú'}</button></div>
  </div>`;
  document.body.appendChild(bg);
  const $=s=>bg.querySelector(s),E=$('#tlE');
  const st={u:p.u||0,e:(p.e||[]).slice()};let proof=validProof(p.proof)?p.proof:'',busy=false,saving=false,serial=0;
  const paint=()=>{if(!proofRequired)return;const im=$('#tlPreview'),status=$('#tlProofState');im.hidden=!proof;if(proof)im.src=proof;else im.removeAttribute('src');$('[data-removeproof]').hidden=!proof;status.textContent=busy?'Đang xử lý ảnh…':proof?'✓ Đã đính kèm ảnh':'Chưa có ảnh';status.classList.remove('bad');$('[data-ok]').disabled=busy||saving};
  const accept=async file=>{if(saving||!file)return;if(!/^image\/(png|jpeg|webp|gif|bmp|x-ms-bmp)$/i.test(file.type)||file.size>20*1024*1024){E.textContent='Chọn ảnh PNG/JPEG/WebP dưới 20 MB.';return}
   const id=++serial;busy=true;paint();try{const img=await imageProof(file);if(id===serial){proof=img;E.textContent=''}}catch(e){if(id===serial)E.textContent=e.message||'Không xử lý được ảnh.'}finally{if(id===serial){busy=false;paint()}}};
  const paste=e=>{if(!proofRequired||saving)return;const f=[...(e.clipboardData?.items||[])].find(i=>i.kind==='file'&&i.type.startsWith('image/'))?.getAsFile();if(f){e.preventDefault();accept(f)}};
  if(proofRequired){document.addEventListener('paste',paste);$('#tlFile').onchange=e=>{accept(e.target.files[0]);e.target.value=''};$('#tlPaste').ondragover=e=>{e.preventDefault()};$('#tlPaste').ondrop=e=>{e.preventDefault();accept(e.dataTransfer.files[0])};paint()}
  const QL=QT[sk]||QT[''],WL=WHY[sk]||WHY[''];
  const row=(w={})=>`<div class="wr"><input type="number" min="1" max="60" class="wq" placeholder="Câu" value="${w.q||''}" aria-label="Số câu"><select class="wt" aria-label="Dạng bài"><option value="">Dạng bài…</option>${QL.map(t=>`<option${w.ty===t?' selected':''}>${esc(t)}</option>`).join('')}</select><select class="wy" aria-label="Lý do sai"><option value="">Lý do…</option>${WL.map(t=>`<option${w.r===t?' selected':''}>${esc(t)}</option>`).join('')}</select><input type="text" class="wn" maxlength="80" placeholder="Ghi thêm (nếu cần)" value="${esc(w.n||'')}"><button type="button" class="wx" data-delw aria-label="Bỏ dòng này">×</button></div>`;
  const W=$('#tlW');
  const fill=()=>{if(!W)return;const have=W.children.length,s0=$('#tlS'),t0=$('#tlT');const wrong=s0&&s0.value!==''?Math.max(0,Math.round(+t0.value)-Math.round(+s0.value)):0;const want=Math.min(15,wrong);for(let i=have;i<want;i++)W.insertAdjacentHTML('beforeend',row())};
  if(W){(p.w||[]).forEach(w=>W.insertAdjacentHTML('beforeend',row(w)));if(!(p.w||[]).length)fill()}
  const pct=()=>{const s=$('#tlS'),t=$('#tlT'),P=$('#tlP');if(!s||!P)return;const a=+s.value,b=+t.value;P.textContent=s.value!==''&&b>0&&a<=b?Math.round(a/b*100)+'% đúng':''};
  pct();
  const close=()=>{++serial;bg.remove();document.removeEventListener('keydown',kd);document.removeEventListener('paste',paste)};
  const kd=e=>{if(e.key==='Escape'&&!saving){close();o.onCancel&&o.onCancel()}};document.addEventListener('keydown',kd);
  bg.addEventListener('input',e=>{E.textContent='';pct();if(e.target.id==='tlS'||e.target.id==='tlT')fill()});
  bg.onclick=async e=>{
    if(saving)return;
    if(e.target.closest('[data-removeproof]')){++serial;busy=false;proof='';paint();return}
    if(e.target===bg||e.target.closest('[data-x]')){close();o.onCancel&&o.onCancel();return}
    const u=e.target.closest('[data-u]');if(u){st.u=st.u===+u.dataset.u?0:+u.dataset.u;bg.querySelectorAll('[data-u]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.u===st.u));return}
    if(e.target.closest('[data-addw]')){W.insertAdjacentHTML('beforeend',row());return}
    const dw=e.target.closest('[data-delw]');if(dw){dw.parentElement.remove();return}
    const er=e.target.closest('[data-e]');if(er){const v=er.dataset.e,i=st.e.indexOf(v);i<0?st.e.push(v):st.e.splice(i,1);er.setAttribute('aria-pressed',i<0);return}
    if(e.target.closest('[data-ok]')){
      if(busy)return;
      const v={v:1,at:Date.now()};
      if(proofRequired){if(!validProof(proof)){E.textContent='Em cần dán hoặc tải ảnh minh chứng trước khi hoàn thành.';$('#tlPaste').focus();return}v.proof=proof}
      if(outside){const a=$('#tlC'),b=$('#tlCT');v.c=a.value===''?0:Number(a.value);v.ct=b.value===''?0:Number(b.value);if(!validCount(v)){E.textContent='Nhập đủ số câu đã làm và tổng số câu được giao (phải hoàn thành toàn bộ).';a.focus();return}}
      if(k==='lr'){const s=$('#tlS'),t=$('#tlT');const a=s.value===''?NaN:Math.round(+s.value),b=Math.round(+t.value);
        if(isNaN(a)){E.textContent='Nhập số câu đúng trước đã.';s.focus();return}
        if(!(b>0)||a<0||a>b){E.textContent='Số câu đúng phải từ 0 đến '+(b>0?b:'tổng số câu')+'.';s.focus();return}
        v.s=a;v.t=b;if(st.u)v.u=st.u;
        const rows=[...W.querySelectorAll('.wr')].map(r=>({q:+r.querySelector('.wq').value||0,ty:r.querySelector('.wt').value,r:r.querySelector('.wy').value,n:r.querySelector('.wn').value.trim().slice(0,80),el:r})).filter(w=>w.q||w.ty||w.r||w.n);
        const miss=rows.find(w=>!w.ty);if(miss){E.textContent='Chọn dạng bài cho từng câu sai (hoặc bấm × để bỏ dòng đó).';miss.el.querySelector('.wt').focus();return}
        if(b-a>0&&!rows.length){E.textContent='Ghi ít nhất một câu sai: chọn dạng bài để hệ thống theo dõi.';const f=W.querySelector('.wt');f?f.focus():W.insertAdjacentHTML('beforeend',row());return}
        if(rows.length)v.w=rows.slice(0,40).map(w=>{const o={ty:w.ty};if(w.q)o.q=w.q;if(w.r)o.r=w.r;if(w.n)o.n=w.n;return o});
        const ee=[...new Set(rows.map(w=>w.r).filter(Boolean))];if(ee.length)v.e=ee.slice(0,5)}
      if(k==='band'){const b=$('#tlB').value;if(!b){E.textContent='Chọn band trước đã.';$('#tlB').focus();return}v.b=+b}
      const n=$('#tlN').value.trim().slice(0,160);if(n)v.n=n;
      saving=true;$('[data-ok]').disabled=true;$('[data-ok]').textContent='Đang lưu…';
      try{await o.onSave?.(v);close()}catch(e){E.textContent=e?.message||'Chưa lưu được. Thử lại nhé.';saving=false;$('[data-ok]').disabled=false;$('[data-ok]').textContent=need?'Lưu và tick xong':'Lưu ghi chú'}}
  };
  const f=$('#tlS')||$('#tlB')||$('#tlN');setTimeout(()=>f&&f.focus(),30);
}
/* ---- thống kê: % đúng theo thời gian, lỗi theo dạng bài và lý do ---- */
function statsHTML(items,done,days){
  days=days||30;const byId={};(items||[]).forEach(x=>byId[x.id]=x);const t0=Date.now()-days*864e5;
  const pts={L:[],R:[]},ty={},why={};let nw=0;
  Object.keys(done||{}).filter(k=>/^\d{8}_/.test(k)&&isLog(done[k])).sort().forEach(k=>{const v=done[k],x=byId[k.slice(9)];if(!x)return;const sk=skill(x)||'L';
    const d=new Date(+k.slice(0,4),+k.slice(4,6)-1,+k.slice(6,8));if(d<t0)return;
    if(v.t&&pts[sk])pts[sk].push({d,p:Math.round(v.s/v.t*100),u:v.u||null,lb:k.slice(6,8)+'/'+k.slice(4,6)});
    (v.w||[]).forEach(w=>{const key=sk+'|'+w.ty;ty[key]=(ty[key]||0)+1;nw++;if(w.r)why[w.r]=(why[w.r]||0)+1})});
  if(!pts.L.length&&!pts.R.length)return '';
  /* đường % đúng */
  const W=560,H=170,pl=30,pr=10,pt=10,pb=24,all=pts.L.concat(pts.R).map(p=>p.d.getTime());const mn=Math.min(...all),mx=Math.max(...all,mn+864e5);
  const X=t=>pl+(t-mn)/(mx-mn)*(W-pl-pr),Y=p=>pt+(100-p)/100*(H-pt-pb);
  const col={L:'#2F6FC4',R:'#C8333A'};
  let svg=`<svg viewBox="0 0 ${W} ${H}" class="st-svg" role="img" aria-label="Phần trăm câu đúng theo ngày">`;
  [0,25,50,75,100].forEach(g=>{svg+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(g)}" y2="${Y(g)}" stroke="currentColor" stroke-opacity=".12"/><text x="${pl-6}" y="${Y(g)+4}" text-anchor="end" class="st-t">${g}</text>`});
  ['L','R'].forEach(sk=>{const P=pts[sk];if(!P.length)return;
    svg+=`<polyline fill="none" stroke="${col[sk]}" stroke-width="2.4" stroke-linejoin="round" points="${P.map(p=>X(p.d.getTime()).toFixed(1)+','+Y(p.p).toFixed(1)).join(' ')}"/>`;
    P.forEach(p=>{svg+=`<circle cx="${X(p.d.getTime()).toFixed(1)}" cy="${Y(p.p).toFixed(1)}" r="3.6" fill="${col[sk]}"><title>${sk==='L'?'Listening':'Reading'} ${p.lb}: ${p.p}% đúng${p.u?' · tự thấy hiểu ~'+p.u+'%':''}</title></circle>`})});
  const lbs=[mn,(mn+mx)/2,mx].map(t=>{const d=new Date(t);return [X(t),d.getDate()+'/'+(d.getMonth()+1)]});
  lbs.forEach(([x,l],i)=>{svg+=`<text x="${x}" y="${H-6}" text-anchor="${i===0?'start':i===2?'end':'middle'}" class="st-t">${l}</text>`});
  svg+='</svg>';
  const avg=P=>P.length?Math.round(P.reduce((a,p)=>a+p.p,0)/P.length):null;
  const half=P=>{if(P.length<4)return '';const h=Math.floor(P.length/2),a=avg(P.slice(0,h)),b=avg(P.slice(h));return b>a?` · đang lên ${b-a} điểm %`:b<a?` · đang xuống ${a-b} điểm %`:''};
  const leg=['L','R'].filter(k=>pts[k].length).map(k=>`<span><i style="background:${col[k]}"></i>${k==='L'?'Listening':'Reading'} · TB ${avg(pts[k])}% (${pts[k].length} bài)${half(pts[k])}</span>`).join('');
  /* cột lỗi theo dạng bài */
  const T=Object.entries(ty).sort((a,b)=>b[1]-a[1]).slice(0,8),mxT=T.length?T[0][1]:1;
  const bars=T.map(([k,n])=>{const [sk,t]=k.split('|');return `<div class="st-b"><span>${sk} · ${esc(t)}</span><b style="width:${Math.max(6,n/mxT*100)}%;background:${col[sk]||'#66752A'}"></b><em>${n}</em></div>`}).join('');
  const Wh=Object.entries(why).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const tip=T.length?`Nên ưu tiên luyện thêm: <b>${T.slice(0,2).map(([k])=>esc(k.split('|')[1])+' ('+(k[0]==='L'?'Listening':'Reading')+')').join('</b> và <b>')}</b>${Wh.length?`. Lý do sai hay gặp nhất: <b>${esc(Wh[0][0])}</b>`:''}.`:'';
  return `<div class="st"><style>.st{display:grid;gap:10px}.st-svg{width:100%;max-width:640px;height:auto;color:var(--ink)}.st-t{font-size:11px;fill:var(--mute)}.st-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:13px}.st-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}.st-b{display:grid;grid-template-columns:minmax(0,220px) 1fr 28px;gap:8px;align-items:center;font-size:13px}.st-b b{height:12px;border-radius:6px;display:block}.st-b em{font-style:normal;color:var(--mute)}.st-tip{margin:0;padding:10px 12px;border-radius:12px;background:#F7F9E6;border:1px solid #DDE7B4;font-size:14px}</style>
    <div class="st-leg">${leg}</div>${svg}
    ${T.length?`<h4 style="margin:6px 0 0;font-size:14px">Câu sai theo dạng bài · ${nw} câu trong ${days} ngày</h4>${bars}`:'<p class="small" style="margin:0">Chưa có câu sai nào được ghi theo dạng bài.</p>'}
    ${Wh.length?`<p class="small" style="margin:0">Lý do sai: ${Wh.map(([r,n])=>esc(r)+' ('+n+')').join(' · ')}</p>`:''}
    ${tip?`<p class="st-tip">${tip}</p>`:''}</div>`;
}
window.MossyLog={kind,skill,total,summary,modal,isLog,statsHTML,QT,WHY,external,validProof,validCount,hasProof,imageProof,viewProof};
})();
