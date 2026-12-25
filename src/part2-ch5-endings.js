// Part 2 · Chapter 5: the three endings and the credits (prefixes p25, p25c). Decided with the author on 2026-12-24.
//  good  - the bench; a strange phone gets a message meant for Nagrada; the sky turns red, it snows in summer, the father warns about somebody bigger;
//  bad   - long evening shadows: Sergey sees that «Nikita» has none; Nagrada rewinds the scene and wipes his memory; then the mirror;
//  weird - Diana eats everything and then the interface of the game;   credits - pictures of the chapters, music, the heroes with captions.
'use strict';
const P25_WHO={rusya:'РУСЯ',joni:'ДЖОНИ',abdu:'АБДУГУДБАЙ',sergey:'СЕРГЕЙ',nikita:'НИКИТА'};
const p25SitSergey=dx=>({im:imgs.sergey_front,x:P24_BENCH.x+dx,y:P24_BENCH.y,name:'СЕРГЕЙ'});

// ---------- good ----------
function p25EnterGood(){
 const b=P24_BENCH;p25.ending='good';p25.step='bench';p25Bench([['nikita',4,62,'up'],['rusya',-92,-10,'right'],['joni',96,-6,'left'],['abdu',-66,48,'right']]);p25.sit=[p25SitSergey(-17)];$('clock').textContent='18:30 · ПАРК';
 p25After(()=>p25Say('goodBench',()=>{delete p25.npc.nikita;p25.sit=[p25SitSergey(-19),{im:imgs.nikita_front,x:b.x+19,y:b.y,name:'НИКИТА'}];p25After(()=>p25Say('goodEnd',()=>p2FadeTo(p25GoodAlone,'ВСЕ РАСХОДЯТСЯ',1.8)),1800);}),1700);
}
function p25GoodAlone(){ // Nikita is the last to leave; somebody's phone rings on the bench
 const b=P24_BENCH;p25.npc={};p25.sit=null;p25.step='phone';p25.phone=.001;p2.night=.12;$('clock').textContent='19:40 · ПАРК';const n=p25.npc.nikita=p22Hero('nikita','НИКИТА',b.x+130,b.y+90,'right');n.goal={x:b.x+240,y:b.y+150};
 p25After(()=>{p2Sound('p2_phone.wav');n.goal=null;n.moving=false;n.dir='left';p25After(()=>{n.goal={x:b.x+40,y:b.y+22};},700);},1500);
 p25After(()=>{n.goal=null;n.moving=false;n.dir='left';p2Sound('p2_message.wav');p25Say('goodPhone',()=>{p25After(()=>{p25.scene='sky';p25.cut={type:'sky',t:0};p2Sound('p2_rewind.wav',.8);},700);});},4600);
}
function p25GoodStorm(){ // back in the park: red light and snow
 const b=P24_BENCH;p25.scene='yard';p25.step='storm';p25.cut=null;p25.red=1;p25.snow=.01;p2.night=.42;$('clock').textContent='??:?? · ПАРК';p2Sound('p2_door_bang.wav',.7);p25.shake=.8;
 p25After(()=>p25Say('goodSky',()=>{p25.father={x:b.x+250,y:b.y+96,dir:'left',moving:true,walkPhase:0,a:0,goal:{x:b.x+128,y:b.y+34}};p25.npc.nikita.dir='right';p25After(()=>p25Say('goodFather',()=>{p25.shake=1.6;p25.red=2;p2Sound('p2_caught.wav',.9);p25After(()=>p2FadeTo(p25cStart,'ПРОДОЛЖЕНИЕ СЛЕДУЕТ',2.4),1700);}),2300);}),1900);
}
function p25DrawSky(){ // the camera looks up: an ordinary evening is flooded with red, then snow
 const t=p25.cut.t,A=p24dMakeArt(),k=clamp((t-1.1)/1.9,0,1),up=clamp(t/1.6,0,1),g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#33427f');g.addColorStop(.55,'#d98a6a');g.addColorStop(1,'#ffcf8a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='rgba(255,240,220,.4)';for(let i=0;i<9;i++){ctx.beginPath();ctx.ellipse((i*137+t*9)%(W+200)-100,90+(i*53)%240,90+(i*31)%70,10+i%4*4,0,0,6.3);ctx.fill();}
 // the red comes from one point, like ink in water
 if(k>0){const r=k*k*1150+30;ctx.save();ctx.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.283,q=r*(1+Math.sin(a*5+t*2)*.1+Math.sin(a*9-t*3)*.06);ctx.lineTo(690+Math.cos(a)*q,170+Math.sin(a)*q);}ctx.closePath();ctx.clip();ctx.drawImage(A.sky,0,0);ctx.restore();if(k<1){const q=ctx.createRadialGradient(690,170,Math.max(1,r*.8),690,170,r*1.15);q.addColorStop(0,'rgba(255,60,40,0)');q.addColorStop(.6,'rgba(255,90,60,.55)');q.addColorStop(1,'rgba(255,60,40,0)');ctx.fillStyle=q;ctx.fillRect(0,0,W,H);}}
 // roofs and poplars of the mahalla below
 ctx.save();ctx.translate(0,(1-up)*170);ctx.fillStyle='#0b0710';ctx.fillRect(0,540,W,240);for(const [x,w,h] of [[30,150,66],[230,120,48],[420,190,80],[690,130,54],[840,150,70]]){ctx.fillRect(x,540-h*.5,w,h);ctx.beginPath();ctx.moveTo(x-14,540-h*.5);ctx.lineTo(x+w/2,540-h*1.15);ctx.lineTo(x+w+14,540-h*.5);ctx.fill();}for(const [x,h] of [[196,150],[212,118],[392,132],[650,160],[826,126]]){ctx.beginPath();ctx.ellipse(x,540-h/2,11,h/2,0,0,6.3);ctx.fill();}ctx.restore();
 p25SnowDraw(clamp((t-2.7)/1.2,0,1),t);
}
function p25SnowDraw(k,t){if(k<=0)return;ctx.fillStyle='rgba(250,250,255,.92)';for(let i=0;i<190*k;i++){const z=.5+(i%6)*.24,x=((i*137.5+t*(120+z*170))%(W+60))-30,y=((i*89.3+t*(150+z*150))%(H+40))-20,s=1.4+z*1.8;ctx.fillRect(x,y,s*1.5,s);}}

