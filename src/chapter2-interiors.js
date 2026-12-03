// Chapter 2 indoors and logic: stairwell, basement, 3rd floor, apartments, fields, peephole, update/interact, particles.
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
function c2DrawTileFloor(x,y,w,h,tileW=36,tileH=36){
 // Square terrazzo tiles: no brick bond, so the floor reads as a shared Soviet-era stairwell.
 const shades=['#737a73','#68716d','#7a8077','#626b67'];
 ctx.fillStyle='#414b47';ctx.fillRect(x,y,w,h);
 for(let row=0,yy=y;yy<y+h;row++,yy+=tileH){
  for(let col=0,xx=x;xx<x+w;col++,xx+=tileW){
   const tone=(row*3+col*5+(row%2))%shades.length;
   const tw=Math.min(tileW-2,x+w-xx-1),th=Math.min(tileH-2,y+h-yy-1);
   if(tw<=0||th<=0)continue;
   ctx.fillStyle='#3f4945';ctx.fillRect(xx,yy,tw+2,th+2);
   ctx.fillStyle=shades[tone];ctx.fillRect(xx+1,yy+1,tw,th);
   ctx.fillStyle='rgba(230,225,199,.13)';ctx.fillRect(xx+2,yy+2,Math.max(1,tw-4),2);
   ctx.fillStyle='rgba(24,31,29,.18)';ctx.fillRect(xx+2,yy+th-2,Math.max(1,tw-4),1);
   // Sparse terrazzo flecks, aligned to the tile grid for crisp pixel rendering.
   for(let k=0;k<3;k++){
    const fx=xx+4+((col*13+row*7+k*11)%(Math.max(1,tw-8)));
    const fy=yy+5+((row*9+col*5+k*7)%(Math.max(1,th-10)));
    ctx.fillStyle=k===1?'rgba(207,195,160,.28)':'rgba(34,43,39,.2)';ctx.fillRect(fx,fy,2,1);
   }
  }
 }
 ctx.strokeStyle='rgba(34,42,41,.62)';ctx.lineWidth=3;ctx.strokeRect(x,y,w,h);
}
function c2DrawPaintedWall(x,y,w,h,lowerY){
 ctx.fillStyle='#c5bea9';ctx.fillRect(x,y,w,h);
 // Aged plaster: quiet, irregular patches rather than a flat, modern wall.
 for(let i=0;i<34;i++){
  const px=x+((i*97+29)%(Math.max(1,w-28))),py=y+((i*47+17)%(Math.max(1,lowerY-y-12)));
  ctx.fillStyle=i%3===0?'rgba(127,116,91,.09)':'rgba(255,244,211,.1)';
  ctx.fillRect(px,py,8+(i%4)*5,3+(i%3)*3);
 }
 ctx.fillStyle='#7b837a';ctx.fillRect(x,lowerY,w,y+h-lowerY);
 // Vertical joins in the old oil-painted lower wall.
 for(let px=x+48;px<x+w;px+=96){
  ctx.fillStyle='rgba(39,48,45,.13)';ctx.fillRect(px,lowerY+5,3,y+h-lowerY-10);
  ctx.fillStyle='rgba(226,220,192,.13)';ctx.fillRect(px+3,lowerY+5,2,y+h-lowerY-10);
 }
 ctx.fillStyle='#4b5551';ctx.fillRect(x,lowerY-5,w,7);
 ctx.fillStyle='#9fa396';ctx.fillRect(x,lowerY-7,w,2);
}
function c2DrawWallLight(x,y){
 ctx.fillStyle='rgba(255,227,163,.12)';ctx.fillRect(x-48,y+9,96,72);
 ctx.fillStyle='#555b55';ctx.fillRect(x-28,y-4,56,13);
 ctx.fillStyle='#d2ccb1';ctx.fillRect(x-24,y-2,48,8);
 ctx.fillStyle='#eee3bd';ctx.fillRect(x-19,y,38,4);
}
function c2DrawMailboxRow(x,y,count=8){
 for(let i=0;i<count;i++){
  const px=x+i*28;
  ctx.fillStyle='#3c4746';ctx.fillRect(px-1,y-1,26,35);
  ctx.fillStyle=i%2?'#85877b':'#9a9b8b';ctx.fillRect(px+1,y+1,22,31);
  ctx.fillStyle='#58625d';ctx.fillRect(px+4,y+6,16,4);
  ctx.fillStyle='#353e3c';ctx.fillRect(px+5,y+18,5,3);
  ctx.fillStyle='#d1bd8c';ctx.fillRect(px+18,y+20,2,4);
 }
 ctx.fillStyle='#393f3c';ctx.fillRect(x-5,y+36,count*28+5,4);
}
function c2DrawHallNotice(x,y,w,h,title,lines){
 ctx.fillStyle='#3e4541';ctx.fillRect(x-4,y-4,w+8,h+8);
 ctx.fillStyle='#a89d7d';ctx.fillRect(x,y,w,h);
 ctx.fillStyle='#e2d6ae';ctx.fillRect(x+4,y+4,w-8,h-8);
 ctx.fillStyle='#50483d';ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillText(title,x+w/2,y+15);
 ctx.fillStyle='#80745d';
 for(let i=0;i<lines;i++)ctx.fillRect(x+9,y+24+i*9,w-18-(i%2)*10,2);
}
function c2DrawStairFlight(x,y,scale=2,reverse=false){
 // Actual wooden stair/railing sprite from the supplied Pixel Interior atlas.
 const sx=reverse?496:432;
 c2Atlas('lrk_doorswindowsstairs_LRK',sx,16,64,64,x,y,64*scale,64*scale);
}
function c2DrawStairwell(){
 ctx.fillStyle='#202829';ctx.fillRect(0,0,W,H);
 // Entrance shell: warm plaster over a worn sage-green dado, with a square-tile floor.
 c2DrawPaintedWall(28,26,904,284,205);
 ctx.fillStyle='#4b5350';ctx.fillRect(28,304,904,8);
 c2DrawTileFloor(30,312,900,258,36,36);
 ctx.fillStyle='rgba(18,25,24,.25)';ctx.fillRect(30,557,900,13);
 // Recessed stair bay. The two matching Bitglow flights meet at a concrete landing.
 ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(48,65,344,174);
 ctx.fillStyle='#59635c';ctx.fillRect(55,70,330,164);
 ctx.fillStyle='#8c8d7b';ctx.fillRect(60,75,320,153);
 ctx.fillStyle='#b8b19a';ctx.fillRect(64,79,312,145);
 c2DrawStairFlight(64,80,2,false);
 c2DrawStairFlight(208,80,2,true);
 // Landing lip and the shadowed underside make the stair sprites sit in the room, not float.
 ctx.fillStyle='#39443f';ctx.fillRect(55,213,330,18);
 ctx.fillStyle='#909487';ctx.fillRect(59,213,322,5);
 ctx.fillStyle='#59645d';ctx.fillRect(62,231,316,9);
 ctx.fillStyle='rgba(23,31,28,.2)';ctx.fillRect(62,240,316,7);
 // Stair flight up to the residential floors, drawn in perspective and widening toward the viewer.
 ctx.fillStyle='#303b37';ctx.beginPath();ctx.moveTo(92,418);ctx.lineTo(352,418);ctx.lineTo(379,526);ctx.lineTo(66,526);ctx.closePath();ctx.fill();
 ctx.fillStyle='#677269';ctx.beginPath();ctx.moveTo(104,423);ctx.lineTo(340,423);ctx.lineTo(360,515);ctx.lineTo(84,515);ctx.closePath();ctx.fill();
 for(let i=0;i<8;i++){
  const yy=428+i*10,half=112+i*7;
  ctx.fillStyle=i%2?'#8a9182':'#9da08d';ctx.fillRect(222-half,yy,half*2,7);
  ctx.fillStyle='#4c5751';ctx.fillRect(222-half,yy+7,half*2,3);
  ctx.fillStyle='rgba(239,228,195,.17)';ctx.fillRect(222-half+3,yy+1,half*2-6,1);
 }
 // Metal handrails, with square posts that remain crisp at the game's pixel scale.
 ctx.strokeStyle='#46534d';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(86,418);ctx.lineTo(74,511);ctx.moveTo(358,418);ctx.lineTo(372,511);ctx.stroke();
 ctx.strokeStyle='#b0b19d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(86,418);ctx.lineTo(74,511);ctx.moveTo(358,418);ctx.lineTo(372,511);ctx.stroke();
 for(const [x,y] of [[86,418],[74,511],[358,418],[372,511]]){ctx.fillStyle='#404b46';ctx.fillRect(x-4,y-4,8,8);ctx.fillStyle='#c2bda5';ctx.fillRect(x-2,y-2,4,4);}
 ctx.fillStyle='#ece4c9';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('НА 3 ЭТАЖ',222,546);
 // Entrance details: mailbox bank, notice board, meter cabinet, heating riser and light.
 c2DrawMailboxRow(422,110,4);
 c2DrawMailboxRow(422,153,4);
 c2DrawHallNotice(390,218,122,66,'ОБЪЯВЛЕНИЯ',3);
 ctx.fillStyle='#424d49';ctx.fillRect(555,126,64,104);
 ctx.fillStyle='#a7a896';ctx.fillRect(561,132,52,92);
 ctx.fillStyle='#6b756d';ctx.fillRect(567,139,40,28);
 for(let i=0;i<4;i++){ctx.fillStyle='#454e49';ctx.fillRect(568,177+i*10,37,5);}
 ctx.fillStyle='#d9bf78';ctx.fillRect(595,181,5,5);
 // Old heating pipes run along the right wall with visible brackets.
 ctx.fillStyle='#66716a';ctx.fillRect(857,45,12,270);
 ctx.fillStyle='#a09b81';ctx.fillRect(854,45,4,270);
 for(let yy=95;yy<300;yy+=74){ctx.fillStyle='#3e4945';ctx.fillRect(850,yy,25,6);}
 c2DrawWallLight(700,73);
 // Heavy basement door remains at the original interaction coordinates.
 ctx.fillStyle='rgba(0,0,0,.32)';ctx.fillRect(674,220,150,214);
 ctx.fillStyle='#444f50';ctx.fillRect(684,228,132,190);
 ctx.fillStyle='#9a9d91';ctx.fillRect(691,235,118,176);
 ctx.fillStyle='#303c3f';ctx.fillRect(700,244,100,158);
 ctx.fillStyle='#566568';ctx.fillRect(708,252,84,142);
 ctx.fillStyle='#8c9389';ctx.fillRect(716,260,68,126);
 ctx.fillStyle='#3b494a';ctx.fillRect(724,268,52,110);
 ctx.fillStyle='#c2b991';ctx.fillRect(779,310,5,17);
 ctx.fillStyle='#e1d09a';ctx.fillRect(780,313,2,9);
 ctx.fillStyle='#323c3c';ctx.fillRect(693,204,114,19);
 ctx.fillStyle='#e1d8bd';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('ПОДВАЛ',750,217);
 ctx.fillStyle='#aeb5a6';ctx.fillRect(681,418,138,7);
 // Entry label and scuffed wall trim.
 ctx.fillStyle='#3c4642';ctx.fillRect(40,58,68,31);
 ctx.fillStyle='#c8c0a5';ctx.fillRect(44,62,60,23);
 ctx.fillStyle='#4c5148';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('ПОДЪЕЗД',74,76);
 // Sergey is depth-sorted with the stair-lip foreground detail.
 const depth=[
  {y:actors.sergey.y,draw:()=>drawActor('sergey',actors.sergey)},...c2ExtraLayers(0),
  {y:450,draw:()=>{ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(360,448,260,3);}}
 ].sort((a,b)=>a.y-b.y);
 for(const layer of depth)layer.draw();
}
function c2DrawBasement(){
 // Separate concrete shell, walking floor, fixed utilities and foreground layers.
 ctx.fillStyle='#0d1415';ctx.fillRect(0,0,1480,720);
 c2FillC2Pattern('basement_wall',66,92,1348,528,'#444d4b');
 ctx.fillStyle='rgba(9,14,15,.36)';ctx.fillRect(66,92,1348,528);
 ctx.strokeStyle='#9aa39b';ctx.lineWidth=8;ctx.strokeRect(68,94,1344,524);
 // Rear wall face and the recessed concrete floor keep the room legible as a real cellar.
 c2FillC2Pattern('basement_wall',90,112,1300,142,'#555d59');
 c2FillC2Pattern('basement_floor',96,250,1288,334,'#3a4241');
 ctx.fillStyle='rgba(11,17,18,.22)';ctx.fillRect(96,250,1288,334);
 ctx.strokeStyle='rgba(158,165,153,.42)';ctx.lineWidth=3;ctx.strokeRect(96,250,1288,334);
 // Concrete joints and damp patches, kept subtle so the corridor does not become a fantasy maze.
 for(let x=160;x<1360;x+=160){ctx.strokeStyle='rgba(24,32,31,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,255);ctx.lineTo(x,580);ctx.stroke();}
 for(let i=0;i<13;i++){
  const x=145+(i*137)%1160,y=290+(i*83)%250;
  ctx.fillStyle='rgba(19,30,30,.30)';ctx.beginPath();ctx.ellipse(x,y,18+(i%4)*9,5+(i%3)*3,.12,0,Math.PI*2);ctx.fill();
 }
 // Heavy utility pipes run along the upper rear wall; the vertical drops are separate sprites.
 for(let x=96;x<1376;x+=256)c2DrawC2Sprite('basement_pipes_h',x,118,256,48);
 for(let x=96;x<1376;x+=256)c2DrawC2Sprite('basement_pipes_h',x,166,256,48);
 c2DrawC2Sprite('basement_pipe_v',108,134,40,125);
 c2DrawC2Sprite('basement_pipe_v',1290,134,40,125);
 // Ventilation grilles and electrical distribution cabinets are wall-mounted, not floor clutter.
 c2DrawC2Sprite('basement_vent',250,194,64,48);
 c2DrawC2Sprite('basement_vent',1040,194,64,48);
 c2DrawC2Sprite('basement_panel',420,180,72,104);
 c2DrawC2Sprite('basement_panel',850,180,72,104);
 c2DrawC2Sprite('basement_utility_box',655,190,48,60);
 c2DrawC2Sprite('basement_utility_box',1160,190,48,60);
 // Old fluorescent fixtures cast weak, uneven pools of light on the concrete floor.
 for(let i=0;i<7;i++){
  const x=160+i*178;
  ctx.fillStyle='rgba(196,194,157,.055)';ctx.fillRect(x-28,235,136,245);
  c2DrawC2Sprite('basement_lamp',x,214,80,28);
  ctx.fillStyle='rgba(198,190,143,.17)';ctx.fillRect(x+18,244,42,2);
 }
 // Drain grates, cable trench and the single heavy fire door.
 c2DrawC2Sprite('basement_grate',235,526,128,28);
 c2DrawC2Sprite('basement_grate',980,526,128,28);
 ctx.fillStyle='#252e2e';ctx.fillRect(1287,258,126,207);
 c2DrawC2Sprite('basement_door',c2MetalDoor.x-56,c2MetalDoor.y-96,112,192);
 ctx.fillStyle='#b8aa7f';ctx.fillRect(c2MetalDoor.x-61,c2MetalDoor.y+100,122,4);
 ctx.fillStyle='#9b8e65';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText('ВЫХОД · ЗАПЕРТО',c2MetalDoor.x,c2MetalDoor.y+120);
 // Low light vignette: dark edges, but the route from the stairs to the skeleton stays readable.
 const vignette=ctx.createRadialGradient(740,365,170,740,365,810);
 vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.42)');
 ctx.fillStyle=vignette;ctx.fillRect(66,92,1348,528);
 ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(66,590,1348,28);
 // Actor and skeleton share one depth-sorted character layer.
 const actorsToDraw=[
  {y:c2Skeleton.y,draw:()=>c2DrawSkeleton(c2Skeleton.x,c2Skeleton.y)},
  {y:actors.sergey.y,draw:()=>drawActor('sergey',actors.sergey)},...c2ExtraLayers(0)
 ].sort((a,b)=>a.y-b.y);
 for(const item of actorsToDraw)item.draw();
 // Near-wall pipe supports and wall base trim form the final foreground pass.
 ctx.fillStyle='#333e3d';ctx.fillRect(72,596,1336,14);
 ctx.fillStyle='rgba(171,177,164,.28)';ctx.fillRect(72,596,1336,2);
}

