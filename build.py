"""Build Ensemble Tools into docs/ for GitHub Pages.

    python3 build.py

Each app becomes one self-contained HTML file (apart from the Adobe Fonts,
Google Fonts and opentype.js links it has always had):

    docs/rubato/index.html   Rubato – type in motion (unlisted)
    docs/tempo/index.html    Tempo – clock screen saver
    docs/tutti/index.html    Tutti – its own page, on the shared tokens and components
    docs/decentish/index.html  Decentish – prototype, copied after a syntax check
    docs/segue/index.html    Segue – framed loops for case studies (internal, unlisted)
    docs/text-to-image/index.html  Text to Image – Tutti's Type with a haze (client proof of concept, unlisted)
    docs/index.html          a small page linking to the listed tools (Tutti, Tempo)
    docs/rubato/0.9/         earlier versions kept live, from archive/

Rubato and Tempo each have their own type engine (rubato/engine.js,
tempo/engine.js), so a change to one never reaches the other or Tempo's exports.

Never edit docs/ by hand – change the sources and run this again.
"""
import os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(ROOT, 'docs')

def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()

def strip1(s):
    # files end with one newline; the script tags add their own
    return s[:-1] if s.endswith('\n') else s

# Earlier versions kept live next to the current one. Each archived file keeps
# its own settings (it reads the current app's the first time, then saves under
# its own prefix), so opening an old version never overwrites newer settings.
# Unlisted: off the front page (shared/home.html) and kept out of search engines (noindex),
# still live by URL. Rubato unlisted 3 Dec 2026 (Steve). Segue and Decentish are handled below.
UNLISTED = {'rubato'}

ARCHIVE = [('rubato', '0.9', 'archive/rubato-0.9.html', "const APP='rubato';", "const APP='rubato-0.9';")]

# Previews: a version to try before it goes live, at its own address (docs/<app>/next/), unlisted
# and not indexed. The live app is untouched. The file is the built page from the app's branch;
# delete it from preview/ (and this list) once the version is live.
PREVIEW = []   # e.g. ('tutti', 'next', 'preview/tutti-next.html') – Tutti 6.5 was previewed this way, 13–14 Nov

# Each app: page title, version, its markup, extra scripts that must keep their
# ids (Tempo's screen saver export copies #tempo-engine and #tempo-saver into
# the exported page), and the app files that go inside the shared wrapper.
APPS = {
    'rubato': dict(
        title='Rubato – by Ensemble', version='1.4.4',
        body='rubato/app.html', css='rubato/app.css',
        tagged=[('rubato-engine', 'rubato/engine.js')],
        before='shared/gif.js',
        parts=['rubato/controls.js', 'rubato/stage.js', 'rubato/app.js', 'rubato/export.js'],
    ),
    'tempo': dict(
        title='Tempo – by Ensemble', version='0.21',
        body='tempo/app.html', css='tempo/app.css',
        tagged=[('tempo-engine', 'tempo/engine.js'), ('tempo-saver', 'tempo/saver.js'),
                ('tempo-mac', 'tempo/mac/packager.js'), ('tempo-win', 'tempo/win/host.js'),
                ('tempo-mp4', 'tempo/vendor/mp4-muxer.js')],
        before='shared/gif.js',
        # promo.js: internal promo tools – remove before Tempo goes public (HANDOVER)
        parts=['tempo/app.js', 'tempo/promo.js'],

    ),
}

# Segue keeps its own frame (segue/frame.js) on the shared tokens and components, as Tutti
# does: the shared core is still tied to Rubato's settings and type engine. It takes the
# shared GIF encoder and Tempo's copy of mp4-muxer (MIT).
SEGUE = dict(
    title='Segue – by Ensemble', version='1.8.1',
    body='segue/app.html', css='segue/app.css',
    tagged=[('segue-engine', 'segue/engine.js'), ('segue-mp4', 'tempo/vendor/mp4-muxer.js'), ('segue-beatread', 'segue/beatread.js')],
    before='shared/gif.js',
    parts=['segue/frame.js', 'segue/app.js', 'segue/beat.js', 'segue/sound.js', 'segue/tone.js', 'segue/export.js'],
)

