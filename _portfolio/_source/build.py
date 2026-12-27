"""Construit le portfolio statique avec la seule bibliothèque standard."""
import argparse
import csv
import json
import re
import shutil
import struct
from html import escape
from pathlib import Path
from urllib.parse import quote

SOURCE = Path(__file__).resolve().parent
SITE = SOURCE.parent
PROJECTS = json.loads((SOURCE / 'projects.json').read_text(encoding='utf-8'))
PAPERS = json.loads((SOURCE / 'articles.json').read_text(encoding='utf-8'))
ICONS = (SOURCE / 'icons.svg').read_text(encoding='utf-8').rstrip()
ORIGIN = 'https://antonin-lfv.github.io'
GITHUB = 'https://github.com/antonin-lfv'
LINKEDIN = 'https://www.linkedin.com/in/antonin-lefevre'
MEDIUM = 'https://medium.com/@antoninlefevre45'
PHOTO = 'https://antonin-lfv.github.io/PhotographyWebsite/'
EMAIL = 'antoninlefevre45@icloud.com'
PAGES = {
    '': ('Accueil', 'Home'),
    'projects': ('Projets', 'Projects'),
    'publications': ('Articles', 'Articles'),
    'contact': ('Contact', 'Contact'),
}
FILTERS = {
    'all': ('Tous', 'All'), 'ai': ('IA', 'AI'), 'electronics': ('Électronique', 'Electronics'),
    'software': ('Logiciels', 'Software'), 'tutorial': ('Tutoriels', 'Tutorials'), 'other': ('Autres', 'Other'),
}
FEATURED_PAPERS = ('tinyml', 'qmeans')
READERS = {
    'tinyml': {
        'name': 'TinyML', 'title': 'La compression des modèles de deep learning pour le TinyML',
        'title_en': 'Compressing deep learning models for TinyML',
        'related': ('vibrations', 'qmeans'), 'cover': 'figure-39.png',
        'toc': [
            ('essor', 'Le TinyML', 'TinyML'),
            ('quantization', 'Quantification', 'Quantization'),
            ('pruning', 'Élagage', 'Pruning'),
            ('distillation', 'Distillation', 'Distillation'),
            ('architectures', 'MobileNetV2', 'MobileNetV2'),
            ('tinyspeech', 'TinySpeech', 'TinySpeech'),
            ('eliobot', 'ElioBot', 'ElioBot'),
            ('entrainement', 'Entraînement', 'Training'),
            ('commande', 'La commande vocale', 'Voice commands'),
            ('deploiement', 'Sur l’ESP32', 'On the ESP32'),
            ('references', 'Références', 'References'),
        ],
    },
    'ia-sante': {
        'name': 'IA & Santé', 'title': 'IA & Santé',
        'title_en': 'AI & Healthcare', 'download': 'IA-Sante', 'kind': 'Conférence',
        'related': ('ecg', 'simulation'),
        'toc': [
            ('histoire', 'Les débuts de l’IA', 'Early days of AI'),
            ('principes', 'Comment fonctionne l’IA\u202f?', 'How AI works'),
            ('cardiologie', 'Cardiologie', 'Cardiology'),
            ('chirurgie', 'Chirurgie', 'Surgery'),
            ('consultation', 'En consultation', 'In the clinic'),
            ('dermatologie', 'Dermatologie', 'Dermatology'),
            ('neurologie', 'Neurologie', 'Neurology'),
            ('oncologie', 'Oncologie', 'Oncology'),
            ('radiologie', 'Radiologie', 'Radiology'),
            ('futur', 'Médecine du futur', 'The future of medicine'),
            ('conclusion', 'Conclusion', 'Conclusion'),
        ],
    },
    'ecg': {
        'name': 'ECG', 'title': 'Générer des battements ECG avec un auto-encodeur variationnel',
        'title_en': 'Generating ECG beats with a variational autoencoder',
        'related': ('vibrations', 'tinyml'),
        'toc': [
            ('signal', 'Le signal ECG', 'The ECG signal'),
            ('modele', 'Le modèle', 'The model'),
            ('perte', 'La fonction de perte', 'Loss function'),
            ('architecture', 'L’architecture', 'Architecture'),
            ('experience', 'L’expérience', 'The experiment'),
            ('variations', 'Les variations', 'Signal changes'),
            ('limites', 'Les limites', 'Limitations'),
        ],
    },
    'vibrations': {
        'name': 'Vibrations', 'title': 'Auto-encodeur de débruitage pour la détection d’anomalies vibratoires',
        'title_en': 'Using a denoising autoencoder to detect anomalies in vibration data',
        'related': ('ecg', 'tinyml'),
        'toc': [
            ('signal', 'Le montage', 'The setup'),
            ('modele', 'Le débruitage', 'Denoising'),
            ('architecture', 'L’architecture', 'Architecture'),
            ('relecture', 'L’alerte', 'The alert'),
            ('experience', 'Les essais', 'Experiments'),
            ('position', 'La position du pic', 'Peak position'),
            ('limites', 'Les limites', 'Limitations'),
        ],
    },
    'simulation': {
        'name': 'Simulation', 'title': 'Simulation épidémiologique et modèles à compartiments',
        'title_en': 'Simulating epidemics with individual-based and compartmental models',
        'related': ('ecg', 'ia-sante'),
        'toc': [
            ('individus', 'Le modèle Python', 'The Python model'),
            ('parametres', 'Les paramètres', 'Parameters'),
            ('effectifs', 'Les effectifs', 'Population counts'),
            ('sir', 'Le modèle SIR', 'The SIR model'),
            ('pic', 'Le pic d’infections', 'Peak infections'),
            ('sidr', 'Le modèle SIDR', 'The SIDR model'),
            ('comparaison', 'La comparaison', 'Comparison'),
            ('conclusion', 'Conclusion', 'Conclusion'),
        ],
    },
    'qmeans': {
        'name': 'Q-Means', 'title': 'Q-Means, une approche quantique du clustering',
        'title_en': 'Q-Means, a quantum approach to clustering',
        'related': ('simulation', 'vibrations'), 'cover': 'figure-25.png',
        'toc': [
            ('kmeans', 'K-means', 'K-means'),
            ('quantique', 'Les qubits', 'Qubits'),
            ('grover', 'Grover', 'Grover’s algorithm'),
            ('distances', 'Les distances', 'Distances'),
            ('exemple', 'Le circuit en pratique', 'The circuit in practice'),
            ('comparaison', 'La comparaison', 'Comparison'),
            ('minimum', 'Le minimum', 'Finding the minimum'),
            ('qmeans', 'Q-Means', 'Q-Means'),
            ('discussion', 'Discussion', 'Discussion'),
            ('conclusion', 'Conclusion', 'Conclusion'),
            ('references', 'Références', 'References'),
        ],
    },
}


