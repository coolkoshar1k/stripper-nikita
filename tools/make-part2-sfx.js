// Generates the Part 2 sound effects (placeholders the author can replace with own files of the same name):
//  audio/p2_caught.wav     - Nikita is found at night (game over sting)
//  audio/p2_door_bang.wav  - someone breaking the front door (one heavy hit, played in a loop by the game)
//  audio/p2_doorbell.wav   - doorbell (Serebrita arrives)
//  audio/p2_message.wav    - phone message notification
//  audio/p2_phone.wav      - phone ringing (Sergey calls)
// Run: node tools/make-part2-sfx.js
const fs=require('fs'),path=require('path');
const SR=22050;
let seed=11;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
function save(name,out){
 let peak=0;for(const v of out)peak=Math.max(peak,Math.abs(v));const norm=peak?0.85/peak:1,N=out.length;
 const buf=Buffer.alloc(44+N*2);buf.write('RIFF',0);buf.writeUInt32LE(36+N*2,4);buf.write('WAVE',8);buf.write('fmt ',12);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22);buf.writeUInt32LE(SR,24);buf.writeUInt32LE(SR*2,28);buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(N*2,40);
 for(let i=0;i<N;i++)buf.writeInt16LE(Math.round(Math.max(-1,Math.min(1,out[i]*norm))*32767),44+i*2);
 fs.writeFileSync(path.join(__dirname,'..','audio',name),buf);console.log('audio/'+name,(buf.length/1e3).toFixed(0)+' KB');
}
const midi=m=>440*Math.pow(2,(m-69)/12);
function tone(out,f,start,dur,amp,decay,harm=[1]){const s=Math.floor(start*SR);for(let i=0;i<dur*SR&&s+i<out.length;i++){const t=i/SR,env=Math.min(1,t*200)*Math.exp(-t*decay);let v=0;harm.forEach((h,k)=>v+=Math.sin(2*Math.PI*f*(k+1)*t)*h);out[s+i]+=v*env*amp;}}

// Caught: low hit + two dissonant falling brass-like tones + rumble.
{const out=new Float32Array(SR*3.2);
 for(let i=0;i<SR*1.2;i++){const t=i/SR;out[i]+=Math.sin(2*Math.PI*(60-30*t)*t)*Math.exp(-t*3)*0.9+(rnd()*2-1)*Math.exp(-t*18)*0.5;}
 for(const [m,a] of [[50,0.35],[51,0.3],[38,0.4]]){const s=0.15;for(let i=0;i<SR*2.8;i++){const t=i/SR,f=midi(m)*(1-0.12*Math.min(1,t/2.4)),env=Math.min(1,t*12)*Math.exp(-t*0.9);let v=0;for(let k=1;k<6;k++)v+=Math.sin(2*Math.PI*f*k*t)/k;const idx=Math.floor(s*SR)+i;if(idx<out.length)out[idx]+=v*env*a*0.5;}}
 save('p2_caught.wav',out);}

// Door bang: a heavy thud on wood with a short rattle.
{const out=new Float32Array(SR*0.7);let lp=0;
 for(let i=0;i<out.length;i++){const t=i/SR;lp+=((rnd()*2-1)-lp)*0.08;out[i]+=Math.sin(2*Math.PI*(95-40*t)*t)*Math.exp(-t*14)*1.0+lp*Math.exp(-t*20)*1.6;
  if(t>0.05&&t<0.35)out[i]+=(rnd()*2-1)*0.08*Math.exp(-(t-0.05)*12)*Math.sin(2*Math.PI*30*t);}
 save('p2_door_bang.wav',out);}

// Doorbell: two-tone "ding-dong".
{const out=new Float32Array(SR*2.2);tone(out,midi(76),0,1.2,0.5,2.2,[1,0.3,0.15]);tone(out,midi(72),0.55,1.6,0.5,1.8,[1,0.3,0.15]);save('p2_doorbell.wav',out);}

// Message: short two-note ping.
{const out=new Float32Array(SR*0.6);tone(out,midi(84),0,0.25,0.5,10,[1,0.2]);tone(out,midi(91),0.12,0.4,0.5,8,[1,0.2]);save('p2_message.wav',out);}

// Phone ring: two bursts of a trilling ring, 2.5 s (the game loops it).
{const out=new Float32Array(SR*2.5);for(const s of [0,0.45])for(let i=0;i<SR*0.35;i++){const t=i/SR,idx=Math.floor(s*SR)+i;out[idx]+=(Math.sin(2*Math.PI*880*t)+Math.sin(2*Math.PI*1320*t)*0.6)*(Math.sin(2*Math.PI*20*t)>0?1:0.3)*0.4*Math.min(1,t*80);}
 save('p2_phone.wav',out);}
