#!/usr/bin/env node
// Own ambient for the dream of Part 2 chapter 3, written to fit the four stages (no licence questions). Seamless loops.
//   audio/part2/own_corridor.wav  lamps hum, ventilation, muffled lift music from another floor
//   audio/part2/own_pools.wav     warm still pad, far drops with a long echo, slow water
//   audio/part2/own_mirrors.wav   glass tones that swell backwards, a second voice slightly out of tune
//   audio/part2/own_chase.wav     heartbeat, footsteps behind, a cluster that keeps rising
// Run: node tools/make-dream-ambient-ch3.js
'use strict';
const fs=require('fs'),path=require('path'),SR=24000,TAU=Math.PI*2;let seed=9;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;},f=m=>440*Math.pow(2,(m-69)/12);
// feedback delay reverb, wraps around the loop so the tail of the end is heard at the start
function verb(x,wet,decay,damp){const N=x.length,out=Float32Array.from(x),D=[1687,1999,2417,2897,3331,3989].map(d=>Math.round(d*SR/24000)),buf=D.map(d=>new Float32Array(d)),lp=D.map(()=>0),p=D.map(()=>0);
 for(let pass=0;pass<2;pass++)for(let i=0;i<N;i++){let s=0;const o=D.map((d,k)=>buf[k][p[k]]);for(const v of o)s+=v;for(let k=0;k<D.length;k++){const y=(o[k]-s/3)*decay+x[i]*.35;lp[k]+=(y-lp[k])*damp;buf[k][p[k]]=lp[k];p[k]=(p[k]+1)%D[k];}if(pass)out[i]=x[i]*(1-wet)+s*wet*.5;}
 return out;}
function noise(N,cut){const o=new Float32Array(N);let a=0,b=0;for(let pass=0;pass<2;pass++)for(let i=0;i<N;i++){a+=((rnd()*2-1)-a)*cut;b+=(a-b)*cut;o[i]=b;}const F=SR;for(let i=0;i<F;i++){const k=i/F;o[i]=o[i]*Math.sqrt(k)+o[N-F+i]*Math.sqrt(1-k);}return o.subarray(0,N-F);}
function save(name,x,gain){let p=0;for(const v of x)p=Math.max(p,Math.abs(v));const N=x.length,b=Buffer.alloc(44+N*2);b.write('RIFF',0);b.writeUInt32LE(36+N*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*2,40);
 for(let i=0;i<N;i++)b.writeInt16LE(Math.round(x[i]/p*gain*32767),44+i*2);fs.writeFileSync(path.join(__dirname,'../audio/part2',name),b);console.log(name,(N/SR)+' s',(b.length/1e6).toFixed(1)+' MB');}
