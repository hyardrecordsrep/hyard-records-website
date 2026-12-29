#!/usr/bin/env python3
"""Writes the shared header, menu and footer into every page.

Edit scripts/layout/header.html, scripts/layout/footer.html, data/socials.json or
data/artists.json, then run:  python3 scripts/build-layout.py
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

PAGES = {  # page -> menu item marked as current
    'index.html': None, 'about.html': 'about.html', 'artists.html': 'artists.html', 'artist.html': 'artists.html', 'events.html': 'events.html', 'press.html': None, 'facts.html': None,
    'releases.html': 'releases.html', 'release.html': 'releases.html', 'contact.html': 'contact.html', 'get-in-touch.html': None,
    'privacy.html': 'privacy.html', 'legal.html': 'legal.html', '404.html': None, 'confirmed.html': None,
    'account.html': 'account.html', 'dashboard.html': 'account.html', 'cart.html': 'cart.html', 'order-confirmed.html': 'cart.html',
    'payment-failed.html': 'cart.html', 'terms.html': None,
    'news.html': 'news.html', 'post.html': 'news.html', 'product.html': 'plugins.html', 'plugins.html': 'plugins.html', 'autovox.html': 'plugins.html', 'services.html': 'services.html',
}
# The menu is grouped by Hyard branch; a branch with no links shows as "Soon"
BRANCHES = [
    ('records', 'Records', [('about.html', 'About the label'), ('artists.html', 'Artists'), ('news.html', 'News'), ('contact.html', 'Send your demo')]),
    ('agency', 'Agency', []),
    ('academy', 'Academy', []),
    ('plugins', 'Plugins', [('plugins.html', 'All plugins'), ('autovox.html', 'AutoVox')]),
    ('studios', 'Studios', [('services.html', 'Services')]),
    ('live', 'Live', [('events.html', 'Events')]),
]
MENU = [('account.html', 'Log in / Sign up'), ('cart.html', 'Cart')]
EXPLORE = [('index.html', 'Home'), ('index.html#releases', 'Latest releases'), ('index.html#radio', 'Radio'),
           ('releases.html', 'Search releases'), ('artists.html', 'Artists'), ('events.html', 'Events'), ('news.html', 'News'), ('plugins.html', 'Plugins'), ('services.html', 'Services')]
LABEL = [('about.html', 'About the label'), ('contact.html', 'Send your demo'), ('get-in-touch.html', 'Contact'), ('privacy.html', 'Privacy policy'),
         ('legal.html', 'Legal notice'), ('terms.html', 'Terms of service'), ('press.html', 'Press kit'), ('sitemap.xml', 'Sitemap')]
ACCOUNT = [('account.html', 'Log in / Sign up'), ('services.html', 'Services'), ('plugins.html', 'Plugins'), ('dashboard.html#submit', 'Submit a demo'), ('cart.html', 'Cart')]

header_t = open('scripts/layout/header.html').read()
footer_t = open('scripts/layout/footer.html').read()
socials = json.load(open('data/socials.json'))['socials']
artists = json.load(open('data/artists.json'))['artists']

def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;')

def build(page, current):
    pre = '/' if page == '404.html' else ''

    def L(href):
        # Clean addresses: about.html -> about, index.html -> the bare domain
        if href.startswith(('#', 'http')):
            return href
        path, hashmark, frag = href.partition('#')
        path, qmark, query = path.partition('?')
        if path.endswith('.html'):
            path = path[:-5]
        if path == 'index':
            path = ''
        tail = (qmark + query) + (hashmark + frag)
        if path == '':
            return (pre or './') + tail
        return pre + path + tail
    def mark(h):
        here = h == current or (h == page and h == 'autovox.html')
        if h == 'plugins.html' and page == 'autovox.html':
            here = False
        return ' aria-current="page"' if here else ''

    def globe(key):
        if key in ('records', 'main'):  # the white globe is already in the page
            return '<span class="mono menu-ico menu-ico-%s"><svg aria-hidden="true"><use href="#globe"/></svg></span>' % key
        return '<span class="mono menu-ico"><img src="%sassets/branches/%s.svg" alt="" width="40" height="40" loading="lazy"></span>' % (pre, key)

    def branch(i, key, name, items):
        title = '<span translate="no">%s</span>' % name
        if not items:
            return '      <div class="menu-link menu-off display" style="--i:%d">%s%s<span class="mono menu-tag">Soon</span></div>' % (i, globe(key), title)
        is_open = any(mark(h) for h, t in items)
        sub = ''.join('<a class="menu-sublink" href="%s"%s>%s</a>' % (L(h), mark(h), t) for h, t in items)
        return ('      <button class="menu-link menu-branch display" type="button" style="--i:%d" aria-expanded="%s" aria-controls="menu-%s">%s%s<span class="menu-chev" aria-hidden="true"></span></button>\n'
                '      <div class="menu-sub" id="menu-%s"%s>%s</div>') % (i, 'true' if is_open else 'false', key, globe(key), title, key, '' if is_open else ' hidden', sub)

    def extra_item(i, h, t):
        extra = ''
        if h == 'account.html':
            extra = ' data-account-link'
        if h == 'cart.html':
            extra = ' data-cart-link hidden'
            t = 'Cart<span class="mono menu-tag" data-cart-count></span>'
        return '      <a class="menu-link menu-extra display" href="%s" style="--i:%d"%s%s>%s%s</a>' % (L(h), i, mark(h), extra, globe('main'), t)

    menu = '\n'.join([branch(i, *b) for i, b in enumerate(BRANCHES)] + [extra_item(len(BRANCHES) + i, h, t) for i, (h, t) in enumerate(MENU)])
    header = header_t.replace('{LINKS}', menu).replace('{LOCKUP}', '#top' if page == 'index.html' else L('index.html')).replace('{SEARCH}', L('releases.html')).replace('{MAINID}', 'main').replace('{I18N}', L('i18n.js')).replace('{ACCOUNT}', L('account.html')).replace('{CART}', L('cart.html'))

    def links(items):
        return '\n'.join('        <a href="%s">%s</a>' % (L(h), esc(t)) for h, t in items)
    artist_items = [('artist-%s.html' % a['slug'], a['name']) for a in artists]
    social_html = '\n'.join(
        '        <a class="social" href="%s" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-%s"/></svg><span>%s</span></a>'
        % (esc(s['url']), s['icon'], esc(s['label'])) for s in socials if s.get('url'))
    footer = (footer_t.replace('{HOME}', '#top' if page == 'index.html' else L('index.html'))
              .replace('{CONTACT}', L('contact.html')).replace('{PRIVACY}', L('privacy.html'))
              .replace('{EXPLORE}', links(EXPLORE)).replace('{ARTISTS}', links(artist_items))
              .replace('{LABEL}', links(LABEL)).replace('{ACCOUNTLINKS}', links(ACCOUNT)).replace('{SOCIALS}', social_html))
    # The newsletter sign-up and the "Send us your demo" button only show on the home page
    if page != 'index.html':
        footer = re.sub(r'\n        <a class="more footer-cta"[^\n]*</a>', '', footer)
        footer = re.sub(r'\n    <section class="footer-news"[\s\S]*?</section>\n', '', footer)
    return header, footer

for page, current in PAGES.items():
    s = open(page).read()
    header, footer = build(page, current)
    if '<!--CHROME-->\n' in s:
        s = s.replace('<!--CHROME-->\n', header, 1)
    else:
        a = s.index('  <svg width="0" height="0"')
        m = s.index('<div class="menu" id="menu" hidden>', a)
        b = s.index('</nav>\n  </div>\n', m) + len('</nav>\n  </div>\n')
        s = s[:a] + header + s[b:]
    s = re.sub(r'  <footer class="(?:site-footer|footer)"[\s\S]*?</footer>\n', footer, s, count=1)
    # Skip link target: the page's <main>, which gets an id and can take focus
    m = re.search(r'<main([^>]*)>', s)
    if m:
        attrs = m.group(1)
        idm = re.search(r'id="([^"]+)"', attrs)
        main_id = idm.group(1) if idm else 'main'
        if not idm:
            attrs += ' id="main"'
        if 'tabindex' not in attrs:
            attrs += ' tabindex="-1"'
        s = s[:m.start()] + '<main' + attrs + '>' + s[m.end():]
        s = re.sub(r'<a class="skip-link" href="#[^"]*">', '<a class="skip-link" href="#%s">' % main_id, s, count=1)
    open(page, 'w').write(s)
    print('updated', page)

# Release and artist pages are copies of release.html / artist.html, so refresh them too
import subprocess, sys
subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'build-pages.py')], check=True)

# Cache busting: every page asks for styles.css and its scripts with a version taken from the file's
# contents, so browsers load the new file straight after an update instead of a cached old one.
import glob, hashlib
def version(name):
    path = os.path.join(ROOT, name)
    return hashlib.md5(open(path, 'rb').read()).hexdigest()[:8] if os.path.exists(path) else None
def stamp(m):
    attr, slash, name = m.group(1), m.group(2), m.group(3)
    v = version(name)
    return f'{attr}="{slash}{name}?v={v}"' if v else m.group(0)
for page in glob.glob(os.path.join(ROOT, '*.html')):
    s = open(page).read()
    t = re.sub(r'(href|src)="(/?)([\w-]+\.(?:css|js))(?:\?v=\w+)?"', stamp, s)
    if t != s:
        open(page, 'w').write(t)
print('versioned styles and scripts')
