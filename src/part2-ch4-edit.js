// Part 2 · Chapter 4: behind the memories (prefix p24e). Opens when Sergey's own memory breaks: a cracked glass road in the space of chapter 2.
// The author's idea: the player learns why Nagrada changes memories (to change what happened), how (dreams, and the messages that scare people)
// and why Sergey can look into them (Nagrada used Sergey's memory for the dream of chapter 2; the father keeps that door open).
// On the way: the sleeping friends with their phones, two versions of the dacha evening, Nagrada moving people like dolls; then a run back to the golden door.
'use strict';
const P24E_W=2100,P24E_DOOR={x:110,y:380},P24E_SLEEP={x:560,y:395},P24E_FRAMES={x:1130,y:395},P24E_NAG=1560;
let P24E_PICS=null;
const P24E_DOLLS=[{k:'joni',x:1690,y:290},{k:'abdu',x:1980,y:318},{k:'rusya',x:1900,y:420}];
const p24eTop=x=>262+Math.sin(x*.006)*16+Math.sin(x*.021)*5,p24eBot=x=>500+Math.sin(x*.005+2)*18+Math.sin(x*.027)*4; // edges of the glass road (feet)
function p24eStart(){
 const s=p24.s;p24.lead='sergey';p2.character='sergey';p24.scene='edit';p24.step='edit';actors.nikita.visible=false;p2.night=0;s.x=P24E_DOOR.x+50;s.y=P24E_DOOR.y;s.dir='right';s.moving=false;s.visible=true;
 p24.e={t:0,cam:W/2,seen:{},mode:'look',wave:0,shake:0,nag:{key:'nikita',x:1770,y:360,dir:'left',visible:true,moving:false,walkPhase:0,goal:null,wait:1},pull:0};
 $('clock').textContent='ЗА СТЕКЛОМ';p24After(()=>p24Say('editStart',()=>p24Obj()),1500);
}
function p24eBlocked(x,y){const f=y+P21_FEET;return x<50||x>P24E_W-60||f<p24eTop(x)+16||f>p24eBot(x)-8;}
function p24eUpdate(dt){
 const e=p24.e,s=p24.s,n=e.nag;if(!e)return;e.t+=dt;e.shake=Math.max(0,e.shake-dt);
 if(e.mode==='look'||e.mode==='run')p2Walk(s,dt,p24eBlocked,165);else s.moving=false;
 e.cam+=(clamp(s.x+(e.mode==='run'?-60:60),W/2,P24E_W-W/2)-e.cam)*Math.min(1,dt*4);
 if(e.mode==='look'||e.mode==='talk'&&!dialogueOpen){ // Nagrada goes from doll to doll
  if(e.mode==='look'){if(n.wait>0){n.wait-=dt;n.moving=false;if(n.wait<=0){const d=P24E_DOLLS[Math.floor(Math.random()*3)];n.goal={x:d.x+(Math.random()<.5?-56:56),y:Math.max(330,d.y+30)};}}else if(n.goal&&p21Step(n,n.goal.x,n.goal.y,dt,80)){n.goal=null;n.wait=1.6;e.pull=1;}}
  e.pull=Math.max(0,e.pull-dt*.8);
  if(e.mode==='look'&&s.x>P24E_NAG){e.mode='talk';n.moving=false;n.dir='left';n.x=1720;n.y=s.y;s.dir='right';p24Obj();p24Say('editTalk',()=>{e.mode='run';e.wave=P24E_W+140;e.shake=1.2;p2Sound('p2_crack.wav',1.4);p2Sound('p2_giggle.wav',1.2);p2.stamina=100;p24Obj();});}
 }
 if(e.mode==='run'){
  e.wave-=dt*(e.wave-s.x>520?330:196);if(e.wave<s.x+16&&!godOn){e.mode='caught';p2FadeTo(()=>{s.x=P24E_NAG-60;s.y=380;e.wave=P24E_W+140;e.mode='run';p2.stamina=100;},'ЕЩЁ РАЗ',1);return;}
  if(s.x<P24E_DOOR.x+44){e.mode='out';playSfx('confirm');p24Say('editOut',()=>p2FadeTo(()=>p24Enter('abdu'),'НА СЛЕДУЮЩИЙ ДЕНЬ',1.8));}
 }
}
function p24eNear(){const e=p24.e,s=p24.s;if(e.mode!=='look')return null;return !e.seen.sleep&&Math.hypot(s.x-P24E_SLEEP.x,s.y-P24E_SLEEP.y)<150?'sleep':!e.seen.frames&&Math.hypot(s.x-P24E_FRAMES.x,s.y-P24E_FRAMES.y)<150?'frames':null;}
function p24eInteract(){const k=p24eNear();if(!k)return;p24.e.seen[k]=true;playSfx('click');p24Say(k==='sleep'?'editSleep':'editFrames');}
function p24eGodNext(){const e=p24.e;if(e.mode==='look')p24.s.x=P24E_NAG+10;else p24Enter('abdu');}
function p24eObjective(){const m=p24.e&&p24.e.mode;return m==='look'?'Идите по стеклу. Кто-то там, впереди':m==='run'?'Бегите назад, к золотой двери · Shift':'…';}

