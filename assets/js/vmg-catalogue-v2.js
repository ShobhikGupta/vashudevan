
(function(){
'use strict';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const link=(text,url,cls)=>{const a=el('a',cls,text);a.href=url;return a;};
const button=(text,cls)=>{const b=el('button',cls,text);b.type='button';return b;};
const title=p=>p.slug==='aluminum'?'Aluminium':p.name===p.name.toUpperCase()?p.name.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()):p.name;
const divName=p=>p.division==='minerals'?'Minerals':'Metals';
const urlFor=(p,s)=>p.url+(s?'#'+encodeURIComponent(s.slug):'');
const quote=(p,s)=>'/contact-us/?type=quotation&material='+encodeURIComponent(s.name)+'&category='+encodeURIComponent(title(p))+'#contact-form';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function c2Icon(name){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.7');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');s.classList.add('vmg-c2-icon');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',({chevron:'m6 9 6 6 6-6',navright:'m9 6 6 6-6 6',desk:'M3 14v-3a9 9 0 0 1 18 0v3M3 13h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a1 1 0 0 1-1-1zM21 13h-2a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h1a1 1 0 0 0 1-1zM21 18v1a3 3 0 0 1-3 3h-4',external:'M7 17 17 7M7 7h10v10',right:'M4 12h15m-6-6 6 6-6 6',close:'M6 6l12 12M18 6 6 18',search:'M21 21l-5-5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1'})[name]);s.append(p);return s;}
function c2Arrow(t,u,c){const a=link(t,u,c);a.append(c2Icon('right'));return a;}
let promise;
function data(){return promise||(promise=fetch('/assets/data/products.json?v=20261204-catalogue2',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Catalogue unavailable');return r.json();}).then(d=>d.products).catch(e=>{promise=null;throw e;}));}
function picture(p,s){const im=el('img');im.src=s?s.image:p.icon;im.alt=(s?s.name:title(p))+(p.division==='minerals'?' — representative reference image':'');im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';if(s&&s.fallbackImage)im.addEventListener('error',()=>{im.src=s.fallbackImage;},{once:true});return im;}
function credit(s){if(!s.imageSource)return null;const a=link('Reference photo · '+s.imageCredit,s.imageSource,'vmg-c2-credit');a.target='_blank';a.rel='noopener noreferrer';a.title=s.imageLicense+' — source and licence';return a;}
function material(p,s,scope){const a=el('article','vmg-c2-material');a.id=scope===p.slug?s.slug:'material-'+p.slug+'-'+s.slug;const imgLink=link('',urlFor(p,s),'vmg-c2-image');imgLink.append(picture(p,s));const body=el('div','vmg-c2-copy');body.append(el('h3',null,s.name),el('p','vmg-c2-spec',s.specification||'Trade grade · Enquire for specifications'));const actions=el('div','vmg-c2-actions');actions.append(link('View Details',urlFor(p,s),'vmg-c2-detail'),c2Arrow('Get Quote',quote(p,s),'vmg-c2-quote'));body.append(actions);const cr=credit(s);if(cr)body.append(cr);a.append(imgLink,body);return a;}
function category(p){const a=link('',p.url,'vmg-c2-category');a.append(picture(p,p.subproducts[0]));const copy=el('div');copy.append(el('strong',null,title(p)),el('small',null,p.subproducts.length+' material'+(p.subproducts.length===1?'':'s')+' →'));a.append(copy);return a;}
function initCatalogue(all){
 const root=document.getElementById('vmg-catalogue-v2');if(!root)return;
 const scope=document.body.dataset.vmgCatalogueScope||'all';
 const fixed=all.find(p=>p.slug===scope);
 let division=fixed?fixed.division:scope==='metals'||scope==='minerals'?scope:'all';
 let view='catalogue';try{if(localStorage.getItem('vmg-catalogue-view')==='grid')view='grid';}catch(e){}
 if(fixed)view='catalogue';
 const grid=document.getElementById('main-products-grid'),search=document.getElementById('product-search');
 const section=root.closest('.vmg-products-directory');
 const status=document.getElementById('search-results-count');
 const toolbar=el('div','vmg-c2-toolbar'),tabs=el('div','vmg-c2-tabs'),views=el('div','vmg-c2-views');
 const choices=[['all','All Products'],['metals','Metals'],['minerals','Minerals']];
 const catalogue=el('div','vmg-c2-layout'),sidebar=el('aside','vmg-c2-sidebar'),content=el('div','vmg-c2-content'),mobile=el('select','vmg-c2-mobile-select');
 mobile.setAttribute('aria-label','Jump to category');
 const note=el('p','vmg-c2-note','Mineral photographs are representative reference images, not photographs of VMG stock or proof of technical grade. Specifications are confirmed with each quotation.');
 catalogue.append(sidebar,content);toolbar.append(tabs,views);root.append(toolbar,mobile,catalogue,note);
 let observer=null;let active='';let groups=[];
 function scroll(id){const t=document.getElementById(id);if(t)t.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'});}
 function highlight(id){if(active===id)return;active=id;sidebar.querySelectorAll('[data-cat]').forEach(b=>{const yes=b.dataset.cat===id;b.classList.toggle('is-active',yes);if(yes){b.setAttribute('aria-current','true');b.parentElement.open=true;}else{b.removeAttribute('aria-current');b.parentElement.open=false;}});mobile.value=id;}
 function render(){
   if(observer)observer.disconnect();active='';tabs.replaceChildren();views.replaceChildren();sidebar.replaceChildren();content.replaceChildren();mobile.replaceChildren();
   const arr=fixed?[fixed]:all.filter(p=>division==='all'||p.division===division);
   groups=arr;
   if(!fixed)choices.forEach(([key,name])=>{const b=button(name,'vmg-c2-tab');b.setAttribute('aria-pressed',String(division===key));b.onclick=()=>{division=key;render();};tabs.append(b);});
   else{tabs.append(link('All Products','/products/'),el('span',null,'/'),link('Minerals','/products/minerals/'),el('span',null,'/ '+title(fixed)));}
   if(!fixed)[['catalogue','Catalogue'],['grid','Grid']].forEach(([key,name])=>{const b=button(name,'vmg-c2-view');b.prepend(c2Icon(key==='grid'?'grid':'list'));b.setAttribute('aria-pressed',String(view===key));b.onclick=()=>{view=key;try{localStorage.setItem('vmg-catalogue-view',key);}catch(e){}render();};views.append(b);});
   catalogue.classList.toggle('is-grid',view==='grid');mobile.hidden=view==='grid';sidebar.hidden=view==='grid';
   const count=arr.reduce((n,p)=>n+p.subproducts.length,0);if(status&&!search?.value.trim())status.textContent=arr.length+' categories · '+count+' materials';
   if(view==='grid'){
     ['metals','minerals'].forEach(div=>{const list=arr.filter(p=>p.division===div);if(!list.length)return;const h=el('h2','vmg-c2-division-title',div==='metals'?'Metals':'Minerals');const box=el('div','vmg-c2-parent-grid');list.forEach(p=>box.append(category(p)));content.append(h,box);});
   }else{
     sidebar.append(el('strong','vmg-c2-side-heading','All Categories'));
     let previous='';
     arr.forEach((p,i)=>{
       if(previous!==p.division){sidebar.append(el('small','vmg-c2-side-label',divName(p)));previous=p.division;}
       const id='category-'+p.slug;const item=el('details','vmg-c2-side-item');item.open=i===0;const summary=el('summary');summary.dataset.cat=id;summary.append(el('span',null,title(p)),el('small',null,String(p.subproducts.length)),c2Icon('chevron'));summary.addEventListener('click',e=>{e.preventDefault();if(active===id)item.open=!item.open;else{highlight(id);scroll(id);}});item.append(summary);
       p.subproducts.forEach(s=>{const a=link(s.name,'#'+(fixed?s.slug:'material-'+p.slug+'-'+s.slug));a.onclick=e=>{e.preventDefault();scroll(a.hash.slice(1));};item.append(a);});sidebar.append(item);
       const opt=el('option',null,title(p));opt.value=id;mobile.append(opt);
       const group=el('section','vmg-c2-group');group.id=id;const head=el('div','vmg-c2-group-head');head.append(el('div','vmg-c2-group-name',title(p)),link('View category →',p.url,'vmg-c2-all'));if(fixed)head.lastChild.remove();group.append(head,el('p','vmg-c2-group-desc',p.division==='minerals'?'Industrial mineral supply · Specifications confirmed per enquiry.':p.subproducts.length+' recyclable metal materials and trade grades.'));
       const cards=el('div','vmg-c2-material-grid');p.subproducts.forEach(s=>cards.append(material(p,s,scope)));group.append(cards);content.append(group);
     });
     mobile.onchange=()=>{highlight(mobile.value);scroll(mobile.value);};
     if(arr.length)highlight('category-'+arr[0].slug);
     if('IntersectionObserver'in window){observer=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);if(visible.length)highlight(visible[0].target.id);},{rootMargin:'-180px 0px -55% 0px',threshold:0});content.querySelectorAll('.vmg-c2-group').forEach(n=>observer.observe(n));}
   }
   note.hidden=!arr.some(p=>p.division==='minerals');
 }
 function sync(){const searching=!!search?.value.trim();root.hidden=searching;section.classList.toggle('vmg-c2-browsing',!searching);if(!searching&&status)status.textContent=groups.length+' categories · '+groups.reduce((n,p)=>n+p.subproducts.length,0)+' materials';}
 render();sync();if(search){search.addEventListener('input',()=>requestAnimationFrame(sync));document.addEventListener('vmg:products-rendered',sync);document.addEventListener('vmg:directory-query-reset',sync);window.addEventListener('popstate',()=>requestAnimationFrame(sync));}
 if(location.hash){const id=decodeURIComponent(location.hash.slice(1));if(document.getElementById(id))requestAnimationFrame(()=>scroll(id));}
}
function initNav(all){
 const nav=document.getElementById('site-nav');if(!nav||nav.dataset.c2Ready)return;nav.dataset.c2Ready='1';const about=nav.querySelector('li.has-submenu > a');if(about&&!about.querySelector('.vmg-c2-icon')){const ico=c2Icon('chevron');ico.classList.add('vmg-about-chevron');about.append(ico);}
 const desktop=()=>matchMedia('(min-width:992px)').matches,hover=()=>desktop()&&matchMedia('(hover:hover) and (pointer:fine)').matches;
 const entries=[];let current=null,timer=0,returnToMenu=false,sheetScroll=0;
 const shade=el('div','vmg-c2-shade');shade.hidden=true;document.body.append(shade);
 function hide(x,restore=false){if(!x)return;if(x.sheet&&!desktop())sheetScroll=main.scrollTop;x.panel.hidden=true;x.a.setAttribute('aria-expanded','false');x.panel.removeAttribute('aria-modal');x.panel.removeAttribute('role');if(current===x)current=null;shade.hidden=true;document.body.classList.remove('vmg-c2-sheet-open');if(!desktop()&&x.sheet){const back=returnToMenu;returnToMenu=false;if(restore&&back){setTimeout(()=>{if(!nav.classList.contains('open'))document.querySelector('.nav-toggle')?.click();x.a.focus();},0);}else if(restore)document.querySelector('.nav-toggle')?.focus();}else if(restore)x.a.focus();}
 function place(x){const r=nav.getBoundingClientRect(),a=x.a.getBoundingClientRect();if(desktop()||x.sheet){if(x.panel.parentElement!==document.body)document.body.append(x.panel);x.panel.style.setProperty('--c2-top',Math.max(0,r.bottom)+'px');x.panel.style.setProperty('--c2-left',Math.max(12,Math.min(innerWidth-252,a.left+a.width/2-120))+'px');}else if(x.panel.parentElement!==x.li)x.li.append(x.panel);}
 function show(x){clearTimeout(timer);if(current&&current!==x)hide(current);place(x);x.panel.hidden=false;x.a.setAttribute('aria-expanded','true');current=x;if(!desktop()&&x.sheet){const toggle=document.querySelector('.nav-toggle');returnToMenu=nav.classList.contains('open');if(returnToMenu)toggle?.click();shade.hidden=false;document.body.classList.add('vmg-c2-sheet-open');x.panel.setAttribute('role','dialog');x.panel.setAttribute('aria-modal','true');backSheet.hidden=!returnToMenu;main.scrollTop=sheetScroll;x.panel.querySelector('.vmg-c2-sheet-close')?.focus({preventScroll:true});}}
 function delay(x){clearTimeout(timer);timer=setTimeout(()=>{if(current===x&&!x.li.matches(':hover')&&!x.panel.matches(':hover')&&!x.panel.contains(document.activeElement))hide(x);},180);}
 function register(key,panel,sheet=false){const a=nav.querySelector('a[data-vmg-nav-path="'+key+'"]');if(!a)return;const li=a.parentElement;li.classList.add('vmg-c2-nav-parent');a.classList.add('vmg-c2-nav-link');a.append(c2Icon('chevron'));a.setAttribute('aria-controls',panel.id);a.setAttribute('aria-expanded','false');panel.hidden=true;li.append(panel);const x={a,li,panel,sheet};entries.push(x);
 a.addEventListener('click',e=>{e.preventDefault();if(hover()&&current===x)return;current===x?hide(x):show(x);});
 a.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();show(x);panel.querySelector('button,a')?.focus();}else if(e.key==='Tab'&&!e.shiftKey&&current===x&&desktop()){e.preventDefault();panel.querySelector('.vmg-c2-mega-tab,a')?.focus();}});
 li.addEventListener('mouseenter',()=>{if(hover())show(x);});li.addEventListener('mouseleave',()=>{if(hover())delay(x);});panel.addEventListener('mouseenter',()=>clearTimeout(timer));panel.addEventListener('mouseleave',()=>{if(hover())delay(x);});
 panel.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=Array.from(panel.querySelectorAll('a[href],button,input')).filter(n=>n.getClientRects().length);if(!f.length)return;if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();if(!desktop()&&sheet)f[f.length-1].focus();else a.focus();}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();if(!desktop()&&sheet)f[0].focus();else{hide(x);(li.nextElementSibling?.querySelector('a')||a).focus();}}});
 panel.querySelector('.vmg-c2-sheet-close')?.addEventListener('click',()=>hide(x,true));
 }
 const panel=el('div','vmg-c2-mega');panel.id='vmg-c2-products-menu';panel.setAttribute('aria-label','Browse products');const header=el('div','vmg-c2-sheet-head'),close=button('','vmg-c2-sheet-close');close.setAttribute('aria-label','Close product categories');close.append(c2Icon('close'));const backSheet=button('','vmg-c2-sheet-back');backSheet.setAttribute('aria-label','Back to main menu');const backIcon=c2Icon('navright');backIcon.style.transform='rotate(180deg)';backSheet.append(backIcon);header.append(backSheet,el('strong',null,'Product categories'),close);
 const rail=el('div','vmg-c2-mega-rail'),main=el('div','vmg-c2-mega-main');const searchRow=el('div','vmg-c2-sheet-search'),search=el('input');search.type='search';search.placeholder='Find a material or grade…';search.setAttribute('aria-label','Find a material or grade');const clear=button('','vmg-c2-search-clear');clear.setAttribute('aria-label','Clear material search');clear.append(c2Icon('close'));clear.hidden=true;const searchField=el('div','vmg-c2-search-field');searchField.append(c2Icon('search'),search,clear);const hints=el('div','vmg-c2-search-hints');hints.append(el('span',null,'Try:'));['6063','HMS 1 & 2','Silica Sand'].forEach(term=>{const chip=button(term,'vmg-c2-hint');chip.addEventListener('click',()=>{search.value=term;draw('all');});hints.append(chip);});searchRow.append(searchField,hints);panel.append(header,searchRow,rail,main);rail.append(el('div','vmg-c2-mega-kicker','Product divisions'));let active='';const tabs=[['all','All Products'],['metals','Metals'],['minerals','Minerals']];const buttons=tabs.map(([k,n])=>{const b=button('','vmg-c2-mega-tab');const count=all.filter(p=>k==='all'||p.division===k).reduce((n,p)=>n+p.subproducts.length,0);b.append(el('span',null,n),el('small',null,String(count)),c2Icon('chevron'));b.onclick=()=>{draw(k);};b.onmouseenter=()=>{if(hover()&&active!==k)draw(k);};rail.append(b);return b;});
 function draw(div){active=div;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(tabs[i][0]===div)));main.replaceChildren();if(!desktop()){drawMobile(div);return;}if(div==='all')main.append(c2Arrow('Browse all products','/products/','vmg-c2-mega-overview'));['metals','minerals'].filter(k=>div==='all'||div===k).forEach(k=>{const h=el('div','vmg-c2-mega-head');h.append(el('strong',null,k==='metals'?'Metals':'Minerals'),c2Arrow('View all','/products/'+k+'/'));main.append(h);const cols=el('div','vmg-c2-mega-grid');all.filter(p=>p.division===k).forEach(p=>{const col=el('div','vmg-c2-mega-col');col.append(link(title(p),p.url,'vmg-c2-mega-category'));p.subproducts.slice(0,5).forEach(s=>col.append(link(s.name,urlFor(p,s))));if(p.subproducts.length>5)col.append(c2Arrow('View all '+p.subproducts.length,p.url,'vmg-c2-mega-more'));cols.append(col);});main.append(cols);});main.scrollTop=0;main.classList.remove('vmg-c2-enter');void main.offsetWidth;main.classList.add('vmg-c2-enter');}
