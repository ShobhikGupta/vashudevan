/* Shared VMG editorial navigation, market ticker and lazy globe. */
import markets from './vmg-network-data.js?v=20261220-grid6';
const mobileApproach=matchMedia("(max-width:768px)");
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function span(m){const n=document.createElement('span');n.textContent=m.name;n.dataset.marketStatus=m.status;return n}
document.querySelectorAll('[data-vmg-markets]').forEach(g=>{g.replaceChildren(...markets.map(span));if(g.matches('.country-ticker-group')){const clone=g.cloneNode(true);clone.setAttribute('aria-hidden','true');g.parentElement.append(clone)}});
document.querySelectorAll('.vmg-approach-visual>img').forEach(img=>{const hide=()=>{img.hidden=true};img.addEventListener('error',hide,{once:true});if(img.complete&&!img.naturalWidth)hide()});
document.querySelectorAll('[data-vmg-approach]').forEach(root=>{
const tabs=[...root.querySelectorAll('[role=tab]')], panels=[...root.querySelectorAll('[role=tabpanel]')];let active=0,start=null,animation,timer=0,visible=false,paused=false,interactionUntil=0;
// Temporarily clear only floating items that would cover an interactive control.
const controls = root.querySelectorAll('.vmg-approach-controls, .vmg-globe-controls, .vmg-approach-panel a, [data-mobile-detail], .vmg-approach-tabs');
let checkFrame = 0;
function checkFloatingItems(){
  if(checkFrame) return;
  checkFrame = requestAnimationFrame(()=>{
    checkFrame = 0;
    const boxes = [...controls].filter(el=>!el.closest('[hidden]')).map(el=>el.getBoundingClientRect()).filter(b=>b.width && b.height);
    document.querySelectorAll('#vmg-help .vmg-help-trigger, #vmg-help .vmg-bot-greeting, #back-to-top').forEach(el=>{
      const b=el.getBoundingClientRect();
      const conflict=boxes.some(c=>c.bottom>b.top-4 && c.top<b.bottom+4 && c.left<b.right && c.right>b.left);
      el.classList.toggle('vmg-control-conflict', conflict && !el.matches(':focus-within,[aria-expanded=true]'));
    });
  });
}
window.addEventListener('scroll',checkFloatingItems,{passive:true});
window.addEventListener('resize',checkFloatingItems);
document.addEventListener('vmg:approach-change',checkFloatingItems);
root.addEventListener('animationend',checkFloatingItems);
window.addEventListener('load',checkFloatingItems);
const auto=root.querySelector("[data-auto]");
function schedule(){clearTimeout(timer);if(reduced.matches||paused||!visible||document.hidden||document.querySelector('.vmg-approach-detail-dialog[open]'))return;timer=setTimeout(()=>{if(Date.now()<interactionUntil||root.querySelector("[data-vmg-globe] select:focus")){schedule();return}show(active+1);},4000)}
function manual(n,focus=false){interactionUntil=Date.now()+6500;show(n,focus)}
// The compact mobile cards reveal the existing full copy without changing desktop content.
const detailDialog=document.createElement('dialog');detailDialog.className='vmg-approach-detail-dialog';detailDialog.setAttribute('aria-label','VMG Approach details');
detailDialog.innerHTML='<div class="vmg-detail-head"><h2></h2><button type="button" aria-label="Close details">×</button></div><div class="vmg-detail-content"></div>';document.body.append(detailDialog);
let detailReturn=null;
root.querySelectorAll('[data-mobile-detail]').forEach(button=>button.addEventListener('click',()=>{detailReturn=button;const about=button.dataset.mobileDetail==='about';detailDialog.querySelector('h2').textContent=about?'Who We Are':'How We Work';const content=detailDialog.querySelector('.vmg-detail-content');content.replaceChildren();if(about){const p=root.querySelector('.home-about-lead').cloneNode(true),caps=root.querySelector('.home-capabilities').cloneNode(true);p.removeAttribute('class');caps.removeAttribute('class');caps.querySelectorAll('.home-reveal').forEach(x=>x.classList.remove('home-reveal'));content.append(p,caps)}else{const list=document.createElement('ol');root.querySelectorAll('.vmg-journey-stage li').forEach(item=>list.append(item.cloneNode(true)));content.append(list)}detailDialog.showModal();schedule()}));
detailDialog.querySelector('button').addEventListener('click',()=>detailDialog.close());detailDialog.addEventListener('close',()=>{detailReturn?.focus({preventScroll:true});schedule()});
function syncAuto(){if(auto){auto.textContent=paused?"Play":"Pause";auto.setAttribute("aria-label",paused?"Resume automatic slide rotation":"Pause automatic slide rotation");auto.hidden=reduced.matches}schedule()}
auto?.addEventListener("click",()=>{paused=!paused;interactionUntil=0;syncAuto()});
root.addEventListener("pointerdown",e=>{if(e.target.closest("[data-vmg-globe]")){interactionUntil=Date.now()+12000;schedule()}},{passive:true});
if("IntersectionObserver" in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()},{threshold:.25}).observe(root);else visible=true;
document.addEventListener("visibilitychange",schedule);mobileApproach.addEventListener("change",syncAuto);reduced.addEventListener("change",syncAuto);
function show(n,focus=false,initial=false){n=(n+4)%4;const direction=n>=active?1:-1;active=n;root.querySelector('.vmg-approach-shell').dataset.active=String(n);tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===n));t.tabIndex=i===n?0:-1;panels[i].hidden=i!==n;panels[i].inert=i!==n;panels[i].setAttribute('aria-hidden',String(i!==n))});root.querySelector('[data-progress]').textContent='0'+(n+1)+' / 04';if(focus)tabs[n].focus({preventScroll:true});const rail=tabs[n].parentElement;if(rail.scrollWidth>rail.clientWidth)rail.scrollTo({left:tabs[n].offsetLeft-rail.offsetLeft,behavior:reduced.matches?'auto':'smooth'});animation?.cancel();if(!initial&&!reduced.matches&&panels[n].animate)animation=panels[n].animate([{opacity:0,transform:'translateX('+direction*12+'px)'},{opacity:1,transform:'none'}],{duration:mobileApproach.matches?340:240,easing:'cubic-bezier(.22,1,.36,1)'});document.dispatchEvent(new Event('vmg:approach-change'));schedule()}
tabs.forEach((t,i)=>{t.addEventListener('click',()=>manual(i));t.addEventListener('keydown',e=>{const n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:3}[e.key];if(n===undefined)return;e.preventDefault();manual(n,true)})});
root.querySelector('[data-prev]').addEventListener('click',()=>manual(active-1));root.querySelector('[data-next]').addEventListener('click',()=>manual(active+1));
const track=root.querySelector('.vmg-approach-panels');track.addEventListener('touchstart',e=>{if(e.target.closest('a,button,select,[data-vmg-globe]'))return;const t=e.changedTouches[0];start=[t.clientX,t.clientY]},{passive:true});track.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],x=t.clientX-start[0],y=t.clientY-start[1];start=null;if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.4)manual(active+(x<0?1:-1))},{passive:true});track.addEventListener('touchcancel',()=>start=null);
function hash(){if(location.hash==='#locations'){show(3,false,true);root.scrollIntoView({block:'start'})}}show(location.hash==='#locations'?3:0,false,true);window.addEventListener('hashchange',hash);syncAuto();
});
/* Scroll-linked progress for the existing seven-step process, only while visible.
   Content stays readable, the user controls the page and the four editorial tabs. */
