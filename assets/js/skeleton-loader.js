(function () {
  'use strict';

  var PUBLIC_PATHS = [
    '/', '/index.html', '/about/who-we-are/', '/about/our-impact/', '/products/',
    '/resources/', '/faq/', '/contact-us/', '/privacy-policy/', '/disclaimer/', '/market/'
  ];

  var currentPublicPath = window.location.pathname || '/';
  if (PUBLIC_PATHS.indexOf(currentPublicPath) === -1 && currentPublicPath.indexOf('/products/') !== 0 && currentPublicPath.indexOf('/resources/guides/') !== 0) return;

  var previewLoadingTest = location.hostname === 'feature-vmg-chatbot-strobi-p.vashudevan.pages.dev' && new URLSearchParams(location.search).get('vmg-loading-test') === '1';
  var body = document.body;
  if (!body) return;

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var minimumVisible = reducedMotion ? 80 : 250;
  var maximumVisible = reducedMotion ? 450 : 2000;
  // Start the timeout when this controller becomes available, even on slow networks.
  var navigationStart = Date.now();
  var hidden = false;
  // A regular visit can show the preloader only before page content has painted.
  function pageContentHasPainted() {
    return !window.performance || !window.performance.getEntriesByName ||
      window.performance.getEntriesByName('first-contentful-paint').length > 0;
  }
  var pageIndicatorTimer, pageIndicatorHideTimer, pageIndicator, indicatorImage;
  var indicatorDone = false;
  function dismissPageIndicator() {
    indicatorDone = true;
    window.clearTimeout(pageIndicatorTimer);
    window.clearTimeout(pageIndicatorHideTimer);
    if (pageIndicator) { pageIndicator.remove(); pageIndicator = null; }
  }
  if (!document.documentElement.dataset.vmgEarlyPreloader && (previewLoadingTest || document.readyState !== 'complete') && currentPublicPath !== '/' && currentPublicPath !== '/index.html') {
    // Start fetching before the delay so the animation is ready sooner.
    indicatorImage = document.createElement('img');
    indicatorImage.alt = '';
    indicatorImage.addEventListener('load', function () {
      if (pageIndicator) pageIndicator.classList.add('has-image');
    });
    indicatorImage.src = '/assets/img/recycling-loader.gif';
    pageIndicatorTimer = window.setTimeout(function () {
      if (indicatorDone || (!previewLoadingTest && (hidden || document.readyState === 'complete' || pageContentHasPainted()))) return;
      pageIndicator = document.createElement('div');
      pageIndicator.className = 'vmg-page-indicator';
      pageIndicator.setAttribute('role', 'status');
      pageIndicator.setAttribute('aria-label', 'Loading page');
      pageIndicator.appendChild(indicatorImage);
      if (indicatorImage.complete && indicatorImage.naturalWidth) pageIndicator.classList.add('has-image');
      var stillSymbol = document.createElement('span');
      stillSymbol.setAttribute('aria-hidden', 'true');
      stillSymbol.textContent = '♻';
      pageIndicator.appendChild(stillSymbol);
      body.appendChild(pageIndicator);
      pageIndicatorHideTimer = window.setTimeout(dismissPageIndicator, previewLoadingTest ? 3000 : 1300);
    }, 150);
    if (!previewLoadingTest) window.addEventListener('load', dismissPageIndicator, { once: true });
  }
  var loaderStyle = document.createElement('style');
  loaderStyle.textContent = '.vmg-page-indicator{position:fixed;inset:0;z-index:1100;background:#fff;display:grid;place-items:center;pointer-events:none}.vmg-page-indicator img{display:none;width:48px;height:48px;object-fit:contain}.vmg-page-indicator span{display:block;color:#399b78;font-size:24px}.vmg-page-indicator.has-image img{display:block}.vmg-page-indicator.has-image span{display:none}.vmg-image-pending{background:#d9dde0 linear-gradient(100deg,#d9dde0 15%,rgba(255,255,255,.68) 38%,#d9dde0 62%)!important;background-size:220% 100%!important;animation:vmgImageShimmer 1.35s ease-in-out infinite}.vmg-bot-loading-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}.vmg-bot-loading-card{height:120px;border-radius:12px;background:#d9dde0 linear-gradient(100deg,#d9dde0 15%,rgba(255,255,255,.68) 38%,#d9dde0 62%);background-size:220% 100%;animation:vmgImageShimmer 1.35s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.vmg-bot-loading-card{animation:none}}@keyframes vmgImageShimmer{from{background-position:115% 0}to{background-position:-115% 0}}@media(prefers-reduced-motion:reduce){.vmg-page-indicator.has-image img{display:none}.vmg-page-indicator.has-image span{display:block}.vmg-image-pending{animation:none;background:#d9dde0!important}}';
  document.head.appendChild(loaderStyle);


  function elapsed() {
    return Math.max(0, Date.now() - navigationStart);
  }

  function notifyLayoutReady() {
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        window.dispatchEvent(new Event('resize'));
        document.dispatchEvent(new CustomEvent('vmg:layout-ready'));
      });
    });
  }

  function hideLoader() {
    if (hidden) return;
    hidden = true;
    if (!previewLoadingTest) dismissPageIndicator();
    body.classList.add('vmg-loader-hidden');
    body.classList.remove('vmg-loader-active');
    document.dispatchEvent(new CustomEvent('vmg:loader-hidden'));
    notifyLayoutReady();
  }

  function hideAfterMinimum() {
    var wait = Math.max(0, minimumVisible - elapsed());
    window.setTimeout(hideLoader, wait);
  }

  body.classList.add('vmg-loader-active');
  if (document.readyState === 'complete') hideAfterMinimum();
  else window.addEventListener('load', hideAfterMinimum, { once: true });
  window.setTimeout(hideLoader, Math.max(0, maximumVisible - elapsed()));
})();

