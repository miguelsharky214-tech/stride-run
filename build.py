# Builds the single-file pages.
#   src/motion.js            -> pasted into both pages at /*@@MOTION@@*/
#   src/world.js, runner.js  -> pasted into the game at /*@@WORLD@@*/ and /*@@RUNNER@@*/
#   src/config.js            -> pasted into every page at /*@@CONFIG@@*/ (Supabase keys, coupon promo settings)
#   src/assets/*.png         -> inlined as data URIs where @@ASSET:name.png@@ appears
# Usage: python3 build.py [output_dir]   (default: repo root)
import base64, pathlib, re, sys
root = pathlib.Path(__file__).parent
src = root / 'src'
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root
out.mkdir(parents=True, exist_ok=True)
parts = {name: (src / f).read_text() for name, f in [('MOTION', 'motion.js'), ('WORLD', 'world.js'), ('RUNNER', 'runner.js'), ('CONFIG', 'config.js'), ('COUPONCARD', 'couponcard.js'), ('NEGROS', 'negros.js')] if (src / f).exists()}
for code in parts.values():
    assert '</script' not in code
def asset(m):
    data = (src / 'assets' / m.group(1)).read_bytes()
    return 'data:image/png;base64,' + base64.b64encode(data).decode()
pages = ['index.html', 'phone.html', 'coupon.html', 'staff.html']
for name in pages:
    html = (src / name).read_text()
    for key, code in parts.items():
        html = html.replace('/*@@%s@@*/' % key, code)
    html = re.sub(r'@@ASSET:([\w.\-]+)@@', asset, html)
    assert '@@' not in html.replace('@@MOTION@@', ''), 'unreplaced placeholder in ' + name
    (out / name).write_text(html)
    if name == 'index.html':   # the 60-second Negros route preview: the same game, started in preview mode
        prev = html.replace('<head>', '<head>\n<script>window.SR_PREVIEW = "negros";</script>', 1)
        prev = re.sub(r'<title>[^<]*</title>', '<title>Stride Run · Negros route preview</title>', prev, count=1)
        (out / 'negros.html').write_text(prev)
print('built', ', '.join(pages + ['negros.html']), '->', out)
