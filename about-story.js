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
 const photos=[...document.querySelectorAll('.bio-cutout,.illuminated-initial')];
 const items=[...owners.keys(),...photos],pending=new Set(items),active=new Map();
 let frame=0,started=false,bootTimer=0,lineTail=0;
 function settle(node){
  pending.delete(node);const animation=active.get(node);active.delete(node);animation?.cancel();node.dataset.storyState='shown';
  const owner=owners.get(node);
  if(owner&&groups.get(owner).every(word=>word.dataset.storyState==='shown'))owner.dataset.storyState='shown';
 }
 function cleanup(){if(pending.size||active.size)return;removeEventListener('scroll',schedule);removeEventListener('resize',schedule);}
 function showAll(){started=true;clearTimeout(bootTimer);items.forEach(settle);cancelAnimationFrame(frame);frame=0;cleanup();}
 function animate(node,duration,delay,mode){
  pending.delete(node);node.dataset.storyState='revealing';node.dataset.storyReveal=mode;
  const owner=owners.get(node);if(owner)owner.dataset.storyState='revealing';
  const animation=node.animate([{opacity:0,filter:`blur(${owner?4:0}px)`},{opacity:1,filter:'blur(0px)'}],{duration,delay,easing:'cubic-bezier(.25,.1,.25,1)',fill:'both'});
  active.set(node,animation);animation.finished.then(()=>{if(active.get(node)===animation){settle(node);cleanup();}},()=>{});
 }
 function update(initial=false){
  frame=0;if(!started)return;if(document.hidden||reduced.matches){showAll();return;}
  const cutoff=initial?innerHeight:innerHeight*.88;
  const allWords=[...owners.keys()].map(node=>({node,rect:node.getBoundingClientRect()}));
  const entering=allWords.filter(item=>pending.has(item.node)&&item.rect.top<cutoff);
  const imageRects=photos.filter(node=>pending.has(node)).map(node=>({node,rect:node.getBoundingClientRect()}));
  const plans=new Map(),rows=[];
  entering.sort((a,b)=>Math.abs(a.rect.top-b.rect.top)>2?a.rect.top-b.rect.top:a.rect.left-b.rect.left);
  for(const item of entering){
   let row=rows.at(-1);if(!row||Math.abs(row[0].rect.top-item.rect.top)>2){row=[];rows.push(row);}row.push(item);
  }
  const now=performance.now(),base=initial||!lineTail?0:Math.max(0,lineTail-now+90),rowStep=Math.min(90,240/Math.max(1,rows.length-1));
  rows.forEach((row,index)=>{
   const delay=initial?0:base+index*rowStep;
   row.forEach((item,i)=>plans.set(item.node,{duration:initial?600:700,delay:delay+(initial?0:160*i/Math.max(1,row.length-1)),mode:initial?'initial':'scroll',rowDelay:delay}));
  });
  if(!initial&&rows.length)lineTail=now+base+(rows.length-1)*rowStep;
  // Pair each cutout with the nearest visual text row, rather than its DOM
  // paragraph: floats can extend alongside a later paragraph at narrow widths.
  const imagePlans=[];
  for(const {node,rect} of imageRects){
   if(rect.top>=(initial?cutoff:innerHeight))continue;
   if(initial){imagePlans.push({node,duration:600,delay:0,mode:'initial'});continue;}
   let anchor=null,distance=Infinity;
   for(const item of allWords){const d=Math.abs(item.rect.top-rect.top);if(d<distance-2){anchor=item.node;distance=d;}}
   if(!anchor)continue;
   const plan=plans.get(anchor);
   if(plan)imagePlans.push({node,duration:860,delay:plan.rowDelay,mode:'scroll'});
   else if(!pending.has(anchor))imagePlans.push({node,duration:860,delay:0,mode:'scroll'});
  }
  for(const [node,plan] of plans)animate(node,plan.duration,plan.delay,plan.mode);
  for(const plan of imagePlans)animate(plan.node,plan.duration,plan.delay,plan.mode);
  cleanup();
 }
 function schedule(){if(started&&!frame&&(pending.size||active.size))frame=requestAnimationFrame(()=>update());}
 function start(){if(started)return;started=true;clearTimeout(bootTimer);update(true);}
 items.forEach(node=>node.dataset.storyState='pending');
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
 document.addEventListener('focusin',event=>{const sentence=event.target.closest('.story-sentence');if(groups.has(sentence)){groups.get(sentence).forEach(settle);cleanup();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)showAll();});
 addEventListener('pagehide',showAll);addEventListener('beforeprint',showAll);reduced.addEventListener('change',()=>{if(reduced.matches)showAll();});
 document.querySelectorAll('.bio-cutout').forEach(image=>image.addEventListener('load',schedule,{once:true}));
 // Measure real font metrics before classifying the first screen, with a bounded
 // fallback so slow font delivery cannot strand readable content.
 bootTimer=setTimeout(start,700);document.fonts.ready.then(start,start);
})();