// ---------- bad ----------
function p25BadBench(){const b=P24_BENCH;p25.npc={};p25Bench([['nikita',52,58,'left'],['rusya',-104,-10,'right'],['joni',98,-10,'left'],['abdu',-66,48,'right']],{noShadow:true});p25.sit=[p25SitSergey(0)];}
function p25EnterBad(){
 p25.ending='bad';p25.step='bench';p2.night=.12;p25BadBench();$('clock').textContent='19:10 · ПАРК';
 p25After(()=>p25Say('badBench',()=>{p25.step='shadow';p25.look=.001;p25After(()=>p25Say('badNotice',()=>{ // everything stops, only he moves
   p25.step='freeze';p25.freeze=.001;p2Sound('p2_glass.wav',.7);p25After(()=>p25Say('badErase',()=>{p25.step='rewind';p25.freeze=0;p25.rew=.001;p2Sound('p2_rewind.wav',1.2);
    p25After(()=>{p25.rew=0;p25.look=0;p25.step='again';p25BadBench();$('clock').textContent='19:10 · ПАРК';p25After(()=>p25Say('badAgain',()=>p2FadeTo(()=>{p25.scene='mirror';p25.step='mirror';p25.cut={type:'mirror',t:0,st:0,near:0};},'ДОМА',2.2)),1500);},2300);}),1900);}),2600);}),1700);
}
function p25BadOver(){ // over the finished yard: the look at the shadows, the frozen moment, the rewind
 const n=p25.npc.nikita;if(!n)return;const x=n.x-p21.cam.x+W/2,y=n.y-p21.cam.y+H/2;
 if(p25.look&&!p25.freeze&&!p25.rew){const k=clamp(p25.look/2,0,1),g=ctx.createRadialGradient(x,y+30,70,x,y+30,330);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(8,2,12,'+.78*k+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.strokeStyle='rgba(255,255,255,'+.35*k*(.6+.4*Math.sin(p25.t*4))+')';ctx.lineWidth=1.5;ctx.setLineDash([6,7]);ctx.beginPath();ctx.ellipse(x+34,y+42,58,13,.2,0,6.3);ctx.stroke();ctx.setLineDash([]);}
 if(p25.freeze){ctx.save();ctx.globalCompositeOperation='saturation';ctx.fillStyle='#808080';ctx.fillRect(0,0,W,H);ctx.restore();ctx.fillStyle='rgba(10,6,22,.5)';ctx.fillRect(0,0,W,H);
  const im=P2_IMG.nagrada_front,h=78+Math.min(1,p25.freeze/1.4)*150,w=h*im.naturalWidth/im.naturalHeight,j=Math.random()<.12?p25bR(-14,14):0;if(p2ImgOk(im)){const g=ctx.createRadialGradient(x,y,8,x,y,h);g.addColorStop(0,'rgba(190,20,40,.4)');g.addColorStop(1,'rgba(60,0,10,0)');ctx.fillStyle=g;ctx.fillRect(x-h,y-h,h*2,h*2);ctx.drawImage(im,x-w/2+j,y+38-h,w,h);}}
 if(p25.rew){const k=p25.rew;for(let i=0;i<16;i++){const yy=(i*47+k*1500)%H,hh=8+(i*11)%30;ctx.drawImage(canvas,0,yy,W,hh,p25bR(-120,120),yy,W,hh);}ctx.fillStyle='rgba(180,200,255,.16)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(255,255,255,'+clamp(k-1.5,0,.8)*1.2+')';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';for(const o of [0,30]){ctx.beginPath();ctx.moveTo(44+o,150);ctx.lineTo(70+o,134);ctx.lineTo(70+o,166);ctx.fill();}}
}
// the mirror: silence, the lamp dies and lights again, every time Nikita is closer to the glass
const P25_DARK=[[2.2,.5],[4,.35],[5.4,.6]];
function p25MirrorUpdate(dt){
 const c=p25.cut,was=c.t-dt;for(const [i,[a,d]] of P25_DARK.entries())if(was<a+d*.5&&c.t>=a+d*.5){c.near=i+1;p2Sound('p2_crack.wav',.35);}
 if(c.st===0&&c.t>7){c.st=1;c.knock=0;p2Sound('p2_door_bang.wav',.8);p25After(()=>p25Say('badMirror',()=>{c.st=2;c.out=c.t;p2Sound('p2_glass.wav',.4);p25After(()=>{c.st=3;c.eye=c.t;p2Sound('p2_caught.wav',1);p25After(()=>{c.st=4;p25After(()=>p2FadeTo(p25cStart,'',2.4),3600);},420);},2900);}),900);}
 if(c.st===1){c.knock+=dt;if(Math.random()<dt*2.2)p2Sound('p2_door_bang.wav',.25);}
}
function p25DrawMirror(){
 const c=p25.cut,t=c.t,out=c.out?t-c.out:0;
 if(c.st===4){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);const e=t-c.eye-.42,a=clamp(e/.8,0,1)*clamp((3.2-e)*2,0,1);ctx.fillStyle='rgba(235,232,240,'+a+')';ctx.textAlign='center';ctx.font='italic 700 24px Georgia,serif';ctx.fillText('Спасибо, что играл за меня.',W/2+p25bR(-.6,.6),H/2);return;}
 if(c.st===3){const im=P2_IMG.nagrada_dark_front;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);if(p2ImgOk(im)){const h=2300,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,W/2-w*.43+p25bR(-20,20),H/2-h*.19+p25bR(-20,20),w,h);}return;}
 const dark=P25_DARK.some(([a,d])=>t>a&&t<a+d),fl=dark?.03:.86+.1*Math.sin(t*2)+(Math.random()<.04?-.5:0);
 ctx.fillStyle='#0c0d14';ctx.fillRect(0,0,W,H);for(let x=0;x<W;x+=48){ctx.fillStyle=(x/48)%2?'#161a28':'#131623';ctx.fillRect(x,0,48,H);}ctx.fillStyle='#231713';ctx.fillRect(0,520,W,80);
 const kn=c.st===1?Math.max(0,Math.sin(c.knock*11))*(Math.sin(c.knock*2.2)>-.2?1:0):0;ctx.save();ctx.translate((Math.random()-.5)*kn*6,0);
 ctx.fillStyle='#5a3b1e';ctx.fillRect(296,30,368,500);ctx.fillStyle='#8d6535';ctx.fillRect(304,38,352,484);ctx.fillStyle='#c79a55';ctx.fillRect(304,38,352,6);ctx.save();ctx.beginPath();ctx.rect(320,54,320,452);ctx.clip();const g=ctx.createLinearGradient(320,54,640,506);g.addColorStop(0,'#24304a');g.addColorStop(1,'#0c111c');ctx.fillStyle=g;ctx.fillRect(320,54,320,452);
 const im=imgs.nikita_front;if(p2ImgOk(im)){const h=[92,176,292,430][c.near]*(1+kn*.03),w=h*im.naturalWidth/im.naturalHeight,y=[330,316,250,96][c.near];ctx.globalAlpha=(1-clamp(out/2.2,0,1)*.95)*(c.near<3?.55+c.near*.15:1);ctx.drawImage(c.near<3?p2Filtered(im,'brightness(.45)'):im,480-w/2,y-kn*6,w,h);
  if(c.st===1)for(const d of [-1,1]){ctx.fillStyle='#e0a983';ctx.fillRect(480+d*92-14,300-kn*14,28,30);ctx.fillStyle='rgba(235,245,255,'+.5*kn+')';ctx.beginPath();ctx.arc(480+d*92,315,34*kn+8,0,6.3);ctx.fill();}ctx.globalAlpha=1;}
 if(c.st>=1){ctx.strokeStyle='rgba(230,240,255,.5)';ctx.lineWidth=1.3;for(const [x,y] of [[388,315],[572,315]]){ctx.beginPath();for(let i=0;i<7;i++){const a=i*.9+x;ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*(16+i*5),y+Math.sin(a)*(16+i*4));}ctx.stroke();}}
 ctx.fillStyle='rgba(200,225,255,.08)';ctx.beginPath();ctx.moveTo(340,54);ctx.lineTo(430,54);ctx.lineTo(330,300);ctx.lineTo(320,300);ctx.fill();ctx.beginPath();ctx.moveTo(560,54);ctx.lineTo(600,54);ctx.lineTo(420,506);ctx.lineTo(380,506);ctx.fill();ctx.restore();ctx.restore();
 const turn=out>1.2,b=turn?P2_IMG.nagrada_pose_laugh:imgs.nikita_back;if(p2ImgOk(b)){const h=turn?430:390,w=h*b.naturalWidth/b.naturalHeight;ctx.drawImage(b,(turn?500:650)-w/2,turn?196:226,w,h);if(turn&&out<1.35){ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);}}
 const v=ctx.createRadialGradient(W/2,H/2,180,W/2,H/2,580);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.88)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(0,0,0,'+clamp(1-fl,0,1)+')';ctx.fillRect(0,0,W,H);
}

