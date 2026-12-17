'use strict';
const one=(selector,root=document)=>root.querySelector(selector);
const many=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const entry=key=>catalogue.find(v=>v.key===key);
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const normal=value=>value.normalize('NFKD').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9\u1200-\u137f]+/g,' ').trim();
const labels={body:'Body & stress',self:'Your inner life',faith:'Faith & meaning',relationships:'Relationships'};
const formats={guides:'Guides',practices:'Practices',articles:'Articles',letters:'Letters',arts:'The Arts',more:'Books & more'};
const alphabet=Object.fromEntries(catalogue.map(a=>[a.key,normal([a.title,a.full,a.category,a.desc,a.label,a.tags,a.pic==='bloom'?'kintsugi gold':'',a.key==='poetry'?'ያለ ልፋት ዋጋ':'',a.key==='guide-regulate'?'regulation regulating anxiety grounding':'',a.key==='guide-met'?'listening presence attunement':'',a.key==='guide-sleep'?'insomnia waking':'',a.key==='wonder'?'endurance burnout':'',a.key==='healer'?'burnout compassion fatigue':'',a.key==='identity'?'peniel eshetu penny chronic illness adhd':'',a.key==='recovery'?'addiction recovery relapse prevention':'',a.key==='guide-boundaries'?'boundary':'',a.topics.map(t=>labels[t]).join(' ')].join(' '))]));
function match(list,query) {
 const terms=normal(query).split(' ').filter(Boolean);
 if(!terms.length) return list;
 const rank=a=>terms.reduce((total,term)=>total+(normal(a.title).includes(term)?10:normal(a.desc).includes(term)?4:1),0);
 return list.filter(a=>terms.every(term=>alphabet[a.key].includes(term))).sort((a,b)=>rank(b)-rank(a));
}
function itemHTML(a,compact=false) {
 const badge=a.group?a.label:({Guides:'Guide',Practices:'Practice'}[a.category]||a.category);
 const info=[badge,a.outside || a.time || (a.pdf?'PDF':'')].filter(Boolean);
 return '<a class="'+(compact?'match':'result')+'" href="'+escapeText(a.url)+'" '+(a.outside||a.url.endsWith('.pdf')?'target="_blank" rel="noopener noreferrer"':'')+'><div class="art"><img src="'+a.image+'" loading="lazy" alt=""></div><div class="result-copy"><div class="meta">'+info.map(escapeText).join(' <span>·</span> ')+'</div><h2>'+escapeText(a.title)+'</h2>'+(compact?'':'<p>'+escapeText(a.desc)+'</p>')+'</div></a>';
}
const menu=one('.menu');
function toggleMenu(open) {
 menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'Close menu':'Open menu');
 one('#nav').classList.toggle('open',open);
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){toggleMenu(false);menu.focus()}
});
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggleMenu(false)});
window.addEventListener('pageshow',()=>toggleMenu(false));
const modal=one('#modal'),body=one('#dialog-body');
function showDialog(markup,focus='#dialog-title') {
 toggleMenu(false);
 body.innerHTML=markup;
 if(!modal.open) modal.showModal();
 modal.scrollTop=0;
 one(focus,body).focus({preventScroll:true});
}
modal.addEventListener('click',e=>{if(e.target===modal){
 const r=modal.getBoundingClientRect();
 if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)modal.close();
}});
one('.dismiss').onclick=()=>modal.close();
modal.addEventListener('close',()=>body.replaceChildren());
const routes={
 body:{
  practical:['guide-regulate','guide-sleep','pause'],
  personal:['biology','holding','identity'],
  spiritual:['sleep','worship','still']},
 self:{
  practical:['feeling','voice','plan'],
  personal:['wonder','strength','gentle'],
  spiritual:['gold','yet','enough']},
 faith:{
  practical:['still','guide-met','checkup'],
  personal:['silent','worship','jacob'],
  spiritual:['stop','seen','shepherd']},
 relationships:{
  practical:['guide-boundaries','guide-met','guide-rooted'],
  personal:['healer','wonder','gentle'],
  spiritual:['guide-met','seen','enough']}
};
const styles={practical:'Something I can try',personal:'An essay to sit with',spiritual:'A reflection rooted in faith'};
function choiceList(items,selected) {
 return '<div class="choices">'+Object.entries(items).map(([value,text])=>'<button data-choice="'+value+'" '+(selected===value?'aria-pressed="true"':'')+'>'+escapeText(text)+'</button>').join('')+'</div>';
}
function step(topic='',style='',previous='') {
 const stage=style?3:topic?2:1;
 const title=['What would you like to explore?','What would feel helpful today?','A place to begin'][stage-1];
 let html='<div class="guided"><div class="eyebrow">Guided exploration'+(stage<3?' &nbsp; · &nbsp; '+stage+' of 2':'')+'</div><h2 id="dialog-title" tabindex="-1">'+title+'</h2>';
 if(!topic){
  html+='<p>Choose what’s on your mind. You can always come back to the others.</p>'+choiceList(labels,previous)+'<p class="hint">Your choices stay in this window.</p>';
 }else if(!style){
  html+='<p>'+escapeText(labels[topic])+'</p>'+choiceList(styles,previous);
 }else{
  const list=routes[topic][style].map(entry);
  html+='<p>'+escapeText(labels[topic])+' · '+escapeText(styles[style])+'</p><div class="suggestions">'+list.map(a=>itemHTML(a,true)).join('')+'</div><a class="textlink" href="selah-resources.html?topic='+topic+'">Browse this topic</a>';
 }
 if(topic)html+='<div class="step-nav"><button class="textlink" data-back>Back</button>'+(style?'<button class="textlink" data-again>Start over</button>':'')+'</div>';
 showDialog(html+'</div>');
 many('[data-choice]',body).forEach(button=>button.onclick=()=>topic?step(topic,button.dataset.choice):step(button.dataset.choice));
 if(topic)one('[data-back]',body).onclick=()=>style?step(topic,'',style):step('','',topic);
 if(style)one('[data-again]',body).onclick=()=>step();
}
many('[data-guide]').forEach(button=>button.onclick=()=>step());
function searchDialog(){
 showDialog('<div class="site-search"><h2 id="dialog-title">Search Selah</h2><form action="selah-resources.html" role="search"><label class="query"><input name="q" type="search" autocomplete="off" aria-label="Search Selah" id="find" placeholder="Try sleep, boundaries or prayer"></label></form><div class="hint" role="status"></div><div id="hits"></div><a id="fullsearch" class="textlink">Browse the library</a></div>','#find');
 const field=one('#find'), all=one('#fullsearch');
 function update(){
  const q=field.value.trim();
  const matches=q?match(catalogue,q):['wonder','guide-boundaries','stop'].map(entry);
  one('.site-search .hint').textContent=q?(matches.length?matches.length+(matches.length===1?' result':' results'):'No results yet. Try a shorter phrase or another topic.'):'Suggested reading';
  one('#hits').innerHTML=matches.slice(0,4).map(a=>itemHTML(a,true)).join('');
  all.href='selah-resources.html'+(q&&matches.length?'?q='+encodeURIComponent(q):'');
  all.textContent=q&&matches.length?'View all results':'Browse the library';
 }
 field.oninput=update;update();
}
one('[data-search]').onclick=searchDialog;
const directory=one('.directory');
if(directory){
 const journal=directory.dataset.mode==='journal';
 const key=journal?'collection':'format';
 const results=one('#results'),field=one('#query'),topic=one('#topic'),count=one('#count'),buttons=many('[data-filter]'),reset=one('#reset'),more=one('#more');
 const u=new URL(location.href);
 let chosen=buttons.some(b=>b.dataset.filter===u.searchParams.get(key))?u.searchParams.get(key):'all';
 field.value=u.searchParams.get('q')||'';
 topic.value=Object.hasOwn(labels,u.searchParams.get('topic'))?u.searchParams.get('topic'):'';
 let limit=Math.min(catalogue.length,Math.max(9,Number(u.searchParams.get('show'))||9));
 const source=journal?catalogue.filter(a=>a.group):catalogue;
 const originalOrder=['wonder','biology','holding','wastes','strength','gentle','dark','wait','first','valley','source','jacob','worship','trust','selah','silent','identity','healer','welcome','stop','seen','shepherd','cast','sleep','yet','gold','enough'];
 const featured=['wonder','silent','gold','biology','wait','identity','worship','gentle','trust'];
 function refresh(expand=false){
  const q=field.value.trim();
  const filtered=source.filter(a=>(chosen==='all'||(journal?a.group===chosen:a.category===formats[chosen]))&&(!topic.value||a.topics.includes(topic.value)));
  if(journal){
   const seq=chosen==='all'?[...new Set([...featured,...originalOrder])]:originalOrder;
   filtered.sort((a,b)=>seq.indexOf(a.key)-seq.indexOf(b.key));
  }
  const list=match(filtered,q);
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===chosen)));
  const active=chosen!=='all'||q||topic.value;
  reset.hidden=!active;
  const n=list.length;
  count.textContent=(n>limit?'Showing '+limit+' of ':'')+n+(journal?(n===1?' piece':' pieces'):(n===1?' resource':' resources'));
  results.innerHTML=n?list.slice(0,limit).map(a=>itemHTML(a)).join(''):'<div class="empty"><h2>No matches this time.</h2><p>Try a different topic or clear your filters to see everything.</p><button class="btn outline">Clear all filters</button></div>';
  if(!n)one('button',results).onclick=clear;
  more.hidden=n<=limit;
  if(expand)results.children[limit-9]?.focus();
  const state=new URLSearchParams();
  if(chosen!=='all')state.set(key,chosen);
  if(topic.value)state.set('topic',topic.value);
  if(q)state.set('q',q);
  if(limit>9)state.set('show',limit);
  const url=location.pathname+(state.size?'?'+state:'');
  if(url!==location.pathname+location.search)history.replaceState(null,'',url);
 }
 function change(){limit=9;refresh()}
 function clear(){chosen='all';field.value='';topic.value='';change();field.focus({preventScroll:true})}
 reset.onclick=clear;field.oninput=change;topic.onchange=change;
 buttons.forEach(b=>b.onclick=()=>{chosen=b.dataset.filter;change()});
 more.onclick=()=>{limit+=9;refresh(true)};
 refresh();
}
many('.reader-deck').forEach(deck=>{
 const slides=many('section',deck),buttons=many('button[data-delta]',deck);
 let index=0;
 function paint(){
  slides.forEach((s,i)=>s.hidden=i!==index);
  one('.slidecontrols span',deck).textContent=(index+1)+' / '+slides.length;
  buttons[0].disabled=index===0;buttons[1].disabled=index===slides.length-1;
 }
 buttons.forEach(b=>b.onclick=()=>{index+=Number(b.dataset.delta);paint();if(b.disabled)buttons.find(x=>!x.disabled)?.focus({preventScroll:true})});
 paint();
});
