// Part 2 · Chapter 5: how the battles look (prefix p25b). State and rules: src/part2-ch5-battle.js.
// Order of a frame (p25bDraw): space or a stolen place, the giant, the glass floor, warnings, Nagrada, shards, friends, Nikita, bullets, light, then
// effects over the finished picture (p25bPost: turn, mirror, colour split, torn bands), the bars and the fake menu.
'use strict';
let P25B_G=null;
const P25B_FONT='"Trebuchet MS",Arial';
function p25bArt(){ // everything heavy is painted once
 if(P25B_G)return P25B_G;const cv=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c;},n=p24dNoise(313),G=P25B_G={glow:{}};
 for(const [k,c] of Object.entries({violet:'168,96,255',red:'255,58,70',cyan:'70,214,255',gold:'255,205,96',white:'236,242,255'}))G.glow[k]=cv(96,96,g=>{const q=g.createRadialGradient(48,48,2,48,48,48);q.addColorStop(0,'rgba('+c+',.95)');q.addColorStop(.32,'rgba('+c+',.42)');q.addColorStop(1,'rgba('+c+',0)');g.fillStyle=q;g.fillRect(0,0,96,96);});
 // a nebula with spiral arms; it turns slowly behind everything
 G.neb=cv(700,700,g=>{const im=g.createImageData(700,700),d=im.data;for(let y=0;y<700;y++)for(let x=0;x<700;x++){
  const dx=(x-350)/350,dy=(y-350)/350,r=Math.hypot(dx,dy),sw=Math.atan2(dy,dx)*2+r*7,u=n(x*.012+Math.cos(sw)*1.2+20,y*.012+Math.sin(sw)*1.2+20)*.6+n(x*.035+50,y*.035)*.28+n(x*.09,y*.09+70)*.12,v=n(x*.009+80,y*.009+10),k=(y*700+x)*4,q=Math.max(0,u-.36)*2.3*Math.max(0,1.15-r*.75);
  d[k]=7+q*(205*v+40);d[k+1]=4+q*46*(1-v)+q*q*52;d[k+2]=20+q*(235*(1-v)+72);d[k+3]=255;}g.putImageData(im,0,0);});
 G.vig=cv(W,H,g=>{const q=g.createRadialGradient(W/2,H/2,230,W/2,H/2,600);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(3,0,10,.86)');g.fillStyle=q;g.fillRect(0,0,W,H);});
 G.buf=cv(W,H,()=>{});G.ch=[cv(W/2,H/2,()=>{}),cv(W/2,H/2,()=>{})]; // half size: the split lasts a moment and must be cheap
 let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647; // cracks of the floor, one more set for every phase
 G.cr=[0,1,2,3].map(()=>{const p=new Path2D();for(let i=0;i<9;i++){let x=90+r()*780,y=275+r()*280,a=r()*6.3;p.moveTo(x,y);for(let k=0;k<6;k++){a+=(r()-.5)*1.2;x+=Math.cos(a)*32;y+=Math.sin(a)*17;p.lineTo(x,y);if(r()<.4){p.lineTo(x+Math.cos(a+1)*22,y+Math.sin(a+1)*12);p.moveTo(x,y);}}}return p;});
 return G;
}
const p25bGlow=(c,x,y,r,a=1)=>{ctx.globalAlpha=Math.max(0,a);ctx.drawImage(P25B_G.glow[c],x-r,y-r,r*2,r*2);ctx.globalAlpha=1;};
const P25B_STARS=Array.from({length:150},(_,i)=>({a:(i*2.39996)%6.2832,r:((i*73)%100)/100,s:1+(i%3)*.7}));
function p25bSpace(t,warp=1){
 const G=p25bArt(),z=1.9+Math.sin(t*.2)*.08;ctx.save();ctx.translate(W/2,250);ctx.rotate(t*.035);ctx.scale(z,z);ctx.drawImage(G.neb,-350,-350);ctx.restore();ctx.fillStyle='#fff';
 for(const s of P25B_STARS){const q=(s.r+t*.05*warp*(1+s.s*.4))%1,d=q*q*640+12;ctx.save();ctx.globalAlpha=Math.min(1,q*1.8);ctx.translate(W/2+Math.cos(s.a)*d,230+Math.sin(s.a)*d);ctx.rotate(s.a);ctx.fillRect(0,0,1+q*q*20*warp,s.s*(.6+q));ctx.restore();}
}
function p25bBack(B){
 const t=B.t,G=P25B_G,im=B.bg==='space'?null:P2_IMG['bg_'+B.bg];
 if(im&&p2ImgOk(im)){ // the place is only a picture: space looks through its holes
  const z=1.06+Math.sin(t*.5)*.02;ctx.save();ctx.translate(W/2,H/2);ctx.rotate(Math.sin(t*.7)*.012);ctx.scale(z,z);ctx.drawImage(im,-W/2,-H/2,W,H);ctx.restore();
  ctx.fillStyle={miami:'rgba(40,0,46,.42)',hotel:'rgba(26,0,8,.36)',forest:'rgba(30,0,20,.5)'}[B.bg];ctx.fillRect(0,0,W,H);
  for(let i=0;i<7;i++){const x=(i*157+40)%W,y=(i*83)%230,w=50+(i*31)%80;ctx.save();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y+14);ctx.lineTo(x+w*.7,y+44);ctx.lineTo(x+w*.2,y+34);ctx.closePath();ctx.clip();ctx.drawImage(G.neb,150+(i*40)%200,150,300,200,x-10,y-10,w+30,80);ctx.restore();}
  return;
 }
 p25bSpace(t,1+B.phase*.5+(B.mode==='repent'?B.prog*.3:0));p22DrawBlackHole(480,150,3.4+Math.sin(t)*.1);
 // torn pictures of the past fly around
 ['bg_miami','bg_hotel','bg_forest','bg_miami','bg_forest'].forEach((k,i)=>{const p=P2_IMG[k];if(!p2ImgOk(p))return;const a=t*.13*(i%2?1:-1)+i*1.4,d=.55+.35*Math.sin(a),w=120*d,h=76*d;
  ctx.save();ctx.translate(480+Math.cos(a)*(330+i*26),190+Math.sin(a)*110);ctx.rotate(Math.sin(t*.5+i)*.5);ctx.globalAlpha=.42+.3*d;ctx.beginPath();ctx.moveTo(-w/2,-h/2);ctx.lineTo(w*.36,-h*.6);ctx.lineTo(w/2,h*.4);ctx.lineTo(-w*.1,h*.55);ctx.lineTo(-w*.55,h*.2);ctx.closePath();
  ctx.save();ctx.clip();ctx.drawImage(p,180+i*60,120,480,300,-w*.6,-h*.65,w*1.2,h*1.3);ctx.restore();ctx.strokeStyle='rgba(220,240,255,.8)';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();});
}
function p25bFloor(B){
 const G=P25B_G,t=B.t,sc=B.mode==='repent'?B.prog*420:t*14,edge=()=>{ctx.beginPath();ctx.moveTo(110,250);ctx.lineTo(850,250);ctx.lineTo(944,584);ctx.lineTo(16,584);ctx.closePath();};
 ctx.save();edge();const g=ctx.createLinearGradient(0,250,0,584);g.addColorStop(0,'rgba(120,150,255,.12)');g.addColorStop(1,'rgba(170,215,255,.32)');ctx.fillStyle=g;ctx.fill();ctx.save();ctx.clip();
 ctx.strokeStyle='rgba(190,215,255,.2)';ctx.lineWidth=1;for(let i=0;i<=12;i++){ctx.beginPath();ctx.moveTo(110+i*61.6,250);ctx.lineTo(16+i*77.3,584);ctx.stroke();}
 for(let i=0;i<9;i++){const q=(i/9+sc/900)%1,y=250+q*q*334;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
 ctx.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<5;i++){const x=((i*240+t*26)%1300)-150;ctx.beginPath();ctx.moveTo(x,250);ctx.lineTo(x+60,250);ctx.lineTo(x-60,584);ctx.lineTo(x-150,584);ctx.fill();}
 const n=B.mode===2?2+B.phase:B.mode===1?1+B.phase:4;for(let i=0;i<Math.min(4,n);i++){ctx.strokeStyle='rgba(235,246,255,.6)';ctx.lineWidth=1.4;ctx.stroke(G.cr[i]);ctx.strokeStyle='rgba(190,100,255,'+(.16+.5*p25iPulse())+')';ctx.lineWidth=5;ctx.stroke(G.cr[i]);}
 ctx.restore();edge();ctx.strokeStyle='rgba(215,235,255,.85)';ctx.lineWidth=2.5;ctx.stroke();ctx.restore();
}