function c2DrawDoor(x,y,label,open=false){
 ctx.fillStyle='#20292c';ctx.fillRect(x-34,y-54,68,108);ctx.fillStyle='#b0b2a8';ctx.fillRect(x-30,y-50,60,100);
 ctx.fillStyle='#513b30';ctx.fillRect(x-25,y-45,50,92);ctx.fillStyle='#81583c';ctx.fillRect(x-21,y-41,42,84);
 ctx.fillStyle='#47352d';ctx.fillRect(x-16,y-35,32,28);ctx.fillStyle='#a77b4e';ctx.fillRect(x-13,y-32,26,22);
 ctx.fillStyle='#d5b66b';ctx.fillRect(x+15,y+1,4,11);ctx.fillStyle='#e8d08a';ctx.fillRect(x+15,y+3,2,5);
 if(open){ctx.fillStyle='#151c1e';ctx.fillRect(x-24,y-43,48,88);ctx.fillStyle='#775039';ctx.beginPath();ctx.moveTo(x+24,y-43);ctx.lineTo(x+39,y-56);ctx.lineTo(x+39,y+30);ctx.lineTo(x+24,y+45);ctx.closePath();ctx.fill();}
 ctx.fillStyle='#c3c8bf';ctx.fillRect(x-39,y+50,78,5);
}

