# Builds the single-file pages.
#   src/motion.js            -> pasted into both pages at /*@@MOTION@@*/
#   src/world.js, runner.js  -> pasted into the game at /*@@WORLD@@*/ and /*@@RUNNER@@*/
#   src/config.js            -> pasted into every page at /*@@CONFIG@@*/ (Supabase keys, coupon promo settings)
#   src/assets/*.png         -> inlined as data URIs where @@ASSET:name.png@@ appears
#   src/assets/negros/*      -> copied to negros-assets/ and listed in the game pages (painted art + route music, loaded on demand)
#   src/route.js             -> pasted into the game at /*@@ROUTE@@*/ (Negros Heritage Run: six-minute route + 90-second preview)
#   src/world3d.js           -> pasted into the game at /*@@WORLD3D@@*/; 3d.html turns it on, loading ./three-lite.mjs (src/vendor)
# Output: the v2 pages in output_dir, and the v4 Negros edition in output_dir/v4/
# Usage: python3 build.py [output_dir]   (default: repo root)
import base64, json, pathlib, re, shutil, sys
root = pathlib.Path(__file__).parent
src = root / 'src'
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root
out.mkdir(parents=True, exist_ok=True)
parts = {name: (src / f).read_text() for name, f in [('MOTION', 'motion.js'), ('WORLD', 'world.js'), ('RUNNER', 'runner.js'), ('CONFIG', 'config.js'), ('COUPONCARD', 'couponcard.js'), ('NEGROS', 'negros.js'), ('WORLD3D', 'world3d.js'), ('ROUTE', 'route.js')] if (src / f).exists()}
for code in parts.values():
    assert '</script' not in code
def asset(m):
    data = (src / 'assets' / m.group(1)).read_bytes()
    return 'data:image/png;base64,' + base64.b64encode(data).decode()
pages = ['index.html', 'phone.html', 'coupon.html', 'staff.html']
# painted art for the Negros pages lives in negros-assets/ next to the pages; the game loads it on demand
art_src, art_out = src / 'assets' / 'negros', out / 'negros-assets'
files = sorted(f.name for f in art_src.iterdir() if f.suffix in ('.png', '.jpg', '.webp')) if art_src.exists() else []
meta = json.loads((art_src / 'art.json').read_text()) if (art_src / 'art.json').exists() else {}
if art_out.exists(): shutil.rmtree(art_out)
art_out.mkdir(parents=True)
for f in art_src.iterdir():
    if f.suffix in ('.png', '.jpg', '.webp', '.mp3'): shutil.copyfile(f, art_out / f.name)
ART_JS = '<script>window.SR_NEGROS_ART = %s; window.SR_NEGROS_META = %s;</script>' % (json.dumps(files), json.dumps(meta))
for name in pages:
    html = (src / name).read_text()
    for key, code in parts.items():
        html = html.replace('/*@@%s@@*/' % key, code)
    html = re.sub(r'@@ASSET:([\w.\-]+)@@', asset, html)
    assert '@@' not in html.replace('@@MOTION@@', ''), 'unreplaced placeholder in ' + name
    if name == 'index.html': html = html.replace('<head>', '<head>\n' + ART_JS, 1)
    (out / name).write_text(html)
    if name == 'index.html':   # the 90-second Negros route preview: the same game, started in preview mode
        prev = html.replace('<head>', '<head>\n<script>window.SR_PREVIEW = "negros";</script>', 1)
        prev = re.sub(r'<title>[^<]*</title>', '<title>Stride Run V4 route preview</title>', prev, count=1)
        (out / 'negros.html').write_text(prev)
        # the 3D renderer prototype: the same game with a 2D/3D switch; Three.js (trimmed bundle) sits next to it
        p3d = html.replace('<head>', '<head>\n<script>window.SR_PREVIEW = "3d";</script>', 1)
        p3d = re.sub(r'<title>[^<]*</title>', '<title>Stride Run · 3D preview</title>', p3d, count=1)
        (out / '3d.html').write_text(p3d)
        shutil.copyfile(src / 'vendor' / 'three-lite.mjs', out / 'three-lite.mjs')
# /v4/ — the Negros edition: the same game with SR_EDITION = "v4" (painted look everywhere, the 6-minute
# Negros Heritage Run first, intensity levels, stop missions and stars); it gets its own copy of the art
v4 = out / 'v4'
if v4.exists(): shutil.rmtree(v4)
v4.mkdir()
for name in pages:
    html = (out / name).read_text()
    if name == 'index.html':
        html = html.replace('<head>', '<head>\n<script>window.SR_EDITION = "v4";</script>', 1)
        html = re.sub(r'<title>[^<]*</title>', '<title>Stride Run V4</title>', html, count=1)
        # link preview for Facebook, Messenger, WhatsApp, X: title, description and a gameplay picture
        site = 'https://miguelsharky214-tech.github.io/stride-run/v4/'
        desc = 'A free exercise game for kids: jump, squat and jog in front of your camera to run across Negros, from Silay to Canlaon. Phone or laptop, no app to install.'
        meta = ''.join(f'\n<meta {k}="{n}" content="{v}">' for k, n, v in [
            ('name', 'description', desc),
            ('property', 'og:type', 'website'), ('property', 'og:site_name', 'Stride Run'),
            ('property', 'og:title', 'Stride Run V4 – run across Negros with your whole body'),
            ('property', 'og:description', desc), ('property', 'og:url', site),
            ('property', 'og:image', site + 'og.jpg'), ('property', 'og:image:width', '1200'), ('property', 'og:image:height', '630'),
            ('property', 'og:image:alt', 'A painted kid running down a Bacolod street past MassKara dancers and inasal stalls'),
            ('name', 'twitter:card', 'summary_large_image')])
        html = html.replace('</title>', '</title>' + meta, 1)
    (v4 / name).write_text(html)
shutil.copytree(art_out, v4 / 'negros-assets')
shutil.copyfile(src / 'assets' / 'og-v4.jpg', v4 / 'og.jpg')
print('built', ', '.join(pages + ['negros.html', '3d.html']), '->', out, '| v4 edition ->', v4)
