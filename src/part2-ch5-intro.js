// Part 2 · Chapter 5: the music of the battle and its opening (prefix p25i). The author's video of the fan track «Time Paradox» is repeated with our heroes:
//  0–8 s   Nikita alone before a big clock, it flashes on every tick;   8.4 s a glitch, the clock breaks, there are two of them (gold and blue);
//  9–31 s  they talk, the broken clock pulses, sound bars grow on both sides;   31 s white light;   32.3 s names, the battle starts on the first strong beat.
// SPACE skips to the white light. The game's clock is the master: the music is moved to it if they part.
'use strict';
const P25I_BEAT=60/117.95,P25I_OFF=.197,P25I_GO=32.3,P25I_SECOND=104.6,P25I_END=197; // seconds of the track
const p25iPlaying=()=>typeof musicPlayer!=='undefined'&&musicPlayer&&currentMusicKey==='p25_paradox'&&!musicPlayer.paused&&musicPlayer.readyState>1;
function p25iSeek(t){if(p25iPlaying())try{musicPlayer.currentTime=t;}catch(e){}}
const p25iTime=()=>p25iPlaying()?musicPlayer.currentTime:P25I_GO+(p25b?p25b.t:0);
const p25iBeat=()=>(p25iTime()-P25I_OFF)/P25I_BEAT;
const p25iPulse=()=>{const q=p25iBeat();return Math.pow(1-(q-Math.floor(q)),2.2);}; // 1 on the beat, falls to 0
const p25iLevel=(s,t)=>{const i=Math.max(0,Math.min(s.length-2,Math.floor(t*10))),k=t*10-i;return (parseInt(s[i],36)*(1-k)+parseInt(s[i+1],36)*k)/35;};
function p25iKeep(B){ // the right part of the track for each battle; the quiet end is never reached
 if(!p25iPlaying()||B.intro)return;const t=musicPlayer.currentTime;if(B.mode===2&&!B.tuned){B.tuned=true;p25iSeek(P25I_SECOND);}else if(t<P25I_GO-.4||t>P25I_END)p25iSeek(P25I_GO);
}

// ---------- the opening ----------
const P25I_LINES=parseDialogueText(P25_D.intro||''),P25I_AT=[[9.4,12.6],[13.2,16.8],[17.4,21],[21.6,25.4],[26,30.4]];
function p25iStart(done){const B=p25b;B.intro={t:0,wait:0,done,sync:0};B.fx.white=0;}
function p25iUpdate(dt){
 const B=p25b,I=B.intro,was=I.t;
 if(musicStarted&&!p25iPlaying()&&I.t<=0&&I.wait<2.5){I.wait+=dt;return;} // let the track load
 I.t+=dt;if(p25iPlaying()&&Math.abs(musicPlayer.currentTime-I.t)>.3&&(I.sync-=dt)<=0){I.sync=1.5;p25iSeek(I.t);}
 if(was<8.42&&I.t>=8.42){B.fx.white=1;B.fx.shake=1.3;p2Sound('p2_glass.wav',1.1);}
 if(I.t>=P25I_GO){B.intro=null;B.title=.001;B.fx.white=1;B.fx.shake=1.2;B.fx.rgb=.8;I.done();}
}
function p25iSkip(){const B=p25b;if(!B||!B.intro||B.intro.t>=30.9)return false;B.intro.t=30.9;p25iSeek(30.9);return true;}

