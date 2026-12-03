// Chapter 3 side content: hay for the neighbour, fishing at the lagoon and the banya (hold out in the steam room,
// breathing in time with SPACE). Lines are drafts — the author will rewrite them.
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
const C3X_NEIGHBOUR={x:2760,y:2540,name:'СОСЕД'};
const C3X_HAY_STACK={x:2340,y:2630};
const C3X_HAY_DROP={x:2690,y:2590};
const C3X_FISH_SPOT={x:2800,y:1700};
const C3X_BOBBER={x:2905,y:1700};
const C3X_BATH_DOOR={x:1800,y:2560};
const C3X_BANYA_GOAL=35; // seconds to hold out
let c3x=null;
function c3ExtraReset(){c3x={hay:0,hayDelivered:0,carrying:false,fish:0,fishing:false,fishTimer:0,biteAt:0,biteWindow:0,banyaDone:false,banya:null,prevSpace:false};}
c3ExtraReset();
function c3xDone(){return (c3x.hay===2)+(c3x.fish>=3)+(c3x.banyaDone?1:0);}
function c3xOutdoor(){return c3Scene==='fields'||c3Scene==='lagoon'||c3Scene==='dacha';}
function c3xSay(script,cb){beginDialogueQueue(parseDialogueText(script),cb||(()=>{}));}

function c3ExtraInteract(){
 if(!c3x)c3ExtraReset();
 const p=c3Actor(),d=o=>Math.hypot(p.x-o.x,p.y-o.y);
 if(c3Scene==='banya')return true; // SPACE drives the mini-game
 // Fishing: E to cast, E again when the float dips, E while waiting reels in.
 if(c3x.fishing){
  if(c3x.biteWindow>0){c3x.fish++;c3x.fishing=false;c3x.biteWindow=0;playSfx('diamond');showToast(c3x.fish>=3?'Третья рыбка! Хватит на уху.':'Поймана рыбка! ('+c3x.fish+'/3)',2.5);if(c3x.fish>=3)showToast('Рыбалка закончена: 3/3. Доп. дела: '+c3xDone()+'/3',3);}
  else{c3x.fishing=false;showToast(c3x.fishTimer>c3x.biteAt?'Рыба сорвалась...':'Сергей сматывает удочку.',1.8);}
  return true;
 }
 if(!c3xOutdoor()||c3SwimFree)return false;
 if(c3x.fish<3&&d(C3X_FISH_SPOT)<80){c3x.fishing=true;c3x.fishTimer=0;c3x.biteAt=2+Math.random()*4;c3x.biteWindow=0;clearKeys();showToast('Заброс! Ждите, пока поплавок нырнёт, и жмите E.',2.5);return true;}
 // Hay for the neighbour: talk, then carry four bales from the stack to his yard.
 // hay: 0 = not asked yet, 1 = carrying bales (hayDelivered of 4), 2 = done
 if(c3x.hay===0&&d(C3X_NEIGHBOUR)<100){c3xSay('Сосед: Сынок, не поможешь? Надо перетаскать сено со стога ко мне во двор. Четыре тюка.\nСергей: Помогу.',()=>{c3x.hay=1;showToast('Носите тюки сена от стога к двору соседа: 0/4',2.8);});return true;}
 if(c3x.hay===1&&!c3x.carrying&&d(C3X_HAY_STACK)<90){c3x.carrying=true;playSfx('pickup');showToast('Тюк сена у Сергея. Несите во двор соседа.',2);return true;}
 if(c3x.carrying&&d(C3X_HAY_DROP)<100){c3x.carrying=false;c3x.hayDelivered++;playSfx('pickup');
  if(c3x.hayDelivered>=4){c3x.hay=2;c3xSay('Сосед: Вот спасибо! Держи, это тебе за труды.',()=>showToast('Сено перенесено. Доп. дела: '+c3xDone()+'/3',3));}
  else showToast('Тюков перенесено: '+c3x.hayDelivered+'/4',1.6);return true;}
 // Banya: only in the evening at the dacha.
 if(c3Scene==='dacha'&&!c3Morning&&!c3x.banyaDone&&d(C3X_BATH_DOOR)<110){c3xEnterBanya();return true;}
 return false;
}
function c3xEnterBanya(){
 c3Transition(()=>{c3x.banyaReturn={x:actors.sergey.x,y:actors.sergey.y};c3Scene='banya';c3x.banya={t:0,heat:15,marker:0,dir:1,zone:.5,zoneW:.2,flash:0,flashGood:true,result:'',broom:0};c3SetObjective('Продержитесь в парилке '+C3X_BANYA_GOAL+' секунд · ПРОБЕЛ — вдох, когда метка в зелёной зоне');
  c3xSay('Джони: Ну что, Серёга, попаримся? Главное — дыши правильно.\nАбдугудбай: И шапку не снимай, а то голову напечёт.');},'Баня');
}
function c3xLeaveBanya(success){
 c3Transition(()=>{c3Scene='dacha';const r=c3x.banyaReturn||{x:1800,y:2600};actors.sergey.x=r.x;actors.sergey.y=r.y+20;c3Camera={x:r.x,y:r.y};c3x.banya=null;
  if(success){c3x.banyaDone=true;showToast('Сергей выдержал парилку! Доп. дела: '+c3xDone()+'/3',3.5);}
  else showToast('Слишком жарко! Сергей выскочил на улицу. Можно попробовать ещё раз.',3.5);
  c3SetObjective('Войдите в дом Джони · E у двери');},success?'После бани':'');
}
// Returns true while a mini-game owns the controls.
function c3ExtraUpdate(dt){
 if(!c3x)return false;
 const space=!!keys[' '],pressed=space&&!c3x.prevSpace;c3x.prevSpace=space;
 if(c3x.fishing){c3x.fishTimer+=dt;
  if(c3x.biteWindow>0){c3x.biteWindow-=dt;if(c3x.biteWindow<=0){c3x.fishing=false;showToast('Рыба сорвалась... Попробуйте ещё раз.',1.8);}}
  else if(c3x.fishTimer>=c3x.biteAt&&c3x.fishTimer<c3x.biteAt+.05){c3x.biteWindow=.9;playSfx('click');}
  return true;}
 if(c3Scene==='banya'&&c3x.banya){const b=c3x.banya;if(dialogueOpen)return true;if(b.result)return true;
  b.t+=dt;b.broom+=dt;b.heat+=dt*(5.5+b.t*.12);
  b.marker+=b.dir*dt*(1+b.t*.015);if(b.marker>1){b.marker=1;b.dir=-1;}if(b.marker<0){b.marker=0;b.dir=1;}
  if(b.flash>0)b.flash=Math.max(0,b.flash-dt);
  if(pressed){if(Math.abs(b.marker-b.zone)<b.zoneW/2){b.heat=Math.max(0,b.heat-24);b.flash=.35;b.flashGood=true;playSfx('confirm');b.zone=.15+Math.random()*.7;b.zoneW=Math.max(.11,.2-b.t*.0025);}
   else{b.heat=Math.min(100,b.heat+9);b.flash=.35;b.flashGood=false;playSfx('click');showToast('Кхе-кхе! Не вовремя вдохнул.',1);}}
  if(b.heat>=100){b.result='fail';c3xLeaveBanya(false);}
  else if(b.t>=C3X_BANYA_GOAL){b.result='ok';c3xSay('Джони: Вот это я понимаю, банька!\nСергей: Ещё бы минута — и я бы сварился.\nАбдугудбай: Ха, зато теперь как новый.',()=>c3xLeaveBanya(true));}
  return true;}
 return false;
}

