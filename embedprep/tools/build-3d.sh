#!/bin/sh
# Bundles tools/scene3d.src.js (with Three.js, MIT) into assets/scene3d.js. Needs npm.
set -eu
here=$(cd "$(dirname "$0")" && pwd); work=$(mktemp -d)
cp "$here/scene3d.src.js" "$work/"; cd "$work"; npm i --silent three@0.170 esbuild@0.24 >/dev/null
./node_modules/.bin/esbuild scene3d.src.js --bundle --minify --format=iife --global-name=S3D --legal-comments=eof --log-level=warning --outfile="$here/../assets/scene3d.js"
