// Cartoon title-menu background and the bus intro cut-scene.
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
// ---------- Cartoon scene for the title menu and the bus intro ----------
// Everything is drawn in code with thick dark outlines, bright colours and bouncy motion.
const TOON_INK='#2b1d17';
function toonStroke(lw=4){ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=TOON_INK;ctx.stroke();}
// A blob made of circles: outline pass first (thick), then fill pass, so only the outer edge is inked.
function toonBlob(circles,fill,lw=4){
 ctx.fillStyle=TOON_INK;for(const [x,y,r] of circles){ctx.beginPath();ctx.arc(x,y,r+lw/2,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle=fill;for(const [x,y,r] of circles){ctx.beginPath();ctx.arc(x,y,r-lw/2,0,Math.PI*2);ctx.fill();}
}
function toonWrap(x,span){return((x%span)+span)%span;}
function toonText(text,x,y,size,fill,align='center'){
 ctx.font=`900 ${size}px "Trebuchet MS","Arial Rounded MT Bold",Arial,sans-serif`;ctx.textAlign=align;ctx.lineJoin='round';
 ctx.lineWidth=Math.max(4,size/5);ctx.strokeStyle=TOON_INK;ctx.strokeText(text,x,y);ctx.fillStyle=fill;ctx.fillText(text,x,y);
}
function drawToonBus(x,y,s,t,moving,sleeper){
 const bounce=moving?-Math.abs(Math.sin(t*9))*4:Math.sin(t*3)*1.2,squash=moving?1+Math.sin(t*18)*.012:1;
 // Exhaust puffs drift away from the tailpipe.
 for(let i=0;i<5;i++){const age=((t*(moving?1.4:.6))+i/5)%1;const px=x+(-14-age*(moving?90:40))*s,py=y+(92-age*30)*s,r=(5+age*13)*s;
  ctx.globalAlpha=1-age;toonBlob([[px,py,r]],'#e9e4da',3);ctx.globalAlpha=1;}
 ctx.save();ctx.translate(x,y+bounce);ctx.scale(s,s*squash);
 ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(130,128-bounce/s,128,10,0,0,Math.PI*2);ctx.fill();
 // Body, roof rack and the classic red stripe.
 ctx.beginPath();ctx.roundRect(8,-10,232,18,8);ctx.fillStyle='#e2cf9c';ctx.fill();toonStroke(4);
 ctx.beginPath();ctx.roundRect(0,0,262,112,24);ctx.fillStyle='#f6e6b8';ctx.fill();
 ctx.save();ctx.clip();ctx.fillStyle='#e0533f';ctx.fillRect(0,64,262,18);ctx.fillStyle='#fff4d6';ctx.fillRect(0,4,262,6);ctx.restore();
 ctx.beginPath();ctx.roundRect(0,0,262,112,24);toonStroke(5);
 // Windows, with Sergey dozing in the second one.
 for(let i=0;i<5;i++){const wx=20+i*38;ctx.beginPath();ctx.roundRect(wx,14,30,36,7);ctx.fillStyle='#a8e2f3';ctx.fill();
  if(i===1&&sleeper){ctx.save();ctx.clip();const im=imgs.sergey_right;if(im&&im.complete&&im.naturalWidth){ctx.translate(wx+16,46);ctx.rotate(.22+Math.sin(t*1.5)*.04);ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*.52,-17,-30,36,im.naturalHeight*.52*(36/im.naturalWidth));}ctx.restore();}
  ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(wx+5,18,5,26);
  ctx.beginPath();ctx.roundRect(wx,14,30,36,7);toonStroke(3);}
 ctx.beginPath();ctx.roundRect(214,12,38,44,9);ctx.fillStyle='#a8e2f3';ctx.fill();ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(222,17,5,32);ctx.beginPath();ctx.roundRect(214,12,38,44,9);toonStroke(3);
 ctx.beginPath();ctx.roundRect(196,58,16,44,4);ctx.fillStyle='#cfe9f2';ctx.fill();toonStroke(3);
 ctx.beginPath();ctx.arc(254,86,7,0,Math.PI*2);ctx.fillStyle='#ffe066';ctx.fill();toonStroke(3);
 ctx.beginPath();ctx.roundRect(-4,88,14,10,3);ctx.fillStyle='#8c8c8c';ctx.fill();toonStroke(3);
 // Wheels spin while driving.
 for(const wx of [58,206]){ctx.beginPath();ctx.arc(wx,110,22,0,Math.PI*2);ctx.fillStyle='#3b3a40';ctx.fill();toonStroke(4);
  ctx.beginPath();ctx.arc(wx,110,9,0,Math.PI*2);ctx.fillStyle='#e6e1d6';ctx.fill();toonStroke(3);
  const a=moving?t*12:0;ctx.strokeStyle=TOON_INK;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(wx+Math.cos(a)*9,110+Math.sin(a)*9);ctx.lineTo(wx-Math.cos(a)*9,110-Math.sin(a)*9);ctx.stroke();}
 ctx.restore();
 if(sleeper){for(let i=0;i<3;i++){const k=((t*.6)+i/3)%1;ctx.globalAlpha=1-k;toonText('z',x+(78+k*30+i*6)*s,y+(0-k*55)*s,(14+k*12)*s,'#ffffff');ctx.globalAlpha=1;}}
}
function drawToonScene(t,o={}){
 const scroll=o.scroll||0,dusk=o.dusk||0;
 // Sky and sun.
 const sky=ctx.createLinearGradient(0,0,0,460);sky.addColorStop(0,mixColor([86,196,245],[83,70,150],dusk));sky.addColorStop(1,mixColor([255,231,168],[255,150,96],dusk));
 ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 const sunY=120+dusk*230,sunX=730;
 ctx.save();ctx.translate(sunX,sunY);ctx.rotate(t*.25);ctx.fillStyle=`rgba(255,236,140,${.55-dusk*.35})`;
 for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(-9,62);ctx.lineTo(9,62);ctx.lineTo(0,92);ctx.closePath();ctx.fill();}
 ctx.restore();
 ctx.beginPath();ctx.arc(sunX,sunY,50,0,Math.PI*2);ctx.fillStyle=mixColor([255,221,74],[255,140,66],dusk);ctx.fill();toonStroke(5);
 ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(sunX-16,sunY-16,12,0,Math.PI*2);ctx.fill();
 // Puffy clouds drifting slowly.
 const clouds=[[80,90,1],[330,60,.8],[560,130,1.1],[860,80,.9],[1100,150,1]];
 for(const [cx,cy,cs] of clouds){const x=toonWrap(cx-scroll*.12-t*10,W+320)-160;
  toonBlob([[x,cy,26*cs],[x+30*cs,cy-14*cs,32*cs],[x+66*cs,cy,26*cs],[x+34*cs,cy+10*cs,24*cs]],mixColor([255,255,255],[255,214,200],dusk));}
 // Birds.
 for(let i=0;i<3;i++){const bx=toonWrap(200+i*70+t*40,W+200)-100,by=200+i*18+Math.sin(t*3+i)*6;ctx.beginPath();ctx.moveTo(bx-9,by);ctx.quadraticCurveTo(bx-4,by-6-Math.sin(t*10+i)*3,bx,by);ctx.quadraticCurveTo(bx+4,by-6-Math.sin(t*10+i)*3,bx+9,by);toonStroke(3);}
 // Far mountains, rolling hills and poplars at different parallax speeds.
 const mo=toonWrap(-scroll*.08,480);
 ctx.beginPath();ctx.moveTo(-480+mo,400);for(let i=-1;i<4;i++){const bx=i*480+mo;ctx.quadraticCurveTo(bx+120,190,bx+240,330);ctx.quadraticCurveTo(bx+360,230,bx+480,400);}ctx.lineTo(W+500,460);ctx.lineTo(-500,460);ctx.closePath();
 ctx.fillStyle=mixColor([162,170,214],[120,96,160],dusk);ctx.fill();toonStroke(4);
 const ho=toonWrap(-scroll*.3,300),hills=[];for(let i=-1;i<5;i++)hills.push([i*300+ho,470,150]);toonBlob(hills,mixColor([132,204,96],[102,150,90],dusk*.7));
 const ho2=toonWrap(-scroll*.5,220),hills2=[];for(let i=-1;i<6;i++)hills2.push([i*220+ho2+90,500,120]);toonBlob(hills2,mixColor([96,182,74],[78,132,70],dusk*.7));
 const po=toonWrap(-scroll*.75,130);
 for(let i=-1;i<9;i++){const px=i*130+po,py=438;ctx.beginPath();ctx.roundRect(px-4,py-8,8,22,3);ctx.fillStyle='#7a5134';ctx.fill();toonStroke(3);
  ctx.beginPath();ctx.ellipse(px,py-52,15,52,Math.sin(t*1.6+i)*.04,0,Math.PI*2);ctx.fillStyle=mixColor([56,140,64],[48,104,62],dusk*.7);ctx.fill();toonStroke(4);
  ctx.fillStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.ellipse(px-5,py-62,4,26,0,0,Math.PI*2);ctx.fill();}
 // Road with moving dashes.
 ctx.beginPath();ctx.rect(-10,452,W+20,92);ctx.fillStyle='#8e8b93';ctx.fill();toonStroke(5);
 ctx.fillStyle='#b8b3ad';ctx.fillRect(0,458,W,6);
 ctx.fillStyle='#fff0c2';const dO=toonWrap(-scroll,90);for(let x=-90+dO;x<W+90;x+=90){ctx.beginPath();ctx.roundRect(x,494,48,8,4);ctx.fill();}
 // Village sign appears at the end of the trip.
 if(o.sign!=null){const sx=o.sign,sy=446;ctx.beginPath();ctx.roundRect(sx-5,sy-80,10,82,3);ctx.fillStyle='#8a5a36';ctx.fill();toonStroke(4);
  ctx.beginPath();ctx.roundRect(sx-74,sy-118,148,46,10);ctx.fillStyle='#fff0c2';ctx.fill();toonStroke(5);toonText('КИШЛАК',sx,sy-86,22,'#3a9a5a');}
 if(o.bus)drawToonBus(o.bus.x,o.bus.y,o.bus.s||1,t,o.bus.moving,o.bus.sleeper);
 // Foreground grass with swaying tufts.
 ctx.beginPath();ctx.rect(-10,540,W+20,80);ctx.fillStyle=mixColor([112,196,82],[84,140,74],dusk*.7);ctx.fill();toonStroke(5);
 const go=toonWrap(-scroll*1.25,64);ctx.fillStyle=mixColor([78,160,62],[62,112,60],dusk*.7);
 for(let x=-64+go;x<W+64;x+=64){const sw=Math.sin(t*2+x)*3;ctx.beginPath();ctx.moveTo(x,560);ctx.lineTo(x+6+sw,538);ctx.lineTo(x+12,560);ctx.moveTo(x+14,562);ctx.lineTo(x+22+sw,544);ctx.lineTo(x+28,562);ctx.fill();}
 if(dusk>0){ctx.fillStyle=`rgba(80,40,90,${dusk*.18})`;ctx.fillRect(0,0,W,H);}
}
function drawToonTitle(t){
 drawToonScene(t,{scroll:t*120,dusk:.08,bus:{x:590,y:350,s:1.05,moving:true,sleeper:true}});
}
function drawIntro(t){
 const D=INTRO_DURATION,p=Math.max(0,Math.min(1,t/D)),v=260;
 // Drive at full speed, then brake smoothly to a stop next to the village sign.
 const u=Math.max(0,(p-.65)/.35),scroll=p<.65?v*t:v*.65*D+v*.35*D*(u-u**3+u**4/2),final=v*D*(.65+.175);
 const dusk=ease(Math.min(1,p/.9))*.75;
 drawToonScene(t,{scroll,dusk,sign:p>.45?650+(final-scroll):null,bus:{x:250,y:350,s:1.05,moving:u<1,sleeper:true}});
 $('intro-caption').textContent=p<.28?'12:40 — АВТОБУС ОТПРАВЛЯЕТСЯ':p<.72?'...СЕРГЕЙ ЗАСЫПАЕТ В ДОРОГЕ':'18:46 — АВТОБУС ПРИБЫВАЕТ В КИШЛАК';
 if(p>=1)finishIntro(false);
}
