
const mobileNav=document.querySelector('.site-nav-mobile');
mobileNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{mobileNav.open=false}));
mobileNav.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobileNav.open){mobileNav.open=false;mobileNav.querySelector('summary').focus();}});
function setMat(button){
 const mat=button.querySelector('.photo-mat'),src=button.dataset.photo;
 if(mat&&/^\.\/[a-z0-9][a-z0-9._-]+\.webp$/i.test(src))mat.style.setProperty('--mat-image','url("'+src+'")');
}
const photoTiles=document.querySelectorAll('button[data-photo]');
if('IntersectionObserver' in window){
 const matteObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){setMat(entry.target);matteObserver.unobserve(entry.target);}
 }),{rootMargin:'160px'});
 photoTiles.forEach(tile=>matteObserver.observe(tile));
}else{photoTiles.forEach(setMat);}

if('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion:no-preference)').matches){
 const frameObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting&&entry.intersectionRatio>=.3){
   entry.target.classList.add('frame-in-view');
   frameObserver.unobserve(entry.target);
  }
 }),{threshold:.3});
 photoTiles.forEach(tile=>frameObserver.observe(tile));
}

const dialog=document.querySelector('dialog'),pic=dialog.querySelector('img'),label=dialog.querySelector('#foto-titolo'),
  title=dialog.querySelector('#opera-titolo'),counter=dialog.querySelector('#foto-contatore'),
  back=dialog.querySelector('#foto-prev'),next=dialog.querySelector('#foto-next');
let returnTo=null, frames=[], frame=0, touchX=null;
function paint(){
 const b=frames[frame];if(!b)return;
 pic.src=b.dataset.photo;pic.alt=b.querySelector('img').alt;label.textContent=b.dataset.caption;
 dialog.classList.toggle('rally-photo',b.dataset.tone==='rally');
 counter.textContent=frames.length>1 ? (frame+1)+' / '+frames.length : '';
 back.hidden=next.hidden=frames.length<2;
}
function step(n){if(dialog.open&&frames.length>1){frame=(frame+n+frames.length)%frames.length;paint()}}
function showWork(trigger,selected){
 const scope=trigger.closest('article')||trigger.closest('section')||trigger.parentElement;
 frames=[...scope.querySelectorAll('[data-photo]')]; if(!frames.length)return;
 frame=Math.max(0,frames.indexOf(selected));returnTo=trigger;
 title.textContent=scope.querySelector('h3,h2')?.textContent||'Fotografie';
 paint();dialog.showModal();
}
document.querySelectorAll('[data-photo],[data-view-series]').forEach(b=>b.addEventListener('click',()=>showWork(b,b.hasAttribute('data-photo')?b:null)));
dialog.querySelector('#foto-chiudi').onclick=()=>dialog.close();
back.onclick=()=>step(-1);next.onclick=()=>step(1);
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}});
pic.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX},{passive:true});
pic.addEventListener('touchend',e=>{if(touchX!==null){const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>48)step(dx<0?1:-1);touchX=null}},{passive:true});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>returnTo?.focus({preventScroll:true}));

document.querySelector('.request form')?.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.target);const rows=['BACKGROUNDSMANGA — Scheda progetto', ...[['Soggetto','soggetto'],['Misure','misure'],['Budget','budget'],['Dettagli','dettagli']].map(([label,key])=>label+': '+(d.get(key)||'—'))];const file=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=file;a.download='backgroundsmanga-progetto.txt';a.click();setTimeout(()=>URL.revokeObjectURL(file),2000);document.querySelector('#esito').textContent='Scheda scaricata. Nessun dato inviato.'});
document.querySelector('#ig-load')?.addEventListener('click', (e)=>{const box=document.querySelector('#ig-slot'), status=document.querySelector('#ig-status'); if(!box.firstChild){const frame=document.createElement('iframe');frame.title='Post e reel di BackgroundsManga su Instagram';frame.src='https://www.instagram.com/backgroundsmanga/embed/'; frame.referrerPolicy='strict-origin-when-cross-origin';box.append(frame);}box.hidden=!box.hidden; e.target.textContent=box.hidden?'Mostra i contenuti':'Nascondi i contenuti';e.target.setAttribute('aria-expanded',String(!box.hidden));status.textContent=box.hidden?'Anteprima nascosta.':'Se l’anteprima non si apre, usa il link al profilo.';});document.querySelector('#delta-reel-load')?.addEventListener('click',function(){const box=document.querySelector('#delta-reel');if(!box.firstChild){const frame=document.createElement('iframe');frame.title='Reel originale Delta Martini su Instagram';frame.src='https://www.instagram.com/reel/DdRjRvrojIE/embed/';frame.allow='fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';box.append(frame)}box.hidden=!box.hidden;this.textContent=box.hidden?'Guarda il reel della Delta':'Nascondi il reel';this.setAttribute('aria-expanded',String(!box.hidden))});
(() => {
 const booth=document.querySelector('.screening');if(!booth)return;const photo=booth.querySelector('img'),caption=booth.querySelector('#projection-caption'),counter=booth.querySelector('#projection-counter');
 const controls=[...booth.querySelectorAll('[data-project]')];let rev=0;
 controls.forEach((b,i)=>b.addEventListener('click',()=>{
  const token=++rev;if(b.getAttribute('aria-pressed')==='true')return;
  const pre=new Image();
  pre.onload=()=>{
   if(token!==rev)return;
   photo.src=b.dataset.image;photo.alt=b.dataset.alt;photo.width=pre.naturalWidth;photo.height=pre.naturalHeight;
   caption.querySelector('[data-preview-title]').textContent=b.dataset.title;caption.href=b.dataset.target;const zoom=photo.closest('[data-photo]');zoom.dataset.photo=b.dataset.image;zoom.dataset.caption=b.dataset.title;setMat(zoom);
   counter.textContent=String(i+1).padStart(2,'0')+' / '+String(controls.length).padStart(2,'0');
   controls.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   booth.dataset.shot=b.dataset.project;
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&photo.animate)photo.animate([{opacity:.25,transform:'scale(.985)'},{opacity:1,transform:'scale(1)'}],{duration:380,easing:'ease-out'});
  };
  pre.src=b.dataset.image;
 }));
})();