function c2DrawHallDoor(x,y,number,open=false){
 // Two-times native sprite scale keeps every wooden door pixel crisp and evenly sized.
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(x-41,y-58,82,116);
 ctx.fillStyle='#3d4642';ctx.fillRect(x-37,y-55,74,110);
 ctx.fillStyle='#b1ae9b';ctx.fillRect(x-33,y-51,66,102);
 c2Atlas('lrk_doorswindowsstairs_LRK',open?160:112,16,32,48,x-32,y-48,64,96);
 ctx.fillStyle='#3c4541';ctx.fillRect(x-36,y-58,72,8);
 ctx.fillStyle='#d0c29b';ctx.fillRect(x-15,y-74,30,13);
 ctx.fillStyle='#514a3c';ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillText(number||'КВ.',x,y-64);
 ctx.fillStyle='#3c4541';ctx.fillRect(x-42,y+49,84,10);
 ctx.fillStyle='#9d9070';ctx.fillRect(x-38,y+52,76,4);
 ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(x-27,y+62,54,5);
}
function c2DrawHall3(){
 ctx.fillStyle='#202829';ctx.fillRect(0,0,W,H);
 // Back wall: old cream plaster over green oil paint, with a matching tiled floor.
 c2DrawPaintedWall(26,28,908,274,185);
 c2DrawTileFloor(28,302,904,87,36,36);
 // Short near-side wall and the small foreground landing. The player spawn remains at y=455.
 c2DrawPaintedWall(26,389,908,53,420);
 c2DrawTileFloor(28,442,904,121,36,36);
 // Opening in the near wall: the way between the landing and the back corridor.
 c2DrawTileFloor(300,389,125,53,36,36);
 ctx.fillStyle='#3b4541';ctx.fillRect(294,389,6,53);ctx.fillRect(425,389,6,53);
 ctx.fillStyle='rgba(20,25,24,.2)';ctx.fillRect(28,435,266,8);ctx.fillRect(431,435,501,8);
 // Wall lamps, apartment numbers and common-area fixtures.
 c2DrawWallLight(340,76);
 c2DrawWallLight(650,76);
 c2DrawMailboxRow(56,100,7);
 c2DrawHallNotice(280,124,110,66,'ОБЪЯВЛЕНИЯ',3);
 // Stair opening at the left end: dark recess, concrete steps and a steel handrail.
 ctx.fillStyle='#333e39';ctx.fillRect(42,205,96,86);
 ctx.fillStyle='#6b756b';ctx.fillRect(48,211,84,74);
 for(let i=0;i<5;i++){
  ctx.fillStyle=i%2?'#9ca091':'#7f887b';ctx.fillRect(54+i*14,218+i*10,14,54-i*10);
  ctx.fillStyle='rgba(31,40,36,.38)';ctx.fillRect(54+i*14,218+i*10+Math.max(8,54-i*10),14,3);
 }
 ctx.strokeStyle='#d0c6a9';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(50,214);ctx.lineTo(126,280);ctx.stroke();
 ctx.fillStyle='#d0c6a9';ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillText('ЛЕСТНИЦА',90,199);
 // Radiator and fire cabinet are attached to the near-side wall rather than floating on the floor.
 ctx.fillStyle='#4b5550';ctx.fillRect(166,396,120,40);
 ctx.fillStyle='#a5a797';ctx.fillRect(172,400,108,31);
 for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#7b857a':'#68746c';ctx.fillRect(178+i*10,403,4,25);}
 ctx.fillStyle='#3c4642';ctx.fillRect(834,390,64,66);
 ctx.fillStyle='#9d9c88';ctx.fillRect(839,395,54,56);
 ctx.fillStyle='#59635d';ctx.fillRect(845,401,42,44);
 ctx.fillStyle='#d2c49a';ctx.font='bold 8px Arial';ctx.fillText('ПОЖАРНЫЙ',866,420);ctx.fillText('КРАН',866,433);
 // Door interaction anchors are unchanged; atlas sprites use exact 2x nearest-neighbour scaling.
 const doors=[
  {x:c2OwnDoor.x,y:c2OwnDoor.y,n:'42'},
  {x:c2OtherDoors[0].x,y:c2OtherDoors[0].y,n:'41'},
  {x:c2NeighborDoor.x,y:c2NeighborDoor.y,n:'43',open:c2NeighborDoorOpen},
  {x:c2OtherDoors[1].x,y:c2OtherDoors[1].y,n:'44'},
  {x:c2OtherDoors[2].x,y:c2OtherDoors[2].y,n:'45'}
 ];
 const depth=[];
 for(const d of doors)depth.push({y:d.y,draw:()=>c2DrawHallDoor(d.x,d.y,d.n,!!d.open)});
 depth.push({y:actors.sergey.y,draw:()=>drawActor('sergey',actors.sergey)});
 depth.sort((a,b)=>a.y-b.y);
 for(const layer of depth)layer.draw();
 // Floor number plate and old trim on the far wall.
 ctx.fillStyle='#3e4843';ctx.fillRect(862,75,47,37);
 ctx.fillStyle='#d0c7a6';ctx.fillRect(866,79,39,29);
 ctx.fillStyle='#4b5148';ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.fillText('3',885,97);
 ctx.fillStyle='rgba(237,226,190,.22)';ctx.fillRect(28,300,904,2);
}
function c2DrawUncle(){
 const x=c2Uncle.x,y=c2Uncle.y;ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,14,46,15,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#586568';ctx.fillRect(-34,-9,62,22);ctx.fillStyle='#b8a28d';ctx.beginPath();ctx.arc(36,-2,13,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e1c5a0';ctx.fillRect(-42,-7,12,19);ctx.fillStyle='#3c4444';ctx.fillRect(-30,12,22,7);ctx.fillRect(5,12,22,7);
 if(!c2BottleTaken){ctx.fillStyle='#846a45';ctx.fillRect(46,6,9,22);ctx.fillStyle='#c7b18a';ctx.fillRect(48,1,5,6);}
 ctx.restore();ctx.fillStyle='#d9dfd8';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('ДЯДЯ СТЁПА',x,y-22);
}

function c2InteriorSprite(name,sx,sy,sw,sh,dx,dy,dw,dh){
 const im=chapter2Imgs[name];if(!im||!im.complete||!im.naturalWidth)return;
 ctx.drawImage(im,sx,sy,sw,sh,dx,dy,dw,dh);
}