function drawMobile(div){
 const raw=search.value.trim(),q=raw.toLowerCase().replace(/aluminum/g,'aluminium');let count=0;
 clear.hidden=!raw;hints.hidden=!!raw;panel.classList.toggle('vmg-c2-has-query',!!raw);
 function markName(node,name){
  if(!raw)return;
  const index=name.toLowerCase().indexOf(raw.toLowerCase());if(index<0)return;
  const mark=el('mark','vmg-c2-match',name.slice(index,index+raw.length));node.replaceChildren(document.createTextNode(name.slice(0,index)),mark,document.createTextNode(name.slice(index+raw.length)));
 }
 if(div==='all'&&!q)main.append(c2Arrow('Browse all products','/products/','vmg-c2-mega-overview'));
 ['metals','minerals'].filter(k=>div==='all'||div===k).forEach(k=>{
  const groups=all.filter(p=>p.division===k).map(p=>({p,items:p.subproducts.filter(s=>!q||(title(p)+' '+s.name+' '+(s.specification||'')).toLowerCase().replace(/aluminum/g,'aluminium').includes(q))})).filter(g=>g.items.length);
  if(!groups.length)return;
  const h=el('div','vmg-c2-mega-head');h.append(el('strong',null,k==='metals'?'Metals':'Minerals'),c2Arrow('View all','/products/'+k+'/'));main.append(h);
  const grid=el('div','vmg-c2-sheet-group-grid');
  // Row-major grid: adjacent headings share the same baseline and subsequent rows align.
  groups.forEach(({p,items})=>{
   count+=items.length;
   const group=el('section','vmg-c2-sheet-group');const heading=link(title(p),p.url,'vmg-c2-sheet-group-title');markName(heading,title(p));group.append(heading);
   const rows=el('ul','vmg-c2-sheet-grade-list');items.forEach(s=>{const li=el('li'),a=link(s.name,urlFor(p,s));markName(a,s.name);li.append(a);rows.append(li);});group.append(rows);
   grid.append(group);
  });main.append(grid);
 });
 if(!count)main.append(el('p','vmg-c2-sheet-empty','No matching materials in this division. Try another search or choose All Products.'));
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
matchMedia('(min-width:992px)').addEventListener?.('change',()=>{search.value='';draw(active||'all');});
panel.addEventListener('click',e=>{if(!desktop()&&e.target.closest('a[href]')&&current?.sheet)hide(current);});
 draw('all');register('products',panel,true);
 [['market',[['Market Overview','/market/#market-overview-heading'],['Metal & Currency References','/market/#market-data-panel'],['Interactive Chart','/market/#market-chart-heading']]],['resources',[['Resource Hub','/resources/#resource-hub'],['Knowledge Guides','/resources/#recyclable-metal-guides'],['Documentation Support','/resources/#documentation-support'],['Our Process','/resources/#our-process'],['FAQ','/resources/#faq'],['VMG Brochure','/Vashudevan-MetGlobal-Company-Profile.pdf']]]].forEach(([key,items])=>{const m=el('div','vmg-c2-small-menu');m.id='vmg-c2-'+key+'-menu';m.append(c2Arrow(key==='market'?'Market page':'Resources page','/'+key+'/'));items.forEach(([n,u])=>m.append(c2Arrow(n,u)));register(key,m);});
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
  const descriptions={'Who We Are':'Our company, capabilities and global network.','Our Impact':'Responsible sourcing and sustainable resource cycles.','Market Overview':'Explore VMG market references and quotation context.','Metal & Currency References':'Reference prices and exchange rates.','Interactive Chart':'Explore historical market movements.','Resource Hub':'Start with our trade and material resources.','Knowledge Guides':'Learn about recyclable metals and material grades.','Documentation Support':'Guidance on trade and shipment documents.','Our Process':'From enquiry to shipment coordination.','FAQ':'Answers to common trade enquiries.'};
  submenu.querySelectorAll('a[href]').forEach(old=>{
   const name=old.textContent.trim();if(['Market page','Resources page','VMG Brochure'].includes(name))return;
   const next=link('',old.getAttribute('href'));const copy=el('span','vmg-drill-link-copy');copy.append(el('strong',null,name));if(descriptions[name])copy.append(el('small',null,descriptions[name]));next.append(copy,c2Icon('navright'));if(old.target)next.target=old.target;if(old.rel)next.rel=old.rel;next.onclick=()=>{if(nav.classList.contains('open'))document.querySelector('.nav-toggle')?.click();};rows.append(next);
  });
  drill.append(rows);drill.hidden=false;list.inert=true;nav.classList.add('vmg-drill-active');drill.scrollTop=0;back.focus({preventScroll:true});
 },true);
 new MutationObserver(()=>{if(desktop()||(!nav.classList.contains('open')&&(!nav.dataset.vmgReveal||nav.dataset.vmgReveal==='closed')))reset();}).observe(nav,{attributes:true,attributeFilter:['class','data-vmg-reveal']});
 let drillTouch=null;drill.addEventListener('touchstart',e=>{if(e.touches.length===1)drillTouch={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});drill.addEventListener('touchend',e=>{if(drillTouch&&source){const t=e.changedTouches[0];if(t.clientX-drillTouch.x>90&&Math.abs(t.clientY-drillTouch.y)<45)reset(true);}drillTouch=null;},{passive:true});drill.addEventListener('touchcancel',()=>{drillTouch=null;},{passive:true});window.addEventListener('resize',()=>{if(desktop())reset();});
  shade.addEventListener('click',()=>hide(current,true));document.addEventListener('pointerdown',e=>{if(current&&!current.li.contains(e.target)&&!current.panel.contains(e.target)&&e.target!==shade)hide(current);});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current)hide(current,true);});window.addEventListener('resize',()=>{if(current&&desktop())place(current);else if(current&&!current.sheet)hide(current);});let scheduled=false;window.addEventListener('scroll',()=>{if(current&&desktop()&&!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;if(current)place(current);});}},{passive:true});
}
function initQuote(){const form=document.getElementById('contact-form'),message=document.getElementById('message');if(!form||!message)return;const q=new URLSearchParams(location.search),m=q.get('material');if(!m||message.value.trim())return;message.value='Material: '+m.slice(0,180)+(q.get('category')?'\nCategory: '+q.get('category').slice(0,100):'')+'\nQuantity (MT): \nDestination / origin: \nSpecifications / delivery terms: ';message.dispatchEvent(new Event('input',{bubbles:true}));}
function init(){initQuote();data().then(all=>{initCatalogue(all);initNav(all);const home=document.getElementById('vmg-home-category-panel');if(home&&!home.querySelector('.vmg-c2-mineral-home')){const a=link('Explore Minerals →','/products/minerals/','vmg-c2-mineral-home');home.after(a);} }).catch(e=>console.error('VMG catalogue:',e));}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
