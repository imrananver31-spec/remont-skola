(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const menu=$('.menu-button'),nav=$('#nav');
 if(menu&&nav){
  const close=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню')};
  menu.addEventListener('click',()=>{if(nav.classList.contains('open'))close();else{nav.classList.add('open');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Закрыть меню')}});
  $$('a',nav).forEach(a=>a.addEventListener('click',close));
  document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  if('matchMedia'in window)matchMedia('(min-width:851px)').addEventListener('change',close);
 }
 $$('.comparison').forEach(box=>{
  const input=$('input',box), buttons=$$('[data-split]',box.parentElement),labels=$$('.compare-label',box);
  function update(){const n=Number(input.value);box.style.setProperty('--split',n+'%');const handle=$('.comparison-line>span',box);if(handle)handle.style.left=n<5?'23px':n>95?'-23px':'50%';input.setAttribute('aria-valuetext',n===100?'До ремонта':n===0?'После ремонта':'До ремонта '+n+'%, после '+(100-n)+'%');labels[0].hidden=n<12;labels[1].hidden=n>88;buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.split)===n)))}
  input.addEventListener('input',update);buttons.forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.split;update()}));update();
 });
 const select=$('#service-select'),out=$('#estimate-price'),detail=$('#estimate-detail'),copy=$('#copy-request'),status=$('#copy-status');
 if(select&&out&&detail){
  const notes={crack:'Обычная трещина. Точный расчёт после осмотра.',long:'Длинная или сложная трещина. Стоимость после осмотра.',chip:'Локальный скол на стекле. Точный расчёт после осмотра.',replacement:'Итоговая сумма зависит от выбранного стекла и автомобиля.',sale:'Уточните марку, модель и год выпуска автомобиля.'};
  const fromUrl=new URLSearchParams(location.search).get('service');
  if([...select.options].some(o=>o.value===fromUrl))select.value=fromUrl;
  function update(){out.textContent=select.selectedOptions[0].dataset.price;detail.textContent=notes[select.value]||'';if(status)status.textContent=''}
  select.addEventListener('change',update);update();
  if(copy)copy.addEventListener('click',async()=>{
   const value='Здравствуйте! Хочу уточнить стоимость услуги: '+select.selectedOptions[0].textContent+'. Автомобиль: ____. Прикреплю фото.';
   try{await navigator.clipboard.writeText(value);status.textContent='Текст скопирован. Вставьте его в MAX.'}
   catch{status.textContent='Скопируйте текст: '+value}
  });
 }
 const viewer=$('#viewer'),links=$$('[data-photo]');
 if(viewer&&typeof viewer.showModal==='function'&&links.length){
  const image=$('img',viewer),caption=$('p',viewer);let index=0,launcher=null;
  function show(n){index=(n+links.length)%links.length;const link=links[index];image.src=link.href;image.alt=$('img',link).alt;caption.textContent=image.alt}
  links.forEach((a,i)=>a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();launcher=a;show(i);viewer.showModal()}));
  $('[data-prev]',viewer).addEventListener('click',()=>show(index-1));$('[data-next]',viewer).addEventListener('click',()=>show(index+1));
  viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1))}});
  $('.viewer-close',viewer).addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});viewer.addEventListener('close',()=>{if(launcher)launcher.focus({preventScroll:true})});
 }
 const dialog=$('#video'),video=dialog&&$('video',dialog);
 if(dialog&&video&&typeof dialog.showModal==='function'){
  let launcher=null;
  $$('[data-video]').forEach(a=>a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();launcher=a;if(video.src!==a.href)video.src=a.href;dialog.showModal();video.play().catch(()=>{})}));
  $('.viewer-close',dialog).addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{video.pause();if(launcher)launcher.focus({preventScroll:true})});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
 }
 // Prepare only elements that are genuinely below the screen. No fades
 // on already visible content, no animated hit areas or overlay layers.
 if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const textTargets=$$([
   '.section-heading','.service-card > div','.secondary-services > a > div','.process-grid article > h3',
   '.process-grid article > p','.material-card > div:last-child',
   '.result-copy > h3','.result-copy > p','.article-grid article > h2'
  ].join(','));
  const pictureTargets=$$([
   '.process-grid .photo-link img','.photo-grid .photo-link img'
  ].join(','));
  const cropTargets=$$('.service-card > img,.material-photo img');
  const pending=new Set();
  const io=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(entry.isIntersecting)reveal(entry.target);
   });
  },{rootMargin:'0px 0px -24px 0px',threshold:.08});
  function reveal(el){
   if(!pending.delete(el))return;
   io.unobserve(el);
   el.classList.remove('motion-pending');
  }
  function prepare(el,kind){
   const rect=el.getBoundingClientRect();
   if(rect.top<window.innerHeight+8||!rect.width||!rect.height)return;
   el.classList.add('motion-'+kind,'motion-pending');
   pending.add(el);
   io.observe(el);
  }
  textTargets.forEach(el=>prepare(el,'text'));
  pictureTargets.forEach(el=>prepare(el,'image'));
  cropTargets.forEach(el=>prepare(el,'crop'));
  // Anchor navigation and keyboard focus must never wait for an effect.
  function revealInside(container){
   if(!container)return;
   pending.forEach(el=>{if(container.contains(el)||el.contains(container))reveal(el)});
  }
  document.addEventListener('focusin',event=>revealInside(event.target),true);
  window.addEventListener('hashchange',()=>{
   let id;
   try{id=decodeURIComponent(location.hash.slice(1))}catch{return}
   revealInside(document.getElementById(id));
  });
  const disable=()=>{if(media.matches)pending.forEach(reveal)};
  if(media.addEventListener)media.addEventListener('change',disable);
  else if(media.addListener)media.addListener(disable);
 }
})();
