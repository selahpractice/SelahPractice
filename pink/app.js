'use strict';
const one=(selector,root=document)=>root.querySelector(selector);
const many=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const entry=key=>catalogue.find(v=>v.key===key);
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const normal=value=>value.normalize('NFKD').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9\u1200-\u137f]+/g,' ').trim();
const labels={body:'Body & stress',self:'Your inner life',faith:'Faith & meaning',relationships:'Relationships'};
const needLabels={"overwhelm":"When everything feels like too much","bodycare":"Living in a tired body","patterns":"Understanding why I react this way","connection":"Loving without losing myself","faithlife":"Faith in difficult seasons","aliveness":"Finding my way back to life","recoverylife":"Recovery, urges and starting again"};
const intentLabels={understand:"Understand what is happening",try:"Find something I can try",words:"Find words for what I need",company:"Feel less alone",listen:"Listen or experience something"};
const capacityLabels={brief:"A minute or two",few:"A few minutes",deep:"Something to explore slowly"};
const formats={guides:'Guides',practices:'Practices',articles:'Articles',letters:'Letters',arts:'The Arts',more:'Books & more'};
const alphabet=Object.fromEntries(catalogue.map(a=>[a.key,normal([a.title,a.full,a.category,a.subtitle,a.desc,a.label,a.tags,(a.needs||[]).map(n=>needLabels[n]).join(' '),a.pic==='bloom'?'kintsugi gold':'',a.key==='poetry'?'ያለ ልፋት ዋጋ':'',a.key==='guide-regulate'?'regulation regulating anxiety grounding':'',a.key==='guide-met'?'listening presence attunement':'',a.key==='guide-sleep'?'insomnia waking':'',a.key==='wonder'?'endurance burnout':'',a.key==='healer'?'burnout compassion fatigue':'',a.key==='identity'?'peniel eshetu penny chronic illness adhd':'',a.key==='recovery'?'addiction recovery relapse prevention':'',a.key==='guide-boundaries'?'boundary':'',a.topics.map(t=>labels[t]).join(' ')].join(' '))]));
function match(list,query) {
 const terms=normal(query).split(' ').filter(Boolean);
 if(!terms.length) return list;
 const rank=a=>terms.reduce((total,term)=>total+(normal(a.title).includes(term)?10:normal(a.desc).includes(term)?4:1),0);
 return list.filter(a=>terms.every(term=>alphabet[a.key].includes(term))).sort((a,b)=>rank(b)-rank(a));
}
function itemHTML(a,compact=false) {
 const badge=a.group?a.label:({Guides:'Guide',Practices:'Practice','The Arts':'Creative reflection'}[a.category]||a.category);
 const info=[badge,a.outside || a.time || (a.pdf?'PDF':'')].filter(Boolean);
 return '<a class="'+(compact?'match':'result')+'" href="'+escapeText(a.url)+'" '+(a.outside||a.url.endsWith('.pdf')?'target="_blank" rel="noopener noreferrer"':'')+'><div class="art"><img src="'+a.image+'" loading="lazy" alt=""></div><div class="result-copy"><div class="meta">'+info.map(escapeText).join(' <span>·</span> ')+'</div><h2>'+escapeText(a.title)+'</h2>'+(a.subtitle?'<p class="resource-subtitle">'+escapeText(a.subtitle)+'</p>':'')+'<p>'+escapeText(a.desc)+'</p>'+'</div></a>';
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
const situations={
 overwhelm:{label:"Everything feels like too much",line:"You can begin with what is happening, even if you do not have words for all of it.",choices:{"Racing thoughts or everything feels loud":["guide-regulate","pause","feeling"],"I have gone quiet or numb":["feeling","guide-regulate","pause"],"I might react before I can think":["plan","voice","feeling"]}},
 bodycare:{label:"My body needs care",line:"Your physical needs deserve attention, including when you have little energy to meet them.",choices:{"I am tired but cannot switch off":["guide-sleep","pause","sleep"],"I am hungry but nothing sounds good":["guide-nutrition","in","checkup"],"I am trying to understand stress and my body":["biology","holding","checkup"]}},
 patterns:{label:"I don't understand why I react this way",line:"There is room to explore your reactions without immediately judging them.",choices:{"I read into silence or try to keep the peace":["guide-rooted","voice","guide-boundaries"],"My inner critic will not stop":["voice","resist","guide-rooted"],"I do not know who I am outside survival":["wonder","alive-identity","strength"]}},
 connection:{label:"I need help with a relationship",line:"Connection can make room for your needs as well as someone else's.",choices:{"I said yes when I wanted to say no":["guide-boundaries","guide-rooted","plan"],"Someone I care about is hurting":["guide-met","seen","healer"],"I feel alone or afraid to ask for help":["guide-met","guide-rooted","wonder"]}},
 faithlife:{label:"My faith feels different lately",line:"There is room for questions, disappointment and honesty in your spiritual life.",choices:{"Prayer or worship feels distant":["still","worship","silent"],"I am waiting for something to change":["wait","yet","silent"],"I need space for disappointment":["silent","still","valley"]}},
 aliveness:{label:"I'm exhausted from always being strong",line:"There can be more to life than what you have learned to endure.",choices:{"I miss the person I used to be":["wonder","alive-identity","gentle"],"I want to feel something beautiful":["alive-beauty","alive-music","music","spoken"],"Hope itself feels exhausting":["alive-hope","rise","strength","story-deeply-discouraged"]}},
 recoverylife:{label:"I'm navigating an urge or setback",line:"This moment can be acknowledged without reducing your whole story to it.",choices:{"I want relief and need someone":["recovery","plan"],"I feel ashamed to reach out":["recovery","voice"],"I want to reconnect with my support plan":["recovery","plan"]}}
};
function choiceList(items,selected){return '<div class="choices">'+Object.entries(items).map(([value,label])=>'<button type="button" data-choice="'+escapeText(value)+'" '+(selected===value?'aria-pressed="true"':'')+'>'+escapeText(label)+'</button>').join('')+'</div>'}
function recommend(need,situation,intent,capacity){
 const direct=situations[need].choices[situation]||[];
 const pool=catalogue.filter(a=>!a.reviewOnly&&(direct.includes(a.key)||(a.needs||[]).includes(need)));
 const score=a=>(direct.includes(a.key)?28-direct.indexOf(a.key)*3:0)+(a.intent.includes(intent)?14:0)+(a.capacity===capacity?9:0)+(capacity==='brief'&&a.capacity==='deep'?-22:0);
 const matches=pool.filter(a=>a.intent.includes(intent)&&(capacity!=='brief'||a.capacity==='brief'));
 const ranked=(matches.length?matches:pool).sort((a,b)=>score(b)-score(a));
 if(need==='recoverylife'){const r=entry('recovery');return [r,...ranked.filter(a=>a.key!==r.key)].slice(0,capacity==='brief'?1:3)}
 return ranked.slice(0,capacity==='brief'?1:3);
}
function step(state={},stage=0){
 const {need,situation,intent,capacity}=state;
 const titles=["What feels closest to your experience?","What is happening today?","What would feel helpful?","How much room do you have?","A place to begin"];
 let html='<div class="guided"><div class="eyebrow">The Selah Check-In'+(stage<4?' · '+(stage+1)+' of 4':'')+'</div><h2 id="dialog-title" tabindex="-1">'+titles[stage]+'</h2>';
 if(stage===0) html+='<p>Choose the experience that sounds closest. You can change your mind at any point.</p>'+choiceList(Object.fromEntries(Object.entries(situations).map(([k,v])=>[k,v.label])),need);
 if(stage===1) html+='<p>'+escapeText(situations[need].line)+'</p>'+choiceList(Object.fromEntries(Object.keys(situations[need].choices).map(k=>[k,k])),situation);
 if(stage===2) html+=choiceList(intentLabels,intent);
 if(stage===3) html+=choiceList(capacityLabels,capacity);
 if(stage===4){
  const list=recommend(need,situation,intent,capacity);
  html+='<p>'+escapeText(situations[need].line)+'</p>';
  if(need==='recoverylife')html+='<p><strong>If you may be in immediate danger or at risk of overdose, seek emergency or in-person help now.</strong> This prototype is not treatment or crisis support.</p>';
  html+='<p class="hint">Based on the situation, kind of support and time you selected. You can skip any suggestion.</p><div class="suggestions">'+list.map((a,i)=>'<div><p class="eyebrow">'+(i===0?'Start here':'Explore further')+'</p>'+itemHTML(a,true)+'</div>').join('')+'</div><a class="textlink" href="selah-resources.html?need='+need+'">Browse this need</a>';
 }
 html+='<p class="hint">Educational navigation only. No diagnosis or score. Your choices stay in this window.</p><p><a class="textlink" href="https://selahpractice.ca/selah-crisis-checkin.html">Get urgent help</a></p>';
 if(stage>0)html+='<div class="step-nav"><button class="textlink" data-back>Back</button>'+(stage===4?'<button class="textlink" data-again>Start over</button>':'')+'</div>';
 showDialog(html+'</div>');
 const fields=['need','situation','intent','capacity'];
 many('[data-choice]',body).forEach(b=>b.onclick=()=>{const next={...state,[fields[stage]]:b.dataset.choice};if(stage===0)delete next.situation;step(next,stage+1)});
 if(stage>0)one('[data-back]',body).onclick=()=>step(state,stage-1);
 if(stage===4)one('[data-again]',body).onclick=()=>step();
}
many('[data-guide]').forEach(button=>button.onclick=()=>step());
function searchDialog(){
 showDialog('<div class="site-search"><h2 id="dialog-title">Search Selah</h2><form action="selah-resources.html" role="search"><label class="query"><input name="q" type="search" autocomplete="off" aria-label="Search Selah" id="find" placeholder="Try people pleasing, exhausted or prayer"></label></form><div class="hint" role="status"></div><div id="hits"></div><a id="fullsearch" class="textlink">Browse the library</a></div>','#find');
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
 const requestedNeed=u.searchParams.get('need'); const legacyTopic=u.searchParams.get('topic');
 topic.value=Object.hasOwn(needLabels,requestedNeed)?requestedNeed:(Object.hasOwn(labels,legacyTopic)?legacyTopic:'');
 if(legacyTopic&&!topic.value&&Object.hasOwn(labels,legacyTopic)){const opt=document.createElement('option');opt.value=legacyTopic;opt.textContent=labels[legacyTopic];topic.append(opt);topic.value=legacyTopic;}
 let limit=Math.min(catalogue.length,Math.max(9,Number(u.searchParams.get('show'))||9));
 const source=journal?catalogue.filter(a=>a.group):catalogue;
 const originalOrder=['wonder','biology','holding','wastes','strength','gentle','dark','wait','first','valley','source','jacob','worship','trust','selah','silent','identity','healer','welcome','stop','seen','shepherd','cast','sleep','yet','gold','enough'];
 const featured=['wonder','silent','gold','biology','wait','identity','worship','gentle','trust'];
 function refresh(expand=false){
  const q=field.value.trim();
  const filtered=source.filter(a=>(chosen==='all'||(journal?a.group===chosen:a.category===formats[chosen]))&&(!topic.value||(Object.hasOwn(needLabels,topic.value)?a.needs.includes(topic.value):a.topics.includes(topic.value))));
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
  if(topic.value)state.set(Object.hasOwn(needLabels,topic.value)?'need':'topic',topic.value);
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