(function () {
  'use strict';

  var CONTACT_PATH_RE = /^\/contact-us\/?$/;
  var countryTickerFrame = 0;

  function normalizeContactRouting() {
    document.querySelectorAll('a[href]').forEach(function (link) {
      var rawHref = link.getAttribute('href');
      if (!rawHref || /^(mailto:|tel:|javascript:|#)/i.test(rawHref)) return;

      var label = (link.textContent || '').replace(/\s+/g, ' ').trim();
      var url;
      try { url = new URL(rawHref, window.location.href); } catch (error) { return; }
      if (url.origin !== window.location.origin) return;

      var isContactDestination = CONTACT_PATH_RE.test(url.pathname) ||
        url.pathname === '/contact-backup.html' || /^(Contact Us|Contact VMG Desk)$/i.test(label);
      if (!isContactDestination) return;

      link.setAttribute('href', '/contact-us/' + (url.search || '') + (url.hash || ''));
    });

    var currentPath = window.location.pathname || '/';
    if (currentPath === '/contact-us/') {
      var canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = 'https://vashudevan.com/contact-us/';
    }
  }

  function measureCountryTicker(track, source, clone) {
    if (!track || !source || !clone) return false;
    var sourceWidth = source.getBoundingClientRect().width;
    var loopDistance = clone.offsetLeft - source.offsetLeft;
    if (sourceWidth <= 0 || loopDistance <= 0) {
      track.classList.remove('vmg-country-ticker-ready');
      track.style.removeProperty('--vmg-country-loop-distance');
      track.removeAttribute('data-vmg-country-loop-distance');
      return false;
    }
    track.style.setProperty('--vmg-country-group-width', sourceWidth.toFixed(3) + 'px');
    track.style.setProperty('--vmg-country-loop-distance', (-loopDistance).toFixed(3) + 'px');
    track.setAttribute('data-vmg-country-loop-distance', loopDistance.toFixed(3));
    track.classList.add('vmg-country-ticker-ready');
    return true;
  }

  function syncCountryTicker() {
    var track = document.getElementById('country-ticker-track');
    if (!track) return;
    track.classList.remove('vmg-country-ticker-ready');
    track.style.removeProperty('--vmg-country-loop-distance');
    track.removeAttribute('data-vmg-country-loop-distance');

    var groups = Array.prototype.slice.call(track.querySelectorAll('.country-ticker-group'));
    if (!groups.length) return;
    var source = groups.find(function (group) {
      return group.getAttribute('aria-hidden') !== 'true' && !group.classList.contains('vmg-country-ticker-clone');
    }) || groups[0];
    var clone = groups.find(function (group) {
      return group !== source && (group.classList.contains('vmg-country-ticker-clone') || group.getAttribute('aria-hidden') === 'true');
    });
    groups.forEach(function (group) { if (group !== source && group !== clone) group.remove(); });
    if (!clone) { clone = source.cloneNode(true); track.appendChild(clone); }
    source.removeAttribute('aria-hidden');
    source.classList.remove('vmg-country-ticker-clone');
    clone.classList.add('vmg-country-ticker-clone');
    clone.setAttribute('aria-hidden', 'true');
    if (!measureCountryTicker(track, source, clone)) window.setTimeout(scheduleCountryTickerSync, 120);
  }

  function scheduleCountryTickerSync() {
    if (countryTickerFrame) window.cancelAnimationFrame(countryTickerFrame);
    countryTickerFrame = window.requestAnimationFrame(function () {
      countryTickerFrame = window.requestAnimationFrame(function () {
        countryTickerFrame = 0;
        syncCountryTicker();
      });
    });
  }

  function guardHomepageTickerInstance() {
    var path = window.location.pathname || '/';
    if (path !== '/' && path !== '/index.html') return;
    var host = document.querySelector('.market-ticker-tradingview');
    if (!host) return;
    var embedScripts = Array.prototype.slice.call(host.querySelectorAll('script[src*="embed-widget-ticker-tape.js"]'));
    embedScripts.slice(1).forEach(function (script) { script.remove(); });
    var widgetRoot = host.querySelector('.tradingview-widget-container__widget');
    if (!widgetRoot) return;
    var frames = Array.prototype.slice.call(widgetRoot.children).filter(function (child) { return child.tagName === 'IFRAME'; });
    frames.slice(1).forEach(function (frame) { frame.remove(); });
  }

  function ensureContactPeople() {
    if (!CONTACT_PATH_RE.test(window.location.pathname || '')) return;
    var panel = document.querySelector('.contact-info-left');
    if (!panel || panel.querySelector('[data-vmg-contact-person="sujit"]')) return;
    var headings = Array.prototype.slice.call(panel.querySelectorAll('h3'));
    var heading = headings.find(function (item) { return item.textContent.trim().toLowerCase() === 'contact details'; });
    if (!heading) return;
    var existingPhone = heading.nextElementSibling;
    if (!existingPhone || !existingPhone.querySelector('a[href^="tel:"]')) return;
    existingPhone.className = 'vmg-contact-person';
    existingPhone.setAttribute('data-vmg-contact-person', 'sujit');
    existingPhone.innerHTML = '<strong>Sujit Gupta</strong><a href="tel:+919879208178">+91 9879208178</a>';
    var shobhik = document.createElement('p');
    shobhik.className = 'vmg-contact-person';
    shobhik.setAttribute('data-vmg-contact-person', 'shobhik');
    shobhik.innerHTML = '<strong>Shobhik Gupta</strong><a href="tel:+919316571362">+91 9316571362</a>';
    existingPhone.insertAdjacentElement('afterend', shobhik);
  }

  function stabilizeTradingViewHosts() {
    var hosts = document.querySelectorAll('.market-ticker-tradingview, .market-widget-panel, .market-chart-widget');
    if (!hosts.length) return;
    var attempts = 0;
    function check() {
      attempts += 1;
      var measurable = Array.prototype.every.call(hosts, function (host) {
        var rect = host.getBoundingClientRect(); return rect.width > 0 && rect.height >= 0;
      });
      if (measurable || attempts >= 8) { window.dispatchEvent(new Event('resize')); return; }
      window.requestAnimationFrame(check);
    }
    window.requestAnimationFrame(check);
  }

  function syncFloatingStack() {
    var trigger = document.querySelector('.vmg-help-trigger');
    if (!trigger) return false;
    var height = Math.ceil(trigger.getBoundingClientRect().height);
    if (height > 0) document.documentElement.style.setProperty('--vmg-help-trigger-height', height + 'px');
    return height > 0;
  }

  function scheduleFloatingStack() {
    var attempts = 0;
    function measure() {
      attempts += 1;
      if (!syncFloatingStack() && attempts < 24) window.setTimeout(measure, 100);
    }
    measure();
    window.setTimeout(syncFloatingStack, 400);
    window.setTimeout(syncFloatingStack, 1200);
    window.addEventListener('resize', syncFloatingStack, { passive: true });
    window.addEventListener('orientationchange', syncFloatingStack, { passive: true });
  }

  function init() {
    normalizeContactRouting();
    scheduleCountryTickerSync();
    guardHomepageTickerInstance();
    ensureContactPeople();
    stabilizeTradingViewHosts();
    scheduleFloatingStack();
    window.addEventListener('load', scheduleCountryTickerSync, { once: true });
    window.addEventListener('resize', scheduleCountryTickerSync, { passive: true });
    window.addEventListener('orientationchange', scheduleCountryTickerSync, { passive: true });
    document.addEventListener('vmg:loader-hidden', function () {
      scheduleCountryTickerSync(); guardHomepageTickerInstance(); stabilizeTradingViewHosts(); syncFloatingStack();
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleCountryTickerSync).catch(function () {});
    window.setTimeout(normalizeContactRouting, 350);
    window.setTimeout(normalizeContactRouting, 1200);
    window.setTimeout(guardHomepageTickerInstance, 350);
    window.setTimeout(guardHomepageTickerInstance, 1200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
