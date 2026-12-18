/* Shared VMG editorial navigation, market ticker and lazy globe. */
import markets from './vmg-network-data.js?v=20261210a';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function span(m){const n=document.createElement('span');n.textContent=m.name;n.dataset.marketStatus=m.status;return n}
document.querySelectorAll('[data-vmg-markets]').forEach(g=>{g.replaceChildren(...markets.map(span));if(g.matches('.country-ticker-group')){const clone=g.cloneNode(true);clone.setAttribute('aria-hidden','true');g.parentElement.append(clone)}});
document.querySelectorAll('.vmg-approach-visual>img').forEach(img=>{const hide=()=>{img.hidden=true};img.addEventListener('error',hide,{once:true});if(img.complete&&!img.naturalWidth)hide()});
document.querySelectorAll('[data-vmg-approach]').forEach(root=>{
const tabs=[...root.querySelectorAll('[role=tab]')], panels=[...root.querySelectorAll('[role=tabpanel]')];let active=0,start=null,animation;
function show(n,focus=false,initial=false){n=(n+4)%4;const direction=n>=active?1:-1;active=n;root.querySelector('.vmg-approach-shell').dataset.active=String(n);tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===n));t.tabIndex=i===n?0:-1;panels[i].hidden=i!==n;panels[i].inert=i!==n;panels[i].setAttribute('aria-hidden',String(i!==n))});root.querySelector('[data-progress]').textContent='0'+(n+1)+' / 04';if(focus)tabs[n].focus({preventScroll:true});const rail=tabs[n].parentElement;if(rail.scrollWidth>rail.clientWidth)rail.scrollTo({left:tabs[n].offsetLeft-rail.offsetLeft,behavior:reduced.matches?'auto':'smooth'});animation?.cancel();if(!initial&&!reduced.matches&&panels[n].animate)animation=panels[n].animate([{opacity:0,transform:'translateX('+direction*12+'px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.22,1,.36,1)'});document.dispatchEvent(new Event('vmg:approach-change'))}
tabs.forEach((t,i)=>{t.addEventListener('click',()=>show(i));t.addEventListener('keydown',e=>{const n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:3}[e.key];if(n===undefined)return;e.preventDefault();show(n,true)})});
root.querySelector('[data-prev]').addEventListener('click',()=>show(active-1));root.querySelector('[data-next]').addEventListener('click',()=>show(active+1));
const track=root.querySelector('.vmg-approach-panels');track.addEventListener('touchstart',e=>{if(e.target.closest('a,button,select,[data-vmg-globe]'))return;const t=e.changedTouches[0];start=[t.clientX,t.clientY]},{passive:true});track.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],x=t.clientX-start[0],y=t.clientY-start[1];start=null;if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.4)show(active+(x<0?1:-1))},{passive:true});track.addEventListener('touchcancel',()=>start=null);
function hash(){if(location.hash==='#locations'){show(3,false,true);root.scrollIntoView({block:'start'})}}show(location.hash==='#locations'?3:0,false,true);window.addEventListener('hashchange',hash);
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
let library;function load(){return library||(library=import('https://cdn.jsdelivr.net/npm/cobe@2.0.1/+esm').then(m=>m.default))}
document.querySelectorAll('[data-vmg-globe]').forEach(root=>{
const frame=root.querySelector('.vmg-globe-frame'),canvas=root.querySelector('canvas'),fallback=root.querySelector('img'),select=root.querySelector('select'),toggle=root.querySelector('button'),status=root.querySelector('[data-globe-status]');let globe,loading=false,failed=false,visible=false,raf=0,last=0,spin=!reduced.matches,drag=null,target=null,selected=markets.findIndex(m=>m.name==='India');
const angles=m=>[Math.PI*1.5-m.lon*Math.PI/180,m.lat*Math.PI/180];let [phi,theta]=angles(markets[selected]);const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));const allowed=()=>visible&&!document.hidden&&!root.closest('[hidden]')&&frame.clientWidth>0;
const markers=()=>markets.map((m,i)=>({location:[m.lat,m.lon],size:i===selected?.052:m.status==='existing'?.027:.022,color:i===selected?[1,.78,.43]:m.status==='existing'?[.95,.61,.30]:[.54,.73,.88]}));
select.replaceChildren(...markets.map((m,i)=>{const o=document.createElement('option');o.value=i;o.textContent=m.name+(m.status==='prospective'?' · prospective':'');return o}));select.value=selected;
function stop(){cancelAnimationFrame(raf);raf=0;last=0}function kick(){if(!raf&&globe&&allowed()){last=0;raf=requestAnimationFrame(draw)}}
function draw(t){raf=0;if(!allowed()||!globe)return;const dt=last?Math.min(t-last,50):16;last=t;if(target){phi+=wrap(target[0]-phi)*Math.min(1,dt/180);theta+=(target[1]-theta)*Math.min(1,dt/180);if(Math.abs(wrap(target[0]-phi))+Math.abs(target[1]-theta)<.005)target=null}else if(spin&&!drag)phi+=dt*.00011;globe.update({phi,theta});if(spin||target)raf=requestAnimationFrame(draw)}
function setSpin(v){spin=v;toggle.textContent=v?'Pause':'Rotate';toggle.setAttribute('aria-label',v?'Pause globe rotation':'Resume globe rotation');kick()}
function unavailable(){failed=true;stop();canvas.classList.remove('is-ready');fallback.hidden=false;select.disabled=true;toggle.disabled=true;status.textContent='Static network map · interactive globe unavailable'}
const size=()=>Math.round(frame.clientWidth*Math.min(devicePixelRatio||1,1.5));
async function init(){if(loading||globe||failed||!allowed())return;loading=true;try{const create=await load();if(!allowed())return;const p=size();canvas.width=p;canvas.height=p;globe=create(canvas,{width:p,height:p,devicePixelRatio:Math.min(devicePixelRatio||1,1.5),phi,theta,dark:1,diffuse:1.1,mapSamples:18000,mapBrightness:7,baseColor:[.65,.72,.79],markerColor:[.96,.64,.32],glowColor:[.18,.28,.39],markers:markers(),scale:1.12,offset:[0,0]});if(!globe||typeof globe.update!=='function')throw Error('WebGL unavailable');canvas.classList.add('is-ready');fallback.hidden=true;select.disabled=false;toggle.disabled=false;setSpin(spin);kick()}catch(e){unavailable();console.warn('VMG globe',e)}finally{loading=false}}
function reconcile(){if(!allowed()){stop();return}if(globe){const p=size();globe.update({width:p,height:p});kick()}else init()}
select.addEventListener('change',()=>{selected=Number(select.value);const m=markets[selected];target=angles(m);setSpin(false);if(reduced.matches){[phi,theta]=target;target=null}globe?.update({markers:markers(),phi,theta});status.textContent=m.name+' · '+(m.status==='existing'?'Existing listed market':'Prospective market');kick()});toggle.addEventListener('click',()=>setSpin(!spin));
canvas.addEventListener('pointerdown',e=>{if(!globe)return;drag=[e.clientX,e.clientY];target=null;setSpin(false);canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!drag)return;phi+=(e.clientX-drag[0])*.007;theta=Math.max(-1.4,Math.min(1.4,theta+(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY];kick()});for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,()=>{drag=null;kick()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();unavailable()});reduced.addEventListener('change',()=>{if(reduced.matches)setSpin(false)});document.addEventListener('visibilitychange',reconcile);document.addEventListener('vmg:approach-change',reconcile);if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;reconcile()},{threshold:.05}).observe(frame);else{visible=true;reconcile()}if('ResizeObserver'in window)new ResizeObserver(reconcile).observe(frame);else window.addEventListener('resize',reconcile);window.addEventListener('pagehide',e=>{stop();if(!e.persisted)globe?.destroy?.()});window.addEventListener('pageshow',reconcile);
});