function c2Atlas(name,sx,sy,sw,sh,dx,dy,dw,dh){
 const im=chapter2Imgs[name];if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,sx,sy,sw,sh,dx,dy,dw,dh);
}
function c2DrawRoomBase(variant='sergey'){
 // A compact cutaway room: wallpaper at the top, parquet on the walkable floor,
 // skirting on the lower edge. Use the actual floor tile at (16,80), not the
 // decorative pink/grey palette from the bottom of the atlas.
 ctx.fillStyle='#1f2827';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#4b4539';ctx.fillRect(28,26,904,548);
 ctx.fillStyle=variant==='neighbor'?'#c9c4aa':'#d7c99f';ctx.fillRect(36,34,888,532);
 // Top wall / wallpaper panels.
 ctx.fillStyle=variant==='neighbor'?'#c9c0a1':'#d8c99d';ctx.fillRect(42,38,876,62);
 for(let x=58;x<900;x+=112){
  ctx.fillStyle='rgba(117,91,61,.09)';ctx.fillRect(x,45,2,42);
  ctx.fillStyle='rgba(255,244,206,.13)';ctx.fillRect(x+4,45,1,42);
 }
 ctx.fillStyle='#76634a';ctx.fillRect(42,96,876,6);
 ctx.fillStyle='#eadbb0';ctx.fillRect(42,92,876,3);
 // Floorboards: exact 64x48 atlas tile, native scale and no smoothing.
 ctx.fillStyle='#956f4e';ctx.fillRect(58,102,844,420);
 for(let y=102,row=0;y<522;y+=48,row++){
  for(let x=58,col=0;x+64<=902;x+=64,col++){
   const sx=(row+col)%2===0?16:16;
   c2Atlas('lrk_floorswalls_LRK',sx,80,64,48,x,y,64,48);
   // Thin plank seams are subtle and preserve the atlas palette.
   ctx.fillStyle='rgba(52,37,27,.10)';ctx.fillRect(x,y+47,64,1);
  }
 }
 // Side walls and the front skirting make the room boundary legible.
 ctx.fillStyle='#d5c69b';ctx.fillRect(36,102,22,428);ctx.fillRect(902,102,22,428);
 ctx.fillStyle='#8c7353';ctx.fillRect(36,522,888,10);
 ctx.fillStyle='#e3d3a8';ctx.fillRect(36,522,888,3);
 ctx.fillStyle='#3d332a';ctx.fillRect(36,532,888,7);
 // A little warm ceiling light and wall-mounted window frame.
 ctx.fillStyle='rgba(255,226,160,.12)';ctx.fillRect(70,102,410,7);ctx.fillRect(600,102,280,7);
}
function c2DrawRoomWindow(x,y,w=92,h=48){
 ctx.fillStyle='#46362d';ctx.fillRect(x-4,y-4,w+8,h+8);
 ctx.fillStyle='#9e8d6a';ctx.fillRect(x,y,w,h);
 ctx.fillStyle='#a8d7dc';ctx.fillRect(x+5,y+5,w-10,h-10);
 // Subtle moving glass reflection, kept within the window frame.
 const sheen=(performance.now()/38)%(w-24);
 ctx.fillStyle='rgba(245,248,225,.24)';ctx.fillRect(x+8+sheen,y+7,Math.min(8,w-16-sheen),h-14);
 ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(x+10,y+10,Math.max(3,(w-20)*.18),3);
 ctx.fillStyle='#e3e7d4';ctx.fillRect(x+8,y+8,Math.max(3,(w-16)*.22),h-16);
 ctx.fillStyle='#6e6c58';ctx.fillRect(x+w/2-2,y+5,4,h-10);
 ctx.fillStyle='#d9c69a';ctx.fillRect(x-8,y+h,w+16,5);
}
function c2DrawTV(x,y){
 // A compact CRT television with a distinct casing, glass, tuning panel and feet.
 ctx.fillStyle='rgba(0,0,0,.24)';ctx.fillRect(x+5,y+50,94,7);
 ctx.fillStyle='#332923';ctx.fillRect(x,y,104,57);
 ctx.fillStyle='#77543a';ctx.fillRect(x+4,y+4,96,47);
 ctx.fillStyle='#1b2527';ctx.fillRect(x+9,y+8,70,39);
 ctx.fillStyle='#79a7a4';ctx.fillRect(x+13,y+12,62,31);
 ctx.fillStyle='rgba(228,245,219,.45)';ctx.fillRect(x+17,y+15,23,3);
 ctx.fillStyle='#d5c99b';ctx.fillRect(x+84,y+13,10,5);ctx.fillRect(x+84,y+25,10,5);
 ctx.fillStyle='#44352b';ctx.fillRect(x+14,y+56,8,7);ctx.fillRect(x+82,y+56,8,7);
 ctx.fillStyle='#c3ae77';ctx.fillRect(x+84,y+37,8,3);
}
function c2DrawApartment(){
 c2DrawRoomBase('sergey');
 // Interior partition is a real wall with a doorway, not a full-height pole.
 ctx.fillStyle='#695941';ctx.fillRect(562,104,12,168);ctx.fillRect(562,455,12,67);
 ctx.fillStyle='#d8c99d';ctx.fillRect(562,272,12,183);
 ctx.fillStyle='#9f8c68';ctx.fillRect(560,104,3,168);ctx.fillRect(560,455,3,67);
 // Window and simple wall decor are attached to the wall layer.
 c2DrawRoomWindow(782,43,88,45);
 // All atlas rectangles are exact sprite bounds measured from the PNGs (no neighbouring sprites).
 c2Atlas('br_decorations_BR',132,19,40,26,616,44,80,52); // framed landscape
 const layers=[];
 // Floor lamps are depth sorted too, so Sergey can pass in front of / behind them.
 layers.push({y:196,draw:()=>c2Atlas('lrk_decorations_LRK',16,16,16,46,590,104,32,92)});
 layers.push({y:328,draw:()=>c2Atlas('lrk_decorations_LRK',16,16,16,46,764,236,32,92)});
 // Kitchen: full counter crop includes its original lower legs; fridge uses full 32x80 bounds.
 layers.push({y:204,draw:()=>c2Atlas('lrk_kitchen_LRK',16,8,160,67,88,104,240,100)});
 layers.push({y:197,draw:()=>c2Atlas('lrk_kitchen_LRK',352,20,32,62,340,104,48,93)});
 // Small dining nook with correctly proportioned table and chairs.
 layers.push({y:326,draw:()=>c2Atlas('lrk_livingroom_LRK',16,160,48,32,280,262,96,64)});
 layers.push({y:355,draw:()=>{c2Atlas('lrk_livingroom_LRK',152,144,16,32,246,291,32,64);c2Atlas('lrk_livingroom_LRK',128,144,16,32,392,291,32,64);}});
 // Wall-side cupboards and bookcase, using complete 48x48 source cells.
 layers.push({y:354,draw:()=>{
  c2Atlas('lrk_cabinets_LRK',16,16,48,48,82,278,72,72);
  c2Atlas('lrk_cabinets_LRK',80,16,48,48,168,278,72,72);
 }});
 // Living room: rug, sofa, coffee table and television form one believable seating area.
 // Sofa and rug moved right so the entrance door no longer covers them. The rug lies flat under everything.
 c2Atlas('lrk_livingroom_LRK',16,256,64,32,232,396,128,64);
 layers.push({y:456,draw:()=>c2Atlas('lrk_livingroom_LRK',16,32,48,32,248,392,96,64)});
 layers.push({y:509,draw:()=>c2DrawTV(392,452)}); // against the front wall, clear of the doorway where uncle Styopa lies
 layers.push({y:504,draw:()=>c2DrawDoor(145,450,'ВХОД',false)});
 if(c2UncleVisible)layers.push({y:431,draw:c2DrawUncle});
 // Bedroom furnishings retain their native aspect ratios: bed 64x80, wardrobe 48x80.
 layers.push({y:230,draw:()=>{const drawBed=()=>c2Atlas('br_beds_BR',64,24,48,56,690,118,96,112);if(sergeyBedPose)drawInBed(imgs.sergey_front,{x:690,y:118,w:96,h:112},sergeyBedPose,drawBed,'СЕРГЕЙ');else drawBed();}});
 layers.push({y:224,draw:()=>c2Atlas('br_wardrobes_BR',16,32,48,64,816,128,72,96)});
 layers.push({y:328,draw:()=>c2Atlas('br_wardrobes_BR',208,24,48,40,808,268,72,60)}); // chest of drawers
 // Story actor is depth sorted by the feet against the base of each piece of furniture.
 if(!sergeyBedPose)layers.push({y:actors.sergey.y+C2_FEET,draw:()=>drawActor('sergey',actors.sergey)});
 layers.sort((a,b)=>a.y-b.y);for(const layer of layers)layer.draw();
 if(c2WeekLater&&!c2MilitaryTalked){ctx.fillStyle='#d9dfd8';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('СТУК В ДВЕРЬ',145,390);}
 if(c2BottleTaken&&!c2MilitaryTalked){ctx.fillStyle='#b8c0b9';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('БУТЫЛКА · В ИНВЕНТАРЕ',455,245);}
 if(c2MilitaryTalked){ctx.fillStyle='#c4cbc4';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('ОКНО',826,39);}
 if(c2MilitaryTalked&&!c2Drank){
  ctx.fillStyle='#4a5a4d';ctx.fillRect(c2BottleAction.x-7,c2BottleAction.y-24,14,30);
  ctx.fillStyle='#b8c0b9';ctx.fillRect(c2BottleAction.x-5,c2BottleAction.y-29,10,7);
  ctx.fillStyle='#d1d6ce';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('БУТЫЛКА',c2BottleAction.x,c2BottleAction.y+20);
 }
 if(!c2Collected.badge){ctx.fillStyle='#d6b96d';ctx.fillRect(357,280,13,13);ctx.fillStyle='#695b38';ctx.fillRect(360,283,7,7);}
}
function c2DrawFriend(x,y,index){
 drawTownsperson('friend_'+(index%3+1),x,y,{dir:'down',seed:index*1.7});
}
function c2DrawNeighborApartment(){
 c2DrawRoomBase('neighbor');
 c2DrawRoomWindow(720,43,100,45);
 c2Atlas('br_decorations_BR',132,19,40,26,590,44,80,52);
 const layers=[];
 layers.push({y:196,draw:()=>c2Atlas('lrk_decorations_LRK',16,16,16,46,548,104,32,92)});
 // Bookcases and a low cabinet sit against the back wall.
 layers.push({y:244,draw:()=>{
  c2Atlas('lrk_cabinets_LRK',16,16,48,48,82,132,72,72);
  c2Atlas('lrk_cabinets_LRK',80,16,48,48,170,132,72,72);
 }});
 // TV on the opposite wall and a lived-in seating group.
 layers.push({y:169,draw:()=>c2DrawTV(636,112)});
 c2Atlas('lrk_livingroom_LRK',16,256,64,32,70,334,128,64); // rug lies flat
 layers.push({y:390,draw:()=>c2Atlas('lrk_livingroom_LRK',16,96,48,32,86,326,96,64)}); // grey neighbour sofa
 layers.push({y:422,draw:()=>c2Atlas('lrk_livingroom_LRK',16,160,48,32,390,358,96,64)});
 layers.push({y:436,draw:()=>{c2Atlas('lrk_livingroom_LRK',152,144,16,32,356,372,32,64);c2Atlas('lrk_livingroom_LRK',128,144,16,32,490,372,32,64);}});
 layers.push({y:414,draw:()=>c2Atlas('br_wardrobes_BR',16,32,48,64,808,318,72,96)});
 const t=performance.now()/420;
 actors.nikita.x=375;actors.nikita.y=265+Math.sin(t)*2;actors.nikita.dir='down';actors.nikita.visible=true;
 layers.push({y:265+C2_FEET,draw:()=>drawActor('nikita',actors.nikita)});
 layers.push({y:270+C2_FEET,draw:()=>c2DrawFriend(560,270+Math.sin(t+.5)*2,0)});
 layers.push({y:300+C2_FEET,draw:()=>c2DrawFriend(650,300+Math.sin(t+1)*2,1)});
 layers.push({y:260+C2_FEET,draw:()=>c2DrawFriend(740,260+Math.sin(t+1.5)*2,2)});
 layers.push({y:actors.sergey.y+C2_FEET,draw:()=>drawActor('sergey',actors.sergey)});
 layers.sort((a,b)=>a.y-b.y);for(const layer of layers)layer.draw();
}
function c2DrawFields(){
 // Edge-of-town cotton fields: Chapter 1 terrain textures and the Chapter 3 cotton sprites,
 // so this short scene leads straight into the cotton fields of Chapter 3.
 textureRect('grass_tile',0,0,1800,1050,'#5e7d43');
 for(let i=0;i<46;i++){const x=(i*197+83)%1800,y=(i*311+47)%1050;textureEllipse(i%3?'grass_wild':'dry_grass',x,y,42+(i%4)*12,22+(i%3)*8);}
 for(const py of [48,286,524]){
  textureRect('mud_tile',42,py,1716,208,'#6b654e');
  ctx.fillStyle='rgba(40,30,20,.25)';ctx.fillRect(42,py,1716,5);
  for(let r=0;r<4;r++){const y=py+44+r*46;ctx.fillStyle='rgba(70,52,32,.35)';ctx.fillRect(58,y+8,1684,4);
   for(let x=72;x<1740;x+=44)c3Img(['cotton0','cotton1','cotton2','cotton3'][(r+Math.floor(x/44)+Math.floor(elapsed*2))%4],x,y-6,30,36);}
 }
 // Sunflowers and grass between the plots.
 const sprite=(name,x,y,w,h,ph)=>{const im=worldImgs[name];if(!im||!im.complete||!im.naturalWidth)return;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(elapsed*1.8+ph)*.045);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();};
 for(const gy of [282,520])for(let x=60;x<1760;x+=70){sprite((x/70)%3<1?'sunflower':'grass_tuft',x,gy,(x/70)%3<1?30:24,(x/70)%3<1?38:28,x);}
 // Dirt access road.
 texturePolygon('dirt_tile',[[0,790],[1800,710],[1800,932],[0,1012]],'#806f50');
 texturePolygon('path_tile',[[0,803],[1800,723],[1800,755],[0,835]],'#a18d65');
 ctx.strokeStyle='rgba(56,51,39,.35)';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(0,900);ctx.lineTo(1800,820);ctx.stroke();
 for(let i=0;i<40;i++){const x=(i*137+41)%1800,y=1020+(i*29)%30;sprite(i%5?'grass_tuft':'wildflower_'+(i%3+1),x,y,24,28,i);}
 drawActor('abdu',actors.abdu);drawActor('sergey',actors.sergey);
}
function c2InteractionTarget(){
 if(c2Scene==='neighborhood')return c2Phase==='fieldMeet'&&actors.abdu.visible?actors.abdu:c2HomeDoor;
 if(c2Scene==='stairwell')return c2BasementVisited?c2StairsUp:c2BasementDoor;
 if(c2Scene==='basement')return c2Skeleton;
 if(c2Scene==='hall3'){const p=c2Player(),doors=[c2OwnDoor,...c2OtherDoors,c2NeighborDoor];return doors.reduce((best,d)=>c2Dist(p,d)<c2Dist(p,best)?d:best,doors[0]);}
 if(c2Scene==='apartment'){
  if(!c2Slept)return c2Bed;
  if(c2UncleVisible&&!c2BottleTaken)return c2Uncle;
  if(c2WeekLater&&!c2MilitaryTalked)return c2ApartmentDoor;
  if(c2MilitaryTalked)return c2Drank?c2Window:c2BottleAction;
 }
 if(c2Scene==='neighborApartment')return actors.nikita;
 return null;
}
function c2DrawPeepholeSoldier(x,y,variant,t){
 // Pixel-uniformed visitor. The first soldier performs a gentle knock; the second
 // shifts his weight and checks a folder, so the shot is not a static cutout.
 const bob=Math.round(Math.sin(t*2.2+variant)*1.5),knock=variant===0?Math.max(0,Math.sin(t*2.4-1.0)):0;
 ctx.save();ctx.translate(Math.round(x),Math.round(y+bob));
 ctx.fillStyle='rgba(0,0,0,.38)';ctx.fillRect(-24,91,48,7);
 // Boots and trousers.
 ctx.fillStyle='#272d29';ctx.fillRect(-16,70,12,19);ctx.fillRect(4,70,12,19);
 ctx.fillStyle='#151b19';ctx.fillRect(-18,86,15,7);ctx.fillRect(3,86,16,7);
 ctx.fillStyle='#414b3a';ctx.fillRect(-13,50,11,23);ctx.fillRect(3,50,11,23);
 // Olive tunic with shoulder boards, collar, pockets and a leather belt.
 ctx.fillStyle='#566449';ctx.fillRect(-22,3,44,52);
 ctx.fillStyle='#75805d';ctx.fillRect(-21,5,42,8);
 ctx.fillStyle='#344333';ctx.fillRect(-22,4,44,4);
 ctx.fillStyle='#a89b70';ctx.fillRect(-17,5,12,4);ctx.fillRect(5,5,12,4);
 ctx.fillStyle='#3c4934';ctx.fillRect(-17,20,12,13);ctx.fillRect(5,20,12,13);
 ctx.fillStyle='#8a9067';ctx.fillRect(-16,21,10,2);ctx.fillRect(6,21,10,2);
 ctx.fillStyle='#c1b27f';ctx.fillRect(-2,15,4,32);ctx.fillRect(-1,23,2,3);ctx.fillRect(-1,32,2,3);
 ctx.fillStyle='#262e27';ctx.fillRect(-23,47,46,7);
 ctx.fillStyle='#c6b47b';ctx.fillRect(-3,47,7,7);
 // Arms: left hand rests by his side; the first right arm moves towards the door.
 ctx.fillStyle='#526045';ctx.fillRect(-29,13,8,32);ctx.fillRect(21,13,8,25);
 ctx.fillStyle='#b58c6c';ctx.fillRect(-29,42,8,8);
 ctx.save();ctx.translate(25,34);ctx.rotate(-knock*.85);
 ctx.fillStyle='#526045';ctx.fillRect(-4,0,9,22);
 ctx.fillStyle='#b58c6c';ctx.fillRect(-3,19,10,8);
 ctx.restore();
 // Head, ears and face.
 ctx.fillStyle='#bd9577';ctx.fillRect(-10,-19,20,25);ctx.fillRect(-13,-12,3,9);ctx.fillRect(10,-12,3,9);
 ctx.fillStyle='#e0b18a';ctx.fillRect(-7,-16,14,13);
 ctx.fillStyle='#49372d';ctx.fillRect(-6,-9,3,2);ctx.fillRect(4,-9,3,2);ctx.fillRect(-3,0,7,2);
 ctx.fillStyle='#403b2d';ctx.fillRect(-11,-22,22,5);ctx.fillRect(-8,-27,16,6);
 ctx.fillStyle='#65734e';ctx.fillRect(-14,-24,28,5);
 ctx.fillStyle='#b7a56f';ctx.fillRect(-2,-24,5,4); // cap badge
 if(variant===1){
  // Folder in the second soldier's left hand.
  ctx.fillStyle='#654c38';ctx.fillRect(-32,43,15,19);ctx.fillStyle='#c5ad7f';ctx.fillRect(-30,46,11,2);ctx.fillRect(-30,51,9,2);
 }
 ctx.restore();
}
function c2DrawPeepholeScene(){
 if(!c2PeepholeVisible)return;
 const t=performance.now()/620,cx=Math.round(W/2),cy=Math.round(H*.41),radius=220;
 ctx.save();ctx.fillStyle='rgba(3,6,7,.965)';ctx.fillRect(0,0,W,H);
 // Circular peephole view with the building landing outside the apartment door.
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.clip();
 ctx.fillStyle='#777d72';ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);
 ctx.fillStyle='#b8b59e';ctx.fillRect(cx-radius,cy-radius,radius*2,112);
 ctx.fillStyle='#d4c9a7';ctx.fillRect(cx-radius,cy-radius+104,radius*2,10);
 ctx.fillStyle='#666e64';ctx.fillRect(cx-radius,cy-104,radius*2,260);
 // Far landing door, frame and wall lamp.
 ctx.fillStyle='#3b332c';ctx.fillRect(cx-61,cy-126,122,250);
 ctx.fillStyle='#806043';ctx.fillRect(cx-54,cy-119,108,236);
 ctx.fillStyle='#5e4433';ctx.fillRect(cx-45,cy-108,90,214);
 ctx.fillStyle='#9c7854';ctx.fillRect(cx-40,cy-102,80,202);
 ctx.fillStyle='#d2b776';ctx.fillRect(cx+31,cy-4,5,18);
 ctx.fillStyle='#eadcb2';ctx.fillRect(cx-17,cy-151,34,11);ctx.fillStyle='#5c5b4b';ctx.fillRect(cx-14,cy-148,28,5);
 // Two visitors stand on the landing. The nearer one knocks once while the other waits with papers.
 c2DrawPeepholeSoldier(cx-75,cy+48,0,t);
 c2DrawPeepholeSoldier(cx+75,cy+55,1,t+1.1);
 // Landing floor tiles and depth lines.
 ctx.fillStyle='#b2a991';ctx.fillRect(cx-radius,cy+146,radius*2,10);
 ctx.fillStyle='#8c897b';for(let i=0;i<8;i++)ctx.fillRect(cx-radius+i*58,cy+156,2,36);
 ctx.restore();
 // Metal peephole bezel, concentric lens rings and dark radial vignette.
 ctx.strokeStyle='#111817';ctx.lineWidth=34;ctx.beginPath();ctx.arc(cx,cy,radius+4,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle='#8a7754';ctx.lineWidth=7;ctx.beginPath();ctx.arc(cx,cy,radius+19,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle='rgba(226,210,164,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,radius+25,0,Math.PI*2);ctx.stroke();
 const grad=ctx.createRadialGradient(cx,cy,radius-18,cx,cy,radius+62);
 grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,'rgba(0,0,0,.92)');
 ctx.fillStyle=grad;ctx.fillRect(cx-radius-70,cy-radius-70,(radius+70)*2,(radius+70)*2);
 ctx.fillStyle='#d8cba6';ctx.font='bold 13px monospace';ctx.textAlign='center';ctx.fillText('СЕРГЕЙ СМОТРИТ В ГЛАЗОК',cx,H-30);
 if(c2PeepholePending){ctx.fillStyle='rgba(216,203,166,.8)';ctx.font='11px monospace';ctx.fillText('...',cx,H-12);}
 ctx.restore();
}