// ---------- Nagrada ----------
function p25bGiantRect(){const B=p25b,z=B.mode==='repent'?.82+B.prog*.085:.86,h=640*z,w=h*881/900;return {x:B.boss.x-w/2+Math.sin(B.t*.8)*8,y:(B.mode==='repent'?30:26)-h*.09+Math.sin(B.t*1.2)*6,w,h};}
function p25bBossDraw(B){
 const b=B.boss,t=B.t,hit=b.flash>0;
 if(b.form==='giant'){
  const q=p25bGiantRect(),im=B.giant||P2_IMG.nagrada_giant;if(!im||!im.width)return;const left=1-B.ask/4;ctx.save();ctx.globalCompositeOperation='lighter';p25bGlow(hit?'gold':'violet',q.x+q.w/2,q.y+q.h*.32,q.h*.62,(.5+.12*Math.sin(t*2))*left);ctx.restore();
  ctx.save();if(hit)ctx.translate((Math.random()-.5)*16,0);ctx.drawImage(im,q.x,q.y,q.w,q.h);if(b.flash>.12){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.7;ctx.drawImage(im,q.x,q.y,q.w,q.h);}ctx.restore();
  if(B.mode!=='repent')for(const s of [-1,1]){const [x,y]=p25bEye(s);ctx.save();ctx.globalCompositeOperation='lighter';p25bGlow('red',x,y,30+Math.sin(t*4)*5,.55);ctx.restore();}return;
 }
 const dark=b.form.startsWith('dark'),side=b.hunt?(Math.cos(b.hunt.a)<0?'left':'right'):'front',im=(b.poseT>0&&b.form==='normal'&&P2_IMG['nagrada_pose_'+b.pose])||P2_IMG[b.form==='normal'?'nagrada_front':'nagrada_'+b.form+'_'+side];if(!p2ImgOk(im))return;
 const h=dark?(b.hunt?178:196):150,w=h*im.naturalWidth/im.naturalHeight,x=b.x,y=b.y+(b.hunt?-34:Math.sin(t*2.2)*7-p25iPulse()*6);ctx.save();ctx.globalCompositeOperation='lighter';p25bGlow(hit?'gold':dark?'red':b.form==='glitch'?'cyan':'violet',x,y,dark?165:135,.6+.25*p25iPulse());ctx.restore();
 if(b.hunt){ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.ellipse(x,b.y+52,46,12,0,0,6.3);ctx.fill();}else for(let i=0;i<8;i++){const a=t*1.4+i*.785,r=86+Math.sin(t*2+i)*8;ctx.save();ctx.translate(x+Math.cos(a)*r,y+Math.sin(a)*r*.42);ctx.rotate(a*2);ctx.fillStyle='#0a0612';ctx.fillRect(-5,-5,10,10);ctx.lineWidth=1.5;ctx.strokeStyle='rgba(180,120,255,.9)';ctx.strokeRect(-5,-5,10,10);ctx.restore();}
 if(!b.form.endsWith('glitch')&&!hit){ctx.drawImage(im,x-w/2,y-h/2,w,h);return;}
 for(let i=0;i<9;i++){const dx=Math.random()<.24?(Math.random()-.5)*34:0;ctx.drawImage(im,0,im.naturalHeight*i/9,im.naturalWidth,im.naturalHeight/9,x-w/2+dx,y-h/2+h*i/9,w,h/9+1);}
}
function p25bHandDraw(h,k){ // the giant's hand comes down
 const im=P2_IMG.nagrada_giant;if(!p2ImgOk(im))return;const s=h.side<0,w=190,hh=218,y=h.y-hh*.72-(1-k)*(1-k)*620;ctx.save();ctx.translate(h.x,y+hh/2);ctx.rotate((s?1:-1)*.12*(1-k));ctx.drawImage(im,s?0:639,560,242,285,-w/2,-hh/2,w,hh);ctx.restore();
}

