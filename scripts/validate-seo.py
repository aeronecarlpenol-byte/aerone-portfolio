import json, os, re, xml.etree.ElementTree as ET
from pathlib import Path

pages = [
    'index.html',
    'research/index.html',
    'pages/project-axiom.html',
    'pages/project-aerofile.html',
    'pages/project-circute.html',
    'pages/project-power-supply.html',
    'pages/project-solar.html',
]

titles = {}
descriptions = {}
canonicals = {}
errors = []

for page in pages:
    html = Path(page).read_text(encoding='utf-8')

    # Title
    m_title = re.search(r'<title>(.*?)</title>', html, re.S)
    if not m_title:
        errors.append(f'{page}: missing <title>')
    else:
        t = m_title.group(1).strip()
        if t in titles:
            errors.append(f'{page}: duplicate title with {titles[t]}: {t}')
        titles[t] = page

    # Meta description
    m_desc = re.search(r'<meta\s+name="description"\s+content="(.*?)"', html, re.S)
    if not m_desc:
        errors.append(f'{page}: missing meta description')
    else:
        d = m_desc.group(1).strip()
        if d in descriptions:
            errors.append(f'{page}: duplicate description with {descriptions[d]}')
        descriptions[d] = page

    # Canonical
    m_can = re.search(r'<link\s+rel="canonical"\s+href="(.*?)"', html)
    if not m_can:
        errors.append(f'{page}: missing canonical')
    else:
        c = m_can.group(1).strip()
        if c in canonicals:
            errors.append(f'{page}: duplicate canonical with {canonicals[c]}: {c}')
        canonicals[c] = page

    # noindex check
    if re.search(r'noindex', html, re.I):
        errors.append(f'{page}: contains noindex')

    # OG tags
    for tag in ['og:title', 'og:description', 'og:url', 'og:image', 'og:type', 'og:site_name']:
        if f'property="{tag}"' not in html:
            errors.append(f'{page}: missing {tag}')

    # Twitter tags
    for tag in ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']:
        if f'name="{tag}"' not in html:
            errors.append(f'{page}: missing {tag}')

    # JSON-LD
    ld_matches = re.findall(r'<script\s+type="application/ld\+json">(.*?)</script>', html, re.S)
    if not ld_matches:
        errors.append(f'{page}: missing JSON-LD')
    for idx, ld in enumerate(ld_matches):
        try:
            data = json.loads(ld)
            if '@context' not in data:
                errors.append(f'{page}: JSON-LD #{idx} missing @context')
        except Exception as e:
            errors.append(f'{page}: invalid JSON-LD #{idx}: {e}')

    # Internal links/assets
    for ref in re.findall(r'(?:src|href|data-lightbox-src)="([^";?#]+)"', html):
        if re.match(r'^(?:[a-z]+:|//)', ref, re.I):
            continue
        if ref.startswith('/'):
            target = ref[1:]
        else:
            target = os.path.normpath(os.path.join(os.path.dirname(page), ref))
        if target == 'research':
            target = os.path.join('research', 'index.html')
        if not os.path.exists(target):
            errors.append(f'{page}: broken link/asset {ref} -> {target}')

# Sitemap validation
try:
    tree = ET.parse('sitemap.xml')
    root = tree.getroot()
    ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
    locs = [el.text.strip() for el in root.findall('s:url/s:loc', ns)]
    print('Sitemap URLs:', locs)
    for loc in locs:
        if loc not in canonicals:
            errors.append(f'sitemap.xml: {loc} has no matching page canonical')
except Exception as e:
    errors.append(f'sitemap.xml parse error: {e}')

# robots.txt validation
robots = Path('robots.txt').read_text(encoding='utf-8')
if 'Sitemap: https://aerone-carl.vercel.app/sitemap.xml' not in robots:
    errors.append('robots.txt missing Sitemap directive')
if 'Disallow: /' in robots and 'Allow: /' not in robots:
    errors.append('robots.txt blocks crawling')

print(f'Pages checked: {len(pages)}')
print(f'Unique titles: {len(titles)}')
print(f'Unique canonicals: {len(canonicals)}')
if errors:
    print('ERRORS:')
    for e in errors:
        print(' -', e)
    raise SystemExit(1)
else:
    print('ALL SEO VALIDATIONS PASSED!')
