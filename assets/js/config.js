// VMG static-site client configuration. Header/footer markup is hardcoded in HTML.
(function () {
  window.AppConfig = window.AppConfig || {};
  window.AppConfig.googleScriptUrl = 'https://script.google.com/macros/s/AKfycbxsmNbhUkhWY3hEmYof4dGi7cOEYEbMDoBSFe3erSciipp-_-tI1RKuQ7P3ms9gyYYR/exec';
  window.AppConfig.contactEndpoint = window.AppConfig.contactEndpoint || '';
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
    analyticsScript.src = '/assets/js/analytics.js?v=20260822b';
    analyticsScript.defer = true;
    analyticsScript.setAttribute('data-vmg-analytics-script', 'true');
    document.head.appendChild(analyticsScript);
  }
})();

(function () {
  if (!document || !document.head) return;
  function loadStylesheet(href, marker) {
    if (document.querySelector('link[' + marker + ']')) return;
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
  loadStylesheet('/assets/css/vmg-header-desk.css?v=20261204b','data-vmg-header-desk-css');
  loadScript('/assets/js/vmg-header-desk.js?v=20261204b','data-vmg-header-desk-js');
  loadStylesheet('/assets/css/vmg-catalogue-v2.css?v=20261205-count-recovery', 'data-vmg-catalogue-v2-css');
  loadScript('/assets/js/vmg-catalogue-v2.js?v=20261205-count-recovery', 'data-vmg-catalogue-v2-js');
  loadStylesheet('/assets/css/vmg-market-polish.css?v=20260904b', 'data-vmg-market-polish');
  loadStylesheet('/assets/css/vmg-chatbot.css?v=20261010-shadow-scroll-lock', 'data-vmg-chatbot-styles');
  loadScript('/assets/js/skeleton-loader.js?v=20260904b', 'data-vmg-skeleton-loader-script');
  loadScript('/assets/js/vmg-feedback.js?v=20261204-menu', 'data-vmg-feedback-script');
  loadScript('/assets/js/vmg-help.js?v=20261204-nav-fix', 'data-vmg-help-script');
  loadScript('/assets/js/vmg-chatbot-controller.js?v=20261204-minerals', 'data-vmg-chatbot-controller-script');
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
      [/send buying requirement|buy scrap/i, 'buyer'],
      [/submit material offer|sell scrap/i, 'seller'],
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

      link.setAttribute('href', '/contact-us/?type=' + type + '#contact-form');
    });
  }

  function initVmgCustomSelect(nativeSelect) {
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
    function open() {
      root.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      var current = items()[activeIndex];
      if (current) current.scrollIntoView({ block: 'nearest' });
    }
    function close(focusButton) {
      root.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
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
      activeIndex = Math.max(0, Math.min(options.length - 1, nextIndex));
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
    list.addEventListener('keydown', function (event) {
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

  function initContactTypeSelect() {
    if ((window.location.pathname || '') !== '/contact-us/') return;
    var typeSelect = document.getElementById('type');
    if (!typeSelect) return;

    var typeOptions = [
      ['', 'Select enquiry type'], ['buyer', 'Buyer / Purchase Requirement'], ['seller', 'Supplier / Material Offer'],
      ['quotation', 'Bulk Quotation / Market Enquiry'], ['partnership', 'Business Partnership'],
      ['documentation', 'Documentation / Shipment Support'], ['callback', 'Call Back Request'],
      ['investor', 'Investor'], ['finance', 'Finance'], ['general', 'General Enquiry']
    ];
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
        header.classList.remove('vmg-tier2-pinned');
        spacer.style.height = '0px';
        header.style.removeProperty('--vmg-tier2-height');
        return false;
      }
      var pin = sentinel.getBoundingClientRect().top <= 0;
      var height = Math.max(1, Math.round(nav.getBoundingClientRect().height));
      header.style.setProperty('--vmg-tier2-height', height + 'px');
      spacer.style.height = pin ? height + 'px' : '0px';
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
      // Go To Top is controlled by vmg-help.js's hero sentinel.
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
      if (link.children.length || link.querySelector('.vmg-nav-roll-window')) return;
      var label = link.textContent.trim();
      if (!label) return;
      var viewport = document.createElement('span');
      viewport.className = 'vmg-nav-roll-window';
      var track = document.createElement('span');
      track.className = 'vmg-nav-roll-track';
      track.textContent = label;
      track.setAttribute('data-roll-label', label);
      viewport.appendChild(track);
      link.replaceChildren(viewport);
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
      img.src = '/assets/img/vmg-combined-logo.png';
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
 var style=document.createElement('link');style.rel='stylesheet';style.href='/assets/css/vmg-inset-mobile-nav.css?v=20261204k';document.head.appendChild(style);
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
  var phase='closed',fallback=0,frame=0;
  function state(next){phase=next;nav.dataset.vmgReveal=next;}
  function hold(on){
   header.classList.toggle('vmg-reveal-hold',on);
   document.body.classList.toggle('vmg-reveal-hold',on);
  }
  function measure(lock){
   if(!mq.matches)return;
   var r=brand.getBoundingClientRect(),t=toggle.getBoundingClientRect();
   var w=document.documentElement.clientWidth||innerWidth,h=innerHeight;
   if(r.bottom<=0||t.width<=0||w<=0||h<=0)return;
   var top=Math.ceil(r.bottom),x=t.left+t.width/2,y=t.top+t.height/2-top;
   var height=Math.max(0,h-top);
   var radius=Math.ceil(Math.hypot(Math.max(Math.abs(x),Math.abs(w-x)),Math.max(Math.abs(y),Math.abs(height-y)))+32);
   nav.style.setProperty('--vmg-menu-top',top+'px');
   nav.style.setProperty('--vmg-menu-origin-x',x+'px');
   nav.style.setProperty('--vmg-menu-origin-y',y+'px');
   nav.style.setProperty('--vmg-menu-radius',radius+'px');
   if(lock)nav.style.setProperty('--vmg-menu-locked-height',height+'px');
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
   if(phase==='opening'||phase==='closing'||frame)return;
   frame=requestAnimationFrame(function(){frame=0;if(phase==='open'||phase==='closed')measure(false);});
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
   fallback=setTimeout(finish,440);
  }
  nav.addEventListener('transitionend',function(e){
   if(e.target===nav&&e.propertyName==='clip-path'&&(phase==='opening'||phase==='closing'))finish();
  });
  // Hold the header before the legacy click handler changes scroll/header state.
  toggle.addEventListener('click',function(){
   if(mq.matches&&!nav.classList.contains('open'))hold(true);
  },true);
  function sync(){
   var open=mq.matches&&nav.classList.contains('open');
   nav.inert=mq.matches&&!open;
   if(!mq.matches){
    clearTimeout(fallback);state('closed');hold(false);
    nav.style.removeProperty('--vmg-menu-locked-height');wasOpen=false;geometry();return;
   }
   if(open!==wasOpen){wasOpen=open;begin(open);}
   geometry();
  }
  state('closed');measure(false);
  style.addEventListener('load',function(){geometry();},{once:true});
  new MutationObserver(sync).observe(nav,{attributes:true,attributeFilter:['class']});
  // Defend against older cached utility code recreating the moved brochure.
  new MutationObserver(function(){
   if(!mq.matches)return;
   nav.querySelectorAll('.vmg-mobile-brochure-cta').forEach(function(a){if(a!==brochure)a.remove();});
  }).observe(list,{childList:true,subtree:true});
  window.addEventListener('resize',sync,{passive:true});window.visualViewport?.addEventListener('resize',geometry,{passive:true});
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