document.querySelectorAll('[data-vmg-approach] .home-process-rail').forEach(rail=>{
 const panel=rail.closest('[role=tabpanel]'),steps=[...rail.querySelectorAll('.home-process-step')];
 if(steps.length<2)return;
 const markers=steps.map(step=>step.querySelector('span'));
 if(markers.some(marker=>!marker))return;
 const mobile=matchMedia('(max-width:991px)');
 let frame=0,visible=true;
 const clamp=n=>Math.min(1,Math.max(0,n));
 function draw(){
  frame=0;if(panel.hidden||!rail.clientWidth||document.hidden)return;
  const box=rail.getBoundingClientRect(),points=markers.map(marker=>{
   const r=marker.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};
  });
  const first=points[0],last=points[points.length-1],vertical=mobile.matches;
  const length=Math.max(1,vertical?last.y-first.y:last.x-first.x);
  const start=vertical?first.y:first.x;
  const progress=reduced.matches?1:clamp(vertical?(innerHeight*.75-first.y)/length:(innerHeight*.84-first.y)/Math.max(1,innerHeight*.32));
  rail.style.setProperty('--vmg-process-top',(first.y-box.top)+'px');
  rail.style.setProperty('--vmg-process-left',(first.x-box.left)+'px');
  rail.style.setProperty('--vmg-process-length',length+'px');
  rail.style.setProperty('--vmg-process-progress',String(progress));
  steps.forEach((step,i)=>step.classList.toggle('is-reached',progress>0&&((vertical?points[i].y:points[i].x)-start)/length<=progress+.001));
 }
 function schedule(){if(!frame&&!panel.hidden&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
 rail.classList.add('vmg-process-scroll');
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 reduced.addEventListener?.('change',schedule);
 document.addEventListener('visibilitychange',schedule);
 document.addEventListener('vmg:approach-change',()=>{visible=true;schedule()});
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule()},{threshold:0}).observe(rail);
 if('ResizeObserver' in window)new ResizeObserver(schedule).observe(rail);
 schedule();
});