def reader_path(key):
    return 'publications/' + key


def bilingual(fr, en):
    if fr == en:
        return escape(fr)
    return f'<span lang="fr">{escape(fr)}</span><span lang="en">{escape(en)}</span>'


def icon(name):
    return f'<svg aria-hidden="true"><use href="#{name}"/></svg>'


def route(page, lang='fr'):
    return (page + '/' if page else '') + ('en.html' if lang == 'en' else 'index.html')


def navigation(current, root):
    links = []
    for page, labels in PAGES.items():
        attr = ' aria-current="page"' if current == page else ''
        links.append(f'<a href="{root}{route(page)}"{attr}>{bilingual(*labels)}</a>')
    return '\n      '.join(links)


def write_page(page, content, description, article_title=None, lang='fr'):
    root = '../' * len(Path(page).parts)
    canonical = ORIGIN + '/' + (page + '/' if page else '') + ('en.html' if lang == 'en' else '')
    labels = (article_title, article_title) if article_title else PAGES[page]
    titles = [escape(f'{t} — Antonin Lefevre') for t in labels] if page else [
        'Antonin Lefevre — Ingénieur IA et formateur technique',
        'Antonin Lefevre — AI engineer and technical trainer',
    ]
    socials = f'<a href="{GITHUB}">GitHub</a><a href="{LINKEDIN}">LinkedIn</a><a href="{MEDIUM}">Medium</a>'
    if page == 'contact':
        socials = f'<a href="{root}index.html">{bilingual("Retour à l’accueil", "Back home")}</a>'
    extra_head = ''
    switch = '<button id="language" hidden><span lang="fr">EN</span><span lang="en">FR</span></button>'
    if article_title:
        key = page.split('/')[-1]
        cover = READERS[key].get('cover', 'figure-1.png')
        other = 'fr' if lang == 'en' else 'en'
        switch_label = 'Lire en français' if lang == 'en' else 'Read in English'
        switch = f'<a id="language" href="{route("", other)}" hreflang="{other}" aria-label="{switch_label}">{other.upper()}</a>'
        extra_head = f'''
  <link rel="alternate" hreflang="fr" href="{ORIGIN}/{page}/">
  <link rel="alternate" hreflang="en" href="{ORIGIN}/{page}/en.html">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{escape(article_title)}">
  <meta property="og:description" content="{escape(description)}">
  <meta property="og:url" content="{canonical}">
  <meta property="og:image" content="{ORIGIN}/assets/{key}/{cover}">
  <link rel="stylesheet" href="{root}reader.css">
  <link rel="stylesheet" href="{root}{key}-chart.css">
  <script defer src="{root}reader.js?v=3"></script>
  <script defer src="{root}{key}-chart.js?v=2"></script>'''
        if (SITE / f'{key}.css').is_file():
            extra_head += f'\n  <link rel="stylesheet" href="{root}{key}.css">'
    html = f'''<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title data-fr="{titles[0]}" data-en="{titles[1]}">{titles[0]}</title>
  <meta name="description" content="{escape(description)}">
  <link rel="canonical" href="{canonical}">
  <link rel="icon" href="{root}assets/mark.svg" type="image/svg+xml">
  <script>
    try {{
      const requested = new URLSearchParams(location.search).get('lang');
      const reader = {str(bool(article_title)).lower()};
      const preference = requested || (reader ? document.documentElement.lang : localStorage.getItem('antonin-lang'));
      if (reader && ['en', 'fr'].includes(preference) && preference !== document.documentElement.lang) {{
        const target = new URL(preference === 'en' ? 'en.html' : 'index.html', location.href);
        target.search = location.search;
        target.hash = location.hash;
        location.replace(target);
      }} else if (preference === 'en') document.documentElement.lang = 'en';
    }} catch {{ /* Le stockage peut être désactivé. */ }}
  </script>
  <link rel="stylesheet" href="{root}style.css">
  <script defer src="{root}site.js?v=2"></script>
  <script defer src="{root}analytics.js?v=4"></script>{extra_head}
</head>
<body id="top">
{ICONS}
  <a class="skip" href="#main">{bilingual('Aller au contenu', 'Skip to content')}</a>
  <header class="wrap">
    <a class="wordmark" href="{root}index.html"><img src="{root}assets/mark.svg" width="24" height="24" alt="">Antonin Lefevre</a>
    <nav id="nav" aria-label="Navigation">
      {navigation(page.split('/')[0], root)}
    </nav>
    {switch}
    <button id="menu-button" aria-controls="nav" aria-expanded="false" aria-label="Menu" hidden>{icon("menu")}</button>
  </header>
  <main class="wrap {'reader' if article_title else page or 'home'}" id="main">
{content}
  </main>
  <footer class="wrap">
    <div>{socials}</div>
    <button id="privacy" aria-controls="consent" aria-expanded="false" hidden>{bilingual('Gérer les cookies', 'Cookie settings')}</button>
    <a href="#top">{bilingual('Retour en haut', 'Back to top')}{icon('up')}</a>
  </footer>
  <aside id="consent" aria-labelledby="consent-title" hidden>
    <div class="wrap">
      <div>
        <strong id="consent-title">{bilingual('Mesure d’audience', 'Site analytics')}</strong>
        <p id="consent-description">
          {bilingual('Avec ton accord, Google Analytics utilise des cookies pour compter les visites et savoir quelles pages sont consultées.', 'With your permission, Google Analytics uses cookies to count visits and see which pages people read.')}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noreferrer">{bilingual('Comment Google utilise les données', 'How Google uses data')}</a>
        </p>
      </div>
      <div class="choices" role="group" aria-labelledby="consent-title" aria-describedby="consent-description">
        <button class="button" id="decline">{bilingual('Refuser', 'Decline')}</button>
        <button class="button" id="accept">{bilingual('Accepter', 'Accept')}</button>
      </div>
    </div>
  </aside>
</body>
</html>
'''
    output = DEST / route(page, lang)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding='utf-8')


