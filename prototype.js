// Local prototype navigation only. No banking requests or bank application code.
const screen = document.body.dataset.screen;
const go = name => { location.href = `${name === 'home' ? 'index' : name}.html`; };
const exact = (text) => [...document.querySelectorAll('a,button,span,div,h3')].filter(el => el.textContent.trim() === text);
function routeText(text, page) {
  for (const el of exact(text)) {
    if ([...el.children].some(c => c.textContent.trim() === text)) continue;
    const target = el.closest('a,button,[role="button"]') || el;
    target.dataset.route = page;
    target.style.cursor = 'pointer';
    if (!target.matches('a,button')) { target.tabIndex = 0; target.setAttribute('role','button'); }
  }
}
for (const [label,page] of Object.entries({'Главный':'home','Выгода':'benefits','История':'history','Задания и награды':'tasks','Выберите категории':'cashback','+1 категория кэшбэка':'cashback','Готово':'benefits','К покупкам':'history'})) routeText(label,page);
// Keep the archived card template, progress indicators and Swiper behavior.
if (screen === 'benefits') {
  const track = document.querySelector('[data-test-id="gamification-carousel"] .swiper-wrapper');
  const [wheel, food, transport, balance] = track.children;
  const poison = food.cloneNode(true);
  food.classList.remove('swiper-slide-next');
  track.insertBefore(poison, food);
  const cards = [
    [wheel, 'task-wheel.html', 'До 3 000 ₽', 'в специальном барабане', 'За покупки на 20 000 ₽'],
    [poison, 'tasks.html?task=poison', '3%', 'кэшбэка на украшения Poison Drop', 'За оплату 3 поездок на такси от 700 ₽'],
    [food, 'tasks.html?task=food', '3%', 'кэшбэка на фастфуд', 'За оплату 3 поездок на такси от 700 ₽ каждая'],
    [transport, 'task-categories.html', '3%', 'кэшбэка на транспорт', 'За покупки в 5 категориях от 300 ₽'],
    [balance, 'task-balance.html', '2,5%', 'кэшбэка на развлечения', 'За 10 000 ₽ на текущих счетах 20 дней'],
  ];
  poison.querySelector('img').src = 'assets/6874e03872b8816ee5f9.webp';
  for (const [slide, destination, prize, subject, condition] of cards) {
    const card = slide.querySelector('[data-test-id="gamification-quest-card"]');
    slide.style.width = 'min(378.666667px, 100%)';
    card.querySelector('.eoehm').textContent = prize;
    card.querySelector('.Y3DfV').textContent = subject;
    card.querySelector('.GOT1r').textContent = condition;
    const art = card.querySelector('[role="button"]');
    art.removeAttribute('role');
    art.removeAttribute('tabindex');
    card.setAttribute('role','link');
    card.tabIndex = 0;
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => { location.href = destination; });
    card.addEventListener('keydown', event => { if (event.key === 'Enter') card.click(); });
  }
  function syncProgress() {
    const amount = shoppingState.started ? shoppingState.amount : 0;
    const progress = wheel.querySelector('[role="progressbar"]');
    progress.setAttribute('aria-valuenow', String(amount));
    progress.setAttribute('aria-valuemax', String(shoppingState.goal));
    progress.firstElementChild.style.transform = 'translateX(' + (100 * amount / shoppingState.goal - 100) + '%)';
    wheel.querySelector('.hk98H').textContent = amount ? shoppingState.currentLabel : '0 ₽';
  }
  syncProgress();
  window.addEventListener('pageshow', syncProgress);
}
for (const el of document.querySelectorAll('[data-test-id="backward-button-layout-root"],button[title="Назад"]')) el.dataset.back = 'true';
let selected = screen === 'cashback-selected';
for (const el of document.querySelectorAll('[data-test-id="category-cashback-free-item"]')) {
  el.addEventListener('click', () => {
    document.querySelectorAll('input[type="checkbox"]').forEach(c => { c.checked = false; });
    const input = el.querySelector('input'); if (input) input.checked = true;
    selected = true;
    const summary = document.querySelector('[data-test-id="summary-free-main"]');
    if (summary) for (const n of summary.querySelectorAll('*')) if (!n.children.length && /[01] из 1/.test(n.textContent)) n.textContent = '1 из 1';
    const submit = document.querySelector('[data-test-id="submit-button-choose-cashback"]');
    if (submit) submit.disabled = false;
  });
}
const submit = document.querySelector('[data-test-id="submit-button-choose-cashback"]');
if (submit) submit.addEventListener('click', () => { if (selected) go('cashback-done'); });
document.addEventListener('click', event => {
  const route = event.target.closest('[data-route]');
  if (route?.dataset.route) { event.preventDefault(); go(route.dataset.route); return; }
  if (event.target.closest('[data-back]')) { event.preventDefault(); go(screen.startsWith('task-') ? 'tasks' : 'benefits'); return; }
  const a = event.target.closest('a'); if (a) event.preventDefault();
});
document.addEventListener('keydown', e => { if (e.key==='Enter' && e.target.dataset.route) go(e.target.dataset.route); });
// A separate navigation page is available to the owner, without an overlay on test screens.
// Explicit navbar destinations also work when the icon is clicked.
for (const [suffix, page] of Object.entries({main:'home',marketplace:'benefits',history:'history'})) {
  const el = document.querySelector(`[data-test-id="mobile-footer-navbar-link-${suffix}"]`);
  if(el) { el.dataset.route=page; el.href=`${page==='home'?'index':page}.html`; }
}
routeText('Моя выгода', 'benefits');
if (screen === 'home') {
  const panel=document.querySelector('.RGWna');
  const handle=document.querySelector('.wzVlA > .ohvjj');
  const header=document.querySelector('[data-test-id="main-page-bottom-sheet-container-header"]');
  const scroller=document.querySelector('.D20jK');
  const products=document.querySelector('[data-test-id="products-view-main-wrapper"]');
  const collapsed=()=>Math.min(Math.max(440,(products?.getBoundingClientRect().bottom ?? 452)+24),innerHeight-240);
  let expanded=false, startY=0, startTop=0, dragged=false;
  const setTop=(top,animate=true)=>{
    document.body.style.setProperty('--prototype-sheet-top',`${top}px`);
    document.body.classList.toggle('sheet-dragging',!animate);
  };
  const settle=next=>{
    expanded=next;setTop(next?8:collapsed());
    document.body.dataset.sheet=next?'expanded':'collapsed';
    if(handle)handle.setAttribute('aria-expanded',String(next));
    if(!next&&scroller)scroller.scrollTop=0;
  };
  for(const target of [handle,header].filter(Boolean)) {
    target.style.touchAction='none';
    target.addEventListener('pointerdown',e=>{startY=e.clientY;startTop=panel.getBoundingClientRect().top;dragged=false;target.setPointerCapture(e.pointerId);});
    target.addEventListener('pointermove',e=>{if(!target.hasPointerCapture(e.pointerId))return;const delta=e.clientY-startY;if(Math.abs(delta)>5)dragged=true;if(dragged)setTop(Math.max(8,Math.min(collapsed(),startTop+delta)),false);});
    target.addEventListener('pointerup',e=>{if(target.hasPointerCapture(e.pointerId))target.releasePointerCapture(e.pointerId);if(dragged)settle(panel.getBoundingClientRect().top<collapsed()/2);else if(target===handle)settle(!expanded);});
    target.addEventListener('pointercancel',()=>settle(expanded));
  }
  if(handle){handle.setAttribute('role','button');handle.setAttribute('aria-label','Развернуть или свернуть главную');handle.tabIndex=0;handle.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();settle(!expanded)}});}
  if(scroller) {
    scroller.addEventListener('wheel',e=>{
      if(!expanded&&e.deltaY>10){e.preventDefault();settle(true)}
      else if(expanded&&scroller.scrollTop===0&&e.deltaY < -10){e.preventDefault();settle(false)}
    },{passive:false});
    let touchStartY=null, touchStartX=0, touchAtTop=false, touchSettled=false;
    scroller.addEventListener('touchstart',e=>{
      if(e.touches.length!==1||e.target.closest('[data-test-id="main-page-bottom-sheet-container-header"]'))return;
      touchStartY=e.touches[0].clientY;touchStartX=e.touches[0].clientX;touchAtTop=scroller.scrollTop===0;touchSettled=false;
    },{passive:true});
    scroller.addEventListener('touchmove',e=>{
      if(touchStartY===null||touchSettled||e.touches.length!==1)return;
      const delta=e.touches[0].clientY-touchStartY;
      if(Math.abs(delta)<=Math.abs(e.touches[0].clientX-touchStartX))return;
      if((!expanded&&delta < -24)||(expanded&&touchAtTop&&delta > 48)) {
        if(e.cancelable)e.preventDefault();
        touchSettled=true;settle(!expanded);
      }
    },{passive:false});
    for(const event of ['touchend','touchcancel'])scroller.addEventListener(event,()=>{touchStartY=null},{passive:true});
  }
  window.addEventListener('resize',()=>settle(expanded));
  settle(false);
}
let suppressCarouselClickUntil = 0;
// Reuse the isolated Swiper core from the supplied archive for original slide motion.
// Plain overflow rows (section tabs / filters) continue to use native scrolling.
for (const carousel of document.querySelectorAll('.swiper')) {
  const track=carousel.querySelector(':scope > .swiper-wrapper');
  if(!track||track.children.length<2)continue;
  const gap=parseFloat(getComputedStyle(track.children[0]).marginRight)||0;
  carousel.classList.add('prototype-swiper');
  new ArchiveSwiper(carousel,{
    slidesPerView:'auto',spaceBetween:gap,speed:300,threshold:5,touchAngle:45,
    resistanceRatio:.85,watchOverflow:true,nested:true,touchStartPreventDefault:false,
    on:{sliderMove(){suppressCarouselClickUntil=performance.now()+350}}
  });
}

