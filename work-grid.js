// Shortest-column masonry; DOM, keyboard and viewer order remain editorial.
(()=>{
 const grid=document.querySelector('.work-grid');if(!grid)return;
 const cards=[...grid.children];let frame=0;
 function layout(){
  frame=0;const css=getComputedStyle(grid),columns=+css.getPropertyValue('--columns'),width=grid.clientWidth,gap=parseFloat(css.columnGap),rowGap=parseFloat(css.rowGap);if(!width)return;
  if(columns===1){delete grid.dataset.masonry;grid.style.height='';cards.forEach(n=>{n.style.width='';n.style.left='';n.style.top='';});return;}
  const cell=(width-(columns-1)*gap)/columns,heights=Array(columns).fill(0);
  grid.dataset.masonry='true';cards.forEach(n=>n.style.width=cell+'px');
  // Computed heights exclude hover transforms, so hovering cannot shift neighbors.
  const sizes=cards.map(n=>parseFloat(getComputedStyle(n).height));
  cards.forEach((card,i)=>{const col=heights.indexOf(Math.min(...heights));card.style.left=col*(cell+gap)+'px';card.style.top=heights[col]+'px';heights[col]+=sizes[i]+rowGap;});
  grid.style.height=Math.max(...heights)-rowGap+'px';
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(layout);}
 const observer=new ResizeObserver(schedule);observer.observe(grid);cards.forEach(n=>observer.observe(n));
 document.fonts.ready.then(schedule);addEventListener('pageshow',schedule);layout();
})();