def project_grid(home=False):
    items = []
    heading, root = ('h3', '') if home else ('h2', '../')
    for idx, project in enumerate(PROJECTS[:2] if home else PROJECTS):
        categories = ' '.join(project['categories'])
        image = project['image']
        assert (SITE / 'assets' / image).is_file()
        frame = 'art eliobot' if image == 'eliobot.jpg' else 'art'
        loading = 'lazy' if home or idx >= 3 else 'eager'
        items.append(f'''      <a data-category="{categories}" href="{escape(project['url'])}">
        <div class="{frame}"><img src="{root}assets/{image}" alt="" loading="{loading}"></div>
        <{heading}>{bilingual(**project['title'])}{icon('out')}</{heading}>
        <p>{bilingual(**project['description'])}</p>
      </a>''')
    return '<div class="grid work">\n' + '\n'.join(items) + '\n    </div>'


def paper_link(p, root=''):
    return root + 'assets/pdf/' + quote(p['pdf'])


def paper_image(p, root):
    filename = f"paper-{p['id']}.webp"
    assert (SITE / 'assets' / filename).is_file()
    return f'<img src="{root}assets/{filename}" alt="" loading="lazy">'


def info(p):
    return f'<time>{p["year"]}</time> · {p["pages"]} pages'


def article_preview(p):
    web = p['id'] in READERS
    url = route(reader_path(p['id'])) if web else paper_link(p)
    action = bilingual('Lire l’article', 'Read article') if web else 'PDF<span lang="en"> in French</span>'
    attr = ' data-reader' if web else ''
    return f'''      <a href="{url}" hreflang="fr"{attr}>
        <div class="art paper-art">{paper_image(p, '')}</div>
        <h3>{bilingual(**p['title'])}{icon('right' if web else 'out')}</h3>
        <p>{bilingual(**p['description'])}</p>
        <span class="meta">{info(p)} · {action}</span>
      </a>'''


