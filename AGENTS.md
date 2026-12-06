# VMG deployment policy

Cloudflare Pages is the sole approved hosting provider for VMG. Do not use Netlify, Vercel or other deployment providers for this website. A legacy hosting status is not proof of Cloudflare deployment.

- Preview branch: `feature/vmg-chatbot-strobi-preview-09oct26`.
- Preview URL: https://feature-vmg-chatbot-strobi-p.vashudevan.pages.dev/
- Production: https://vashudevan.com/ — do not merge or deploy production without explicit approval.
- Preserve saved checkpoints including `checkpoint/pre-minerals-catalogue-2026-12-04`.
- Keep shared asset versions consistent and preserve Cloudflare cache and redirect configuration.
- Verify the Cloudflare deployment commit and served assets before declaring changes live. Explicitly report missing status or deployment failures.

## Product catalogue and approved image maintenance

- Read and follow this section before any product, catalogue or image-related change. Google Drive is the central approved product image library: https://drive.google.com/drive/folders/1n7fEGmVYWR58ECJrXSZAKLzEE6GKElFU (Metals, Minerals, Ingots). The repository's `assets/data/products.json` is the single source of truth for product identity, specifications, division, category, slugs, routes and rendering. Use the existing shared rendering/search/navigation/enquiry architecture, not parallel catalogues or desktop/mobile datasets. Any existing static HTML fallback must be derived from that catalogue and kept consistent.
- “I have uploaded a new product in Google Drive”: inspect the corresponding folder/category, check identifiers, obtain explicit product approval, and add only that product through the existing catalogue architecture. Do not infer technical specifications or create duplicates.
- “I have updated this product image in Google Drive”: identify the existing product, replace only its photo and preserve its identity, URL, category and specifications.
- “Synchronise the product images”: compare Drive to repository assets, using actual binary or pixel content when needed, and apply only approved missing/changed assets. Never delete a product because an image is absent. Never automatically synchronise without user instruction.
- Preserve correct existing images (do not unnecessarily rename, convert, resize, compress or reprocess), stable slugs and links; derive counts from the catalogue. Keep approved images local, never Drive hotlinks. Do not publish unapproved products or photographs whose commercial reuse permission is unverified; use a neutral existing VMG logo placeholder, not a misleading image. A missing image or permission must not block independent approved changes.
- Ask only for genuine ambiguity about product identity, category, specifications, permissions or destructive changes. Keep the established visual design and component behaviour. Verify catalogue counts, image mappings, duplicate identifiers/routes, shared search, category and grid navigation, quote links/forms, desktop/mobile menu behaviour, refresh and broken images before declaring completion. Commit only the approved changes to the preview branch; production requires explicit approval.
- Keep Metals and Minerals as separate divisions: in All Products, list all Metals categories first in alphabetical A–Z order, followed by all Minerals categories in alphabetical A–Z order. Never interleave the two divisions. Within every category, sort materials A–Z by display name (natural numeric order for numbered grades). Apply the same order in the central catalogue and existing derived fallback markup, catalogue/grid views and category navigation. Preserve division filters, search relevance ranking and intentionally curated homepage selections. Never append new materials out of order.
- The owner confirmed on 7 December 2026 that commercial reuse permission has been obtained for the eight selected Ingots photographs in the approved Drive library. This confirmation applies only to those eight photographs; record future permissions separately.
