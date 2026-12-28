#!/bin/sh
# Regenerates assets/data.js from the source site. Needs node, npm, python3, curl.
# The content belongs to the site's owner: get their permission before sharing it.
set -eu
here=$(cd "$(dirname "$0")" && pwd); work=$(mktemp -d); mkdir -p "$work/site" "$work/tools"
url=https://quntumcode.netlify.app
js=$(curl -sSf $url/ | grep -o '/assets/index-[^"]*\.js')
curl -sSf -o "$work/site/app.js" "$url$js"
cp "$here/extra.js" "$here/roadmap.json" "$work/tools/"
cp "$here/extract.js" "$here/nested.js" "$here/content.py" "$work/"; mv "$work/extract.js" "$work/tools/"
cd "$work" && npm i --silent acorn@8 --prefix tools >/dev/null
(cd tools && node extract.js ../site/app.js >/dev/null)
node nested.js >/dev/null
python3 -I content.py "$here/../assets/data.js"
node tools/extra.js site/app.js "$here/../assets/data.js"
