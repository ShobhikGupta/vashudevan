/* Optional, site-only continuous motion for users who explicitly choose it.
   OS reduced-motion remains respected for other animations and transitions. */
(function(){
 const media=matchMedia('(prefers-reduced-motion: reduce)');let selected=false;
 try{selected=localStorage.getItem('vmg-content-motion')==='play'}catch(_){}
 const on=()=>!media.matches||selected;
 window.VMGMotion={allowed:on};
 function update(){document.documentElement.classList.toggle('vmg-content-motion-opt-in',media.matches&&selected);
   document.querySelectorAll('[data-vmg-motion-toggle]').forEach(b=>{b.hidden=!media.matches;b.textContent=selected?'Pause movement':'Play movement';b.setAttribute('aria-pressed',String(selected));});
   document.dispatchEvent(new Event('vmg:content-motion-change'));}
 function mount(){const rail=document.querySelector('.vmg-location-rail')||document.querySelector('.vmg-footer-mini-links');if(!rail)return;
   if(rail.querySelector('[data-vmg-motion-toggle]'))return;
   const b=document.createElement('button');b.type='button';b.className='vmg-content-motion-toggle';b.dataset.vmgMotionToggle='true';
   b.addEventListener('click',()=>{selected=!selected;try{localStorage.setItem('vmg-content-motion',selected?'play':'pause')}catch(_){}update();});
   if(rail.matches('ul')){const li=document.createElement('li');li.append(b);rail.append(li);li.hidden=!media.matches;media.addEventListener?.('change',()=>li.hidden=!media.matches);}else rail.append(b);
   update();}
 const style=document.createElement('style');style.textContent='.vmg-content-motion-toggle{flex:none;align-self:center;border:1px solid #ae916f;border-radius:5px;background:transparent;color:inherit;font:600 10px/1.2 Manrope,Arial,sans-serif;padding:4px 7px;min-height:26px;cursor:pointer;white-space:nowrap}.vmg-content-motion-toggle[hidden]{display:none!important}@media(min-width:769px){html.vmg-content-motion-opt-in .vmg-location-rail .country-ticker-track{animation:vmgOptionalMarketScroll 60s linear infinite!important}html.vmg-content-motion-opt-in .vmg-location-rail .country-ticker:focus-within .country-ticker-track{animation-play-state:paused!important}}@keyframes vmgOptionalMarketScroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}';document.head.append(style);
 media.addEventListener?.('change',update);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 update();
})();
/* VMG shared search core: synchronous, available before all search consumers. */
window.VMGSearchCore=(function coreFactory(){
 const normalize=v=>String(v??'').toLowerCase().replace(/aluminium/g,'aluminum').replace(/non[\s-]?ferrous/g,'nonferrous').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
 function rank(value,term){
  const s=normalize(value),q=normalize(term);if(!s||!q)return Infinity;
  if(s===q)return 0;if(s.startsWith(q))return 1;if(s.includes(q))return 2;
  const words=s.split(' '),terms=q.split(' ');
  return terms.length>1&&terms.every(t=>words.some(w=>w.startsWith(t)))?3:Infinity;
 }
 const categoryRank=(p,q)=>Math.min(rank(p.name,q),rank(p.slug,q));
 function materialRank(p,s,q){
  const direct=Math.min(rank(s.name,q),rank(s.slug,q));
  const combined=rank([p.name,p.slug,s.name,s.slug,s.specification].filter(Boolean).join(' '),q);
  return Math.min(direct,combined+.5,categoryRank(p,q)+3);
 }
 const materialURL=(p,s)=>'/products/?division='+encodeURIComponent(p.division)+'&view=catalogue#'+encodeURIComponent('material-'+p.slug+'-'+s.slug);
 let cache=null,pending=null,industries=[];
 function loadProducts(){if(cache)return Promise.resolve(cache);if(pending)return pending;pending=fetch('/assets/data/products.json?v=20261218-industry1',{credentials:'same-origin',cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Catalogue unavailable');return r.json()}).then(d=>{if(!Array.isArray(d.products)||!d.products.length)throw Error('Invalid catalogue');industries=Array.isArray(d.industries)?d.industries:[];return cache=d.products;}).catch(e=>{pending=null;throw e});return pending;}
 // One catalogue source: industry tags are discovery associations, not specifications.
 const industryList=()=>industries;
 const industryBySlug=slug=>industries.find(item=>item.slug===slug);
 const industryURL=slug=>'/products/?view=catalogue&industry='+encodeURIComponent(slug);
 function filterIndustry(products,slug){
  if(!industryBySlug(slug))return products;
  return products.map(p=>({...p,subproducts:p.subproducts.filter(s=>s.industries?.includes(slug))})).filter(p=>p.subproducts.length);
 }
 const metals=['6063 Extrusions (TOTO)','6061 Truck Wheels (TROMA)','Used Beverage Cans (TALDON) (UBC)','Aluminum Extrusions (TATA)','#1 Copper (BERRY/CANDY)','Bare Bright Wire (BARLEY)','HMS 1 & 2','304 Solids (SABOT)','Yellow Brass (HONEY)','ZORBA'];
 const minerals=['Foundry Grade Silica Sand','Glass Grade Silica Sand','China Clay (Kaolin)','M-Sand','Quartz Sand','Washed Silica Sand'];
 const examples={metals,minerals,all:[metals[0],metals[1],minerals[0],metals[4],minerals[1],metals[2],metals[3],minerals[2],...metals.slice(5),...minerals.slice(3)]};
 function highlight(node,value,term){
  const v=String(value??''),raw=String(term??'').trim(),q=normalize(raw);node.replaceChildren();if(!q){node.textContent=v;return;}
  const ranges=[],low=v.toLowerCase(),literal=raw.toLowerCase();let at=0,i;
  while((i=low.indexOf(literal,at))>=0){ranges.push([i,i+literal.length]);at=i+literal.length;}
  if(!ranges.length){const tokens=q.split(' ');for(const match of v.matchAll(/[a-z0-9]+/gi)){const w=normalize(match[0]);if(tokens.some(t=>w===t||w.startsWith(t)))ranges.push([match.index,match.index+match[0].length]);}}
  let pos=0;for(const [a,b] of ranges){node.append(document.createTextNode(v.slice(pos,a)));const mark=document.createElement('mark');mark.className='vmg-unified-match';mark.textContent=v.slice(a,b);node.append(mark);pos=b;}node.append(document.createTextNode(v.slice(pos)));
 }
 function oneEdit(a,b){
  if(a===b||Math.abs(a.length-b.length)>1)return false;
  if(a.length===b.length){const diff=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])diff.push(i);return diff.length===1||(diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]]);}
  if(a.length>b.length)[a,b]=[b,a];let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i)===b.slice(i+1);
 }
 function suggest(products,term,division='all'){
  const query=normalize(term),parts=query.split(' ');if(!query||query.length>100)return null;
  const scope=products.filter(p=>division==='all'||p.division===division),words=new Set();
  for(const p of scope)for(const s of p.subproducts)for(const w of normalize(p.name+' '+s.name).split(' '))if(/^[a-z]{4,}$/.test(w))words.add(w);
  const candidates=new Set();
  for(let i=0;i<parts.length;i++){const t=parts[i];if(!/^[a-z]{4,}$/.test(t))continue;for(const w of words){if(!oneEdit(t,w))continue;const copy=parts.slice();copy[i]=w;const c=copy.join(' ');if(scope.some(p=>p.subproducts.some(s=>Number.isFinite(materialRank(p,s,c)))))candidates.add(c);if(candidates.size>1)return null;}}
  return candidates.size===1?[...candidates][0]:null;
 }
 function make(tag,cls,value){const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;}
 function prompt(root,state){
  const prefix=make('span','vmg-search-prefix','Search for '),win=make('span','vmg-search-name-window'),name=make('span','vmg-search-name');win.append(name);root.replaceChildren(prefix,win);
  let index=0,key='',serial=0,previous='',wasHidden=null;
  function sync(){const s=state(),list=examples[s.division]||examples.all;const nextKey=s.division||'all';if(nextKey!==key){key=nextKey;index=0;}const hide=!!s.hide,query=!!s.query;if(root.hidden!==hide)root.hidden=hide;if(prefix.hidden!==query)prefix.hidden=query;const value=s.query||'“'+list[index%list.length]+'”';if(value!==previous||hide!==wasHidden){serial++;name.classList.remove('vmg-example-leave','vmg-example-enter');if(name.textContent!==value)name.textContent=value;previous=value;}wasHidden=hide;return s;}
  function tick(){const s=sync();if(s.hide||s.paused||s.query||document.hidden||!root.getClientRects().length||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const stamp=++serial;name.classList.add('vmg-example-leave');setTimeout(()=>{const now=state();if(stamp!==serial||now.hide||now.paused||now.query||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches){name.classList.remove('vmg-example-leave');return;}const list=examples[now.division]||examples.all;index=(index+1)%list.length;previous='“'+list[index]+'”';name.textContent=previous;name.classList.remove('vmg-example-leave');name.classList.add('vmg-example-enter');requestAnimationFrame(()=>requestAnimationFrame(()=>name.classList.remove('vmg-example-enter')));},240);}
  sync();setInterval(tick,3000);return{sync};
 }
 function ask(query){
  try{sessionStorage.setItem('vmg-search-enquiry',query);}catch(_){}
  const bot=document.querySelector('.vmg-help-trigger');if(bot){bot.click();const menu=document.querySelector('.vmg-help-menu');if(menu){menu.querySelectorAll('.vmg-search-bot-context').forEach(n=>n.remove());menu.prepend(make('p','vmg-search-bot-context','Material enquiry: '+query));}}else location.href='/contact-us/?type=general&material='+encodeURIComponent(query)+'#contact-form';
 }
 function recovery({browse,clear,ask:askAction,suggestion,onSuggestion}){
  const box=make('div','vmg-search-recovery');const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.6');icon.setAttribute('aria-hidden','true');const path=document.createElementNS(icon.namespaceURI,'path');path.setAttribute('d','M16.5 16.5 21 21M8 8l5 5m0-5-5 5');const circle=document.createElementNS(icon.namespaceURI,'circle');circle.setAttribute('cx','10.5');circle.setAttribute('cy','10.5');circle.setAttribute('r','7');icon.append(circle,path);
  box.append(icon,make('strong',null,'No matching materials found'),make('p',null,'Try another material name, grade or scrap code.'));
  function action(label,cls,fn){const b=make('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
  if(suggestion&&onSuggestion)box.append(action('Did you mean “'+suggestion+'”?','vmg-recovery-suggestion',()=>onSuggestion(suggestion)));
  const actions=make('div','vmg-recovery-actions');actions.append(action('View all products →','vmg-recovery-primary',browse),action('Clear search','vmg-recovery-secondary',clear));box.append(actions,make('p','vmg-recovery-help','Can’t find the material you need?'),action('Ask VMG Bot →','vmg-recovery-bot',askAction));return box;
 }
 return{normalize,rank,categoryRank,materialRank,materialURL,loadProducts,industryList,industryBySlug,industryURL,filterIndustry,examples,highlight,suggest,prompt,recovery,ask};
})();

// VMG static-site client configuration. Header/footer markup is hardcoded in HTML.
(function () {
  window.AppConfig = window.AppConfig || {};
  window.AppConfig.googleScriptUrl = 'https://script.google.com/macros/s/AKfycbxsmNbhUkhWY3hEmYof4dGi7cOEYEbMDoBSFe3erSciipp-_-tI1RKuQ7P3ms9gyYYR/exec';
  window.AppConfig.contactEndpoint = window.AppConfig.contactEndpoint || '';
  // Enable only after the consolidated Apps Script verifies all four actions.
  window.AppConfig.publicFormSecurityReady = window.AppConfig.publicFormSecurityReady === true;
  // Enabled only because the deployed Apps Script now performs
  // server-side Turnstile verification, routing, spam guards
  // and attachment handling.
  window.AppConfig.contactSecurityReady = true;
  window.AppConfig.gaMeasurementId = 'G-6CJ7X607D5';
  window.AppConfig.turnstileSiteKey = window.AppConfig.turnstileSiteKey || '';
  window.AppConfig.popupTurnstileSiteKey = window.AppConfig.popupTurnstileSiteKey || '';
})();

(function () {
  'use strict';
  if (!document || !document.head) return;
  var measurementId = 'G-6CJ7X607D5';
  var publicPaths = ['/', '/index.html', '/about/who-we-are/', '/about/our-impact/', '/products/', '/product.html', '/resources/', '/faq/', '/contact-us/', '/privacy-policy/', '/disclaimer/', '/market/'];
  var path = window.location.pathname || '/';
  if (publicPaths.indexOf(path) === -1 && path.indexOf('/products/') !== 0 && path.indexOf('/resources/guides/') !== 0) return;
  var existingGaScript = document.querySelector('script[src*="googletagmanager.com/gtag/js?id=' + measurementId + '"]');
  if (!existingGaScript) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', measurementId, { send_page_view: true });
    var gaScript = document.createElement('script');
    gaScript.async = true;
    gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    gaScript.setAttribute('data-vmg-ga4-base', 'true');
    document.head.appendChild(gaScript);
  }
  if (!document.querySelector('script[data-vmg-analytics-script]')) {
    var analyticsScript = document.createElement('script');
    analyticsScript.src = '/assets/js/analytics.js?v=20261220-review3';
    analyticsScript.defer = true;
    analyticsScript.setAttribute('data-vmg-analytics-script', 'true');
    document.head.appendChild(analyticsScript);
  }
})();

