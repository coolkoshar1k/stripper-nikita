#!/usr/bin/env node
// Day music for the mahalla and Nikita's house (Part 2): plucked strings, soft bass, a nay-like flute, quiet frame drum. Own, no licence questions.
//   audio/part2/own_yard_day.wav — a seamless loop, 24 bars.   Run: node tools/make-yard-music.js
'use strict';
const fs=require('fs'),path=require('path'),SR=22050,TAU=Math.PI*2;let seed=77;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;},f=m=>440*Math.pow(2,(m-69)/12);
const BPM=84,BEAT=60/BPM*SR,BARS=24,N=Math.round(BARS*4*BEAT),dry=new Float32Array(N),wet=new Float32Array(N);
// Karplus–Strong string; everything wraps around the end, so the loop has no seam
function pluck(t,m,v,len=2.2,bright=.5,send=.35){
 const P=SR/f(m),n=Math.ceil(P)*2,r=(n-.5)/P,b=new Float32Array(n);let a=0,mean=0;for(let i=0;i<n;i++){a+=((rnd()*2-1)-a)*bright;b[i]=a;mean+=a/n;}for(let i=0;i<n;i++)b[i]-=mean;
 // the string is made with a whole period (twice too slow or more) and read faster: exact pitch
 const L=Math.floor(len*SR),R=Math.ceil(L*r)+2,w=new Float32Array(R),damp=.9972-Math.max(0,m-60)*.00005;let k=0;for(let i=0;i<R;i++){const x=b[k],y=b[(k+1)%n];w[i]=x;b[k]=(x+y)*.5*damp;k=(k+1)%n;}
 const s=Math.round(t+(rnd()-.5)*160+N)%N;let last=0;for(let i=0;i<L;i++){const u=i*r,q=Math.floor(u),x=w[q]+(w[q+1]-w[q])*(u-q);last+=(x-last)*.7;const e=last*v*Math.min(1,i/40)*Math.min(1,(L-i)/2000),j=(s+i)%N;dry[j]+=e;wet[j]+=e*send;}}
function bass(t,m,v,len){const L=Math.floor(len*SR);let ph=0;for(let i=0;i<L;i++){const q=i/SR;ph+=TAU*f(m)/SR;const e=(Math.sin(ph)+.32*Math.sin(ph*2)+.1*Math.sin(ph*3))*v*Math.min(1,i/220)*Math.exp(-q*1.5)*Math.min(1,(L-i)/900);dry[(Math.round(t)+i)%N]+=e;}}
function nay(t,m,v,len){const L=Math.floor(len*SR);let ph=0,br=0;for(let i=0;i<L;i++){const q=i/SR,vib=1+.0055*Math.sin(TAU*4.9*q)*Math.min(1,q*2.2),slide=1-.018*Math.exp(-q*16);ph+=TAU*f(m)*vib*slide/SR;br+=((rnd()*2-1)-br)*.32;const e=(Math.sin(ph)+.2*Math.sin(2*ph)+.07*Math.sin(3*ph)+br*.13)*v*Math.min(1,i/1300)*Math.min(1,(L-i)/2600),j=(Math.round(t)+i)%N;dry[j]+=e*.55;wet[j]+=e*.9;}}
function drum(t,v,low){const L=SR*.24;let ph=0,a=0;for(let i=0;i<L;i++){const q=i/SR;ph+=TAU*(low?92:215)*(1+.5*Math.exp(-q*50))/SR;a+=((rnd()*2-1)-a)*(low?.08:.4);const e=(Math.sin(ph)*Math.exp(-q*(low?17:34))+a*Math.exp(-q*(low?30:46))*.7)*v,j=(Math.round(t)+i)%N;dry[j]+=e;wet[j]+=e*.25;}}
// G major with a soft seventh; A, B, A' of eight bars
const CH={G:[43,55,59,62,67],D:[42,54,57,62,66],Em:[40,55,59,64,67],C:[48,55,60,64,67],Am:[45,57,60,64,69],Bm:[47,54,59,62,66],F:[41,57,60,65,69]};
const A=['G','D','Em','C','G','Bm','C','D'],B=['Em','C','G','D','Em','F','C','D'],SONG=[...A,...B,...A],PAT=[[0,1],[1,2],[2,3],[1,4],[3,2],[2,3],[1,4],[2,2]];
SONG.forEach((c,b)=>{const n=CH[c],t0=b*4*BEAT,sect=Math.floor(b/8);
 PAT.forEach(([s],i)=>{const m=n[1+((s+i*(sect===1?2:1))%4)];pluck(t0+i*BEAT/2+(i%2?BEAT*.045:0),m,(i%4===0?.34:.24)*(sect===1?.9:1),2.3,.42);});
 if(b%2===0)for(let k=1;k<5;k++)pluck(t0+k*230,n[k],.2,3,.34);
 bass(t0,n[0]<41?n[0]+12-12:n[0],.3,1.5);bass(t0+2.5*BEAT,n[0]+(b%4===3?2:7)-(n[0]>45?12:0),.2,.9);
 drum(t0,.2,true);drum(t0+BEAT*2.5,.13,true);for(const q of [1,3])drum(t0+q*BEAT,.085,false);if(b%4===3)for(const q of [3.5,3.75])drum(t0+q*BEAT,.06,false);});