let P25I_CLOCK=null;
function p25iClock(){ // the face of the clock and the shards it breaks into
 if(P25I_CLOCK)return P25I_CLOCK;const R=172,S=R*2+16,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);
 g.fillStyle='#fff';g.beginPath();g.arc(0,0,R,0,6.3);g.fill();g.fillStyle='#000';g.beginPath();g.arc(0,0,R-9,0,6.3);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,0,R-15,0,6.3);g.fill();g.fillStyle='#d9d9d9';g.beginPath();g.arc(0,0,R*.56,0,6.3);g.fill();
 g.fillStyle='#000';g.font='900 32px Georgia,serif';g.textAlign='center';g.textBaseline='middle';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>{g.save();g.rotate(i*Math.PI/6);g.translate(0,-R*.74);g.fillText(n,0,0);g.restore();});
 for(let i=0;i<60;i++){g.save();g.rotate(i*Math.PI/30);g.fillRect(-1,-R+17,2,i%5?5:10);g.restore();}
 let s=41;const r=()=>(s=(s*16807)%2147483647)/2147483647,P=[],n=11;for(let i=0;i<n;i++){const a=i/n*6.283+r()*.24,b=(i+1)/n*6.283+r()*.24,m=.3+r()*.3;P.push({p:[[0,0],[Math.cos(a)*R*m,Math.sin(a)*R*m],[Math.cos(b)*R*m,Math.sin(b)*R*m]],a:(a+b)/2,k:.35},{p:[[Math.cos(a)*R*m,Math.sin(a)*R*m],[Math.cos(a)*R*1.2,Math.sin(a)*R*1.2],[Math.cos(b)*R*1.2,Math.sin(b)*R*1.2],[Math.cos(b)*R*m,Math.sin(b)*R*m]],a:(a+b)/2,k:1});}
 for(const q of P){q.v=.5+r();q.r=(r()-.5)*.5;}return P25I_CLOCK={c,S,R,P};
}
function p25iClockDraw(x,y,a,broken,t){
 if(a<=.01)return;const K=p25iClock();ctx.save();ctx.globalAlpha=Math.min(1,a);ctx.translate(x,y);
 const hands=()=>{const k=Math.floor(t/1.0174);ctx.strokeStyle='#000';ctx.lineCap='round';for(const [w,l,z] of [[9,82,k*.5236/12],[5,122,k*.5236]]){ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.sin(z)*l,-Math.cos(z)*l);ctx.stroke();}ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,9,0,6.3);ctx.fill();};
 if(!broken){ctx.drawImage(K.c,-K.S/2,-K.S/2);hands();ctx.restore();return;}
 const e=10+Math.min(34,(t-8.4)*1.5);for(const q of K.P){ctx.save();ctx.translate(Math.cos(q.a)*e*q.k*q.v,Math.sin(q.a)*e*q.k*q.v);ctx.rotate(q.r*e*.012+Math.sin(t*.7+q.a)*.012);ctx.beginPath();q.p.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.clip();ctx.drawImage(K.c,-K.S/2,-K.S/2);hands();ctx.restore();}
 ctx.restore();
}
function p25iBars(t,a=1){ // sound bars: gold on the left for Nikita, blue on the right for Nagrada
 const lo=p25iLevel(P25_LOW,t),hi=p25iLevel(P25_HIGH,t),n=50,h=H/n;ctx.save();ctx.globalAlpha=a;for(const [s,c] of [[0,'#ffb02e'],[1,'#4a5cff']]){ctx.fillStyle=c;for(let i=0;i<n;i++){const q=i/n,v=Math.abs(Math.sin(i*1.7+t*(5+i%5)+s*2)*Math.sin(i*.61-t*3.1+s)),w=5+(q*lo+(1-q)*hi)*v*92;ctx.fillRect(s?W-w:0,i*h+2,w,h-4);}}ctx.restore();
}
const P25I_GOLD='#ffe27a',P25I_BLUE='#a9d8ff';
function p25iFigure(im,x,y,h,col,filter,dx=0){ // a hero with a coloured outline, like a sprite on a black screen
 if(!p2ImgOk(im))return;const w=h*im.naturalWidth/im.naturalHeight,o=p2Filtered(im,'brightness(0) invert(1)');ctx.save();ctx.translate(x+dx,y);
 if(col){const k='o'+col;im[k]=im[k]||(()=>{const c=document.createElement('canvas');c.width=o.naturalWidth;c.height=o.naturalHeight;const g=c.getContext('2d');g.drawImage(o,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return c;})();for(const [a,b] of [[-4,0],[4,0],[0,-4],[0,4]])ctx.drawImage(im[k],-w/2+a,-h+b,w,h);}
 ctx.drawImage(p2Filtered(im,filter),-w/2,-h,w,h);ctx.restore();
}
function p25iDraw(){
 const B=p25b,I=B.intro,t=I.t,base=430,h=212;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);p25iBars(t,clamp(t/1.2,0,1)*(t<8.42?.55:1));const bob=Math.sin(t*3.1)*3;
 if(t<8.42){
  const k=(t-.19)%1.0174,g=t>7.35?(t-7.35)/1.07:0;p25iClockDraw(W/2,250,t<.19?0:Math.max(0,1-k/.8),false,t);
  if(g){for(const [d,c] of [[-1,'#ff3b6b'],[1,'#3be0ff']])p25iFigure(imgs.nikita_front,W/2,base+bob,h,c,'brightness(0)',d*(4+g*26)+p25bR(-5,5)*g);for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#ff3b9b':'#3be0ff';ctx.fillRect(p25bR(W),p25bR(120,460),p25bR(40,220)*g,3);}}
  p25iFigure(imgs.nikita_front,W/2,base+bob,h,'#ffffff','grayscale(1) brightness(1.25) contrast(1.15)',g?p25bR(-9,9)*g:0);
 }else{
  const b=(t-8.45)/P25I_BEAT,big=1-((b%8)/3.4),small=.55*(1-(((b+4)%8)/2.6));p25iClockDraw(W/2,238,Math.max(0,big,small)*clamp(.45+(t-8.45)/22,0,1),true,t);const s=clamp((t-8.42)/.35,0,1),o=104*(1-Math.pow(1-s,3));
  p25iFigure(imgs.nikita_front,W/2-o,base+bob,h,P25I_GOLD,'grayscale(1) sepia(1) saturate(2.4) hue-rotate(4deg) brightness(1.08)');p25iFigure(P2_IMG.nagrada_front,W/2+o,base-bob,h,P25I_BLUE,'grayscale(1) sepia(1) saturate(2) hue-rotate(168deg) brightness(1.25)');
  P25I_LINES.forEach((l,i)=>{const w=P25I_AT[i];if(!w||t<w[0]||t>w[1])return;const me=/никит/i.test(l.speaker),n=Math.floor((t-w[0])*34),a=Math.min(1,(w[1]-t)*3);ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.font='900 23px "Trebuchet MS",Arial';ctx.fillStyle=me?P25I_GOLD:P25I_BLUE;ctx.fillText(l.text.slice(0,n),W/2+p25bR(-.7,.7),500+p25bR(-.7,.7));ctx.restore();});
 }
 ctx.textAlign='center';ctx.font='900 12px "Trebuchet MS",Arial';ctx.fillStyle='rgba(255,255,255,'+.55*clamp(t-1,0,1)+')';if(t>18)ctx.fillText(touchText('WASD — ДВИГАТЬСЯ     ПРОБЕЛ — РЫВОК СКВОЗЬ АТАКИ     E — БРОСИТЬ ОСКОЛОК В НАГРАДУ'),W/2,560);ctx.fillStyle='rgba(255,255,255,'+.35*clamp(t-1,0,1)+')';ctx.fillText(touchText('ПРОБЕЛ — ПРОПУСТИТЬ'),W/2,586);
 const wh=clamp((t-30.9)/1.1,0,1);if(wh){ctx.fillStyle='rgba(255,255,255,'+wh+')';ctx.fillRect(0,0,W,H);}
}
function p25iTitle(B){ // the names over the start of the battle
 const t=B.title,s=1+Math.pow(1-clamp(t/.28,0,1),3)*1.6,a=clamp((3.2-t)/.7,0,1);if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.font='900 58px "Trebuchet MS",Arial';ctx.lineWidth=10;ctx.strokeStyle='#08030f';for(const [q,c,x] of [['НИКИТА',P25I_GOLD,W/2-190],['НАГРАДА',P25I_BLUE,W/2+190]]){ctx.save();ctx.translate(x+(t<.5?p25bR(-5,5):0),330);ctx.scale(s,s);ctx.strokeText(q,0,0);ctx.fillStyle=c;ctx.fillText(q,0,0);ctx.restore();}ctx.restore();
}
