const PREVIEW_HOST = 'feature-vmg-chatbot-strobi-p.vashudevan.pages.dev';

const loader = `<style>
html.vmg-preview-page-loading {
  background: #fff;
  overflow: hidden;
}
html.vmg-preview-page-loading body { visibility: hidden !important; }
html.vmg-preview-page-loading::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  display: grid;
  place-items: center;
  background: #fff url("/assets/img/recycling-loader.gif") center / 80px auto no-repeat;
}
@media (prefers-reduced-motion: reduce) {
  html.vmg-preview-page-loading::before {
    content: "♻︎";
    background: #fff;
    color: #278365;
    font: 44px/1 system-ui, sans-serif;
  }
}
</style>
<script>
  (() => {
    const root = document.documentElement;
    root.dataset.vmgCompulsoryPreloader = 'true';
    root.dataset.vmgEarlyPreloader = 'true';
    root.classList.add('vmg-preview-page-loading');

    let elapsed = false;
    let ready = document.readyState !== 'loading';
    const reveal = () => root.classList.remove('vmg-preview-page-loading');
    let failSafe;
    const revealWhenReady = () => {
      if (!ready || !elapsed) return;
      clearTimeout(failSafe);
      reveal();
    };
    document.addEventListener('DOMContentLoaded', () => {
      ready = true;
      revealWhenReady();
    }, { once: true });
    requestAnimationFrame(() => {
      failSafe = setTimeout(reveal, 2000);
      setTimeout(() => {
        elapsed = true;
        revealWhenReady();
      }, 1500);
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
  if (hostname !== PREVIEW_HOST || pathname === '/' || pathname === '/index.html') return response;
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return response;

  return new HTMLRewriter().on('head', {
    element(head) { head.prepend(loader, { html: true }); }
  }).transform(response);
}
