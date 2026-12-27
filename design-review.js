/* Mossy Design Review – private owner feedback for the main web app. */
(function(){
'use strict';
const OWNER='lethucanh2607@gmail.com', KEY='mossy.designReview.v1.', TYPES=['Thiết kế lại','Xóa','Di chuyển','Thu gọn','Đổi màu / nét vẽ','Sửa chữ','Khác'];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
const lim=(s,n)=>clean(s).slice(0,n);
let api=null,root=null,notes=[],enabled=false,mode='browse',draft=null,drag=null,selected=null,panelOpen=false,filter='open',status='',raf=0,observer=null,blockClick=false;
const EL=(q,el=root)=>el?.querySelector(q);
const validAccount=o=>o?.uid&&String(o.email||'').toLowerCase()===OWNER;
const now=()=>Date.now();
const activeNotes=()=>notes.filter(n=>!n.deleted);
const pending=()=>activeNotes().filter(n=>!n.resolved);
function route(){
 const a=[...document.querySelectorAll('#home [data-hm][aria-selected="true"],#subtabs [aria-selected="true"],#nav [aria-current="page"]')].map(x=>x.getAttribute('data-hm')||x.getAttribute('data-v')||x.getAttribute('data-f')||lim(x.textContent,40));
 return {path:location.pathname,hash:location.hash,view:a.join(' / '),label:lim(document.getElementById('crumb')?.textContent||document.title,120)};
}
const routeKey=r=>[r.path,r.hash,r.view].join('|');
const current=n=>routeKey(n.route||{})===routeKey(route());
function merge(a,b){
 const m=new Map();for(const n of [...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])])if(n&&typeof n.id==='string'&&n.route&&n.anchor&&n.updatedAt&&(!m.has(n.id)||m.get(n.id).updatedAt<=n.updatedAt))m.set(n.id,n);
 return [...m.values()].sort((x,y)=>x.createdAt-y.createdAt);
}
function persist(){
 let ok=true;
 try{localStorage.setItem(KEY+api.uid,JSON.stringify(notes))}catch(e){ok=false}
 try{api.save(notes)}catch(e){ok=false}
 status=ok?'Đã lưu trên máy · đang đồng bộ theo tài khoản':'Chưa lưu được đầy đủ. Hãy sao chép hoặc tải feedback để dự phòng.';
 return ok;
}
function css(){
 if(document.getElementById('mossyReviewStyle'))return;
 const t=document.createElement('style');t.id='mossyReviewStyle';t.textContent=`
#mdr{font-family:Inter,Arial,sans-serif;color:#512c46;font-size:14px;line-height:1.45;position:fixed;inset:0;z-index:2147483000;pointer-events:none;isolation:isolate}
#mdr *,#mdr *:before,#mdr *:after{box-sizing:border-box}
#mdr button,#mdr select,#mdr textarea{font:inherit;color:inherit}
#mdr button{cursor:pointer;border:1px solid #e3d3df;border-radius:9px;background:#fffaf7;padding:8px 12px;line-height:1.3;font-weight:600}
#mdr button:hover{background:#f3e6ed}#mdr button:focus-visible,#mdr textarea:focus-visible,#mdr select:focus-visible{outline:2px solid #9b477d;outline-offset:2px}
#mdr button[data-on="true"],#mdr button.mdr-primary{background:#693957;color:white;border-color:#693957}
#mdr [hidden]{display:none!important}
#mdr .mdr-launch{position:absolute;bottom:18px;right:18px;pointer-events:auto;box-shadow:0 6px 20px #35182c26;background:#fffaf7;color:#693957;border-radius:999px;display:flex;align-items:center;gap:8px;padding:10px 15px;font-size:13px}
#mdr .mdr-toolbar{position:absolute;top:12px;left:50%;transform:translateX(-50%);pointer-events:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap;max-width:calc(100vw - 24px);width:max-content;padding:7px;background:#fffaf7;border:1px solid #d7b7ce;border-radius:14px;box-shadow:0 5px 24px #35182c30}
#mdr .mdr-brand{font-weight:800;margin:0 8px;color:#693957;white-space:nowrap}
#mdr .mdr-counter{display:inline-flex;align-items:center;justify-content:center;font-size:11px;background:#e9d6e3;color:#693957;min-width:20px;height:20px;border-radius:50%;padding:0 4px}
#mdr .mdr-instruction{position:absolute;top:72px;left:50%;transform:translateX(-50%);padding:8px 14px;max-width:90vw;text-align:center;color:#fff;background:#693957;border-radius:99px;font-size:12px;box-shadow:0 4px 16px #35182c25;white-space:normal}
#mdr .mdr-panel{pointer-events:auto;position:absolute;right:12px;top:70px;bottom:12px;width:min(375px,calc(100vw - 24px));background:#fffaf7;border:1px solid #d9c3d2;border-radius:16px;box-shadow:0 12px 36px #35182c26;display:flex;flex-direction:column;overflow:hidden}
#mdr .mdr-panel header{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid #e8dce3}
#mdr .mdr-panel h2,#mdr .mdr-panel h3{font-size:16px;color:#693957;margin:0}
#mdr .mdr-panel section{padding:12px 15px;overflow:auto;flex:1;min-height:0}
#mdr .mdr-panel footer{padding:12px 15px;border-top:1px solid #e8dce3;display:grid;gap:8px}
#mdr .mdr-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
#mdr .mdr-between{justify-content:space-between}
#mdr .mdr-sub{font-size:11px;color:#806d79}
#mdr .mdr-note{border:1px solid #e6d7df;background:#fff;border-radius:12px;padding:11px;display:grid;gap:7px;margin-bottom:9px}
#mdr .mdr-note[data-selected="true"]{border-color:#a55b8c;box-shadow:0 0 0 2px #a55b8c20}
#mdr .mdr-note p{white-space:pre-wrap;margin:0;overflow-wrap:anywhere}
#mdr .mdr-note button{font-size:12px;padding:6px 8px}
#mdr .mdr-tag{font-weight:700;font-size:11px;color:#693957;background:#f2e6ed;border-radius:6px;padding:3px 7px}
#mdr .mdr-done{background:#e6eedb;color:#51703f}
#mdr .mdr-rect{position:absolute;border:2px solid #a02d7a;border-radius:3px;background:#c7559b18;pointer-events:none;box-shadow:0 0 0 1px #fff9;min-height:2px;min-width:2px}
#mdr .mdr-rect.saved{border:1.5px dashed #ab5d8e;background:#c7559b09}
#mdr .mdr-rect.focused{border:2px solid #a02d7a;background:#c7559b16}
#mdr .mdr-pin{position:absolute;left:-10px;top:-15px;pointer-events:auto;border-radius:50%;background:#693957;color:#fff;border:2px solid #fff;width:29px;height:29px;display:grid;place-items:center;padding:0;font-size:12px;box-shadow:0 2px 7px #35182c45}
#mdr .mdr-pin:hover{background:#9b477d}
#mdr .mdr-rect.saved.resolved{border-color:#739450;background:#7394500c}
#mdr .mdr-rect.resolved .mdr-pin{background:#739450}
#mdr .mdr-form{pointer-events:auto;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:min(460px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;background:#fffaf7;border:1px solid #d9c3d2;border-radius:16px;box-shadow:0 14px 60px #35182c4d;padding:18px;display:grid;gap:12px}
#mdr .mdr-form h2{font-size:18px;margin:0;color:#693957}
#mdr .mdr-form p{margin:0}
#mdr .mdr-form label{display:grid;gap:5px;font-weight:700}
#mdr .mdr-form textarea,#mdr .mdr-form select{border:1px solid #dfc8d7;border-radius:9px;width:100%;background:white;padding:10px;color:#512c46}
#mdr .mdr-form textarea{min-height:116px;resize:vertical}
#mdr .mdr-shade{position:absolute;inset:0;background:#30172a30;pointer-events:auto}
#mdr .mdr-form .mdr-error{color:#a02d7a;font-size:12px}
#mdr .mdr-empty{padding:25px 8px;text-align:center;color:#806d79}
#mdr .mdr-status{font-size:11px;color:#806d79}
body.mdr-selecting,body.mdr-selecting *{cursor:crosshair!important;user-select:none!important}
body.mdr-selecting #mdr button{cursor:pointer!important}
@media(max-width:650px){#mdr .mdr-brand{display:none}#mdr .mdr-toolbar button{font-size:12px;padding:7px 8px}#mdr .mdr-panel{top:100px}#mdr .mdr-instruction{top:100px}#mdr .mdr-launch{bottom:12px;right:12px}}
`;document.head.appendChild(t);
}
function selector(el){
 if(!el||el.nodeType!==1)return '';
 const parts=[];for(let cur=el;cur&&cur!==document.documentElement;cur=cur.parentElement){
  if(cur.id&&document.getElementById(cur.id)===cur){parts.unshift('#'+CSS.escape(cur.id));break}
  const t=cur.tagName.toLowerCase(),p=cur.parentElement;
  const same=p?[...p.children].filter(x=>x.tagName===cur.tagName):[];
  parts.unshift(t+(same.length>1?':nth-of-type('+(same.indexOf(cur)+1)+')':''));
 }
 return parts.join(' > ');
}
function targetAt(x,y){
 return document.elementsFromPoint(Math.max(0,Math.min(innerWidth-1,x)),Math.max(0,Math.min(innerHeight-1,y))).find(el=>!root.contains(el)&&el!==document.documentElement)||document.body;
}
function common(a,b){while(a&&!a.contains(b))a=a.parentElement;return a||document.body}
function rectOf(el){const r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}}
function normalize(a,b){return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)}}
function describe(el){
 const node=el.closest('[aria-label]')===el?el.getAttribute('aria-label'):'';
 const title=el.getAttribute('title')||'';
 const txt=lim(node||title||el.innerText||el.textContent,100);
 return {tag:el.tagName.toLowerCase(),label:txt,selector:selector(el)};
}
function makeAnchor(r,els){
 let el=els[0];for(const other of els.slice(1))el=common(el,other);
 if(!el||el===document.documentElement)el=document.body;
 const a=rectOf(el);
 return {...describe(el),ratio:{x:(r.x-a.x)/Math.max(a.w,1),y:(r.y-a.y)/Math.max(a.h,1),w:r.w/Math.max(a.w,1),h:r.h/Math.max(a.h,1)},rect:{x:Math.round(r.x+scrollX),y:Math.round(r.y+scrollY),w:Math.round(r.w),h:Math.round(r.h)},viewport:{w:innerWidth,h:innerHeight},elementSize:{w:Math.round(a.w),h:Math.round(a.h)}};
}
function locate(n){
 if(!current(n))return null;
 let el;try{el=document.querySelector(n.anchor.selector)}catch(e){}
 if(!el||!el.getClientRects().length)return null;
 const a=rectOf(el),g=n.anchor.ratio;if(!g||a.w===0||a.h===0)return null;
 // A changed selector or entirely different text should not silently point to another card.
 const label=n.anchor.label;if(label&&n.anchor.tag!=='body'&&n.anchor.tag!=='main'&&label.length>4&&describe(el).label!==label&&n.anchor.elementSize&&Math.abs(a.h-n.anchor.elementSize.h)>60)return null;
 return {x:a.x+g.x*a.w,y:a.y+g.y*a.h,w:g.w*a.w,h:g.h*a.h};
}
function drawBox(box,r){Object.assign(box.style,{left:r.x+'px',top:r.y+'px',width:Math.max(2,r.w)+'px',height:Math.max(2,r.h)+'px'})}
function schedule(){if(!enabled||raf)return;raf=requestAnimationFrame(()=>{raf=0;drawPins()})}
function drawPins(){
 const layer=EL('.mdr-pins');if(!layer)return;
 layer.replaceChildren();if(!enabled||mode!=='browse'||draft)return;
 activeNotes().forEach((n,i)=>{
  const r=locate(n);if(!r||r.x+r.w<0||r.y+r.h<0||r.x>innerWidth||r.y>innerHeight)return;
  const b=document.createElement('div');b.className='mdr-rect saved'+(n.id===selected?' focused':'')+(n.resolved?' resolved':'');
  drawBox(b,r);const pin=document.createElement('button');pin.className='mdr-pin';pin.type='button';pin.dataset.note=n.id;pin.title='Góp ý '+(i+1)+': '+lim(n.text,80);pin.setAttribute('aria-label',pin.title);pin.textContent=n.resolved?'✓':String(i+1);b.append(pin);layer.append(b);
 });
}
function modeSet(m){
 mode=m;document.body.classList.toggle('mdr-selecting',m!=='browse');drag=null;
 EL('.mdr-drawing').hidden=true;EL('.mdr-instruction').hidden=m==='browse';
 EL('.mdr-instruction').textContent=m==='region'?'Kéo chuột để khoanh vùng cần sửa · Esc để hủy':'Bấm vào thành phần cần sửa · Esc để hủy';
 root.querySelectorAll('[data-mode]').forEach(b=>b.dataset.on=String(b.dataset.mode===m));
 if(m!=='browse'){panelOpen=false;renderPanel()}schedule();
}
function renderToolbar(){
 EL('.mdr-count').textContent=String(pending().length);
 EL('.mdr-list-count').textContent=String(pending().length);
}
function renderPanel(){
 const p=EL('.mdr-panel');p.hidden=!enabled||!panelOpen;
 if(!panelOpen)return;
 const list=filter==='open'?pending():activeNotes();
 EL('.mdr-list').innerHTML=list.length?list.map(n=>{
  const i=activeNotes().findIndex(x=>x.id===n.id)+1,here=current(n);
  return `<article class="mdr-note" data-selected="${selected===n.id}"><div class="mdr-row mdr-between"><span class="mdr-tag ${n.resolved?'mdr-done':''}">#${i} · ${E(n.type)}</span><span class="mdr-sub">${n.resolved?'Đã xử lý':'Chờ sửa'}</span></div><div class="mdr-sub">${E(n.route.label)}${n.route.view?' · '+E(n.route.view):''}${here?' · Trang này':''}</div><p>${E(n.text)}</p><div class="mdr-row"><button data-act="locate" data-id="${E(n.id)}">Xem vị trí</button><button data-act="edit" data-id="${E(n.id)}">Sửa</button><button data-act="resolve" data-id="${E(n.id)}">${n.resolved?'Mở lại':'Đã sửa'}</button><button data-act="delete" data-id="${E(n.id)}" aria-label="Xóa góp ý">Xóa</button></div></article>`;
 }).join(''):'<div class="mdr-empty">Chưa có góp ý nào trong danh sách này.</div>';
 EL('.mdr-status').textContent=status||'Góp ý chỉ hiển thị khi bạn bật chế độ review.';
 root.querySelectorAll('[data-filter]').forEach(b=>b.dataset.on=String(b.dataset.filter===filter));schedule();
}
function closeForm(){draft=null;EL('.mdr-formwrap').hidden=true;EL('.mdr-drawing').hidden=true;modeSet('browse');renderPanel()}
function form(n,r){
 draft=n;modeSet('browse');
 EL('.mdr-formwrap').hidden=false;EL('.mdr-form').innerHTML=`<div class="mdr-row mdr-between"><h2>${n.id?'Sửa góp ý':'Thêm góp ý'}</h2><button type="button" data-act="cancel">×</button></div><p class="mdr-sub">${E(n.route.label)} · ${E(n.anchor.label||n.anchor.selector)}</p><form class="mdr-editor"><label>Yêu cầu<select name="type">${TYPES.map(t=>'<option '+(t===n.type?'selected':'')+'>'+E(t)+'</option>').join('')}</select></label><label>Ghi chú<textarea name="text" maxlength="1600" placeholder="VD: Bỏ phần này, đưa thanh tiến độ lên trên… " required>${E(n.text||'')}</textarea></label><p class="mdr-error" role="alert"></p><div class="mdr-row mdr-between"><button type="button" data-act="cancel">Hủy</button><button type="submit" class="mdr-primary">Lưu góp ý</button></div></form>`;
 const editor=EL('.mdr-editor');editor.onsubmit=e=>{e.preventDefault();const text=editor.elements.text.value.trim();if(!text){EL('.mdr-error').textContent='Bạn cần viết nội dung góp ý.';return}
  if(!n.id&&activeNotes().length>=150){EL('.mdr-error').textContent='Đã có 150 góp ý. Hãy xuất và xóa bớt trước khi thêm.';return}
  const time=now(),v={...n,id:n.id||id(),type:editor.elements.type.value,text,createdAt:n.createdAt||time,updatedAt:time,resolved:!!n.resolved};
  notes=merge(notes,[v]);persist();selected=v.id;panelOpen=true;closeForm();renderToolbar();renderPanel()};
 if(r){const box=EL('.mdr-drawing');box.hidden=false;drawBox(box,r)}editor.elements.text.focus();
}
function pointerDown(e){
 if(!enabled||mode==='browse'||root.contains(e.target)||e.button!==0)return;
 e.preventDefault();e.stopImmediatePropagation();
 const p={x:e.clientX,y:e.clientY};
 if(mode==='element'){
  const el=targetAt(p.x,p.y),r=rectOf(el);blockClick=true;setTimeout(()=>blockClick=false,300);
  form({route:route(),anchor:makeAnchor(r,[el]),type:TYPES[0],text:''},r);return;
 }
 drag={p,last:p,first:targetAt(p.x,p.y),pointer:e.pointerId};const box=EL('.mdr-drawing');box.hidden=false;drawBox(box,{x:p.x,y:p.y,w:2,h:2});
}
function pointerMove(e){
 if(!enabled||mode==='browse'||root.contains(e.target)&&!drag)return;
 const p={x:e.clientX,y:e.clientY},box=EL('.mdr-drawing');
 if(drag){e.preventDefault();e.stopImmediatePropagation();drag.last=p;box.hidden=false;drawBox(box,normalize(drag.p,p));return}
 if(mode==='element'){const el=targetAt(p.x,p.y);box.hidden=false;drawBox(box,rectOf(el))}
}
function pointerUp(e){
 if(!drag||mode!=='region'||e.pointerId!==drag.pointer)return;
 e.preventDefault();e.stopImmediatePropagation();
 const d=drag,p={x:e.clientX,y:e.clientY},r=normalize(d.p,p);drag=null;
 if(r.w<8||r.h<8){EL('.mdr-drawing').hidden=true;return}
 blockClick=true;setTimeout(()=>blockClick=false,300);
 const last=targetAt(p.x,p.y),mid=targetAt(r.x+r.w/2,r.y+r.h/2);
 form({route:route(),anchor:makeAnchor(r,[d.first,last,mid]),type:TYPES[0],text:''},r);
}
function interceptClick(e){
 if(blockClick&&!root.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();blockClick=false}
 else if(enabled&&mode!=='browse'&&!root.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}
}
function getExport(){
 return {format:'mossy-design-review-v1',exportedAt:new Date().toISOString(),feedback:activeNotes().map((n,i)=>({number:i+1,...n}))};
}
function report(){
 const rows=getExport().feedback;
 return 'MOSSY – GÓP Ý GIAO DIỆN\n'+rows.length+' góp ý · '+new Date().toLocaleString('vi-VN')+'\n\n'+rows.map(n=>'#'+n.number+' ['+(n.resolved?'ĐÃ SỬA':'CHỜ SỬA')+'] '+n.type+'\nTrang: '+n.route.label+' '+n.route.hash+' '+n.route.view+'\nKhu vực: '+n.anchor.label+'\nSelector: '+n.anchor.selector+'\nVị trí: '+JSON.stringify(n.anchor.rect)+' · màn hình '+n.anchor.viewport.w+'×'+n.anchor.viewport.h+'\nGóp ý: '+n.text).join('\n\n');
}
function download(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(getExport(),null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='mossy-design-review-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function copy(){
 const text=report();try{await navigator.clipboard.writeText(text);status='Đã sao chép. Dán nội dung vào ChatGPT để gửi yêu cầu sửa.'}
 catch(e){const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;left:-10000px;top:0';root.append(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();status=ok?'Đã sao chép. Dán vào ChatGPT.':'Không sao chép được. Hãy chọn Tải JSON.'}renderPanel();
}
function reveal(n){
 if(!current(n)){if(n.route.path===location.pathname&&n.route.hash!==location.hash){
  location.hash=n.route.hash;status='Đã chuyển tab. Nếu cần, chọn đúng mục '+(n.route.view||'')+' rồi bấm Xem vị trí lại.';renderPanel();
 }else{status='Mở đúng trang/tab: '+n.route.label+' · '+n.route.view+' rồi bấm Xem vị trí.';renderPanel()}return}
 const r=locate(n);if(!r){status='Vị trí cũ không còn khớp giao diện. Xem nội dung góp ý để chỉnh sửa.';renderPanel();return}
 selected=n.id;window.scrollBy({top:r.y-innerHeight*.35,behavior:'smooth'});status='Đang hiển thị vị trí góp ý.';renderPanel();schedule();
}
function onClick(e){
 const pin=e.target.closest('[data-note]');if(pin){selected=pin.dataset.note;panelOpen=true;filter='all';renderPanel();return}
 const b=e.target.closest('[data-act],[data-mode],[data-filter]');if(!b)return;
 if(b.dataset.mode){modeSet(b.dataset.mode);return}
 if(b.dataset.filter){filter=b.dataset.filter;renderPanel();return}
 const a=b.dataset.act,n=notes.find(x=>x.id===b.dataset.id);
 if(a==='start'){enabled=true;EL('.mdr-launch').hidden=true;EL('.mdr-toolbar').hidden=false;panelOpen=false;modeSet('browse');renderToolbar();renderPanel();schedule()}
 else if(a==='exit'){enabled=false;draft=null;panelOpen=false;modeSet('browse');EL('.mdr-launch').hidden=false;EL('.mdr-toolbar').hidden=true;EL('.mdr-formwrap').hidden=true;EL('.mdr-pins').replaceChildren();renderPanel()}
 else if(a==='list'){panelOpen=!panelOpen;modeSet('browse');renderPanel()}
 else if(a==='closepanel'){panelOpen=false;renderPanel()}
 else if(a==='cancel'){closeForm()}
 else if(a==='copy'){copy()}
 else if(a==='download'){download()}
 else if(n&&a==='locate'){reveal(n)}
 else if(n&&a==='edit'){form(n,locate(n))}
 else if(n&&a==='resolve'){notes=merge(notes,[{...n,resolved:!n.resolved,updatedAt:now()}]);persist();renderToolbar();renderPanel()}
 else if(n&&a==='delete'){if(confirm('Xóa góp ý này?')){notes=merge(notes,[{...n,deleted:true,updatedAt:now()}]);persist();renderToolbar();renderPanel()}}
}
function keyDown(e){if(!enabled||e.key!=='Escape')return;if(draft){closeForm();e.stopPropagation();return}if(mode!=='browse'){modeSet('browse');e.stopPropagation();return}if(panelOpen){panelOpen=false;renderPanel()}}
function unmount(){
 if(!root)return;
 root.remove();root=null;document.body.classList.remove('mdr-selecting');document.removeEventListener('pointerdown',pointerDown,true);document.removeEventListener('pointermove',pointerMove,true);document.removeEventListener('pointerup',pointerUp,true);document.removeEventListener('click',interceptClick,true);document.removeEventListener('keydown',keyDown,true);window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,true);window.removeEventListener('hashchange',schedule);observer?.disconnect();if(raf)cancelAnimationFrame(raf);raf=0;api=null;notes=[];enabled=false;draft=null;drag=null;panelOpen=false;mode='browse';selected=null;filter='open';status='';
}
function mount(o){
 unmount();if(!validAccount(o))return;api=o;let local=[];try{local=JSON.parse(localStorage.getItem(KEY+o.uid)||'[]')}catch(e){}let cloud=[];try{cloud=o.load()||[]}catch(e){}notes=merge(cloud,local);css();
 root=document.createElement('div');root.id='mdr';root.setAttribute('aria-label','Chế độ góp ý giao diện riêng của giáo viên');root.innerHTML=`<button class="mdr-launch" type="button" data-act="start">✎ Góp ý giao diện <span class="mdr-count mdr-counter">0</span></button><div class="mdr-toolbar" hidden><span class="mdr-brand">Góp ý giao diện</span><button data-mode="browse" type="button">Duyệt web</button><button data-mode="element" type="button">Chọn thành phần</button><button data-mode="region" type="button">Khoanh vùng</button><button data-act="list" type="button">Góp ý <span class="mdr-list-count mdr-counter">0</span></button><button data-act="exit" type="button">Thoát</button></div><div class="mdr-instruction" hidden></div><div class="mdr-pins"></div><div class="mdr-rect mdr-drawing" hidden></div><aside class="mdr-panel" hidden><header><h2>Góp ý giao diện</h2><button data-act="closepanel" type="button">Đóng</button></header><div class="mdr-row" style="padding:10px 15px 0"><button data-filter="open">Chờ sửa</button><button data-filter="all">Tất cả</button></div><section class="mdr-list"></section><footer><div class="mdr-row"><button data-act="copy" type="button" class="mdr-primary">Sao chép gửi ChatGPT</button><button data-act="download" type="button">Tải JSON</button></div><p class="mdr-status" role="status" style="margin:0"></p></footer></aside><div class="mdr-formwrap" hidden><div class="mdr-shade"></div><div class="mdr-form" role="dialog" aria-modal="true" aria-label="Ghi chú giao diện"></div></div>`;
 document.body.append(root);root.addEventListener('click',onClick);renderToolbar();
 document.addEventListener('pointerdown',pointerDown,true);document.addEventListener('pointermove',pointerMove,true);document.addEventListener('pointerup',pointerUp,true);document.addEventListener('click',interceptClick,true);document.addEventListener('keydown',keyDown,true);
 window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,true);window.addEventListener('hashchange',schedule);
 observer=new MutationObserver(m=>{if(m.some(x=>!root.contains(x.target)))schedule()});observer.observe(document.getElementById('app')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-selected','aria-current']});
}
window.MossyReview={mount,unmount};
})();