function c2DrawPrompt(){
 if(sergeyBedPose)return;
 if(dialogueOpen||editorOpen||texturePanelOpen||c2EndingVisible||c2SurvivalEnded)return;const nearSupply=c2Scene==='neighborhood'?c2NearestSupply():null;const t=nearSupply||(!c2PosterSeen&&c2Scene==='neighborhood'&&c2Dist(c2Player(),C2_USER_POSTER)<94?C2_USER_POSTER:c2InteractionTarget());if(!t)return;const p=c2WorldToScreen(t.x,t.y);const d=c2Dist(c2Player(),t);if(d>145)return;
 ctx.fillStyle='#11191bdc';ctx.fillRect(clamp(p.x-76,10,W-162),clamp(p.y-60,40,H-55),152,26);ctx.strokeStyle='#b8c0bb';ctx.lineWidth=1;ctx.strokeRect(clamp(p.x-76,10,W-162),clamp(p.y-60,40,H-55),152,26);ctx.fillStyle='#f0f2ec';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('E · ВЗАИМОДЕЙСТВОВАТЬ',clamp(p.x,86,W-86),clamp(p.y-43,57,H-38));
}
function c2UpdateHint(){
 let hint='WASD / стрелки — движение';
 if(c2Scene==='neighborhood')hint=c2Phase==='fieldMeet'?'Найдите Абдугудбая · E — поговорить':'Идите к своему подъезду · E — войти';
 else if(c2Scene==='stairwell')hint=c2BasementVisited?'Поднимитесь на третий этаж · E — подняться':'Дверь подвала открыта · E — спуститься';
 else if(c2Scene==='basement')hint='Идите к металлической двери и скелету · E — поговорить';
 else if(c2Scene==='hall3')hint=c2NeighborDoorOpen?'Откройте свою квартиру или зайдите к соседям':'Найдите свою квартиру на третьем этаже · E — открыть';
 else if(c2Scene==='apartment'){
  if(!c2Slept)hint='Зайдите в спальню и лягте спать · E';
  else if(c2UncleVisible&&!c2BottleTaken)hint='Дядя Стёпа лежит на полу · E — взять бутылку';
  else if(c2WeekLater&&!c2MilitaryTalked)hint='В дверь стучат военные · E — открыть';
  else if(c2MilitaryTalked&&!c2Drank)hint='Выпейте из бутылки · E';
  else if(c2MilitaryTalked&&c2Drank)hint='Подойдите к окну и выберитесь наружу · E';
  else hint='Осмотритесь в квартире';
 }
 else if(c2Scene==='neighborApartment')hint='Подойдите к Никите и его друзьям · E — поговорить';
 else if(c2Scene==='fields')hint='Абдугудбай привёл Сергея на поля';
 if(c2Scene==='neighborhood'&&(c2NearestSupply()||(!c2PosterSeen&&c2Dist(c2Player(),C2_USER_POSTER)<94)))hint+=' · E — подобрать / осмотреть';
 if((C2_INSPECTABLES[c2Scene]||[]).some(item=>c2Dist(c2Player(),item)<88)||(c2Scene==='neighborhood'&&(C2_NPCS.some(n=>c2Dist(c2Player(),n)<94)||C2_TREES.some(t=>c2Dist(c2Player(),{x:t[0],y:t[1]})<70)||C2_FLOWER_BEDS.some(b=>c2Dist(c2Player(),{x:b.x+b.w/2,y:b.y+b.h/2})<76))))hint+=' · E — осмотреть / поговорить';
 $('hint').textContent=hint;
}
function c2UpdateCamera(dt){
 const size=c2SceneSize(),p=c2Player();const tx=size.w<=W?W/2:clamp(p.x,W/2,size.w-W/2),ty=size.h<=H?H/2:clamp(p.y,H/2,size.h-H/2);
 c2Camera.x+=(tx-c2Camera.x)*Math.min(1,dt*5);c2Camera.y+=(ty-c2Camera.y)*Math.min(1,dt*5);
}
function c2Update(dt){
 if(c2IntroTimer>0){c2IntroTimer-=dt;if(c2IntroTimer<=0)$('chapter2-title').classList.remove('show');}
 if(c2CenterTimer>0){c2CenterTimer-=dt;if(c2CenterTimer<=0)c2CenterMessage='';}
 if(c2TreeShakeTimer>0)c2TreeShakeTimer=Math.max(0,c2TreeShakeTimer-dt);
 c2UpdateSurvival(dt);if(c2SurvivalEnded){c2UpdateHint();return;}
 if(c2Scene==='fields'&&actors.abdu.visible)npcStepTo(actors.abdu,980,700,dt,85);
 c2QuestUpdate(dt);
 // Night: lying in bed -> sits up for a moment -> gets up and goes out to see what the noise is.
 if(c2SleepPending&&sergeyBedPose==='lying'){c2SleepTimer-=dt;if(c2SleepTimer<=0){sergeyBedPose='sitting';c2SleepTimer=1.4;}}
 else if(c2SleepPending){c2SleepTimer-=dt;if(c2SleepTimer<=0){sergeyBedPose=null;c2SleepPending=false;c2Slept=true;c2NeighborDoorOpen=true;c2ClockText='07:20';$('clock').textContent=c2ClockText+' · УТРО';c2SetScene('hall3',470,455);c2TreeShakeTimer=5.5;playChapter2Sfx('tree_shake_sfx');showToast('Громкий шум снаружи. Кажется, что-то раскачивает дерево.',4);setObjective('Посмотрите, что происходит у соседей');}}
 if(c2Scene==='fields'&&c2FieldTimer>0){c2FieldTimer-=dt;if(c2FieldTimer<=0){clearChapter2MusicEvent();c2EndingVisible=true;$('chapter2-ending').style.display='flex';}}
 // Freeze movement while the peephole shot is shown; the military lines start only after the image is readable.
 if(c2PeepholeVisible&&c2PeepholePending&&!dialogueOpen){
  c2PeepholeTimer+=dt;
  if(c2PeepholeTimer>=.85){
   c2PeepholePending=false;
   c2StartScriptDialogue('militaryDoor',()=>{
    c2PeepholeVisible=false;c2MilitaryTalked=true;c2SaveProgress();clearChapter2MusicEvent();
    setObjective('Выпейте из бутылки и выберитесь наружу через окно');
   });
  }
  c2UpdateCamera(dt);c2UpdateHint();return;
 }
 if(dialogueOpen||editorOpen||c2InventoryOpen||c2IntroTimer>0||c2SleepPending||c2EndingVisible||c2PeepholeVisible){c2UpdateParticles(dt);c2UpdateCamera(dt);c2UpdateHint();return;}
 c2UpdateParticles(dt);
 c2MovePlayer(dt);
 for(const n of C2_NPCS){n.walk+=dt;if(n.homeX===undefined){n.homeX=n.x;n.homeY=n.y;n.phase=(n.walk||0)*.7;}n.x=n.homeX+Math.sin(n.walk*.28+n.phase)*24;n.y=n.homeY+Math.cos(n.walk*.21+n.phase)*10;}
 if(c2Scene==='basement'&&!c2SkeletonMusicStarted&&c2Dist(c2Player(),c2Skeleton)<245)c2TriggerSkeletonMusic();
 c2UpdateCamera(dt);c2UpdateHint();
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').classList.remove('show');}
 $('clock').textContent=c2ClockText+(c2Scene==='neighborhood'?' · РАЙОН':c2Scene==='basement'?' · ПОДВАЛ':c2Scene==='fields'?' · ПОЛЯ':' · ДОМ');
}
function c2Interact(){
 if(c2SurvivalEnded)return;
 const p=c2Player();
 if(c2QuestInteract())return;
 const storyTarget=c2InteractionTarget();
 if(c2Scene==='neighborhood'){const supply=c2NearestSupply();if(supply){c2CollectSupply(supply);return;}if(!c2PosterSeen&&c2Dist(p,C2_USER_POSTER)<94){c2PosterSeen=true;c2SaveProgress();c2StartSergeyLine('На стене висит небольшой плакат. Сергей задерживается, чтобы рассмотреть картинку.');return;}}
 if(c2Scene==='apartment'&&!c2Collected.badge&&c2Dist(p,{x:365,y:285})<92){
  if(c2AddItem('badge')){c2StartSergeyLine('На полке лежит старый значок. Сергей забирает его на память.');showToast('Получено: Старый значок',2.2);return;}
 }
 if((!storyTarget||c2Dist(p,storyTarget)>112)&&c2InspectNearby())return;
 if(c2Scene==='neighborhood'){
  if(c2Phase==='fieldMeet'&&actors.abdu.visible&&c2Dist(p,actors.abdu)<135){
   c2StartScriptDialogue('abdu5',()=>{
    actors.abdu.visible=true;actors.abdu.x=370;actors.abdu.y=690;actors.abdu.dir='right';c2SetScene('fields',170,720);playChapter2MusicEvent('ch2_fields_arrival');c2FieldTimer=4.5;c2ClockText='18:57';setObjective('Абдугудбай ведёт Сергея на поля');showToast('Переход к полям',2.5);
   });return;
  }
  if(c2Phase==='arrival'&&c2Dist(p,c2HomeDoor)<105){c2SetScene('stairwell',170,320);setObjective('Войдите в подъезд и найдите открытую дверь подвала');return;}
 }
 else if(c2Scene==='stairwell'){
  if(!c2BasementVisited&&c2Dist(p,c2BasementDoor)<115){c2SetScene('basement',155,360);setObjective('Спуститесь вглубь подвала. Там видна металлическая дверь.');return;}
  if(c2BasementVisited&&c2Dist(p,c2StairsUp)<120){c2SetScene('hall3',150,455);setObjective('Поднимитесь на третий этаж и найдите свою квартиру');return;}
 }
 else if(c2Scene==='basement'){
  if(c2Dist(p,c2Skeleton)<120){c2StartScriptDialogue('skeleton4',()=>{
   c2BasementVisited=true;c2StopSkeletonMusic();c2SetScene('stairwell',660,350);setObjective('Поднимитесь на третий этаж');showToast('Выход из подвала найден',2.4);
  });return;}
  if(c2Dist(p,c2MetalDoor)<110)showToast('Металлическая дверь заперта. Рядом стоит скелет.',2.5);
 }
 else if(c2Scene==='hall3'){
  if(c2Dist(p,c2OwnDoor)<100){c2SetScene('apartment',190,440);setObjective('Зайдите в спальню и ложитесь спать');return;}
  for(const d of c2OtherDoors){if(c2Dist(p,d)<92){c2StartSergeyLine('Это не моя квартира, не думаю, что меня там ждут');return;}}
  if(c2Dist(p,c2NeighborDoor)<105){
   if(!c2NeighborDoorOpen){showToast('За этой дверью пока тихо.',2);return;}
   c2SetScene('neighborApartment',180,445);playChapter2Sfx('neighbor_door_enter_sfx');setObjective('Поговорите с Никитой и его друзьями');return;
  }
 }
 else if(c2Scene==='apartment'){
  if(!c2Slept&&c2Dist(p,c2Bed)<120){c2SleepPending=true;c2SleepTimer=3.6;sergeyBedPose='lying';clearKeys();c2ShowCenter('НОЧЬ ПРОХОДИТ',3.6);return;}
  if(c2UncleVisible&&!c2BottleTaken&&c2Dist(p,c2Uncle)<120){c2BottleTaken=true;c2AddItem('bottle');c2WeekLater=true;c2SaveProgress();c2ShowCenter('ОДНУ НЕДЕЛЮ СПУСТЯ',3.8);showToast('В дверь стучат военные.',3.8);setObjective('Подойдите к входной двери · E — открыть');return;}
  if(c2WeekLater&&!c2MilitaryTalked&&c2Dist(p,c2ApartmentDoor)<125){
   c2PeepholeVisible=true;c2PeepholePending=true;c2PeepholeTimer=0;clearKeys();
   playChapter2MusicEvent('ch2_military');
   showToast('Сергей осторожно смотрит в глазок.',1.8);return;
  }
  if(c2MilitaryTalked&&!c2Drank&&c2Dist(p,c2BottleAction)<105){c2Drank=true;c2SaveProgress();showToast('Сергей выпивает из бутылки.',2.5);setObjective('Подойдите к окну и выберитесь наружу · E');return;}
  if(c2MilitaryTalked&&c2Drank&&c2Dist(p,c2Window)<175){c2SetScene('neighborhood',1580,875);c2Phase='fieldMeet';c2SaveProgress();c2PlaceAbduMeet();c2ClockText='18:57';setObjective('Найдите Абдугудбая на улице');showToast('Сергей выпрыгивает из окна и оказывается во дворе.',3.3);return;}
 }
 else if(c2Scene==='neighborApartment'){
  if(c2Dist(p,actors.nikita)<150){c2StartScriptDialogue('neighborFlat',()=>{
   actors.nikita.visible=false;c2NeighborTalked=true;c2UncleVisible=true;c2SetScene('apartment',230,365);playChapter2Sfx('uncle_reveal_sfx');setObjective('Вернитесь в свою квартиру');showToast('В квартире на полу лежит дядя Стёпа.',3);
  });return;}
 }
}

