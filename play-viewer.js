// Native modal with Work's surface motion and stationary media transitions.
(()=>{
 'use strict';
 const dialog=document.querySelector('.play-viewer');if(!dialog||!dialog.showModal)return;
 const stage=dialog.querySelector('.play-viewer-stage'),closeButton=dialog.querySelector('.viewer-close');
 const previous=dialog.querySelector('[aria-label="Previous piece"]'),next=dialog.querySelector('[aria-label="Next piece"]'),status=dialog.querySelector('.play-viewer-status');
 const desktop=matchMedia('(min-width:601px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.documentElement,body=document.body,entries=[],presses=new Map();
 let phase='closed',run=0,motion=null,entry=null,media=null,locked=null,index=0,requested=0;
 const notify=()=>document.dispatchEvent(new Event('play-viewer-change'));
 const setPhase=value=>{phase=value;dialog.dataset.phase=value;};
 function playback(){if(media?.tagName!=='VIDEO')return;if(document.hidden||reduced.matches||phase==='closed'||phase==='closing')media.pause();else media.play().catch(()=>{});}
 function cancelMotion(){motion?.cancel();motion=null;stage.style.opacity='1';}
 async function animate(frames,duration,easing){if(reduced.matches)return;motion=stage.animate(frames,{duration,easing,fill:'both'});await motion.finished.catch(()=>{});}
 function controls(){
  previous.disabled=requested===0;next.disabled=requested===entries.length-1;
  if(document.activeElement===previous&&previous.disabled)next.focus({preventScroll:true});
  if(document.activeElement===next&&next.disabled)previous.focus({preventScroll:true});
 }
 function announce(){status.textContent=(index+1)+' of '+entries.length+'. '+(entries[index].source.alt||entries[index].source.getAttribute('aria-label'));}
 function clearPresses(){for(const [button,press]of presses){clearTimeout(press.timer);delete button.dataset.keyPressed;}presses.clear();}
 function press(button){if(reduced.matches||button.disabled||presses.has(button))return;button.dataset.keyPressed='true';presses.set(button,{started:performance.now()});}
 function release(button){const p=presses.get(button);if(!p)return;p.timer=setTimeout(()=>{delete button.dataset.keyPressed;presses.delete(button);},Math.max(0,120-(performance.now()-p.started)));}
 function disposeMedia(){
  if(media?.tagName==='VIDEO'){
   media.pause();const source=entries[index].source;
   if(source.readyState&&Number.isFinite(media.currentTime))source.currentTime=media.currentTime;
   media.removeAttribute('src');media.querySelectorAll('source').forEach(n=>n.remove());media.load();
  }
 }
 function render(selected){
  disposeMedia();index=selected;const source=entries[index].source;
  media=source.tagName==='IMG'?new Image():source.cloneNode(true);
  if(media.tagName==='IMG'){media.alt=source.alt;media.width=+source.getAttribute('width');media.height=+source.getAttribute('height');media.src=source.src;media.loading='eager';}
  else{media.controls=false;media.muted=true;media.loop=true;media.playsInline=true;media.preload='auto';const node=media,time=source.currentTime;node.addEventListener('loadedmetadata',()=>{if(media===node&&Number.isFinite(node.duration))node.currentTime=Math.min(time,Math.max(0,node.duration-.01));},{once:true});}
  stage.replaceChildren(media);dialog.dataset.piece=entries[index].id;controls();playback();
 }
 function lock(){
  locked={root:root.style.overflow,body:body.style.overflow,padding:body.style.paddingRight,x:scrollX,y:scrollY};
  const scrollbar=innerWidth-root.clientWidth;root.style.setProperty('--viewer-scrollbar',scrollbar+'px');
  body.style.paddingRight=(parseFloat(getComputedStyle(body).paddingRight)+scrollbar)+'px';root.style.overflow=body.style.overflow='hidden';root.classList.add('viewer-open','play-viewer-open');notify();
 }
 function finishClose(){
  if(phase==='closed')return;++run;clearPresses();cancelMotion();disposeMedia();
  setPhase('closed');dialog.close();stage.replaceChildren();media=null;status.textContent='';
  if(locked){const saved=locked;locked=null;root.style.overflow=saved.root;body.style.overflow=saved.body;body.style.paddingRight=saved.padding;root.classList.remove('viewer-open','play-viewer-open');root.style.removeProperty('--viewer-scrollbar');scrollTo({left:saved.x,top:saved.y,behavior:'instant'});}
  entry?.button.setAttribute('aria-expanded','false');if(desktop.matches)entry?.button.focus({preventScroll:true});notify();
 }
 async function close(){
  if(phase==='closed'||phase==='closing')return;
  const pose=getComputedStyle(stage),from={opacity:pose.opacity,transform:pose.transform};
  const token=++run;cancelMotion();setPhase('closing');playback();
  await animate([from,{opacity:0,transform:'scale(.95)'}],150,'ease-in');if(token===run)finishClose();
 }
 async function open(selected,input){
  if(!desktop.matches||phase!=='closed')return;entry=selected;requested=entries.indexOf(selected);const token=++run;
  render(requested);dialog.dataset.input=input;entry.button.setAttribute('aria-expanded','true');
  lock();setPhase('opening');dialog.showModal();closeButton.focus({preventScroll:true});playback();
  await animate([{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'scale(1)'}],400,'cubic-bezier(.16,1,.3,1)');
  if(token===run&&phase==='opening'){cancelMotion();setPhase('open');announce();}
 }
 async function switchPiece(){
  const token=++run;cancelMotion();setPhase('switching');
  if(reduced.matches){render(requested);setPhase('open');announce();return;}
  await animate([{opacity:1},{opacity:0}],120,'ease-out');if(token!==run)return;
  cancelMotion();stage.style.opacity='0';render(requested);
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(token!==run)return;
  await animate([{opacity:0},{opacity:1}],180,'ease-out');if(token!==run)return;
  cancelMotion();setPhase('open');announce();if(requested!==index)switchPiece();
 }
 function navigate(delta){
  if(phase!=='open'&&phase!=='switching')return;
  requested=Math.max(0,Math.min(entries.length-1,requested+delta));controls();
  if(phase==='open'&&requested!==index)switchPiece();
 }
 for(const card of document.querySelectorAll('.play-piece')){
  const source=card.querySelector('img,video'),button=document.createElement('button');button.type='button';button.className='play-open';button.setAttribute('aria-label','Enlarge: '+(source.alt||source.getAttribute('aria-label')));button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','play-viewer');button.setAttribute('aria-expanded','false');card.append(button);
  const selected={source,button,id:card.dataset.piece};entries.push(selected);button.addEventListener('click',e=>open(selected,e.detail?'pointer':'keyboard'));
 }
 function availability(){entries.forEach(e=>e.button.hidden=!desktop.matches);if(!desktop.matches)finishClose();}
 availability();desktop.addEventListener('change',availability);
 previous.addEventListener('click',()=>navigate(-1));next.addEventListener('click',()=>navigate(1));closeButton.addEventListener('click',close);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 let outside=false;dialog.addEventListener('pointerdown',e=>outside=e.target===dialog);dialog.addEventListener('click',e=>{if(outside&&e.target===dialog)close();outside=false;});
 function keyButton(e){return e.key==='ArrowLeft'?previous:e.key==='ArrowRight'?next:e.key==='Escape'?closeButton:['Enter',' '].includes(e.key)&&e.target.matches('button')?e.target:null;}
 dialog.addEventListener('keydown',e=>{dialog.dataset.input='keyboard';const button=keyButton(e);if(button)press(button);if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();navigate(e.key==='ArrowLeft'?-1:1);}});
 dialog.addEventListener('keyup',e=>{const button=keyButton(e);if(button)release(button);});
 dialog.addEventListener('pointerdown',()=>dialog.dataset.input='pointer');
 reduced.addEventListener('change',()=>{if(reduced.matches){clearPresses();if(phase==='closing')finishClose();else if(phase==='opening'||phase==='switching'){++run;cancelMotion();if(requested!==index)render(requested);setPhase('open');announce();}}playback();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase!=='closed')finishClose();else playback();});
 addEventListener('pagehide',finishClose);
})();
