
(function(){
'use strict';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const link=(text,url,cls)=>{const a=el('a',cls,text);a.href=url;return a;};
const button=(text,cls)=>{const b=el('button',cls,text);b.type='button';return b;};
const title=p=>p.slug==='aluminum'?'Aluminium':p.name===p.name.toUpperCase()?p.name.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()):p.name;
const divName=p=>p.division==='minerals'?'Minerals':'Metals';
const urlFor=(p,s)=>p.url+(s?'#'+encodeURIComponent(s.slug):'');
const core=window.VMGSearchCore;
const catalogueURL=core.materialURL;
const browseURL=div=>'/products/?view=catalogue'+(div==='all'?'':'&division='+div);
const quote=(p,s)=>'/contact-us/?type=quotation&material='+encodeURIComponent(s.name)+'&category='+encodeURIComponent(title(p))+'&division='+encodeURIComponent(p.division)+'#contact-form';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function c2Icon(name){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.7');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');s.classList.add('vmg-c2-icon');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',({chevron:'m6 9 6 6 6-6',navright:'m9 6 6 6-6 6',desk:'M3 14v-3a9 9 0 0 1 18 0v3M3 13h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a1 1 0 0 1-1-1zM21 13h-2a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h1a1 1 0 0 0 1-1zM21 18v1a3 3 0 0 1-3 3h-4',external:'M7 17 17 7M7 7h10v10',right:'M4 12h15m-6-6 6 6-6 6',close:'M6 6l12 12M18 6 6 18',search:'M21 21l-5-5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1'})[name]);s.append(p);return s;}
function c2Arrow(t,u,c){const a=link(t,u,c);a.append(c2Icon('right'));return a;}
let promise;
function data(){return core.loadProducts();}
const previewPhotoTest = location.hostname === 'feature-vmg-chatbot-strobi-p.vashudevan.pages.dev' && new URLSearchParams(location.search).get('vmg-loading-test') === '1';
let previewPhotoCount = 0;

function showUnavailablePhoto(img) {
  const description = img.alt;
  img.alt = description ? description + ' — photo unavailable' : 'Photo unavailable';
  img.classList.remove('vmg-image-pending');
  const tile = el('span', 'vmg-photo-unavailable');
  tile.setAttribute('role', 'img');
  tile.setAttribute('aria-label', img.alt);
  tile.style.cssText = 'display:grid;place-content:center;text-align:center;min-height:7rem;width:100%;height:100%;background:#eef1f3;color:#344554;font-size:.875rem';
  const icon = el('span', null, '♻');
  icon.setAttribute('aria-hidden', 'true');
  icon.style.cssText = 'color:#267258;font-size:2rem;line-height:1.15';
  tile.append(icon, document.createTextNode('Photo unavailable'));
  img.replaceWith(tile);
}

function picture(p, s, options) {
  options = options || {};
  const img = el('img');
  img.classList.add('vmg-image-pending');
  img.addEventListener('load', () => img.classList.remove('vmg-image-pending'));
  const primary = s ? s.image : p.icon;
  const original = primary?.includes('/minerals/') && primary.endsWith('.webp') ? primary.replace(/\.webp$/, '.png') :
    primary?.includes('/brass-optimized/') ? primary.replace('/brass-optimized/', '/BRASS/').replace(/\.webp$/, '.jpg') : null;
  const candidates = [options.preferred, primary, original, s?.fallbackImage].filter((path, index, paths) => typeof path === 'string' && path.trim() && paths.indexOf(path) === index);
  img.alt = (s ? s.name : title(p)) + ((p.division === 'minerals' || p.slug === 'ingots') ? ' — representative reference image' : '');
  img.loading = options.eager ? 'eager' : 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  const testCard = previewPhotoTest && s && !options.eager ? ++previewPhotoCount : 0;
  if (testCard === 2) candidates.splice(0, candidates.length, 'data:image/png;base64,AAAA');
  let attempt = 0;
  let retried = false;

  function nextPhoto() {
    if (!retried && candidates[attempt]) {
      retried = true;
      const url = new URL(candidates[attempt], location.href);
      if (url.origin === location.origin) {
        url.searchParams.set('vmg-retry', '1');
        img.src = url.href;
        return;
      }
    }
    retried = false;
    attempt += 1;
    if (candidates[attempt]) img.src = candidates[attempt];
    else {
      img.removeEventListener('error', nextPhoto);
      showUnavailablePhoto(img);
    }
  }

  img.addEventListener('error', nextPhoto);
  const startPhoto = () => {
    if (candidates.length) img.src = candidates[0];
    else queueMicrotask(() => showUnavailablePhoto(img));
  };
  if (testCard === 1 || testCard === 2) window.setTimeout(startPhoto, 3000);
  else startPhoto();
  return img;
}
function credit(s){if(!s.imageSource)return null;const a=link('Reference photo · '+s.imageCredit,s.imageSource,'vmg-c2-credit');a.target='_blank';a.rel='noopener noreferrer';a.title=s.imageLicense+' — source and licence';return a;}
const photoVisibilityObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('vmg-photo-started');
        const image=entry.target.querySelector('img');if(image&&!image.complete)image.loading='eager';
        observer.unobserve(entry.target);
      }
    }, {rootMargin:'500px 0px'}) : null;

