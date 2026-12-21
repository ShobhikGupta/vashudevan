/* Shared responsive search and discovery UI. Uses the existing catalogue and enquiry controllers. */
export function mountBotSearch(menu,close,launcher){
 const core=window.VMGSearchCore;
 if(!core||menu.querySelector('.vmg-bot-ui'))return;
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
 const link=(text,href,cls)=>{const a=el('a',cls,text);a.href=href;return a};
 const button=(text,cls)=>{const b=el('button',cls,text);b.type='button';return b};
 const art=(src)=>{const im=el('img');im.src=src;im.alt='';im.loading='lazy';im.onerror=()=>{im.onerror=null;im.src='/assets/img/LOGO.png'};return im};
 const root=el('div','vmg-bot-ui'),area=el('div','vmg-bot-results'),form=el('form','vmg-bot-search-form'),input=el('input');
 input.type='search';input.placeholder='Search products, quotes, guides…';input.setAttribute('aria-label','Search VMG website');input.autocomplete='off';input.enterKeyHint='search';
 const icon=el('span','vmg-bot-search-icon');icon.setAttribute('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';
 form.append(icon,input);root.append(area,form);menu.insertBefore(root,menu.querySelector('.vmg-chatbot-extras'));menu.classList.add('vmg-bot-search-ready');
 const wa=menu.querySelector('a[href*="wa.me"]')?.href||'https://wa.me/919879208178';
 const paths={
  product:'M3 19h8l-2-5H5zM13 19h8l-2-5h-4zM8 11h8l-2-5h-4z',
  quote:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h5',
  offer:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5',
  phone:'M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4q-1 3-8 0Q4 16 3 6Z',
  desk:'M3 14v-3a9 9 0 0118 0v6q0 4-8 4M3 11h4v6H3zM21 11h-4v6h4z',
  whatsapp:'M4 17a10 10 0 1110 5q-4 0-7-2l-5 2zM8 7l2 3-1 1q1 3 4 4l2-2 3 2q-1 4-6 1Q5 11 8 7Z',
  guides:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
  industry:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  pdf:'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6',
  track:'M2 17V5h12v12H8m6-9h5l3 5v4h-2M8 18a2 2 0 11-4 0 2 2 0 014 0m12 0a2 2 0 11-4 0 2 2 0 014 0',
  arrow:'M12 20V4m-6 6 6-6 6 6',more:'M6 9l6 6 6-6'
 };
 function glyph(key){
  const i=el('span','vb-icon '+key);
  i.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="'+paths[key]+'"/></svg>';
  return i;
 }
 const send=button('','vb-send');send.type='submit';send.setAttribute('aria-label','Search');send.append(glyph('arrow'));form.append(send);
 input.placeholder='Try “6061” or “foundry”';input.maxLength=120;
 const pdf='/Vashudevan-MetGlobal-Brochure.pdf',contact='/contact-us/',about='/about/who-we-are/';
 const enquiry=type=>contact+'?type='+type+'#contact-form';
 const entries=[
  ['Find a Product','/products/?view=catalogue','products catalogue metals minerals material browse','product'],
  ['Request a Quote',enquiry('quotation'),'quote quotation pricing buy purchase kharidna chahiye','quote'],
  ['Submit Material Offer',enquiry('seller'),'sell seller selling offer bechna bechni supply','offer'],
  ['WhatsApp',wa,'whatsapp watsapp chat message','whatsapp'],
  ['Callback',enquiry('callback'),'call callback phone','phone'],
  ['Contact VMG',contact,'contact person team help support desk number','desk'],
  ['Buyer & Supplier Guides','/resources/#recyclable-metal-guides','guides buyer supplier resources documentation','guides'],
  ['Browse Industries',industries,'industry industries','industry'],
  ['Download VMG Brochure',pdf,'brochure pdf download profile','pdf'],
  ['Track Shipment',tracking,'track shipment container tracking bl cto','track'],
  ['Preview VMG Brochure',pdf,'brochure pdf preview profile','guides'],
  ['Send Buying Requirement',enquiry('buyer'),'buy buying requirement buyer','quote'],
  ['Market References','/market/','market prices price rate bhav bhaav lme ticker','industry'],
  ['Global Network',about+'#global-network','global network country countries export import','industry'],
  ['Who We Are',about,'about history company mission values','desk'],
  ['Our Impact','/about/our-impact/','impact sustainability recycling environment','industry'],
  ['FAQ','/faq/','faq questions help','guides'],
  ['Email Us','mailto:exim@vashudevan.com','email mail exim','desk','exim@vashudevan.com'],
  ['Office Location · Directions','https://www.google.com/maps/dir/?api=1&destination=Vashudevan+MetGlobal+LLP,+Vesu,+Surat,+Gujarat','location office address map directions surat vesu gujarat kahan kaha','desk','501, 5th Floor, Western Business Park, Vesu, Surat 395007'],
  ['Office Hours',contact,'hours timings open time','desk','Mon–Sat · 10 AM – 6 PM'],
  ['Trade Documentation',enquiry('documentation'),'documents documentation paperwork','guides'],
  ['Partnership Enquiry',enquiry('partnership'),'partner partnership','desk'],
  ['Copper Scrap Grades','/resources/guides/copper-scrap-grades/','copper grades guide','guides'],
  ['6061 vs 6063 Aluminium','/resources/guides/aluminium-6061-vs-6063-scrap/','comparison guide','guides'],
  ['UBC Aluminium Scrap','/resources/guides/ubc-aluminium-scrap/','ubc guide','guides'],
  ['Ferrous vs Non-Ferrous','/resources/guides/ferrous-vs-non-ferrous-scrap/','ferrous guide','guides'],
  ['Privacy Policy','/privacy-policy/','privacy','guides'],
  ['Disclaimer','/disclaimer/','disclaimer','guides']
 ];
 const [catalogue,quote,offer,whatsapp,callback,desk,guides,industryLink,download,track,preview,buy,market,network]=entries;
 // Read public team entries and registration details from VMG's own pages.
 const directory=fetch(contact).then(r=>r.text()).then(html=>{
  const doc=new DOMParser().parseFromString(html,'text/html');
  for(const p of doc.querySelectorAll('.vmg-contact-person')){
   const a=p.querySelector('a[href^="tel:"]'),name=p.querySelector('strong')?.textContent;
   if(name&&a)entries.push([name,a.href,'contact person team phone '+p.querySelector('span')?.textContent,'phone',p.querySelector('span')?.textContent+' · '+a.textContent]);
  }
  for(const node of doc.querySelectorAll('.vmg-footer-trust-copy')){
   const title=node.querySelector('strong')?.textContent;
   if(title)entries.push([title,contact,'registration credentials '+node.textContent,'guides',node.querySelector('span')?.textContent]);
  }
 }).catch(()=>{});
 let countries=[];
 const geography=import('./vmg-network-data.js').then(m=>{countries=m.default}).catch(()=>{});
 let expanded=false,view='',products=[],loaded=false,failed=false,limit=12,detail=null;
 const section=name=>{area.append(el('h3','vmg-bot-section-title',name));const grid=el('div','vmg-bot-grid');area.append(grid);return grid};
 function row(item){
  const [label,target,,key,sub]=item;
  const a=typeof target==='function'?button('','vb-row'):link('',target,'vb-row');
  const txt=el('span','vb-label',label);a.dataset.action=label;
  if(input.value)core.highlight(txt,label,input.value);
  if(sub)txt.append(el('small','',sub));
  a.append(glyph(key),txt);
  if(typeof target==='function')a.onclick=target;
  else{
   if(item===download)a.download=pdf.split('/').pop();
   if(item===preview||/^https:/.test(target)){a.target='_blank';a.rel='noopener noreferrer'}
   a.addEventListener('click',close);
  }
  return a;
 }
 function subpage(title){
  view=title;area.replaceChildren();area.scrollTop=0;
  const back=button('‹ Back','vmg-bot-back');back.onclick=()=>{view='';render();input.focus()};
  area.append(back,el('h3','vmg-bot-section-title',title));back.focus();
 }
 function industries(){
  subpage('Browse Industries');const grid=el('div','vmg-bot-grid');area.append(grid);
  for(const i of core.industryList()){
   const a=link('',core.industryURL(i.slug),'vmg-bot-option');a.append(art(i.image),el('span','',i.name));a.onclick=close;grid.append(a);
  }
  if(!grid.children.length)area.append(row(catalogue));
 }
 function tracking(){
  subpage('Track Shipment');
  area.append(el('p','','Shipment tracking is coming soon. For an update, share your BL, container or CTO number with the VMG desk.'),row(whatsapp),row(desk));
 }
 const recentKey='vmg-bot-recent-product';
 function recent(){try{return sessionStorage.getItem(recentKey)}catch(_){return ''}}
 function welcome(){
  const home=el('div','vb-home'),title=el('div','vb-title','How can we help');title.append(el('span','','?'));
  const port=el('div','vb-port');port.setAttribute('aria-hidden','true');
  home.append(title,el('p','','Search by material, grade or industry.'),port);
  const contacts=el('div','vb-contacts');contacts.append(...[whatsapp,callback,desk].map(row));
  const toggle=button('More options','vb-toggle'),list=el('div','vb-more');
  toggle.append(glyph('more'));list.id='vb-links';toggle.setAttribute('aria-controls',list.id);
  list.append(...[guides,industryLink,download,track].map(row));
  function sync(){toggle.setAttribute('aria-expanded',expanded);list.hidden=!expanded;home.classList.toggle('expanded',expanded)}
  toggle.onclick=()=>{expanded=!expanded;sync();if(!expanded)area.scrollTop=0};
  sync();home.append(row(catalogue),row(quote),row(offer),contacts,toggle,list);
  const slug=location.hash.replace(/^#(?:material-|category-)?/,'');
  const category=location.pathname.startsWith('/products/')&&products.find(p=>slug&&(slug===p.slug||slug.startsWith(p.slug+'-')));
  const last=category?.name||recent();
  if(last){const r=button((category?'Explore ':'Resume search · ')+last,'vmg-bot-recent');r.onclick=()=>{input.value=last;render()};home.append(r)}
  area.append(home);
 }
 function actions(p,s,full=false){const row=el('div','vmg-bot-product-actions'),api=window.VMGProductActions;
 const q=link('Get Quote',api?.quoteURL(p,s)||('/contact-us/?type=quotation&material='+encodeURIComponent(s.name)+'&category='+encodeURIComponent(p.name)+'&division='+encodeURIComponent(p.division)+'#contact-form'),'vmg-bot-quote');q.onclick=close;
 const w=button('','vmg-bot-wa');w.setAttribute('aria-label','WhatsApp enquiry for '+s.name);w.title='Enquire on WhatsApp';w.append(api?.waIcon?.()||glyph('whatsapp'));w.onclick=()=>{close();if(window.VMGProductActions)window.VMGProductActions.openWhatsApp(p,s,launcher);else location.assign(wa)};
 row.append(q,w);if(full){const d=link('View in Detail',api?.detailURL(p,s)||core.materialURL(p,s),'vmg-bot-detail-link');d.onclick=close;row.append(d)}return row}
 function product(p,s,query){const card=el('article','vmg-bot-product'),a=link('',core.materialURL(p,s),'vmg-bot-product-name');const image=window.VMGProductActions?.picture(p,s)||art(s.image||p.icon);image.alt='';const name=el('strong');core.highlight(name,s.name,query);a.append(image,name);a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();detail={p,s};render();area.scrollTop=0};card.append(a,actions(p,s));return card}
 function render(){const q=input.value.trim(),norm=core.normalize(q);area.replaceChildren();
 if(detail){const {p,s}=detail,back=button('‹ Back to results','vmg-bot-back');back.onclick=()=>{detail=null;render()};const d=el('article','vmg-bot-product-detail');d.append(window.VMGProductActions?.picture(p,s)||art(s.image||p.icon),el('h3',null,s.name),el('p',null,p.name));if(s.specification)d.append(el('p',null,s.specification));d.append(actions(p,s,true));area.append(back,d);return}
 if(!norm){welcome();return}
 const words=norm.split(' ').filter(w=>!['i','a','the','to','me','my','you','how','can','is','of','for','please','want','need','show','get','your','vmg','and','ka','ki','ko','hai','mujhe','karna','do','where','what','find','in','on','us'].includes(w));
 const tokens=words.length?words:[norm];
 const score=item=>{
  const name=core.normalize(item[0]),keys=core.normalize(item[2]).split(' ');
  if(name===norm)return 100;
  return tokens.reduce((sum,w)=>sum+(keys.includes(w)?10:name.split(' ').includes(w)?8:w.length>=3&&keys.some(k=>k.startsWith(w))?4:w.length>=2&&name.split(' ').some(k=>k.startsWith(w))?3:0),0);
 };
 let found=entries.filter(item=>score(item)&&(!item[1]?.toString().startsWith('/resources/guides/')||/guide|compar|vs|difference/.test(norm))).sort((a,b)=>score(b)-score(a));
 const country=countries.find(c=>norm===core.normalize(c.name)||tokens.some(w=>w.length>=3&&core.normalize(c.name).startsWith(w)));
 if(country)found.unshift([country.name+' · Global Network',network[1],'','industry']);
 const intents=/^(price|pricing|prices|bhav|bhaav|rate|quote|quotation|buy|buying|purchase|sell|selling|offer|supplier|chahiye|kharidna|bechna|bechni|whatsapp|industry|products?|materials?|grades?)$/;
 const materialTerm=tokens.filter(w=>!intents.test(w)).join(' ')||norm;
 const term=materialTerm.replace(/^ss(?= |$)/,'stainless steel');
 const industry=core.industryList().find(i=>term.length>=3&&(core.normalize(i.name).split(' ').some(w=>w.startsWith(term))||core.rank(i.name,term)<=1)||(i.slug==='foundries'&&/^foundr(y|ies)$/.test(term)));
 function lookup(query){
  return (industry?core.filterIndustry(products,industry.slug):products).flatMap(p=>p.subproducts.map(s=>({p,s,rank:industry?Math.min(99,core.materialRank(p,s,query)):core.materialRank(p,s,query)}))).filter(x=>Number.isFinite(x.rank)).sort((a,b)=>a.rank-b.rank);
 }
 let matches=lookup(term);
 if(!matches.length&&loaded){
  const correction=core.suggest(products,term);
  if(correction){matches=lookup(correction);area.append(el('p','','Results for “'+correction+'”'))}
 }
 if(!found.length&&!matches.length&&norm.length>=4){
  const similar=(a,b)=>Math.abs(a.length-b.length)<=1&&[...a].some((_,i)=>a.slice(0,i)+a.slice(i+1)===b.slice(0,i)+b.slice(i+(a.length===b.length?1:0))||a.slice(0,i)+a[i+1]+a[i]+a.slice(i+2)===b);
  found=entries.filter(e=>core.normalize(e[0]+' '+e[2]).split(' ').some(w=>similar(w,norm)||similar(norm,w)));
 }
 if(found.length){area.append(el('h3','vmg-bot-section-title','Suggested actions'));found.slice(0,6).forEach(item=>area.append(row(item)))}
 if(!loaded){if(failed){area.append(el('p','','Catalogue unavailable. Try Find a Product.'));return}const status=el('div','vmg-bot-loading-grid');status.setAttribute('role','status');status.setAttribute('aria-label','Searching catalogue');status.append(el('div','vmg-bot-loading-card'),el('div','vmg-bot-loading-card'));area.append(status);return}
 if(matches.length){
  if(term.length>=3&&term.length<=40&&!/@|https?:|\d{8}/.test(q))try{sessionStorage.setItem(recentKey,term)}catch(_){}
  const grid=section((industry?industry.name+' materials':'Matching products')+' · '+matches.length);
  matches.slice(0,limit).forEach(({p,s})=>grid.append(product(p,s,term)));
  if(matches.length>limit){const b=button('Show more products','vmg-bot-recent');b.onclick=()=>{limit+=12;const y=area.scrollTop;render();area.scrollTop=y};area.append(b)}
 }else if(!found.length){area.append(el('p','','No matches. Try a grade, an industry or a contact name.'),row(catalogue),row(desk))}
 }
 input.addEventListener('input',()=>{detail=null;view='';limit=12;render();area.scrollTop=0});
 form.addEventListener('submit',e=>{e.preventDefault();if(!input.value.trim()){input.focus();return}input.blur();area.scrollTop=0;area.querySelector('a,button')?.focus()});
 function showSuggestion(){
  const action=menu.dataset.suggested;
  if(!action)return;
  detail=null;view='';input.value='';expanded=action===download[0]||action===guides[0];
  render();
  const target=[...area.querySelectorAll('[data-action]')].find(a=>a.dataset.action===action);
  if(target){
   target.classList.add('vb-recommended');
   requestAnimationFrame(()=>{area.scrollTop=Math.max(0,target.getBoundingClientRect().bottom-area.getBoundingClientRect().bottom+8);target.focus({preventScroll:true})});
  }
 }
 menu.addEventListener('vmg-suggest',showSuggestion);
 new MutationObserver(()=>{if(!menu.dataset.suggested)area.querySelector('.vb-recommended')?.classList.remove('vb-recommended')}).observe(menu,{attributes:true,attributeFilter:['data-suggested']});
 if(menu.dataset.suggested)showSuggestion();else render();
 core.loadProducts().then(p=>{products=p;loaded=true;if(view==='Browse Industries')industries();else if(menu.dataset.suggested&&!input.value&&!view)showSuggestion();else if(!view&&!detail)render()}).catch(()=>{failed=true;if(!view)render()});
 Promise.allSettled([directory,geography]).then(()=>{if(input.value&&!view&&!detail)render()});
}