document.querySelectorAll('[data-vmg-globe]').forEach(root=>{
const frame=root.querySelector('.vmg-globe-frame'),fallback=root.querySelector('img'),select=root.querySelector('select'),toggle=root.querySelector('button'),status=root.querySelector('[data-globe-status]');let canvas=root.querySelector('canvas'),globe,loading=false,failed=false,visible=false,raf=0,last=0,spin=!reduced.matches,drag=null,target=null,selected=markets.findIndex(m=>m.name==='India');
const angles=m=>[Math.PI*1.5-m.lon*Math.PI/180,m.lat*Math.PI/180];let [phi,theta]=angles(markets[selected]);const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));const allowed=()=>visible&&!document.hidden&&!root.closest('[hidden]')&&frame.clientWidth>0;
const markers=()=>markets.map((m,i)=>({location:[m.lat,m.lon],size:i===selected?.052:.027,color:i===selected?[1,.78,.43]:[.95,.61,.30]}));
function options(){select.replaceChildren(...markets.map((m,i)=>{const o=document.createElement("option");o.value=i;o.textContent=m.name;return o}));select.value=selected;}options();

function stop(){cancelAnimationFrame(raf);raf=0;last=0}function kick(){if(!raf&&globe&&allowed()){last=0;raf=requestAnimationFrame(draw)}}
function draw(t){raf=0;if(!allowed()||!globe)return;const dt=last?Math.min(t-last,50):16;last=t;if(target){phi+=wrap(target[0]-phi)*Math.min(1,dt/180);theta+=(target[1]-theta)*Math.min(1,dt/180);if(Math.abs(wrap(target[0]-phi))+Math.abs(target[1]-theta)<.005)target=null}else if(spin&&!drag)phi+=dt*.00011;globe.update({phi,theta});if(spin||target)raf=requestAnimationFrame(draw)}
function setSpin(v){spin=v;toggle.textContent=v?'Pause':'Rotate';toggle.setAttribute('aria-label',v?'Pause globe rotation':'Resume globe rotation');kick()}
function unavailable(){failed=true;stop();canvas.classList.remove('is-ready');fallback.hidden=false;select.disabled=true;toggle.disabled=true;status.textContent='Static network globe · interactive controls unavailable'}
const size=()=>Math.round(frame.clientWidth*Math.min(devicePixelRatio||1,1.5));
async function init(){if(loading||globe||failed||!allowed())return;loading=true;try{const create=(await import('./vmg-mobile-globe.js?v=20261220-grid6')).default;if(!allowed())return;const p=size();canvas.width=p;canvas.height=p;globe=create(canvas,{width:p,height:p,devicePixelRatio:Math.min(devicePixelRatio||1,1.5),phi,theta,dark:1,diffuse:1.1,mapSamples:18000,mapBrightness:7,baseColor:[.65,.72,.79],markerColor:[.96,.64,.32],glowColor:[.18,.28,.39],markers:markers(),scale:1.12,offset:[0,0]});if(!globe||typeof globe.update!=='function')throw Error('WebGL unavailable');canvas.classList.add('is-ready');fallback.hidden=true;select.disabled=false;toggle.disabled=false;setSpin(spin);kick()}catch(e){unavailable();console.warn('VMG globe',e)}finally{loading=false}}
function reconcile(){if(!allowed()){stop();return}if(globe){const p=size();globe.update({width:p,height:p});kick()}else init()}
select.addEventListener('change',()=>{selected=Number(select.value);const m=markets[selected];target=angles(m);setSpin(false);if(reduced.matches){[phi,theta]=target;target=null}globe?.update({markers:markers(),phi,theta});status.textContent=m.name+' · Existing import/export market';kick()});toggle.addEventListener('click',()=>setSpin(!spin));
function bindCanvas(){canvas.addEventListener('pointerdown',e=>{if(!globe)return;drag=[e.clientX,e.clientY];target=null;setSpin(false);canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!drag)return;phi+=(e.clientX-drag[0])*.007;theta=Math.max(-1.4,Math.min(1.4,theta+(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY];kick()});for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,()=>{drag=null;kick()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();unavailable()})}bindCanvas();reduced.addEventListener('change',()=>{if(reduced.matches)setSpin(false)});document.addEventListener('visibilitychange',reconcile);document.addEventListener('vmg:approach-change',reconcile);if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;reconcile()},{threshold:.05}).observe(frame);else{visible=true;reconcile()}if('ResizeObserver'in window)new ResizeObserver(reconcile).observe(frame);else window.addEventListener('resize',reconcile);window.addEventListener('pagehide',e=>{stop();if(!e.persisted)globe?.destroy?.()});window.addEventListener('pageshow',reconcile);
});