(function () {
  if (!document || !document.head) return;
  function loadStylesheet(href, marker) {
    var existing = document.querySelector('link[' + marker + ']');
    if (existing) {
      if (marker === 'data-vmg-catalogue-v2-css' && existing.getAttribute('href') !== href) existing.href = href;
      return;
    }
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.setAttribute(marker, 'true');
    var premium = document.querySelector('link[href*="vmg-premium-system.css"]');
    if (premium) document.head.insertBefore(link, premium);
    else document.head.appendChild(link);
  }
  function loadScript(src, marker) {
    if (document.querySelector('script[' + marker + ']')) return;
    var script = document.createElement('script');
    script.src = src;
    script.async = false;
    script.setAttribute(marker, 'true');
    document.head.appendChild(script);
  }
  loadStylesheet('/assets/css/vmg-header-desk.css?v=20261220-review3','data-vmg-header-desk-css');
  loadScript('/assets/js/vmg-header-desk.js?v=20261220-review3','data-vmg-header-desk-js');
  loadStylesheet('/assets/css/vmg-catalogue-v2.css?v=20261226-catalogue2', 'data-vmg-catalogue-v2-css');
  loadScript('/assets/js/vmg-catalogue-v2.js?v=20261226-catalogue2', 'data-vmg-catalogue-v2-js');
  loadStylesheet('/assets/css/vmg-market-polish.css?v=20261209-ticker-slim2', 'data-vmg-market-polish');
  loadStylesheet('/assets/css/vmg-chatbot.css?v=20261226-urgent1', 'data-vmg-chatbot-styles');
  if (!document.querySelector('link[data-vmg-approach-style]')) { var approachStyle = document.createElement('link'); approachStyle.rel = 'stylesheet'; approachStyle.href = '/assets/css/vmg-approach.css?v=20261220-grid7'; approachStyle.setAttribute('data-vmg-approach-style','true'); document.head.appendChild(approachStyle); }
  loadScript('/assets/js/skeleton-loader.js?v=20261222-early1', 'data-vmg-skeleton-loader-script');
  loadScript('/assets/js/vmg-feedback.js?v=20261220-grid7', 'data-vmg-feedback-script');
  loadScript('/assets/js/vmg-help.js?v=20261223-brand-webp', 'data-vmg-help-script');
  loadScript('/assets/js/vmg-chatbot-controller.js?v=20261226-urgent1', 'data-vmg-chatbot-controller-script');
})();

