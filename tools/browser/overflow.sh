#!/bin/bash
# overflow.sh : print the app panel root width vs the host column width (run after panel.sh ... expand, inside with-browser)
D=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser
$D/step.sh 'const e=sqDeepText(/^(Not complete yet|Complete:|Containment received|First reply|Waiting for|Accepted\.|The problem came back|No repeat in|Closed as effective|Reviewing the reply|The review didn)/); if(!e) return "no headline found"; let p=e, chain=[]; for(let i=0;i<14&&p;i++){ const r=p.getBoundingClientRect(); chain.push((r.left|0)+"-"+(r.right|0)); p=p.parentElement; } return "headline ancestors (left-right): "+chain.join(" < ");'
