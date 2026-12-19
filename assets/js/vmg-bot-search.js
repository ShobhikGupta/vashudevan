/* Mobile search and discovery UI. Uses the existing catalogue and enquiry controllers. */
export function mountBotSearch(menu,close,launcher){
 const core=window.VMGSearchCore;
 if(!core||menu.querySelector('.vmg-bot-mobile-ui'))return;
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
 const link=(text,href,cls)=>{const a=el('a',cls,text);a.href=href;return a};
 const button=(text,cls)=>{const b=el('button',cls,text);b.type='button';return b};
 const art=(src)=>{const im=el('img');im.src=src;im.alt='';im.loading='lazy';im.onerror=()=>{im.onerror=null;im.src='/assets/img/LOGO.png'};return im};
 const root=el('div','vmg-bot-mobile-ui'),area=el('div','vmg-bot-results'),form=el('form','vmg-bot-search-form'),input=el('input');
 input.type='search';input.placeholder='Search products, quotes, guides…';input.setAttribute('aria-label','Search VMG website');input.autocomplete='off';input.enterKeyHint='search';
 const icon=el('span','vmg-bot-search-icon');icon.setAttribute('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';
 form.append(icon,input);root.append(area,form);menu.insertBefore(root,menu.querySelector('.vmg-chatbot-extras'));menu.classList.add('vmg-bot-search-ready');
 let products=[],loaded=false,failed=false,limit=12,detail=null;
 const wa=menu.querySelector('a[href*="wa.me"]')?.href||'https://wa.me/919879208178';
 const hero='/assets/img/home/hero/vmg-hero-logistics.png';
 const opts=[
 ['Products','/products/?view=catalogue','products materials metals minerals catalogue','/assets/img/home/hero/vmg-hero-global-supply.png'],
 ['Request Quote','/contact-us/?type=buyer#contact-form','quote quotation buy pricing price enquiry purchase','/assets/img/products/aluminum/6063_extrusions_toto.jpg'],
 ['WhatsApp',wa,'whatsapp chat message',null],
 ['Buyer / Supplier Guides','/resources/#recyclable-metal-guides','buyer supplier guide documentation resources trade', '/assets/img/iphone-vmg-pdf.jpg'],
 ['Contact','/contact-us/','contact desk phone call support help','/assets/img/home/hero/vmg-hero-global-network.png'],
 ['Submit Material Offer','/contact-us/?type=seller#contact-form','sell supplier offer','/assets/img/products/Ferrous/hms_1_2.jpg'],
 ['Market References','/market/','market ticker lme prices',hero],
 ['VMG Brochure','/Vashudevan-MetGlobal-Brochure.pdf','brochure pdf download company profile','/assets/img/iphone-vmg-pdf.jpg'],
 ['Global Network','/about/who-we-are/#global-network','network country export import',hero],
 ['Who We Are','/about/who-we-are/','about company vmg',hero],
 ['FAQ','/faq/','faq question help',hero],
 ['Call Back Request','/contact-us/?type=callback#contact-form','call callback phone',hero],
 ['Email Us','mailto:exim@vashudevan.com','email mail',hero]
 ];
 const section=(name)=>{area.append(el('h3','vmg-bot-section-title',name));const grid=el('div','vmg-bot-grid');area.append(grid);return grid};
 function action(item){const [name,href,,src]=item,a=link('',href,'vmg-bot-option');if(src)a.append(art(src));else{const badge=el('div','vmg-bot-wa-art','WhatsApp');a.append(badge)}a.append(el('span',null,name));if(href===wa){a.target='_blank';a.rel='noopener noreferrer'}if(href.endsWith('.pdf'))a.download='Vashudevan-MetGlobal-Brochure.pdf';a.addEventListener('click',close);return a}
 const recentKey='vmg-bot-recent-product';
 function recent(){try{return sessionStorage.getItem(recentKey)}catch(_){return ''}}
 function actions(p,s,full=false){const row=el('div','vmg-bot-product-actions'),api=window.VMGProductActions;
 const q=link('Get Quote',api?.quoteURL(p,s)||('/contact-us/?type=quotation&material='+encodeURIComponent(s.name)+'&category='+encodeURIComponent(p.name)+'&division='+encodeURIComponent(p.division)+'#contact-form'),'vmg-bot-quote');q.onclick=close;
 const w=button('WhatsApp','vmg-bot-wa');w.onclick=()=>{close();if(window.VMGProductActions)window.VMGProductActions.openWhatsApp(p,s,launcher);else location.assign(wa)};
 row.append(q,w);if(full){const d=link('View in Detail',api?.detailURL(p,s)||core.materialURL(p,s),'vmg-bot-detail-link');d.onclick=close;row.append(d)}return row}
 function product(p,s){const card=el('article','vmg-bot-product'),a=link('',core.materialURL(p,s),'vmg-bot-product-name');const image=window.VMGProductActions?.picture(p,s)||art(s.image||p.icon);image.alt='';a.append(image,el('strong',null,s.name));a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();detail={p,s};render();area.scrollTop=0};card.append(a,actions(p,s));return card}
 function render(){const q=input.value.trim(),norm=core.normalize(q);area.replaceChildren();
 if(detail){const {p,s}=detail,back=button('‹ Back to results','vmg-bot-back');back.onclick=()=>{detail=null;render()};const d=el('article','vmg-bot-product-detail');d.append(window.VMGProductActions?.picture(p,s)||art(s.image||p.icon),el('h3',null,s.name),el('p',null,p.name));if(s.specification)d.append(el('p',null,s.specification));d.append(actions(p,s,true));area.append(back,d);return}
 if(!norm){area.append(el('p','vmg-bot-intro','Find materials and trade information from VMG.'));const last=recent();if(last){const r=button('Resume product search: '+last+' ›','vmg-bot-recent');r.onclick=()=>{input.value=last;render()};area.append(r)}const grid=section('Quick options');opts.slice(0,6).forEach(o=>grid.append(action(o)));const more=section('Explore by industry');if(loaded)core.industryList().forEach(i=>more.append(action([i.name,core.industryURL(i.slug),'',i.image])));else more.append(el('p',null,failed?'Catalogue unavailable. Try Products.':'Loading industries…'));const resources=section('More VMG resources');opts.slice(6).forEach(o=>resources.append(action(o)));return}
 let found=opts.filter(o=>norm.split(' ').some(t=>t.length>=3&&core.normalize(o[0]+' '+o[2]).includes(t)));
 if(found.length){const grid=section('Suggested actions');found.forEach(o=>grid.append(action(o)))}
 if(!loaded){area.append(el('p','vmg-bot-intro',failed?'Catalogue unavailable. Use Products to browse.':'Searching catalogue…'));return}
 const industry=core.industryList().find(i=>core.rank(i.name,q)<=2||(i.slug==='foundries'&&/^foundr(?:y|ies)(?: industry)?$/.test(norm)));
 const matches=(industry?core.filterIndustry(products,industry.slug):products).flatMap(p=>p.subproducts.map(s=>({p,s,rank:industry?Math.min(99,core.materialRank(p,s,q)):core.materialRank(p,s,q)}))).filter(x=>Number.isFinite(x.rank)).sort((a,b)=>a.rank-b.rank);
 if(matches.length){if(q.length<=40&&!/@|https?:|\d{8}/.test(q))try{sessionStorage.setItem(recentKey,q)}catch(_){}const grid=section(industry?industry.name+' materials · '+matches.length:'Matching products · '+matches.length);matches.slice(0,limit).forEach(({p,s})=>grid.append(product(p,s)));if(matches.length>limit){const b=button('Show more products','vmg-bot-recent');b.onclick=()=>{limit+=12;const y=area.scrollTop;render();area.scrollTop=y};area.append(b)}}
 else if(!found.length){area.append(el('p','vmg-bot-intro','No matching results. Try a material name, grade or industry.'));area.append(action(opts[0]),action(opts[4]))}
 }
 input.addEventListener('input',()=>{detail=null;limit=12;render();area.scrollTop=0});form.addEventListener('submit',e=>{e.preventDefault();input.blur()});
 render();core.loadProducts().then(p=>{products=p;loaded=true;render()}).catch(()=>{failed=true;render()});
}