def home():
    intro = (SOURCE / 'home.html').read_text(encoding='utf-8').format(
        projects=route('projects'), publications=route('publications'),
        github=GITHUB, linkedin=LINKEDIN, github_icon=icon('github'), linkedin_icon=icon('linkedin'),
        github_label=bilingual('Voir GitHub', 'View GitHub'), linkedin_label=bilingual('Voir LinkedIn', 'View LinkedIn'))
    papers = {p['id']: p for p in PAPERS}
    previews = '\n'.join(article_preview(papers[key]) for key in FEATURED_PAPERS)
    return intro + f'''
    <section>
      <div class="heading">
        <h2>{bilingual('Projets', 'Projects')}</h2>
        <a class="button more" href="{route('projects')}">{bilingual('Voir tous les projets', 'View all projects')}{icon('right')}</a>
      </div>
      {project_grid(home=True)}
    </section>
    <section>
      <div class="heading">
        <h2>Articles</h2>
        <a class="button more" href="{route('publications')}">{bilingual('Voir tous les articles', 'View all articles')}{icon('right')}</a>
      </div>
      <div class="grid reading">
{previews}
      </div>
    </section>'''


def projects():
    choices = '\n        '.join(
        f'<button data-filter="{key}" aria-pressed="{str(key == "all").lower()}">{bilingual(*names)}</button>'
        for key, names in FILTERS.items())
    return f'''    <div class="heading">
      <h1>{bilingual('Projets', 'Projects')}</h1>
      <div id="filters" role="group" aria-labelledby="filter-label" hidden>
        <span class="sr" id="filter-label">{bilingual('Filtrer les projets', 'Filter projects')}</span>
        {choices}
      </div>
    </div>
    <p class="sr" aria-live="polite" id="result-count"></p>
    {project_grid()}'''