/* Native snap carousel, with two presentation-only seam buffers on phones. */
document.querySelectorAll('.home-trade-grid').forEach(track=>{
 const cards=[...track.children];if(cards.length!==3)return;
 let cloneFirst,cloneLast,active=false,visible=false,held=false,paused=false,timer=0,settle=0;
 const pause=document.createElement('button');pause.type='button';pause.className='vmg-trade-auto';pause.textContent='Pause';pause.setAttribute('aria-label','Pause automatic trade cards');track.after(pause);
 const pos=card=>card.getBoundingClientRect().left-track.getBoundingClientRect().left+track.scrollLeft-(track.clientWidth-card.clientWidth)/2;
 const jump=(card,smooth=false)=>track.scrollTo({left:pos(card),behavior:smooth?'smooth':'instant'});
 const nearest=()=>[...track.children].reduce((best,c)=>Math.abs(pos(c)-track.scrollLeft)<Math.abs(pos(best)-track.scrollLeft)?c:best,track.firstElementChild);
 function schedule(){clearTimeout(timer);if(!active||!visible||held||paused||(reduced.matches&&!window.VMGMotion?.allowed())||document.hidden)return;timer=setTimeout(()=>{const next=nearest().nextElementSibling||cards[0];jump(next,true);schedule()},2600)}
 function settleScroll(){clearTimeout(settle);if(!active||held)return;const n=nearest();if(n===cloneFirst)jump(cards[0]);else if(n===cloneLast)jump(cards.at(-1));}
 function clone(c){const n=c.cloneNode(true);n.setAttribute('aria-hidden','true');n.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));n.querySelectorAll('a,button').forEach(x=>x.tabIndex=-1);return n}
 function setup(){if(mobileApproach.matches&&!active){active=true;cloneLast=clone(cards.at(-1));cloneFirst=clone(cards[0]);track.prepend(cloneLast);track.append(cloneFirst);requestAnimationFrame(()=>{jump(cards[0]);schedule()})}else if(!mobileApproach.matches&&active){active=false;cloneFirst.remove();cloneLast.remove();track.scrollLeft=0;clearTimeout(timer)}pause.hidden=!active||(reduced.matches&&!window.VMGMotion?.allowed())}
 pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Play':'Pause';pause.setAttribute('aria-label',paused?'Resume automatic trade cards':'Pause automatic trade cards');schedule()};
 const hold=()=>{held=true;clearTimeout(timer)};const release=()=>{if(!held)return;held=false;clearTimeout(settle);settle=setTimeout(settleScroll,180);schedule()};
 track.addEventListener('touchstart',hold,{passive:true});track.addEventListener('touchend',release,{passive:true});track.addEventListener('touchcancel',release,{passive:true});track.addEventListener('pointerdown',hold,{passive:true});window.addEventListener('pointerup',release,{passive:true});window.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')release()},{passive:true});
 track.addEventListener('scroll',()=>{clearTimeout(settle);settle=setTimeout(settleScroll,150)},{passive:true});
 track.addEventListener('focusin',()=>{paused=true;pause.textContent='Play';schedule()});document.addEventListener('visibilitychange',schedule);
 if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()},{threshold:.25}).observe(track);else visible=true;
 mobileApproach.addEventListener('change',setup);reduced.addEventListener('change',()=>{setup();schedule()});document.addEventListener('vmg:content-motion-change',()=>{setup();schedule()});setup();
});
