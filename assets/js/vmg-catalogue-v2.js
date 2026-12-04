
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
let promise;
function data(){return promise||(promise=fetch('/assets/data/products.json?v=20261204-catalogue2',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Catalogue unavailable');return r.json();}).then(d=>d.products).catch(e=>{promise=null;throw e;}));}
function picture(p,s){const im=el('img');im.src=s?s.image:p.icon;im.alt=(s?s.name:title(p))+(p.division==='minerals'?' — representative reference image':'');im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';if(s&&s.fallbackImage)im.addEventListener('error',()=>{im.src=s.fallbackImage;},{once:true});return im;}
function credit(s){if(!s.imageSource)return null;const a=link('Reference photo · '+s.imageCredit,s.imageSource,'vmg-c2-credit');a.target='_blank';a.rel='noopener noreferrer';a.title=s.imageLicense+' — source and licence';return a;}
function material(p,s,scope){const a=el('article','vmg-c2-material');a.id=scope===p.slug?s.slug:'material-'+p.slug+'-'+s.slug;const imgLink=link('',urlFor(p,s),'vmg-c2-image');imgLink.append(picture(p,s));const body=el('div','vmg-c2-copy');body.append(el('h3',null,s.name),el('p','vmg-c2-spec',s.specification||'Trade grade · Enquire for specifications'));const actions=el('div','vmg-c2-actions');actions.append(link('View Details',urlFor(p,s),'vmg-c2-detail'),link('Get Quote →',quote(p,s),'vmg-c2-quote'));body.append(actions);const cr=credit(s);if(cr)body.append(cr);a.append(imgLink,body);return a;}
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
 function highlight(id){if(active===id)return;active=id;sidebar.querySelectorAll('[data-cat]').forEach(b=>{const yes=b.dataset.cat===id;b.classList.toggle('is-active',yes);if(yes)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});mobile.value=id;}
 function render(){
   if(observer)observer.disconnect();active='';tabs.replaceChildren();views.replaceChildren();sidebar.replaceChildren();content.replaceChildren();mobile.replaceChildren();
   const arr=fixed?[fixed]:all.filter(p=>division==='all'||p.division===division);
   groups=arr;
   if(!fixed)choices.forEach(([key,name])=>{const b=button(name,'vmg-c2-tab');b.setAttribute('aria-pressed',String(division===key));b.onclick=()=>{division=key;render();};tabs.append(b);});
   else{tabs.append(link('All Products','/products/'),el('span',null,'/'),link('Minerals','/products/minerals/'),el('span',null,'/ '+title(fixed)));}
   if(!fixed)[['catalogue','☰ Catalogue'],['grid','▦ Grid']].forEach(([key,name])=>{const b=button(name,'vmg-c2-view');b.setAttribute('aria-pressed',String(view===key));b.onclick=()=>{view=key;try{localStorage.setItem('vmg-catalogue-view',key);}catch(e){}render();};views.append(b);});
   catalogue.classList.toggle('is-grid',view==='grid');mobile.hidden=view==='grid';sidebar.hidden=view==='grid';
   const count=arr.reduce((n,p)=>n+p.subproducts.length,0);if(status&&!search?.value.trim())status.textContent=arr.length+' categories · '+count+' materials';
   if(view==='grid'){
     ['metals','minerals'].forEach(div=>{const list=arr.filter(p=>p.division===div);if(!list.length)return;const h=el('h2','vmg-c2-division-title',div==='metals'?'Metals':'Minerals');const box=el('div','vmg-c2-parent-grid');list.forEach(p=>box.append(category(p)));content.append(h,box);});
   }else{
     sidebar.append(el('strong','vmg-c2-side-heading','All Categories'));
     let previous='';
     arr.forEach((p,i)=>{
       if(previous!==p.division){sidebar.append(el('small','vmg-c2-side-label',divName(p)));previous=p.division;}
       const id='category-'+p.slug;const item=el('details','vmg-c2-side-item');item.open=i===0;const summary=el('summary');summary.dataset.cat=id;summary.append(el('span',null,title(p)),el('small',null,String(p.subproducts.length)));summary.addEventListener('click',()=>{highlight(id);scroll(id);});item.append(summary);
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
 const nav=document.getElementById('site-nav');if(!nav||nav.querySelector('.vmg-c2-nav-trigger'))return;
 const products=nav.querySelector('a[data-vmg-nav-path="products"]');if(!products)return;
 const li=products.parentElement;li.classList.add('vmg-c2-nav-parent');
 const trigger=button('⌄','vmg-c2-nav-trigger');trigger.setAttribute('aria-label','Browse product categories');trigger.setAttribute('aria-expanded','false');products.after(trigger);
 const panel=el('div','vmg-c2-mega');panel.hidden=true;panel.id='vmg-c2-products-menu';trigger.setAttribute('aria-controls',panel.id);li.append(panel);
 const rail=el('div','vmg-c2-mega-rail'),main=el('div','vmg-c2-mega-main');panel.append(rail,main);
 function draw(div){rail.replaceChildren();main.replaceChildren();[['all','All Products'],['metals','Metals'],['minerals','Minerals']].forEach(([k,n])=>{const b=button(n+' →');b.setAttribute('aria-pressed',String(k===div));b.onclick=()=>draw(k);rail.append(b);});['metals','minerals'].filter(k=>div==='all'||div===k).forEach(k=>{const h=el('div','vmg-c2-mega-head');h.append(el('strong',null,k==='metals'?'Metals':'Minerals'),link('View all →','/products/'+k+'/'));main.append(h);const cols=el('div','vmg-c2-mega-grid');all.filter(p=>p.division===k).forEach(p=>{const col=el('div','vmg-c2-mega-col');col.append(link(title(p),p.url,'vmg-c2-mega-category'));p.subproducts.slice(0,5).forEach(s=>col.append(link(s.name,urlFor(p,s))));if(p.subproducts.length>5)col.append(link('View all '+p.subproducts.length+' →',p.url));cols.append(col);});main.append(cols);});}
 draw('all');
 let timer=0;const desktop=()=>matchMedia('(min-width:992px)').matches;
 function open(){clearTimeout(timer);const header=document.querySelector('.site-header');if(header)panel.style.setProperty('--vmg-c2-header-bottom',Math.round(header.getBoundingClientRect().bottom)+'px');panel.hidden=false;trigger.setAttribute('aria-expanded','true');}
 function close(){panel.hidden=true;trigger.setAttribute('aria-expanded','false');}
 trigger.onclick=e=>{e.stopPropagation();panel.hidden?open():close();};
 products.addEventListener('click',e=>{if(!desktop()){e.preventDefault();panel.hidden?open():close();}});
 li.addEventListener('mouseenter',()=>{if(desktop())open();});li.addEventListener('mouseleave',()=>{if(desktop())timer=setTimeout(close,130);});
 document.addEventListener('click',e=>{if(!li.contains(e.target))close();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();trigger.focus();}});window.addEventListener('resize',close);
 const toggler=document.querySelector('.nav-toggle');if(toggler)toggler.addEventListener('click',()=>{if(!nav.classList.contains('open'))close();});
 // Keep other links clickable, with a separate expandable section list.
 const groups=[['market',[['Market Overview','/market/#market-overview-heading'],['Metal & Currency References','/market/#market-data-panel'],['Interactive Chart','/market/#market-chart-heading']]],['resources',[['Resource Hub','/resources/#resource-hub'],['Knowledge Guides','/resources/#recyclable-metal-guides'],['Documentation Support','/resources/#documentation-support'],['Our Process','/resources/#our-process'],['FAQ','/resources/#faq'],['VMG Brochure','/Vashudevan-MetGlobal-Company-Profile.pdf']]]];
 groups.forEach(([key,items])=>{const a=nav.querySelector('a[data-vmg-nav-path="'+key+'"]');if(!a)return;const parent=a.parentElement;parent.classList.add('vmg-c2-nav-parent','vmg-c2-small-parent');const b=button('⌄','vmg-c2-nav-trigger');b.setAttribute('aria-label','Expand '+key);b.setAttribute('aria-expanded','false');a.after(b);const menu=el('div','vmg-c2-small-menu');menu.hidden=true;items.forEach(([n,u])=>menu.append(link(n,u)));parent.append(menu);const set=v=>{menu.hidden=!v;b.setAttribute('aria-expanded',String(v));};b.onclick=e=>{e.stopPropagation();set(menu.hidden);};a.addEventListener('click',e=>{if(!desktop()){e.preventDefault();set(menu.hidden);}});parent.addEventListener('mouseenter',()=>{if(desktop())set(true);});parent.addEventListener('mouseleave',()=>{if(desktop())set(false);});document.addEventListener('click',e=>{if(!parent.contains(e.target))set(false);});document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false);});});
}
function initQuote(){const form=document.getElementById('contact-form'),message=document.getElementById('message');if(!form||!message)return;const q=new URLSearchParams(location.search),m=q.get('material');if(!m||message.value.trim())return;message.value='Material: '+m.slice(0,180)+(q.get('category')?'\nCategory: '+q.get('category').slice(0,100):'')+'\nQuantity (MT): \nDestination / origin: \nSpecifications / delivery terms: ';message.dispatchEvent(new Event('input',{bubbles:true}));}
function init(){initQuote();data().then(all=>{initCatalogue(all);initNav(all);const home=document.getElementById('vmg-home-category-panel');if(home&&!home.querySelector('.vmg-c2-mineral-home')){const a=link('Explore Minerals →','/products/minerals/','vmg-c2-mineral-home');home.after(a);} }).catch(e=>console.error('VMG catalogue:',e));}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