// ---------- drawing: outdoor props ----------
function c3ExtraAddOutdoor(add){
 if(!c3x||!c3xOutdoor())return;
 // neighbour, hay stack and his yard
 add(C3X_NEIGHBOUR.x,C3X_NEIGHBOUR.y+34,()=>drawTownsperson('grandpa',C3X_NEIGHBOUR.x,C3X_NEIGHBOUR.y,{dir:'left',name:C3X_NEIGHBOUR.name,seed:5}));
 const left=Math.max(0,4-c3x.hayDelivered-(c3x.carrying?1:0));
 add(C3X_HAY_STACK.x,C3X_HAY_STACK.y+20,()=>{for(let i=0;i<left;i++)c3xBale(C3X_HAY_STACK.x-24+(i%2)*30,C3X_HAY_STACK.y-(i>1?16:0)+(i%2)*2);});
 const placed=c3x.hayDelivered;
 add(C3X_HAY_DROP.x,C3X_HAY_DROP.y+20,()=>{for(let i=0;i<placed;i++)c3xBale(C3X_HAY_DROP.x-30+i*22,C3X_HAY_DROP.y+(i%2)*4);});
 if(c3x.carrying){const p=actors.sergey;add(p.x,p.y+36,()=>c3xBale(p.x,p.y-12));}
 // fishing rod and float
 add(C3X_FISH_SPOT.x,C3X_FISH_SPOT.y+30,()=>{const p=actors.sergey,fishing=c3x.fishing;
  const hx=fishing?p.x+14:C3X_FISH_SPOT.x-10,hy=fishing?p.y:C3X_FISH_SPOT.y+24;
  ctx.strokeStyle='#7a5636';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+(fishing?50:46),hy-(fishing?44:6));ctx.stroke();
  if(fishing){const dip=c3x.biteWindow>0?6+Math.sin(elapsed*30)*3:Math.sin(elapsed*3)*1.5;ctx.strokeStyle='rgba(240,240,240,.7)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(hx+50,hy-44);ctx.lineTo(C3X_BOBBER.x,C3X_BOBBER.y+dip);ctx.stroke();
   ctx.fillStyle='#e33';ctx.beginPath();ctx.arc(C3X_BOBBER.x,C3X_BOBBER.y+dip,5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(C3X_BOBBER.x-5,C3X_BOBBER.y+dip,10,3);
   if(c3x.biteWindow>0){ctx.fillStyle='#fff2cf';ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.fillText('КЛЮЁТ! E',C3X_BOBBER.x,C3X_BOBBER.y-18);}}
 });
 const mk=(o,t)=>c3xMarkers.push([o,t]);c3xMarkers.length=0;
 if(c3x.fish<3&&!c3x.fishing)mk(C3X_FISH_SPOT,'РЫБАЛКА '+c3x.fish+'/3 · E');
 if(c3x.hay===0)mk(C3X_NEIGHBOUR,'СОСЕД · E');
 if(c3x.hay===1&&!c3x.carrying)mk(C3X_HAY_STACK,'СЕНО '+c3x.hayDelivered+'/4 · E');
 if(c3x.carrying)mk(C3X_HAY_DROP,'ДВОР СОСЕДА · E');
 if(c3Scene==='dacha'&&!c3Morning&&!c3x.banyaDone)mk({x:C3X_BATH_DOOR.x,y:C3X_BATH_DOOR.y-20},'БАНЯ · E');
}
// Labels are collected while adding props and drawn after everything else, so trees never cover them.
const c3xMarkers=[];
function c3ExtraMarkers(){for(const [o,t] of c3xMarkers)c3Marker(o,t);}
function c3xBale(x,y){ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(x-12,y+12,26,4);ctx.fillStyle='#d8b84f';ctx.fillRect(x-13,y-2,26,16);ctx.fillStyle='#b8963a';ctx.fillRect(x-13,y+3,26,2);ctx.fillRect(x-13,y+9,26,2);ctx.fillStyle='#8a6a2a';ctx.fillRect(x-6,y-2,2,16);ctx.fillRect(x+5,y-2,2,16);}