// melody [bar, beat, midi, beats]
const M=[[0,1,74,1],[0,2,76,.5],[0,2.5,79,1.5],[1,1,78,1],[1,2,74,2],[2,1,76,1],[2,2,79,.5],[2,2.5,83,1.5],[3,0.5,81,.5],[3,1,79,3],[4,1,74,1],[4,2,79,1],[4,3,81,1],[5,0,83,1.5],[5,1.5,81,.5],[5,2,78,2],[6,.5,76,.5],[6,1,79,1],[6,2,76,1],[6,3,74,1],[7,0,74,3],
 [8,0,83,2],[8,2,86,1],[8,3,83,1],[9,0,84,1.5],[9,1.5,83,.5],[9,2,79,2],[10,0,81,1],[10,1,83,1],[10,2,79,2],[11,0,78,1.5],[11,1.5,76,.5],[11,2,74,2],[12,0,76,2],[12,2,79,1],[12,3,83,1],[13,0,84,2],[13,2,81,2],[14,0,79,1.5],[14,1.5,76,.5],[14,2,79,2],[15,0,78,3.4]];
for(const [b,q,m,l] of M)nay((b*4+q)*BEAT,m,.13,l*60/BPM*1.05);
// the last eight bars: the strings take the tune, the flute answers
for(const [b,q,m] of M.filter(x=>x[0]<8))pluck(((b+16)*4+q)*BEAT,m,.42,2.4,.6,.5);for(const [b,q,m,l] of [[17,2.5,81,1.5],[19,2,83,1.6],[21,2.5,78,1.4],[23,1,81,2.6]])nay((b*4+q)*BEAT,m,.085,l*60/BPM);
// small warm room
{const D=[1187,1601,1867,2053,2399],buf=D.map(d=>new Float32Array(d)),p=D.map(()=>0),lp=D.map(()=>0);for(let pass=0;pass<2;pass++)for(let i=0;i<N;i++){let s=0;const o=D.map((d,k)=>buf[k][p[k]]);for(const v of o)s+=v;for(let k=0;k<D.length;k++){const y=(o[k]-s*.4)*.8+wet[i]*.4;lp[k]+=(y-lp[k])*.42;buf[k][p[k]]=lp[k];p[k]=(p[k]+1)%D[k];}if(pass)dry[i]+=s*.34;}}
let pk=0;for(let i=0;i<N;i++){dry[i]=Math.tanh(dry[i]*1.15);pk=Math.max(pk,Math.abs(dry[i]));}
const b=Buffer.alloc(44+N*2);b.write('RIFF',0);b.writeUInt32LE(36+N*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*2,40);
let rms=0;for(let i=0;i<N;i++){const v=dry[i]/pk*.7;rms+=v*v;b.writeInt16LE(Math.round(v*32767),44+i*2);}fs.writeFileSync(path.join(__dirname,'../audio/part2/own_yard_day.wav'),b);console.log((N/SR).toFixed(1)+' s',(b.length/1e6).toFixed(1)+' MB','rms',Math.sqrt(rms/N).toFixed(3));