// Chapter 2 ambient particles: light dust, drifting leaves, pollen and small glints.
// Particles are cosmetic only and never participate in collision or story logic.
let c2Particles=[],c2ParticleScene='',c2ParticleClock=0;
function c2SetSceneVisualEffects(scene){
 c2ParticleScene=scene;c2Particles=[];
 const size=scene==='neighborhood'?C2_WORLD:scene==='fields'?{w:1800,h:1050}:{w:W,h:H};
 let seed=scene.length*7919+173;
 const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const count=scene==='neighborhood'?42:scene==='fields'?38:scene==='basement'?18:22;
 for(let i=0;i<count;i++)c2Particles.push({
  x:rnd()*size.w,y:rnd()*size.h,vx:(rnd()-.5)*(scene==='basement'?5:15),
  vy:scene==='fields'?-(3+rnd()*8):(rnd()-.5)*5,
  size:scene==='basement'?1+rnd()*1.5:1+rnd()*2.2,
  phase:rnd()*Math.PI*2,life:rnd()*8,kind:scene==='fields'?'pollen':scene==='neighborhood'?'leaf':'dust'
 });
}
function c2UpdateParticles(dt){
 c2ParticleClock+=dt;
 for(const p of c2Particles){
  p.life+=dt;p.x+=p.vx*dt+Math.sin(c2ParticleClock*.7+p.phase)*dt*3;p.y+=p.vy*dt;
  const size=c2Scene==='neighborhood'?C2_WORLD:c2Scene==='fields'?{w:1800,h:1050}:{w:W,h:H};
  if(p.x<0)p.x=size.w;if(p.x>size.w)p.x=0;
  if(p.y<0)p.y=size.h;if(p.y>size.h)p.y=0;
 }
}
function c2DrawParticles(){
 if(!c2Particles.length)return;
 ctx.save();
 for(const p of c2Particles){
  const pulse=.35+.35*(.5+.5*Math.sin(c2ParticleClock*1.6+p.phase));
  ctx.globalAlpha=pulse;
  if(p.kind==='leaf'){
   ctx.fillStyle='#c2a66b';ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.sin(c2ParticleClock+p.phase)*.7);ctx.fillRect(-2,-1,5,2);ctx.restore();
  }else if(p.kind==='pollen'){
   ctx.fillStyle='#e8d58a';ctx.fillRect(Math.round(p.x),Math.round(p.y),Math.max(1,p.size),Math.max(1,p.size));
  }else{
   ctx.fillStyle=p.kind==='dust'?'#d9d2b8':'#c6d9d5';ctx.fillRect(Math.round(p.x),Math.round(p.y),Math.max(1,p.size),Math.max(1,p.size));
  }
 }
 ctx.restore();ctx.globalAlpha=1;
}
function c2DrawReflections(){
 // Small puddle/glass glints; deliberately low-contrast so pixel art remains readable.
 if(c2Scene==='neighborhood'){
  const puddles=[[720,1000,30,7],[1815,1025,38,8],[2370,1015,28,6],[2920,1170,34,7]];
  for(let i=0;i<puddles.length;i++){
   const [x,y,w,h]=puddles[i],g=.5+.5*Math.sin(c2ParticleClock*1.3+i);
   ctx.fillStyle='rgba(91,132,137,.16)';ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=`rgba(205,224,207,${.10+g*.10})`;ctx.fillRect(x-w*.45+((c2ParticleClock*7+i*9)%(w*.7)),y-1,Math.max(3,w*.22),1);
  }
 }else if(c2Scene==='fields'){
  // Irrigation channel at the edge of the crop plots with soft sky reflections.
  ctx.fillStyle='rgba(89,145,151,.24)';ctx.fillRect(0,1008,1800,24);
  ctx.fillStyle='rgba(215,225,192,.25)';
  for(let i=0;i<24;i++){const x=(i*83+c2ParticleClock*18)%1800;ctx.fillRect(x,1014+(i%3)*4,22,1);}
 }
}
function c2DrawTreeShakeCue(){
 if(c2Scene!=='hall3'||c2TreeShakeTimer<=0)return;
 const t=c2TreeShakeTimer,alpha=Math.min(1,t/1.2);
 ctx.save();ctx.globalAlpha=alpha;
 // Tree silhouette visible through the stairwell landing window, swaying in the wind.
 ctx.fillStyle='#65794f';ctx.fillRect(805,224,10,78);
 for(let i=0;i<5;i++){
  const sway=Math.sin(c2ParticleClock*9+i*.8)*5;
  ctx.fillStyle=i%2?'#4e7548':'#64834d';
  ctx.beginPath();ctx.arc(810+sway,214-i*19,28-i*2,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}

function c2DrawScene(){
 ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#172322';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2-c2Camera.x,H/2-c2Camera.y);
 if(c2Scene==='neighborhood'){c2DrawNeighborhood();c2DrawSupplies();}
 else if(c2Scene==='stairwell')c2DrawStairwell();
 else if(c2Scene==='basement')c2DrawBasement();
 else if(c2Scene==='hall3')c2DrawHall3();
 else if(c2Scene==='apartment')c2DrawApartment();
 else if(c2Scene==='neighborApartment')c2DrawNeighborApartment();
 else if(c2Scene==='fields')c2DrawFields();
 c2DrawReflections();c2DrawParticles();c2DrawTreeShakeCue();c2QuestDrawWorld();
 ctx.restore();c2QuestOverlay();c2DrawPrompt();c2DrawPeepholeScene();c2DrawSurvivalHUD();
 if(c2CenterTimer>0&&c2CenterMessage){
  const elapsed=c2CenterTotal-c2CenterTimer;
  const alpha=Math.max(0,Math.min(1,elapsed/.7,c2CenterTimer/.7));
  ctx.save();ctx.globalAlpha=alpha;
  ctx.fillStyle='rgba(0,0,0,.42)';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(0,0,0,.78)';ctx.fillRect(0,H/2-40,W,80);
  ctx.strokeStyle='#aab4ae';ctx.lineWidth=1;ctx.strokeRect(160,H/2-40,W-320,80);
  ctx.fillStyle='#eef0e9';ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.fillText(c2CenterMessage,W/2,H/2+8);
  ctx.restore();
 }
}
function c2HandleEnding(){chapter2Active=false;stopChapter2Audio();location.reload();}