// ---------- drawing: the banya ----------
function c3xHat(x,y,s=1){ctx.fillStyle='#e8dcc0';ctx.beginPath();ctx.moveTo(x-14*s,y);ctx.quadraticCurveTo(x,y-22*s,x+14*s,y);ctx.closePath();ctx.fill();ctx.fillStyle='#cdbd96';ctx.fillRect(x-16*s,y-2*s,32*s,4*s);}
function c3xBroom(x,y,sw=0){ctx.save();ctx.translate(x,y);ctx.rotate(sw);ctx.fillStyle='#7a5636';ctx.fillRect(-2,0,4,26);for(let i=0;i<14;i++){ctx.fillStyle=i%3?'#4f8a3a':'#6faa45';ctx.beginPath();ctx.ellipse(-8+(i%5)*4,26+Math.floor(i/5)*7,5,7,(i%2?.4:-.4),0,Math.PI*2);ctx.fill();}ctx.restore();}
function c3DrawBanya(){
 const b=c3x.banya||{t:0,heat:0,marker:0,zone:.5,zoneW:.2,flash:0,broom:0};
 ctx.fillStyle='#1d120b';ctx.fillRect(0,0,W,H);
 // warm wooden walls and plank floor (Chapter 2 interior atlas: wood panels and dark planks)
 for(let y=30;y<380;y+=32)for(let x=30;x<930;x+=64)c2Atlas('lrk_floorswalls_LRK',144,48,64,32,x,y,64,32);
 for(let y=380;y<570;y+=48)for(let x=30;x<930;x+=64)c2Atlas('lrk_floorswalls_LRK',144,80,64,48,x,y,64,48);
 ctx.fillStyle='rgba(60,30,10,.35)';ctx.fillRect(30,370,900,10);
 // small window with evening light
 ctx.fillStyle='#4a2f1c';ctx.fillRect(700,60,110,80);ctx.fillStyle='#f4b66a';ctx.fillRect(708,68,94,64);ctx.fillStyle='#4a2f1c';ctx.fillRect(752,68,5,64);
 // hooks with felt hats and birch brooms on the wall
 for(let i=0;i<3;i++){ctx.fillStyle='#3b2414';ctx.fillRect(110+i*60,96,6,6);c3xHat(113+i*60,130,.9);}
 for(let i=0;i<3;i++)c3xBroom(330+i*44,80,Math.sin(elapsed+i)*.05);
 // stove with hot stones and a bucket with a ladle
 ctx.fillStyle='#3a3533';ctx.fillRect(760,250,130,140);ctx.fillStyle='#2a2524';ctx.fillRect(790,330,70,40);ctx.fillStyle='#ff9a3a';ctx.fillRect(800,340,50,24);
 for(let i=0;i<9;i++){ctx.fillStyle=['#8c8580','#6f6965','#a39b94'][i%3];ctx.beginPath();ctx.ellipse(780+(i%5)*22,248-Math.floor(i/5)*10,12,8,0,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle='#8a6a44';ctx.fillRect(690,392,40,34);ctx.fillStyle='#5f4a30';ctx.fillRect(690,392,40,5);ctx.strokeStyle='#7a5636';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(712,395);ctx.lineTo(740,360);ctx.stroke();
 // two-level wooden benches (shelves)
 const bench=(x,y,w,h)=>{ctx.fillStyle='#b98450';ctx.fillRect(x,y,w,h);for(let k=0;k<w;k+=40){ctx.fillStyle='rgba(90,55,25,.35)';ctx.fillRect(x+k,y,2,h);}ctx.fillStyle='#8a5c33';ctx.fillRect(x,y+h,w,10);};
 bench(60,250,640,26);bench(60,360,640,30);
 // Abdu and Joni on the upper shelf, Sergey on the lower one — everyone in a felt hat.
 const seat=(img,x,yb,h,crop)=>{if(!img||!img.complete||!img.naturalWidth)return;const w=h*img.naturalWidth/img.naturalHeight;ctx.drawImage(img,0,0,img.naturalWidth,img.naturalHeight*crop,x-w/2,yb-h*crop,w,h*crop);};
 seat(imgs.abdu_front,260,258,82,.78);c3xHat(260,196,1);
 seat(c3JoniImages.front,430,258,124,.7);c3xHat(430,170,1.15);
 // Joni swings a birch broom now and then
 c3xBroom(478,190,Math.sin(b.broom*3)*.6-.2);
 seat(imgs.sergey_front,340,372,78,.78);c3xHat(340,318,.95);
 drawName(260,186,'АБДУГУДБАЙ');drawName(430,152,'ДЖОНИ');drawName(340,308,'СЕРГЕЙ');
 // steam and warm light
 for(let i=0;i<14;i++){const k=(elapsed*12+i*37)%260;ctx.fillStyle='rgba(255,255,255,'+(.10*(1-k/260))+')';ctx.beginPath();ctx.arc(120+i*58+Math.sin(elapsed+i)*14,380-k,26+i%3*8,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle='rgba(255,140,50,'+(.10+b.heat/100*.22)+')';ctx.fillRect(0,0,W,H);
 // UI: heat, breath timing bar, time left
 ctx.fillStyle='rgba(20,10,5,.78)';ctx.fillRect(250,430,460,140);
 ctx.fillStyle='#f6e4c8';ctx.font='bold 13px Arial';ctx.textAlign='left';ctx.fillText('ЖАР',268,456);
 ctx.fillStyle='#3a2a20';ctx.fillRect(320,444,370,16);ctx.fillStyle=b.heat>75?'#e0442a':b.heat>45?'#ef8d2c':'#e8c147';ctx.fillRect(320,444,370*b.heat/100,16);
 ctx.fillText('ВДОХ',268,500);ctx.fillStyle='#3a2a20';ctx.fillRect(320,488,370,18);
 ctx.fillStyle='#4fb35a';ctx.fillRect(320+370*(b.zone-b.zoneW/2),488,370*b.zoneW,18);
 ctx.fillStyle='#fff';ctx.fillRect(320+370*b.marker-2,484,4,26);
 if(b.flash>0){ctx.fillStyle=b.flashGood?'rgba(120,255,140,'+b.flash+')':'rgba(255,80,60,'+b.flash+')';ctx.fillRect(320,488,370,18);}
 ctx.fillStyle='#f6e4c8';ctx.textAlign='center';ctx.fillText('ПРОБЕЛ — вдох, когда белая метка в зелёной зоне · осталось '+Math.max(0,Math.ceil(C3X_BANYA_GOAL-b.t))+' с',480,544);
}
function c3ExtraHUD(){
 if(!c3x||!(c3xOutdoor()))return;
 ctx.fillStyle='#071015cc';ctx.fillRect(W-232,128,214,30);ctx.strokeStyle='#d8c78f88';ctx.strokeRect(W-232,128,214,30);
 ctx.fillStyle='#f1e6c2';ctx.font='bold 11px Arial';ctx.textAlign='left';
 ctx.fillText('Сено '+(c3x.hay===2?'✓':c3x.hayDelivered+'/4')+' · Рыба '+c3x.fish+'/3 · Баня '+(c3x.banyaDone?'✓':'○'),W-222,148);
}
