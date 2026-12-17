#!/usr/bin/env bash
# Download the live GA7 exam bundle and patch it so Node can import its generators.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p vendor
printf 'export const html = () => "";\nexport const render = () => {};\n' > vendor/lit-stub.mjs
curl -sfA 'Mozilla/5.0' https://exam.sanand.workers.dev/exam-tds-2026-09-ga7.js -o vendor/ga7.orig.js
sed 's#https://cdn.jsdelivr.net/npm/lit-html@3/lit-html.js#./lit-stub.mjs#g' vendor/ga7.orig.js > vendor/ga7.mjs
# Expose the internal per-email generators (minified names from the 2026-12 build).
echo 'export{We,Ke,tt,at,ht,bt,St,Pt,qt,Bt,Yt,Be,Me,He,De,Ve,D,ue,Qe,rt,lt,mt,fe,yt,vt,ge,Tt,Ct,F,ye,jt,Mt,zt,Wt};' >> vendor/ga7.mjs
sha256sum vendor/ga7.orig.js