def paper_row(p, root='../', lang='fr'):
    extra = ''
    url = paper_link(p, root)
    label = bilingual('Lire le PDF', 'Read PDF') + icon('out')
    suffix = '<span class="sr"> (PDF)</span>'
    web = p['id'] in READERS
    attr = ' data-reader' if web else ''
    if web:
        extra = f'<a href="{url}" hreflang="fr">PDF{icon("out")}</a>'
        url = root + route(reader_path(p['id']), lang)
        label = bilingual('Lire l’article', 'Read article') + icon('right')
        suffix = ''
    if 'medium' in p:
        extra += f'<a href="{p["medium"]}" hreflang="fr">Medium{icon("out")}</a>'
    if 'doi' in p:
        extra += f'<a href="https://doi.org/{p["doi"]}">{bilingual("Chapitre", "Book chapter")}{icon("out")}</a>'
    summary = f'<p>{bilingual(**p["description"])}</p>' if 'description' in p else ''
    return f'''      <li>
        <div class="cover">{paper_image(p, root)}</div>
        <div class="summary">
          <h2><a href="{url}" hreflang="{lang if web else 'fr'}"{attr}>{bilingual(**p["title"])}{suffix}</a></h2>
          {summary}
          <div class="links"><span class="meta">{info(p)}</span>{extra}</div>
        </div>
        <span class="read" aria-hidden="true">{label}</span>
      </li>'''


def publications():
    selected = '\n'.join(paper_row(p) for p in PAPERS if not p.get('archive'))
    archives = '\n'.join(paper_row(p) for p in PAPERS if p.get('archive'))
    return f'''    <div class="heading">
      <h1>Articles</h1>
      <p lang="en">PDFs, Medium posts and archives are in French.</p>
    </div>
    <ul class="papers">
{selected}
    </ul>
    <details>
      <summary>Archives{icon('plus')}</summary>
      <ul class="papers">
{archives}
      </ul>
    </details>'''


def contact():
    networks = [(LINKEDIN, 'LinkedIn'), (GITHUB, 'GitHub'), (MEDIUM, 'Medium'),
                (PHOTO, bilingual('Astrophotographie', 'Astrophotography'))]
    rows = '\n      '.join(f'<a href="{url}">{name}{icon("out")}</a>' for url, name in networks)
    return f'''    <section>
      <h1>{bilingual("Me contacter", "Get in touch")}</h1>
      <p lang="fr">Tu prépares une formation, tu as un projet en tête ou une question sur un article ? Écris-moi.</p>
      <p lang="en">Planning a workshop, starting a project or curious about something I wrote? Send me an email.</p>
      <div class="email">
        <a href="mailto:{EMAIL}">{EMAIL}</a>
        <button id="copy-button" hidden>{icon("copy")}<span class="sr">{bilingual("Copier l’adresse", "Copy email address")}</span></button>
        <span id="feedback" aria-live="polite"></span>
      </div>
    </section>
    <div class="networks">
      {rows}
    </div>'''


