// Shared project viewer. Grid order is navigation order; endpoints never wrap.
(()=>{
 'use strict';
 const dialog=document.getElementById('project-viewer');if(!dialog||typeof dialog.showModal!=='function')return;
 const panel=dialog.querySelector('.project-panel'),gallery=dialog.querySelector('.viewer-gallery'),title=dialog.querySelector('#viewer-title');
 const closeButton=dialog.querySelector('.viewer-close'),previous=dialog.querySelector('[aria-label="Previous project"]'),next=dialog.querySelector('[aria-label="Next project"]');
 const iconButtons=[closeButton,previous,next];
 const clearIconPress=()=>iconButtons.forEach(b=>delete b.dataset.pressed);
 // Keep keyboard holds separate from navigation cleanup; quick taps get a visible 120ms press beat.
 const keyPresses=new Map();
 function releaseKeyPress(key,immediate=false){
  const press=keyPresses.get(key);if(!press)return;clearTimeout(press.timer);
  const release=()=>{if(keyPresses.get(key)!==press)return;delete press.button.dataset.keyPressed;keyPresses.delete(key);};
  if(immediate)release();else press.timer=setTimeout(release,Math.max(0,120-(performance.now()-press.started)));
 }
 function clearKeyPresses(){for(const key of keyPresses.keys())releaseKeyPress(key,true);}
 function pressKeyIcon(key,button){
  if(button.disabled||!dialog.open)return;
  releaseKeyPress(key,true);keyPresses.set(key,{button,started:performance.now(),timer:0});button.dataset.keyPressed='true';
 }
 document.addEventListener('keyup',e=>releaseKeyPress(e.key),true);
 for(const button of iconButtons){
  button.addEventListener('pointerdown',e=>{if(!button.disabled&&e.button===0){clearIconPress();clearKeyPresses();button.dataset.pressed='true';}});
  button.addEventListener('pointerleave',()=>delete button.dataset.pressed);
 }
 for(const event of ['pointerup','pointercancel'])document.addEventListener(event,clearIconPress,true);
 addEventListener('blur',()=>{clearIconPress();clearKeyPresses();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearIconPress();clearKeyPresses();}});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:1000px)');
 const date=dialog.querySelector('#viewer-date'),captionText=dialog.querySelector('.viewer-caption'),copyNodes=[title,date,captionText];
 const projectCopy={
  "shop-web-seo": {
    "date": "2027",
    "caption": "Shop is expanding its web presence, leading to more shoppers arriving directly from search engines. These visitors need to quickly understand where they’ve landed and find relevant products.\n\nI’m redesigning category discovery on Shop.com to support this shift. One improvement is a new hover-based category navigation, replacing static category pills inherited from the mobile app. Previously, shoppers had to click into successive pages to discover what was nested beneath each category. The new interaction exposes those options before they navigate, letting them scan subcategories and jump directly to the area they want."
  },
  "shop-posts": {
    "date": "2026",
    "caption": "As Shop evolved into shopping-entertainment, we needed a way to provide fresh, dynamic content beyond product recommendations. Shop Posts serve as the foundation for getting user-generated content onto Shop. I designed for both the consumption and creation sides of posts."
  },
  "shop-discounts": {
    "date": "2026",
    "caption": "I created a sheet and badge system for how discounts appear in Shop, adapted from Shopify’s discount taxonomy. Now, merchants can tag discounts created in the Shopify admin to their posts. Shoppers are able to checkout with discounts automatically applied, or copy and paste codes."
  },
  "shop-search": {
    "date": "2026",
    "caption": "I designed a system for bringing estimated delivery dates and shipping costs directly into search results, helping shoppers evaluate not just the product, but when it could arrive and how much shipping would cost. Shoppers can also update their delivery address without leaving the results page, so estimates reflect where they want their purchases delivered.\n\nI also worked on personalized product rails within search, introducing relevant recommendations to support discovery alongside more targeted shopping."
  },
  "shop-blocks": {
    "date": "2026",
    "caption": "I overhauled the user experience of the Shop Store Editor, where merchants customize how their storefronts appear on Shop. The redesign made editing clearer and more predictable, with navigation, settings panels, and drag-and-drop interactions that felt familiar to merchants already managing an online store.\n\nA key focus was helping merchants see exactly how their changes would appear to shoppers. I improved the live preview for store navigation and product collections. Immediate visual feedback, clearer placeholders, and empty states made unfinished content easier to understand.\n\nI also designed customizable content blocks that let merchants add slideshows, images, videos, and shoppable cards to product pages, giving them more flexibility to tell their brand’s story and showcase their products."
  },
  "apple-tvos": {
    "date": "2024",
    "caption": "During the summer of 2024, I was fortunate to return to Apple as a Human Interface Design Intern on the tvOS team. Over my 12-week internship, I gained experience designing system-level software for the Apple TV 4K and new interaction models. I wore many hats while working on three projects, from visual design to interaction design to user testing.\n\nI designed high-fidelity mockups and user flows for a new tvOS feature, which I pitched to the Director of Engineering. This feature was approved for a future release. Besides spending time in Sketch, I spent most of my internship focusing on the interaction patterns of new and experienced Apple TV users."
  },
  "apple-operations": {
    "date": "2023",
    "caption": "Over the summer of 2023, I had the fantastic opportunity of working at Apple as a Product Design Intern. This was my first in-person internship experience, and being located in Apple's headquarters meant seeing some really cool stuff.\n\nI was tasked with converting an entire design system into dark mode. What initially seemed like a simple project took the whole duration of my internship. I quickly learned that building dark mode was far beyond just changing colors. From day one, I began understanding the complexities of large-scale design systems, analyzing the structure of components layer by layer. In addition to converting over a thousand existing foundations, components, and icons, I kept up with appendages to the design system. I also wrote guidelines and specifications for everything I converted. This dark mode design system is now live for all teams at Apple to use."
  }
};
 const discounts=[...(document.getElementById('discounts-media')?.content||gallery).children].map(n=>n.cloneNode(true)),expand=document.querySelector('.project-expand');
 const projects=[...document.querySelectorAll('.work .project-image')].map((card,index)=>{
  const figure=card.closest('figure'),caption=figure.querySelector('figcaption'),name=caption.textContent.trim();
  figure.classList.add('project-preview','viewer-ready');
  if(!caption.querySelector('.project-headline')){const headline=document.createElement('span');headline.className='project-headline';[...caption.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).forEach(n=>headline.append(n));caption.prepend(headline);}
  if(!caption.querySelector('.project-expand'))caption.append(expand.cloneNode(true));
  let trigger=figure.querySelector('.project-open');
  if(!trigger){trigger=document.createElement('button');trigger.type='button';trigger.className='project-open';figure.append(trigger);}
  trigger.hidden=false;trigger.dataset.projectIndex=index;trigger.setAttribute('aria-label','Open '+name);trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',dialog.id);trigger.setAttribute('aria-expanded','false');
  trigger.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault();open(index);});
  if(trigger.tagName==='A')trigger.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();if(!e.repeat)trigger.click();}});
  trigger.addEventListener('blur',()=>delete trigger.dataset.restoredPointerFocus);
  return {card,trigger,name,id:card.dataset.asset,date:'',caption:'',...projectCopy[card.dataset.asset]};
 });
 const announcement=document.createElement('div');announcement.className='sr-only';announcement.setAttribute('role','status');dialog.append(announcement);
 let index=1,requested=1,entry=1,phase='closed',run=0,animations=[],returnFocus=null,locked=null,outsideDown=false,gesture=null;
 let hero=gallery.firstElementChild,carousel=null,leaving=false;
 const details=dialog.querySelector('.viewer-details'),carouselAPI=window.ProjectCarousel;
 dialog.dataset.input='keyboard';
 document.addEventListener('pointerdown',()=>{dialog.dataset.input='pointer';},{capture:true,passive:true});
 document.addEventListener('keydown',e=>{
  if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape'].includes(e.key)){
   dialog.dataset.input='keyboard';projects.forEach(p=>delete p.trigger.dataset.restoredPointerFocus);
  }
 },true);
 const notify=()=>document.dispatchEvent(new Event('project-viewer:change'));
 function setPhase(value){phase=value;dialog.dataset.phase=value;notify();}
 function stopMotion(){clearIconPress();animations.forEach(a=>a.cancel());animations=[];carousel?.destroy();carousel=null;[gallery,...copyNodes].forEach(n=>n.style.opacity='');if(hero)hero.style.visibility='';}
 function animate(node,frames,duration,easing){const a=node.animate(frames,{duration,easing,fill:'both'});animations.push(a);return a.finished.catch(()=>{});}
 function announce(){announcement.textContent=projects[index].name+', project '+(index+1)+' of '+projects.length;}
 function makeMedia(selected){
  const project=projects[selected];let media;
  if(project.id==='shop-discounts')media=discounts.map(n=>n.cloneNode(true));
  else{
   const stage=project.card.cloneNode(true),phone=!!stage.querySelector('.phone-screen');
   stage.classList.remove('project-image','mobile-showcase','portrait');stage.classList.add('viewer-media','viewer-hero');
   if(phone)stage.classList.add('viewer-recording');
   stage.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
   stage.querySelectorAll('img').forEach(n=>{n.loading='eager';if(n.srcset){if(mobile.matches){n.src=n.srcset.split(',').at(-1).trim().split(/\s+/)[0];n.removeAttribute('srcset');n.removeAttribute('sizes');}else n.sizes='983px';}});
   media=[stage];
  }
  if(project.id==='shop-blocks')media.push(document.getElementById('shop-store-editor-media').content.firstElementChild.cloneNode(true));
  if(project.id==='shop-posts')media.push(...[...document.getElementById('posts-creation-extra-media').content.children].map(n=>n.cloneNode(true)));
  if(project.id==='shop-search')media.push(document.getElementById('shop-search-extra-media').content.firstElementChild.cloneNode(true));
  // Additional template media needs the same crisp source choice on tablets/phones.
  if(mobile.matches)for(const stage of media)for(const img of stage.querySelectorAll('img[srcset]')){img.src=img.srcset.split(',').at(-1).trim().split(/\s+/)[0];img.removeAttribute('srcset');img.removeAttribute('sizes');}
  return media;
 }
 function renderCopy(selected){const project=projects[selected];title.textContent=project.name;date.textContent=project.date;captionText.textContent=project.caption;
  if(project.id==='shop-web-seo'){const [before,after]=project.caption.split('Shop.com');const link=document.createElement('a');link.href='https://shop.com/';link.target='_blank';link.rel='noopener';link.textContent='Shop.com';captionText.replaceChildren(before,link,after);}
 }
 function render(selected,keepMedia=false){
  index=selected;const project=projects[index];
  if(!keepMedia)gallery.replaceChildren(...makeMedia(selected));hero=gallery.firstElementChild;
  renderCopy(selected);dialog.dataset.project=project.id;
  if(document.body.dataset.initialProject){document.title=project.name+' - Amy Liu';history.replaceState(null,'',project.trigger.href);document.querySelector('link[rel="canonical"]').href=new URL(new URL(project.trigger.href).pathname,'https://amyzliu.com').href;dialog.querySelector('.project-page-heading').textContent=project.name;}gallery.setAttribute('aria-label',project.name+' media');
  gallery.scrollTop=panel.scrollTop=0;dialog.querySelector('.viewer-copy').scrollTop=0;
  previous.disabled=index===0;next.disabled=index===projects.length-1;
  if(document.activeElement===previous&&previous.disabled)next.focus({preventScroll:true});
  if(document.activeElement===next&&next.disabled)previous.focus({preventScroll:true});
  notify();
 }
 function lock(){
  const root=document.documentElement,body=document.body;
  locked={root:root.style.overflow,body:body.style.overflow,padding:body.style.paddingRight,x:scrollX,y:scrollY};
  const scrollbar=innerWidth-root.clientWidth;root.style.setProperty('--viewer-scrollbar',scrollbar+'px');
  body.style.paddingRight=(parseFloat(getComputedStyle(body).paddingRight)+scrollbar)+'px';root.style.overflow=body.style.overflow='hidden';root.classList.add('viewer-open');
 }
 function unlock(){
  if(!locked)return;const root=document.documentElement,body=document.body,saved=locked;locked=null;
  root.style.overflow=saved.root;body.style.overflow=saved.body;body.style.paddingRight=saved.padding;root.classList.remove('viewer-open');root.style.removeProperty('--viewer-scrollbar');
  scrollTo({left:saved.x,top:saved.y,behavior:'instant'});
 }
 function warmNeighbors(){if(mobile.matches&&carouselAPI)for(const i of [index-1,index+1])if(projects[i])carouselAPI.warmMedia(makeMedia(i));}
 function settleOpen(){stopMotion();setPhase('open');announce();warmNeighbors();}
 async function open(selected){
  if(phase!=='closed')return;
  const token=++run;entry=requested=selected;returnFocus=projects[selected].trigger;
  render(selected);warmNeighbors();
  lock();dialog.showModal();returnFocus.setAttribute('aria-expanded','true');setPhase('opening');closeButton.focus({preventScroll:true});
  const sourceVideo=projects[index].card.querySelector('video'),heroVideo=hero.querySelector('video');
  if(sourceVideo&&heroVideo){
   const sync=()=>{if(token===run&&dialog.open&&heroVideo.isConnected&&Number.isFinite(heroVideo.duration))heroVideo.currentTime=Math.min(sourceVideo.currentTime,Math.max(0,heroVideo.duration-.01));};
   if(heroVideo.readyState)sync();else{heroVideo.addEventListener('loadedmetadata',sync,{once:true});heroVideo.preload='metadata';heroVideo.load();}
  }
  if(reduced.matches){settleOpen();return;}
  // A 95% entrance, decelerating into place as one surface.
  await animate(panel,[{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'scale(1)'}],400,'cubic-bezier(.16,1,.3,1)');
  if(token===run&&phase==='opening')settleOpen();
 }
 function finishClose(){
  clearKeyPresses();stopMotion();gesture=null;setPhase('closed');
  if(returnFocus&&dialog.dataset.input==='pointer')returnFocus.dataset.restoredPointerFocus='true';
  dialog.close();unlock();returnFocus?.setAttribute('aria-expanded','false');
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});notify();
  if(document.body.dataset.initialProject&&!leaving)location.replace('/#work');
 }
 async function close(){
  if(phase==='closed'||phase==='closing')return;
  // Sample before cancellation so closing mid-entrance never snaps to full size.
  const current=getComputedStyle(panel),from={opacity:current.opacity,transform:current.transform==='none'?'scale(1)':current.transform};
  clearKeyPresses();const token=++run;renderCopy(index);stopMotion();setPhase('closing');
  if(reduced.matches){finishClose();return;}
  if(index===entry){
   const source=hero.querySelector('video'),target=projects[index].card.querySelector('video');
   if(source&&target&&Number.isFinite(target.duration))target.currentTime=Math.min(source.currentTime,Math.max(0,target.duration-.01));
  }
  await animate(panel,[from,{opacity:0,transform:'scale(.95)'}],150,'ease-in');
  if(token===run)finishClose();
 }
 function beginCarousel(direction){
  carousel?.destroy();
  const target=index+direction;
  carousel=carouselAPI.create({dialog,panel,gallery,details,target:projects[target]?target:null,name:projects[target]?.name,date:projects[target]?.date,caption:projects[target]?.caption,media:projects[target]?makeMedia(target):[],direction});
  setPhase('dragging');return carousel;
 }
 async function finishCarousel(commit,preserveRequested=false){
  const current=carousel;if(!current)return;
  commit=commit&&current.target!==null;
  const token=++run;if(!commit)requested=index;else if(!preserveRequested)requested=current.target;setPhase('switching');
  if(commit){
   // Hold a fully visible outgoing page until the incoming stills are decoded.
   await Promise.race([current.ready,new Promise(r=>setTimeout(r,1500))]);
   if(token!==run)return;
  }
  const text=commit?fadeTitle(token,()=>{renderCopy(current.target);panel.scrollTop=0;}):Promise.resolve();
  await Promise.all([current.finish(commit),text]);if(token!==run)return;
  if(commit){current.commit();render(current.target,true);}
  settleOpen();if(requested!==index)switchProject();
 }
 async function fadeTitle(token,change,nodes=copyNodes){
   const fadeOut=nodes.map(n=>n.animate([{opacity:1},{opacity:0}],{duration:120,easing:'ease-out',fill:'forwards'}));animations.push(...fadeOut);
   await Promise.all(fadeOut.map(a=>a.finished.catch(()=>{})));if(token!==run)return;
   // Replace the entire text entry together at zero opacity; controls stay visible.
   nodes.forEach(n=>n.style.opacity='0');fadeOut.forEach(a=>a.cancel());
   change();
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(token!==run)return;
   const fadeIn=nodes.map(n=>n.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out',fill:'forwards'}));animations.push(...fadeIn);
   await Promise.all(fadeIn.map(a=>a.finished.catch(()=>{})));if(token!==run)return;
   nodes.forEach(n=>n.style.opacity='1');fadeIn.forEach(a=>a.cancel());
 }
 async function switchProject(){
  const token=++run;stopMotion();setPhase('switching');
  if(reduced.matches){render(requested);settleOpen();return;}
  // Media and copy share one fade clock and are replaced together at zero opacity.
  await fadeTitle(token,()=>render(requested),[gallery,...copyNodes]);
  if(token!==run)return;
  settleOpen();if(requested!==index)switchProject();
 }
 function navigate(delta){
  if(phase!=='open'&&phase!=='switching')return;
  requested=Math.max(0,Math.min(projects.length-1,requested+delta));
  if(phase==='open'&&requested!==index)switchProject();
 }
 previous.addEventListener('click',()=>navigate(-1));next.addEventListener('click',()=>navigate(1));closeButton.addEventListener('click',close);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 dialog.addEventListener('pointerdown',e=>{outsideDown=e.target===dialog;});
 dialog.addEventListener('pointerup',e=>{if(outsideDown&&e.target===dialog)close();outsideDown=false;});
 function cancelDrag(){gesture=null;if(phase==='dragging'){run++;requested=index;settleOpen();}}
 dialog.addEventListener('pointercancel',()=>{outsideDown=false;if(gesture?.kind!=='touch')cancelDrag();});
 panel.addEventListener('lostpointercapture',()=>{if(phase==='dragging'&&gesture?.kind!=='touch'){gesture=null;finishCarousel(false);}});
 dialog.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   e.preventDefault();if(phase!=='closed'&&phase!=='closing'){close();if(phase==='closing')pressKeyIcon(e.key,closeButton);}return;
  }
  if(e.target.closest('input,textarea,select,[contenteditable="true"]')||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();if(!e.repeat){const right=e.key==='ArrowRight',before=requested;navigate(right?1:-1);if(requested!==before)pressKeyIcon(e.key,right?next:previous);}return;
  }
  if(e.key!=='Tab')return;
  const focusable=[closeButton,...(mobile.matches?[]:[previous,next].filter(b=>!b.disabled)),gallery];
  const at=focusable.indexOf(document.activeElement);e.preventDefault();focusable[(at+(e.shiftKey?-1:1)+focusable.length)%focusable.length].focus({preventScroll:true});
 });
 // Resolve touch direction before the native scroll view takes ownership.
 // Touch events continue even if Safari cancels its parallel pointer stream.
 panel.addEventListener('touchstart',e=>{
  if(!mobile.matches)return;
  if(e.touches.length!==1){cancelDrag();return;}
  const t=e.touches[0];
  if(phase!=='open'||t.clientX<24||t.clientX>innerWidth-24||e.target.closest('button,a,input,textarea,select'))return;
  gesture={id:t.identifier,x:t.clientX,y:t.clientY,time:performance.now(),direction:0,kind:'touch'};
 },{passive:true});
 dialog.addEventListener('touchmove',e=>{
  if(gesture?.kind!=='touch')return;
  if(e.touches.length!==1){cancelDrag();return;}
  const t=[...e.touches].find(t=>t.identifier===gesture.id);if(!t)return;
  const dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
  if(!gesture.direction){
   if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
   if(Math.abs(dy)>=Math.abs(dx)){cancelDrag();return;}
   if(Math.abs(dx)<Math.abs(dy)*1.15)return;
  }
  if(!e.cancelable){cancelDrag();return;}
  e.preventDefault(); // Horizontal only. Vertical scrolling is never prevented.
  const direction=dx<0?1:-1;
  if(reduced.matches||!carouselAPI){gesture.direction=direction;return;}
  if(!carousel||gesture.direction!==direction){gesture.direction=direction;beginCarousel(direction);}
  carousel.move(dx);
 },{passive:false,capture:true});
 document.addEventListener('touchend',e=>{
  if(gesture?.kind!=='touch')return;
  const t=[...e.changedTouches].find(t=>t.identifier===gesture.id);if(!t)return;
  const start=gesture;gesture=null;const dx=t.clientX-start.x;
  if(carousel){const velocity=Math.abs(dx)/Math.max(1,performance.now()-start.time);finishCarousel(Math.abs(dx)>=carousel.width*.22||(Math.abs(dx)>28&&velocity>.5));}
  else if(start.direction&&Math.abs(dx)>=60)navigate(dx<0?1:-1);
 },{passive:true,capture:true});
 document.addEventListener('touchcancel',()=>{if(gesture?.kind==='touch')cancelDrag();},{passive:true,capture:true});
 panel.addEventListener('pointerdown',e=>{
  if(!mobile.matches||e.pointerType!=='touch')return;
  if(!e.isPrimary){cancelDrag();return;}
  if(phase!=='open'||e.clientX<24||e.clientX>innerWidth-24||e.target.closest('button,a,input,textarea,select'))return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),direction:0,kind:'pointer'};
 },{passive:true});
 panel.addEventListener('pointermove',e=>{
  if(!gesture||gesture.kind==='touch'||e.pointerId!==gesture.id)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!gesture.direction&&Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){cancelDrag();return;}
  if(!gesture.direction&&(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy)*1.2))return;
  if(reduced.matches||!carouselAPI)return;
  const direction=dx<0?1:-1;
  if(!carousel||gesture.direction!==direction){gesture.direction=direction;try{panel.setPointerCapture(e.pointerId);}catch{}beginCarousel(direction);}
  carousel.move(dx);
 },{passive:true});
 panel.addEventListener('pointerup',e=>{
  if(gesture?.kind==='touch')return;
  const start=gesture;gesture=null;if(!start||start.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(carousel){const velocity=Math.abs(dx)/Math.max(1,performance.now()-start.time);finishCarousel(Math.abs(dx)>=carousel.width*.22||(Math.abs(dx)>28&&velocity>.5));}
  else if(Math.abs(dx)>=60&&Math.abs(dx)>Math.abs(dy)*1.4)navigate(dx<0?1:-1);
 },{passive:true});
 function settleMotion(){
  clearKeyPresses();
  if(phase==='dragging'){run++;requested=index;gesture=null;settleOpen();}
  else if(phase==='opening'){run++;settleOpen();}
  else if(phase==='switching'){run++;stopMotion();render(requested);settleOpen();}
  else if(phase==='closing'){run++;finishClose();}
 }
 let viewportWidth=innerWidth;
 addEventListener('resize',()=>{
  // Safari toolbar/visual-viewport height changes are not orientation changes.
  if(mobile.matches&&innerWidth===viewportWidth)return;
  viewportWidth=innerWidth;gesture=null;settleMotion();if(!mobile.matches)panel.scrollTop=0;else gallery.scrollTop=0;
 });
 reduced.addEventListener('change',()=>{if(reduced.matches)settleMotion();});
 document.addEventListener('visibilitychange',()=>{if(mobile.matches&&document.hidden){gesture=null;settleMotion();}});
 addEventListener('pagehide',()=>{leaving=true;if(phase!=='closed'){run++;finishClose();}});
 const initial=projects.findIndex(p=>p.id===document.body.dataset.initialProject);
 if(initial>=0){dialog.close();document.getElementById('work').scrollIntoView({behavior:'instant'});open(initial);}
 addEventListener('pageshow',e=>{leaving=false;if(e.persisted&&initial>=0&&phase==='closed'){const restored=projects.findIndex(p=>new URL(p.trigger.href).pathname===location.pathname);open(restored>=0?restored:initial);}});
})();