def build_segue(cfg):
    # the house (shared/house.css); Segue's own styles are written in its terms, so they come after it
    css = read('shared/house.css') + read(cfg['css'])
    body = read(cfg['body']).replace('{{version}}', cfg['version'])
    scripts = ''
    for sid, path in cfg['tagged']:
        scripts += f'<script id="{sid}">\n{strip1(read(path))}\n</script>\n'
    main = read(cfg['before']) + '\n\n' + read('shared/colour.js') + '\n' + "(()=>{\n'use strict';\nconst $=s=>document.querySelector(s);\n"
    for p in cfg['parts']:
        main += read(p)
    main += '})();'
    scripts += f'<script>\n{main}\n</script>\n'
    page = read('shared/page.html')
    page = page.replace('{{title}}', cfg['title']).replace('{{css}}', css)
    return page.replace('{{body}}', strip1(body)).replace('{{scripts}}', scripts)

def build_app(name, cfg):
    # Every tool loads the house first and its own CSS last, so the house is the
    # default everywhere and a tool can still differ on purpose where its job needs
    # it. Rubato and Tempo used to load the house last, which meant the house won
    # even where the tool meant to differ - the same rule behaved differently
    # depending on which tool you were in.
    css = read('shared/house.css')
    if cfg.get('css'):
        css += read(cfg['css'])
    body = read(cfg['body']).replace('{{version}}', cfg['version'])
    scripts = ''
    for sid, path in cfg['tagged']:
        scripts += f'<script id="{sid}">\n{strip1(read(path))}\n</script>\n'
    main = (read(cfg['before']) + '\n\n' if cfg['before'] else '')
    # the house colour picker (Segue 1.0) - a colour swatch opens it, not the browser's. Every tool
    # takes it now: it gained CMYK and a saved-colour library on 26 Nov, which were Tempo's reasons
    # for keeping one of its own.
    main += read('shared/colour.js') + '\n'
    main += "(()=>{\n'use strict';\nconst $=s=>document.querySelector(s);\n"
    main += f"const APP='{name}';\n"
    main += read('shared/core.js') + read('shared/view.js')
    for p in cfg['parts']:
        main += read(p)
    main += read('shared/core-end.js') + '})();'
    scripts += f'<script>\n{main}\n</script>\n'
    page = read('shared/page.html')
    page = page.replace('{{title}}', cfg['title']).replace('{{css}}', css)
    page = page.replace('{{body}}', strip1(body)).replace('{{scripts}}', scripts)
    return page

def check_scripts(name, html):
    """Parse every inline script with Node so a syntax slip fails the build."""
    blocks = re.findall(r'<script(?: id="[a-z-]+")?>\n(.*?)\n</script>', html, re.S)
    ok = True
    with tempfile.TemporaryDirectory() as tmp:
        for i, b in enumerate(blocks):
            p = os.path.join(tmp, f'b{i}.js')
            with open(p, 'w', encoding='utf-8') as f:
                f.write(b)
            r = subprocess.run(['node', '-e', "new Function(require('fs').readFileSync(process.argv[1],'utf8'))", p],
                               capture_output=True, text=True)
            if r.returncode:
                ok = False
                print(f'  {name}: script {i} has an error:\n{r.stderr.strip()}')
    return ok

