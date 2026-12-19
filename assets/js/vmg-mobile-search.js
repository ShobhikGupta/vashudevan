/* VMG mobile search — native, catalogue-backed; no external UI libraries.
   Shared ranking helpers are exposed for the existing Products directory. */
(function(){
  'use strict';
  if(window.__vmgMobileSearchInitialized)return;
  window.__vmgMobileSearchInitialized=true;
  var core=window.VMGSearchCore,rank=core.rank,catalogue=core.loadProducts;

  var guides=[
    {name:'6061 vs 6063 Aluminium Scrap',keywords:'aluminum aluminium 6061 6063 alloy grade',href:'/resources/guides/aluminium-6061-vs-6063-scrap/'},
    {name:'What Is UBC Scrap?',keywords:'aluminum aluminium beverage cans ubc taldon',href:'/resources/guides/ubc-aluminium-scrap/'},
    {name:'Copper Scrap Grades',keywords:'copper berry candy birch cliff barley',href:'/resources/guides/copper-scrap-grades/'},
    {name:'Ferrous vs Non-Ferrous Scrap',keywords:'ferrous nonferrous basics steel copper brass',href:'/resources/guides/ferrous-vs-non-ferrous-scrap/'}
  ];
  var popularIds=['foundry-grade-sand','china-clay-kutch','bare-bright-wire-barley','1-copper-berry-candy','6063-extrusions-toto','used-beverage-cans-taldon-ubc','ec-wire-talon','yellow-brass-honey','hms-1-2','304-solids-sabot','316-solids','zorba'];
  var popularLabels=['Foundry Sand','China Clay','Bare Bright','Copper Berry','6063 Extrusions','UBC','EC Wire','Yellow Brass','HMS 1 & 2','304 Solids','316 Solids','ZORBA'];
  function popularRow(products){var row=el('div','vmg-popular-row');row.setAttribute('aria-label','Popular Products');popularIds.forEach(function(id,i){products.forEach(function(p){var sub=p.subproducts.find(function(x){return x.slug===id;});if(!sub)return;var a=el('a','vmg-popular-item');a.href=urlFor(p,sub);a.title=sub.name;var img=el('img');img.src=sub.image;img.alt='';img.loading='lazy';a.append(img,el('span',null,popularLabels[i]));row.appendChild(a);});});return row;}
  // Both homepage tabs share this catalogue-backed carousel. Search keeps its own existing compact presentation.
  function homeTabs(){
    const cats=document.getElementById('vmg-home-categories-tab'),pop=document.getElementById('vmg-home-industries-tab');
    const cp=document.getElementById('vmg-home-category-panel'),pp=document.getElementById('vmg-home-industries-panel');
    if(!cats||!pop||!cp||!pp||cp.dataset.carouselReady)return;
    cp.dataset.carouselReady='true';
    const section=cp.closest('.home-products'),motion=matchMedia('(prefers-reduced-motion: reduce)');
    let active=cp,visible=false,paused=false,hovered=false,interacting=false,focusInside=false,timer=0,resumeTimer=0,products=null,loading=null;
    const views=new Map();
    const mobile=matchMedia('(max-width:768px)'),host=document.querySelector('[data-mobile-industries-host]'),industrySection=host?.closest('section'),desktopParent=pp.parentElement,desktopNext=pp.nextElementSibling;
    let desktopIndustry=false;
    function layout(){if(!host)return;if(mobile.matches){industrySection.hidden=false;host.append(pp);pp.removeAttribute('role');pp.removeAttribute('aria-labelledby');pp.setAttribute('aria-label','Industries We Serve');select(false,false);pp.hidden=false;section.classList.add('vmg-mobile-separated');}else{desktopParent.insertBefore(pp,desktopNext);pp.setAttribute('role','tabpanel');pp.setAttribute('aria-labelledby',pop.id);pp.removeAttribute('aria-label');industrySection.hidden=true;section.classList.remove('vmg-mobile-separated');select(desktopIndustry,false);}requestAnimationFrame(()=>{prepare(views.get(cp));prepare(views.get(pp))});}
    mobile.addEventListener('change',layout);
    const title=p=>p.slug==='aluminum'?'Aluminium':p.name===p.name.toUpperCase()?p.name.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()):p.name;
    function card(p,sub,industry){
      if(industry){
        const article=el('article','home-product-tile home-industry-tile'),a=el('a'),figure=el('figure'),img=el('img'),caption=el('figcaption',null,industry.name);
        a.href=core.industryURL(industry.slug);a.setAttribute('aria-label','Explore materials for '+industry.name);
        img.alt=industry.imageDescription||'';img.loading='lazy';img.decoding='async';img.src=industry.image;
        img.onerror=()=>{img.onerror=null;img.src='/assets/img/LOGO.png';};
        figure.append(img,caption);a.append(figure);article.append(a);return article;
      }
      const name=sub?sub.name:title(p),article=el('article','home-product-tile'),a=el('a'),figure=el('figure'),img=el('img'),caption=el('figcaption',null,name);
      a.href=sub?core.materialURL(p,sub):p.url;a.setAttribute('aria-label',(sub?'View ':'View category ')+name);
      const candidates=[sub?.image,sub?.fallbackImage,p.icon,...p.subproducts.flatMap(s=>[s.image,s.fallbackImage])].filter((v,i,a)=>typeof v==='string'&&v&&a.indexOf(v)===i);
      let attempt=0;img.alt=name;img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
      img.addEventListener('error',()=>{attempt++;if(candidates[attempt])img.src=candidates[attempt];else img.style.visibility='hidden';});
      if(candidates.length)img.src=candidates[0];
      figure.append(img,caption);a.append(figure);article.append(a);return article;
    }
    function stop(){clearTimeout(timer);timer=0;}
    function eligible(){return visible&&!paused&&!hovered&&!interacting&&!focusInside&&!document.hidden&&!motion.matches;}
    function schedule(){stop();const list=(mobile.matches?[views.get(cp),views.get(pp)]:[views.get(active)]).filter(v=>v?.ready&&v.scrollable);if(eligible()&&list.length&&!Array.from(views.values()).some(v=>v.dragging))timer=setTimeout(()=>{list.forEach(v=>step(v,1));schedule();},1600);}
    function pauseBriefly(){interacting=true;stop();clearTimeout(resumeTimer);resumeTimer=setTimeout(()=>{interacting=false;schedule();},2200);}
    // A short presentation-only buffer at each end lets the strip move in
    // either direction across its seam. The canonical catalogue is unchanged.
    const mod=(n,m)=>((n%m)+m)%m;
    // Cache geometry on resize/tab activation, not on each animation frame.
    function measure(view){
      const nodes=Array.from(view.track.children);
      if(!nodes.length||!view.track.clientWidth)return [];
      const left=nodes[0].getBoundingClientRect().left;
      return nodes.map(n=>n.getBoundingClientRect().left-left);
    }
    function offsets(view){return view.positions||[];}
    function physicalIndex(view,positions=offsets(view)){
      return positions.reduce((best,x,i)=>Math.abs(x-view.track.scrollLeft)<Math.abs(positions[best]-view.track.scrollLeft)?i:best,0);
    }
    function index(view,positions=offsets(view)){return view.count?mod(physicalIndex(view,positions)-view.buffer,view.count):0;}
    function jump(view,physical,behavior='instant'){
      const positions=offsets(view);if(positions[physical]===undefined)return;
      view.track.scrollTo({left:positions[physical],behavior});
    }
    function settle(view){
      if(view.panel.hidden||!view.track.clientWidth||view.dragging||!view.buffer)return;
      const positions=offsets(view),physical=physicalIndex(view,positions);
      if(physical<view.buffer||physical>=view.buffer+view.count){
        const canonical=view.buffer+mod(physical-view.buffer,view.count);
        jump(view,canonical);
      }
      sync(view);
    }
    function prepare(view){
      if(!view||view.panel.hidden||!view.track.clientWidth)return;
      const width=view.track.clientWidth;
      if(!view.ready||view.width!==width){
        const logical=view.ready?view.logical:0;
        const original=view.track.querySelector('.home-product-tile:not([data-loop-buffer])');
        if(!original)return;
        const gap=parseFloat(getComputedStyle(view.track).columnGap)||0;
        const cardWidth=original.getBoundingClientRect().width;
        if(!cardWidth)return;
        const shown=Math.max(1,Math.round((width+gap)/(cardWidth+gap)));
        const buffer=view.count>shown?Math.min(shown,view.count-1):0;
        if(view.buffer!==buffer){
          view.track.querySelectorAll('[data-loop-buffer]').forEach(n=>n.remove());
          view.buffer=buffer;
          if(buffer){
            const before=document.createDocumentFragment(),after=document.createDocumentFragment();
            view.entries.slice(-buffer).forEach(entry=>before.append(view.makeTile(entry,true)));
            view.entries.slice(0,buffer).forEach(entry=>after.append(view.makeTile(entry,true)));
            view.track.prepend(before);view.track.append(after);
          }
        }
        view.width=width;view.positions=measure(view);
        view.scrollable=view.count>shown;
        view.ready=true;jump(view,view.scrollable?view.buffer+logical:0);
      }
      sync(view);schedule();
    }
    function go(view,n){
      if(!view.count||!view.scrollable)return;
      if(!view.ready)prepare(view);
      jump(view,view.buffer+mod(n,view.count),motion.matches?'instant':'smooth');
    }
    function step(view,dir){
      if(!view||!view.ready||!view.scrollable)return;
      settle(view);
      const positions=offsets(view);
      if(!positions.length)return;
      if(!view.buffer){go(view,index(view,positions)+dir);return;}
      jump(view,physicalIndex(view,positions)+dir,motion.matches?'instant':'smooth');
    }
    function sync(view){
      if(view.panel.hidden||!view.track.clientWidth||!view.ready)return;
      const positions=offsets(view),count=view.count,selected=index(view,positions);
      view.logical=selected;
      if(view.dots.childElementCount!==count){
        view.dots.replaceChildren();
        for(let i=0;i<count;i++){
          const b=el('button','vmg-home-carousel-dot');b.type='button';b.setAttribute('aria-label','Go to product '+(i+1));
          b.onclick=()=>{pauseBriefly();go(view,i);};view.dots.append(b);
        }
      }
      Array.from(view.dots.children).forEach((b,i)=>{if(i===selected)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});
      view.prev.disabled=view.next.disabled=!view.scrollable;
      view.dots.parentElement.hidden=!view.scrollable;
    }
    function build(panel,entries){
      const shell=el('div','vmg-home-carousel'),track=el('div','vmg-home-carousel-track'),controls=el('div','vmg-home-carousel-controls'),dots=el('div','vmg-home-carousel-dots');
      const prev=el('button','vmg-home-carousel-arrow vmg-home-carousel-prev','‹'),next=el('button','vmg-home-carousel-arrow vmg-home-carousel-next','›'),play=el('button','vmg-home-carousel-play',paused?'Play':'Pause');
      prev.type=next.type=play.type='button';if(panel===pp)play.classList.add('vmg-industries-auto');prev.setAttribute('aria-label','Previous product');next.setAttribute('aria-label','Next product');play.setAttribute('aria-label',paused?'Play automatic sliding':'Pause automatic sliding');
      track.tabIndex=0;track.setAttribute('aria-label',panel===cp?'Material categories carousel':'Industries carousel');
      const count=entries.length;
      function makeTile(entry,isBuffer){
        const tile=card(...entry);
        if(isBuffer){
          tile.dataset.loopBuffer='true';tile.setAttribute('aria-hidden','true');
          tile.querySelector('a').tabIndex=-1;
          tile.addEventListener('mousedown',e=>e.preventDefault());
        }
        return tile;
      }
      entries.forEach(entry=>track.append(makeTile(entry,false)));
      controls.append(dots,play);shell.append(track,prev,next,controls);panel.replaceChildren(shell);panel.classList.add('vmg-home-carousel-panel');
      const view={panel,track,dots,prev,next,play,count,entries,makeTile,buffer:0,positions:[],logical:0,width:0,ready:false,scrollable:false,dragging:false};views.set(panel,view);
      prev.onclick=()=>{pauseBriefly();step(view,-1);};next.onclick=()=>{pauseBriefly();step(view,1);};
      play.onclick=()=>{paused=!paused;for(const v of views.values()){v.play.textContent=paused?'Play':'Pause';v.play.setAttribute('aria-label',paused?'Play automatic sliding':'Pause automatic sliding');}schedule();};
      track.addEventListener('pointerdown',()=>{view.dragging=true;pauseBriefly();},{passive:true});
      function release(){if(view.dragging){view.dragging=false;pauseBriefly();}}
      window.addEventListener('pointerup',release,{passive:true});
      window.addEventListener('pointercancel',release,{passive:true});
      track.addEventListener('wheel',pauseBriefly,{passive:true});
      let scrollFrame=0,settleTimer=0;
      track.addEventListener('scroll',()=>{
        if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;sync(view);});
        clearTimeout(settleTimer);settleTimer=setTimeout(()=>settle(view),160);
      },{passive:true});
      track.addEventListener('scrollend',()=>{clearTimeout(settleTimer);settle(view);},{passive:true});
      track.addEventListener('keydown',e=>{if(e.target!==track||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();pauseBriefly();if(e.key==='Home')go(view,0);else if(e.key==='End')go(view,view.count-1);else step(view,e.key==='ArrowRight'?1:-1);});
      if('ResizeObserver'in window)new ResizeObserver(()=>prepare(view)).observe(track);
      prepare(view);return view;
    }
    function load(){
      if(loading)return loading;
      loading=catalogue().then(data=>{
        products=data;
        build(cp,products.map(p=>[p,null]));
        const industries=core.industryList?.()||[];
        build(pp,industries.map(industry=>[null,null,industry]));schedule();
      }).catch(()=>{loading=null;const retry=el('button','vmg-home-carousel-retry','Retry loading catalogue');retry.type='button';retry.onclick=()=>{retry.remove();load();};active.append(retry);});
      return loading;
    }
    function select(isPop,remember=true){
      active=isPop?pp:cp;cats.setAttribute('aria-selected',String(!isPop));pop.setAttribute('aria-selected',String(isPop));
      cats.tabIndex=isPop?-1:0;pop.tabIndex=isPop?0:-1;cp.hidden=isPop;pp.hidden=mobile.matches&&host?false:!isPop;
      if(remember){desktopIndustry=isPop;try{sessionStorage.setItem('vmg-home-product-tab',isPop?'industries':'categories');}catch(_){}}
      if(products){requestAnimationFrame(()=>prepare(views.get(active)));schedule();}else load();
    }
    cats.onclick=()=>select(false);pop.onclick=()=>select(true);
    [cats,pop].forEach(b=>b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?false:e.key==='End'?true:b===cats;select(next);(next?pop:cats).focus();}));
    section.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&e.target.closest('.vmg-home-carousel-track .home-product-tile')){hovered=true;stop();}});
    section.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&hovered&&!e.relatedTarget?.closest?.('.vmg-home-carousel-track .home-product-tile')){hovered=false;schedule();}});
    section.addEventListener('focusin',()=>{focusInside=!!section.querySelector(':focus-visible');if(focusInside)stop();else schedule();});
    section.addEventListener('focusout',e=>{if(!section.contains(e.relatedTarget)){focusInside=false;schedule();}});
    document.addEventListener('visibilitychange',schedule);motion.addEventListener?.('change',schedule);
    if('IntersectionObserver'in window){const states=new Map();const observer=new IntersectionObserver(entries=>{entries.forEach(e=>states.set(e.target,e.isIntersecting&&e.intersectionRatio>=.25));visible=!!states.get(section)||(mobile.matches&&!!states.get(industrySection));schedule();},{threshold:[0,.25]});observer.observe(section);if(industrySection)observer.observe(industrySection);}else visible=true;
    // Keep static content usable until the canonical catalogue resolves.
    try{desktopIndustry=sessionStorage.getItem('vmg-home-product-tab')==='industries';}catch(_){} layout();if(!host)select(desktopIndustry);
  }
  function highlight(node,value,query){core.highlight(node,value,query);}
  var quick=['Silica Sand','China Clay','UBC','6063','HMS 1 & 2','Copper Berry','304 Solids','316 Solids','ZORBA','ZURIK'];
  var urls={
    aluminum:'/products/aluminium/',
    'auto-scrap':'/products/auto-scrap/',
    brass:'/products/brass/',copper:'/products/copper/',
    'copper-bearing':'/products/copper-bearing/',
    ferrous:'/products/ferrous/',lead:'/products/lead/',
    'shredder-scrap':'/products/shredder-scrap/',
    'stainless-steel':'/products/stainless-steel/',zinc:'/products/zinc/','silica-sand':'/products/minerals/silica-sand/','china-clay':'/products/minerals/china-clay/','quartz':'/products/minerals/quartz/','ball-clay':'/products/minerals/ball-clay/','m-sand':'/products/minerals/m-sand/'
  };
  function label(p){return p.slug==='aluminum'?'Aluminium':p.name.toLowerCase().replace(/\b\w/g,function(c){return c.toUpperCase();});}
  function el(tag,className,textValue){
    var node=document.createElement(tag);
    if(className)node.className=className;
    if(textValue!==undefined)node.textContent=textValue;
    return node;
  }
  function urlFor(p,sub){
    var url=p.url||urls[p.slug]||'/products/';
    return sub?core.materialURL(p,sub):url;
  }
  function makeLink(item,kind){
    var a=el('a','vmg-mobile-search-result');
    a.href=item.href;
    var img=item.img?el('img'):null;
    if(img){
      img.src=item.img;img.alt='';img.loading='lazy';img.decoding='async';
      img.addEventListener('error',function(){
        var fallback=el('span','vmg-mobile-search-fallback','▦');
        fallback.setAttribute('aria-hidden','true');
        if(img.parentNode)img.replaceWith(fallback);
      },{once:true});
      a.appendChild(img);
    }else{
      var fallback=el('span','vmg-mobile-search-fallback','▦');
      fallback.setAttribute('aria-hidden','true');a.appendChild(fallback);
    }
    var copy=el('span','vmg-mobile-search-resultcopy');
    var name=el('strong');highlight(name,item.title,item.query);copy.appendChild(name);
    var meta=el('small');highlight(meta,item.meta,item.query);copy.appendChild(meta);
    var arrow=el('span','vmg-mobile-search-arrow','→');arrow.setAttribute('aria-hidden','true');
    a.append(copy,arrow);
    return a;
  }
  function init(){
    homeTabs();
    var row=document.querySelector('.site-header.vmg-econship-header .vmg-nav-brand-row');
    var hamburger=row&&row.querySelector('.nav-toggle');
    if(!row||!hamburger||row.dataset.vmgSearchReady==='true')return;
    row.dataset.vmgSearchReady='true';
    var button=document.querySelector('.vmg-global-search-trigger[data-vmg-static-search]')||el('button','vmg-mobile-search-trigger');
    button.type='button';button.setAttribute('aria-label','Search VMG materials and guides');
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-controls','vmg-mobile-search-dialog');
    button.setAttribute('aria-expanded','false');
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.7" cy="10.7" r="6.5"/><path d="m16 16 5 5"/></svg>';
    var header=row.closest('.site-header'),nav=header.querySelector('.site-nav'),navList=nav&&nav.querySelector('ul');
    button.classList.add('vmg-global-search-trigger');
    button.appendChild(el('span','vmg-global-search-example','Search materials, grades, trade codes…'));button.appendChild(el('span','vmg-global-search-label','Search'));document.querySelectorAll('[data-vmg-static-search]').forEach(function(n){if(n!==button)n.remove();});
    var dock=header.querySelector('.vmg-global-search-dock')||el('div','vmg-global-search-dock'),desktopSlot=navList&&navList.querySelector('.vmg-global-search-slot')||el('li','vmg-global-search-slot'),hero=document.querySelector('.home-hero'),heroSlot=null;
    if(!dock.isConnected)header.appendChild(dock);if(navList&&!desktopSlot.isConnected)navList.appendChild(desktopSlot);
    if(hero){heroSlot=hero.querySelector('.vmg-hero-fixed .vmg-hero-search-slot');if(!heroSlot){hero.querySelectorAll('.overlay-ctas').forEach(function(cta){var slot=el('div','vmg-hero-search-slot');cta.before(slot);});heroSlot=hero.querySelector('.carousel-slide.active .vmg-hero-search-slot');}}
    var currentSlot=button.parentNode&&[dock,desktopSlot].includes(button.parentNode)?button.parentNode:null;
    function place(){var mobile=window.innerWidth<992,threshold=mobile?64:((nav&&nav.getBoundingClientRect().height)||55);if(hero)heroSlot=hero.querySelector('.vmg-hero-fixed .vmg-hero-search-slot')||hero.querySelector('.carousel-slide.active .vmg-hero-search-slot')||heroSlot;var heroVisible=heroSlot&&heroSlot.getBoundingClientRect().bottom>threshold;var target=heroVisible?heroSlot:(mobile?dock:(navList?desktopSlot:dock));if(target!==currentSlot){target.appendChild(button);if(opened&&!mobile){var focused=document.activeElement===input;target.appendChild(field);if(focused)input.focus({preventScroll:true});}currentSlot=target;}header.classList.toggle('vmg-search-docked',target===dock);header.classList.toggle('vmg-search-in-nav',target===desktopSlot);document.body.classList.toggle('vmg-search-mobile-offset',mobile&&!hero);if(opened&& !mobile)positionDialog();}
    var placeFrame=0;function schedulePlace(){if(!placeFrame)placeFrame=requestAnimationFrame(function(){placeFrame=0;place();});}place();window.addEventListener('scroll',schedulePlace,{passive:true});window.addEventListener('resize',schedulePlace,{passive:true});if(hero)new MutationObserver(schedulePlace).observe(hero,{subtree:true,attributes:true,attributeFilter:['class']});
    var example=button.querySelector('.vmg-global-search-example'),triggerPrompt,overlayPrompt;
    function syncPrompt(){triggerPrompt?.sync();overlayPrompt?.sync();}
    var dialog=el('div','vmg-mobile-search-dialog');
    dialog.id='vmg-mobile-search-dialog';
    dialog.setAttribute('role','dialog');
    dialog.setAttribute('aria-modal','true');
    dialog.setAttribute('aria-labelledby','vmg-mobile-search-title');
    dialog.hidden=true;
    var head=el('div','vmg-mobile-search-head');
    var titleRow=el('div','vmg-mobile-search-topline');
    var title=el('strong',null,'Search VMG');title.id='vmg-mobile-search-title';
    var closeButton=el('button','vmg-mobile-search-close');
    closeButton.type='button';closeButton.setAttribute('aria-label','Close search');
    closeButton.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5 19 19M19 5 5 19"/></svg>';
    titleRow.append(title,closeButton);
    var field=el('div','vmg-mobile-search-field');
    field.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.2"/><path d="m15 15 5 5"/></svg>';
    var input=el('input','vmg-mobile-search-input');
    input.type='search';input.autocomplete='off';input.autocorrect='off';input.spellcheck=false;
    input.placeholder='';input.enterKeyHint='search';
    input.setAttribute('aria-label','Search materials, grades, and guides');
    input.setAttribute('aria-controls','vmg-mobile-search-results');
    var clearButton=el('button','vmg-mobile-search-clear','×');clearButton.type='button';
    clearButton.setAttribute('aria-label','Clear search');clearButton.hidden=true;
    var inputWrap=el('div','vmg-search-input-wrap');
    var promptRoot=el('span','vmg-search-input-prompt');promptRoot.setAttribute('aria-hidden','true');
    var submitButton=el('button','vmg-search-submit','Search');submitButton.type='button';submitButton.addEventListener('click',function(){if(input.value.trim()||directoryInput)submitSearch();else input.focus();});
    inputWrap.append(input,promptRoot);field.append(inputWrap,clearButton,submitButton);
    head.append(titleRow,field);
    var body=el('div','vmg-mobile-search-body');
    body.id='vmg-mobile-search-results';
    body.setAttribute('role','region');
    body.setAttribute('aria-label','Search suggestions and results');
    var status=el('p','vmg-mobile-search-summary');
    status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    status.setAttribute('aria-atomic','true');
    dialog.append(head,body);
    document.body.appendChild(dialog);
    var opened=false,snapshot=[],lastFocus=null,restoreScroll=0,pushed=false;
    var directoryInput=document.getElementById('product-search');
    triggerPrompt=core.prompt(example,()=>({query:directoryQuery(),paused:opened||document.activeElement===button,hide:false,division:'all'}));
    overlayPrompt=core.prompt(promptRoot,()=>({hide:!opened||!!input.value||document.activeElement===input,division:'all'}));
    input.addEventListener('focus',syncPrompt);input.addEventListener('blur',syncPrompt);
    function directoryQuery(){return directoryInput?directoryInput.value.trim():'';}
    function syncDirectory(value,writeUrl){
      if(!directoryInput)return;
      value=String(value||'').slice(0,120);
      directoryInput.value=value;
      directoryInput.dispatchEvent(new Event('input',{bubbles:true}));
      if(writeUrl){var url=new URL(location.href);if(value.trim())url.searchParams.set('q',value.trim());else url.searchParams.delete('q');history.replaceState(history.state,'',url);}
      syncPrompt();
    }
    function submitSearch(){
      var q=input.value.trim().slice(0,120);
      if(directoryInput){
        if(pushed){var state=Object.assign({},history.state);delete state.vmgSearchOverlay;history.replaceState(state,'',location.href);}
        close(true);syncDirectory(q,true);
        var target=document.getElementById('vmg-results-title')||document.getElementById('main-products-grid');
        if(target&&q){var section=document.querySelector('.vmg-products-directory');if(section)section.scrollIntoView({block:'start',behavior:'auto'});}
      }else if(q){location.assign('/products/?q='+encodeURIComponent(q));}
    }
    document.addEventListener('vmg:directory-query-reset',function(){if(!directoryInput)return;input.value='';syncDirectory('',true);if(opened)render();});
    document.addEventListener('vmg:directory-browse',function(){if(!opened)open();input.value='';render();});
    var products=null,error=null,activeTab='products',limit=20;
    function setBody(){
      snapshot=[];
      Array.from(document.body.children).forEach(function(node){
        if(node===dialog||node.tagName==='SCRIPT'||node.tagName==='STYLE')return;
        snapshot.push([node,node.inert]);
        node.inert=true;
      });
      restoreScroll=window.scrollY||0;
      document.body.classList.add('vmg-mobile-search-open');
    }
    function restoreBody(){
      snapshot.forEach(function(pair){pair[0].inert=pair[1];});
      snapshot=[];
      document.body.classList.remove('vmg-mobile-search-open');
    }
    function close(fromHistory){
      if(!opened)return;
      opened=false;document.body.classList.remove('vmg-global-search-open');
      dialog.hidden=true;
      dialog.style.removeProperty('visibility');
      head.appendChild(field);
      button.classList.remove('vmg-trigger-replaced');
      dialog.setAttribute('aria-hidden','true');
      button.setAttribute('aria-expanded','false');
      restoreBody();
      syncPrompt();
      if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true});
      if(!fromHistory&&pushed&&history.state&&history.state.vmgSearchOverlay===true){
        pushed=false;history.back();
      }else pushed=false;
    }
    function positionDialog(){
      if(!opened||window.innerWidth<992)return;
      var anchor=field.parentNode===head?button:field,rect=anchor.getBoundingClientRect();
      var viewportHeight=window.innerHeight,w=rect.width;
      var left=rect.left;
      dialog.style.setProperty('--vmg-search-width',w+'px');
      var top=Math.max(0,rect.bottom+6),available=Math.max(0,viewportHeight-top-12);
      dialog.style.setProperty('--vmg-search-top',Math.round(top)+'px');
      dialog.style.setProperty('--vmg-search-left',left+'px');
      dialog.style.setProperty('--vmg-search-height',Math.floor(Math.min(560,available))+'px');
      dialog.style.visibility=available<44?'hidden':'visible';
    }
    function open(){
      if(opened){close(false);return;}
      if(document.querySelector('.opening-popup-overlay'))return;
      var nav=document.getElementById('site-nav');
      if(nav&&nav.classList.contains('open'))hamburger.click();
      var feedback=document.querySelector('.vmg-feedback-drawer[aria-hidden="false"] .vmg-feedback-close');
      if(feedback)feedback.click();
      lastFocus=document.activeElement;
      opened=true;document.body.classList.add('vmg-global-search-open');if(window.innerWidth<992)setBody();
      dialog.hidden=false;dialog.setAttribute('aria-hidden','false');
      var desktop=window.innerWidth>=992;
      dialog.setAttribute('aria-modal',String(!desktop));
      if(desktop){currentSlot.appendChild(field);button.classList.add('vmg-trigger-replaced');positionDialog();var shortage=260-(window.innerHeight-field.getBoundingClientRect().bottom-18);if(shortage>0&&currentSlot===heroSlot){window.scrollBy({top:shortage,behavior:'instant'});schedulePlace();}}
      button.setAttribute('aria-expanded','true');
      input.value=directoryQuery();syncPrompt();activeTab='products';limit=20;render();
      requestAnimationFrame(function(){if(opened)input.focus({preventScroll:true});});
      if(window.innerWidth<992)try{
        var previous=history.state&&typeof history.state==='object'?history.state:{};
        history.pushState(Object.assign({},previous,{vmgSearchOverlay:true}),'',location.href);
        pushed=true;
      }catch(_){pushed=false;}
      if(!products)load();
    }
    function group(heading,count){
      var wrap=el('section','vmg-mobile-search-result-group');
      var h=el('h3','vmg-mobile-search-result-heading',heading);
      h.appendChild(el('small',null,String(count)));
      wrap.appendChild(h);return wrap;
    }
    function landing(){
      var block=el('section','vmg-mobile-search-block');block.appendChild(el('h3','vmg-search-section-title','Popular Products'));block.appendChild(popularRow(products));body.appendChild(block);
      var categories=el('section','vmg-mobile-search-block'),heading=el('h3','vmg-search-section-title','Browse Material Categories');heading.appendChild(el('small',null,products.length+' categories'));categories.appendChild(heading);
      products.forEach(function(p){var a=el('a','vmg-search-browse-row');a.href=urlFor(p);a.append(el('strong',null,label(p)),el('small',null,p.subproducts.length+' materials'),el('span',null,'→'));categories.appendChild(a);});body.appendChild(categories);
    }
    function render(){
      if(!opened)return;
      body.replaceChildren();
      var query=input.value.trim();
      syncPrompt();
      clearButton.classList.toggle('is-visible',!!query);
      clearButton.hidden=!query;
      if(error){
        body.appendChild(el('p','vmg-mobile-search-error','Material search could not load. Check your connection and retry.'));
        var retry=el('button','vmg-mobile-search-retry','Retry search');
        retry.type='button';retry.addEventListener('click',load);
        body.appendChild(retry);
        return;
      }
      if(!products){
        body.appendChild(el('p','vmg-mobile-search-summary','Loading VMG material catalogue…'));
        return;
      }
      if(!query){landing();return;}
      var matchedCats=products.map(function(p,i){return {p:p,i:i,r:core.categoryRank(p,query)};})
        .filter(function(x){return Number.isFinite(x.r);})
        .sort(function(a,b){return a.r-b.r||a.i-b.i;});
      var matches=[],index=0;
      products.forEach(function(p){
        p.subproducts.forEach(function(sub){
          var r=core.materialRank(p,sub,query);
          if(Number.isFinite(r))matches.push({p:p,sub:sub,r:r,i:index});
          index++;
        });
      });
      matches.sort(function(a,b){return a.r-b.r||a.i-b.i;});
      var relevantGuides=guides.filter(function(g){return Number.isFinite(rank(g.name+' '+g.keywords,query));});
      var total=matchedCats.length+matches.length+relevantGuides.length;
      status.textContent=matchedCats.length+' categories · '+matches.length+' materials · '+relevantGuides.length+' guides';
      body.appendChild(status);
      if(!total){
        function reset(value){input.value=value;activeTab='products';limit=20;if(directoryInput)syncDirectory(value,window.innerWidth>=992);render();input.focus();}
        function dismiss(){if(pushed){var state=Object.assign({},history.state);delete state.vmgSearchOverlay;history.replaceState(state,'',location.href);}close(true);}
        body.append(core.recovery({browse:()=>{dismiss();location.assign('/products/?view=catalogue');},clear:()=>reset(''),ask:()=>{dismiss();core.ask(query);},suggestion:core.suggest(products,query),onSuggestion:reset}));
        return;
      }else{
        var tabs=el('div','vmg-global-result-tabs');tabs.setAttribute('role','tablist');
        [['products','Products ('+matches.length+')'],['categories','Categories ('+matchedCats.length+')']].forEach(function(t){var b=el('button',null,t[1]);b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(activeTab===t[0]));b.onclick=function(){activeTab=t[0];limit=20;render();};b.onkeydown=function(e){if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();activeTab=e.key==='Home'?'products':e.key==='End'?'categories':activeTab==='products'?'categories':'products';render();body.querySelector('[role=tab][aria-selected=true]').focus();}};tabs.appendChild(b);});body.appendChild(tabs);
        var rows=activeTab==='products'?matches:matchedCats;
        rows.slice(0,limit).forEach(function(x){body.appendChild(makeLink(activeTab==='products'?{title:x.sub.name,meta:label(x.p),img:x.sub.image,href:urlFor(x.p,x.sub),query:query}:{title:label(x.p),meta:x.p.subproducts.length+' materials',img:x.p.icon,href:urlFor(x.p),query:query}));});
        if(!rows.length)body.appendChild(el('p','vmg-mobile-search-summary','No matches in this tab. Try the other tab.'));
        if(rows.length>limit){var more=el('button','vmg-mobile-search-more','Show more results');more.type='button';more.onclick=function(){limit+=20;render();};body.appendChild(more);}
        if(relevantGuides.length){var res=group('Knowledge Guides',relevantGuides.length);relevantGuides.forEach(function(g){res.appendChild(makeLink({title:g.name,meta:'VMG Resources',href:g.href,query:query}));});body.appendChild(res);}
      }
      var viewAll=el('button','vmg-mobile-search-more vmg-search-view-all','View All Results →');viewAll.type='button';viewAll.onclick=submitSearch;body.appendChild(viewAll);
      landing();
    }
    function load(){
      error=null;
      if(opened)render();
      catalogue().then(function(data){products=data;if(opened)render();})
        .catch(function(e){error=e;if(opened)render();});
    }
    new MutationObserver(function(){if(opened&&document.querySelector('.opening-popup-overlay'))close(false);}).observe(document.body,{childList:true});
    dialog.addEventListener('click',function(event){var a=event.target.closest('a[href]');if(!a||!opened||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;var u=new URL(a.href,location.href);if(u.origin===location.origin&&u.pathname===location.pathname&&u.search===location.search){if(pushed){var state=Object.assign({},history.state);delete state.vmgSearchOverlay;history.replaceState(state,'',location.href);}close(true);}});
    button.addEventListener('click',open);
    closeButton.addEventListener('click',function(){close(false);});
    clearButton.addEventListener('click',function(){input.value='';if(directoryInput)syncDirectory('',window.innerWidth>=992);render();input.focus();});
    input.addEventListener('input',function(){activeTab='products';limit=20;if(directoryInput&&window.innerWidth>=992)syncDirectory(input.value,true);render();});
    document.addEventListener('keydown',function(event){
      if(!opened||(!dialog.contains(event.target)&&!field.contains(event.target)))return;
      if(event.key==='Escape'){
        event.preventDefault();event.stopPropagation();close(false);return;
      }
      if(event.key==='Enter'&&event.target===input){event.preventDefault();if(input.value.trim()||directoryInput)submitSearch();return;}
      if(event.key==='ArrowDown'&&event.target===input){var firstLink=body.querySelector('.vmg-mobile-search-result,.vmg-popular-item');if(firstLink){event.preventDefault();firstLink.focus();}return;}
      if(event.key!=='Tab'||window.innerWidth>=992)return;
      var focusable=Array.from(dialog.querySelectorAll('button:not([hidden]):not([disabled]), a[href], input:not([disabled])'))
        .filter(function(node){return node.getClientRects().length>0;});
      if(!focusable.length)return;
      var first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    });
    window.addEventListener('popstate',function(){if(opened)close(true);if(directoryInput)syncDirectory(new URLSearchParams(location.search).get('q')||'',false);});
    syncPrompt();
    var wasMobile=window.innerWidth<992;window.addEventListener('resize',function(){var mobile=window.innerWidth<992;if(opened&&mobile!==wasMobile)close(false);else if(opened&&!mobile)positionDialog();wasMobile=mobile;},{passive:true});
    document.addEventListener('click',function(event){
      if(!opened)return;
      if(event.target.closest('.nav-toggle')||(window.innerWidth>=992&&!dialog.contains(event.target)&&!button.contains(event.target)&&!field.contains(event.target)))close(false);
    },true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
