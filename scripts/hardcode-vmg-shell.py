from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
HEADER = (ROOT / 'includes' / 'vmg-header.html').read_text()
FOOTER = (ROOT / 'includes' / 'vmg-footer.html').read_text()

STYLE_BLOCK = '''
    <link rel="stylesheet" href="/assets/css/vmg-trade-nav.css" data-vmg-trade-nav="true">
    <link rel="stylesheet" href="/assets/css/vmg-nav-premium-overrides.css" data-vmg-nav-premium="true">
    <link rel="stylesheet" href="/assets/css/vmg-feedback.css" data-vmg-feedback-style="true">
    <link rel="stylesheet" href="/assets/css/vmg-footer.css" data-vmg-footer-style="true">
    <link rel="stylesheet" href="/assets/css/vmg-responsive-polish.css?v=20260821g" data-vmg-responsive-polish="true">
    <link rel="stylesheet" href="/assets/css/vmg-header-sticky-fix.css?v=20260822b" data-vmg-header-sticky-fix="true">
    <link rel="stylesheet" href="/assets/css/vmg-header-desk.css?v=20261206-shell2" data-vmg-header-desk-css="true">
    <link rel="stylesheet" href="/assets/css/vmg-catalogue-v2.css?v=20261205-search-core" data-vmg-catalogue-v2-css="true">
    <link rel="stylesheet" href="/assets/css/vmg-inset-mobile-nav.css?v=20261204k">
    <link rel="stylesheet" href="/assets/css/vmg-header-combined.css?v=20261206-shell2">
    <link rel="stylesheet" href="/assets/css/vmg-header-consistency.css?v=20261206-shell2">
    <link rel="stylesheet" href="/assets/css/vmg-header-first-paint.css?v=20261206-shell2">
    <script defer src="/assets/js/vmg-header-desk.js?v=20261206-shell2" data-vmg-header-desk-js="true"></script>
    <script defer src="/assets/js/vmg-feedback.js?v=20261206-refresh1" data-vmg-feedback-script="true"></script>'''

pages = sorted(p for p in ROOT.rglob('index.html') if not any(part.startswith('.') for part in p.relative_to(ROOT).parts) and p.relative_to(ROOT).as_posix() not in {'products/metals/index.html', 'products/minerals/index.html'})

changed = []
for path in pages:
    text = path.read_text()
    original = text

    if 'data-vmg-trade-nav="true"' not in text:
        text = text.replace('</head>', STYLE_BLOCK + '\n  </head>', 1)
    else:
        text = re.sub(
            r'<link rel="stylesheet" href="/assets/css/vmg-header-sticky-fix\.css(?:\?v=[^"]+)?" data-vmg-header-sticky-fix="true">',
            '<link rel="stylesheet" href="/assets/css/vmg-header-sticky-fix.css?v=20260822b" data-vmg-header-sticky-fix="true">',
            text,
            count=1,
        )

    for line in STYLE_BLOCK.splitlines():
        if any(name in line for name in ('vmg-header-desk', 'vmg-catalogue-v2', 'vmg-inset-mobile-nav', 'vmg-header-combined', 'vmg-header-consistency', 'vmg-header-first-paint', 'vmg-feedback.js')):
            asset = re.search(r'(/assets/[^"?]+)', line)
            if asset and asset.group(1) not in text:
                text = text.replace('</head>', line + '\n</head>', 1)

    page_header = HEADER
    if path == ROOT / 'index.html':
        page_header = re.sub(r'<li class="vmg-global-search-slot">.*?</li>', '', page_header, flags=re.S)
        page_header = re.sub(r'<div class="vmg-global-search-dock">.*?</div>', '', page_header, flags=re.S)
    text, hc = re.subn(r'<header\b[^>]*class="[^"]*site-header[^"]*"[^>]*>.*?</header>', lambda _: page_header, text, count=1, flags=re.S | re.I)
    text, fc = re.subn(r'<footer\b[^>]*class="[^"]*site-footer[^"]*"[^>]*>.*?</footer>', FOOTER, text, count=1, flags=re.S | re.I)

    if hc != 1:
        print(f'WARNING: no header replaced in {path.relative_to(ROOT)}')
    if fc != 1:
        print(f'WARNING: no footer replaced in {path.relative_to(ROOT)}')

    text = text.replace('Preview Company Profile', 'Preview VMG Brochure')
    text = text.replace('Download Company Profile', 'Download VMG Brochure')
    text = text.replace('View Company Profile', 'View VMG Brochure')
    text = re.sub(r'(?:/)?assets/js/config\.js(?:\?v=[^"\']+)?', '/assets/js/config.js?v=20261206-shell2', text)

    if text != original:
        path.write_text(text)
        changed.append(path.relative_to(ROOT).as_posix())

# Prevent vmg-footer.js from replacing the hardcoded footer after DOMContentLoaded.
footer_js = ROOT / 'assets' / 'js' / 'vmg-footer.js'
footer_text = footer_js.read_text()
needle = "  function init(){\n    var existing=document.querySelector('footer.site-footer');\n    var footer=createFooter();"
replacement = "  function init(){\n    var existing=document.querySelector('footer.site-footer');\n    if(existing && existing.getAttribute('data-vmg-static-footer') === 'true'){ bindSubscribe(existing); return; }\n    var footer=createFooter();"
if needle in footer_text:
    footer_text = footer_text.replace(needle, replacement, 1)
footer_js.write_text(footer_text)

print('Updated pages:')
for item in changed:
    print(' -', item)
print('Hardcoded VMG header/footer refreshed from includes.')
