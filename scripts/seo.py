"""Everything that helps search engines and AI assistants understand the label.

Used by build-pages.py. Most AI crawlers don't run JavaScript, so this writes the real content
into the HTML: release and artist pages, plain lists for the catalog, roster and services,
the /facts page, structured data (JSON-LD) and llms.txt. All of it comes from data/ and the live database.
"""
import html, json, re, unicodedata
from datetime import date

SITE = 'https://hyardrecords.com'
ORG, FOUNDER, WEBSITE = f'{SITE}/#organization', f'{SITE}/#lovro-bedenk', f'{SITE}/#website'
LEAD = 'Hyard Records is an independent dark electronic record label from Zagreb, Croatia, founded in 2024 by Lovro Bedenk, who makes music as Blurfnes.'
SOUND = 'The Hyard Records sound is dark electronic music: hard synth basses, raw analog textures, orchestral layers and long build-ups made for the rave floor.'
MB = 'https://musicbrainz.org'
MB_LABEL = f'{MB}/label/beed7cc1-cf32-458d-ae55-e4eb89adfa63'
MB_ARTISTS = {  # by artist slug
    'blurfnes': f'{MB}/artist/93aa36cc-77ff-4faf-a932-327700d517df',
    'rave-saint': f'{MB}/artist/2d37085c-5fd6-4087-bc00-9ab17824897b',
    'nick': f'{MB}/artist/c1ecdf1b-cf43-4b8a-9a47-8289b63b28dc',
}
DISCOGS_LABEL = 'https://www.discogs.com/label/4838720-Hyard-Records'
DISCOGS_ARTISTS = {'blurfnes': 'https://www.discogs.com/artist/18747302-Blurfnes',
                   'rave-saint': 'https://www.discogs.com/artist/18747449-Rave-Saint',
                   'nick': 'https://www.discogs.com/artist/18747569-nick'}  # by artist slug
GENIUS_ARTISTS = {'blurfnes': 'https://genius.com/artists/Blurfnes',
                  'rave-saint': 'https://genius.com/artists/Rave-saint',
                  'nick': 'https://genius.com/artists/Nick-hrv'}  # by artist slug
X_URL = 'https://x.com/hyardrecords'

def esc(s):
    return html.escape(str(s if s is not None else ''), quote=True)

def norm(s):
    s = unicodedata.normalize('NFD', str(s or '').lower())
    return re.sub(r'[^a-z0-9]+', ' ', re.sub('[\u0300-\u036f]', '', s)).strip()

def fmt_date(d):
    try:
        y, m, dd = (int(x) for x in d.split('-'))
        return date(y, m, dd).strftime('%-d %B %Y')
    except Exception:
        return d or ''

def dur(ms):
    s = int((ms or 0) / 1000 + 0.5)
    return f'{s // 60}:{s % 60:02d}' if ms else ''

def iso_dur(ms):
    s = int((ms or 0) / 1000 + 0.5)
    return f'PT{s // 60}M{s % 60}S'

def absolute(u):
    return u if str(u).startswith('http') else f'{SITE}/{u}'

def rel_url(r):
    return f"release-{r['catalog'].lower()}"

def roster(r, artists):
    if r.get('artistIds'):
        return [a for a in artists if a['spotifyId'] in r['artistIds']]
    return [a for a in artists if norm(a['name']) in [norm(n) for n in r.get('artists') or []]]

def newest(releases):
    return sorted(releases, key=lambda r: (str(r.get('releaseDate') or ''), str(r['catalog'])), reverse=True)

# ---------- Structured data ----------
def ld(*nodes):
    data = json.dumps({'@context': 'https://schema.org', '@graph': list(nodes)}, ensure_ascii=False).replace('<', '\\u003c')
    return f'  <script type="application/ld+json" id="ld-site">{data}</script>'

def set_ld(page, *nodes):
    page = re.sub(r'\n  <script type="application/ld\+json" id="ld-site">.*?</script>', '', page, flags=re.S)
    return page.replace('</head>', ld(*nodes) + '\n</head>', 1)

