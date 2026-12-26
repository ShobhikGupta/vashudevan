const PREVIEW_HOST = 'feature-vmg-chatbot-strobi-p.vashudevan.pages.dev';

const loader = `<link rel="preload" as="image" href="/assets/img/recycling-loader.gif">
<style>
html.vmg-preview-page-loading::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  display: grid;
  place-items: center;
  background: #fff url("/assets/img/recycling-loader.gif") center / 80px auto no-repeat;
  pointer-events: none;
  will-change: opacity;
  animation: vmg-preview-recycling-window 1500ms linear both;
}

/* Hold the full-screen cover, then reveal whatever the browser has rendered. */
@keyframes vmg-preview-recycling-window {
  0%, 93% { opacity: 1; }
  100% { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  html.vmg-preview-page-loading::before {
    content: "♻︎";
    background: #fff;
    color: #278365;
    font: 44px/1 system-ui, sans-serif;
    animation-timing-function: steps(1, end);
  }
}
</style>
<script>
  (() => {
    const root = document.documentElement;
    root.dataset.vmgCompulsoryPreloader = 'true';
    root.dataset.vmgEarlyPreloader = 'true';
    root.classList.add('vmg-preview-page-loading');

    const reveal = () => root.classList.remove('vmg-preview-page-loading');
    root.addEventListener('animationend', event => {
      if (event.target === root && event.animationName === 'vmg-preview-recycling-window') reveal();
    });
    // Restore the visible page when returning from the browser's back/forward cache.
    window.addEventListener('pageshow', event => {
      if (event.persisted) reveal();
    });
  })();
</script>`;

export async function onRequestGet(context) {
  const { hostname, pathname } = new URL(context.request.url);
  const response = await context.next();
  const production = hostname === 'vashudevan.com' || hostname === 'www.vashudevan.com';
  if (hostname !== PREVIEW_HOST && !production) return response;
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return response;

  const rewriter = new HTMLRewriter();
  // Only a public site key is injected, never a Turnstile secret. Keep the
  // production gate closed until the existing Apps Script has been verified.
  if (production) {
    const siteKey = context.env.VMG_FORM_TURNSTILE_SITE_KEY;
    if (context.env.VMG_PUBLIC_FORM_SECURITY_READY === 'true' &&
        typeof siteKey === 'string' && /^[A-Za-z0-9_-]{10,100}$/.test(siteKey) &&
        !/^1x00000000000000000000AA$/.test(siteKey)) {
      const config = JSON.stringify({ formTurnstileSiteKey: siteKey, publicFormSecurityReady: true });
      rewriter.on('head', { element(head) {
        head.prepend('<script>window.AppConfig=Object.assign(window.AppConfig||{},' + config + ');</script>', { html: true });
      }});
    }
  }
  // Refresh only the shared assets changed in this release.
  const urgentAssets = new Set(['config.js','vmg-popup-security.js','vmg-popup-premium.js','vmg-chatbot-controller.js','vmg-chatbot.css','vmg-footer.css','vmg-home-intro.js','vmg-catalogue-v2.js','vmg-catalogue-v2.css','vmg-inset-mobile-nav.css','vmg-mobile-search.js','main.js','vmg-approach.js','contact-page-shell.js']);
  function refreshAsset(element, attribute) {
    const value = element.getAttribute(attribute);
    if (!value || !/^\/assets\/(js|css)\//.test(value)) return;
    const path = value.split('?')[0];
    if (urgentAssets.has(path.split('/').pop())) element.setAttribute(attribute, path + '?v=20261226-mobile2');
  }
  rewriter.on('script[src]', { element(element) { refreshAsset(element, 'src'); } });
  rewriter.on('link[rel="stylesheet"][href]', { element(element) { refreshAsset(element, 'href'); } });
  if (production) return rewriter.transform(response);
  rewriter.on('img.vmg-header-logo-combined', {
    element(image) {
      if (image.getAttribute('src') === '/assets/img/vmg-combined-logo.png') {
        image.setAttribute('src', '/assets/img/vmg-combined-logo.webp');
      }
    }
  });
  if (pathname !== '/' && pathname !== '/index.html') {
    rewriter.on('head', {
      element(head) { head.prepend(loader, { html: true }); }
    });
  }
  return rewriter.transform(response);
}
