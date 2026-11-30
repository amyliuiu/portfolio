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
 const pending=new Set(items),active=new Map();let frame=0;
 function settle(node){
  pending.delete(node);const animation=active.get(node);active.delete(node);animation?.cancel();node.dataset.storyState='shown';
  const owner=owners.get(node);
  if(owner&&groups.get(owner).every(word=>word.dataset.storyState==='shown')){owner.dataset.storyState='shown';schedule();}
 }
 function cleanup(){if(pending.size||active.size)return;removeEventListener('scroll',schedule);removeEventListener('resize',schedule);}
 function showAll(){items.forEach(settle);cancelAnimationFrame(frame);frame=0;cleanup();}
 function animate(node,duration,delay){
  pending.delete(node);node.dataset.storyState='revealing';
  const animation=node.animate([{opacity:0,filter:`blur(${owners.has(node)?4:0}px)`},{opacity:1,filter:'blur(0px)'}],{duration,delay,easing:'cubic-bezier(.25,.1,.25,1)',fill:'both'});
  active.set(node,animation);animation.finished.then(()=>{if(active.get(node)===animation){settle(node);cleanup();}},()=>{});
 }
 function update(){
  frame=0;if(document.hidden||reduced.matches){showAll();return;}
  const cutoff=innerHeight*.88;
  const next=sentences.find(sentence=>sentence.dataset.storyState!=='shown');
  const canStart=next?.dataset.storyState==='pending'&&next.getBoundingClientRect().top<cutoff;
  const wave=canStart?groups.get(next).map(node=>({node,rect:node.getBoundingClientRect()})):[];
  const photos=[...pending].filter(node=>!owners.has(node)).map(node=>({node,rect:node.getBoundingClientRect()})).filter(item=>item.rect.top<cutoff);
  const firstTop=Math.min(...[...photos,...wave].filter(item=>item.rect.top>=0).map(item=>item.rect.top));
  // One entire sentence at a time: a 300ms reading-order wave + 700ms fade.
  // Scrolling changes eligibility only; it never skips or accelerates queued text.
  if(canStart){
   next.dataset.storyState='revealing';
   let weight=0;const weights=wave.map((item,i)=>{if(i)weight+=1+(item.rect.top>wave[i-1].rect.top+2?.8:0);return weight;});
   wave.forEach((item,i)=>animate(item.node,700,weight?300*weights[i]/weight:0));
  }
  // Photos keep their 1.4s fades; the initial follows the faster opening text.
  for(const {node,rect} of photos)animate(node,node.matches('.illuminated-initial')?700:1400,Number.isFinite(firstTop)?Math.min(Math.max(0,Math.round((rect.top-firstTop)/72))*120,360):0);
  cleanup();
 }
 function schedule(){if(!frame&&(pending.size||active.size))frame=requestAnimationFrame(update);}
 items.forEach(node=>node.dataset.storyState='pending');
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
 document.addEventListener('focusin',event=>{const sentence=event.target.closest('.story-sentence');if(groups.has(sentence)){groups.get(sentence).forEach(settle);cleanup();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)showAll();});
 addEventListener('pagehide',showAll);addEventListener('beforeprint',showAll);reduced.addEventListener('change',()=>{if(reduced.matches)showAll();});
 document.fonts.ready.then(schedule);
 document.querySelectorAll('.bio-cutout').forEach(image=>image.addEventListener('load',schedule,{once:true}));
 update();
})();