def organization(socials, contacts, artists):
    label = {'general': 'customer support', 'press': 'press', 'bookings': 'bookings', 'business': 'licensing and business'}
    return {
        '@type': 'Organization', '@id': ORG, 'name': 'Hyard Records', 'url': f'{SITE}/',
        'additionalType': 'https://www.wikidata.org/wiki/Q18127',
        'logo': {'@type': 'ImageObject', 'url': f'{SITE}/assets/press/hyard-records-logo.jpg', 'width': 3750, 'height': 3750},
        'image': f'{SITE}/assets/og-image.jpg', 'description': LEAD, 'foundingDate': '2024',
        'founder': {'@type': 'Person', '@id': FOUNDER, 'name': 'Lovro Bedenk', 'alternateName': 'Blurfnes', 'jobTitle': 'Founder', 'url': f'{SITE}/artist-blurfnes'},
        'address': {'@type': 'PostalAddress', 'addressLocality': 'Zagreb', 'addressCountry': 'HR'},
        'email': 'info@hyardrecords.com',
        'contactPoint': [{'@type': 'ContactPoint', 'contactType': label[c['id']], 'email': c['email']} for c in contacts if c['id'] in label and c.get('email')],
        'knowsAbout': ['Dark electronic music', 'Music production', 'Mixing', 'Mastering', 'Audio plugins'],
        'sameAs': [s['url'] for s in socials if s.get('url') and s['name'] not in ('Spotify', 'Discord')] + [X_URL, MB_LABEL, DISCOGS_LABEL],
    }

def website():
    return {'@type': 'WebSite', '@id': WEBSITE, 'url': f'{SITE}/', 'name': 'Hyard Records', 'publisher': {'@id': ORG}, 'inLanguage': ['en', 'hr']}

def artist_ref(a):
    return {'@type': 'MusicGroup', '@id': f"{SITE}/artist-{a['slug']}#artist", 'name': a['name'], 'url': f"{SITE}/artist-{a['slug']}"}

def artist_node(a):
    n = artist_ref(a)
    n.update({'image': absolute(a['image']), 'genre': 'Electronic', 'description': (a.get('about') or [''])[0],
              'sameAs': [a['spotifyUrl']] + [s['url'] for s in a.get('socials') or [] if s.get('url')]
                       + [d[a['slug']] for d in (MB_ARTISTS, DISCOGS_ARTISTS, GENIUS_ARTISTS) if a['slug'] in d]})
    if a['slug'] == 'blurfnes':
        n.update({'foundingDate': '2023', 'member': {'@type': 'Person', '@id': FOUNDER, 'name': 'Lovro Bedenk'}})
    return n

