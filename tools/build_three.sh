#!/bin/sh
# Rebuilds src/vendor/three-lite.mjs: only the parts of Three.js the 3D renderer uses, minified (MIT licence kept).
# Needs Node. Usage: sh tools/build_three.sh
set -e
D=$(mktemp -d); cp "$(dirname "$0")/three-lite-entry.js" "$D/entry.js"; cd "$D"
npm init -y >/dev/null; npm i three@0.187.0 esbuild >/dev/null
npx esbuild entry.js --bundle --format=esm --minify --legal-comments=inline --outfile=three-lite.mjs
cp three-lite.mjs "$OLDPWD/$(dirname "$0")/../src/vendor/three-lite.mjs"
