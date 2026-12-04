# VMG deployment policy

Cloudflare Pages is the sole approved hosting provider for VMG. Do not use Netlify, Vercel or other deployment providers for this website. A legacy hosting status is not proof of Cloudflare deployment.

- Preview branch: `feature/vmg-chatbot-strobi-preview-09oct26`.
- Preview URL: https://feature-vmg-chatbot-strobi-p.vashudevan.pages.dev/
- Production: https://vashudevan.com/ — do not merge or deploy production without explicit approval.
- Preserve saved checkpoints including `checkpoint/pre-minerals-catalogue-2026-12-04`.
- Keep shared asset versions consistent and preserve Cloudflare cache and redirect configuration.
- Verify the Cloudflare deployment commit and served assets before declaring changes live. Explicitly report missing status or deployment failures.
