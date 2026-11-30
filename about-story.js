// Reading-order word reveals. Inline spans preserve the native silhouette wrapping.
(()=>{
 'use strict';
 const sentences=[...document.querySelectorAll('.story-sentence')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!sentences.length||reduced.matches||!Element.prototype.animate)return;
 const groups=new Map(),owners=new Map();
 for(const sentence of sentences){
  const walker=document.createTreeWalker(sentence,NodeFilter.SHOW_TEXT),texts=[],words=[];
  while(walker.nextNode())if(!walker.currentNode.parentElement.closest('.sr-only'))texts.push(walker.currentNode);
  for(const text of texts){
   const fragment=document.createDocumentFragment();
   // Keep whitespace verbatim and preserve natural break opportunities at dashes.
   for(const part of text.textContent.match(/\s+|[—-]|[^\s—-]+/g)||[]){
    if(/^\s+$/.test(part)){fragment.append(document.createTextNode(part));continue;}
    const word=document.createElement('span');word.className='story-word';word.textContent=part;
    fragment.append(word);words.push(word);owners.set(word,sentence);
   }
   text.replaceWith(fragment);
  }
  groups.set(sentence,words);sentence.dataset.storyState='pending';
 }
 const items=[...owners.keys(),...document.querySelectorAll('.bio-cutout,.illuminated-initial')];
 const pending=new Set(items),active=new Map(),tails=new Map();let frame=0;
 function settle(node){
  pending.delete(node);const animation=active.get(node);active.delete(node);animation?.cancel();node.dataset.storyState='shown';
  const owner=owners.get(node);
  if(owner&&groups.get(owner).every(word=>word.dataset.storyState==='shown')){owner.dataset.storyState='shown';tails.delete(owner);}
 }
 function cleanup(){if(pending.size||active.size)return;removeEventListener('scroll',schedule);removeEventListener('resize',resize);}
 function showAll(){cancelAnimationFrame(frame);frame=0;items.forEach(settle);cleanup();}
 function update(){
  frame=0;if(document.hidden||reduced.matches){showAll();return;}
  // Collect all geometry before writing animation state. Each visible portion of
  // a sentence gets a bounded wave, so long sentences never impose a long wait.
  const entering=[...pending].map(node=>({node,rect:node.getBoundingClientRect()})).filter(item=>item.rect.top<innerHeight*.88);
  const firstTop=Math.min(...entering.filter(item=>item.rect.top>=0).map(item=>item.rect.top));
  const waves=new Map(),delays=new Map();
  for(const item of entering){
   const owner=owners.get(item.node);if(!owner||item.rect.top<0)continue;
   if(!waves.has(owner))waves.set(owner,[]);waves.get(owner).push(item);
  }
  const now=performance.now();
  for(const [owner,wave] of waves){
   wave.sort((a,b)=>Math.abs(a.rect.top-b.rect.top)>2?a.rect.top-b.rect.top:a.rect.left-b.rect.left);
   let weight=0;const weights=wave.map((item,i)=>{if(i)weight+=1+(item.rect.top>wave[i-1].rect.top+2?.8:0);return weight;});
   const step=Math.min(45,650/Math.max(1,weight,groups.get(owner).length-1));
   const base=Math.max(Math.min(Math.max(0,Math.round((wave[0].rect.top-firstTop)/72))*120,360),tails.has(owner)?tails.get(owner)-now+step:0);
   wave.forEach((item,i)=>delays.set(item.node,base+weights[i]*step));
   // Newly scrolled-in rows cannot jump ahead of this sentence's queued words.
   tails.set(owner,now+base+weight*step);
  }
  for(const {node,rect} of entering){
   pending.delete(node);if(rect.top<0){settle(node);continue;}
   node.dataset.storyState='revealing';const owner=owners.get(node);if(owner)owner.dataset.storyState='revealing';
   const delay=delays.get(node)??Math.min(Math.max(0,Math.round((rect.top-firstTop)/72))*120,360);
   const animation=node.animate([{opacity:0,filter:`blur(${owner?4:0}px)`},{opacity:1,filter:'blur(0px)'}],{duration:1400,delay,easing:'cubic-bezier(.25,.1,.25,1)',fill:'both'});
   active.set(node,animation);animation.finished.then(()=>{if(active.get(node)===animation){settle(node);cleanup();}},()=>{});
  }
  for(const [node] of active)if(node.getBoundingClientRect().bottom<0)settle(node);
  cleanup();
 }
 function schedule(){if(!frame&&(pending.size||active.size))frame=requestAnimationFrame(update);}
 function resize(){
  // Don't replay an in-flight wave in the wrong order after line wrapping changes.
  for(const [sentence,words] of groups)if(sentence.dataset.storyState==='revealing')words.forEach(settle);
  schedule();cleanup();
 }
 items.forEach(node=>node.dataset.storyState='pending');
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',resize);
 document.addEventListener('focusin',event=>{const sentence=event.target.closest('.story-sentence');if(groups.has(sentence)){groups.get(sentence).forEach(settle);cleanup();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)showAll();});
 addEventListener('pagehide',showAll);addEventListener('beforeprint',showAll);reduced.addEventListener('change',()=>{if(reduced.matches)showAll();});
 document.fonts.ready.then(schedule);
 document.querySelectorAll('.bio-cutout').forEach(image=>image.addEventListener('load',schedule,{once:true}));
 update();
})();