// ---------- attacks under the heroes: warnings, columns, lanes, beams ----------
const P25B_WARN=(w,k=1)=>'rgba(255,50,70,'+(.08+w*.2)*k+')';
const P25B_LOW={
 col(h,w,live,bl,t){const x=h.x-h.w/2,y=P25B_A.y0-14,hh=P25B_A.y1-P25B_A.y0+28;
  if(h.t<h.warn){ctx.fillStyle=P25B_WARN(w);ctx.fillRect(x,y,h.w,hh);ctx.strokeStyle='rgba(255,110,120,'+bl+')';ctx.lineWidth=2;ctx.strokeRect(x,y,h.w,hh);if(!h.door){ctx.fillStyle='#08040d';ctx.beginPath();ctx.ellipse(h.x,60+w*16,9,15+w*8,0,0,6.3);ctx.fill();ctx.strokeStyle='rgba(190,140,255,.8)';ctx.stroke();}return;}
  if(!live)return;const q=(h.t-h.warn)/h.act,a=q<.75?1:(1-q)*4;ctx.save();ctx.globalAlpha=a;ctx.fillStyle=h.door?'#fff2c4':'#07030c';ctx.fillRect(x,0,h.w,P25B_A.y1+8);ctx.fillStyle=h.door?'rgba(255,210,110,.7)':'rgba(170,90,255,.85)';ctx.fillRect(x-3,0,3,P25B_A.y1+8);ctx.fillRect(x+h.w,0,3,P25B_A.y1+8);
  if(!h.door)for(let i=0;i<5;i++){ctx.fillStyle='rgba(190,140,255,.4)';ctx.fillRect(x+4+i*8,(t*900+i*170)%560-60,2,64);}ctx.globalCompositeOperation='lighter';p25bGlow(h.door?'gold':'violet',h.x,P25B_A.y1,80,.9*a);ctx.restore();},
 lane(h,w,live,bl,t){
  if(h.t<h.warn){ctx.fillStyle=P25B_WARN(w);ctx.fillRect(0,h.y-h.h/2,W,h.h);ctx.fillStyle='rgba(255,140,140,'+bl+')';for(let i=0;i<9;i++){const x=((i*120+t*240*h.dir)%W+W)%W;ctx.beginPath();ctx.moveTo(x,h.y-9);ctx.lineTo(x+15*h.dir,h.y);ctx.lineTo(x,h.y+9);ctx.fill();}return;}
  if(!live)return;const q=(h.t-h.warn)/h.act,im=P2_IMG['nagrada_dark_glitch_'+(h.dir>0?'right':'left')],x=h.dir>0?-140+q*1240:W+140-q*1240;ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(120,60,255,.35)';ctx.fillRect(0,h.y-18,W,24);ctx.restore();
  if(p2ImgOk(im)){const hh=150,ww=hh*im.naturalWidth/im.naturalHeight;for(let i=4;i>=0;i--){ctx.globalAlpha=i?.32-i*.06:1;ctx.drawImage(im,x-ww/2-i*52*h.dir,h.y-hh+14,ww,hh);}ctx.globalAlpha=1;}},
 beam(h,w,live,bl,t){const [x,y]=p25bEye(h.ex),L=900;ctx.save();ctx.translate(x,y);ctx.rotate(h.a);
  if(h.t<h.warn){ctx.strokeStyle='rgba(255,90,90,'+(bl+.2)+')';ctx.lineWidth=2;ctx.setLineDash([12,10]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(L,0);ctx.stroke();ctx.setLineDash([]);}
  else if(live){const p=1+.16*Math.sin(t*50);ctx.globalCompositeOperation='lighter';for(const [ww,c] of [[46,'rgba(255,20,40,.22)'],[28,'rgba(255,60,70,.5)'],[11,'rgba(255,235,225,.95)']]){ctx.fillStyle=c;ctx.fillRect(0,-ww*p/2,L,ww*p);}p25bGlow('red',0,0,58);}ctx.restore();},
 slam(h,w,live,bl){if(h.x===null)return;h.show=clamp((h.t-h.warn+.2)/.2,0,1);if(h.t>=h.warn)return;ctx.save();ctx.translate(h.x,h.y);ctx.scale(1,.72);const c=(r,f)=>{ctx.fillStyle=f;ctx.beginPath();ctx.arc(0,0,r,0,6.3);ctx.fill();};c(h.r,P25B_WARN(w));c(h.r*w,'rgba(0,0,0,'+(.2+w*.45)+')');ctx.strokeStyle='rgba(255,120,120,'+(bl+.3)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,h.r,0,6.3);ctx.stroke();ctx.restore();},
 win(h,w,live,bl){if(h.x===null)return;h.show=clamp((h.t-h.warn+.22)/.22,0,1);if(h.t>=h.warn)return;const x=h.x-h.w/2,y=h.y-h.h/2;ctx.fillStyle=P25B_WARN(w);ctx.fillRect(x,y,h.w,h.h);ctx.strokeStyle='rgba(255,120,120,'+(bl+.2)+')';ctx.lineWidth=2;ctx.strokeRect(x,y,h.w,h.h);},
 sword(h,w,live,bl){const B=p25b,bx=B.boss.x,by=B.boss.y+14,len=Math.max(20,416*B.hp/100);if(h.t<h.warn){ctx.fillStyle=P25B_WARN(w,.6);ctx.beginPath();ctx.moveTo(bx,by);ctx.arc(bx,by,470,Math.PI/2-1.25,Math.PI/2+1.25);ctx.fill();}
  for(let i=live?5:0;i>=0;i--){ctx.save();ctx.translate(bx,by);ctx.rotate((h.t<h.warn?Math.PI/2+h.d*(1.25+.2*w):h.a)+i*h.d*.055);ctx.globalAlpha=i?.24-i*.03:1;ctx.fillStyle='#2b1d17';ctx.fillRect(34,-17,432,34);ctx.fillStyle='#fff6dc';ctx.fillRect(38,-13,424,26);ctx.fillStyle='#e23b3b';ctx.fillRect(42,-8,len,16);ctx.fillStyle='#ffb3a8';ctx.fillRect(42,-8,len,4);if(!i){ctx.fillStyle='#3a2a1f';ctx.font='900 13px '+P25B_FONT;ctx.textAlign='left';ctx.fillText('НИКИТА · ЗДОРОВЬЕ',52,5);}ctx.restore();}},
 wave(h,w,live,bl,t){for(const [a,b] of [[P25B_A.y0-30,h.g-h.gap],[h.g+h.gap,P25B_A.y1+22]]){if(b<=a)continue;const g=ctx.createLinearGradient(h.x-34,0,h.x+34,0),s=h.v>0?1:-1;g.addColorStop(s>0?0:1,'rgba(30,170,205,.2)');g.addColorStop(.5,'rgba(60,215,235,.92)');g.addColorStop(s>0?1:0,'rgba(235,255,255,.95)');ctx.fillStyle=g;ctx.beginPath();for(let y=a;y<=b;y+=10)ctx.lineTo(h.x+28*s+Math.sin(y*.06+t*9)*8,y);for(let y=b;y>=a;y-=10)ctx.lineTo(h.x-34*s+Math.sin(y*.05+t*6)*8,y);ctx.fill();ctx.fillStyle='#fff';for(let y=a;y<b;y+=17)ctx.fillRect(h.x+24*s+Math.sin(y+t*12)*9,y,6,5);}}
};
function p25bHuntDraw(B){ // the path of the coming rush
 const b=B.boss,h=b.hunt;if(!h||h.st!=='aim')return;const w=clamp(h.t/p25bWarn(.72),0,1),L=560;ctx.save();ctx.translate(b.x,b.y+14);ctx.rotate(h.a);ctx.fillStyle=P25B_WARN(w,1.3);ctx.fillRect(0,-32,L,64);ctx.strokeStyle='rgba(255,120,120,'+(.4+.4*Math.sin(B.t*30))+')';ctx.lineWidth=2;ctx.strokeRect(0,-32,L,64);ctx.fillStyle='rgba(255,150,150,.75)';for(let i=0;i<6;i++){const x=(i*94+B.t*420)%L;ctx.beginPath();ctx.moveTo(x,-13);ctx.lineTo(x+20,0);ctx.lineTo(x,13);ctx.fill();}ctx.restore();
}
function p25bHazLow(B){p25bHuntDraw(B);const bl=.35+.3*Math.sin(B.t*22);for(const h of B.H){if(h.t<0||!P25B_LOW[h.k])continue;P25B_LOW[h.k](h,h.warn!==undefined?clamp(h.t/h.warn,0,1):0,h.warn!==undefined&&h.t>h.warn&&h.t<h.warn+h.act,bl,B.t);}}
// ---------- attacks over the heroes: bullets, words, hands, windows ----------
function p25bHazTop(B){
 const t=B.t,G=P25B_G,out=h=>clamp(h.t>h.warn+h.act?1-(h.t-h.warn-h.act)*4:1,0,1);ctx.save();ctx.globalCompositeOperation='lighter';for(const h of B.H)if(h.k==='bul')ctx.drawImage(G.glow[h.c],h.x-h.r*2.6,h.y-h.r*2.6,h.r*5.2,h.r*5.2);ctx.restore();
 for(const h of B.H){if(h.t<0)continue;
  if(h.k==='bul'){
   if(h.home){const im=P2_IMG.nagrada_dark_front;if(p2ImgOk(im)){ctx.save();ctx.translate(h.x,h.y);ctx.rotate(Math.sin(t*5+h.y*.01)*.25);ctx.drawImage(im,20,60,150,130,-20,-18,40,35);ctx.restore();}continue;}
   ctx.fillStyle='#0a0510';ctx.beginPath();ctx.arc(h.x,h.y,h.r,0,6.3);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(h.x-h.r*.4,h.y-h.r*.5,2.5,2.5);
  }else if(h.k==='word'){const n=h.w.length,s=27;ctx.save();ctx.font='900 30px '+P25B_FONT;ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#16020a';for(let i=0;i<n;i++){const x=h.x+(h.v>0?-(n-1-i)*s:i*s);if(x<-30||x>W+30||h.w[i]===' ')continue;const y=h.y+Math.sin(h.t*3+i*.5)*5+10,j=Math.random()<.06?p25bR(-7,7):0;ctx.strokeText(h.w[i],x+j,y);ctx.fillStyle=i%7===Math.floor(t*6)%7?'#fff':'#ff4a5c';ctx.fillText(h.w[i],x+j,y);}ctx.restore();}
  else if(h.k==='slam'&&h.show>0){ctx.globalAlpha=out(h);p25bHandDraw(h,h.show);ctx.globalAlpha=1;}
  else if(h.k==='win'&&h.show>0){const y=h.y-h.h/2-(1-h.show)*320;ctx.save();ctx.globalAlpha=out(h);uiPanel(h.x-h.w/2,y,h.w,h.h);ctx.fillStyle='#3a2a1f';ctx.textAlign='center';ctx.font='900 13px '+P25B_FONT;ctx.fillText(['Сдаться?','Друзья не найдены','Удалить Никиту?','Вы уверены?'][h.n%4],h.x,y+26);for(const x of [-37,37]){ctx.fillStyle='#e23b3b';ctx.fillRect(h.x+x-29,y+38,58,22);ctx.fillStyle='#fff';ctx.fillText('ДА',h.x+x,y+54);}ctx.restore();}
 }
}

// ---------- Nikita, shards, friends ----------
function p25bHero(B){
 const p=B.p,t=B.t,im=d=>imgs['nikita_'+p22View(d)];
 for(const g of B.ghosts){if(g.boss){const q=P2_IMG['nagrada_'+g.boss+'_'+g.dir];if(p2ImgOk(q)){const w=178*q.naturalWidth/q.naturalHeight;ctx.globalAlpha=.4*(1-g.t/.34);ctx.drawImage(q,g.x-w/2,g.y-123,w,178);}continue;}const q=im(g.dir);if(p2ImgOk(q)){ctx.globalAlpha=.42*(1-g.t/.34);ctx.drawImage(p2Filtered(q,'brightness(2.2) hue-rotate(180deg) saturate(2)'),g.x-18,g.y-43,36,78);}}ctx.globalAlpha=1;
 if(B.lie){ctx.save();ctx.translate(p.x,p.y+30);ctx.rotate(-Math.PI/2);drawActor('nikita',{...p,x:0,y:0,dir:'down',moving:false,name:''});ctx.restore();return;}
 const q=im(p.dir);if(p2ImgOk(q)){ctx.save();ctx.translate(p.x,p.y+P21_FEET+2);ctx.scale(1,-1);ctx.globalAlpha=.2;ctx.drawImage(q,-18,-66,36,66);ctx.restore();}
 if(!(B.inv>0&&Math.floor(t*18)%2))drawActor('nikita',p);if(B.mode==='forgive')return;
 // the core: only it can be hit
 ctx.save();ctx.globalCompositeOperation='lighter';p25bGlow(B.held?'gold':'cyan',p.x,p.y+16,20+Math.sin(t*6)*2,.8);ctx.restore();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x,p.y+16,4,0,6.3);ctx.fill();
 for(let i=0;i<B.held;i++){const a=t*4+i*Math.PI;p25bShard(p.x+Math.cos(a)*32,p.y+Math.sin(a)*15,.62,t*3);}
 if(B.dash.cd>0){ctx.strokeStyle='rgba(150,230,255,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y+16,24,-1.57,-1.57+6.283*(1-B.dash.cd/(p25bHas('rusya')?.5:.8)));ctx.stroke();}
}
function p25bShard(x,y,s,a,pic){
 ctx.save();ctx.globalCompositeOperation='lighter';p25bGlow('gold',x,y,46*s,.75);ctx.restore();ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(a)*.35);ctx.scale(s,s);
 const edge=()=>{ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(15,-4);ctx.lineTo(7,20);ctx.lineTo(-10,15);ctx.lineTo(-15,-7);ctx.closePath();};edge();ctx.fillStyle='#ffe9a8';ctx.fill();
 if(pic&&p2ImgOk(P2_IMG[pic])){ctx.save();ctx.clip();ctx.drawImage(P2_IMG[pic],300,200,200,160,-22,-26,44,50);ctx.restore();}edge();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.restore();
}
const P25B_BUFF={joni:['violet','ЩИТ','170,110,255'],rusya:['cyan','СКОРОСТЬ','80,220,255'],abdu:['gold','ЛЕЧЕНИЕ','255,210,100'],sergey:['white','ВИДИТ УДАРЫ','235,240,255']};
function p25bFriends(B){
 for(const f of B.friends){const y=f.y+Math.sin(B.t*1.8+f.x)*5,[c,label,rgb]=P25B_BUFF[f.k],q=f.t!==undefined?clamp((B.t-f.t)/.5,0,1):1,two=B.mode===2,s=two?(f.k==='joni'?.72:.9):1;
  ctx.save();ctx.globalCompositeOperation='lighter';p25bGlow(c,f.x,y,74*q,.55*q);if(two){ctx.strokeStyle='rgba('+rgb+',.28)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(f.x,y);ctx.quadraticCurveTo((f.x+B.p.x)/2,y-70+Math.sin(B.t*3+f.x)*24,B.p.x,B.p.y+12);ctx.stroke();}ctx.restore();
  ctx.save();ctx.globalAlpha=q;ctx.translate(f.x,y);ctx.scale(s,s);p24DrawHero(p22Hero(f.k,'',0,0,f.x<480?'right':'left'));ctx.restore();
  if(two){ctx.fillStyle='#fff';ctx.font='900 11px '+P25B_FONT;ctx.textAlign='center';ctx.fillText(label,clamp(f.x,46,W-46),y+54);}}
}

// ---------- bars, the fake menu ----------
function p25bHudDraw(B){
 if(B.mode==='forgive')return;ctx.textAlign='center';
 if(B.mode==='repent'){if(B.go){ctx.font='900 13px '+P25B_FONT;ctx.fillStyle='rgba(255,255,255,.8)';ctx.fillText(touchText('ИДИТЕ К НЕМУ · W     ПРОБЕЛ — РЫВОК'),W/2,H-14);}return;}
 const b=B.boss,w=520,x=W/2-w/2,g=ctx.createLinearGradient(x,0,x+w,0);ctx.save();if(b.flash>0)ctx.translate(p25bR(-5,5),p25bR(-3,3));ctx.fillStyle='rgba(8,4,16,.82)';ctx.fillRect(x-6,12,w+12,26);ctx.strokeStyle='rgba(200,160,255,.9)';ctx.lineWidth=2;ctx.strokeRect(x-6,12,w+12,26);g.addColorStop(0,'#5a1fd0');g.addColorStop(1,'#ff3860');ctx.fillStyle=g;ctx.fillRect(x,17,w*b.hp/100,16);
 ctx.fillStyle='#fff';ctx.font='900 13px '+P25B_FONT;ctx.fillText(p23NagName(),W/2,30);if(B.mode===1){ctx.textAlign='right';ctx.fillText('∞',x+w-6,30);}ctx.restore();
 // Nikita's bar; in the second phase it is torn off and becomes a sword, small hearts stay over his head
 if(B.ui>0){
  if(B.ui<2.2){const k=B.ui/2.2,e=k*k;ctx.save();ctx.translate(134+(b.x-134)*e,H-33+(b.y-H+33)*e);ctx.rotate(k*9);uiBar(-110,-19,'НИКИТА · ЗДОРОВЬЕ',B.hp,'#e23b3b',220);ctx.restore();}
  for(let i=0;i<5;i++){const px=B.p.x-28+i*14,py=B.p.y-56;ctx.fillStyle=B.hp>i*20?'#ff4a5c':'rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(px-2.5,py,3.6,0,6.3);ctx.arc(px+2.5,py,3.6,0,6.3);ctx.moveTo(px-6,py+1);ctx.lineTo(px,py+8);ctx.lineTo(px+6,py+1);ctx.fill();}
 }else uiBar(24,H-52,'НИКИТА · ЗДОРОВЬЕ',B.hp,B.hp<30?'#ff5a3c':'#e23b3b',220);
 ctx.textAlign='right';ctx.font='900 12px '+P25B_FONT;ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillText(B.held?'E — БРОСИТЬ ОСКОЛОК':'ПОДБЕРИТЕ ОСКОЛОК',W-24,H-30);ctx.fillStyle='rgba(170,225,255,.7)';ctx.fillText(touchText('ПРОБЕЛ — РЫВОК'),W-24,H-14);
}
function p25bFakeMenu(B){ // only a picture: nothing is saved, deleted or closed here
 const m=B.menu,F=s=>{ctx.font='900 '+s+'px '+P25B_FONT;};ctx.textAlign='center';
 if(m>0){
  ctx.fillStyle='rgba(10,6,14,'+.72*clamp(m/.4,0,1)+')';ctx.fillRect(0,0,W,H);uiPanel(300,110,360,320);ctx.fillStyle='#3a2a1f';F(26);ctx.fillText('ПАУЗА',W/2,156);const s=Math.min(3,Math.floor(m/.55));
  ['ПРОДОЛЖИТЬ','СОХРАНИТЬ','ЗАГРУЗИТЬ','УДАЛИТЬ СОХРАНЕНИЕ'].forEach((q,i)=>{const y=180+i*58,on=i===s;ctx.fillStyle='#2b1d17';ctx.fillRect(336,y+4,288,44);ctx.fillStyle=on?(i===3?'#e23b3b':'#6fb0f0'):'#ffe7a8';ctx.fillRect(336,y,288,42);ctx.fillStyle=on&&i===3?'#fff':'#3a2a1f';F(15);ctx.fillText(q,W/2,y+27);});
  const cy=198+Math.min(3,m/.55)*58;ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(600,cy);ctx.lineTo(600,cy+24);ctx.lineTo(606,cy+18);ctx.lineTo(616,cy+18);ctx.closePath();ctx.fill();ctx.stroke();
  if(m>2.6){uiPanel(270,250,420,96);ctx.fillStyle='#3a2a1f';F(17);ctx.fillText(m<4?'Удаление сохранения…':'Сохранение удалено',W/2,284);ctx.fillStyle='#2b1d17';ctx.fillRect(300,302,360,16);ctx.fillStyle='#e23b3b';ctx.fillRect(302,304,356*clamp((m-2.6)/1.4,0,1),12);}
  if(m>4.5){ctx.fillStyle='rgba(120,0,20,'+(m-4.5)*.8+')';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';F(30);ctx.fillText('ШУТКА',W/2,500);}return;
 }
 const q=-m;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);if(q>.7&&q<3){ctx.fillStyle='#c9ccd6';ctx.font='15px Consolas,monospace';ctx.textAlign='left';ctx.fillText('Игра закрыта.'+(Math.floor(q*3)%2?'_':''),40,60);}
 if(q>3){const o=clamp((q-3)/1.1,0,1),im=P2_IMG.nagrada_portrait;if(p2ImgOk(im)){const h=540,w=h*im.naturalWidth/im.naturalHeight;ctx.save();ctx.globalAlpha=o;ctx.drawImage(im,W/2-w/2+(q>4.6?p25bR(-14,14):0),60,w,h);ctx.restore();}if(q>4.1){ctx.fillStyle='#fff';F(20);ctx.textAlign='center';ctx.fillText('Ты правда подумал, что так можно выйти?',W/2,40);}}
}

// ---------- effects over the finished picture ----------
function p25bPost(B){
 const f=B.fx,G=P25B_G,g=G.buf.getContext('2d'),turn=Math.abs(f.rot)>.004||Math.abs(f.flipX-1)>.004,grab=()=>{g.globalCompositeOperation='copy';g.drawImage(canvas,0,0,W,H);};if(turn||f.rgb>.03||f.tear>0)grab();
 if(turn){const z=1+Math.abs(Math.sin(f.rot))*.16;ctx.fillStyle='#05020c';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2,H/2);ctx.rotate(f.rot);ctx.scale(z*(Math.abs(f.flipX)<.02?.02:f.flipX),z);ctx.drawImage(G.buf,-W/2,-H/2);ctx.restore();if(f.rgb>.03||f.tear>0)grab();}
 if(f.rgb>.03){const d=f.rgb*13;['#ff0000','#00ffff'].forEach((c,i)=>{const q=G.ch[i].getContext('2d');q.globalCompositeOperation='copy';q.drawImage(G.buf,0,0,W/2,H/2);q.globalCompositeOperation='multiply';q.fillStyle=c;q.fillRect(0,0,W/2,H/2);});ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.save();ctx.globalCompositeOperation='lighter';ctx.drawImage(G.ch[0],-d,0,W,H);ctx.drawImage(G.ch[1],d,0,W,H);ctx.restore();}
 if(f.tear>0)for(let i=0;i<9;i++){const y=p25bR(H-44),h=p25bR(5,42);ctx.drawImage(G.buf,0,y,W,h,p25bR(-90,90)*Math.min(1,f.tear*2),y,W,h);}
 if(f.white>0){ctx.fillStyle='rgba(255,255,255,'+Math.min(1,f.white)+')';ctx.fillRect(0,0,W,H);}
 if(f.end){ctx.fillStyle='rgba(255,252,244,'+Math.min(1,f.end)+')';ctx.fillRect(0,0,W,H);}
}
function p25bDraw(){
 const B=p25b;if(!B)return;ctx.imageSmoothingEnabled=false;if(B.intro){const s=B.fx.shake*12;ctx.save();ctx.translate(p25bR(-s,s),p25bR(-s,s));p25iDraw();ctx.restore();if(B.fx.white>0){ctx.fillStyle='rgba(255,255,255,'+Math.min(1,B.fx.white)+')';ctx.fillRect(0,0,W,H);}return;}
 const f=B.fx,s=f.shake*15,fight=B.mode===1||B.mode===2,z=fight&&!B.menu?1+.012*p25iPulse():1,big=B.boss.form==='giant';ctx.save();ctx.translate(W/2+(Math.random()-.5)*s,H/2+(Math.random()-.5)*s);ctx.scale(z,z);ctx.translate(-W/2,-H/2);
 p25bBack(B);if(fight)p25iBars(p25iTime(),.5);if(big)p25bBossDraw(B);p25bFloor(B);p25bHazLow(B);if(!big)p25bBossDraw(B);
 for(const q of B.sh)p25bShard(q.x,q.y-8+Math.sin(q.t*3)*4,1+Math.max(0,.6-q.t)*1.6,q.t*2,q.pic);
 p25bFriends(B);p25bHero(B);p25bHazTop(B);for(const q of B.th)p25bShard(q.x,q.y,.9,q.t*40);
 ctx.save();ctx.globalCompositeOperation='lighter';const C={violet:'#b070ff',red:'#ff4a5c',cyan:'#58dcff',gold:'#ffd070',white:'#ffffff'};
 for(const a of B.parts){const k=1-a.t/a.l,z=a.s*k;ctx.globalAlpha=k;ctx.fillStyle=C[a.c];ctx.fillRect(a.x-z/2,a.y-z/2,z+.5,z+.5);}ctx.globalAlpha=1;
 for(const r of B.rings){const k=r.t/.7;ctx.strokeStyle='rgba('+r.c+','+(1-k)+')';ctx.lineWidth=14*(1-k)+1;ctx.beginPath();ctx.ellipse(r.x,r.y,30+k*330,20+k*210,0,0,6.3);ctx.stroke();}ctx.restore();
 if(B.dark)p2DrawNight(.8,[{x:B.p.x,y:B.p.y+10,r:210,a:.95},...B.sh.map(q=>({x:q.x,y:q.y,r:110,a:.8})),...B.H.filter(h=>h.home).map(h=>({x:h.x,y:h.y,r:60,a:.7})),{x:B.boss.x,y:P25B_BOSSY(),r:190,a:.8}],[]);
 if(B.fall){const k=clamp(B.fall/1.5,0,1);ctx.save();ctx.globalCompositeOperation='lighter';p25bGlow('red',B.boss.x,B.boss.y,90+k*760,k);p25bGlow('white',B.boss.x,B.boss.y,40+k*k*620,k);ctx.restore();}
 ctx.restore();ctx.drawImage(P25B_G.vig,0,0);p25bPost(B);
 if(B.menu)p25bFakeMenu(B);else if(!f.end)p25bHudDraw(B);if(B.title&&B.title<3.4)p25iTitle(B);
}