(function () {
  'use strict';

  var SOCIAL_ASSETS = {
    whatsapp: '/assets/img/social/whatsapp.svg', facebook: '/assets/img/social/facebook.svg',
    linkedin: '/assets/img/social/linkedin.svg', instagram: '/assets/img/social/instagram.svg'
  };

  function socialKey(link) {
    var label = (link.getAttribute('aria-label') || '').toLowerCase();
    if (label.indexOf('whatsapp') !== -1) return 'whatsapp';
    if (label.indexOf('facebook') !== -1) return 'facebook';
    if (label.indexOf('linkedin') !== -1) return 'linkedin';
    if (label.indexOf('instagram') !== -1) return 'instagram';
    return '';
  }

  function hydrateSocialIcons() {
    document.querySelectorAll('.vmg-social-link, .vmg-footer-socials a').forEach(function (link) {
      var key = socialKey(link);
      if (!key || !SOCIAL_ASSETS[key]) return;
      link.setAttribute('aria-label', 'Open VMG ' + key.charAt(0).toUpperCase() + key.slice(1));
      link.setAttribute('data-vmg-social-asset', SOCIAL_ASSETS[key]);
    });
  }

  function upgradeBenchmarkChevron() {
    var chevron = document.querySelector('.market-custom-select-chevron');
    if (!chevron || chevron.querySelector('svg')) return;
    chevron.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M6 8l4 4 4-4"/></svg>';
  }

  var TRACK_STATUS_MESSAGE = 'Shipment tracking portal is coming soon.';
  function ensureTrackStatus() {
    var status = document.querySelector('body > .vmg-track-status-rail');
    if (status) return status;
    status = document.createElement('div');
    status.className = 'vmg-track-status-rail';
    status.setAttribute('role','status');
    status.setAttribute('aria-live','polite');
    status.setAttribute('aria-atomic','true');
    status.hidden = true;
    document.body.appendChild(status);
    return status;
  }
  function closeMobileNavForTrack() {
    var nav = document.getElementById('site-nav');
    var toggle = document.querySelector('.nav-toggle');
    if (window.matchMedia('(max-width: 991px)').matches && nav && nav.classList.contains('open') && toggle) {
      toggle.click();
      return true;
    }
    return false;
  }
  function showTrackStatus() {
    var status = ensureTrackStatus();
    var header = document.querySelector('.site-header.vmg-econship-header');
    var nav = header && header.querySelector('.site-nav');
    var bottom = header ? header.getBoundingClientRect().bottom : 0;
    if (nav && window.innerWidth >= 992) bottom = Math.max(bottom,nav.getBoundingClientRect().bottom);
    status.style.setProperty('--vmg-toast-top',Math.max(12,bottom+12)+'px');
    clearTimeout(status._vmgHideTimer);
    if(status._vmgMotion)status._vmgMotion.cancel();
    status.hidden=false;
    status.classList.remove('is-exiting');
    status.classList.add('is-visible');
    status.textContent=TRACK_STATUS_MESSAGE;
    var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!reduced && status.animate){
      status._vmgMotion=status.animate([
        {transform:'translateX(calc(-50vw - 100%))',offset:0},
        {transform:'translateX(-50%)',offset:0.15,easing:'linear'},
        {transform:'translateX(-50%)',offset:0.85,easing:'cubic-bezier(.4,0,.2,1)'},
        {transform:'translateX(50vw)',offset:1}
      ],{duration:3000,fill:'both'});
    }
    status._vmgHideTimer=setTimeout(function(){
      status.hidden=true;status.classList.remove('is-visible');
      if(status._vmgMotion){status._vmgMotion.cancel();status._vmgMotion=null;}
    },reduced?2100:3000);
  }

  function bindTrackForms() {
    document.querySelectorAll('[data-vmg-track-form]').forEach(function (form) {
      if (form.dataset.bound === 'true') return;
      form.dataset.bound = 'true';
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var closedMobileNav = closeMobileNavForTrack();
        if (closedMobileNav) window.setTimeout(showTrackStatus, 220);
        else showTrackStatus();
      });
    });
  }

  function setActiveNav() {
    var path = (window.location.pathname || '/').replace(/\/$/, '') || '/';
    document.querySelectorAll('#site-nav > ul > li > a[data-vmg-nav-path]').forEach(function (link) {
      link.removeAttribute('aria-current');
      var key = link.getAttribute('data-vmg-nav-path');
      var match = (key === 'home' && (path === '/' || path === '/index.html')) ||
        (key === 'products' && (path === '/products' || path.indexOf('/products/') === 0 || path === '/product.html')) ||
        (key === 'market' && path === '/market') ||
        (key === 'resources' && (path === '/resources' || path.indexOf('/resources/guides/') === 0 || path === '/faq')) ||
        (key === 'contact' && path === '/contact-us');
      if (match) link.setAttribute('aria-current', 'page');
    });
    var aboutLink = document.querySelector('#site-nav > ul > li.has-submenu > a[aria-haspopup="true"]');
    if (aboutLink) {
      aboutLink.removeAttribute('aria-current');
      if (path.indexOf('/about/') === 0) aboutLink.setAttribute('aria-current', 'page');
    }
  }

  function routeContactIntents() {
    var intentByText = [
      [/send buying requirement|buy scrap|buy from us/i, 'buyer'],
      [/submit material offer|sell scrap|sell to us/i, 'seller'],
      [/partner with us|start partnership enquiry/i, 'partnership'],
      [/documentation support/i, 'documentation'],
      [/call back request/i, 'callback'],
      [/contact vmg desk/i, 'general']
    ];

    document.querySelectorAll('a[href]').forEach(function (link) {
      var text = (link.textContent || '').replace(/\s+/g, ' ').trim();
      var url;
      try { url = new URL(link.getAttribute('href'), window.location.href); } catch (_) { return; }
      if (url.origin !== window.location.origin) return;

      var type = '';
      intentByText.some(function (pair) {
        if (pair[0].test(text)) { type = pair[1]; return true; }
        return false;
      });

      if (!type && link.closest('.market-cta-card') && /contact us/i.test(text)) type = 'quotation';
      if (!type) return;
      if (!/^\/contact-us\/?$/.test(url.pathname)) return;

      url.searchParams.set('type', type); url.hash = 'contact-form';
      link.setAttribute('href', url.pathname + url.search + url.hash);
    });
  }

  function initVmgCustomSelect(nativeSelect, searchable) {
    if (!nativeSelect || nativeSelect.dataset.vmgCustomSelect === 'true') return null;
    nativeSelect.dataset.vmgCustomSelect = 'true';
    nativeSelect.classList.add('vmg-native-select-enhanced');

    var root = document.createElement('div');
    root.className = 'vmg-custom-select';
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'vmg-custom-select-button';
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');
    var list = document.createElement('div');
    list.className = 'vmg-custom-select-list';
    list.setAttribute('role', 'listbox');
    list.tabIndex = -1;
    var label = document.createElement('span');
    label.className = 'vmg-custom-select-label';
    var chevron = document.createElement('span');
    chevron.className = 'vmg-custom-select-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    chevron.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 8l4 4 4-4"/></svg>';
    button.appendChild(label);
    button.appendChild(chevron);
    root.appendChild(button);
    root.appendChild(list);
    nativeSelect.insertAdjacentElement('afterend', root);

    var options = Array.prototype.slice.call(nativeSelect.options);
    var search = null;
    if(searchable){search=document.createElement('input');search.type='search';search.className='vmg-custom-select-search';search.placeholder='Search materials';search.setAttribute('aria-label','Search materials');list.appendChild(search);}
    var labelNode=nativeSelect.id&&document.querySelector('label[for="'+nativeSelect.id+'"]');
    if(labelNode)button.setAttribute('aria-label',labelNode.textContent.trim());
    var activeIndex = Math.max(0, nativeSelect.selectedIndex);
    var typeBuffer = '';
    var typeTimer = 0;

    options.forEach(function (option, index) {
      var item = document.createElement('button');
      item.type = 'button';
      item.className = 'vmg-custom-select-option';
      item.setAttribute('role', 'option');
      item.dataset.value = option.value;
      item.dataset.index = String(index);
      item.textContent = option.textContent;
      list.appendChild(item);
    });

    function items() { return Array.prototype.slice.call(list.querySelectorAll('.vmg-custom-select-option')); }
    function syncVisual() {
      var selected = nativeSelect.options[nativeSelect.selectedIndex] || nativeSelect.options[0];
      label.textContent = selected ? selected.textContent : '';
      activeIndex = Math.max(0, nativeSelect.selectedIndex);
      items().forEach(function (item, index) {
        item.setAttribute('aria-selected', index === activeIndex ? 'true' : 'false');
        item.classList.toggle('is-active', index === activeIndex);
      });
    }
    function filterOptions(){if(!search)return;var q=search.value.trim().toLowerCase();items().forEach(function(item){var opt=options[Number(item.dataset.index)];item.hidden=!!q&&!(item.textContent+' '+(opt.dataset.search||'')).toLowerCase().includes(q);});var visible=items().find(function(item){return !item.hidden;});if(visible&&items()[activeIndex]&&items()[activeIndex].hidden)move(Number(visible.dataset.index));}
    function open() {
      root.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      var current = items()[activeIndex];
      if (current) current.scrollIntoView({ block: 'nearest' });
      if(search)search.focus({preventScroll:true});
    }
    function close(focusButton) {
      root.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
      if(search){search.value='';filterOptions();}
      if (focusButton) button.focus();
    }
    function choose(index) {
      var option = nativeSelect.options[index];
      if (!option) return;
      nativeSelect.value = option.value;
      nativeSelect.selectedIndex = index;
      syncVisual();
      nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
      close(true);
    }
    function move(nextIndex) {
      var direction=nextIndex<activeIndex?-1:1;
      nextIndex=Math.max(0,Math.min(options.length-1,nextIndex));
      while(items()[nextIndex]&&items()[nextIndex].hidden){nextIndex+=direction;if(nextIndex<0||nextIndex>=options.length)return;}
      activeIndex=nextIndex;
      items().forEach(function (item, index) { item.classList.toggle('is-active', index === activeIndex); });
      var current = items()[activeIndex];
      if (current) current.scrollIntoView({ block: 'nearest' });
    }
    function typeAhead(character) {
      window.clearTimeout(typeTimer);
      typeBuffer += character.toLowerCase();
      var found = options.findIndex(function (option) { return option.textContent.trim().toLowerCase().indexOf(typeBuffer) === 0; });
      if (found >= 0) move(found);
      typeTimer = window.setTimeout(function () { typeBuffer = ''; }, 650);
    }

    button.addEventListener('click', function () { root.classList.contains('is-open') ? close(false) : open(); });
    list.addEventListener('click', function (event) {
      var item = event.target.closest('.vmg-custom-select-option');
      if (item) choose(Number(item.dataset.index));
    });
    button.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') { event.preventDefault(); open(); move(activeIndex + 1); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); open(); move(activeIndex - 1); }
      else if (event.key === 'Home') { event.preventDefault(); open(); move(0); }
      else if (event.key === 'End') { event.preventDefault(); open(); move(options.length - 1); }
      else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); root.classList.contains('is-open') ? choose(activeIndex) : open(); }
      else if (event.key === 'Escape') { event.preventDefault(); close(false); }
      else if (event.key.length === 1 && /[a-z0-9]/i.test(event.key)) { open(); typeAhead(event.key); }
    });
    if(search)search.addEventListener('input',filterOptions);
    list.addEventListener('keydown', function (event) {
      if(event.target===search && !['ArrowDown','ArrowUp','Enter','Escape'].includes(event.key))return;
      if(event.key==='Enter' && items()[activeIndex] && items()[activeIndex].hidden){event.preventDefault();return;}
      if (event.key === 'ArrowDown') { event.preventDefault(); move(activeIndex + 1); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); move(activeIndex - 1); }
      else if (event.key === 'Home') { event.preventDefault(); move(0); }
      else if (event.key === 'End') { event.preventDefault(); move(options.length - 1); }
      else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(activeIndex); }
      else if (event.key === 'Escape') { event.preventDefault(); close(true); }
      else if (event.key.length === 1 && /[a-z0-9]/i.test(event.key)) typeAhead(event.key);
    });
    document.addEventListener('pointerdown', function (event) { if (!root.contains(event.target)) close(false); });
    nativeSelect.addEventListener('change', syncVisual);
    syncVisual();
    return { sync: syncVisual };
  }

  window.VMGEnhanceSelect=initVmgCustomSelect;

  function initContactTypeSelect() {
    if ((window.location.pathname || '') !== '/contact-us/') return;
    var typeSelect = document.getElementById('type');
    if (!typeSelect) return;

    var typeOptions = [
      ['', 'Select enquiry type'], ['buyer', 'Buy From Us'], ['seller', 'Sell To Us'],
      ['quotation', 'Market Enquiry'], ['partnership', 'Business Partnership'],
      ['documentation', 'Shipment & Documentation Support'], ['callback', 'Request a Callback'],
      ['investor', 'Investment Enquiry'], ['finance', 'Finance & Accounts'], ['general', 'General Enquiry']
    ];
    var enquiryParams = new URLSearchParams(window.location.search);
    // Material-specific quotations must identify the visitor's trade direction.
    if (enquiryParams.get('material') && ['quotation','buyer','seller'].indexOf(enquiryParams.get('type')) !== -1) {
      typeOptions = typeOptions.filter(function (pair) { return ['', 'buyer', 'seller'].indexOf(pair[0]) !== -1; });
    }
    typeSelect.innerHTML = '';
    typeOptions.forEach(function (pair) {
      var option = document.createElement('option');
      option.value = pair[0];
      option.textContent = pair[1];
      typeSelect.appendChild(option);
    });

    var typeUi = initVmgCustomSelect(typeSelect);
    var requestedType = new URLSearchParams(window.location.search).get('type');
    var supported = typeOptions.slice(1).map(function (pair) { return pair[0]; });
    if (requestedType && supported.indexOf(requestedType) !== -1) {
      typeSelect.value = requestedType;
      if (typeUi) typeUi.sync();
      typeSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function initContactCountrySelect() {
    if ((window.location.pathname || '') !== '/contact-us/') return;
    var countrySelect = document.getElementById('country');
    if (!countrySelect || countrySelect.dataset.vmgCustomSelect === 'true') return;
    if (countrySelect.dataset.vmgCountryReady !== 'true') return;
    var ui = initVmgCustomSelect(countrySelect);
    if (ui) ui.sync();
  }

  function initHeaderBehavior() {
    var header = document.querySelector('.site-header.vmg-econship-header');
    var nav = header && header.querySelector('.site-nav');
    var footer = document.querySelector('footer.vmg-global-footer .vmg-footer-main, footer.site-footer .vmg-footer-main, footer.vmg-global-footer, footer.site-footer');
    if (!header || !nav || !footer) return;
    if (header.dataset.vmgHeaderController === 'footer-observer-v2') return;
    header.dataset.vmgHeaderController = 'footer-observer-v2';

    var desktopQuery = window.matchMedia('(min-width: 992px)');
    var navParent = nav.parentNode;
    var rafId = 0;
    var footerVisible = false;
    var observesFooter = typeof IntersectionObserver !== 'undefined';

    var sentinel = navParent.querySelector('.vmg-tier2-sentinel');
    if (!sentinel) {
      sentinel = document.createElement('div');
      sentinel.className = 'vmg-tier2-sentinel';
      sentinel.setAttribute('aria-hidden', 'true');
    }
    if (sentinel.nextElementSibling !== nav) navParent.insertBefore(sentinel, nav);

    var spacer = navParent.querySelector('.vmg-tier2-spacer');
    if (!spacer) {
      spacer = document.createElement('div');
      spacer.className = 'vmg-tier2-spacer';
      spacer.setAttribute('aria-hidden', 'true');
    }
    if (spacer.previousElementSibling !== nav) nav.insertAdjacentElement('afterend', spacer);

    function isMenuOpen() {
      return nav.classList.contains('open') || document.body.classList.contains('menu-open');
    }

    function syncDesktopTier2(desktop) {
      if (!desktop) {
        if (header.classList.contains('vmg-tier2-pinned')) header.classList.remove('vmg-tier2-pinned');
        if (spacer.style.height !== '0px') spacer.style.height = '0px';
        if (header.style.getPropertyValue('--vmg-tier2-height')) header.style.removeProperty('--vmg-tier2-height');
        return false;
      }
      var pin = sentinel.getBoundingClientRect().top <= 0;
      var height = Math.max(1, Math.round(nav.getBoundingClientRect().height));
      var heightValue = height + 'px', spacerHeight = pin ? heightValue : '0px';
      if (header.style.getPropertyValue('--vmg-tier2-height') !== heightValue) header.style.setProperty('--vmg-tier2-height', heightValue);
      if (spacer.style.height !== spacerHeight) spacer.style.height = spacerHeight;
      header.classList.toggle('vmg-tier2-pinned', pin);
      return pin;
    }

    function applyState() {
      rafId = 0;
      if (!observesFooter) {
        // Legacy fallback only; modern browsers use the exact footer observer.
        var rect = footer.getBoundingClientRect();
        footerVisible = rect.top < window.innerHeight && rect.bottom > 0;
      }
      var desktop = desktopQuery.matches;
      var pinned = syncDesktopTier2(desktop);
      var menuOpen = isMenuOpen();
      var retreat = footerVisible && !menuOpen && (!desktop || pinned);
      header.classList.toggle('vmg-footer-in-view', footerVisible);
      header.classList.toggle('vmg-menu-open', menuOpen);
      document.body.classList.toggle('vmg-footer-visible', footerVisible);
      document.body.classList.toggle('vmg-header-retreated', retreat);
      // Go To Top is controlled by vmg-help.js?v=20261220-bot4's hero sentinel.
    }

    function requestState() {
      if (!rafId) rafId = window.requestAnimationFrame(applyState);
    }

    if (observesFooter) {
      var footerObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.target !== footer) return;
          footerVisible = entry.isIntersecting && entry.intersectionRect.height > 0;
          requestState();
        });
      }, { root: null, rootMargin: '0px', threshold: 0 });
      footerObserver.observe(footer);
    }

    window.addEventListener('scroll', requestState, { passive: true });
    window.addEventListener('resize', requestState, { passive: true });
    window.addEventListener('orientationchange', requestState, { passive: true });
    window.addEventListener('pageshow', requestState);
    document.addEventListener('vmg:loader-hidden', requestState);
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', requestState);
    else if (desktopQuery.addListener) desktopQuery.addListener(requestState);
    var menuObserver = new MutationObserver(requestState);
    menuObserver.observe(nav, { attributes: true, attributeFilter: ['class'] });
    if ('ResizeObserver' in window) {
      var geometryObserver = new ResizeObserver(requestState);
      geometryObserver.observe(nav);
      geometryObserver.observe(footer);
    }
    applyState();
    window.setTimeout(requestState, 80);
    window.setTimeout(requestState, 250);
    window.setTimeout(requestState, 800);
  }

  function init() {
    hydrateSocialIcons();
    upgradeBenchmarkChevron();
    bindTrackForms();
    setActiveNav();
    routeContactIntents();
    initContactTypeSelect();
    initContactCountrySelect();
    initHeaderBehavior();
  }

  document.addEventListener('vmg:contact-countries-ready', initContactCountrySelect);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

