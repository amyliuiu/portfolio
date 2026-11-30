/* Figma Pages for dev: one persistent name/nav, scroll-away introduction,
   and a mirrored, sparse-edge-first version of the accepted pixel arrival. */
(() => {
 'use strict';
 const root=document.documentElement,hero=document.querySelector('.landing'),brand=document.querySelector('.brand'),nav=document.querySelector('.primary-nav');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobileNav=matchMedia('(max-width:600px)'),control=window.PortfolioMotionControl;
 const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)};
 const work=document.querySelector('#work'),workLinks=document.querySelectorAll('.primary-nav a[href="#work"],.footer-links a[href="#work"]');
 let nameTop=0,navTop=0,startSize=44,startLine=49.5,navSize=20,scrollFrame=0,workTop=0,headerHeight=80,workActive=false;
 const fontMeasure=document.createElement('canvas').getContext('2d');
 let brandMotion=null;
 const chromeTracks=new Map();
 function placeChrome(node,top,kind){
  let track=chromeTracks.get(node);
  if(mobileNav.matches&&kind==='brand-track'){if(track){track.replaceWith(node);chromeTracks.delete(node);}return;}
  if(!track){track=document.createElement('div');track.className='desktop-chrome-track '+kind;node.before(track);track.append(node);chromeTracks.set(node,track);}
  track.style.top=top+'px';
 }
 function brandTransform(y){
  const p=ease(y/Math.max(1,nameTop-28)),scale=(startSize+(navSize-startSize)*p)/startSize;
  const line=startLine+(24-startLine)*p,baselineOffset=(line-startLine*scale)/2;
  // Brand: desktop uses sticky positioning; mobile retains its native scroll timeline.
  // Navigation uses sticky positioning at every width, starting beside the social links.
  return `translate3d(0,${(mobileNav.matches?Math.max(28,nameTop-y):0)+baselineOffset}px,0) scale(${scale})`;
 }
 function configureBrandMotion(){
  brandMotion?.cancel();brandMotion=null;
  placeChrome(brand,nameTop,'brand-track');placeChrome(nav,navTop,'nav-track');
  brand.style.top=mobileNav.matches?'0px':'28px';brand.style.fontSize=startSize+'px';brand.style.lineHeight=startLine+'px';
  nav.style.top='28px';
  // Safari scrolls asynchronously. Let its scroll timeline own the entire
  // transform, rather than chasing compositor scrolling from JS scroll events.
  if(typeof ScrollTimeline==='function'&&CSS.supports('animation-range','0px 100px')&&nameTop>28){
   try{brandMotion=brand.animate(Array.from({length:101},(_,i)=>({offset:i/100,transform:brandTransform((nameTop-28)*i/100)})),{
    timeline:new ScrollTimeline({source:root,axis:'block'}),rangeStart:'0px',rangeEnd:(nameTop-28)+'px',fill:'both',duration:'auto'
   });}catch{brandMotion?.cancel();brandMotion=null;}
  }
  brand.dataset.scrollDriver=brandMotion?'native':'fallback';
 }
 function measure(){
  workTop=work.getBoundingClientRect().top+scrollY;
  headerHeight=parseFloat(getComputedStyle(root).getPropertyValue('--header-height'));
  nameTop=document.querySelector('.name-space').getBoundingClientRect().top+scrollY;
  navTop=document.querySelector('.nav-anchor').getBoundingClientRect().top+scrollY;
  const css=getComputedStyle(document.querySelector('.intro>p'));startSize=parseFloat(css.fontSize);startLine=parseFloat(css.lineHeight);
  const navCSS=getComputedStyle(nav);navSize=parseFloat(navCSS.fontSize);
  // Use one cap-height reference on every page. Descenders such as Play's
  // “y” must not pull the marker below the main body of the letters.
  if(fontMeasure){
   fontMeasure.font=`${navCSS.fontSize} ${navCSS.fontFamily}`;
   const m=fontMeasure.measureText('H');
   const offset=(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent-m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2;
   nav.style.setProperty('--marker-shift',`${Number.isFinite(offset)?offset:0}px`);
  }
  configureBrandMotion();
  update();
 }
 function update(){
  scrollFrame=0;const y=scrollY,p=ease(y/Math.max(1,nameTop-28));
  if(!brandMotion)brand.style.transform=brandTransform(y);
  root.style.setProperty('--hero-opacity',String(1-p));document.body.classList.toggle('is-docked',y>=nameTop-28);
  // Reveal the bar and marker together over the last 120px before Work reaches
  // the header. This reverses on return scroll, independent of load animations.
  const workProgress=ease((y-(workTop-headerHeight-120))/120);
  root.style.setProperty('--work-progress',String(reduced.matches?(workProgress>0?1:0):workProgress));
  const activeWork=workProgress>0;
  if(activeWork!==workActive){workActive=activeWork;workLinks.forEach(a=>{if(workActive)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});}
  document.querySelector('.intro').style.visibility=p===1?'hidden':'visible';
 }
 addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(update)},{passive:true});
 new ResizeObserver(measure).observe(hero);document.fonts.ready.then(measure);mobileNav.addEventListener('change',measure);measure();
 reduced.addEventListener('change',update);

})();
