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
  const urgentAssets = new Set(['vmg-submit-state.js','vmg-submit-state.css','vmg-feedback.js','vmg-footer.js','contact-form-v2.js','config.js','vmg-popup-security.js','vmg-popup-premium.js','vmg-chatbot-controller.js','vmg-chatbot.css','vmg-footer.css','vmg-home-intro.js','vmg-catalogue-v2.js','vmg-catalogue-v2.css','vmg-inset-mobile-nav.css','vmg-mobile-search.js','main.js','vmg-approach.js','contact-page-shell.js']);
  function refreshAsset(element, attribute) {
    const value = element.getAttribute(attribute);
    if (!value || !/^\/assets\/(js|css)\//.test(value)) return;
    const path = value.split('?')[0];
    if (urgentAssets.has(path.split('/').pop())) element.setAttribute(attribute, path + '?v=20261226-mobile6');
  }
  rewriter.on('script[src]', { element(element) { refreshAsset(element, 'src'); } });
  rewriter.on('link[rel="stylesheet"][href]', { element(element) { refreshAsset(element, 'href'); } });
  if (production) return rewriter.transform(response);

  // Preview-only file-action feedback. Keep native links and downloads.
  rewriter.on('body', { element(body) {
    body.append(`<style>
      .vmg-brochure-status{position:fixed;z-index:2147483000;top:max(12px,env(safe-area-inset-top));left:50%;transform:translate(-50%,-10px);max-width:calc(100vw - 32px);display:flex;align-items:center;gap:9px;padding:9px 15px;border:1px solid #314455;border-radius:999px;background:#0b1b2c;color:#fff;box-shadow:0 5px 18px #07121f33;font:500 13px/1.3 system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease}
      .vmg-brochure-status.is-visible{opacity:1;transform:translate(-50%,0)}
      .vmg-brochure-status-dot{width:14px;height:14px;box-sizing:border-box;flex:none;border:2px solid #d3a16b55;border-top-color:#e6bb89;border-radius:50%;animation:vmg-brochure-spin .8s linear infinite}
      @keyframes vmg-brochure-spin{to{transform:rotate(360deg)}}
      @media(max-width:767px){.vmg-brochure-status{top:calc(max(12px,env(safe-area-inset-top)) + 56px)}}
      @media(prefers-reduced-motion:reduce){.vmg-brochure-status{transition:none}.vmg-brochure-status-dot{animation:none;border-color:#d3a16b}}
    </style><script>
      (function(){
        var node,timer;
        document.addEventListener('click',function(event){
          if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
          var link=event.target.closest('a[href]');
          if(!link)return;
          var url;try{url=new URL(link.href,location.href)}catch(e){return}
          if(url.origin!==location.origin||(!link.hasAttribute('download')&&!/\\.(pdf|docx?|xlsx?|pptx?|zip|csv)$/i.test(url.pathname)))return;
          if(!node){node=document.createElement('div');node.className='vmg-brochure-status';node.setAttribute('role','status');node.setAttribute('aria-live','polite');var dot=document.createElement('span');dot.className='vmg-brochure-status-dot';dot.setAttribute('aria-hidden','true');node.appendChild(dot);node.appendChild(document.createElement('span'));document.body.appendChild(node)}
          var brochure=/(brochure|company-profile)/i.test(url.pathname);
          node.lastChild.textContent=link.hasAttribute('download')?(brochure?'Starting brochure download…':'Starting download…'):(brochure?'Opening brochure…':'Opening document…');
          node.classList.add('is-visible');clearTimeout(timer);timer=setTimeout(function(){node.classList.remove('is-visible')},3200);
        });
      })();
    </script>`, {html:true});
  }});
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
