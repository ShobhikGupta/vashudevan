(function(){
  'use strict';

  var LOGOS={
    mrai:'/assets/img/footer-logos/mrai.png',
    bir:'/assets/img/footer-logos/bir.png',
    recycleinme:'/assets/img/footer-logos/recycleinme.png',
    duns:'/assets/img/footer-logos/duns.png',
    iec:'/assets/img/footer-logos/iec.png',
    gst:'/assets/img/footer-logos/gst.png',
    msme:'/assets/img/footer-logos/msme.png'
  };

  var socials=[
    ['WhatsApp','https://wa.me/919879208178','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.56 2 2.1 6.42 2.1 11.86c0 1.74.46 3.43 1.34 4.92L2 22l5.39-1.41a9.98 9.98 0 0 0 4.65 1.18h.01c5.48 0 9.94-4.42 9.94-9.86C22 6.42 17.53 2 12.04 2Zm0 17.98h-.01a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.2.84.86-3.1-.2-.32a8.05 8.05 0 0 1-1.26-4.22c0-4.46 3.71-8.08 8.28-8.08 4.57 0 8.29 3.62 8.29 8.08 0 4.46-3.72 8.12-8.29 8.12Z"/></svg>'],
    ['Facebook','https://www.facebook.com/profile.php?id=61577681908111','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 22v-9h3l.45-3.5H13.5V7.25c0-1.01.28-1.7 1.73-1.7H17V2.42c-.31-.04-1.37-.13-2.61-.13-2.58 0-4.35 1.58-4.35 4.48V9.5H7.12V13h2.92v9h3.46Z"/></svg>'],
    ['LinkedIn','https://www.linkedin.com/company/109161337/','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5.4 7.9H2.2V22h3.2V7.9ZM3.8 2A1.9 1.9 0 1 0 3.8 5.8 1.9 1.9 0 0 0 3.8 2ZM22 13.9c0-4.25-2.27-6.23-5.3-6.23-2.45 0-3.54 1.34-4.15 2.28V7.9H9.36V22h3.19v-6.98c0-1.84.35-3.62 2.63-3.62 2.25 0 2.28 2.1 2.28 3.74V22H22v-8.1Z"/></svg>'],
    ['Instagram','https://www.instagram.com/vashudevan_metglobal_llp/','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm0 2A3.8 3.8 0 0 0 4 7.8v8.4A3.8 3.8 0 0 0 7.8 20h8.4a3.8 3.8 0 0 0 3.8-3.8V7.8A3.8 3.8 0 0 0 16.2 4H7.8Zm8.7 1.5a1.35 1.35 0 1 1 0 2.7 1.35 1.35 0 0 1 0-2.7ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/></svg>']
  ];

  function trustCard(key,title,detail,href){
    var tag=href?'a':'div';
    var attrs=href?' href="'+href+'" target="_blank" rel="noopener noreferrer" aria-label="Verify '+title+' externally"':'';
    var external=href?'<span class="vmg-footer-external">Verify externally ↗</span>':'';
    return '<'+tag+' class="vmg-footer-trust-card" data-logo-key="'+key+'"'+attrs+'><div class="vmg-footer-trust-logo"><img src="'+LOGOS[key]+'" alt="'+title+' logo" loading="lazy"></div><div class="vmg-footer-trust-copy"><strong>'+title+'</strong>'+(detail?'<span>'+detail+'</span>':'')+external+'</div></'+tag+'>';
  }

  function socialMarkup(){
    return socials.map(function(s){return '<a href="'+s[1]+'" target="_blank" rel="noopener noreferrer" aria-label="'+s[0]+'">'+s[2]+'</a>';}).join('');
  }

  function createFooter(){
    var footer=document.createElement('footer');
    footer.className='site-footer vmg-global-footer';
    footer.innerHTML='\
      <div class="vmg-footer-trust-zone">\
        <div class="vmg-footer-wrap">\
          <h2 class="vmg-footer-section-title">Proud Member Of</h2>\
          <div class="vmg-footer-member-grid">\
            '+trustCard('mrai','MRAI','Member')+trustCard('bir','BIR','Member')+trustCard('recycleinme','RecycleInMe','Premium Member')+'\
          </div>\
          <h2 class="vmg-footer-section-title vmg-footer-verified-title">Verified &amp; Registered</h2>\
          <div class="vmg-footer-verify-grid">\
            '+trustCard('duns','D-U-N-S','861572919','https://www.dnb.com/business-directory/company-profiles.vashudevan_metglobal_llp.136a46a739ed77d5feca2ac7ba44975f.html')+trustCard('iec','IEC','IEC Registered')+trustCard('gst','GST','GSTIN 24AARFV7153Q1Z7')+trustCard('msme','MSME','MSME Registered')+'\
          </div>\
        </div>\
      </div>\
      <div class="vmg-footer-main">\
        <div class="vmg-footer-wrap vmg-footer-main-inner">\
          <ul class="vmg-footer-mini-links" aria-label="Footer links">\
            <li><a href="/resources/#faq">FAQ</a></li>\
            <li><button type="button" data-vmg-legal-pending="Privacy Policy">Privacy Policy</button></li>\
            <li><button type="button" data-vmg-legal-pending="Terms &amp; Conditions">Terms &amp; Conditions</button></li>\
            <li><a href="/Vashudevan-MetGlobal-Brochure.pdf" target="_blank" rel="noopener">Company Profile</a></li>\
            <li><a href="/contact-us/">Contact Us</a></li>\
          </ul>\
          <div class="vmg-footer-subscribe-row">\
            <div class="vmg-footer-subscribe-copy"><strong>VMG Trade Updates</strong><span>Occasional recyclable-metal market updates.</span></div>\
            <form class="vmg-footer-subscribe-form" data-vmg-subscribe-form novalidate><div class="vmg-footer-subscribe-controls"><input class="vmg-footer-subscribe-input" type="email" name="email" autocomplete="email" placeholder="Business email address" aria-label="Business email address" aria-describedby="vmg-footer-subscribe-status" aria-invalid="false" required><button class="vmg-footer-subscribe-button" type="submit">Subscribe</button></div><p class="vmg-footer-subscribe-status" id="vmg-footer-subscribe-status" role="status" aria-live="polite"></p></form>\
          </div>\
          <div class="vmg-footer-bottom">\
            <a class="vmg-footer-brand-lockup" href="/"><strong>Vashudevan MetGlobal LLP</strong></a>\
            <span class="vmg-footer-copyright">© 2026 Vashudevan MetGlobal LLP. All rights reserved.</span>\
            <div class="vmg-footer-socials">'+socialMarkup()+'</div>\
          </div>\
        </div>\
      </div>';
    return footer;
  }

  function ensureToast(){
    var toast=document.querySelector('.vmg-footer-legal-toast');
    if(toast)return toast;
    toast=document.createElement('div');
    toast.className='vmg-footer-legal-toast';
    toast.setAttribute('role','status');
    toast.setAttribute('aria-live','polite');
    document.body.appendChild(toast);
    return toast;
  }

  function bindLegalPending(footer){
    var toast=ensureToast();
    var timer=null;
    footer.querySelectorAll('[data-vmg-legal-pending]').forEach(function(btn){
      btn.addEventListener('click',function(){
        toast.textContent=btn.getAttribute('data-vmg-legal-pending')+' page is being prepared and will be linked here.';
        toast.classList.add('is-visible');
        clearTimeout(timer);
        timer=setTimeout(function(){toast.classList.remove('is-visible');},2800);
      });
    });
  }

  function bindSubscribe(footer){
    var form=footer.querySelector('[data-vmg-subscribe-form]');
    if(!form)return;
    var input=form.querySelector('.vmg-footer-subscribe-input');
    var button=form.querySelector('.vmg-footer-subscribe-button');
    var status=form.querySelector('.vmg-footer-subscribe-status');
    var submitting=false;

    function clearStatus(){
      status.textContent='';
      status.className='vmg-footer-subscribe-status';
      input.setAttribute('aria-invalid','false');
    }

    input.addEventListener('input',clearStatus);

    form.addEventListener('submit',function(event){
      event.preventDefault();
      if(submitting)return;
      clearStatus();
      var email=(input.value||'').trim();
      if(!email){
        status.textContent='Please enter your business email.';
        status.classList.add('is-error');
        input.setAttribute('aria-invalid','true');
        input.focus();
        return;
      }
      if(!input.checkValidity()){
        status.textContent='Please enter a valid business email.';
        status.classList.add('is-error');
        input.setAttribute('aria-invalid','true');
        input.focus();
        return;
      }

      var security=window.VMGFormSecurity;
      if(!security){
        status.textContent='Subscription is temporarily unavailable.';
        status.classList.add('is-error');
        return;
      }

      submitting=true;
      if(window.VMGSubmitState) window.VMGSubmitState.set(button,'loading');
      else { button.disabled=true; button.textContent='Sending…'; }
      status.textContent='Sending subscription request…';

      security.submit(form,{
        source:'trade-updates-subscription',type:'Trade Updates Subscription',
        email:email.toLowerCase(),'MAIL ID':email.toLowerCase(),
        page:window.location.href,submittedAt:new Date().toISOString()
      }).then(function(result){
          status.textContent=result.preview ? security.previewMessage : 'Thank you. Your subscription request was sent.';
          status.classList.add('is-success');
          if(window.VMGSubmitState) { window.VMGSubmitState.set(button,result.preview ? 'verified' : 'success'); window.VMGSubmitState.idleAfter(button,1300); }
          form.reset();
        })
        .catch(function(error){
          status.textContent=error.message || 'Could not send the request. Please try again.';
          status.classList.add('is-error');
          if(window.VMGSubmitState) window.VMGSubmitState.set(button,'error');
        })
        .finally(function(){
          submitting=false;
          if(!window.VMGSubmitState) { button.disabled=false; button.textContent='Subscribe'; }
        });
    });
  }

  // Extend the existing footer in place, including pages with static markup.
  function enhanceFooter(footer){
    var main=footer.querySelector('.vmg-footer-main');
    var bottom=footer.querySelector('.vmg-footer-bottom');
    if(!main || !bottom || footer.dataset.vmgFooterEnhanced==='true')return;
    footer.dataset.vmgFooterEnhanced='true';

    var wordmark=document.createElement('div');
    wordmark.className='vmg-footer-wordmark';
    wordmark.setAttribute('aria-hidden','true');
    wordmark.innerHTML='<div class="vmg-footer-emblem-wrap"><img class="vmg-footer-emblem" src="/assets/img/vmg-footer-emblem.webp" alt="" width="274" height="420" loading="lazy" decoding="async"></div><span class="vmg-footer-wordmark-full">VASHUDEVAN</span><span class="vmg-footer-wordmark-short">VMG</span>';
    bottom.parentNode.insertBefore(wordmark,bottom);
    // A pointer-following highlight only on precise pointing devices.
    wordmark.addEventListener('pointermove',function(event){
      if(event.pointerType!=='mouse' || !window.matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches)return;
      var text=wordmark.querySelector('.vmg-footer-wordmark-full');
      var rect=text.getBoundingClientRect();
      if(rect.width)text.style.setProperty('--vmg-wordmark-light',Math.max(0,Math.min(100,(event.clientX-rect.left)/rect.width*100))+'%');
      if(rect.height)text.style.setProperty('--vmg-wordmark-light-y',Math.max(0,Math.min(100,(event.clientY-rect.top)/rect.height*100))+'%');
    },{passive:true});
    // One gentle, non-blocking entrance on phones. Never hide the logo while waiting for JS.
    if(typeof IntersectionObserver==='function'){
      var reveal=new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            wordmark.classList.add('is-revealed');
            reveal.disconnect();
          }
        });
      },{threshold:.15});
      reveal.observe(wordmark);
    }

    var input=footer.querySelector('.vmg-footer-subscribe-input');
    if(input && !input.hasAttribute('aria-label'))input.setAttribute('aria-label','Business email address');

    // Use the same established page routes as the principal navigation.
    var links=[
      ['/','Home','<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'],
      ['/products/?view=catalogue','Products','<rect x="3" y="3" width="7" height="7" rx="1.25"/><rect x="14" y="3" width="7" height="7" rx="1.25"/><rect x="3" y="14" width="7" height="7" rx="1.25"/><rect x="14" y="14" width="7" height="7" rx="1.25"/>'],
      ['/market/','Market','<path d="M3 20h18M5 17v-5m5 5V9m5 8v-5m5 5V5M3 9l6-5 5 3 6-5m-4 0h4v4"/>'],
      ['/contact-us/','Enquire','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>']
    ];
    var nav=document.createElement('nav');
    nav.className='vmg-footer-shortcuts';
    nav.setAttribute('aria-label','Quick navigation');
    nav.setAttribute('aria-hidden','true');
    nav.setAttribute('inert','');
    var current=window.location.pathname.replace(/index\.html$/,'').replace(/\/+$/,'') || '/';
    links.forEach(function(item){
      var link=document.createElement('a');
      link.href=item[0];
      var route=item[0].split('?')[0].replace(/\/+$/,'') || '/';
      if(current===route || (route!=='/' && current.indexOf(route+'/')===0))link.setAttribute('aria-current','page');
      if(item[1]==='Products'){
        link.setAttribute('data-vmg-footer-product-menu','');
        link.setAttribute('aria-haspopup','dialog');
        link.setAttribute('aria-controls','vmg-c2-products-menu');
        link.setAttribute('aria-expanded','false');
      }
      if(item[1]==='Enquire')link.className='vmg-footer-shortcuts-enquire';
      link.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+item[2]+'</svg><span>'+item[1]+'</span>';
      nav.appendChild(link);
    });
    // A body-level fixed rail avoids inheriting footer transforms or clipping.
    document.body.appendChild(nav);
    footer.classList.add('vmg-footer-has-shortcuts');

    var mobile=window.matchMedia('(max-width: 991px)');
    var visible=false, frame=0, intersects=false;
    var observing=typeof IntersectionObserver==='function';
    var blockers=['menu-open','vmg-menu-page-lock','vmg-reveal-hold','vmg-desk-open','vmg-help-open','vmg-bot-scroll-lock','vmg-feedback-open','vmg-mobile-search-open','vmg-global-search-open','vmg-c2-drawer-open','vmg-c2-sheet-open','vmg-c2-quote-open'];
    function sync(){
      frame=0;
      if(!observing){
        var rect=main.getBoundingClientRect();
        intersects=rect.top<window.innerHeight && rect.bottom>0;
      }
      var active=document.activeElement;
      var editing=active && active.matches('input:not([type="button"]):not([type="submit"]), textarea, select, [contenteditable="true"]');
      var blocked=blockers.some(function(name){return document.body.classList.contains(name);}) || !!document.querySelector('.opening-popup-overlay, dialog[open]');
      // Reuse the actual header retreat and catalogue compact-header states.
      // A geometry fallback covers pages whose shared header is not initialized yet.
      var header=document.querySelector('.site-header.vmg-econship-header');
      var headerReady=header && header.dataset.vmgHeaderController==='footer-observer-v2';
      var retreated=headerReady
        ? document.body.classList.contains('vmg-header-retreated') ||
          (document.body.classList.contains('vmg-c2-compact-header') && header.classList.contains('vmg-search-docked'))
        : intersects;
      var next=mobile.matches && retreated && !blocked && !editing;
      if(next===visible)return;
      visible=next;
      if(!visible && nav.contains(active))active.blur();
      nav.toggleAttribute('inert',!visible);
      nav.setAttribute('aria-hidden',String(!visible));
      document.body.classList.toggle('vmg-footer-shortcuts-visible',visible);
    }
    function schedule(){if(!frame)frame=window.requestAnimationFrame(sync);}
    if(observing){
      var observer=new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.target===main)intersects=entry.isIntersecting;
        });
        schedule();
      },{rootMargin:'0px',threshold:0});
      observer.observe(main);
    }else window.addEventListener('scroll',schedule,{passive:true});
    if(mobile.addEventListener)mobile.addEventListener('change',schedule);
    else mobile.addListener(schedule);
    window.addEventListener('resize',schedule,{passive:true});
    window.addEventListener('pageshow',schedule);
    document.addEventListener('focusin',schedule);
    document.addEventListener('focusout',schedule);
    if(typeof MutationObserver==='function'){
      var stateObserver=new MutationObserver(schedule);
      stateObserver.observe(document.body,{attributes:true,attributeFilter:['class','style'],childList:true});
      var sharedHeader=document.querySelector('.site-header.vmg-econship-header');
      if(sharedHeader)stateObserver.observe(sharedHeader,{attributes:true,attributeFilter:['class','data-vmg-header-controller']});
    }
    schedule();
  }

  function init(){
    var existing=document.querySelector('footer.site-footer');
    if(existing && existing.getAttribute('data-vmg-static-footer') === 'true'){
      bindSubscribe(existing);
      enhanceFooter(existing);
      return;
    }
    var footer=createFooter();
    if(existing){existing.replaceWith(footer);}else{document.body.appendChild(footer);}
    document.querySelectorAll('footer.site-footer').forEach(function(node,index){if(index>0)node.remove();});
    bindLegalPending(footer);
    bindSubscribe(footer);
    enhanceFooter(footer);
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
