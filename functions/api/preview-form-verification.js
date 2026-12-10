// This endpoint verifies the Turnstile integration on the approved preview.
// It accepts only a token and has no access to business data or form sinks.
export async function onRequestPost({ request }) {
  const url = new URL(request.url);
  const headers = { 'Cache-Control': 'no-store' };
  if (url.hostname !== 'feature-vmg-chatbot-strobi-p.vashudevan.pages.dev' ||
      request.headers.get('Origin') !== url.origin) {
    return new Response(null, { status: 404, headers });
  }

  try {
    const data = await request.json();
    const token = data?.['cf-turnstile-response'];
    if (typeof token !== 'string' || !token || token.length > 2048) {
      return Response.json({ success: false, message: 'Security verification is required.' }, { headers });
    }

    // Cloudflare's public always-pass test secret only accepts dummy tokens.
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: '1x0000000000000000000000000000000AA', response: token })
    });
    const result = await response.json();
    const success = response.ok && result.success === true && result.hostname === 'example.com';
    return Response.json({ success, preview: true }, { headers });
  } catch (_) {
    return Response.json({ success: false, message: 'Preview verification is unavailable.' }, { headers });
  }
}
