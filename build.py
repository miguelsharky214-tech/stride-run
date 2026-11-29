# Builds the single-file pages: inlines src/motion.js into src/index.html and src/phone.html
import pathlib
root = pathlib.Path(__file__).parent
motion = (root / 'src/motion.js').read_text()
assert '</script' not in motion
for name in ['index.html', 'phone.html']:
    html = (root / 'src' / name).read_text()
    assert '/*@@MOTION@@*/' in html
    (root / name).write_text(html.replace('/*@@MOTION@@*/', motion))
print('built index.html and phone.html')