function material(p,s,scope){const a=el('article','vmg-c2-material');a.id=scope===p.slug?s.slug:'material-'+p.slug+'-'+s.slug;const imgLink=link('',urlFor(p,s),'vmg-c2-image');imgLink.append(picture(p,s));photoVisibilityObserver?.observe(imgLink);const body=el('div','vmg-c2-copy');body.append(el('h3',null,s.name),el('p','vmg-c2-spec',s.specification||'Trade grade · Enquire for specifications'));const actions=el('div','vmg-c2-actions');actions.append(link('View Details',urlFor(p,s),'vmg-c2-detail'),c2Arrow('Get Quote',quote(p,s),'vmg-c2-quote'),waButton(p,s));body.append(actions);const cr=credit(s);if(cr)body.append(cr);a.append(imgLink,body);return a;}
function category(p){const a=link('',p.url,'vmg-c2-category');a.append(picture(p));const copy=el('div');const caption=el('small','vmg-c2-category-caption',p.subproducts.length+' material'+(p.subproducts.length===1?'':'s'));caption.append(c2Icon('right'));copy.append(el('strong',null,title(p)),caption);a.append(copy);return a;}
function initCatalogue(all){
 const root=document.getElementById('vmg-catalogue-v2');if(!root)return;
 const scope=document.body.dataset.vmgCatalogueScope||'all',fixed=all.find(p=>p.slug===scope);
 const mobile=matchMedia('(max-width:991px)');
 let division=fixed?fixed.division:scope==='metals'||scope==='minerals'?scope:'all',view='catalogue',active='',materialId='',collapsed=false;
 const industryOptions=scope==='all'&&!fixed?(core.industryList?.()||[]):[];
 let industry=industryOptions.some(item=>item.slug===new URLSearchParams(location.search).get('industry'))?new URLSearchParams(location.search).get('industry'):'all';
 const industryName=()=>industryOptions.find(item=>item.slug===industry)?.name||'All Industries';
 const storageKey='vmg-catalogue-state:'+location.pathname;
 try{if(!fixed&&localStorage.getItem('vmg-catalogue-view')==='grid')view='grid';const saved=JSON.parse(sessionStorage.getItem(storageKey)||'null');if(saved){if(['all','metals','minerals'].includes(saved.division)&&scope==='all')division=saved.division;active=saved.active||'';materialId=saved.materialId||'';}}catch(e){}
 if(!fixed&&scope==='all'){const requested=new URLSearchParams(location.search).get('division');division=['metals','minerals'].includes(requested)?requested:'all';}
 if(fixed||new URLSearchParams(location.search).get('view')==='catalogue')view='catalogue';
 const search=document.getElementById('product-search'),section=root.closest('.vmg-products-directory'),status=document.getElementById('search-results-count');
 const sticky=el('div','vmg-c2-sticky-controls'),toolbar=el('div','vmg-c2-toolbar'),tabs=el('div','vmg-c2-tabs'),views=el('div','vmg-c2-views'),pills=el('div','vmg-c2-category-pills');
 pills.setAttribute('aria-label','Material categories');
 const marker=el('div','vmg-c2-sticky-marker'),catalogue=el('div','vmg-c2-layout'),sidebar=el('aside','vmg-c2-sidebar'),content=el('div','vmg-c2-content');
 const catalogueMain=el('div','vmg-c2-catalogue-main');
 sidebar.id='vmg-c2-category-sidebar';
 const edge=button('','vmg-c2-edge');edge.setAttribute('aria-label','Browse material categories');edge.append(c2Icon('list'),el('span',null,'Categories'));edge.hidden=true;
 const sideToggle=button('','vmg-c2-side-toggle');sideToggle.setAttribute('aria-label','Collapse category sidebar');sideToggle.setAttribute('aria-controls',sidebar.id);const sideIcon=c2Icon('navright');sideToggle.append(sideIcon);

 const drawer=el('dialog','vmg-c2-catalogue-drawer');drawer.id='vmg-c2-category-drawer';drawer.setAttribute('aria-labelledby','vmg-c2-drawer-title');const panel=el('div','vmg-c2-drawer-panel'),head=el('div','vmg-c2-drawer-head'),heading=el('h2',null,'Browse categories');heading.id='vmg-c2-drawer-title';const close=button('','vmg-c2-drawer-close');close.setAttribute('aria-label','Close categories');close.append(c2Icon('close'));head.append(heading,close);
 const drawerBody=el('div','vmg-c2-drawer-body');panel.append(head,drawerBody);drawer.append(panel);document.body.append(drawer,edge);
 const industryControl=el('label','vmg-c2-industry-control'),industrySelect=el('select','vmg-c2-industry-select');
 industrySelect.setAttribute('aria-label','Industry');industrySelect.title='Filter products by industry';
 industryControl.append(el('span','vmg-c2-industry-prefix','Industry'),industrySelect);
 [['all','All Industries'],...industryOptions.map(item=>[item.slug,item.name])].forEach(([slug,name])=>{const opt=el('option',null,name);opt.value=slug;industrySelect.append(opt);});
 industrySelect.value=industry;industryControl.hidden=!industryOptions.length;
 toolbar.append(tabs,industryControl,views);sticky.append(toolbar,pills);catalogue.append(sidebar,content);root.append(marker,sticky,catalogue);
 if(!fixed)document.body.classList.add('vmg-c2-explorer');
 let groups=[],returnFocus=null,closing=false,closeTimer=0,frame=0,highlightTimer=0,groupNodes=[],jumpLock=null,layoutLock=0;
 const choices=[['all','All Products'],['metals','Metals'],['minerals','Minerals']];
 const idFor=(p,s)=>fixed?s.slug:'material-'+p.slug+'-'+s.slug;
 const visibleGroups=()=>{
  const selected=fixed?[fixed]:all.filter(p=>division==='all'||p.division===division);
  return industry==='all'||!core.filterIndustry?selected:core.filterIndustry(selected,industry);
 };
 function writeIndustryURL(clearHash=false){
  if(!industryOptions.length)return;
  const u=new URL(location.href);
  if(industry==='all')u.searchParams.delete('industry');else u.searchParams.set('industry',industry);
  if(clearHash&&/^#(?:category-|material-)/.test(u.hash))u.hash='';
  history.replaceState(history.state,'',u);
 }
 function placeIndustryControl(){
  if(!industryOptions.length){industryControl.hidden=true;return;}
  if(mobile.matches&&view==='catalogue'&&drawer.open){panel.insertBefore(industryControl,drawerBody);industryControl.hidden=false;}
  else{toolbar.insertBefore(industryControl,views);industryControl.hidden=mobile.matches&&view==='catalogue';}
  industrySelect.value=industry;
  industryControl.classList.toggle('is-filtered',industry!=='all');
 }
 function switchIndustry(next){
  if(next!=='all'&&!industryOptions.some(i=>i.slug===next))next='all';
  if(next===industry)return;
  const scrolled=marker.getBoundingClientRect().top<=headerBottom()+2;
  layoutLock=performance.now()+380;industry=next;active='';materialId='';
  writeIndustryURL(true);render();save();
  if(scrolled)scrollToTarget(document.getElementById((view==='grid'?'grid-category-':'category-')+active)||marker);
  if(mobile.matches&&view==='catalogue')pills.querySelector('.vmg-c2-browse')?.focus({preventScroll:true});
  else industrySelect.focus({preventScroll:true});
  finishLayout();
 }
 industrySelect.addEventListener('change',()=>{const next=industrySelect.value;if(drawer.open)closeDrawer(()=>switchIndustry(next),false);else switchIndustry(next);});
 function save(){try{sessionStorage.setItem(storageKey,JSON.stringify({division,active,materialId}));localStorage.setItem('vmg-catalogue-view',view);}catch(e){}}
 const header=document.querySelector('.site-header.vmg-econship-header'),brand=header?.querySelector('.vmg-nav-brand-row'),headerNav=header?.querySelector('.site-nav');
 const hero=document.querySelector('.page-hero');
 let compact=false,lastY=Math.max(0,scrollY),travel=0,direction=0,headerMovingUntil=0;
 function headerBottom(){
  if(!header)return 0;
  const pinned=!mobile.matches&&header.classList.contains('vmg-tier2-pinned');
  const visible=pinned&&headerNav?headerNav:header;
  return Math.max(0,Math.min(visible.getBoundingClientRect().bottom,innerHeight*.55));
 }
 function setCompact(next){
  if(next===compact)return;
  compact=next;
  document.body.classList.toggle('vmg-c2-compact-header',next);
  if(brand&&'inert' in brand)brand.inert=next;
  headerMovingUntil=performance.now()+(reduced()?0:340);
 }
 function headerBusy(){
  const b=document.body.classList;
  return drawer.open||headerNav?.classList.contains('open')||header?.classList.contains('vmg-menu-open')||header?.classList.contains('vmg-reveal-hold')||header?.classList.contains('vmg-footer-in-view')||
   ['menu-open','vmg-reveal-hold','vmg-c2-sheet-open','vmg-c2-drawer-open','vmg-desk-open','vmg-help-open','vmg-mobile-search-open','vmg-feedback-open','vmg-c2-quote-open'].some(n=>b.contains(n))||
   !!document.querySelector('.opening-popup-overlay')||!!brand?.contains(document.activeElement);
 }
 function smartHeader(){
  const y=Math.max(0,scrollY),delta=y-lastY;lastY=y;
  if(drawer.open||performance.now()<layoutLock){travel=0;direction=0;return;}
  const dock=header?.querySelector('.vmg-global-search-dock');
  const fullHeight=header?.offsetHeight||122;
  if(brand&&mobile.matches){const height=brand.offsetHeight;if(height>0&&header.style.getPropertyValue('--vmg-c2-brand-height')!==height+'px')header.style.setProperty('--vmg-c2-brand-height',height+'px');}
  const passed=hero?hero.getBoundingClientRect().bottom<=fullHeight+2:marker.getBoundingClientRect().top<=fullHeight;
  if(fixed||!mobile.matches||root.hidden||!brand||!dock?.childElementCount||!header.classList.contains('vmg-search-docked')||!passed||y<24||headerBusy()){
   travel=0;direction=0;setCompact(false);return;
  }
  // A category/material jump should keep the current header geometry.
  if(jumpLock&&performance.now()<jumpLock.until){travel=0;direction=0;return;}
  if(Math.abs(delta)<.5)return;
  const dir=delta>0?1:-1;
  if(dir!==direction){direction=dir;travel=0;}
  travel+=Math.abs(delta);
  if(travel>=18){setCompact(dir===1);travel=0;}
 }
 function followHeader(){
  if(performance.now()<headerMovingUntil)schedule();
 }

 function updateEdge(top){
  const busy=headerBusy()||document.body.classList.contains('vmg-help-open')||document.body.classList.contains('vmg-c2-desktop-open')||!!document.querySelector('dialog[open]');
  const bounds=root.getBoundingClientRect();
  const outside=mobile.matches?marker.getBoundingClientRect().top>top||bounds.bottom<innerHeight*.55:bounds.top>=innerHeight||bounds.bottom<=top+44;
  edge.hidden=!!fixed||root.hidden||view!=='catalogue'||drawer.open||busy||(!mobile.matches&&!collapsed)||outside;
  if(mobile.matches){edge.setAttribute('aria-label','Browse material categories');edge.setAttribute('aria-controls',drawer.id);edge.setAttribute('aria-haspopup','dialog');edge.setAttribute('aria-expanded',String(drawer.open));}
  else{edge.setAttribute('aria-label','Expand category sidebar');edge.setAttribute('aria-controls',sidebar.id);edge.removeAttribute('aria-haspopup');edge.setAttribute('aria-expanded',String(!collapsed));}
 }
 function geometry(){
  frame=0;smartHeader();const top=Math.ceil(headerBottom());root.style.setProperty('--c2-sticky-top',top+'px');const controls=!fixed&&!root.hidden?sticky.getBoundingClientRect().height:0;
  root.style.setProperty('--c2-scroll-top',Math.ceil(top+controls+14)+'px');
  if(view==='catalogue'&&!fixed&&!root.hidden&&!drawer.open&&performance.now()>=layoutLock)trackScroll(top+controls+16);
  updateEdge(top);
  followHeader();
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(geometry);}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
 if('ResizeObserver'in window){const ro=new ResizeObserver(schedule);ro.observe(sticky);const h=document.querySelector('.site-header');if(h)ro.observe(h);}
 new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
 if(header){new MutationObserver(schedule).observe(header,{attributes:true,attributeFilter:['class']});header.addEventListener('transitionend',e=>{if(e.target===header&&e.propertyName==='transform')schedule();});}
 document.addEventListener('focusin',schedule);
 window.addEventListener('pageshow',()=>{lastY=Math.max(0,scrollY);travel=0;direction=0;setCompact(false);schedule();});
 function scrollToTarget(t,smooth=false){
 if(!t)return;
 const offset=headerBottom()+(!fixed&&!root.hidden?sticky.getBoundingClientRect().height:0)+12;
 window.scrollTo({top:Math.max(0,scrollY+t.getBoundingClientRect().top-offset),behavior:smooth&&!reduced()?'smooth':'instant'});
 if(!smooth||reduced())lastY=Math.max(0,scrollY);
 }
 function currentVisible(selector){
 const line=headerBottom()+sticky.getBoundingClientRect().height+18;
 return Array.from(content.querySelectorAll(selector)).find(n=>n.getBoundingClientRect().bottom>line&&n.getBoundingClientRect().top<innerHeight);
 }
 function finishLayout(){lastY=Math.max(0,scrollY);travel=0;direction=0;schedule();setTimeout(schedule,400);}
 function switchView(next){
 if(view===next)return;
 const scrolled=marker.getBoundingClientRect().top<=headerBottom()+2;
 const keep=view==='grid'?currentVisible('[data-grid-category]')?.dataset.gridCategory||active:active;
 layoutLock=performance.now()+380;view=next;active=keep;materialId='';
 render();save();
 if(scrolled)scrollToTarget(document.getElementById((next==='grid'?'grid-category-':'category-')+active)||marker);
 views.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});finishLayout();
 }
 function switchDivision(next){
 if(division===next)return;
 const scrolled=marker.getBoundingClientRect().top<=headerBottom()+2;
 layoutLock=performance.now()+380;division=next;active='';materialId='';if(!fixed&&scope==='all'){const u=new URL(location.href);if(next==='all')u.searchParams.delete('division');else u.searchParams.set('division',next);history.replaceState(history.state,'',u);}render();save();
 if(scrolled)scrollToTarget(document.getElementById((view==='grid'?'grid-category-':'category-')+active)||marker);
 tabs.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});finishLayout();
 }
 function toggleSidebar(next){
 if(collapsed===next)return;
 // Keep the same visible material when the desktop grid reflows. Before
 // the sticky region is reached, retain the existing page scroll position.
 const scrolled=marker.getBoundingClientRect().top<=headerBottom()+2;
 const t=scrolled?currentVisible('.vmg-c2-material'):null,y=t?.getBoundingClientRect().top;
 layoutLock=performance.now()+380;collapsed=next;applyCollapsed();
 if(t&&Number.isFinite(y)){
  const delta=t.getBoundingClientRect().top-y;
  if(Math.abs(delta)>1)window.scrollTo({top:Math.max(0,scrollY+delta),behavior:'instant'});
 }
 alignPill(true);
 if(!next)revealIn(sidebar,sidebar.querySelector('.vmg-c2-explorer-row.is-active'),true);
 updateEdge(Math.ceil(headerBottom()));
 const focusTarget=next?edge:sideToggle;
 if(!focusTarget.hidden)focusTarget.focus({preventScroll:true});
 finishLayout();
 }
 function jump(id,flash=false){const t=document.getElementById(id);if(!t)return;jumpLock={target:t,until:performance.now()+1800};travel=0;direction=0;scrollToTarget(t,true);setTimeout(schedule,1820);if(flash){clearTimeout(highlightTimer);content.querySelectorAll('.is-targeted').forEach(n=>n.classList.remove('is-targeted'));t.classList.add('is-targeted');highlightTimer=setTimeout(()=>t.classList.remove('is-targeted'),2200);}}
 function alignPill(instant=false){
  const b=pills.querySelector('[aria-pressed=true]');if(!b||!pills.clientWidth)return;
  const br=b.getBoundingClientRect(),pr=pills.getBoundingClientRect();
  const browse=pills.querySelector('.vmg-c2-browse');
  const reserved=mobile.matches&&browse?browse.offsetWidth+12:0;
  const available=Math.max(0,pills.clientWidth-reserved);
  const left=pills.scrollLeft+br.left-pr.left-reserved-Math.max(0,(available-br.width)/2);
  pills.scrollTo({left:Math.max(0,left),behavior:instant||reduced()?'instant':'smooth'});
 }
 function revealIn(host,target,center=false){
  if(!host||!target||!host.clientHeight)return;
  const r=target.getBoundingClientRect(),h=host.getBoundingClientRect();
  const inset=host===sidebar?46:8;
  if(r.top<h.top+inset||r.bottom>h.bottom-8){
   const top=host.scrollTop+r.top-h.top-(center?(host.clientHeight-r.height)/2:inset);
   host.scrollTo({top:Math.max(0,top),behavior:reduced()?'auto':'smooth'});
  }
 }
 function markMaterial(id,persist=true){
  if(materialId===id)return;materialId=id;
  [sidebar,drawerBody].forEach(host=>host.querySelectorAll('[data-material]').forEach(a=>{const yes=a.dataset.material===id;a.classList.toggle('is-material-active',yes);if(yes)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');}));
  if(persist)save();
 }
 function setActive(slug,force=false,persist=true){
  if(!force&&active===slug)return;active=slug;
  pills.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===slug)));
  [sidebar,drawerBody].forEach(host=>{
   host.querySelectorAll('.vmg-c2-explorer-item').forEach(item=>{
    const yes=item.dataset.category===slug,row=item.querySelector('.vmg-c2-explorer-row'),choose=item.querySelector('.vmg-c2-explorer-cat'),toggle=item.querySelector('.vmg-c2-explorer-expand'),list=item.querySelector('.vmg-c2-explorer-materials');
    row.classList.toggle('is-active',yes);if(yes)choose.setAttribute('aria-current','true');else choose.removeAttribute('aria-current');
    if(host===sidebar){list.hidden=!yes;toggle.setAttribute('aria-expanded',String(yes));}
   });
  });
  alignPill(force);
  const row=Array.from(sidebar.querySelectorAll('.vmg-c2-explorer-item')).find(n=>n.dataset.category===slug)?.querySelector('.vmg-c2-explorer-row');
  if(persist){revealIn(sidebar,row);save();}
 }
 // Desktop pointer takes priority over scroll selection without moving the page.
 // Reuse the existing category expansion and single active material state.
 let hoveredTarget=null;
 function clearMaterialHover(){if(!hoveredTarget)return;hoveredTarget=null;schedule();}
 content.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||mobile.matches||collapsed||view!=='catalogue'||fixed)return;
  const group=e.target.closest('.vmg-c2-group');
  const card=e.target.closest('.vmg-c2-material');
  const target=card||e.target.closest('.vmg-c2-category-header');
  if(!group||!target){clearMaterialHover();return;}
  if(target===hoveredTarget)return;
  hoveredTarget=target;
  const slug=group.dataset.category;
  setActive(slug,false,false);
  markMaterial(card?card.id:'',false);
  const item=sidebar.querySelector('.vmg-c2-explorer-item[data-category="'+CSS.escape(slug)+'"]');
  if(!item)return;
  const list=item.querySelector('.vmg-c2-explorer-materials');
  if(list.hidden){list.hidden=false;item.querySelector('.vmg-c2-explorer-expand').setAttribute('aria-expanded','true');}
  const link=card?list.querySelector('[data-material="'+CSS.escape(card.id)+'"]'):item.querySelector('.vmg-c2-explorer-row');
  revealIn(sidebar,link);
 });
 content.addEventListener('pointerleave',clearMaterialHover);
 function trackScroll(line){
  if(!groupNodes.length)return;
  if(hoveredTarget&&!mobile.matches&&!collapsed&&hoveredTarget.isConnected)return;
  if(hoveredTarget)hoveredTarget=null;
  if(jumpLock){const r=jumpLock.target.getBoundingClientRect();if(performance.now()<jumpLock.until)return;jumpLock=null;}
  let current=groupNodes[0];
  const categoryLine=line+Math.min(100,Math.max(20,(innerHeight-line)*.24));
  for(const group of groupNodes){if(group.getBoundingClientRect().top<=categoryLine)current=group;else break;}
  if(current.dataset.category!==active)setActive(current.dataset.category);
  const cards=current.querySelectorAll('.vmg-c2-material');let card=cards[0];
  for(const n of cards){const r=n.getBoundingClientRect();if(r.top<=line+20){if(!card||r.top>card.getBoundingClientRect().top+2)card=n;}else break;}
  if(card)markMaterial(card.id);
 }
 ['wheel','touchstart'].forEach(event=>window.addEventListener(event,e=>{if(!drawer.open&&!pills.contains(e.target)&&!sidebar.contains(e.target)){jumpLock=null;layoutLock=0;clearMaterialHover();}},{passive:true}));
 function select(p,s,doJump=true){
  const current=groups.find(g=>g.slug===p.slug);
  const inIndustry=!s||!!current?.subproducts.some(item=>item.slug===s.slug);
  const needsRender=!current||!inIndustry||view!=='catalogue';
  if(!current&&division!=='all')division=p.division;
  if(industry!=='all'&&(!current||!inIndustry)){industry='all';writeIndustryURL(false);}
  if(needsRender){active=p.slug;materialId=s?idFor(p,s):'';view='catalogue';render();}
  else{setActive(p.slug);markMaterial(s?idFor(p,s):'');}
  save();if(doJump)jump(s?idFor(p,s):'category-'+p.slug,!!s);
 }
 function closeDrawer(after,restore=true){
  if(!drawer.open||closing)return;closing=true;
  const done=()=>{clearTimeout(closeTimer);closing=false;drawer.classList.remove('is-closing');drawer.close();placeIndustryControl();document.body.classList.remove('vmg-c2-drawer-open');if(restore&&returnFocus?.isConnected){if(returnFocus===edge)edge.hidden=false;returnFocus.focus({preventScroll:true});}lastY=Math.max(0,scrollY);travel=0;direction=0;if(after)after();schedule();};
  if(reduced())done();else{drawer.classList.add('is-closing');closeTimer=setTimeout(done,240);}
 }
 function openDrawer(e){if(drawer.open||!mobile.matches||view!=='catalogue'||root.hidden||!drawer.showModal)return;returnFocus=e?.currentTarget||edge;buildNav(drawerBody,true);document.body.classList.add('vmg-c2-drawer-open');drawer.showModal();placeIndustryControl();drawerBody.scrollTop=0;requestAnimationFrame(()=>{const row=drawerBody.querySelector('.vmg-c2-explorer-row.is-active');revealIn(drawerBody,row,true);});close.focus({preventScroll:true});schedule();}
 edge.onclick=e=>{if(mobile.matches)openDrawer(e);else toggleSidebar(false);};
 close.onclick=()=>closeDrawer();drawer.addEventListener('cancel',e=>{e.preventDefault();closeDrawer();});drawer.addEventListener('click',e=>{if(e.target===drawer)closeDrawer();});
 let touch=null;head.addEventListener('touchstart',e=>{touch=e.touches[0].clientX;},{passive:true});head.addEventListener('touchend',e=>{if(touch!==null&&touch-e.changedTouches[0].clientX>65)closeDrawer();touch=null;},{passive:true});
 function applyCollapsed(){
  catalogue.classList.toggle('is-collapsed',collapsed&&!mobile.matches&&view==='catalogue');
  sidebar.hidden=view==='grid'||(!mobile.matches&&collapsed)||!!fixed;
  // Reuse the same controls and content. Only the expanded desktop Catalogue
  // uses the two-column layout; mobile, Grid and collapsed keep their original DOM.
  const sideBySide=!mobile.matches&&!fixed&&view==='catalogue'&&!collapsed;
  if(sideBySide&&sticky.parentNode!==catalogueMain){
   catalogue.append(catalogueMain);catalogueMain.append(sticky,content);
  }else if(!sideBySide&&sticky.parentNode===catalogueMain){
   root.insertBefore(sticky,catalogue);catalogue.append(content);catalogueMain.remove();
  }
  placeIndustryControl();sideToggle.setAttribute('aria-expanded',String(!collapsed));updateEdge(Math.ceil(headerBottom()));schedule();
 }
 sideToggle.onclick=()=>toggleSidebar(true);
 function buildNav(host,isDrawer){
  host.replaceChildren();if(!isDrawer){const row=el('div','vmg-c2-side-top');row.append(el('strong','vmg-c2-side-heading','All Categories'),sideToggle);host.append(row);}
  let previous='';
  groups.forEach(p=>{
   if(previous!==p.division){host.append(el('small','vmg-c2-side-label',divName(p)));previous=p.division;}
   const item=el('div','vmg-c2-explorer-item'),row=el('div','vmg-c2-explorer-row'),choose=button(title(p),'vmg-c2-explorer-cat'),toggle=button('','vmg-c2-explorer-expand'),list=el('div','vmg-c2-explorer-materials');
   item.dataset.category=p.slug;
   const current=p.slug===active;row.classList.toggle('is-active',current);choose.setAttribute('aria-current',current?'true':'false');choose.append(el('small',null,String(p.subproducts.length)));
   toggle.append(c2Icon('chevron'));toggle.setAttribute('aria-label','Expand '+title(p)+' materials');toggle.setAttribute('aria-expanded',String(current&&!isDrawer));list.hidden=!current||isDrawer;
   toggle.onclick=()=>{list.hidden=!list.hidden;toggle.setAttribute('aria-expanded',String(!list.hidden));};
   choose.onclick=()=>{if(isDrawer)closeDrawer(()=>select(p,null),false);else select(p,null);};
   p.subproducts.forEach(s=>{const a=link(s.name,'#'+idFor(p,s));a.dataset.material=idFor(p,s);if(a.dataset.material===materialId){a.classList.add('is-material-active');a.setAttribute('aria-current','true');}a.onclick=e=>{e.preventDefault();if(isDrawer)closeDrawer(()=>select(p,s),false);else select(p,s);};list.append(a);});
   row.append(choose,toggle);item.append(row,list);host.append(item);
  });
 }
 function render(){
  clearMaterialHover();jumpLock=null;groupNodes=[];groups=visibleGroups();if(!groups.some(p=>p.slug===active))active=groups[0]?.slug||'';
  tabs.replaceChildren();views.replaceChildren();pills.replaceChildren();content.replaceChildren();sidebar.replaceChildren();
  const selected=groups.find(p=>p.slug===active);root.classList.toggle('vmg-c2-explorer-catalogue',view==='catalogue'&&!fixed);
  if(!fixed){choices.forEach(([key,name])=>{const b=button(name,'vmg-c2-tab');b.setAttribute('aria-pressed',String(division===key));b.onclick=()=>switchDivision(key);tabs.append(b);});
   [['catalogue','Catalogue'],['grid','Grid']].forEach(([key,name])=>{const b=button(name,'vmg-c2-view');b.prepend(c2Icon(key==='grid'?'grid':'list'));b.setAttribute('aria-label',name+' view');b.setAttribute('aria-pressed',String(view===key));b.onclick=()=>switchView(key);views.append(b);});
  }else{tabs.append(link('All Products','/products/'),el('span',null,'/'),link(divName(fixed),'/products/?division='+fixed.division),el('span',null,'/ '+title(fixed)));}
  catalogue.classList.toggle('is-grid',view==='grid'||!!fixed);pills.hidden=view!=='catalogue'||!!fixed;
  if(view==='grid'){
   ['metals','minerals'].forEach(div=>{const list=groups.filter(p=>p.division===div);if(!list.length)return;const h=el('h2','vmg-c2-division-title',div==='metals'?'Metals':'Minerals'),box=el('div','vmg-c2-parent-grid');list.forEach(p=>{const card=category(p);
    if(industry!=='all'){const u=new URL(location.href);u.searchParams.set('view','catalogue');u.hash='category-'+p.slug;card.href=u.href;}
    card.id='grid-category-'+p.slug;card.dataset.gridCategory=p.slug;box.append(card);});content.append(h,box);});
  }else if(!fixed||selected){
   const browse=button('','vmg-c2-browse');browse.setAttribute('aria-label','Browse all categories');browse.append(c2Icon('list'));browse.onclick=openDrawer;pills.append(browse);
   if(industry!=='all'){const chip=button(industryName(),'vmg-c2-industry-chip');chip.setAttribute('aria-label','Clear '+industryName()+' industry filter');chip.append(c2Icon('close'));chip.onclick=()=>switchIndustry('all');pills.append(chip);}
   groups.forEach(p=>{const b=button(title(p)+' ('+p.subproducts.length+')','vmg-c2-pill');b.dataset.category=p.slug;b.setAttribute('aria-pressed',String(p===selected));b.onclick=()=>select(p,null);pills.append(b);});
   buildNav(sidebar,false);
   let previousDivision='';
   groups.forEach(p=>{
    const group=el('section','vmg-c2-group');group.id='category-'+p.slug;group.dataset.category=p.slug;
    if(!fixed&&division==='all'&&previousDivision!==p.division){group.append(el('h2','vmg-c2-catalogue-division',divName(p)));previousDivision=p.division;}
    const gh=el('div','vmg-c2-group-head'),name=el(!fixed&&division==='all'?'h3':'h2','vmg-c2-group-name',title(p));gh.append(name,el('p','vmg-c2-group-desc',p.subproducts.length+' material'+(p.subproducts.length===1?'':'s')+(p.division==='minerals'?' · Industrial minerals':' · Recyclable metals')));
    const groupHeader=el('div','vmg-c2-category-header');groupHeader.append(gh);if(!fixed)groupHeader.append(c2Arrow('View category',p.url,'vmg-c2-all'));group.append(groupHeader);
    const cards=el('div','vmg-c2-material-grid');
    p.subproducts.forEach(s=>{const card=material(p,s,scope);if(!fixed){card.querySelector('.vmg-c2-spec')?.remove();const h=card.querySelector('h3');h.replaceChildren(link(s.name,urlFor(p,s),'vmg-c2-name-link'));}cards.append(card);});
    group.append(cards);content.append(group);groupNodes.push(group);
   });

  }
  if(!groups.length&&industry!=='all'){
   const empty=el('div','vmg-c2-industry-empty');const clear=button('All Industries','vmg-c2-pill');
   clear.onclick=()=>switchIndustry('all');empty.append(el('p',null,'No materials match this industry and division.'),clear);content.append(empty);
  }
  if(industry!=='all'&&groups.length){const note=el('p','vmg-c2-industry-note','Industry matches are indicative. Confirm grade suitability with VMG.');content.prepend(note);}
  applyCollapsed();requestAnimationFrame(()=>alignPill(true));schedule();if(status&&!search?.value.trim())status.textContent=groups.length+' categories · '+groups.reduce((n,p)=>n+p.subproducts.length,0)+' materials';
 }
 function sync(){const searching=!!search?.value.trim();root.hidden=searching;section.classList.toggle('vmg-c2-browsing',!searching);document.body.classList.toggle('vmg-c2-clean-browsing',!searching&&!fixed);if(searching&&drawer.open)closeDrawer(null,false);if(!searching&&status)status.textContent=groups.length+' categories · '+groups.reduce((n,p)=>n+p.subproducts.length,0)+' materials';schedule();}
 mobile.addEventListener?.('change',()=>{if(drawer.open&&!mobile.matches)closeDrawer(null,false);applyCollapsed();alignPill();});
 // Resolve deep links against the full catalogue before rendering a selected category.
 let hash='';try{hash=decodeURIComponent(location.hash.slice(1));}catch(e){}
 if(hash){const p=all.find(p=>hash==='category-'+p.slug||p.subproducts.some(s=>hash===idFor(p,s)));if(p&&(!fixed||p===fixed)){if(division!=='all'&&division!==p.division)division=p.division;
  if(industry!=='all'&&!visibleGroups().some(g=>g.slug===p.slug&&(hash==='category-'+p.slug||g.subproducts.some(s=>hash===idFor(g,s))))){industry='all';writeIndustryURL(false);}
  active=p.slug;view='catalogue';}}
 render();sync();if(search){search.addEventListener('input',()=>requestAnimationFrame(sync));document.addEventListener('vmg:products-rendered',sync);document.addEventListener('vmg:directory-query-reset',sync);window.addEventListener('popstate',()=>requestAnimationFrame(sync));}
 if(hash&&document.getElementById(hash))requestAnimationFrame(()=>jump(hash,hash.startsWith('material-')));
 // Resolve same-document navigation too, including when Grid was selected manually.
 if(!fixed&&scope==='all'){
  function followTarget(){let id;try{id=decodeURIComponent(location.hash.slice(1));}catch(_){return;}const p=all.find(p=>p.subproducts.some(s=>idFor(p,s)===id));if(p){const s=p.subproducts.find(s=>idFor(p,s)===id);if(search?.value){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}sync();select(p,s);}}
  window.addEventListener('hashchange',followTarget);
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const u=new URL(a.href,location.href);if(u.origin===location.origin&&u.pathname===location.pathname&&u.search===location.search&&u.hash.startsWith('#material-')){if(u.hash===location.hash){e.preventDefault();followTarget();}}});
 }
}
function initNav(all){
 const nav=document.getElementById('site-nav');if(!nav||nav.dataset.c2Ready)return;nav.dataset.c2Ready='1';const about=nav.querySelector('li.has-submenu > a');if(about&&!about.querySelector('.vmg-c2-icon')){const ico=c2Icon('chevron');ico.classList.add('vmg-about-chevron');about.append(ico);}
 const desktop=()=>matchMedia('(min-width:992px)').matches,hover=()=>desktop()&&matchMedia('(hover:hover) and (pointer:fine)').matches;
 const entries=[];let current=null,timer=0,returnToMenu=false,sheetScroll=0,externalSheetTrigger=null,externalPageScroll=null;
 const shade=el('div','vmg-c2-shade');shade.hidden=true;document.body.append(shade);
 const desktopShade=document.querySelector('body>.vmg-c2-desktop-shade')||el('div','vmg-c2-desktop-shade');desktopShade.setAttribute('aria-hidden','true');if(!desktopShade.isConnected)document.body.append(desktopShade);
 const closingPanels=new Map();
 function closeDesktopPanel(x,immediate=false){
  clearTimeout(closingPanels.get(x.panel));closingPanels.delete(x.panel);
  if(immediate||reduced()||x.panel.hidden){x.panel.hidden=true;x.panel.classList.remove('vmg-c2-desktop-closing');x.panel.inert=false;return;}
  x.panel.inert=true;x.panel.classList.add('vmg-c2-desktop-closing');
  closingPanels.set(x.panel,setTimeout(()=>{x.panel.hidden=true;x.panel.classList.remove('vmg-c2-desktop-closing');x.panel.inert=false;closingPanels.delete(x.panel);},200));
 }
 function openDesktopPanel(x){
  document.dispatchEvent(new Event('vmg:desktop-support-close'));
  clearTimeout(closingPanels.get(x.panel));closingPanels.delete(x.panel);x.panel.inert=false;x.panel.classList.remove('vmg-c2-desktop-closing');
  document.body.classList.add('vmg-c2-desktop-open');
 }
 function positionMobileSheet(x){
  const brand=document.querySelector('.site-header .vmg-nav-brand-row');
  const r=brand?.getBoundingClientRect();
  const top=externalSheetTrigger ? Math.max(0,Math.min(r?.height||64,innerHeight-180)) : r&&r.bottom>0&&r.top<innerHeight?Math.max(0,Math.min(r.bottom,innerHeight-180)):0;
  x.panel.style.setProperty('--c2-mobile-sheet-top',Math.round(top)+'px');
 }
 function hide(x,restore=false,immediate=false){if(!x)return;const external=x.sheet?externalSheetTrigger:null;const savedPage=external?externalPageScroll:null;if(external){external.setAttribute('aria-expanded','false');externalSheetTrigger=null;externalPageScroll=null;document.body.classList.remove('vmg-c2-footer-sheet');}if(x.sheet)dismissScrollHint();if(x.sheet&&!desktop())sheetScroll=main.scrollTop;if(desktop()){closeDesktopPanel(x,immediate);if(!immediate)document.body.classList.remove('vmg-c2-desktop-open');}else{x.panel.hidden=true;x.panel.inert=false;}x.a.setAttribute('aria-expanded','false');x.panel.removeAttribute('aria-modal');x.panel.removeAttribute('role');if(current===x)current=null;shade.hidden=true;document.body.classList.remove('vmg-c2-sheet-open');document.documentElement.classList.remove('vmg-c2-sheet-open');if(!desktop()&&x.sheet){const back=returnToMenu;returnToMenu=false;if(restore&&back){setTimeout(()=>{if(!nav.classList.contains('open'))document.querySelector('.nav-toggle')?.click();x.a.focus();},0);}else if(restore&&external){
  // Mobile sheet overflow locking can reset the page scroll position. Return
  // to the footer trigger's exact page position before restoring focus.
  const restorePage=()=>{if(savedPage&&Math.abs(window.scrollY-savedPage.y)>1)window.scrollTo({left:savedPage.x,top:savedPage.y,behavior:'instant'});};
  restorePage();
  requestAnimationFrame(()=>{restorePage();requestAnimationFrame(()=>{
    let attempts=0;
    const restoreTrigger=()=>{if(current)return;if(external.isConnected&&!external.closest('[inert]')&&external.getClientRects().length){external.focus({preventScroll:true});return;}if(++attempts<6)requestAnimationFrame(restoreTrigger);};
    restoreTrigger();
  });});
}else if(restore)document.querySelector('.nav-toggle')?.focus();}else if(restore)x.a.focus();}
 function place(x){const r=nav.getBoundingClientRect(),a=x.a.getBoundingClientRect();if(desktop()||x.sheet){if(x.panel.parentElement!==document.body)document.body.append(x.panel);const top=Math.max(0,r.bottom)+'px',w= x.sheet?240:336,left=Math.max(12,Math.min(innerWidth-w-12,a.left+a.width/2-w/2))+'px';if(x.panel.style.getPropertyValue('--c2-top')!==top)x.panel.style.setProperty('--c2-top',top);if(x.panel.style.getPropertyValue('--c2-left')!==left)x.panel.style.setProperty('--c2-left',left);}else if(x.panel.parentElement!==x.li)x.li.append(x.panel);}
 function show(x,external=null){clearTimeout(timer);if(current===x)return;if(current&&current!==x)hide(current,false,desktop());if(desktop())openDesktopPanel(x);place(x);x.panel.hidden=false;x.a.setAttribute('aria-expanded','true');current=x;if(x.sheet){menuPrompt.sync();}if(!desktop()&&x.sheet){const toggle=document.querySelector('.nav-toggle');externalSheetTrigger=external;externalPageScroll=external?{x:window.scrollX,y:window.scrollY}:null;if(external){external.setAttribute('aria-expanded','true');document.body.classList.add('vmg-c2-footer-sheet');}returnToMenu=!external&&nav.classList.contains('open');if(returnToMenu)toggle?.click();shade.hidden=false;document.body.classList.add('vmg-c2-sheet-open');document.documentElement.classList.add('vmg-c2-sheet-open');positionMobileSheet(x);x.panel.setAttribute('role','dialog');x.panel.setAttribute('aria-modal','true');backSheet.hidden=!(returnToMenu||external);main.scrollTop=sheetScroll;x.panel.querySelector('.vmg-c2-sheet-close')?.focus({preventScroll:true});}if(x.sheet)showScrollHint();}
 function delay(x){clearTimeout(timer);timer=setTimeout(()=>{if(current===x&&!x.li.matches(':hover')&&!x.panel.matches(':hover')&&!x.panel.contains(document.activeElement))hide(x);},desktop()?200:180);}
 function register(key,panel,sheet=false){const a=nav.querySelector('a[data-vmg-nav-path="'+key+'"]');if(!a)return;const li=a.parentElement;li.classList.add('vmg-c2-nav-parent');a.classList.add('vmg-c2-nav-link');if(!a.querySelector('.vmg-c2-icon'))a.append(c2Icon('chevron'));a.setAttribute('aria-controls',panel.id);a.setAttribute('aria-expanded','false');panel.hidden=true;li.append(panel);const x={a,li,panel,sheet};entries.push(x);
 a.addEventListener('click',e=>{
  // Desktop text is a normal destination; the chevron, hover and ArrowDown
  // retain dropdown access. Mobile retains its original disclosure behaviour.
  if(desktop()&&!e.target.closest('.vmg-c2-icon'))return;
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();if(hover()&&current===x)return;current===x?hide(x):show(x);
 });
 a.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();show(x);panel.querySelector('button,a')?.focus();}else if(e.key==='Tab'&&!e.shiftKey&&current===x&&desktop()){e.preventDefault();panel.querySelector('.vmg-c2-mega-tab,a')?.focus();}});
 li.addEventListener('mouseenter',()=>{if(hover())show(x);});li.addEventListener('mouseleave',()=>{if(hover())delay(x);});panel.addEventListener('mouseenter',()=>clearTimeout(timer));panel.addEventListener('mouseleave',()=>{if(hover())delay(x);});panel.addEventListener('focusout',e=>{if(desktop()&&current===x&&!panel.contains(e.relatedTarget)&&e.relatedTarget!==a)delay(x);});
 panel.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=Array.from(panel.querySelectorAll('a[href],button,input')).filter(n=>n.getClientRects().length);if(!f.length)return;if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();if(!desktop()&&sheet)f[f.length-1].focus();else a.focus();}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();if(!desktop()&&sheet)f[0].focus();else{hide(x);(li.nextElementSibling?.querySelector('a')||a).focus();}}});
 panel.querySelector('.vmg-c2-sheet-close')?.addEventListener('click',()=>hide(x,true));
 }
 const panel=el('div','vmg-c2-mega');panel.id='vmg-c2-products-menu';panel.setAttribute('aria-label','Browse products');const header=el('div','vmg-c2-sheet-head'),close=button('','vmg-c2-sheet-close');close.setAttribute('aria-label','Close product categories');close.append(c2Icon('close'));const backSheet=button('','vmg-c2-sheet-back');backSheet.setAttribute('aria-label','Back to main menu');const backIcon=c2Icon('navright');backIcon.style.transform='rotate(180deg)';backSheet.append(backIcon);header.append(backSheet,el('strong',null,'Product categories'),close);
 const rail=el('div','vmg-c2-mega-rail'),main=el('div','vmg-c2-mega-main');const searchRow=el('div','vmg-c2-sheet-search'),search=el('input');search.type='search';search.placeholder='';search.autocomplete='off';search.setAttribute('enterkeyhint','search');search.setAttribute('aria-label','Find a material or grade');const clear=button('','vmg-c2-search-clear');clear.setAttribute('aria-label','Clear material search');clear.append(c2Icon('close'));clear.hidden=true;const searchField=el('div','vmg-c2-search-field');const inputWrap=el('div','vmg-search-input-wrap vmg-c2-prompt-wrap'),promptRoot=el('span','vmg-search-input-prompt');promptRoot.setAttribute('aria-hidden','true');inputWrap.append(search,promptRoot);searchField.append(c2Icon('search'),inputWrap,clear);const hints=el('div','vmg-c2-search-hints');const hintSets={metals:[['6063','6063'],['6061','6061'],['Ingots','Ingots'],['Copper','Copper'],['UBC','UBC']],minerals:[['Silica Sand','Silica Sand'],['China Clay','China Clay']]};hintSets.all=[['6063','6063'],['6061','6061'],['Silica Sand','Silica Sand'],['Ingots','Ingots'],['Copper','Copper'],['UBC','UBC'],['China Clay','China Clay']];
 function refreshHints(div){if(hints.dataset.division===div)return;hints.dataset.division=div;hints.replaceChildren(el('span',null,'Try:'));(hintSets[div]||hintSets.all).forEach(([label,term])=>{const chip=button(label,'vmg-c2-hint');chip.addEventListener('click',()=>{search.value=term;draw(div);});hints.append(chip);});hints.scrollLeft=0;}searchRow.append(searchField,hints);panel.append(header,searchRow,rail,main);rail.append(el('div','vmg-c2-mega-kicker','Product divisions'));let active='';const tabs=[['all','All Products'],['metals','Metals'],['minerals','Minerals']];const buttons=tabs.map(([k,n])=>{const b=button('','vmg-c2-mega-tab');const count=all.filter(p=>k==='all'||p.division===k).reduce((n,p)=>n+p.subproducts.length,0);b.append(el('span',null,n),el('small','vmg-c2-division-count',String(count)),c2Icon('chevron'));b.onclick=()=>{if(active!==k)search.value='';draw(k);};b.onmouseenter=()=>{if(hover()&&active!==k)draw(k);};rail.append(b);return b;});
 const scrollHint=el('div','vmg-c2-scroll-hint','Scroll to see more');
 scrollHint.setAttribute('aria-hidden','true');scrollHint.hidden=true;panel.append(scrollHint);
 let scrollHintTimer=0,scrollHintFrame=0;
 function dismissScrollHint(){
  if(scrollHintFrame){cancelAnimationFrame(scrollHintFrame);scrollHintFrame=0;}
  if(scrollHintTimer){clearTimeout(scrollHintTimer);scrollHintTimer=0;}
  scrollHint.hidden=true;
 }
 function showScrollHint(){
  scrollHint.textContent=desktop()?'Scroll to explore':'Scroll to see more';
  dismissScrollHint();
  scrollHintFrame=requestAnimationFrame(()=>{
   scrollHintFrame=0;
   if(panel.hidden||current?.panel!==panel||main.clientHeight<=0||main.scrollHeight-main.clientHeight-main.scrollTop<=2)return;
   scrollHint.hidden=false;
   scrollHintTimer=setTimeout(dismissScrollHint,2100);
  });
 }
 main.addEventListener('scroll',()=>{if(!scrollHint.hidden)dismissScrollHint();},{passive:true});
 const menuPrompt=core.prompt(promptRoot,()=>({division:active||'all',hide:desktop()||panel.hidden||!!search.value||document.activeElement===search}));search.addEventListener('focus',menuPrompt.sync);search.addEventListener('blur',menuPrompt.sync);
 // Reuse the actual catalogue sections across desktop division switches.
 // Keep the original node order, links, counts and scrolling behavior.
 const desktopSections=new Map();
 let desktopOverview=null,renderedDesktopDivision=null,desktopRenderFrame=0;
 function desktopSection(k){
  if(desktopSections.has(k))return desktopSections.get(k);
  const h=el('div','vmg-c2-mega-head');h.append(el('strong',null,k==='metals'?'Metals':'Minerals'),c2Arrow('View all',browseURL(k))); 
  const cols=el('div','vmg-c2-mega-grid');
  all.filter(p=>p.division===k).forEach(p=>{
   const col=el('div','vmg-c2-mega-col'),heading=link('',p.url,'vmg-c2-mega-category');
   const label=el('span','vmg-c2-mega-category-label',title(p)),count=el('span','vmg-c2-category-count',String(p.subproducts.length));
   count.setAttribute('aria-label',p.subproducts.length+' materials');heading.append(label,count,c2Icon('right'));col.append(heading);
   p.subproducts.forEach(s=>col.append(link(s.name,catalogueURL(p,s),'vmg-c2-mega-material')));
   cols.append(col);
  });
  const section=[h,cols];desktopSections.set(k,section);return section;
 }
 function draw(div){
  if(active!==div)dismissScrollHint();
  active=div;refreshHints(div);menuPrompt.sync();buttons.forEach((b,i)=>{const next=String(tabs[i][0]===div);if(b.getAttribute('aria-pressed')!==next)b.setAttribute('aria-pressed',next);});
  if(desktopRenderFrame){cancelAnimationFrame(desktopRenderFrame);desktopRenderFrame=0;}
  if(!desktop()){renderedDesktopDivision=null;main.replaceChildren();drawMobile(div);if(!panel.hidden&&current?.panel===panel&&!search.value.trim())showScrollHint();return;}
  if(renderedDesktopDivision===div){main.scrollTop=0;return;}
  const nodes=[];
  if(div==='all'){
   if(!desktopOverview){desktopOverview=c2Arrow('',browseURL('all'),'vmg-c2-mega-overview');desktopOverview.prepend(el('span','vmg-c2-overview-shimmer','Browse all products'));desktopOverview.insertBefore(el('small','vmg-c2-recommended','Recommended'),desktopOverview.lastChild);}
   nodes.push(desktopOverview);
  }
  ['metals','minerals'].filter(k=>div==='all'||div===k).forEach(k=>nodes.push(...desktopSection(k)));
  main.classList.remove('vmg-c2-enter');
  main.replaceChildren(...nodes);renderedDesktopDivision=div;main.scrollTop=0;
  if(!panel.hidden&&!reduced())desktopRenderFrame=requestAnimationFrame(()=>{desktopRenderFrame=0;if(desktop()&&!panel.hidden)main.classList.add('vmg-c2-enter');});
 }
