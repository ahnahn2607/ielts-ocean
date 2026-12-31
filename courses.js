// Only the public catalogue lives here. Student content is loaded with the account's existing access.
window.MossyCourses=[];
window.courseCatalog=async function(keys={},sent={},active=()=>true){
 const list=[];
 for(const [track,cid] of [['g','hvui-96307129'],['u','hv11-21fa7793']]){
   let parts=[];try{parts=(await (await fetch('gt/'+cid+'/index.json')).json()).parts}catch{}
   for(let j=0;j<(track==='g'?15:14);j++){
     const id=track+(j+1),n=track==='g'?j+1:Math.floor(j/2)+7*(j%2),title=parts[n]?.t?.replace(/^.*?:\s*/,'')||'Buổi '+(j+1);
     const l={id,title,skills:track==='g'?'Lớp nhóm':j%2?'Listening & Speaking':'Reading & Writing',words:[],parts:[],goal:'',link:'giaotrinh.html#'+cid+'/'+n};
     const pack=sent[id];
     if(pack&&pack.id===id&&Array.isArray(pack.parts)&&Array.isArray(pack.words))Object.assign(l,{title:pack.title,skills:pack.skills,words:pack.words,parts:pack.parts,goal:pack.goal,sheet:pack.sheet});
     else if(keys[cid])l.read=async()=>{
       const res=await fetch('gt/'+cid+'/'+n+'.bin',{cache:'no-cache'});if(!res.ok)throw Error();
       const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),buf=bytes((await res.text()).trim());
       const key=await crypto.subtle.importKey('raw',bytes(keys[cid]),'AES-GCM',false,['decrypt']);
       const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12));
       const page=JSON.parse(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
       const doc=new DOMParser().parseFromString(page.h,'text/html');
       let hw=false;const parts=[],words=[];
       for(const h of doc.querySelectorAll('h1,h2,h3,h4,h5,p')){let s=h.textContent.trim();if(/^HOMEWORK/i.test(s))hw=true;
       if(/^Exercise \d+[:.]/i.test(s)||hw&&/^\d+\. .{1,95}\(\d+ min/i.test(s))parts.push([s,hw?1:0])}
       for(const table of doc.querySelectorAll('table')){const rows=[...table.rows].map(r=>[...r.cells].map(x=>x.textContent.trim()));if(/^(word|phrase)$/i.test(rows[0]?.[0])&&/^meaning$/i.test(rows[0]?.[1]))words.push(...rows.slice(1).filter(x=>x[0]&&x[1]))}
       Object.assign(l,{words:words.length>1?words:[],parts:parts.length?parts:[['Bài làm theo handout',0]],sheet:[...doc.querySelectorAll('h1,h2,h3,h4,p,li')].map(x=>x.textContent.trim()).join('\n'),read:null})
     };
     list.push(l)
   }
 }
 if(active())MossyCourses.splice(0,MossyCourses.length,...list)
};