def ecg_chart(folder):
    chart = (folder / 'ecg-chart.html').read_text(encoding='utf-8')
    with (SOURCE / 'ecg-chart.csv').open() as f:
        traces = [list(map(float, row)) for row in csv.reader(f)]
    assert len(traces) == 30 and all(len(row) == 250 and row.index(max(row)) == 115 for row in traces)
    chart = chart.replace('__ECG_DATA__', json.dumps(traces, allow_nan=False, separators=(',', ':')))
    return chart


def webp_size(path):
    # Les aperçus sont encodés en WebP sans perte (VP8L).
    with path.open('rb') as f:
        header = f.read(25)
    if header[8:16] != b'WEBPVP8L' or header[20] != 47:
        raise ValueError(f'Aperçu WebP invalide {path}')
    bits = int.from_bytes(header[21:25], 'little')
    return 1 + (bits & 16383), 1 + ((bits >> 14) & 16383)


def reader(key, config, lang):
    english = lang == 'en'
    folder = SOURCE / 'en' if english else SOURCE
    papers = {p['id']: p for p in PAPERS}
    article = papers[key]
    name = escape('AI & Healthcare' if english and key == 'ia-sante' else config['name'])
    pdf = paper_link(article, '../../')
    body = (folder / f'{key}.html').read_text(encoding='utf-8')
    year = article['year']
    if english:
        note = f'{year} {"talk" if key == "ia-sante" else "project"} · Revised edition'
    else:
        note = f'{config.get("kind", "Projet")} de {year} · Édition révisée'
    byline = (SOURCE / 'byline.html').read_text(encoding='utf-8').format(note=note)
    assert body.count('{byline}') == 1
    body = body.replace('{byline}', byline)
    if key == 'ecg':
        body = body.replace('{chart}', ecg_chart(folder))
    elif key in ('qmeans', 'ia-sante', 'tinyml'):
        assert body.count('{interactive}') == 1
        body = body.replace('{interactive}', (folder / f'{key}-chart.html').read_text(encoding='utf-8'))
    # Réserver la place des graphiques avant leur chargement et permettre leur lecture sans JS.
    def size_figure(match):
        src = match[1]
        with (SITE / 'assets' / key / Path(src).name).open('rb') as f:
            w, h = struct.unpack('>II', f.read(24)[16:])
        return f'<img src="{src}" width="{w}" height="{h}"'
    body = re.sub(r'<img\s+src="([^"]+\.png)"(?![^>]*\bwidth=)', size_figure, body)
    sections = [('introduction', 'Introduction')]
    sections += [(anchor, en if english else fr) for anchor, fr, en in config['toc']]
    for anchor, _ in sections:
        if f'id="{anchor}"' not in body:
            raise ValueError(f'Ancre inconnue {key}#{anchor}')
    toc = '\n'.join(f'<a href="#{anchor}">{text}</a>' for anchor, text in sections)
    related = '\n'.join(paper_row(papers[item], '../../', lang) for item in config['related'])
    pages = []
    for i in range(1, article['pages'] + 1):
        path = f'assets/{key}/page-{i}.webp'
        width, height = webp_size(SITE / path)
        pages.append(f'<img src="../../{path}" width="{width}" height="{height}" alt="{name} · Page {i}" loading="lazy">')
    content = (SOURCE / 'reader.html').read_text(encoding='utf-8').format(
        body=body, toc=toc, pdf=pdf, related=related, pages=''.join(pages), name=name, locale='en-US' if english else 'fr-FR',
        filename=escape(config.get('download', config['name'])),
        previous=bilingual('Page précédente', 'Previous page'), following=bilingual('Page suivante', 'Next page'),
        enlarge=bilingual('Agrandir', 'Zoom'), plus=icon('plus'),
        arrow=icon('right'), close=icon('close'), download=icon('download'),
        summary=bilingual('Sommaire', 'Contents'), back=bilingual('Tous les articles', 'All articles'),
        open_pdf=bilingual('Voir le PDF', 'PDF (FR)'), save_pdf=bilingual('Télécharger le PDF', 'Download PDF in French'),
        also=bilingual('À lire aussi', 'Related articles'), dismiss=bilingual('Fermer', 'Close'))
    write_page(reader_path(key), content, article['description'][lang], article_title=config['title_en' if english else 'title'], lang=lang)


