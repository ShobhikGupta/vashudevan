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
  if (hostname !== PREVIEW_HOST) return response;
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return response;

  const rewriter = new HTMLRewriter().on('img.vmg-header-logo-combined', {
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