// Native touch scrolling + mouse grab scrolling for archived horizontal carousels.

document.addEventListener('click', event => {
  if (performance.now() < suppressCarouselClickUntil && event.target.closest('.swiper,.prototype-carousel')) {
    event.preventDefault(); event.stopImmediatePropagation();
  }
}, true);
for (const el of document.querySelectorAll('div,section')) {
  if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 4 && ['auto','scroll'].includes(getComputedStyle(el).overflowX)) el.classList.add('prototype-carousel');
}
for (const carousel of document.querySelectorAll('.swiper,.prototype-carousel')) {
  carousel.tabIndex = 0;
  carousel.setAttribute('aria-label', 'Карусель предложений');
  for (const image of carousel.querySelectorAll('img')) image.draggable = false;
  carousel.addEventListener('dragstart', e => e.preventDefault());
  let drag = null;
  carousel.addEventListener('pointerdown', event => {
    if (carousel.swiper || event.pointerType === 'touch' || event.button !== 0) return;
    drag = { id:event.pointerId, x:event.clientX, y:event.clientY, left:carousel.scrollLeft, active:false };
  });
  carousel.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { drag=null; return; }
      if (Math.abs(dx) < 6) return;
      drag.active = true;
      carousel.setPointerCapture(event.pointerId);
      carousel.classList.add('carousel-dragging');
    }
    event.preventDefault();
    carousel.scrollLeft = drag.left - dx;
    suppressCarouselClickUntil = performance.now() + 350;
  });
  const finish = event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (drag.active) suppressCarouselClickUntil = performance.now() + 350;
    drag = null;
    carousel.classList.remove('carousel-dragging');
    if (carousel.hasPointerCapture(event.pointerId)) carousel.releasePointerCapture(event.pointerId);
  };
  for (const name of ['pointerup','pointercancel','lostpointercapture']) carousel.addEventListener(name, finish);
  carousel.addEventListener('pointerleave', event => { if(drag && !drag.active) finish(event); });
  carousel.addEventListener('keydown', event => {
    if (event.target!==carousel || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    if(carousel.swiper) {
      if(event.key==='Home')carousel.swiper.slideTo(0,0);
      else if(event.key==='End')carousel.swiper.slideTo(carousel.swiper.slides.length-1,0);
      else if(event.key==='ArrowRight')carousel.swiper.slideNext();
      else carousel.swiper.slidePrev();
      return;
    }
    if(event.key==='Home'||event.key==='End') {
      carousel.scrollTo({left:event.key==='Home'?0:carousel.scrollWidth-carousel.clientWidth,behavior:'instant'});
      return;
    }
    carousel.scrollBy({left:(event.key==='ArrowRight'?1:-1)*carousel.clientWidth*.7,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
}
// Keep the active tab consistent after restoring complete Lottie icon frames.
const activeTab = screen === 'home' ? 'main' : screen === 'history' ? 'history' : 'marketplace';
for (const a of document.querySelectorAll('nav a[data-test-id]')) {
  const active = a.dataset.testId === `mobile-footer-navbar-link-${activeTab}`;
  a.classList.toggle('active',active);
  if(active) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  const color=active?'rgb(3, 3, 6)':'rgb(144, 144, 149)';
  for(const label of a.querySelectorAll(':scope > span'))label.style.color=color;
  for(const shape of a.querySelectorAll('svg path[fill],svg circle[fill]')) {
    if(shape.closest('defs,mask,clipPath'))continue;
    const fill=shape.getAttribute('fill').replace(/\s/g,'');
    if(!['none','transparent','rgb(255,255,255)','#fff','#ffffff','white'].includes(fill) && !fill.startsWith('url('))shape.setAttribute('fill',color);
  }
}