const ONLY=process.argv[2]||'';
const T=48,N=T*SR,loop=h=>Math.round(h*T)/T; // whole periods in the loop
{ // corridor
 const music=new Float32Array(N),ch=[[57,60,64,67],[53,57,60,64],[50,53,57,60],[55,59,62,65],[52,55,59,62],[57,60,64,67],[50,53,57,62],[55,59,62,65]],L=N/8;
 ch.forEach((c,k)=>c.forEach((m,q)=>{for(let i=0;i<L*1.25;i++){const t=i/SR,j=(k*L+i+q*900)%N,env=Math.min(1,t*1.2)*Math.exp(-t*.42),w=1+.0035*Math.sin(TAU*.31*t+k);music[j]+=Math.sin(TAU*f(m+12)*t*w)*env*.2+Math.sin(TAU*f(m+24)*t*w)*env*.03;}}));
 const mel=[76,74,72,71,69,72,71,67,69,72,76,74,71,67,69,64];mel.forEach((m,k)=>{for(let i=0;i<SR*2.6;i++){const t=i/SR,j=(k*N/16+i)%N;music[j]+=Math.sin(TAU*f(m)*t*(1+.004*Math.sin(TAU*.4*t)))*Math.min(1,t*8)*Math.exp(-t*1.4)*.2;}});
 let a=0,b=0;const muf=new Float32Array(N);for(let p=0;p<2;p++)for(let i=0;i<N;i++){a+=(music[i]-a)*.085;b+=(a-b)*.085;muf[i]=b;}const mv=verb(muf,.72,.8,.35),air=noise(N+SR,.035),x=new Float32Array(N);
 for(let i=0;i<N;i++){const t=i/SR,fl=1-.35*Math.max(0,Math.sin(TAU*loop(.105)*t)*Math.sin(TAU*loop(7.3)*t)>.86?1:0);x[i]=(Math.sin(TAU*100*t)*.16+Math.sin(TAU*200*t+.4)*.1+Math.sin(TAU*300*t)*.05+Math.sin(TAU*600*t)*.018+Math.sin(TAU*1200*t)*.007)*fl+air[i]*1.5+mv[i]*.75;}
 save('own_corridor.wav',x,.6);}
{ // pools
 const dry=new Float32Array(N);[[45,.25],[52,.2],[57,.16],[61,.1],[64,.09],[68,.05]].forEach(([m,a],q)=>{const h=loop(f(m)),h2=loop(f(m)*1.004),s=loop(.035+q*.013);for(let i=0;i<N;i++){const t=i/SR;dry[i]+=(Math.sin(TAU*h*t)+Math.sin(TAU*h2*t+q))*.5*a*(.55+.45*Math.sin(TAU*s*t+q*1.7));}});
 for(let k=0;k<17;k++){const s=Math.floor((k+rnd()*.7)*N/17),b=700+rnd()*700,a=.1+rnd()*.22;for(let i=0;i<SR*.2;i++){const t=i/SR;dry[(s+i)%N]+=a*Math.sin(TAU*(b+b*3.5*t)*t)*Math.exp(-t*30)*Math.min(1,t*300);}}
 const w=noise(N+SR,.05),x=verb(dry,.68,.93,.5);for(let i=0;i<N;i++){const t=i/SR;x[i]+=w[i]*(1.1+.9*Math.sin(TAU*loop(.12)*t)*Math.sin(TAU*loop(.05)*t+1));}save('own_pools.wav',x,.62);}
{ // mirrors
 const dry=new Float32Array(N),ns=[81,88,82,93,87,76,94,83,89,75,81.4,88.3];ns.forEach((m,k)=>{const h=f(m),L=SR*7.5,s=Math.floor(k*N/12);for(let i=0;i<L;i++){const t=i/SR,u=i/L,env=u<.86?Math.pow(u/.86,2.6):Math.pow((1-u)/.14,.7);const j=(s+i)%N;dry[j]+=env*(Math.sin(TAU*h*t)*.18+Math.sin(TAU*h*2.76*t)*.05+Math.sin(TAU*h*1.006*t)*.14);const j2=(s+i+Math.floor(SR*.9))%N;dry[j2]+=env*Math.sin(TAU*h*.985*t)*.06;}});
 const x=verb(dry,.6,.92,.7),lo=loop(f(33)),lo2=loop(f(39)*1.003);for(let i=0;i<N;i++){const t=i/SR;x[i]+=(Math.sin(TAU*lo*t)*.16+Math.sin(TAU*lo2*t)*.07)*(.7+.3*Math.sin(TAU*loop(.06)*t));}save('own_mirrors.wav',x,.55);}
{ // chase
 const M=24*SR,x0=new Float32Array(M),hit=(s,a,h,d,n)=>{let lp=0;for(let i=0;i<SR*.5;i++){const t=i/SR;lp+=((rnd()*2-1)-lp)*.12;x0[(s+i)%M]+=a*(Math.sin(TAU*(h-h*.35*Math.min(1,t*6))*t)*Math.exp(-t*d)+lp*n*Math.exp(-t*26));}};
 for(let k=0;k<32;k++){const s=Math.floor(k*M/32);hit(s,1,64,11,.2);hit(s+Math.floor(SR*.21),.6,56,13,.15);}for(let k=0;k<40;k++)hit(Math.floor((k+.5)*M/40),.2+.05*(k%2),150,34,2.2);
 const dry=new Float32Array(M);[38,39,44,45,50].forEach((m,q)=>{for(let i=0;i<M;i++){const t=i/SR,u=(i/M+q/5)%1,h=f(m)*Math.pow(2,u*.5);dry[i]+=0;}const mean=1/Math.LN2,hz=Math.round(f(m)*mean*24)/24/mean;let ph=0;for(let i=0;i<M;i++){const u=(i/M+q/5)%1;ph+=TAU*hz*Math.pow(2,u)/SR;const s=Math.sin(ph);dry[i]+=Math.tanh(s*2.4)*.13*Math.sin(Math.PI*u)*(.7+.3*Math.sin(TAU*Math.round(5.5*24)/24*i/SR));}});
 let a=0;for(let i=0;i<M;i++){a+=(dry[i]-a)*.11;dry[i]=a+x0[i]*.12;}const v=verb(dry,.6,.88,.4),w=noise(M+SR,.02),x=new Float32Array(M);for(let i=0;i<M;i++)x[i]=v[i]*1.5+x0[i]*.62+w[i]*2.2;save('own_chase.wav',x,.75);}