// ---------- weird ----------
function p25EnterWeird(){p25.ending='weird';p25.scene='weird';p25.step='weird';$('clock').textContent='??:?? · КОСМОС';p25.cut={type:'weird',t:0,said:0,size:1,food:p25WeirdFood()};}
function p25WeirdFood(){const f=[],add=(k,im,x,y,s,r=0)=>f.push({k,im,x,y,x0:x,y0:y,s,r,on:true});
 add('throne',P22_THRONE_FILE,150,130,.3);add('miami','bg_miami',770,120,.26,.1);add('hotel','bg_hotel',190,430,.2,-.12);add('forest','bg_forest',800,430,.22,-.06);add('glass',null,480,520,1);add('nag','nagrada_giant',480,190,.34);return f;}
function p25WeirdUpdate(dt){
 const c=p25.cut;if(c.said===0&&c.t>1.6){c.said=1;p25Say('weirdStart',()=>{c.said=2;c.e0=c.t;});return;}
 if(c.said>=2&&c.said<8){
  const i=c.said-2,f=c.food.find(q=>q.k===['glass','hotel','forest','miami','throne','nag'][i]),k=(c.t-c.e0)/(i===5?2.6:1.15);if(i===5&&!c.nagSaid){c.nagSaid=true;p25Say('weirdEat',()=>{c.e0=c.t;});return;}
  const e=clamp(k,0,1),q=e*e*(3-2*e);f.x=f.x0+(480-f.x0)*q+Math.sin(q*9)*60*(1-q);f.y=f.y0+(300-f.y0)*q;f.k2=1-q*.93;f.r+=dt*4*q;c.mouth=Math.max(0,Math.sin(k*Math.PI*1.1));
  if(k>=1){f.on=false;c.said++;c.e0=c.t+.12;c.size+=.14;p25Bite();if(c.said===8)p25After(()=>p25Say('weirdEnd',()=>p25EatHud()),1500);}
 }
 if(c.said===9){c.mouth=Math.max(0,Math.sin((c.t-c.e0)*Math.PI/.55));}
 if(c.said===10){c.eatAll=Math.min(1,(c.eatAll||0)+dt/2.2);c.mouth=1;if(c.eatAll>=1&&!c.gone){c.gone=true;p2Sound('p2_giggle.wav',.5);p25After(()=>p2FadeTo(p25cStart,'',.8),1600);}}
}
function p25Bite(){p25.shake=.4;playSfx('pickup');p2Sound('p2_crack.wav',.35);}
// the real panels of the page fly into her mouth one by one; p25HudBack puts them back (also when the player leaves)
let P25_EATEN=[];
function p25EatHud(){
 const c=p25.cut,box=canvas.getBoundingClientRect(),mx=box.left+box.width*.5,my=box.top+box.height*.5,L=[...document.querySelectorAll('#topbar>.hud-card,#right-hud>*,#hint')].filter(e=>e.offsetParent!==null&&e.offsetWidth>4);c.said=9;c.e0=c.t;
 L.forEach((e,i)=>p25After(()=>{const r=e.getBoundingClientRect(),z=e.offsetWidth?r.width/e.offsetWidth:1;P25_EATEN.push(e);e.style.transition='transform .55s cubic-bezier(.5,-.3,.8,.5),opacity .1s .5s';e.style.transform='translate('+(mx-r.left-r.width/2)/z+'px,'+(my-r.top-r.height/2)/z+'px) rotate('+(i%2?300:-300)+'deg) scale(.05)';e.style.opacity='0';c.size+=.05;p25Bite();},350+i*560));
 p25After(()=>{c.e0=c.t;c.said=8.5;p25Say('weirdMenu',()=>{c.said=10;p2Sound('p2_rewind.wav',.9);});},900+L.length*560);
}
function p25HudBack(){for(const e of P25_EATEN){e.style.transition='';e.style.transform='';e.style.opacity='';}P25_EATEN=[];}
function p25DrawWeird(){
 const c=p25.cut,t=c.t,sh=p25.shake*16,all=c.eatAll||0,z=1-all*all*.97;if(all){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);} // at the end the picture itself goes down her throat
 ctx.save();if(all){ctx.translate(480,300);ctx.rotate(all*all*3);ctx.scale(z,z);ctx.translate(-480,-300);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();}p25bSpace(t,.4);ctx.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 for(const f of c.food){if(!f.on)continue;const k=f.k2||1;ctx.save();ctx.translate(f.x,f.y+Math.sin(t*1.3+f.x0)*8*k);ctx.rotate(f.r*(f.k==='glass'?.3:1));ctx.scale(k,k);
  if(f.k==='glass'){ctx.fillStyle='rgba(150,205,245,.3)';ctx.strokeStyle='rgba(225,242,255,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-330,-24);ctx.lineTo(330,-30);ctx.lineTo(390,40);ctx.lineTo(-380,46);ctx.closePath();ctx.fill();ctx.stroke();}
  else{const im=typeof f.im==='string'?P2_IMG[f.im]:p2ImgOk(f.im)?f.im:P22_THRONE;if(im&&(im.naturalWidth||im.width)){const w=(im.naturalWidth||im.width)*f.s,h=(im.naturalHeight||im.height)*f.s,q=f.k==='throne'?170/h:1;if(f.k!=='nag'&&f.k!=='throne'){ctx.fillStyle='#eaf4ff';ctx.fillRect(-w/2-4,-h/2-4,w+8,h+8);}ctx.drawImage(im,-w*q/2,-h*q/2,w*q,h*q);}}ctx.restore();}
 [['nikita',90,300],['sergey',870,300],['rusya',250,560],['abdu',710,560],['joni',70,520]].forEach(([k,x,y],i)=>{const a=t*.7+i*1.7;ctx.save();ctx.translate(x+Math.sin(a)*14,y+Math.cos(a*1.2)*12);ctx.rotate(Math.sin(a*.8)*.3);ctx.scale(.9,.9);p24DrawHero(p22Hero(k,'',0,0,x<480?'right':'left'));ctx.restore();});
 if(all)ctx.restore();
 const im=P2_IMG[c.said>=8?'diana_burger_front':'diana_front'],h=170*c.size*(1+(c.mouth||0)*.05),app=clamp((t-.3)/1.2,0,1);if(p2ImgOk(im)){const w=h*im.naturalWidth/im.naturalHeight,y=330+(1-app)*420;ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(480,y,20,480,y,h);g.addColorStop(0,'rgba(255,190,90,.42)');g.addColorStop(1,'rgba(255,120,30,0)');ctx.fillStyle=g;ctx.fillRect(480-h,y-h,h*2,h*2);ctx.restore();
  ctx.save();ctx.translate(480,y+h/2);ctx.rotate(Math.sin(t*2)*.03);ctx.drawImage(im,-w/2,-h,w,h);if((c.mouth||0)>.05){ctx.fillStyle='#2a0508';ctx.beginPath();ctx.ellipse(0,-h*.66,w*.2*c.mouth,h*.09*c.mouth,0,0,6.3);ctx.fill();}ctx.restore();if(all<.4)drawName(480,y-h/2-8,p22DianaName());}
 if(!all)ctx.restore();
}