/* Shared VMG reading-position rail for every page using the public header. */
(function () {
  'use strict';
  function initScrollProgress() {
    if (!document.querySelector('.site-header.vmg-econship-header') ||
        document.querySelector('.vmg-page-scroll-progress')) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/assets/css/vmg-scroll-progress.css?v=20261204d';
    document.head.appendChild(link);
    var rail = document.createElement('div');
    rail.className = 'vmg-page-scroll-progress';
    rail.setAttribute('aria-hidden', 'true');
    rail.hidden = true;
    var fill = document.createElement('span');
    rail.appendChild(fill);
    document.body.appendChild(rail);
    var frame = 0;
    var previous = -1;
    function update() {
      frame = 0;
      var root = document.scrollingElement || document.documentElement;
      var max = Math.max(0, root.scrollHeight - root.clientHeight);
      var progress = max > 0 ? Math.max(0, Math.min(1, root.scrollTop / max)) : 0;
      if (progress === previous) return;
      previous = progress;
      rail.hidden = progress === 0;
      fill.style.transform = 'scaleX(' + progress + ')';
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('orientationchange', schedule, { passive: true });
    window.addEventListener('pageshow', schedule);
    window.addEventListener('load', schedule);
    document.addEventListener('vmg:loader-hidden', schedule);
    if ('ResizeObserver' in window) {
      var observer = new ResizeObserver(schedule);
      observer.observe(document.documentElement);
      observer.observe(document.body);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
    update();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollProgress, { once: true });
  } else initScrollProgress();
})();

/* Enhance shared navigation and mobile search without changing link targets,
   search state or dialog's accessible title. */
(function () {
  'use strict';
  function initRolls() {
    var header = document.querySelector('.site-header.vmg-econship-header');
    if (!header) return;
    header.querySelectorAll('.site-nav > ul > li > a').forEach(function (link) {
      if (link.querySelector('.vmg-nav-roll-window')) return;
      // Wrap only the direct label text; pre-rendered chevrons and counts
      // belong to the existing navigation controllers and must stay intact.
      var labelNodes = Array.from(link.childNodes).filter(function (node) {
        return node.nodeType === 3 && node.textContent.trim();
      });
      var label = labelNodes.map(function (node) { return node.textContent.trim(); }).join(' ');
      if (!label) return;
      var viewport = document.createElement('span');
      viewport.className = 'vmg-nav-roll-window';
      var track = document.createElement('span');
      track.className = 'vmg-nav-roll-track';
      track.textContent = label;
      track.setAttribute('data-roll-label', label);
      viewport.appendChild(track);
      link.insertBefore(viewport, labelNodes[0]);
      labelNodes.forEach(function (node) { node.remove(); });
      if (!link.hasAttribute('aria-label')) link.setAttribute('aria-label', label);
    });
    function enhanceSearchTitle() {
      var title = document.getElementById('vmg-mobile-search-title');
      if (!title) return false;
      if (title.querySelector('.vmg-search-heading-track')) return true;
      var label = title.textContent.trim() || 'Search VMG';
      var track = document.createElement('span');
      track.className = 'vmg-search-heading-track';
      var first = document.createElement('span');
      first.className = 'vmg-search-heading-label';
      first.textContent = label;
      var brand = document.createElement('span');
      brand.className = 'vmg-search-heading-logo';
      brand.setAttribute('aria-hidden', 'true');
      var img = document.createElement('img');
      img.src = location.hostname === 'feature-vmg-chatbot-strobi-p.vashudevan.pages.dev' ? '/assets/img/vmg-combined-logo.webp' : '/assets/img/vmg-combined-logo.png';
      img.alt = '';
      img.decoding = 'async';
      brand.appendChild(img);
      // Reuse the actual combined header artwork and its rendered dimensions
      // whenever the public header uses a single combined image.
      function syncBrandSize() {
        if (window.innerWidth >= 992) return;
        var live = header.querySelector('.logo img');
        if (!live) return;
        var src = live.currentSrc || live.src || '';
        if (!/combined|lockup/i.test(src + ' ' + live.className)) return;
        var rect = live.getBoundingClientRect();
        if (rect.width < 60 || rect.height < 20) return;
        if (img.src !== src) img.src = src;
        title.style.setProperty('--vmg-search-brand-width', rect.width + 'px');
        title.style.setProperty('--vmg-search-brand-height', rect.height + 'px');
        title.style.setProperty('--vmg-search-heading-height', Math.max(60, Math.ceil(rect.height)) + 'px');
      }
      syncBrandSize();
      window.addEventListener('resize', syncBrandSize, { passive: true });
      window.addEventListener('load', syncBrandSize, { once: true });
      if ('ResizeObserver' in window) {
        var liveLogo = header.querySelector('.logo');
        if (liveLogo) new ResizeObserver(syncBrandSize).observe(liveLogo);
      }
      var last = first.cloneNode(true);
      last.classList.add('vmg-search-heading-repeat');
      last.setAttribute('aria-hidden', 'true');
      track.append(first, brand, last);
      title.replaceChildren(track);
      return true;
    }
    if (!enhanceSearchTitle() && 'MutationObserver' in window) {
      var observer = new MutationObserver(function () {
        if (enhanceSearchTitle()) observer.disconnect();
      });
      observer.observe(document.body, { childList: true });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRolls, { once: true });
  } else initRolls();
})();

/* Immersive mobile navigation. Preserve the existing menu controller. */
(function(){
 'use strict';
 // Reuse the pre-rendered stylesheet; older pages may still need the fallback.
 var style=document.querySelector('link[href*="vmg-inset-mobile-nav.css"]');
 var menuStyleHref='/assets/css/vmg-inset-mobile-nav.css?v=20261226-menu2';
 if(!style){style=document.createElement('link');style.rel='stylesheet';style.href=menuStyleHref;document.head.appendChild(style);}
 else if(style.getAttribute('href')!==menuStyleHref){style.href=menuStyleHref;}
 function init(){
  var nav=document.getElementById('site-nav'),header=document.querySelector('.site-header.vmg-econship-header'),toggle=header&&header.querySelector('.nav-toggle'),brand=header&&header.querySelector('.vmg-nav-brand-row');
  if(!nav||!toggle||!brand)return;
  var list=nav.querySelector(':scope > ul'),brochure=nav.querySelector('.vmg-mobile-brochure-cta');
  if(!list||!brochure)return;
  var originalParent=brochure.parentElement,originalNext=brochure.nextSibling;
  var footer=document.createElement('div');footer.className='vmg-fullscreen-menu-footer';footer.hidden=true;nav.appendChild(footer);
  var mq=window.matchMedia('(max-width:991px)'),wasOpen=false;
  Array.from(list.children).forEach(function(n,i){n.style.setProperty('--vmg-menu-order',String(i));});
  // One visual lifecycle, independent of the legacy logical .open class.
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  var phase='closed',fallback=0,frame=0,navigating=false,navigationTimer=0,pageLock=null;
  function state(next){phase=next;if(nav.dataset.vmgReveal!==next)nav.dataset.vmgReveal=next;}
  function hold(on){
   on=!!on&&mq.matches;
   var body=document.body,root=document.documentElement;
   if(on&&pageLock===null){
    // iOS can scroll the root despite overflow:hidden on body. Freeze the
    // document at its existing scroll position, not at the top of the page.
    pageLock={x:window.scrollX||0,y:window.scrollY||0};
    body.style.setProperty('--vmg-menu-scroll-offset',(-pageLock.y)+'px');
    root.classList.add('vmg-menu-page-lock');
    body.classList.add('vmg-menu-page-lock');
   }
   header.classList.toggle('vmg-reveal-hold',on);
   body.classList.toggle('vmg-reveal-hold',on);
   if(!on&&pageLock!==null){
    var saved=pageLock;pageLock=null;
    body.classList.remove('vmg-menu-page-lock');
    body.style.removeProperty('--vmg-menu-scroll-offset');
    body.style.removeProperty('--vmg-menu-viewport-top');
    root.classList.remove('vmg-menu-page-lock');
    // A non-animated restoration prevents global smooth-scroll CSS
    // from scrolling the page behind the menu as the lock is released.
    window.scrollTo({left:saved.x,top:saved.y,behavior:'instant'});
   }
  }
  function measure(lock){
   if(!mq.matches)return;
   var vv=window.visualViewport,anchored=pageLock!==null;
   var useViewport=anchored&&vv&&Math.abs(vv.scale-1)<.01;
   var viewportTop=useViewport?Math.max(0,vv.offsetTop||0):0;
   var h=useViewport?vv.height:innerHeight,w=document.documentElement.clientWidth||innerWidth;
   if(anchored)document.body.style.setProperty('--vmg-menu-viewport-top',viewportTop+'px');
   var r=brand.getBoundingClientRect(),t=toggle.getBoundingClientRect(),hr=header.getBoundingClientRect();
   if(r.height<=0||t.width<=0||w<=0||h<=0)return;
   // Derive the menu inset from the brand row's height within the header.
   // Do not use a transient negative viewport-relative bottom during iOS pan.
   var brandBottom=anchored?viewportTop+Math.max(r.height,r.bottom-hr.top):r.bottom;
   if(brandBottom<=0)return;
   var top=Math.ceil(brandBottom),x=t.left+t.width/2,y=t.top+t.height/2-top;
   var height=Math.max(0,viewportTop+h-top);
   var radius=Math.ceil(Math.hypot(Math.max(Math.abs(x),Math.abs(w-x)),Math.max(Math.abs(y),Math.abs(height-y)))+32);
   function set(name,value){if(nav.style.getPropertyValue(name)!==value)nav.style.setProperty(name,value);}
   set('--vmg-menu-top',top+'px');
   set('--vmg-menu-origin-x',x+'px');
   set('--vmg-menu-origin-y',y+'px');
   set('--vmg-menu-radius',radius+'px');
   if(lock||anchored)set('--vmg-menu-locked-height',height+'px');
   else nav.style.removeProperty('--vmg-menu-locked-height');
  }
  function geometry(){
   if(!mq.matches){
    if(brochure.parentElement!==originalParent)originalParent.insertBefore(brochure,originalNext);
    footer.hidden=true;return;
   }
   if(brochure.parentElement!==footer)footer.appendChild(brochure);
   nav.querySelectorAll('.vmg-mobile-brochure-cta').forEach(function(a){if(a!==brochure)a.remove();});
   footer.hidden=false;
   if(frame)return;
   if(!navigating&&(phase==='opening'||phase==='closing'))return;
   frame=requestAnimationFrame(function(){frame=0;if(navigating||phase==='open'||phase==='closed')measure(navigating);});
  }
  function finish(){
   clearTimeout(fallback);
   var open=mq.matches&&nav.classList.contains('open');
   state(open?'open':'closed');
   nav.style.removeProperty('--vmg-menu-locked-height');
   if(!open)hold(false);
   if(mq.matches)measure(false);
  }
  function begin(open){
   var previous=phase;
   clearTimeout(fallback);
   if(!mq.matches){finish();return;}
   hold(true);
   if(previous==='open'||previous==='closed'){
    measure(true);
    // Flush the settled start value once before changing the target.
    void getComputedStyle(nav).clipPath;
   }
   if(open&&previous==='closed')list.scrollTop=0;
   state(open?'opening':'closing');
   if(reduced.matches){finish();return;}
   fallback=setTimeout(finish,open?580:460);
  }
  nav.addEventListener('transitionend',function(e){
   if(e.target===nav&&e.propertyName==='clip-path'&&(phase==='opening'||phase==='closing'))finish();
  });
  // Hold the header before the legacy click handler changes scroll/header state.
  toggle.addEventListener('click',function(){
   if(navigating)releaseNavigation();
   if(mq.matches&&!nav.classList.contains('open'))hold(true);
   // Even when a legacy handler declines the click, never retain a stale lock.
   Promise.resolve().then(sync);
  },true);
  function releaseNavigation(){
   clearTimeout(navigationTimer);
   navigating=false;
   delete nav.dataset.vmgPageNavigation;
   if(pageLock===null)nav.style.removeProperty('--vmg-menu-locked-height');
  }
  // Keep the open drawer fixed during an ordinary document navigation.
  // Do not intercept the link or delay the browser's native navigation.
  nav.addEventListener('click',function(e){
   if(!mq.matches||!nav.classList.contains('open')||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   var a=e.target.closest('a[href]');
   if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self')||a.matches('.vmg-mobile-desk,[aria-controls],[aria-haspopup]')||a.closest('li.has-submenu')&&a.parentElement.classList.contains('has-submenu'))return;
   var u;try{u=new URL(a.href,location.href);}catch(_){return;}
   if(u.origin!==location.origin||!/^https?:$/.test(u.protocol)||/\.pdf$/i.test(u.pathname))return;
   if(u.pathname===location.pathname&&u.search===location.search&&u.hash)return;
   // Capture geometry before Safari changes its visual viewport.
   hold(true);clearTimeout(fallback);measure(true);navigating=true;state('open');
   nav.dataset.vmgPageNavigation='true';
   clearTimeout(navigationTimer);
   // Recover if a handler cancels navigation or the browser does not leave.
   navigationTimer=setTimeout(function(){releaseNavigation();sync();},5000);
   Promise.resolve().then(function(){if(e.defaultPrevented&&navigating){releaseNavigation();sync();}});
  },true);
  window.addEventListener('pageshow',function(e){
   if(e.persisted&&navigating){
    releaseNavigation();clearTimeout(fallback);
    if(nav.classList.contains('open'))nav.classList.remove('open');
    if(toggle.classList.contains('open'))toggle.classList.remove('open');
    document.body.classList.remove('menu-open');toggle.setAttribute('aria-expanded','false');
    nav.inert=true;wasOpen=false;finish();
   }
  });
  function sync(){
   if(navigating&&mq.matches)return;
   if(navigating)releaseNavigation();
   var open=mq.matches&&nav.classList.contains('open');
   nav.inert=mq.matches&&!open;
   if(!mq.matches){
    clearTimeout(fallback);state('closed');hold(false);
    // MutationObserver watches nav.class: removing an absent token can still
    // write the attribute and recursively schedule sync in desktop browsers.
    if(nav.classList.contains('open'))nav.classList.remove('open');
    if(toggle.classList.contains('open'))toggle.classList.remove('open');
    if(document.body.classList.contains('menu-open'))document.body.classList.remove('menu-open');
    if(toggle.getAttribute('aria-expanded')!=='false')toggle.setAttribute('aria-expanded','false');
    nav.style.removeProperty('--vmg-menu-locked-height');wasOpen=false;geometry();return;
   }
   if(open!==wasOpen){wasOpen=open;begin(open);}
   else if(!open&&phase==='closed'){hold(false);}
   geometry();
  }
  // Install the logical-state observer regardless of stylesheet load timing.
  new MutationObserver(function(){if(mq.matches||nav.classList.contains('open'))sync();}).observe(nav,{attributes:true,attributeFilter:['class']});
  state('closed');measure(false);
  if(style)style.addEventListener('load',geometry,{once:true});
  // Defend against older cached utility code recreating the moved brochure.
  new MutationObserver(function(){
   if(!mq.matches)return;
   nav.querySelectorAll('.vmg-mobile-brochure-cta').forEach(function(a){if(a!==brochure)a.remove();});
  }).observe(list,{childList:true,subtree:true});
  window.addEventListener('resize',sync,{passive:true});
  // Browser chrome and the keyboard can move the visual viewport without
  // changing the layout viewport. Update only while the mobile menu is held.
  function viewportChanged(){if(mq.matches&&pageLock!==null){if(frame)return;frame=requestAnimationFrame(function(){frame=0;if(pageLock!==null)measure(true);});}}
  window.visualViewport?.addEventListener('resize',viewportChanged,{passive:true});
  window.visualViewport?.addEventListener('scroll',viewportChanged,{passive:true});
  if('ResizeObserver'in window)new ResizeObserver(geometry).observe(brand);
  if(mq.addEventListener)mq.addEventListener('change',sync);sync();
  document.addEventListener('keydown',function(e){
   if(e.key!=='Tab'||!mq.matches||!nav.classList.contains('open'))return;
   var f=[toggle].concat(Array.from(nav.querySelectorAll('a[href],button:not([disabled]),input:not([disabled])')).filter(function(n){return n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&!n.closest('[hidden],[inert]')&&(!n.closest('.submenu')||n.closest('.has-submenu.open'));}));
   var first=f[0],last=f[f.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* Fit the full mobile tagline without squeezing the primary headline. */
(function(){
 function init(){
  var title=document.querySelector('.home-view .vmg-hero-main-title'),line=title&&title.querySelector('.vmg-hero-title-bottom');if(!line)return;
  var mq=matchMedia('(max-width:991px)'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),frame=0;
  function fit(){frame=0;if(!mq.matches){line.style.removeProperty('--vmg-fit-tagline');line.classList.remove('vmg-tagline-wrap');return;}
   var width=title.clientWidth;if(!width||!ctx)return;
   var st=getComputedStyle(line),label=line.textContent.trim(),max=Math.min(24,width*.052),size=max;
   // Measure the actual font, including the intended letter spacing.
   while(size>10.5){ctx.font='800 '+size+'px '+st.fontFamily;if(ctx.measureText(label).width-label.length*size*.035<=width-3)break;size-=.25;}
   line.style.setProperty('--vmg-fit-tagline',Math.max(11,size)+'px');
   ctx.font='800 '+Math.max(11,size)+'px '+st.fontFamily;
   line.classList.toggle('vmg-tagline-wrap',ctx.measureText(label).width-label.length*Math.max(11,size)*.035>width-2);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(fit);}
  if('ResizeObserver'in window)new ResizeObserver(schedule).observe(title);
  window.addEventListener('resize',schedule,{passive:true});document.fonts?.ready.then(schedule);schedule();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();



/* One-time homepage headline reveal; leave the search and hero layout in place. */
(function(){
 function init(){
  var title=document.querySelector('.home-view .vmg-hero-main-title.vmg-hero-line-reveal');
  if(!title||title.dataset.vmgLineReady)return;
  title.dataset.vmgLineReady='true';
  var reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function reveal(){if(reduce.matches)return;title.classList.add('is-revealing');}
  if(window.__vmgHomeIntroComplete||!document.querySelector('.vmg-home-intro'))reveal();
  else document.addEventListener('vmg:home-intro-complete',reveal,{once:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

