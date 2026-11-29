// One temporary still per transition. Media scales uniformly; only the plain stage changes aspect ratio.
(()=>{
 'use strict';
 const rect=r=>({left:r.left,top:r.top,width:r.width,height:r.height,right:r.right,bottom:r.bottom});
 function measure(stage){
  const media=stage.querySelector('video,img');if(!media)return null;
  const bounds=rect(stage.getBoundingClientRect()),box=media.getBoundingClientRect(),style=getComputedStyle(media);
  const width=media.videoWidth||media.naturalWidth||Number(media.getAttribute('width')),height=media.videoHeight||media.naturalHeight||Number(media.getAttribute('height'));
  if(!width||!height||!box.width||!bounds.width)return null;
  const scale=(style.objectFit==='cover'?Math.max:Math.min)(box.width/width,box.height/height),w=width*scale,h=height*scale;
  const pos=style.objectPosition.split(' '),offset=(value,space)=>value.endsWith('%')?parseFloat(value)*space/100:parseFloat(value)||0;
  const skin=getComputedStyle(media.closest('.phone-screen')||media),surface=getComputedStyle(stage);
  const gallery=stage.closest('.viewer-gallery'),view=gallery?.getBoundingClientRect(),panel=stage.closest('.project-panel')?.getBoundingClientRect();
  const clip={left:Math.max(0,bounds.left,view?.left||0),top:Math.max(0,bounds.top,view?.top||0,panel?.top||0),right:Math.min(innerWidth,bounds.right,view?.right??innerWidth),bottom:Math.min(innerHeight,bounds.bottom,view?.bottom??innerHeight,panel?.bottom??innerHeight)};
  return {bounds,clip,visible:clip.right>clip.left&&clip.bottom>clip.top,media,paint:{left:box.left+offset(pos[0],box.width-w),top:box.top+offset(pos[1]||'50%',box.height-h),width:w,height:h},radius:surface.borderTopLeftRadius,background:surface.backgroundColor,skin:{radius:skin.borderTopLeftRadius,shadow:skin.boxShadow,background:skin.backgroundColor}};
 }
 function still(media){
  if(media.tagName==='IMG'){
   if(!media.complete||!media.naturalWidth)return null;
   const image=new Image();image.src=media.currentSrc||media.src;image.alt='';return image;
  }
  if(media.readyState>=2){
   try{const canvas=document.createElement('canvas'),scale=Math.min(1,1280/Math.max(media.videoWidth,media.videoHeight));canvas.width=Math.round(media.videoWidth*scale);canvas.height=Math.round(media.videoHeight*scale);canvas.getContext('2d').drawImage(media,0,0,canvas.width,canvas.height);return canvas;}catch{}
  }
  if(!media.poster)return null;
  const image=new Image();image.src=media.poster;image.alt='';return image.complete?image:null;
 }
 function create(dialog,from,to,animate){
  if(!from||!to)return null;
  const pixels=still(from.media);if(!pixels)return null;
  const a=from.bounds,b=to.bounds,left=Math.min(a.left,b.left),top=Math.min(a.top,b.top),width=Math.max(a.right,b.right)-left,height=Math.max(a.bottom,b.bottom)-top;
  const host=document.createElement('div');host.className='viewer-flight';host.inert=true;host.setAttribute('aria-hidden','true');
  host.style.cssText=`left:${left}px;top:${top}px;width:${width}px;height:${height}px;`;
  const background=document.createElement('div'),content=document.createElement('div');background.className='flight-background';content.className='flight-content';
  background.style.cssText=`width:${b.width}px;height:${b.height}px;background:${to.background};`;
  content.style.cssText=`width:${to.paint.width}px;height:${to.paint.height}px;background:${to.skin.background};border-radius:${to.skin.radius};box-shadow:${to.skin.shadow};`;
  content.append(pixels);host.append(background,content);dialog.append(host);
  const clip=s=>`inset(${s.clip.top-top}px ${left+width-s.clip.right}px ${top+height-s.clip.bottom}px ${s.clip.left-left}px round ${s.radius})`;
  const surface=s=>`translate(${s.bounds.left-left}px,${s.bounds.top-top}px) scale(${s.bounds.width/b.width},${s.bounds.height/b.height})`;
  const transform=s=>`translate(${s.paint.left-left}px,${s.paint.top-top}px) scale(${s.paint.width/to.paint.width})`;
  const ratio=from.paint.width/to.paint.width;
  const tasks=[animate(host,[{clipPath:clip(from)},{clipPath:clip(to)}]),animate(background,[{transform:surface(from),backgroundColor:from.background},{transform:surface(to),backgroundColor:to.background}]),animate(content,[{transform:transform(from),borderRadius:parseFloat(from.skin.radius)/ratio+'px'},{transform:transform(to),borderRadius:to.skin.radius}])];
  return {node:host,tasks};
 }
 window.ProjectFlight=Object.freeze({measure,create});
})();