// ---------- shared: updates of the endings, light over the yard ----------
function p25CutUpdate(dt){
 const c=p25.cut;if(c.type==='mirror')p25MirrorUpdate(dt);else if(c.type==='weird')p25WeirdUpdate(dt);else if(c.type==='credits')p25cUpdate(dt);
 else if(c.type==='sky'&&c.t>4.6&&!c.done){c.done=true;p2FadeTo(p25GoodStorm,'',.7);}
}
function p25EndingUpdate(dt){
 for(const k of ['look','freeze','rew','phone'])if(p25[k])p25[k]+=dt;if(p25.snow)p25.snow=Math.min(1,p25.snow+dt*.5);
 for(const a of Object.values(p25.npc))if(a&&a.goal&&p21Step(a,a.goal.x,a.goal.y,dt,120)){a.goal=null;a.moving=false;}
 const n=p25.npc.nikita;if(n&&p25.red){actors.nikita.x=n.x;actors.nikita.y=n.y;} // the light of the yard follows him
 const f=p25.father;if(f){f.a=Math.min(1,f.a+dt);if(f.goal&&p21Step(f,f.goal.x,f.goal.y,dt,120)){f.goal=null;f.moving=false;f.dir='left';}}
}
function p25PhoneDraw(){const b=P24_BENCH,x=b.x+6,y=b.y-10,k=p25.phone,j=Math.sin(k*46)*(Math.sin(k*3)>0?1.6:0);ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y,2,x,y,54);g.addColorStop(0,'rgba(255,70,70,.6)');g.addColorStop(1,'rgba(255,40,40,0)');ctx.fillStyle=g;ctx.fillRect(x-54,y-54,108,108);ctx.restore();ctx.fillStyle='#0d0f16';ctx.fillRect(x-8+j,y-13,16,25);ctx.fillStyle='#ff6a62';ctx.fillRect(x-6+j,y-10,12,18);ctx.fillStyle='#3a0a0c';for(let i=0;i<3;i++)ctx.fillRect(x-4+j,y-7+i*5,i===2?5:8,2);}
// returns true when nothing more has to be drawn over the yard
function p25EndingOver(){
 if(p25.stage==='bad')p25BadOver();
 if(!p25.red)return false;ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle=p25.red>1?'rgb(255,70,64)':'rgb(255,112,100)';ctx.fillRect(0,0,W,H);ctx.restore();ctx.fillStyle='rgba(238,226,236,'+.2*p25.snow+')';ctx.fillRect(0,0,W,H);p25SnowDraw(p25.snow,p25.t);
 const v=ctx.createRadialGradient(W/2,H/2,200,W/2,H/2,600);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(40,0,6,.85)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);return true;
}

