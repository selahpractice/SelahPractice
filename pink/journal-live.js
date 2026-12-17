'use strict';
(() => {
 const feed=document.getElementById('journal-feed'),latest=document.getElementById('journal-latest');
 if(!feed&&!latest)return;
 const element=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
 const dateLabel=d=>new Intl.DateTimeFormat('en-CA',{dateStyle:'long',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'));
 const monthLabel=m=>new Intl.DateTimeFormat('en-CA',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(m+'-01T00:00:00Z'));
 const valid=e=>e&&/^[a-z0-9-]+$/.test(e.slug)&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&!Number.isNaN(Date.parse(e.date))&&new Date(e.date).toISOString().slice(0,10)===e.date&&typeof e.title==='string'&&typeof e.body==='string'&&typeof e.kind==='string';
 const today=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Winnipeg'}).formatToParts(new Date()).reduce((a,p)=>(a[p.type]=p.value,a),{});
 const cutoff=today.year+'-'+today.month+'-'+today.day;
 function card(e,short=false){const a=element('article','','journal-entry');a.id='entry-'+e.slug;const meta=element('p',dateLabel(e.date)+' · '+e.kind,'meta');a.append(meta);const h=element('h3',e.title);a.append(h);if(e.excerpt)a.append(element('p',e.excerpt,'entry-excerpt'));if(short){const link=element('a','Read entry','textlink');link.href='selah-journal.html#entry-'+e.slug;a.append(link);return a}const det=element('details');det.append(element('summary','Read the full piece'));const body=element('div','','entry-body');body.textContent=e.body;det.append(body);a.append(det);const permalink=element('a','Link to this entry','textlink');permalink.href='#entry-'+e.slug;a.append(permalink);return a}
 function reveal(){const id=location.hash.slice(1);if(!id.startsWith('entry-'))return;const target=document.getElementById(id);if(target){target.querySelector('details').open=true;target.scrollIntoView({block:'start'})}}
 fetch('journal-entries.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Feed unavailable');return r.json()}).then(raw=>{
 if(!Array.isArray(raw))throw Error('Invalid feed');const entries=raw.filter(valid).filter(e=>e.date<=cutoff).sort((a,b)=>b.date.localeCompare(a.date)||b.slug.localeCompare(a.slug));
 if(latest){if(entries.length)entries.slice(0,3).forEach(e=>latest.append(card(e,true)));else latest.append(element('p','The dated journal is open for new writing. Earlier essays and series remain in the archive.'))}
 if(!feed)return;
 const month=document.getElementById('journal-month'),kind=document.getElementById('journal-kind');
 for(const m of [...new Set(entries.map(e=>e.date.slice(0,7)))]){const opt=element('option',monthLabel(m));opt.value=m;month.append(opt)}
 function paint(){feed.replaceChildren();const filtered=entries.filter(e=>(!month.value||e.date.startsWith(month.value))&&(!kind.value||e.kind===kind.value));if(!filtered.length){feed.append(element('p',entries.length?'No entries match these filters.':'New dated entries will appear here as they are published. In the meantime, the earlier writing and collections are below.'));return}let last='';for(const e of filtered){const m=e.date.slice(0,7);if(m!==last){feed.append(element('h3',monthLabel(m),'journal-month-heading'));last=m}feed.append(card(e))}reveal()}
 month.onchange=kind.onchange=paint;paint();window.addEventListener('hashchange',reveal);
 }).catch(()=>{for(const el of [feed,latest].filter(Boolean))el.textContent='The dated journal could not load. Earlier writing remains available in the archive.'});
})();