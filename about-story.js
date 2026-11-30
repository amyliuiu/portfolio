// Preview-only, once-per-sentence reveals. Inline spans preserve silhouette wrapping.
(()=>{
 'use strict';
 const sentences=[...document.querySelectorAll('.story-sentence')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!sentences.length||reduced.matches||!Element.prototype.animate)return;
 const pending=new Set(sentences),active=new Map();let frame=0;
 function settle(node){
  pending.delete(node);const a=active.get(node);active.delete(node);a?.cancel();node.dataset.storyState='shown';
 }
 function cleanup(){if(pending.size||active.size)return;removeEventListener('scroll',schedule);removeEventListener('resize',schedule);}
 function showAll(){cancelAnimationFrame(frame);frame=0;sentences.forEach(settle);cleanup();}
 function update(){
  frame=0;if(document.hidden||reduced.matches){showAll();return;}
  const cutoff=innerHeight*.88;
  // Read all geometry first, then write animation state.
  const entering=[...pending].map(node=>({node,rect:node.getBoundingClientRect()})).filter(item=>item.rect.top<cutoff);
  let order=0;
  for(const {node,rect} of entering){
   pending.delete(node);
   if(rect.top<0){settle(node);continue;}
   node.dataset.storyState='revealing';
   const a=node.animate([{opacity:0,filter:'blur(4px)'},{opacity:1,filter:'blur(0px)'}],{duration:620,delay:Math.min(order++*85,255),easing:'cubic-bezier(.2,.65,.3,1)',fill:'both'});
   active.set(node,a);a.finished.then(()=>{if(active.get(node)===a){settle(node);cleanup();}},()=>{});
  }
  // Fast scrolling must not leave an earlier sentence blurry above the viewport.
  for(const [node] of active)if(node.getBoundingClientRect().bottom<0)settle(node);
  cleanup();
 }
 function schedule(){if(!frame&&(pending.size||active.size))frame=requestAnimationFrame(update);}
 sentences.forEach(node=>node.dataset.storyState='pending');
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
 document.addEventListener('focusin',event=>{const sentence=event.target.closest('.story-sentence');if(sentence){settle(sentence);cleanup();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)showAll();});
 addEventListener('pagehide',showAll);addEventListener('beforeprint',showAll);reduced.addEventListener('change',()=>{if(reduced.matches)showAll();});
 document.fonts.ready.then(schedule);
 document.querySelectorAll('.bio-cutout').forEach(image=>image.addEventListener('load',schedule,{once:true}));
 update();
})();
