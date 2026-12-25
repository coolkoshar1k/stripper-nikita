#!/usr/bin/env node
// All-or-nothing edits and releases, so no session writes this boilerplate again.  node tools/patch.js edits.js
// edits.js (keep it in the scratchpad):
//   exports.edits=[['src/a.js','old text','new text'], ...];   every old text must occur exactly once, otherwise nothing is written
//   exports.release=`Title\n- line\n- line`;                   optional: next number (2.0 -> 2.1) in index.html, VERSION.txt, handoff.md + CHANGELOG section
'use strict';
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..'),P=require(path.resolve(process.argv[2])),F={};let bad=0;
const get=f=>F[f]??(F[f]=fs.readFileSync(path.join(R,f),'utf8'));
for(const [f,a,b] of P.edits||[]){const n=get(f).split(a).length-1;if(n!==1){console.log('FAIL ×'+n+' '+f+': '+a.slice(0,90).replace(/\n/g,'⏎'));bad++;continue;}F[f]=get(f).replace(a,()=>b);}
if(P.release){const old=get('VERSION.txt').trim(),v=old.replace(/\d+$/,n=>+n+1);for(const f of ['VERSION.txt','index.html','handoff.md'])F[f]=f==='VERSION.txt'?get(f).replace(old,v):get(f).replace(new RegExp('(верси[а-я]*[^\\d\\n]{0,8})'+old.replace(/\./g,'\\.')+'(?!\\d)','gi'),'$1'+v);
 const [title,...rest]=P.release.trim().split('\n');F['CHANGELOG.md']=get('CHANGELOG.md').trimEnd()+'\n\n## '+v+' — '+title+'\n'+rest.join('\n')+'\n';if(!bad)console.log(old+' → '+v);}
if(bad){console.log('nothing written');process.exit(1);}
for(const [f,t] of Object.entries(F))fs.writeFileSync(path.join(R,f),t);console.log('ok: '+Object.keys(F).join(', '));