def copy_assets():
    # Dans le dépôt, les PDF sont partagés avec les anciennes pages Jekyll.
    # L'archive autonome contient les mêmes fichiers à côté des illustrations.
    pdf_dir = SITE / 'assets/pdf'
    if SITE.name == '_portfolio' and (SITE.parent / 'assets/pdf').is_dir():
        pdf_dir = SITE.parent / 'assets/pdf'
    assets = {'mark.svg', 'dm-sans.ttf', 'OFL.txt', 'antonin.jpg'}
    assets.update(p['image'] for p in PROJECTS)
    assets.update(f'paper-{p["id"]}.webp' for p in PAPERS)
    files = [SITE / name for name in ('style.css', 'site.js', 'analytics.js', 'reader.css', 'reader.js')]
    for key, config in READERS.items():
        folder = SITE / 'assets' / key
        if not (folder / config.get('cover', 'figure-1.png')).is_file():
            raise ValueError(f'Illustration manquante pour {key}')
        if (SITE / f'{key}.css').is_file():
            files.append(SITE / f'{key}.css')
        files.extend(SITE / f'{key}-chart.{extension}' for extension in ('css', 'js'))
        files.extend(path for path in sorted(folder.rglob('*')) if path.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp', '.svg'))
    files.extend(SITE / 'assets' / name for name in sorted(assets))
    copies = [(src, DEST / src.relative_to(SITE)) for src in files]
    for paper in PAPERS:
        name = paper['pdf']
        src = pdf_dir / name
        target = DEST / 'assets/pdf' / name
        with src.open('rb') as pdf:
            if pdf.read(5) != b'%PDF-':
                raise ValueError(f'PDF invalide : {name}')
        copies.append((src, target))
    for src, target in copies:
        if not src.is_file():
            raise FileNotFoundError(src)
        if src != target:
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, target)


def write_index_files():
    urls = [f'{ORIGIN}/{page}/' if page else ORIGIN + '/' for page in (*PAGES, *map(reader_path, READERS))]
    urls.extend(f'{ORIGIN}/{reader_path(key)}/en.html' for key in READERS)
    entries = ''.join(f'  <url><loc>{url}</loc></url>\n' for url in urls)
    (DEST / 'sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + entries + '</urlset>\n', encoding='utf-8')
    (DEST / 'robots.txt').write_text(
        f'User-agent: *\nDisallow:\n\nSitemap: {ORIGIN}/sitemap.xml\n', encoding='utf-8')
    (DEST / '404.html').write_text('''<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page introuvable — Antonin Lefevre</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <main class="wrap contact">
    <h1>Page introuvable</h1>
    <p><a href="/">Retour à l’accueil</a> · <a href="/publications/">Voir les articles</a></p>
  </main>
</body>
</html>
''', encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=SITE, help='Dossier de sortie du site')
    DEST = parser.parse_args().output.resolve()
    copy_assets()
    write_index_files()
    write_page('', home(), 'Antonin Lefevre, ingénieur IA et formateur technique. Mes projets et mes articles sur l’IA, la robotique et l’astrophotographie.')
    write_page('projects', projects(), 'Les projets d’Antonin Lefevre en IA, électronique, développement logiciel et astrophotographie.')
    write_page('publications', publications(), 'Les articles techniques d’Antonin Lefevre sur le TinyML, QMeans, le traitement du signal et la simulation.')
    write_page('contact', contact(), 'Contacter Antonin Lefevre pour une formation technique, un projet ou une question sur un article.')
    for key, config in READERS.items():
        reader(key, config, 'fr')
        reader(key, config, 'en')
