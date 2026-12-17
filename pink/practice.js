'use strict';
const current=one('[data-entry]')?.dataset.entry;
const sizeBox=t=>{t.style.height='auto';t.style.height=t.scrollHeight+4+'px'};
function sizeVisible(){many('textarea').filter(t=>t.offsetWidth).forEach(sizeBox)}
many('textarea').forEach(t=>t.oninput=()=>sizeBox(t));
document.fonts.ready.then(sizeVisible);
window.addEventListener('resize',sizeVisible);
many('.journal-note').forEach(e=>e.ontoggle=sizeVisible);
many('[data-case]').forEach(button=>button.onclick=()=>{
 many('[data-case]').forEach(b=>b.setAttribute('aria-pressed',b===button));
 many('[data-answer]').forEach(el=>el.hidden=el.dataset.answer!==button.dataset.case);
 const suffix=button.dataset.case==='0'?'':'-'+button.dataset.case;
 const src='cards/'+current+suffix+'.jpg';
 one('.print').href=src;one('.print img').src=src;
 const save=one('.pocket a[download]');save.href=src;save.download='Selah-'+current+suffix+'.jpg';
 sizeVisible();
});
many('.borrow').forEach(box=>{
 const text=one('textarea',box),status=one('[role=status]',box);
 text.addEventListener('input',()=>status.textContent='');
 one('[data-copy]',box).onclick=async()=>{
  try{await navigator.clipboard.writeText(text.value);status.textContent='Copied'}
  catch{ text.select();status.textContent='Text selected. Use Copy on your device.'}
 };
 one('[data-restore]',box).onclick=()=>{text.value=text.defaultValue;sizeBox(text);status.textContent='Example restored'};
});
many('[data-write]').forEach(b=>b.onclick=()=>{
 const pane=one('.reflection');
 pane.hidden=!pane.hidden;b.textContent=pane.hidden?'Write a reflection':'Hide reflection';
 if(!pane.hidden){sizeVisible();one('textarea',pane).focus()}
});
many('.jot').forEach(form=>{
 const inputs=many('textarea',form),status=one('[role=status]',form);
 one('[data-file]',form).onclick=()=>{
  const answers=inputs.filter(t=>t.value.trim()).map(t=>t.parentElement.firstChild.textContent+'\n'+t.value.trim());
  if(!answers.length){status.textContent='Write a line first to save your notes.';inputs[0].focus();return}
  const header=['Selah Practice',entry(current).title];
  if(form.closest('.reflection'))header.push(one('.pocket h2').textContent);
  if(one('[data-answer]'))header.push(one('[data-case][aria-pressed=true]').textContent,one('[data-answer]:not([hidden]) textarea').value);
  const url=URL.createObjectURL(new Blob([[...header,...answers].join('\n\n')],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='Selah-notes.txt';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  status.textContent='Check your downloads for Selah-notes.txt.';
 };
 one('[data-clear]',form).onclick=()=>{inputs.forEach(t=>t.value='');sizeVisible();status.textContent='Notes cleared.'};
 form.addEventListener('input',()=>status.textContent='');
});
if(one('#pause')){
 let duration=30,remaining=30,until,id;
 const play=one('#play'),clock=one('#clock'),end=one('#end');
 function display(){clock.textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')}
 function stop(){clearInterval(id);id=null}
 function reset(){stop();remaining=duration;display();play.textContent='Start';end.textContent=''}
 function tick(){
  remaining=Math.max(0,Math.ceil((until-Date.now())/1000));display();
  if(!remaining){stop();play.textContent='Start again';end.textContent='Your pause is complete. What is this feeling asking for?'}
 }
 one('#restart').onclick=reset;
 play.onclick=()=>{
  if(id){tick();if(remaining){stop();play.textContent='Resume'}return}
  if(!remaining)reset();
  until=Date.now()+remaining*1000;play.textContent='Pause';id=setInterval(tick,150);
 };
 many('[data-seconds]').forEach(b=>b.onclick=()=>{duration=Number(b.dataset.seconds);reset();many('[data-seconds]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
}
