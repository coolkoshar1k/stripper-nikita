// Generates audio/ch4_dream.wav: a slow, melancholic ambient loop (64 s, seamless) for the Chapter 4 dream.
// Placeholder until the author supplies their own track. Run: node tools/make-dream-ambient.js
const fs=require('fs'),path=require('path');
const SR=22050,LEN=64,N=SR*LEN,out=new Float32Array(N);
const midi=m=>440*Math.pow(2,(m-69)/12);
// Am(add9) - Fmaj7 - C(add9) - Em7, 8 s each, twice.
const chords=[[57,60,64,71],[53,57,60,64],[48,55,62,64],[52,55,59,62]];
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
function addTone(f,start,dur,amp,attack,release,shape){
 for(let i=0;i<Math.floor((dur+release)*SR);i++){
  const t=i/SR,idx=(Math.floor(start*SR)+i)%N; // wraps around so the loop is seamless
  let env=t<attack?t/attack:t<dur?1:Math.max(0,1-(t-dur)/release);env=env*env*(3-2*env);
  const ph=2*Math.PI*f*t,vib=1+0.002*Math.sin(2*Math.PI*0.2*t);
  const v=shape==='bell'?Math.sin(ph*vib)*Math.exp(-t*1.4)+0.3*Math.sin(ph*2.01)*Math.exp(-t*2.5):Math.sin(ph*vib)*0.7+Math.sin(ph*0.5*vib)*0.18+Math.sin(ph*1.003)*0.25;
  out[idx]+=v*env*amp;
 }
}
for(let k=0;k<8;k++){const c=chords[k%4],s=k*8;for(const m of c)addTone(midi(m),s,8,0.05,3,4,'pad');addTone(midi(c[0]-12),s,8,0.05,3,4,'pad');}
addTone(midi(33),0,LEN,0.04,0,0,'pad'); // low A drone
const bells=[69,72,76,79,81,84];for(let t=2;t<LEN;t+=3+rnd()*4)addTone(midi(bells[Math.floor(rnd()*bells.length)]),t,0.1,0.035,0.01,3.5,'bell');
// Soft wind: low-passed noise with a slow swell.
let lp=0;for(let i=0;i<N;i++){lp+=(rnd()*2-1-lp)*0.02;out[i]+=lp*0.12*(0.6+0.4*Math.sin(2*Math.PI*i/N*4));}
// Simple reverb: a few feedback delays (wrapped for the loop).
const wet=new Float32Array(N);for(const [d,g] of [[0.113,0.5],[0.171,0.45],[0.257,0.4],[0.389,0.35]]){const D=Math.floor(d*SR);for(let pass=0;pass<2;pass++)for(let i=0;i<N;i++)wet[i]+=(out[(i-D+N)%N]+wet[(i-D+N)%N]*g)*0.18;}
for(let i=0;i<N;i++)out[i]+=wet[i];
let peak=0;for(const v of out)peak=Math.max(peak,Math.abs(v));const norm=0.7/peak;
const buf=Buffer.alloc(44+N*2);buf.write('RIFF',0);buf.writeUInt32LE(36+N*2,4);buf.write('WAVE',8);buf.write('fmt ',12);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22);buf.writeUInt32LE(SR,24);buf.writeUInt32LE(SR*2,28);buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(N*2,40);
for(let i=0;i<N;i++)buf.writeInt16LE(Math.round(Math.max(-1,Math.min(1,out[i]*norm))*32767),44+i*2);
fs.writeFileSync(path.join(__dirname,'..','audio','ch4_dream.wav'),buf);console.log('audio/ch4_dream.wav',(buf.length/1e6).toFixed(1)+' MB');
