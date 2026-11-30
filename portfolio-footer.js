/* Shared native-pixel footer: the homepage arrival and C1 hover, unchanged. */
(()=>{
 'use strict';
 const root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const control=window.PortfolioMotionControl??(window.PortfolioMotionControl=document.createElement('button'));
 if(!control.hasAttribute('aria-pressed'))control.setAttribute('aria-pressed','true');
 const container=document.querySelector('.footer-art');
 let geometry=null,stitches=[],palette=null,svg=null,canvas=null,ctx=null,frame=0,start=0,next=0,played=false,active=false,footerHover=null;
 let footerSample=null,footerSignature="";
 window.PortfolioFooterWeave={getGeometry:()=>geometry,sampleCell:(col,row)=>footerSample?.(col,row)??null};
 function startFooterHover(){
  if(footerHover||!geometry||!svg||!played||active||reduced.matches||document.hidden||control.getAttribute('aria-pressed')==='false')return;
  footerHover=window.FooterPlaidThreads.create({
   field:svg,landing:container.closest('.page-footer'),control,
   sampleCell:footerSample,
   pointerPosition:event=>{const r=svg.getBoundingClientRect();return {x:event.clientX-r.left,y:geometry.fadeEnd-(event.clientY-r.top)};},
  });
  // Static, arrival, and hover share the footer’s native-pixel sampler and coordinates.
  footerHover.refresh({...geometry,height:geometry.fadeEnd});
 }
 function finish(enableHover=true){
  cancelAnimationFrame(frame);frame=0;canvas?.remove();canvas=ctx=null;active=false;
  if(svg)svg.style.visibility='visible';container.dataset.state='settled';
  if(enableHover)startFooterHover();
 }
 function buildFooter(){
  const api=window.PortfolioWeave;if(!api?.getGeometry())return;
  const source=api.getGeometry(),{width,cell}=source;
  const fadeEnd=Math.max(cell,Math.floor(container.getBoundingClientRect().height/cell)*cell),signature=`${width}:${fadeEnd}`;
  if(signature===footerSignature)return;footerSignature=signature;
  const wasPlayed=played;footerHover?.destroy();footerHover=null;finish(false);
  geometry={...source,height:fadeEnd,fadeEnd,textTop:fadeEnd+24};
  footerSample=api.createSampler(geometry);
  root.style.setProperty('--footer-art-height',`${fadeEnd}px`);
  const colors=getComputedStyle(root);
  palette={main:colors.getPropertyValue('--plaid-main').trim(),accent:colors.getPropertyValue('--plaid-accent').trim()};
  const definitions=[],rows=[];
  for(let row=0;row*cell<fadeEnd;row++){
   const paths={main:[],accent:[]};
   for(let col=0;col*cell<Math.min(source.repeat,width);col++){
    const s=footerSample(col,row);if(!s)continue;
    paths[s.color].push(`M${s.x} ${+(s.y-row*cell).toFixed(3)}h${s.size}v${s.size}h-${s.size}z`);
   }
   if(!paths.main.length&&!paths.accent.length)continue;
   const id=`footer-row-${row}`;
   definitions.push(`<pattern id="${id}" width="${source.repeat}" height="${cell}" patternUnits="userSpaceOnUse">`);
   for(const color of ['main','accent'])if(paths[color].length)definitions.push(`<path fill="var(--plaid-${color}, ${palette[color]})" d="${paths[color].join('')}"/>`);
   definitions.push('</pattern>');rows.push(`<rect y="${row*cell}" width="${width}" height="${cell}" fill="url(#${id})"/>`);
  }
  svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('width',width);svg.setAttribute('height',fadeEnd);svg.setAttribute('viewBox',`0 0 ${width} ${fadeEnd}`);
  svg.innerHTML=`<defs>${definitions.join('')}</defs><g data-static-plaid>${rows.join('')}</g>`;container.replaceChildren(svg);
  stitches=[];
  for(let row=0;row*cell<fadeEnd;row++)for(let col=0;col*cell<width;col++){
   const s=footerSample(col,row);if(!s)continue;
   const at=window.HomePixelEntrance.math.arrivalAt(col,row,fadeEnd,cell)+650*(1-2*row*cell/fadeEnd);
   stitches.push({...s,y:fadeEnd-s.y-s.size,at});
  }
  stitches.sort((a,b)=>a.at-b.at);
  if(wasPlayed||reduced.matches||control.getAttribute('aria-pressed')==='false'){played=true;finish();}
  else{svg.style.visibility='hidden';container.dataset.state='waiting';checkFooter();}
 }
 function checkFooter(){
  if(!geometry||played||document.hidden)return;
  const r=container.getBoundingClientRect();if(r.top<innerHeight-32&&r.bottom>0)startFooter();
 }
 function startFooter(){
  played=true;
  if(reduced.matches||control.getAttribute('aria-pressed')==='false'){finish();return;}
  active=true;next=0;canvas=document.createElement('canvas');canvas.dataset.motion='footer-arrival';canvas.setAttribute('aria-hidden','true');
  const dpr=Math.min(devicePixelRatio||1,3);canvas.width=geometry.width*dpr;canvas.height=geometry.fadeEnd*dpr;canvas.style.width=geometry.width+'px';canvas.style.height=geometry.fadeEnd+'px';
  ctx=canvas.getContext('2d');if(!ctx){finish();return;}ctx.setTransform(dpr,0,0,dpr,0,0);container.append(canvas);start=performance.now();container.dataset.state='arriving';frame=requestAnimationFrame(tick);
 }
 function tick(now){
  if(!active)return;
  const elapsed=now-start;if(elapsed>=1200){finish();return;}
  const paths={main:new Path2D(),accent:new Path2D()};
  while(next<stitches.length&&stitches[next].at<=elapsed){const s=stitches[next++];paths[s.color].rect(s.x,s.y,s.size,s.size);}
  ctx.globalAlpha=1;ctx.fillStyle=palette.main;ctx.fill(paths.main);ctx.fillStyle=palette.accent;ctx.fill(paths.accent);
  canvas.dataset.shown=next;canvas.dataset.total=stitches.length;frame=requestAnimationFrame(tick);
 }
 new IntersectionObserver(checkFooter,{threshold:[0,.05,.2]}).observe(container);
 new ResizeObserver(buildFooter).observe(container);
 addEventListener('plaid:rendered',buildFooter);buildFooter();
 reduced.addEventListener('change',()=>{if(reduced.matches){played=true;finish();}else queueMicrotask(startFooterHover);});
 control.addEventListener('click',()=>queueMicrotask(()=>{if(control.getAttribute('aria-pressed')==='false'){played=true;finish();}else startFooterHover();}));
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)finish();else if(!document.hidden){checkFooter();startFooterHover();}});
})();