// Full-width category headings; each group has its own two-column material list.
 function drawMobile(div){
 const raw=search.value.trim(),q=raw;let count=0;
 clear.hidden=!raw;hints.hidden=!!raw;panel.classList.toggle('vmg-c2-has-query',!!raw);
 function markName(node,name){core.highlight(node,name,raw);}
 if(div==='all'&&!q){const overview=c2Arrow('',browseURL('all'),'vmg-c2-mega-overview');overview.prepend(el('span','vmg-c2-overview-shimmer','Browse all products'));overview.insertBefore(el('small','vmg-c2-recommended','Recommended'),overview.lastChild);main.append(overview);}
 ['metals','minerals'].filter(k=>div==='all'||div===k).forEach(k=>{
  const groups=all.filter(p=>p.division===k).map(p=>({p,items:p.subproducts.map((s,i)=>({s,i,r:q?core.materialRank(p,s,q):0})).filter(x=>Number.isFinite(x.r)).sort((a,b)=>a.r-b.r||a.i-b.i).map(x=>x.s)})).filter(g=>g.items.length);
  if(!groups.length)return;
  const h=el('div','vmg-c2-mega-head');h.append(el('strong',null,k==='metals'?'Metals':'Minerals'),c2Arrow('View all',browseURL(k)));main.append(h);
  const grid=el('div','vmg-c2-sheet-group-grid');
  // Keep all materials in catalogue order, grouped under a full-width category link.
  groups.forEach(({p,items})=>{
   count+=items.length;
   const group=el('section','vmg-c2-sheet-group');const heading=link('',p.url,'vmg-c2-sheet-group-title');const headingLabel=el('span','vmg-c2-sheet-group-label',title(p));markName(headingLabel,title(p));const badge=el('span','vmg-c2-category-count',String(items.length));badge.setAttribute('aria-label',items.length+(q?' matching':'')+' materials');heading.append(headingLabel,badge,c2Icon('right'));group.append(heading);
   const rows=el('ul','vmg-c2-sheet-grade-list');items.forEach(s=>{const li=el('li'),a=link(s.name,catalogueURL(p,s));markName(a,s.name);li.append(a);rows.append(li);});group.append(rows);
   grid.append(group);
  });main.append(grid);
 });
 if(!count){
  main.append(core.recovery({browse:()=>{search.value='';draw('all');buttons[0]?.focus({preventScroll:true});},clear:()=>{search.value='';draw(active||'all');search.focus();},ask:()=>{if(current?.sheet)hide(current);core.ask(raw);},suggestion:core.suggest(all,raw,div),onSuggestion:value=>{search.value=value;draw(div);search.focus();}}));
 }
 if(q){const status=el('p','vmg-c2-sheet-result-count',count+' matching material'+(count===1?'':'s'));status.setAttribute('role','status');main.prepend(status);}
 main.scrollTop=0;
 if(!q&&!reduced()){main.classList.remove('vmg-c2-enter');requestAnimationFrame(()=>main.classList.add('vmg-c2-enter'));}
}
search.addEventListener('input',()=>draw(active||'all'));
clear.addEventListener('click',()=>{search.value='';draw(active||'all');search.focus();});
backSheet.addEventListener('click',()=>{if(current?.sheet)hide(current,true);});
let sheetTouch=null;
header.addEventListener('touchstart',e=>{if(e.touches.length===1&&!e.target.closest('button'))sheetTouch={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
header.addEventListener('touchend',e=>{if(sheetTouch&&current?.sheet){const t=e.changedTouches[0];if(t.clientY-sheetTouch.y>70&&Math.abs(t.clientX-sheetTouch.x)<55)hide(current,true);}sheetTouch=null;},{passive:true});
header.addEventListener('touchcancel',()=>{sheetTouch=null;},{passive:true});
matchMedia('(min-width:992px)').addEventListener?.('change',()=>{
  dismissScrollHint();
  document.body.classList.remove('vmg-c2-desktop-open');
  closingPanels.forEach((t,p)=>{clearTimeout(t);p.hidden=true;p.inert=false;p.classList.remove('vmg-c2-desktop-closing');});closingPanels.clear();
  if(current?.sheet)hide(current,false,true);search.value='';draw(active||'all');
 });
panel.addEventListener('click',e=>{if(e.target.closest('a[href]')&&current?.sheet)hide(current);});
 draw('all');register('products',panel,true);
 // Footer Products is another trigger for this exact menu, not a separate drawer.
 // Its ordinary catalogue href remains usable if the shared menu is unavailable.
 document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-vmg-footer-product-menu]');
  if(!trigger||desktop()||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const entry=entries.find(x=>x.panel===panel);
  if(!entry)return;
  e.preventDefault();
  if(current===entry)hide(entry,true);else show(entry,trigger);
 });
 const descriptions={'Who We Are':'Our company, capabilities and global network.','Our Impact':'Responsible sourcing and sustainable resource cycles.','Market Overview':'Explore VMG market references and quotation context.','Metal & Currency References':'Reference prices and exchange rates.','Interactive Chart':'Explore historical market movements.','Resource Hub':'Start with our trade and material resources.','Knowledge Guides':'Learn about recyclable metals and material grades.','Documentation Support':'Guidance on trade and shipment documents.','Our Process':'From enquiry to shipment coordination.','FAQ':'Answers to common trade enquiries.','Market page':'Open the full Market page.','Resources page':'Open the full Resources page.','VMG Brochure':'Download our company profile.'};
 const recommendedNames=new Set(['Market Overview','Resource Hub']);
 function navCopy(name,mobile=false){
  const copy=el('span',mobile?'vmg-drill-link-copy':'vmg-c2-nav-copy');
  const titleRow=el('span','vmg-c2-nav-title-row');
  titleRow.append(el('strong',null,name));
  if(recommendedNames.has(name))titleRow.append(el('small','vmg-c2-nav-recommended','Recommended'));
  copy.append(titleRow);
  if(descriptions[name])copy.append(el('small','vmg-c2-nav-description',descriptions[name]));
  return copy;
 }
 function decorateNavLink(a,name){
  a.dataset.vmgMenuName=name;
  a.classList.add('vmg-c2-descriptive-link');
  a.replaceChildren(navCopy(name),c2Icon('right'));
  return a;
 }
 const aboutMenu=about?.parentElement.querySelector(':scope > .submenu');
 if(aboutMenu){aboutMenu.classList.add('vmg-c2-descriptive-submenu');aboutMenu.querySelectorAll('a[href]').forEach(a=>decorateNavLink(a,a.textContent.trim()));}
 [['market',[['Market Overview','/market/#market-overview-heading'],['Metal & Currency References','/market/#market-data-panel'],['Interactive Chart','/market/#market-chart-heading']]],['resources',[['Resource Hub','/resources/#resource-hub'],['Knowledge Guides','/resources/#recyclable-metal-guides'],['Documentation Support','/resources/#documentation-support'],['Our Process','/resources/#our-process'],['FAQ','/resources/#faq'],['VMG Brochure','/Vashudevan-MetGlobal-Brochure.pdf']]]].forEach(([key,items])=>{const m=el('div','vmg-c2-small-menu');m.id='vmg-c2-'+key+'-menu';const pageName=key==='market'?'Market page':'Resources page';m.append(decorateNavLink(link('', '/'+key+'/'),pageName));items.forEach(([n,u])=>m.append(decorateNavLink(link('',u),n)));register(key,m);});
const list=nav.querySelector(':scope > ul'),drill=el('div','vmg-mobile-drill');
 const productLink=nav.querySelector('[data-vmg-nav-path="products"]');if(productLink){const count=el('small','vmg-nav-material-count',all.reduce((n,p)=>n+p.subproducts.length,0)+' materials');productLink.insertBefore(count,productLink.querySelector('svg'));}
 function addDesk(){const item=nav.querySelector('.vmg-mobile-feedback-item');if(!item||item.querySelector('.vmg-mobile-desk'))return;const desk=link('','/contact-us/#contact-form','vmg-mobile-desk');desk.append(c2Icon('desk'),el('span',null,'VMG Desk'));item.append(desk);}
 addDesk();new MutationObserver(addDesk).observe(list,{childList:true,subtree:true});
 drill.hidden=true;nav.append(drill);let source=null,closeTimer=0;
 function reset(animate=false){
  if(!source)return;const old=source;source=null;old.setAttribute('aria-expanded','false');list.inert=false;nav.classList.remove('vmg-drill-active');clearTimeout(closeTimer);
  if(animate&&!reduced()){drill.classList.add('is-leaving');closeTimer=setTimeout(()=>{if(!source){drill.hidden=true;drill.classList.remove('is-leaving');}},280);}else{drill.hidden=true;drill.classList.remove('is-leaving');}
  if(animate)old.focus({preventScroll:true});
 }
 nav.addEventListener('click',e=>{
  if(desktop()||!nav.classList.contains('open'))return;
  const a=e.target.closest('a');if(!a||a.parentElement?.parentElement!==list)return;
  const entry=entries.find(x=>x.a===a&&!x.sheet);
  const submenu=entry?.panel||a.parentElement.querySelector(':scope > .submenu');
  if(!submenu)return;
  e.preventDefault();e.stopImmediatePropagation();if(current)hide(current);clearTimeout(closeTimer);
  source=a;a.setAttribute('aria-expanded','true');drill.replaceChildren();drill.classList.remove('is-leaving');
  const back=button('Main Menu','vmg-drill-back');const arrow=c2Icon('navright');arrow.classList.add('vmg-drill-back-icon');back.prepend(arrow);back.onclick=()=>reset(true);
  drill.append(back,el('h2','vmg-drill-title',a.textContent.trim()));
  const rows=el('div','vmg-drill-links');
  submenu.querySelectorAll('a[href]').forEach(old=>{
   const name=old.dataset.vmgMenuName||old.textContent.trim();if(['Market page','Resources page','VMG Brochure'].includes(name))return;
   const next=link('',old.getAttribute('href'));next.append(navCopy(name,true),c2Icon('navright'));if(old.target)next.target=old.target;if(old.rel)next.rel=old.rel;next.onclick=e=>{if(!nav.classList.contains('open')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const u=new URL(next.href,location.href);if(u.pathname===location.pathname&&u.search===location.search&&u.hash)document.querySelector('.nav-toggle')?.click();};rows.append(next);
  });
  drill.append(rows);drill.hidden=false;list.inert=true;nav.classList.add('vmg-drill-active');drill.scrollTop=0;back.focus({preventScroll:true});
 },true);
 new MutationObserver(()=>{if(desktop()||(!nav.classList.contains('open')&&(!nav.dataset.vmgReveal||nav.dataset.vmgReveal==='closed')))reset();}).observe(nav,{attributes:true,attributeFilter:['class','data-vmg-reveal']});
 let drillTouch=null;drill.addEventListener('touchstart',e=>{if(e.touches.length===1)drillTouch={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});drill.addEventListener('touchend',e=>{if(drillTouch&&source){const t=e.changedTouches[0];if(t.clientX-drillTouch.x>90&&Math.abs(t.clientY-drillTouch.y)<45)reset(true);}drillTouch=null;},{passive:true});drill.addEventListener('touchcancel',()=>{drillTouch=null;},{passive:true});window.addEventListener('resize',()=>{if(desktop())reset();});
  document.addEventListener('vmg:desktop-nav-close',()=>{if(current&&desktop()){hide(current,false,true);document.body.classList.remove('vmg-c2-desktop-open');}});
  shade.addEventListener('click',()=>hide(current,true));desktopShade.addEventListener('click',()=>{if(current&&desktop())hide(current,true);});document.addEventListener('pointerdown',e=>{if(current&&!current.li.contains(e.target)&&!current.panel.contains(e.target)&&e.target!==shade&&e.target!==desktopShade)hide(current);});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current)hide(current,true);});window.addEventListener('resize',()=>{if(current&&desktop())place(current);else if(current?.sheet)positionMobileSheet(current);else if(current&&!current.sheet)hide(current);});let scheduled=false;window.addEventListener('scroll',()=>{if(current&&desktop()&&!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;if(current)place(current);});}},{passive:true});
}
// One shared intent selector for all existing product quotation links.
/* The same selected-product card is rendered for both enquiry channels. */
function fillEnquirySummary(summary,name,category,p,material,trigger){
 const cardImage=trigger?.closest('article,figure')?.querySelector('img');
 const preferred=cardImage && cardImage.complete && cardImage.naturalWidth ? cardImage.currentSrc : null;
 const im=p&&material?picture(p,material,{eager:true,preferred}):el('img');
 if(!p||!material){im.src='/assets/img/LOGO.png';im.alt='';im.style.objectFit='contain';}
 im.loading='eager';im.alt='';
 const copy=el('div');copy.append(el('strong','vmg-c2-quote-material',name),el('span','vmg-c2-quote-category',category));summary.replaceChildren(im,copy);
}
function initQuoteIntent(){
 if(document.body.dataset.vmgQuoteIntentReady)return;
 document.body.dataset.vmgQuoteIntentReady='1';
 const dialog=el('dialog','vmg-c2-quote-dialog');if(typeof dialog.showModal!=='function')return;
 dialog.setAttribute('aria-labelledby','vmg-c2-quote-title');
 const heading=el('h2',null,'Request a Quote');heading.id='vmg-c2-quote-title';
 const close=button('','vmg-c2-quote-close');close.setAttribute('aria-label','Close quotation options');close.append(c2Icon('close'));
 const top=el('div','vmg-c2-quote-top');top.append(heading,close);
 const summary=el('div','vmg-wa-summary');
 let catalogue=[];const catalogueReady=data().then(all=>{catalogue=all;return all;}).catch(()=>[]);
 const prompt=el('p','vmg-c2-quote-prompt','What would you like to do?');
 const choices=el('fieldset','vmg-c2-quote-choices'),legend=el('legend','vmg-c2-quote-sr','Select buying or selling');choices.append(legend);
 const options=[];
 [['buyer','Buy From Us','Request pricing and availability.'],['seller','Sell To Us','Offer your material for purchase.']].forEach(([value,name,desc])=>{
  const option=button('','vmg-c2-quote-option'),copy=el('span','vmg-c2-quote-option-copy');
  copy.append(el('strong',null,name),el('small',null,desc));option.append(copy,c2Icon('right'));choices.append(option);options.push(option);
  option.onclick=()=>{if(!target)return;target.searchParams.set('type',value);location.assign(target.href);};
 });
 dialog.append(top,summary,prompt,choices);document.body.append(dialog);
 let target=null,trigger=null;
 function dismiss(){if(dialog.open)dialog.close();}
 close.onclick=dismiss;
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();}});
 dialog.addEventListener('close',()=>{document.body.classList.remove('vmg-c2-quote-open');if(trigger?.isConnected)trigger.focus({preventScroll:true});});
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest?.('a[href]');if(!a||a.hasAttribute('download')||a.target==='_blank')return;
  let url;try{url=new URL(a.href,location.href);}catch(_){return;}
  if(url.origin!==location.origin||!/^\/contact-us\/?$/.test(url.pathname)||url.searchParams.get('type')!=='quotation'||!url.searchParams.get('material'))return;
  if(dialog.open)return;
  trigger=a;target=url;
  const name=url.searchParams.get('material'),division=url.searchParams.get('division'),category=url.searchParams.get('category');
  const description=[division==='minerals'?'Minerals':division==='metals'?'Metals':'',category].filter(Boolean).join(' / ');
  const drawSummary=all=>{
   if(target!==url)return;
   const p=all.find(p=>(!division||p.division===division)&&(!category||core.normalize(title(p))===core.normalize(category)||core.normalize(p.name)===core.normalize(category))&&p.subproducts.some(s=>core.normalize(s.name)===core.normalize(name)));
   const material=p?.subproducts.find(s=>core.normalize(s.name)===core.normalize(name));
   fillEnquirySummary(summary,name,description,p,material);
  };
  drawSummary(catalogue);if(!catalogue.length)catalogueReady.then(drawSummary);
  try{dialog.showModal();}catch(_){return;}
  e.preventDefault();document.body.classList.add('vmg-c2-quote-open');options[0].focus({preventScroll:true});
 });
}
 // Shared product-specific WhatsApp enquiry. No data is sent until the user opens WhatsApp.
 const waIcon=()=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','currentColor');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','M12 2a10 10 0 0 0-8.7 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.4-.2-2.7.7.7-2.6-.2-.4a8.2 8.2 0 1 1 7 3.7zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.2l-.8.9c-.2.2-.3.2-.6.1-.3-.1-1.1-.4-2-1.3-.7-.7-1.2-1.5-1.3-1.8-.1-.2 0-.4.1-.5l.4-.5.2-.4c.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4 0 1.3 1 2.6 1.1 2.8.1.2 2 3.1 4.9 4.2 1.5.6 2.2.7 3 .5.7-.1 1.5-.7 1.7-1.2.2-.5.2-1 .1-1.1l-.9-.5z');svg.append(path);return svg;};
 function waButton(p,s){
  const b=button('','vmg-wa-trigger');b.setAttribute('aria-label','WhatsApp enquiry for '+s.name);b.title='Enquire on WhatsApp';b.setAttribute('aria-haspopup','dialog');b.append(waIcon());
  b.addEventListener('click',e=>{e.stopPropagation();openWA(p,s,b);});
  return b;
 }
 function waSpecHint(p){
  if(p.slug==='silica-sand')return 'AFS, mesh, SiO₂, Fe₂O₃, moisture';
  if(p.slug==='m-sand')return 'Grading, application, moisture';
  if(p.slug==='china-clay')return 'Grade, brightness, particle size, moisture';
  if(p.slug==='ball-clay'||p.slug==='quartz')return 'Grade, particle size, chemistry, moisture';
  if(p.slug==='ingots')return 'Alloy grade, composition, specification';
  if(p.slug==='copper'||p.slug==='copper-bearing')return 'Copper content, grade, purity, recovery';
  if(p.slug==='aluminum')return 'Alloy grade, cleanliness, attachments, recovery';
  if(p.slug==='ferrous'||p.slug==='stainless-steel')return 'Grade, dimensions, quality, contamination';
  return 'Grade, quality, composition, packing or inspection requirements';
 }
 function waMessage(p,s,intent,values){
  const sell=intent==='seller',clean=v=>String(v||'').replace(/[\r\n]+/g,' ').trim();
  const fields=[[sell?'Available quantity':'Required quantity',values.quantity?clean(values.quantity)+' MT':''],[sell?'Loading location':'Delivery destination',values.location],['Trade terms',values.trade],['Preferred payment terms',values.payment],[sell?'Country of origin':'Preferred country of origin',values.origin],[sell?'Offering price':'Target price',values.price],['Supply frequency',values.frequency],['Specifications',values.specification],['Remarks',values.remarks]];
  return ['*VMG Product Enquiry — '+(sell?'SELL':'BUY')+'*','',sell?'Hello, I would like to offer the following material to VMG.':'Hello, I am interested in buying the following material from VMG.','','Material: '+s.name,'Category: '+title(p),...fields.filter(([,v])=>clean(v)).map(([k,v])=>k+': '+clean(v)),'','Product: '+new URL(urlFor(p,s),location.origin).href,'',sell?'Please let me know your purchase requirements and offer.':'Please share availability and your best offer.'].join('\n');
 }
 let waDialog=null,waCurrent=null,waTrigger=null,waPage=null;
 function openWA(p,s,trigger){
  if(!waDialog){
   waDialog=el('dialog','vmg-c2-quote-dialog vmg-wa-dialog');if(typeof waDialog.showModal!=='function'){waDialog=null;return;}
   waDialog.setAttribute('aria-labelledby','vmg-wa-title');document.body.append(waDialog);
   waDialog.addEventListener('click',e=>{if(e.target===waDialog){const r=waDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)waDialog.close();}});
   waDialog.addEventListener('close',()=>{const prior=waPage,opener=waTrigger;waCurrent=waTrigger=waPage=null;document.body.classList.remove('vmg-c2-quote-open');const restore=()=>{if(prior&&Math.abs(scrollY-prior.y)>1)window.scrollTo({left:prior.x,top:prior.y,behavior:'instant'});};restore();requestAnimationFrame(()=>{restore();if(opener?.isConnected)opener.focus({preventScroll:true});});});
  }
  if(waDialog.open||document.body.classList.contains('vmg-c2-quote-open'))return;
  waCurrent={p,s};waTrigger=trigger;waPage={x:scrollX,y:scrollY};
  drawWA();try{waDialog.showModal();}catch(_){return;}document.body.classList.add('vmg-c2-quote-open');waDialog.querySelector('.vmg-c2-quote-option')?.focus({preventScroll:true});
 }
 function drawWA(){
  if(!waCurrent)return;
  const {p,s}=waCurrent,heading=el('h2',null,'WhatsApp Enquiry');heading.id='vmg-wa-title';
  const top=el('div','vmg-c2-quote-top'),close=button('','vmg-c2-quote-close');close.setAttribute('aria-label','Close WhatsApp enquiry');close.append(c2Icon('close'));close.onclick=()=>waDialog.close();top.append(heading,close);
  const summary=el('div','vmg-wa-summary');fillEnquirySummary(summary,s.name,divName(p)+' / '+title(p),p,s,waTrigger);
  const stage=el('div','vmg-wa-stage');waDialog.replaceChildren(top,summary,stage);
  const choose=()=>{
   stage.replaceChildren(el('p','vmg-c2-quote-prompt','What would you like to do?'));
   const choices=el('fieldset','vmg-c2-quote-choices');choices.append(el('legend','vmg-c2-quote-sr','Select buying or selling'));
   [['buyer','Buy From Us','Request pricing and availability.'],['seller','Sell To Us','Offer your material for purchase.']].forEach(([intent,name,desc])=>{
    const option=button('','vmg-c2-quote-option');const copy=el('span','vmg-c2-quote-option-copy');copy.append(el('strong',null,name),el('small',null,desc));option.append(copy,c2Icon('right'));option.onclick=()=>details(intent);choices.append(option);
   });stage.append(choices);
  };
  const details=intent=>{
   const sell=intent==='seller',form=el('div','vmg-wa-form');
   const intentRow=el('div','vmg-wa-intent'),back=button('Change','vmg-wa-back');back.onclick=()=>{choose();stage.querySelector('.vmg-c2-quote-option')?.focus({preventScroll:true});};intentRow.append(el('strong',null,sell?'Sell To VMG':'Buy From VMG'),back);
   const intro=el('p','vmg-wa-help','Continue directly, or add optional trade details.');
   const basic=el('details','vmg-wa-disclosure');basic.append(el('summary',null,'Add trade details (optional)'));
   const grid=el('div','vmg-wa-fields');const inputs={};
   function field(host,key,label,options,placeholder,kind='text'){
    const wrap=el('label','vmg-wa-field');wrap.append(el('span',null,label));let control;
    if(options){control=el('select');options.forEach(([v,t])=>{const o=el('option',null,t);o.value=v;control.append(o);});}
    else{control=el(kind==='textarea'?'textarea':'input');if(kind!=='textarea')control.type=kind;if(kind==='number'){control.min='0.001';control.step='any';control.inputMode='decimal';}else control.maxLength=kind==='textarea'?300:100;if(placeholder)control.placeholder=placeholder;if(kind==='textarea')control.rows=2;}
    control.name=key;control.autocomplete='off';wrap.append(control);host.append(wrap);inputs[key]=control;return control;
   }
   const choices=values=>[['','Not decided'],...values.map(v=>[v,v])];
   field(grid,'quantity',sell?'Available quantity (MT)':'Required quantity (MT)',null,'e.g. 100','number');
   field(grid,'location',sell?'Loading location':'Delivery location',null,'City / port / country');
   field(grid,'trade','Trade terms',choices(['CIF','CFR','FOB','EXW','FCA','DAP','Other']),null);
   field(grid,'payment','Preferred payment terms',choices(['LC at Sight','Usance LC','Advance Payment','T/T','D/P','D/A','Negotiable','Other']),null);
   const advanced=el('details','vmg-wa-disclosure vmg-wa-advanced');advanced.append(el('summary',null,'Additional trade details'));
   const more=el('div','vmg-wa-fields');
   field(more,'origin',sell?'Country of origin':'Preferred country of origin',null,'Country');
   field(more,'price',sell?'Offering price':'Target price',null,'e.g. USD 2,000/MT CIF');
   field(more,'frequency','Frequency',choices(['One-time','Regular','Monthly','Other']),null);
   field(more,'specification','Specifications',null,waSpecHint(p),'textarea');
   field(more,'remarks','Remarks / other terms',null,'Any additional requirements','textarea');
   advanced.append(more);basic.append(grid,advanced);
   const submit=el('button','vmg-wa-continue');submit.type='button';submit.append(waIcon(),el('span',null,'Continue to WhatsApp'));
   const note=el('p','vmg-wa-help vmg-wa-note','Review and send the message in WhatsApp. No enquiry is sent automatically.');
   form.append(intentRow,intro,basic,submit,note);stage.replaceChildren(form);submit.focus({preventScroll:true});
   submit.addEventListener('click',()=>{
    const invalid=Object.values(inputs).find(input=>!input.checkValidity());if(invalid){basic.open=true;invalid.reportValidity();return;}
    // Use the existing public VMG WhatsApp business link, shared by the header/footer.
    const contact=document.querySelector('.vmg-footer-socials a[href^="https://wa.me/"], .vmg-social-link[href^="https://wa.me/"]');
    let recipient;try{recipient=new URL(contact?.href);}catch(_){}
    if(!recipient||recipient.protocol!=='https:'||recipient.hostname!=='wa.me'||!/^\/91[6-9]\d{9}$/.test(recipient.pathname)){note.textContent='WhatsApp is unavailable. Please use Get Quote.';return;}
    const values=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value.trim()]));
    const message=waMessage(p,s,intent,values);
    recipient.search='?text='+encodeURIComponent(message);recipient.hash='';
    const url=recipient.href;
    // Avoid collecting the text, prices, locations or other private trade details in analytics.
    try{window.vmgTrackEvent?.('whatsapp_enquiry_click',{product_category:p.slug,link_text:s.name,form_type:intent,channel:'whatsapp'});}catch(_){}
    window.open(url,'_blank','noopener,noreferrer');
   });
  };
  choose();
 }
 function initWAStatic(all){
  const pathname=location.pathname.replace(/index\.html$/,'').replace(/\/$/,'');
  const p=all.find(item=>item.url.replace(/\/$/,'')===pathname);
  if(!p)return;
  p.subproducts.forEach(s=>{
   const card=document.getElementById(s.slug);if(!card?.classList.contains('seo-catalogue-card'))return;
   const caption=card.querySelector('figcaption');if(!caption||caption.querySelector('.vmg-wa-trigger'))return;
   const name=el('span','vmg-wa-caption-name');while(caption.firstChild)name.append(caption.firstChild);
   caption.classList.add('vmg-wa-caption');caption.append(name,waButton(p,s));
  });
 }

 window.VMGProductActions={quoteURL:quote,detailURL:urlFor,picture,waIcon,openWhatsApp:openWA};
 function init(){initQuoteIntent();data().then(all=>{initCatalogue(all);initNav(all);initWAStatic(all); }).catch(e=>console.error('VMG catalogue:',e));}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