def write(rel, text):
    p = os.path.join(DOCS, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(text)

# Fonts whose licences forbid public repositories and public servers (Timeless,
# for one) live in private/fonts/ – git-ignored, never committed. When they're
# there, a second build goes to site/ (also git-ignored): the same as docs/ but
# with those fonts embedded in Tempo's page as part of the app, never as files of
# their own. docs/ never gets them. What's deployed from site/, and how, is in
# LICENCES.md.
PRIVATE = os.path.join(ROOT, 'private/fonts')
SITE = os.path.join(ROOT, 'site')

def private_site():
    man = os.path.join(PRIVATE, 'fonts.json')
    if not os.path.exists(man):
        return
    import json, base64
    listed = json.load(open(man, encoding='utf-8')).get('fonts', [])
    fonts = [dict(f, data=base64.b64encode(open(os.path.join(PRIVATE, f['file']), 'rb').read()).decode()) for f in listed]
    shutil.rmtree(SITE, ignore_errors=True)
    shutil.copytree(DOCS, SITE)
    page = os.path.join(SITE, 'tempo/index.html')
    html = open(page, encoding='utf-8').read()
    tag = '<script id="tempo-builtin-fonts" type="application/json">' + json.dumps({'fonts': fonts}).replace('<', '\\u003c') + '</script>\n'
    assert html.count('<script id="tempo-engine">') == 1
    open(page, 'w', encoding='utf-8').write(html.replace('<script id="tempo-engine">', tag + '<script id="tempo-engine">'))
    print(f'site/: docs/ plus {len(fonts)} private fonts embedded in Tempo (git-ignored – see LICENCES.md)')

def main():
    ok = True
    for name, cfg in APPS.items():
        html = build_app(name, cfg)
        if name in UNLISTED:
            html = html.replace('<head>', '<head>\n<meta name="robots" content="noindex">', 1)
        ok = check_scripts(name, html) and ok
        write(f'{name}/index.html', html)
        print(f'{name} {cfg["version"]}: docs/{name}/index.html ({len(html.encode()) // 1024} KB)')
    html = build_segue(SEGUE)
    # unlisted and internal for now: kept out of search engines (take this out when Segue is listed)
    html = html.replace('<head>', '<head>\n<meta name="robots" content="noindex">', 1)
    ok = check_scripts('segue', html) and ok
    write('segue/index.html', html)
    print(f'segue {SEGUE["version"]}: docs/segue/index.html ({len(html.encode()) // 1024} KB, unlisted)')
    # Tempo's built-in fonts: whatever tempo/fonts/fonts.json lists, served next to
    # the app and loaded when switched on. Only fonts cleared to publish go here –
    # everything in docs/ is public.
    out = os.path.join(DOCS, 'tempo/fonts')
    shutil.rmtree(out, ignore_errors=True)
    man = os.path.join(ROOT, 'tempo/fonts/fonts.json')
    listed = []
    if os.path.exists(man):
        import json
        listed = json.load(open(man, encoding='utf-8')).get('fonts', [])
        os.makedirs(out)
        for f in listed:
            shutil.copyfile(os.path.join(ROOT, 'tempo/fonts', f['file']), os.path.join(out, f['file']))
        shutil.copyfile(man, os.path.join(out, 'fonts.json'))
    else:
        write('tempo/fonts/fonts.json', '{"fonts":[]}\n')
    print(f'tempo fonts: {len(listed)} built in')
    # Tempo's built-in presets: tempo/presets.json (the screen savers that ship),
    # in the same form as a "Download all" backup from the Presets card.
    pre = os.path.join(ROOT, 'tempo/presets.json')
    if os.path.exists(pre):
        import json
        n = len(json.load(open(pre, encoding='utf-8')).get('presets', []))
        shutil.copyfile(pre, os.path.join(DOCS, 'tempo/presets.json'))
    else:
        n = 0
        write('tempo/presets.json', '{"presets":[]}\n')
    print(f'tempo presets: {n} built in')
    # Tutti keeps its own page and script; it takes the shared tokens and components
    # (shared/house.css), the frame (tutti/frame.css, frame.js) and the
    # shared GIF encoder (shared/gif.js)
    html = read('tutti/index.html')
    for mark, text in [('/*{{shared-css}}*/', read('shared/house.css')),
                       ('/*{{tutti-css}}*/', read('tutti/frame.css')), ('/*{{tutti-frame}}*/', read('tutti/frame.js')),
                       ('/*{{shared-view}}*/', read('shared/view.js')),
                       ('/*{{shared-gif}}*/', read('shared/gif.js') + '\n' + read('shared/colour.js'))]:
        assert html.count(mark) == 1, mark
        html = html.replace(mark, strip1(text))
    ok = check_scripts('tutti', html) and ok
    write('tutti/index.html', html)
    print(f'tutti: docs/tutti/index.html ({len(html.encode()) // 1024} KB, on the shared tokens and components)')
    # Text to Image: a fork of Tutti 6.8 for a client proof of concept (10 Dec 2026) – type only, plus the
    # haze (text-to-image/haze.js, a WebGL pass) and its handles. Its own page, frame and styles, so a
    # change to Tutti never reaches it, and the other way round. Unlisted: noindex, off the front page.
    html = read('text-to-image/index.html')
    for mark, text in [('/*{{shared-css}}*/', read('shared/house.css')),
                       ('/*{{tti-css}}*/', read('text-to-image/frame.css')), ('/*{{tti-frame}}*/', read('text-to-image/frame.js')),
                       ('/*{{tti-haze}}*/', read('text-to-image/haze.js') + '\n' + read('text-to-image/hazeui.js')),
                       ('/*{{shared-view}}*/', read('shared/view.js')),
                       ('/*{{shared-gif}}*/', read('shared/gif.js') + '\n' + read('shared/colour.js'))]:
        assert html.count(mark) == 1, mark
        html = html.replace(mark, strip1(text))
    assert '<meta name="robots" content="noindex">' in html
    ok = check_scripts('text-to-image', html) and ok
    write('text-to-image/index.html', html)
    print(f'text-to-image: docs/text-to-image/index.html ({len(html.encode()) // 1024} KB, unlisted)')
    for app, ver, src in PREVIEW:
        if not os.path.exists(os.path.join(ROOT, src)):
            continue
        html = read(src)
        if '<meta name="robots"' not in html:
            html = html.replace('<head>', '<head>\n<meta name="robots" content="noindex">', 1)
        write(f'{app}/{ver}/index.html', html)
        print(f'{app} {ver}: docs/{app}/{ver}/index.html (preview, unlisted)')
    for app, ver, src, a, b in ARCHIVE:
        html = read(src)
        if html.count(a) != 1:
            print(f'  archive {src}: storage line not found'); ok = False
        html = html.replace(a, b)
        if app in UNLISTED and '<meta name="robots"' not in html:
            html = html.replace('<head>', '<head>\n<meta name="robots" content="noindex">', 1)
        write(f'{app}/{ver}/index.html', html)
        print(f'{app} {ver}: docs/{app}/{ver}/index.html (archived)')
    html = read('decentish/index.html')
    ok = check_scripts('decentish', html) and ok
    write('decentish/index.html', html)
    ver = re.search(r"const VERSION='([0-9.]+)'", html).group(1)
    print(f'decentish {ver}: docs/decentish/index.html ({len(html.encode()) // 1024} KB, copied after a syntax check)')
    # Decentish's own copy of the map (built weekly by the Decentish data workflow)
    data = os.path.join(ROOT, 'decentish', 'data')
    shutil.rmtree(os.path.join(DOCS, 'decentish', 'data'), ignore_errors=True)
    if os.path.isdir(data):
        shutil.copytree(data, os.path.join(DOCS, 'decentish', 'data'), ignore=shutil.ignore_patterns('seen.json'))
        n = len(os.listdir(os.path.join(data, 'cells'))) if os.path.isdir(os.path.join(data, 'cells')) else 0
        print(f'decentish data: docs/decentish/data/ ({n} cells)')
    # UI stream pages (reviews now, the component page later), copied as they are
    ui = os.path.join(ROOT, 'ui')
    if os.path.isdir(ui):
        shutil.rmtree(os.path.join(DOCS, 'ui'), ignore_errors=True)
        # the kit page's own source and Python cache are not pages: they were being
        # published alongside the site
        shutil.copytree(ui, os.path.join(DOCS, 'ui'),
                        ignore=shutil.ignore_patterns('__pycache__', '*.py', 'body.html'))
        print('ui: docs/ui/ (UI stream pages, unlisted)')
    # the component page: built from the kit itself, after the tools, so it can say
    # which of them each component is on screen in (ui/kit/make.py)
    sys.path.insert(0, os.path.join(ROOT, 'ui', 'kit'))
    import make as kitpage
    n_house, n_own = kitpage.build(DOCS)
    print(f'ui/kit: docs/ui/kit/ ({n_house} house classes, {n_own} belonging to one tool)')
    shutil.copyfile(os.path.join(ROOT, 'shared/home.html'), os.path.join(DOCS, 'index.html'))
    open(os.path.join(DOCS, '.nojekyll'), 'w').close()
    private_site()
    if not ok:
        sys.exit(1)

if __name__ == '__main__':
    main()
