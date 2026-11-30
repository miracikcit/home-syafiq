#!/bin/bash
# Hantar perubahan Home Syafiq ke semua phone: ./deploy.sh "apa yang diubah"
# Semak JS, naikkan versi, commit, push. Phone tunjuk "Versi baru Home Syafiq" bila dibuka semula.
set -e
cd "$(dirname "$0")"
MSG="${1:-Kemaskini Home Syafiq}"
for f in js/*.js sw.js; do
  node -e "new Function(require('fs').readFileSync(process.argv[1],'utf8'))" "$f" || { echo "RALAT JS dalam $f, tak dihantar"; exit 1; }
done
# semua skrip berkongsi satu skop global: nama const / let yang sama dalam dua fail = app tak jalan (30 Nov 2026)
node -e "const fs=require('fs');const fl=[...fs.readFileSync('index.html','utf8').matchAll(/src=\"(js\/[^\"?]+)/g)].map(m=>m[1]);new (require('vm').Script)(fl.map(f=>fs.readFileSync(f,'utf8')).join('\\n;\\n'))" || { echo "RALAT: nama global bertindih antara fail JS, tak dihantar"; exit 1; }
# nama function sama dalam dua fail = yang kemudian tindih yang awal TANPA ralat (30 Nov 2026: kCom)
DUP=$(grep -ohE "^(async )?function [A-Za-z_$][A-Za-z0-9_$]*" js/*.js | sed -E 's/^(async )?function //' | sort | uniq -d)
[ -n "$DUP" ] && { echo "RALAT: nama function bertindih: $DUP"; exit 1; }
grep -q "APPS_SCRIPT_URL" js/config.js && { echo "Alamat Apps Script belum diisi dalam js/config.js"; exit 1; }
if [ -z "$(git status --porcelain)" ]; then echo "Tiada perubahan."; exit 0; fi
./bump.sh
git add -A
git commit -q -m "$MSG" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -q
echo "Dihantar: $(grep -o "version: '[^']*'" js/config.js)"
if git diff --name-only HEAD~1 HEAD | grep -q '^apps-script/'; then
  echo "PERHATIAN: apps-script/Code.gs berubah. Mira perlu tampal dan Deploy > Manage deployments > versi baru."
fi
