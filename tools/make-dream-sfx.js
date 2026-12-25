#!/usr/bin/env node
// Sounds of the dream in Part 2 chapter 3 (placeholders, the author can replace the files under the same names):
//  audio/p2_drip.wav  - a drop of water in a big tiled hall;  audio/p2_glass.wav - a mirror breaking.
// Run: node tools/make-dream-sfx.js
'use strict';
const fs=require('fs'),path=require('path'),SR=22050;let seed=5;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
function save(name,out,gain=.85){let p=0;for(const v of out)p=Math.max(p,Math.abs(v));const N=out.length,b=Buffer.alloc(44+N*2);b.write('RIFF',0);b.writeUInt32LE(36+N*2,4);b.write('WAVE',8);b.write('fmt ',12);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*2,40);
 for(let i=0;i<N;i++)b.writeInt16LE(Math.round(out[i]/p*gain*32767),44+i*2);fs.writeFileSync(path.join(__dirname,'..','audio',name),b);console.log('audio/'+name,(b.length/1e3).toFixed(0)+' KB');}
{const o=new Float32Array(SR*2.2);const drop=(s,a,f)=>{for(let i=0;i<SR*.16&&s*SR+i<o.length;i++){const t=i/SR;o[Math.floor(s*SR)+i]+=a*Math.sin(2*Math.PI*(f+f*2.4*t/.16*.5)*t)*Math.exp(-t*26)*Math.min(1,t*400);}};
 drop(.01,1,620);for(let k=1;k<11;k++)drop(.01+k*.17+rnd()*.03,.5*Math.pow(.68,k),610+rnd()*30);save('p2_drip.wav',o,.8);}
{const o=new Float32Array(SR*1.4);for(let i=0;i<SR*.12;i++){const t=i/SR;o[i]+=(rnd()*2-1)*Math.exp(-t*30)*1.2;}
 for(let k=0;k<46;k++){const s=Math.floor((rnd()*rnd()*.8)*SR),f=2200+rnd()*5200,a=.12+rnd()*.3,q=14+rnd()*22;for(let i=0;i<SR*.4&&s+i<o.length;i++){const t=i/SR;o[s+i]+=a*Math.sin(2*Math.PI*f*t)*Math.exp(-t*q);}}save('p2_glass.wav',o,.7);}
