// Grouped masonry with artwork last. Source order becomes the phone reading order.
(()=>{
 'use strict';
 const grid=document.querySelector('.play-grid');if(!grid)return;
 const items=[...grid.children];let frame=0,signature='';
 function layout(){
  frame=0;const css=getComputedStyle(grid),columns=+css.getPropertyValue('--columns'),width=grid.clientWidth,gap=parseFloat(css.columnGap),rowGap=parseFloat(css.rowGap);
  if(!width)return;
  if(columns===1){delete grid.dataset.masonry;grid.style.height='';items.forEach(n=>n.removeAttribute('style'));return;}
  const cell=(width-(columns-1)*gap)/columns,heights=Array(columns).fill(0),groups=new Map();
  grid.dataset.masonry='true';items.forEach(n=>n.style.width=cell+'px');
  const sizes=items.map(n=>n.getBoundingClientRect().height);
  items.forEach((item,i)=>{
   let col=+item.dataset.column;
   if(columns===2){const group=item.dataset.group;if(!groups.has(group))groups.set(group,heights.indexOf(Math.min(...heights)));col=groups.get(group);}
   item.style.left=col*(cell+gap)+'px';item.style.top=heights[col]+'px';heights[col]+=sizes[i]+rowGap;
  });
  grid.style.height=Math.max(...heights)-rowGap+'px';
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(layout);}
 new ResizeObserver(()=>{const next=grid.clientWidth+':'+getComputedStyle(grid).getPropertyValue('--columns');if(next!==signature){signature=next;schedule();}}).observe(grid);
 items.forEach(n=>n.querySelector('img,video').addEventListener(n.querySelector('video')?'loadedmetadata':'load',schedule));
 layout();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),videos=[...grid.querySelectorAll('video')],visible=new Set();
 let away=false;
 function refresh(){
  for(const video of videos){
   const allowed=visible.has(video)&&!document.hidden&&!away&&!reduced.matches&&!document.documentElement.classList.contains('play-viewer-open');
   if(allowed){video.muted=true;video.play().catch(()=>{});}else video.pause();
  }
 }
 for(const video of videos){video.controls=false;video.muted=true;video.addEventListener('play',()=>{if(reduced.matches||document.hidden||away||!visible.has(video)||document.documentElement.classList.contains('play-viewer-open'))video.pause();});}
 const observer=new IntersectionObserver(entries=>{for(const e of entries)e.isIntersecting?visible.add(e.target):visible.delete(e.target);refresh();},{threshold:0});
 videos.forEach(v=>observer.observe(v));
 document.addEventListener('play-viewer-change',refresh);
 reduced.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);
 addEventListener('pagehide',()=>{away=true;refresh();});
 addEventListener('pageshow',()=>{away=false;refresh();schedule();});
})();
