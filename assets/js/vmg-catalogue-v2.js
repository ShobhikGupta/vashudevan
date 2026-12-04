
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
function c2Icon(name){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.7');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');s.classList.add('vmg-c2-icon');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',({chevron:'m6 9 6 6 6-6',right:'M4 12h15m-6-6 6 6-6 6',close:'M6 6l12 12M18 6 6 18',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1'})[name]);s.append(p);return s;}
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
 const nav=document.getElementById('site-nav');if(!nav||nav.dataset.c2Ready)return;nav.dataset.c2Ready='1';
 const desktop=()=>matchMedia('(min-width:992px)').matches,hover=()=>desktop()&&matchMedia('(hover:hover) and (pointer:fine)').matches;
 const entries=[];let current=null,timer=0;
 const shade=el('div','vmg-c2-shade');shade.hidden=true;document.body.append(shade);
 function hide(x,restore=false){if(!x)return;x.panel.hidden=true;x.a.setAttribute('aria-expanded','false');x.panel.removeAttribute('aria-modal');x.panel.removeAttribute('role');if(current===x)current=null;shade.hidden=true;document.body.classList.remove('vmg-c2-sheet-open');if(restore){if(!desktop()&&x.sheet)document.querySelector('.nav-toggle')?.focus();else x.a.focus();}}
 function place(x){const r=nav.getBoundingClientRect(),a=x.a.getBoundingClientRect();if(desktop()||x.sheet){if(x.panel.parentElement!==document.body)document.body.append(x.panel);x.panel.style.setProperty('--c2-top',Math.max(0,r.bottom)+'px');x.panel.style.setProperty('--c2-left',Math.max(12,Math.min(innerWidth-252,a.left+a.width/2-120))+'px');}else if(x.panel.parentElement!==x.li)x.li.append(x.panel);}
 function show(x){clearTimeout(timer);if(current&&current!==x)hide(current);place(x);x.panel.hidden=false;x.a.setAttribute('aria-expanded','true');current=x;if(!desktop()&&x.sheet){const toggle=document.querySelector('.nav-toggle');if(nav.classList.contains('open'))toggle?.click();shade.hidden=false;document.body.classList.add('vmg-c2-sheet-open');x.panel.setAttribute('role','dialog');x.panel.setAttribute('aria-modal','true');x.panel.querySelector('.vmg-c2-sheet-close')?.focus();}}
 function delay(x){clearTimeout(timer);timer=setTimeout(()=>{if(current===x&&!x.li.matches(':hover')&&!x.panel.matches(':hover')&&!x.panel.contains(document.activeElement))hide(x);},180);}
 function register(key,panel,sheet=false){const a=nav.querySelector('a[data-vmg-nav-path="'+key+'"]');if(!a)return;const li=a.parentElement;li.classList.add('vmg-c2-nav-parent');a.classList.add('vmg-c2-nav-link');a.append(c2Icon('chevron'));a.setAttribute('aria-controls',panel.id);a.setAttribute('aria-expanded','false');panel.hidden=true;li.append(panel);const x={a,li,panel,sheet};entries.push(x);
 a.addEventListener('click',e=>{e.preventDefault();if(hover()&&current===x)return;current===x?hide(x):show(x);});
 a.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();show(x);panel.querySelector('button,a')?.focus();}else if(e.key==='Tab'&&!e.shiftKey&&current===x&&desktop()){e.preventDefault();panel.querySelector('.vmg-c2-mega-tab,a')?.focus();}});
 li.addEventListener('mouseenter',()=>{if(hover())show(x);});li.addEventListener('mouseleave',()=>{if(hover())delay(x);});panel.addEventListener('mouseenter',()=>clearTimeout(timer));panel.addEventListener('mouseleave',()=>{if(hover())delay(x);});
 panel.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=Array.from(panel.querySelectorAll('a[href],button')).filter(n=>n.getClientRects().length);if(!f.length)return;if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();if(!desktop()&&sheet)f[f.length-1].focus();else a.focus();}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();if(!desktop()&&sheet)f[0].focus();else{hide(x);(li.nextElementSibling?.querySelector('a')||a).focus();}}});
 panel.querySelector('.vmg-c2-sheet-close')?.addEventListener('click',()=>hide(x,true));
 }
 const panel=el('div','vmg-c2-mega');panel.id='vmg-c2-products-menu';panel.setAttribute('aria-label','Browse products');const header=el('div','vmg-c2-sheet-head'),close=button('','vmg-c2-sheet-close');close.setAttribute('aria-label','Close product categories');close.append(c2Icon('close'));header.append(el('strong',null,'Product categories'),close);
 const rail=el('div','vmg-c2-mega-rail'),main=el('div','vmg-c2-mega-main');panel.append(header,rail,main);rail.append(el('div','vmg-c2-mega-kicker','Product divisions'));let active='';const tabs=[['all','All Products'],['metals','Metals'],['minerals','Minerals']];const buttons=tabs.map(([k,n])=>{const b=button('','vmg-c2-mega-tab');const count=all.filter(p=>k==='all'||p.division===k).reduce((n,p)=>n+p.subproducts.length,0);b.append(el('span',null,n),el('small',null,String(count)),c2Icon('chevron'));b.onclick=()=>draw(k);b.onmouseenter=()=>{if(hover()&&active!==k)draw(k);};rail.append(b);return b;});
 function draw(div){active=div;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(tabs[i][0]===div)));main.replaceChildren();if(div==='all')main.append(c2Arrow('Browse all products','/products/','vmg-c2-mega-overview'));['metals','minerals'].filter(k=>div==='all'||div===k).forEach(k=>{const h=el('div','vmg-c2-mega-head');h.append(el('strong',null,k==='metals'?'Metals':'Minerals'),c2Arrow('View all','/products/'+k+'/'));main.append(h);const cols=el('div','vmg-c2-mega-grid');all.filter(p=>p.division===k).forEach(p=>{const col=el('div','vmg-c2-mega-col');col.append(link(title(p),p.url,'vmg-c2-mega-category'));p.subproducts.slice(0,5).forEach(s=>col.append(link(s.name,urlFor(p,s))));if(p.subproducts.length>5)col.append(c2Arrow('View all '+p.subproducts.length,p.url,'vmg-c2-mega-more'));cols.append(col);});main.append(cols);});main.scrollTop=0;main.classList.remove('vmg-c2-enter');void main.offsetWidth;main.classList.add('vmg-c2-enter');}
 draw('all');register('products',panel,true);
 [['market',[['Market Overview','/market/#market-overview-heading'],['Metal & Currency References','/market/#market-data-panel'],['Interactive Chart','/market/#market-chart-heading']]],['resources',[['Resource Hub','/resources/#resource-hub'],['Knowledge Guides','/resources/#recyclable-metal-guides'],['Documentation Support','/resources/#documentation-support'],['Our Process','/resources/#our-process'],['FAQ','/resources/#faq'],['VMG Brochure','/Vashudevan-MetGlobal-Company-Profile.pdf']]]].forEach(([key,items])=>{const m=el('div','vmg-c2-small-menu');m.id='vmg-c2-'+key+'-menu';m.append(c2Arrow(key==='market'?'Market page':'Resources page','/'+key+'/'));items.forEach(([n,u])=>m.append(c2Arrow(n,u)));register(key,m);});
 shade.addEventListener('click',()=>hide(current,true));document.addEventListener('pointerdown',e=>{if(current&&!current.li.contains(e.target)&&!current.panel.contains(e.target)&&e.target!==shade)hide(current);});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current)hide(current,true);});window.addEventListener('resize',()=>{if(current&&desktop())place(current);else if(current&&!current.sheet)hide(current);});let scheduled=false;window.addEventListener('scroll',()=>{if(current&&desktop()&&!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;if(current)place(current);});}},{passive:true});
}
function initQuote(){const form=document.getElementById('contact-form'),message=document.getElementById('message');if(!form||!message)return;const q=new URLSearchParams(location.search),m=q.get('material');if(!m||message.value.trim())return;message.value='Material: '+m.slice(0,180)+(q.get('category')?'\nCategory: '+q.get('category').slice(0,100):'')+'\nQuantity (MT): \nDestination / origin: \nSpecifications / delivery terms: ';message.dispatchEvent(new Event('input',{bubbles:true}));}
function init(){initQuote();data().then(all=>{initCatalogue(all);initNav(all);const home=document.getElementById('vmg-home-category-panel');if(home&&!home.querySelector('.vmg-c2-mineral-home')){const a=link('Explore Minerals →','/products/minerals/','vmg-c2-mineral-home');home.after(a);} }).catch(e=>console.error('VMG catalogue:',e));}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