// ---------- draw ----------
// the two evenings on the floating pictures: how it was here, and the one planted by Nagrada
function p24ePics(){
 if(P24E_PICS)return;const m={id:'rusya',D:P24M.rusya,t:0,trail:[],fin:null};if(!P24M_BG)p24mBake({id:'rusya',D:P24M.rusya,t:0,trail:[],fin:null});
 P24E_PICS=[p2.route==='bad'?'bad':'good',null].map(v=>{ctx.save();p24mRoomBg();ctx.restore();p24mScene(m,v,false);const c=document.createElement('canvas');c.width=480;c.height=300;c.getContext('2d').drawImage(canvas,0,0,480,300);return c;});
}
function p24eThread(x,y,sw){ctx.strokeStyle='rgba(190,210,255,.5)';ctx.lineWidth=1;for(const d of [-13,0,13]){ctx.beginPath();ctx.moveTo(x+d,y+(d?6:-34));ctx.quadraticCurveTo(x+d+sw,y-160,x+d*2+sw*2,-20);ctx.stroke();}}
function p24eRoad(x0){
 const p=new Path2D();p.moveTo(30,p24eTop(30));for(let x=30;x<=P24E_W-30;x+=30)p.lineTo(x,p24eTop(x));for(let x=P24E_W-30;x>=30;x-=30)p.lineTo(x,p24eBot(x));p.closePath();
 ctx.save();ctx.fillStyle='rgba(120,180,235,.17)';ctx.fill(p);ctx.clip(p);ctx.fillStyle='rgba(220,240,255,.07)';for(let i=0;i<16;i++){const x=(i*171)%P24E_W;ctx.beginPath();ctx.moveTo(x,230);ctx.lineTo(x+70,230);ctx.lineTo(x-90,530);ctx.lineTo(x-160,530);ctx.fill();}
 let s=31;const r=()=>(s=(s*16807)%2147483647)/2147483647;ctx.strokeStyle='rgba(225,244,255,.42)';ctx.lineWidth=1.2;for(let i=0;i<46;i++){let x=r()*P24E_W,y=250+r()*260,a=r()*6;const vis=x>x0-120&&x<x0+W+120;ctx.beginPath();ctx.moveTo(x,y);for(let k=0;k<5;k++){a+=(r()-.5)*1.3;x+=Math.cos(a)*26;y+=Math.sin(a)*18;ctx.lineTo(x,y);}if(vis)ctx.stroke();}
 ctx.restore();ctx.strokeStyle='rgba(210,238,255,.8)';ctx.lineWidth=2;ctx.stroke(p);
}
function p24eDraw(){
 const e=p24.e,s=p24.s;if(!e)return;p24ePics();const cx=Math.round(e.cam-W/2),sh=e.shake*7;
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#05030f');g.addColorStop(1,'#120a2a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(const [x,y,r,c] of [[.3,.3,330,'rgba(140,60,200,.2)'],[.8,.7,300,'rgba(190,30,60,.16)']]){const X=x*W-cx*.06,q=ctx.createRadialGradient(X,y*H,0,X,y*H,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=q;ctx.fillRect(0,0,W,H);}
 for(const t of P22_STARS){const x=((t.x-cx*t.z)%1600+1600)%1600-320,y=t.y-250;if(x<0||y<0||x>W||y>H)continue;ctx.globalAlpha=.4+.6*Math.abs(Math.sin(elapsed*1.3+t.p));ctx.fillStyle='#fff';ctx.fillRect(x,y,t.s,t.s);}ctx.globalAlpha=1;
 p22DrawBlackHole(W*.84-cx*.1,H*.86,2.2);
 ctx.save();ctx.translate(-cx+(Math.random()-.5)*sh,(Math.random()-.5)*sh);p24eRoad(cx);
 // the golden door, held open by the father
 {const d=P24E_DOOR,k=e.mode==='run'||e.mode==='out'?1:.45,q=ctx.createRadialGradient(d.x,d.y-30,6,d.x,d.y-30,150);q.addColorStop(0,'rgba(255,215,120,'+.8*k+')');q.addColorStop(1,'rgba(255,190,60,0)');ctx.fillStyle=q;ctx.fillRect(d.x-150,d.y-180,300,300);
  ctx.fillStyle='#7a5420';ctx.fillRect(d.x-27,d.y-72,54,108);ctx.fillStyle='rgba(255,240,190,'+(.55+.4*k)+')';ctx.fillRect(d.x-21,d.y-66,42,100);ctx.fillStyle='#c99a3c';ctx.beginPath();ctx.moveTo(d.x-21,d.y-66);ctx.lineTo(d.x-40,d.y-56);ctx.lineTo(d.x-40,d.y+46);ctx.lineTo(d.x-21,d.y+34);ctx.fill();}
 // two evenings
 P24E_PICS.forEach((im,i)=>{const x=P24E_FRAMES.x-270+i*285,y=52+Math.sin(elapsed*.9+i*2)*7,w=255,h=160;ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate((i?.035:-.03)+Math.sin(elapsed*.6+i)*.012);const q=ctx.createRadialGradient(0,0,70,0,0,210);q.addColorStop(0,i?'rgba(230,40,50,.45)':'rgba(130,220,255,.4)');q.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=q;ctx.fillRect(-210,-150,420,300);
  ctx.fillStyle='#e9f5ff';ctx.fillRect(-w/2-4,-h/2-4,w+8,h+8);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.fillStyle='#e9f5ff';ctx.font='900 13px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillText(i?'ТАМ':'ЗДЕСЬ',0,h/2+22);ctx.restore();});
 const L=[],add=(y,d)=>L.push({y,d});
 // the friends sleep in the air, the phones shine over them, one thread runs to Nagrada
 [['rusya','РУСЯ'],['joni','ДЖОНИ'],['abdu','АБДУГУДБАЙ']].forEach(([k,name],i)=>{const x=P24E_SLEEP.x-150+i*150,y=300+Math.sin(elapsed*1.1+i*1.7)*6;add(y,()=>{
  const im=k==='joni'?c3JoniImages.front:imgs[k+'_front'],h=k==='joni'?112:78;if(p2ImgOk(im)){ctx.save();ctx.globalAlpha=.9;ctx.translate(x,y);ctx.rotate(-Math.PI/2);ctx.drawImage(im,-h*im.naturalWidth/im.naturalHeight/2,-h/2,h*im.naturalWidth/im.naturalHeight,h);ctx.restore();}
  drawName(x,y+40,name);ctx.fillStyle='rgba(235,243,255,.8)';ctx.font='900 13px Arial';ctx.fillText('z',x-34,y-26-(elapsed*9+i*7)%20);
  const py=y-86;ctx.fillStyle='#10131d';ctx.fillRect(x-14,py-22,28,46);ctx.fillStyle='rgba(255,'+(90+Math.floor(50*Math.sin(elapsed*4+i)))+',90,.95)';ctx.fillRect(x-11,py-18,22,36);ctx.fillStyle='#2a0a0e';for(let q=0;q<4;q++)ctx.fillRect(x-8,py-13+q*7,q===3?9:16,3);
  ctx.fillStyle='#ffdada';ctx.font='italic 700 11px Georgia,serif';ctx.fillText('Это ещё не конец',x,py-30);
  ctx.strokeStyle='rgba(230,60,70,.45)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x,y-10);ctx.quadraticCurveTo(x+420,y-240,e.nag.x,e.nag.y-20);ctx.stroke();});});
 // people like dolls
 for(const [i,d] of P24E_DOLLS.entries()){const sw=Math.sin(elapsed*1.3+i)*5,up=e.pull*(10+i*3);add(d.y+P21_FEET,()=>{p24eThread(d.x,d.y-up,sw);ctx.save();ctx.translate(d.x,d.y-up);ctx.rotate(sw*.012);p24DrawHero(p22Hero(d.k,'',0,0,i===1?'left':'down'));ctx.restore();});}
 add(300+P21_FEET,()=>{const x=1830,sw=Math.sin(elapsed*1.1)*4;p24eThread(x,300,sw);const a={x,y:300,dir:'down',moving:false};if(Math.floor(elapsed*.7)%2)p2DrawChar('nikita_summer',a,{h:84});else drawActor('nikita',{...a,visible:true,name:''});});
 const n=e.nag;if(e.mode!=='out')add(n.y+P21_FEET,()=>{p24mRed(n.x,n.y,64);p2DrawChar('nagrada',n,{h:84});drawName(n.x,n.y-52,p23NagName());});
 add(s.y+P21_FEET,()=>drawActor('sergey',s));
 L.sort((a,b)=>a.y-b.y);for(const l of L)l.d();
 if(!dialogueOpen&&!p2.fade){const k=p24eNear();if(k)p21Marker(k==='sleep'?P24E_SLEEP.x:P24E_FRAMES.x,k==='sleep'?330:300,'ПОСМОТРЕТЬ · E');}
 if(e.mode==='run'||e.mode==='caught'){ // the dark eats the road
  const w=e.wave,q=ctx.createLinearGradient(w-120,0,w+40,0);q.addColorStop(0,'rgba(20,0,6,0)');q.addColorStop(1,'#050005');ctx.fillStyle=q;ctx.fillRect(w-120,-20,P24E_W+W-w,H+40);
  ctx.strokeStyle='rgba(255,60,70,.8)';ctx.lineWidth=2;ctx.beginPath();for(let y=0;y<=H;y+=22)ctx.lineTo(w-20+Math.sin(y*.09+elapsed*9)*16+Math.random()*10,y);ctx.stroke();
  const ex=w+90,ey=300;for(const d of [-26,26]){const k=ctx.createRadialGradient(ex+d,ey,2,ex+d,ey,34);k.addColorStop(0,'rgba(255,70,50,.95)');k.addColorStop(1,'rgba(255,0,0,0)');ctx.fillStyle=k;ctx.fillRect(ex+d-34,ey-34,68,68);ctx.fillStyle='#fff';ctx.fillRect(ex+d-4,ey-4,8,8);}
 }
 ctx.restore();
}