def crumbs(*items):
    return {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': f'{SITE}/{u}'} for i, (n, u) in enumerate(items)]}

def release_node(r, artists):
    by = []
    for i, n in enumerate(r.get('artists') or []):
        a = next((a for a in artists if norm(a['name']) == norm(n) or a['spotifyId'] in (r.get('artistIds') or [])[i:i + 1]), None)
        by.append(artist_ref(a) if a else {'@type': 'MusicGroup', 'name': n})
    url = f'{SITE}/{rel_url(r)}'
    node = {'@type': 'MusicAlbum', '@id': f'{url}#release', 'name': r['title'], 'url': url, 'image': absolute(r.get('coverLarge') or r.get('cover')),
            'byArtist': by, 'numTracks': len(r.get('tracks') or []),
            'track': [{'@type': 'MusicRecording', 'name': t['title'], 'duration': iso_dur(t.get('durationMs')), 'url': t.get('url'),
                       'byArtist': [{'@type': 'MusicGroup', 'name': n} for n in t.get('artists') or []]} for t in r.get('tracks') or []],
            'albumRelease': {'@type': 'MusicRelease', 'name': r['title'], 'catalogNumber': r['catalog'], 'recordLabel': {'@id': ORG, '@type': 'Organization', 'name': 'Hyard Records'}}}
    kind = {'single': 'SingleRelease', 'ep': 'EPRelease', 'album': 'AlbumRelease'}.get(str(r.get('type')).lower())
    if kind:
        node['albumReleaseType'] = f'https://schema.org/{kind}'
    if r.get('releaseDate'):
        node['datePublished'] = r['releaseDate']
    if r.get('url'):
        node['sameAs'] = r['url']
    if r.get('upc'):
        node['identifier'] = {'@type': 'PropertyValue', 'propertyID': 'UPC', 'value': r['upc']}
    return node

# ---------- Filling the templates ----------
def show(page, id_):
    """Removes the hidden attribute from the element with this id."""
    out, n = re.subn(r'(<[a-z]+[^>]*\bid="%s"[^>]*?) hidden(?=[ >])' % re.escape(id_), r'\1', page, count=1)
    assert n, f'no hidden element #{id_}'
    return out

def fill(page, id_, inner):
    out, n = re.subn(r'(<([a-z0-9]+)[^>]*\bid="%s"[^>]*>)[^<]*(</\2>)' % re.escape(id_), lambda m: m.group(1) + inner + m.group(3), page, count=1)
    assert n, f'no empty element #{id_}'
    return out

def attr(page, id_, name, value):
    out, n = re.subn(r'(<[^>]*\bid="%s"[^>]*?\b%s=")[^"]*(")' % (re.escape(id_), name), lambda m: m.group(1) + esc(value) + m.group(2), page, count=1)
    assert n, f'no {name} on #{id_}'
    return out

GO = '<svg class="tl-go" aria-hidden="true"><use href="#i-arrow"/></svg>'

def track_row(i, no, title, extra, ms, url, step):
    tag, link = ('a', f' href="{esc(url)}" target="_blank" rel="noopener"') if url else ('div', '')
    sub = f'<span class="mono muted">{esc(extra)}</span>' if extra else ''
    return (f'<li data-slide="right" style="--d:{i * step}ms"><{tag} class="tl-row"{link}><span class="mono muted tl-no">{no:02d}</span>'
            f'<span class="tl-main"><span class="tl-title">{esc(title)}</span>{sub}</span><span class="mono muted tl-time">{dur(ms)}</span>{GO if url else ""}</{tag}></li>')

def release_page(page, r, releases, artists):
    names = r.get('artists') or []
    page = attr(page, 'r-cover', 'alt', f"{r['title']} cover")
    page = page.replace('<img id="r-cover" src=""', f'<img id="r-cover" src="{esc(r.get("coverLarge") or r.get("cover"))}"', 1)
    page = fill(page, 'r-kicker', f"{esc(r['catalog'])} · {esc(r['type'])}")
    page = fill(page, 'r-title', esc(r['title']))
    linked = []
    for i, n in enumerate(names):
        a = next((a for a in artists if norm(a['name']) == norm(n) or a['spotifyId'] in (r.get('artistIds') or [])[i:i + 1]), None)
        linked.append(f'<a href="artist-{a["slug"]}">{esc(n)}</a>' if a else esc(n))
    page = fill(page, 'r-artists', ' <span class="muted">×</span> '.join(linked))
    for k, v in (('r-cat', r['catalog']), ('r-type', r['type']), ('r-date', fmt_date(r.get('releaseDate')) or 'Not listed yet'), ('r-label', r.get('label') or 'Hyard Records')):
        page = fill(page, k, esc(v))
    if r.get('url'):
        page = attr(show(page, 'r-spotify'), 'r-spotify', 'href', r['url'])
        page = attr(show(page, 'r-all'), 'r-all', 'href', f"https://song.link/{r['url']}")
    tracks = r.get('tracks') or []
    if tracks:
        page = show(page, 'r-tracks-wrap')
        total = sum(t.get('durationMs') or 0 for t in tracks)
        page = fill(page, 'r-track-count', f"{len(tracks)} {'track' if len(tracks) == 1 else 'tracks'}{' · ' + dur(total) if total else ''}")
        rows = []
        for i, t in enumerate(tracks):
            extra = ', '.join(t.get('artists') or [])
            rows.append(track_row(i, t.get('number') or i + 1, t['title'], extra if extra != ', '.join(names) else '', t.get('durationMs'), t.get('url'), 70))
        page = fill(page, 'r-tracks', ''.join(rows))
    order = sorted(releases, key=lambda x: x['catalog'])
    i = order.index(r)
    prev, nxt = (order[i - 1] if i else None), (order[i + 1] if i + 1 < len(order) else None)
    page = fill(page, 'r-nav',
        (f'<a class="rel-step" href="{rel_url(prev)}" data-slide="left"><span class="mono muted">← {esc(prev["catalog"])}</span><span class="display">{esc(prev["title"])}</span></a>' if prev else '<span></span>')
        + (f'<a class="rel-step rel-step-next" href="{rel_url(nxt)}" data-slide="right"><span class="mono muted">{esc(nxt["catalog"])} →</span><span class="display">{esc(nxt["title"])}</span></a>' if nxt else '<span></span>'))
    # The page already has its content, so the "not found" text would only confuse crawlers
    page = re.sub(r'(<div class="empty" id="r-missing" hidden>).*?(</div>)', r'\1\2', page, count=1, flags=re.S)
    return set_ld(show(page, 'rel'), release_node(r, artists), crumbs(('Home', ''), ('Releases', 'releases'), (r['title'], rel_url(r))))

def artist_page(page, a, releases, artists):
    page = page.replace('<img id="p-photo" src="" alt=""', f'<img id="p-photo" src="{esc(a["image"])}" alt="{esc(a["name"])} profile picture"', 1)
    page = fill(page, 'p-name', esc(a['name']))
    page = fill(page, 'p-spotify-name', esc(a.get('spotifyName') or a['name']))
    page = attr(page, 'p-spotify', 'href', a['spotifyUrl'])
    page = fill(page, 'p-about', ''.join(f'<p>{esc(p)}</p>' for p in a.get('about') or []) or '<p class="muted">Bio coming soon.</p>')
    socials = [s for s in a.get('socials') or [] if s.get('url')]
    if socials:
        page = fill(show(page, 'p-socials'), 'p-socials', ''.join(
            f'<li><a class="social-chip mono" href="{esc(s["url"])}" target="_blank" rel="noopener" aria-label="{esc(a["name"])} on {esc(s["label"])}">'
            f'<svg aria-hidden="true"><use href="#i-{esc(s["icon"])}"/></svg><span>{esc(s["label"])}</span></a></li>' for s in socials))
    top = a.get('topTracks') or []
    if top:
        rows = []
        for i, t in enumerate(top):
            others = [n for n in t.get('artists') or [] if norm(n) not in (norm(a['name']), norm(a.get('spotifyName')))]
            rows.append(track_row(i, i + 1, t['title'], 'with ' + ', '.join(others) if others else '', t.get('durationMs'), t['url'], 50))
        page = fill(show(page, 'p-top-wrap'), 'p-top', ''.join(rows))
    mine = newest([r for r in releases if a in roster(r, artists)])
    page = fill(show(page, 'p-releases-wrap'), 'p-release-count', f'{len(mine)} on Hyard Records')
    page = fill(page, 'p-releases', ''.join(
        f'<a class="release" data-slide="up" style="--d:{(i % 4) * 90}ms" href="{rel_url(r)}"><div class="release-art">'
        f'<img src="{esc(r["cover"])}" alt="{esc(r["title"])} cover" width="300" height="300" loading="lazy">'
        '<svg class="release-go" aria-hidden="true"><use href="#i-arrow"/></svg></div>'
        f'<div class="release-meta"><span class="mono muted">{esc(r["catalog"])} · {esc(r["type"])}</span><h3 class="display">{esc(r["title"])}</h3>'
        f'<span class="mono">{esc(" × ".join(r.get("artists") or []))}</span></div></a>' for i, r in enumerate(mine)))
    if mine:
        page = re.sub(r'\n\s*<p class="empty mono muted" id="p-no-releases" hidden>.*?</p>', '\n      <p class="empty mono muted" id="p-no-releases" hidden></p>', page, count=1)
    page = re.sub(r'(<p class="empty mono muted" id="p-missing" hidden>).*?(</p>)', r'\1\2', page, count=1, flags=re.S)
    return set_ld(show(page, 'profile-body'), artist_node(a), crumbs(('Home', ''), ('Artists', 'artists'), (a['name'], f"artist-{a['slug']}")))

def noscript(page, before, inner):
    """A plain list for visitors and crawlers without JavaScript, placed before the given element."""
    page = re.sub(r'\n *<!--PLAIN-->.*?<!--/PLAIN-->', '', page, flags=re.S)
    i = page.index(before)
    i = page.rindex('\n', 0, i)
    return page[:i] + f'\n    <!--PLAIN--><noscript>{inner}</noscript><!--/PLAIN-->' + page[i:]

def release_li(r):
    return (f'<li><a href="{rel_url(r)}">{esc(r["title"])}</a> <span>{esc(" × ".join(r.get("artists") or []))}</span> '
            f'<span>{esc(r["catalog"])} · {esc(r["type"])} · {fmt_date(r.get("releaseDate"))}</span></li>')

# ---------- /facts and llms.txt ----------
def price(s):
    p = s.get('pricePerTrack')
    return (f'€{p:.2f}'.removesuffix('.00') + ' per track') if p else None

DO = [
    ('Releases music', 'We release singles, EPs and albums by our artists on Spotify, Apple Music and other streaming platforms.'),
    ('Listens to demos', 'Producers can send us unreleased music from a free account on this website.'),
    ('Produces, mixes and masters', 'Artists outside the label can book production, mixing and mastering.'),
    ('Makes audio plugins', 'We build plugins for Windows and Mac. AutoVox, a vocal chain plugin, is the first.'),
    ('Runs Hyard Radio', 'Hyard Radio is the label playlist on Spotify.'),
]
ABOUT_ARTIST = {
    'blurfnes': 'The project of Lovro Bedenk, who founded the label. Orchestral textures meet hard synth basses and analog synthesis.',
    'rave-saint': 'The project of Dominik, a producer who came to music production through the rave scene.',
    'nick': 'A Croatian producer working across hardstyle, metal, rock and video game music.',
}

def facts_main(releases, artists, services, socials, contacts, soon):
    order = sorted(r['catalog'] for r in releases)
    latest = newest(releases)[0]
    row = lambda k, v: f'        <div><dt class="mono muted">{k}</dt><dd class="mono">{v}</dd></div>\n'
    ext = lambda u, t: f'<a href="{esc(u)}" target="_blank" rel="noopener">{esc(t)}</a>'
    block = lambda id_, title, body: (f'\n    <section class="press-block" aria-labelledby="{id_}">\n      <div class="section-head"><h2 class="display" id="{id_}">'
                                      f'<span class="reveal"><span>{title}</span></span></h2></div>\n{body}    </section>\n')
    dl = lambda rows: f'      <dl class="facts" data-slide="up">\n{rows}      </dl>\n'
    out = ('    <div class="page-head">\n      <span class="mono muted" data-slide="right">Fact sheet</span>\n'
           '      <h1 class="display page-title"><span class="reveal"><span>What is Hyard Records?</span></span></h1>\n    </div>\n'
           f'    <section class="about-intro">\n      <p class="about-lead display" data-slide="up">{esc(LEAD)}</p>\n'
           f'      <div class="about-body" data-slide="up" style="--d:120ms">\n        <p>{esc(SOUND)}</p>\n'
           '        <p>The label releases music by its own artists, takes demos, offers production, mixing and mastering, and makes audio plugins.</p>\n      </div>\n    </section>\n')
    out += block('f-key', 'Key facts', dl(
        row('Name', 'Hyard Records') + row('Type', 'Independent record label') + row('Founded', '2024') + row('Founder', 'Lovro Bedenk (Blurfnes)')
        + row('Based in', 'Zagreb, Croatia') + row('Sound', 'Dark electronic')
        + row('Artists', ', '.join(f'<a href="artist-{a["slug"]}">{esc(a["name"])}</a>' for a in artists))
        + row('Releases', f'{len(releases)} ({order[0]} to {order[-1]})')
        + row('Latest release', f'<a href="{rel_url(latest)}">{esc(latest["title"])}</a>') + row('Website', '<a href="./">hyardrecords.com</a>')))
    out += block('f-do', 'What the label does', dl(''.join(row(k, v) for k, v in DO)))
    out += block('f-artists', 'Artists on the label', dl(''.join(
        row(f'<a href="artist-{a["slug"]}">{esc(a["name"])}</a>', esc(ABOUT_ARTIST.get(a['slug']) or (a.get('about') or [''])[0])) for a in artists)))
    out += block('f-services', 'Services and prices', dl(''.join(
        row(esc(s['name']), f'<span>{esc(s["summary"])}</span>' + (f' <strong>{price(s)}</strong>' if price(s) else '')) for s in services))
        + '      <p class="mono muted">There are also packages for EPs and albums. <a href="services">See all services</a></p>\n')
    out += block('f-plugins', 'Audio plugins', dl(row('<a href="autovox">AutoVox</a>', 'A vocal chain plugin with ten modules, from breath removal to reverb. The Analyze button sets them for your voice.')
        + row('Formats', 'VST3, AU and Standalone for Windows and Mac') + row('Status', 'Coming soon' if soon else 'Out now')))
    out += block('f-catalog', 'Full catalog', '      <ol class="tracklist">\n' + ''.join(
        f'        <li><a class="tl-row" href="{rel_url(r)}"><span class="mono muted tl-no">{r["catalog"][4:]}</span><span class="tl-main"><span class="tl-title">{esc(r["title"])}</span>'
        f'<span class="mono muted">{esc(" × ".join(r.get("artists") or []))} · {esc(r["type"])} · {fmt_date(r.get("releaseDate"))}</span></span></a></li>\n'
        for r in newest(releases)) + '      </ol>\n')
    out += block('f-links', 'Official profiles and contact', dl(
        ''.join(row(esc(s['name']), ext(s['url'], {'Spotify': 'Hyard Radio', 'Discord': 'Hyard server'}.get(s['name'], '@hyardrecords'))) for s in socials if s.get('url'))
        + row('X', ext(X_URL, '@hyardrecords'))
        + row('MusicBrainz', ext(MB_LABEL, 'Hyard Records'))
        + row('Discogs', ext(DISCOGS_LABEL, 'Hyard Records'))
        + ''.join(row(esc(c['title']), f'<a href="mailto:{esc(c["email"])}">{esc(c["email"])}</a>') for c in contacts if c.get('email') and c['id'] != 'privacy')
        + row('Demos', '<a href="contact">Send your demo</a>') + row('Logos and photos', '<a href="press">Press kit</a>')))
    return out

def llms(releases, artists, services, socials, contacts, soon):
    t = f'# Hyard Records\n\n> {LEAD}\n\n{SOUND}\n\n## Key facts\n- Type: independent record label\n- Founded: 2024 by Lovro Bedenk (Blurfnes)\n- Based in: Zagreb, Croatia\n'
    t += f'- Releases: {len(releases)}\n- Artists: {", ".join(a["name"] for a in artists)}\n\n## What the label does\n'
    t += ''.join(f'- {k}: {v}\n' for k, v in DO)
    t += ''.join(f'\n## {h}\n{b}' for h, b in [
        ('Main pages', ''.join(f'- [{n}]({SITE}/{u}): {d}\n' for n, u, d in [
            ('Fact sheet', 'facts', 'Everything about the label on one page'), ('About', 'about', 'The story and the sound'), ('Releases', 'releases', 'The full catalog'),
            ('Services', 'services', 'Production, mixing and mastering'), ('AutoVox', 'autovox', 'Vocal chain plugin' + (', coming soon' if soon else '')),
            ('Send your demo', 'contact', 'Demo guidelines and submissions'), ('Press kit', 'press', 'Logos, photos and bios'), ('Contact', 'get-in-touch', 'Email addresses')])),
        ('Artists', ''.join(f"- [{a['name']}]({SITE}/artist-{a['slug']}): {ABOUT_ARTIST.get(a['slug'], 'Artist on Hyard Records.')}\n" for a in artists)),
        ('Services', ''.join(f"- {s['name']}: {s['summary']}{' ' + price(s) + '.' if price(s) else ''}\n" for s in services)),
        ('Releases', ''.join(f"- [{r['title']}]({SITE}/{rel_url(r)}): {' × '.join(r.get('artists') or [])}, {r['type']}, {r['catalog']}, {fmt_date(r.get('releaseDate'))}\n" for r in newest(releases))),
        ('Official profiles', ''.join(f"- [{s['label']}]({s['url']})\n" for s in socials if s.get('url')) + f'- [X]({X_URL})\n- [MusicBrainz]({MB_LABEL})\n- [Discogs]({DISCOGS_LABEL})\n'),
        ('Contact', ''.join(f"- {c['title']}: {c['email']}\n" for c in contacts if c.get('email')))])
    return t
