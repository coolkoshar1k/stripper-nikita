#!/usr/bin/env node
// Own sounds of Part 2 chapter 4 (placeholders without licence questions, the author can replace the files under the same names):
//   audio/part2/own_memory.wav  a frozen memory: muffled drone, glass tones played backwards
//   audio/part2/own_forest.wav  the winter forest: wind, low hum, a far howl
//   audio/p2_crack.wav  the memory cracks     audio/p2_rewind.wav  time runs back
//   audio/p2_giggle.wav Nagrada's chuckle     audio/p2_ignite.wav  a campfire catches
// Run: node tools/make-ch4-sounds.js
'use strict';
const fs=require('fs'),path=require('path'),SR=22050,TAU=Math.PI*2;let seed=21;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
function save(name,x,gain){let p=1e-6;for(const v of x)p=Math.max(p,Math.abs(v));const N=x.length,b=Buffer.alloc(44+N*2);b.write('RIFF',0);b.writeUInt32LE(36+N*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*2,40);
 for(let i=0;i<N;i++)b.writeInt16LE(Math.round(x[i]/p*gain*32767),44+i*2);fs.writeFileSync(path.join(__dirname,'../audio',name),b);console.log(name,(N/SR).toFixed(1)+' s',(b.length/1e6).toFixed(1)+' MB');}
// low-passed noise that loops without a seam
function noise(N,cut){const F=SR,o=new Float32Array(N+F);let a=0,b=0;for(let i=0;i<N+F;i++){a+=((rnd()*2-1)-a)*cut;b+=(a-b)*cut;o[i]=b;}for(let i=0;i<F;i++){const k=i/F;o[i]=o[i]*Math.sqrt(k)+o[N+i]*Math.sqrt(1-k);}return o.subarray(0,N);}
const T=40,N=T*SR,loop=h=>Math.round(h*T)/T; // whole periods in the loop
{const x=new Float32Array(N),air=noise(N,.02);
 for(const [h,a] of [[55,.3],[82.4,.2],[110.3,.12],[164.8,.06]]){const H=loop(h),L=loop(.05+a*.3);for(let i=0;i<N;i++)x[i]+=Math.sin(TAU*H*i/SR)*a*(.65+.35*Math.sin(TAU*L*i/SR+h));}
 for(let k=0;k<14;k++){const s=Math.floor(k/14*N+rnd()*SR),f=[440,523.3,659.3,784,987.8][Math.floor(rnd()*5)],D=2.6*SR;for(let i=0;i<D;i++){const q=i/D;x[(s+i)%N]+=Math.sin(TAU*f*i/SR)*q*q*q*(q>.985?(1-q)/.015:1)*.09;}}
 for(let i=0;i<N;i++)x[i]+=air[i]*2.4;save('part2/own_memory.wav',x,.6);}
{const x=new Float32Array(N),w=noise(N,.06),low=noise(N,.012),G=[loop(.07),loop(.11),loop(.19)];
 for(let i=0;i<N;i++){const t=i/SR,g=.45+.3*Math.sin(TAU*G[0]*t)+.2*Math.sin(TAU*G[1]*t+1.7)+.12*Math.sin(TAU*G[2]*t+.6);x[i]=w[i]*2.1*Math.max(.08,g)+low[i]*3.4+Math.sin(TAU*loop(41.2)*t)*.1+Math.sin(TAU*loop(43.7)*t)*.08;}
 for(const s0 of [11,29]){let ph=0;const D=4.5*SR;for(let i=0;i<D;i++){const q=i/D;ph+=TAU*(250+110*Math.sin(Math.PI*q)+4*Math.sin(TAU*5*i/SR))/SR;x[(s0*SR+i)%N]+=Math.sin(ph)*Math.sin(Math.PI*q)**2*.05;}}
 save('part2/own_forest.wav',x,.65);}
{const x=new Float32Array(SR*1.1);for(let k=0;k<16;k++){const s=Math.floor(k*k*.0022*SR),a=1-k/20;for(let i=0;i<SR*.05&&s+i<x.length;i++)x[s+i]+=(rnd()*2-1)*Math.exp(-i/SR*(90+rnd()*20))*a;}
 for(let k=0;k<9;k++){const s=Math.floor(rnd()*.4*SR),f=2600+rnd()*3800;for(let i=0;i<SR*.5&&s+i<x.length;i++)x[s+i]+=Math.sin(TAU*f*i/SR)*Math.exp(-i/SR*16)*.16;}save('p2_crack.wav',x,.7);}
{const D=2.4,x=new Float32Array(SR*D);let ph=0,a=0;for(let i=0;i<x.length;i++){const q=i/x.length,wob=Math.sin(TAU*(9+q*16)*i/SR);ph+=TAU*(300+900*q+160*wob)/SR;a+=((rnd()*2-1)-a)*(.1+.5*q);x[i]=(Math.sin(ph)*.3+a*.7*(.6+.4*wob))*Math.min(1,q*8)*Math.min(1,(1-q)*14);}save('p2_rewind.wav',x,.55);}
{const x=new Float32Array(SR*1.3);[0,.17,.33,.52].forEach((s,k)=>{let ph=0;const D=.13*SR,f0=150-k*11;for(let i=0;i<D;i++){const q=i/D,t=i/SR;ph+=TAU*f0*(1.15-.3*q)/SR;let v=0;for(let h=1;h<12;h++){const F=h*f0,am=Math.exp(-(((F-620)/260)**2))+.6*Math.exp(-(((F-1150)/240)**2));v+=Math.sin(ph*h)*am;}
  const j=Math.floor(s*SR)+i,val=(v+(rnd()*2-1)*.35)*Math.sin(Math.PI*q);x[j]+=val;if(j+SR*.21<x.length)x[Math.floor(j+SR*.21)]+=val*.35;if(j+SR*.42<x.length)x[Math.floor(j+SR*.42)]+=val*.14;}});save('p2_giggle.wav',x,.6);}
{const x=new Float32Array(SR*1.6);let a=0;for(let i=0;i<x.length;i++){const q=i/x.length;a+=((rnd()*2-1)-a)*(.05+.25*Math.sin(Math.PI*Math.min(1,q*2.2)));x[i]=a*Math.min(1,q*6)*(1-q);}
 for(let k=0;k<22;k++){const s=Math.floor((.2+rnd()*1.1)*SR);for(let i=0;i<SR*.012&&s+i<x.length;i++)x[s+i]+=(rnd()*2-1)*Math.exp(-i/SR*400)*.7;}save('p2_ignite.wav',x,.7);}