// ---------- credits ----------
const P25C_SHOTS=[['1a','ГЛАВА 1','Ночное приключение'],['1b','ГЛАВА 1','Главное — не скрипеть'],['2a','ГЛАВА 2','Фестиваль'],['2b','ГЛАВА 2','Космос'],['3a','ГЛАВА 3','Майами'],['3b','ГЛАВА 3','Закулисье'],['4a','ГЛАВА 4','Чужие проступки'],['4b','ГЛАВА 4','Лес'],['5a','ГЛАВА 5','Двое']];
// ТЕКСТ ТИТРОВ, одна строка = одна строка на экране. Звёздочка в начале: жёлтый заголовок. Пустые кавычки: отступ. Кавычки и запятые не трогать.
const P25C_TEXT=[
 '*СТРИПТИЗЕР НИКИТА',
 'Часть 2',
 '',
 '*СЮЖЕТ, ИДЕИ И ДИАЛОГИ',
 'Автор игры',
 'Джонатан',
 'Сергей',
 '*КОД',
 'Claude',
 'и чутка автор',
 '*СПРАЙТЫ',
 'Автор игры и Gemini',
 'SpriteCook',
 '',
 '*УЛИЦЫ МАХАЛЛИ',
 '© участники OpenStreetMap',
 '',
 '*МУЗЫКА',
 'Lonely Night, Space Arp — Centurion_of_war',
 'Project Utopia, My Street — congusbongus',
 'Echoes of the Past — isaiah658',
 'Heavenly Loop, Awestruck — isaiah658',
 'Menacing Otherworld — Ruskerdax',
 'Time Paradox (Rare Edition) — Rare',
 'по треку Juora (Undertale AU)',
 'Athazagoraphobia — Richy',
 'из игры Find the Chomiks',
 'Запахло весной (Gachi Remix) — datezrealboi',
 'оригинал — группа «Бутырка»',
 '',
 '*ОТДЕЛЬНОЕ СПАСИБО',
 'Джони за 2 главу, Сергею за 4-5 главы 1 части, а также Руслану',
];
// a line longer than 38 letters goes on in the next one, so any text fits the column
const P25C_LINES=P25C_TEXT.flatMap(s=>{const o=[''];for(const w of s.split(' ')){const l=o[o.length-1];if(l&&(l+' '+w).length>38)o.push(w);else o[o.length-1]=l?l+' '+w:w;}return o;});
// ГЕРОИ В ТИТРАХ: [картинка (не менять), имя, подпись]
const P25C_CAST=[
 ['nikita','НИКИТА','Извинился. Четыре раза. Туз порван в хлам'],
 ['sergey','СЕРГЕЙ','До сих пор должен 500 сум. Собакоед'],
 ['joni','ДЖОНИ','Занял два кресла и в титрах. Русских матов знает меньше чем Узбекских. Амингискискаман уже как гимн'],
 ['rusya','РУСЯ','Как обычно. Теперь относится к Никите иначе'],
 ['abdu','АБДУГУДБАЙ','Вернулся на поле. С тысячей. Чмо по факту'],
 ['diana','ДИАНА','Ждёт кафе.'],
 ['serebrita','СЕРЕБРИТА','Просто легенда Никиты, Златика так и не встретил.'],
 ['stepfathers','ОТЧИМЫ','Получили неверный адрес. Снова.'],
 ['father','ПАПА','Держал дверь, сколько мог.'],
 ['nagrada','НАГРАДА','Он был тут всё это время. И будет'],
];
const P25C_A=46,P25C_ONE=3.4; // seconds of the first part, seconds for every hero
function p25cStart(){p25.timers=[];p25.scene='credits';p25.step='credits';p25.red=0;p25.shake=0;p2.night=0;p25bHud('hide');p25HudBack();p25.cut={type:'credits',t:0};}
const p25cMusic=()=>p25.ending==='bad'?'p2_athazagoraphobia':'p2_space_violin';
function p25cUpdate(){const c=p25.cut;if(!c.out&&c.t>P25C_A+P25C_CAST.length*P25C_ONE+3.6){c.out=true;p2FadeTo(()=>p25End(),'',1.8);}}
function p25cKey(e,k){ // SPACE: the first part -> the heroes -> the end
 if(!p25||p25.scene!=='credits'||k!==' '||e.repeat||p2Paused||p2.fade)return false;e.preventDefault();const c=p25.cut;c.t=c.t<P25C_A?P25C_A:P25C_A+P25C_CAST.length*P25C_ONE+3.6;return true;
}
function p25cDraw(){
 const t=p25.cut.t,F='"Trebuchet MS",Arial';ctx.fillStyle='#06040c';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';for(let i=0;i<90;i++){ctx.globalAlpha=.25+.35*Math.abs(Math.sin(t+i));ctx.fillRect((i*173+t*(3+i%4))%W,(i*97)%H,1.5,1.5);}ctx.globalAlpha=1;ctx.textAlign='center';
 if(t<P25C_A){
  const n=P25C_SHOTS.length,one=P25C_A/n,i=Math.min(n-1,Math.floor(t/one)),k=t/one-i,[id,ch,name]=P25C_SHOTS[i],im=P2_IMG['cr_'+id],a=Math.min(1,k*6,(1-k)*6),x=40,y=118,w=500,h=312;
  ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate((i%2?1:-1)*.014);ctx.globalAlpha=a;ctx.fillStyle='#f3ead6';ctx.fillRect(-w/2-10,-h/2-10,w+20,h+58);if(p2ImgOk(im)){const z=1.03+k*.1,dx=(i%2?1:-1)*k*14;ctx.save();ctx.beginPath();ctx.rect(-w/2,-h/2,w,h);ctx.clip();ctx.drawImage(im,-w*z/2+dx,-h*z/2,w*z,h*z);ctx.restore();}ctx.fillStyle='#3a2a1f';ctx.font='900 14px '+F;ctx.fillText(ch+' · '+name,0,h/2+30);ctx.restore();
  const X=770,L=30,Y=H+30-(t/P25C_A)*(P25C_LINES.length*L+H+20);ctx.save();ctx.beginPath();ctx.rect(570,30,W-570,H-60);ctx.clip();P25C_LINES.forEach((s,q)=>{const y=Y+q*L;if(!s||y<0||y>H+20)return;const hd=s[0]==='*';ctx.globalAlpha=clamp(Math.min(y-40,H-40-y)/60,0,1);ctx.font=(q===0?'900 24px ':hd?'900 13px ':'700 16px ')+F;ctx.fillStyle=hd?'#ffd97a':'#f2eefc';ctx.fillText(hd?s.slice(1):s,X,y);});ctx.restore();
 }else{
  const T=t-P25C_A,i=Math.floor(T/P25C_ONE);if(i<P25C_CAST.length){const [k,name,cap]=P25C_CAST[i],q=T/P25C_ONE-i,a=Math.min(1,q*7,(1-q)*7),x=480+Math.pow(1-clamp(q*3,0,1),2)*420-Math.pow(clamp(q*3-2,0,1),2)*420,moving=q<.3||q>.7,dir=moving?'left':'down';
   const g=ctx.createRadialGradient(480,392,10,480,392,230);g.addColorStop(0,'rgba(255,225,150,.24)');g.addColorStop(1,'rgba(255,225,150,0)');ctx.fillStyle=g;ctx.fillRect(200,160,560,460);ctx.save();ctx.translate(x,k==='joni'?362:330);const s=k==='joni'?1.6:2.5;ctx.scale(s,s);const h={...p22Hero(k,'',0,0,dir),moving,walkPhase:t*9};
   if(k==='diana')p2DrawChar('diana',h,{h:80});else if(k==='serebrita')p2DrawChar('serebrita',h,{});else if(k==='nagrada')p2DrawChar('nagrada',h,{h:84});else if(k==='father')c5bDrawFather(0,0,dir,{moving,phase:t*9});else if(k==='stepfathers'){p2DrawChar('stepfather1',{...h,x:-24},{h:84});p2DrawChar('stepfather2',{...h,x:24},{h:84});}else p24DrawHero(h);ctx.restore();
   ctx.globalAlpha=a;ctx.font='900 34px '+F;ctx.fillStyle='#ffd97a';ctx.fillText(name,W/2,112);ctx.font='700 19px '+F;ctx.fillStyle='#f2eefc';ctx.fillText(cap,W/2,150,W-60);ctx.globalAlpha=1;
  }else{const a=clamp((T-P25C_CAST.length*P25C_ONE)/.8,0,1);ctx.globalAlpha=a;ctx.font='900 46px '+F;ctx.fillStyle='#fff';ctx.fillText(p25.ending==='good'?'ПРОДОЛЖЕНИЕ СЛЕДУЕТ':'КОНЕЦ',W/2,H/2);ctx.font='700 18px '+F;ctx.fillStyle='#d9d2ee';ctx.fillText('Спасибо за игру',W/2,H/2+44);ctx.globalAlpha=1;}
 }
 ctx.font='900 11px '+F;ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillText(touchText('ПРОБЕЛ — ДАЛЬШЕ'),W/2,H-14);
}
