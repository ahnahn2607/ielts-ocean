/* Mossy English · Ghi kết quả khi tick xong một bài.
   Bài làm đề (Listening, Reading) phải nhập số câu đúng; bài thi thử Writing, Speaking phải nhập band.
   Kết quả lưu ngay trong dấu tick: done[key] = {v:1, at, s, t, b, u, e:[...], n}. */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function skill(x){
  const t=(x.task||'').trim(),a=x.link||'';
  const m=/^(?:Thi thử\s*·\s*)?(L|R|W|S)\b/.exec(t);if(m)return m[1];
  if(/practice\/listening|-listening$|dictation/i.test(a)||/listening|YouPass (Gap|Multiple|Map|Matching)/i.test(t))return 'L';
  if(/practice\/reading|-reading$/i.test(a)||/reading|passage/i.test(t))return 'R';
  if(/matxich|writing/i.test(a)||/writing|task [12]/i.test(t))return 'W';
  if(/luyennoi|speaking/i.test(a)||/speaking/i.test(t))return 'S';
  return '';
}
/* kind: 'lr' = nhập số câu đúng, 'band' = nhập band, '' = chỉ ghi chú (không bắt buộc) */
function kind(x){
  const t=x.task||'',a=x.link||'',sk=skill(x);
  const test=/youpass\.vn\/practice|dolenglish\.vn|matxich\.html#thi-/.test(a)||/^Thi thử|YouPass|Moss \d|Cam \d|Vol \d|\bTest \d|\bT\d\b.*\b(P|Part|Passage|Section)\s*\d/i.test(t);
  if(!test)return '';
  if(sk==='L'||sk==='R')return 'lr';
  if(sk==='W'||sk==='S')return 'band';
  return 'lr';
}
function total(x){
  const t=x.task||'',a=x.link||'';
  if(/dolenglish|^Thi thử|full|Vol \d|\bT\d\b(?!.*\b(P|Part|Passage|Section)\s*\d)/i.test(t+' '+a))return 40;
  if(/passage|^R\b/i.test(t)||/practice\/reading/.test(a))return 13;
  return 10;
}
const isLog=v=>v&&typeof v==='object';
function summary(v,short){
  if(!isLog(v))return '';
  const b=[];
  if(v.s!=null&&v.t)b.push(v.s+'/'+v.t+' câu ('+Math.round(v.s/v.t*100)+'%)');
  if(v.b!=null)b.push('band '+(+v.b).toFixed(1));
  if(v.u)b.push('hiểu ~'+v.u+'%');
  if(!short&&v.e&&v.e.length)b.push('sai vì: '+v.e.join(', '));
  if(v.n)b.push(short?'“'+(v.n.length>40?v.n.slice(0,40)+'…':v.n)+'”':'“'+v.n+'”');
  return b.join(' · ');
}
const ERR={L:['Không nghe kịp','Không biết từ','Bẫy, đổi ý','Chính tả, số','Lạc vị trí câu'],R:['Hết giờ','Không biết từ','Không tìm ra chỗ','Bẫy paraphrase','Hiểu sai câu hỏi'],'':['Hết giờ','Không biết từ','Hiểu sai đề']};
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
.tl :focus-visible{outline:2px solid #78966d;outline-offset:2px}
`;document.head.appendChild(s);
}

/* o: {x, date:'15/12', prev, onSave(v), onCancel()} */
function modal(o){
  css();
  const x=o.x,k=kind(x),sk=skill(x),p=isLog(o.prev)?o.prev:{},need=!!k;
  const tt=p.t||total(x),hearT=sk==='R'?'Em đọc hiểu được khoảng bao nhiêu bài?':'Em nghe hiểu được khoảng bao nhiêu?';
  const bg=document.createElement('div');bg.className='tl-bg';
  bg.innerHTML=`<div class="tl" role="dialog" aria-modal="true" aria-labelledby="tlH">
    <h3 id="tlH">${need?'Ghi kết quả rồi tick xong':'Ghi chú cho bài này'}</h3>
    <p class="sub">${esc(x.task)}${o.date?' · '+esc(o.date):''}</p>
    ${k==='lr'?`<label class="q">Số câu đúng <span class="row"><input type="number" id="tlS" min="0" max="60" inputmode="numeric" value="${p.s!=null?p.s:''}" aria-label="Số câu đúng"> / <input type="number" id="tlT" min="1" max="60" inputmode="numeric" value="${tt}" aria-label="Tổng số câu"> <span class="pct" id="tlP"></span></span></label>`:''}
    ${k==='band'?`<label class="q">Band của bài này <select id="tlB"><option value="">Chọn band</option>${BANDS.map(b=>`<option${p.b!=null&&(+p.b).toFixed(1)===b?' selected':''}>${b}</option>`).join('')}</select></label>`:''}
    ${k==='lr'?`<div class="q" style="display:grid;gap:6px;font-size:14px;font-weight:600">${hearT}<div class="chips" role="group" aria-label="${esc(hearT)}">${[25,50,75,100].map(u=>`<button type="button" class="chip" data-u="${u}" aria-pressed="${p.u===u}">${u===100?'Gần hết':'~'+u+'%'}</button>`).join('')}</div></div>
     <div class="q" style="display:grid;gap:6px;font-size:14px;font-weight:600"><span>Sai chủ yếu vì <small class="hint2">(chọn nếu có)</small></span><div class="chips" role="group" aria-label="Lý do sai">${(ERR[sk]||ERR['']).map(e=>`<button type="button" class="chip" data-e="${esc(e)}" aria-pressed="${!!(p.e||[]).includes(e)}">${esc(e)}</button>`).join('')}</div></div>`:''}
    <label class="q"><span>Ghi chú ngắn <small class="hint2">(không bắt buộc)</small></span><input type="text" id="tlN" maxlength="160" value="${esc(p.n||'')}" placeholder="${k==='lr'?(sk==='R'?'VD: câu 9 không tìm ra chỗ đoạn C':'VD: câu 7 nghe nhầm fifteen với fifty'):k==='band'?'VD: hết giờ, chưa viết kết bài':'VD: còn 5 từ chưa nhớ'}"></label>
    <p class="err" id="tlE" aria-live="polite"></p>
    <div class="act"><button type="button" class="btn" data-x>Huỷ</button><button type="button" class="btn go" data-ok>${need?'Lưu và tick xong':'Lưu ghi chú'}</button></div>
  </div>`;
  document.body.appendChild(bg);
  const $=s=>bg.querySelector(s),E=$('#tlE');
  const st={u:p.u||0,e:(p.e||[]).slice()};
  const pct=()=>{const s=$('#tlS'),t=$('#tlT'),P=$('#tlP');if(!s||!P)return;const a=+s.value,b=+t.value;P.textContent=s.value!==''&&b>0&&a<=b?Math.round(a/b*100)+'% đúng':''};
  pct();
  const close=()=>{bg.remove();document.removeEventListener('keydown',kd)};
  const kd=e=>{if(e.key==='Escape'){close();o.onCancel&&o.onCancel()}};document.addEventListener('keydown',kd);
  bg.addEventListener('input',e=>{E.textContent='';pct()});
  bg.onclick=e=>{
    if(e.target===bg||e.target.closest('[data-x]')){close();o.onCancel&&o.onCancel();return}
    const u=e.target.closest('[data-u]');if(u){st.u=st.u===+u.dataset.u?0:+u.dataset.u;bg.querySelectorAll('[data-u]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.u===st.u));return}
    const er=e.target.closest('[data-e]');if(er){const v=er.dataset.e,i=st.e.indexOf(v);i<0?st.e.push(v):st.e.splice(i,1);er.setAttribute('aria-pressed',i<0);return}
    if(e.target.closest('[data-ok]')){
      const v={v:1,at:Date.now()};
      if(k==='lr'){const s=$('#tlS'),t=$('#tlT');const a=s.value===''?NaN:Math.round(+s.value),b=Math.round(+t.value);
        if(isNaN(a)){E.textContent='Nhập số câu đúng trước đã.';s.focus();return}
        if(!(b>0)||a<0||a>b){E.textContent='Số câu đúng phải từ 0 đến '+(b>0?b:'tổng số câu')+'.';s.focus();return}
        v.s=a;v.t=b;if(st.u)v.u=st.u;if(st.e.length)v.e=st.e.slice(0,5)}
      if(k==='band'){const b=$('#tlB').value;if(!b){E.textContent='Chọn band trước đã.';$('#tlB').focus();return}v.b=+b}
      const n=$('#tlN').value.trim().slice(0,160);if(n)v.n=n;
      close();o.onSave&&o.onSave(v)}
  };
  const f=$('#tlS')||$('#tlB')||$('#tlN');setTimeout(()=>f&&f.focus(),30);
}
window.MossyLog={kind,skill,total,summary,modal,isLog};
})();
