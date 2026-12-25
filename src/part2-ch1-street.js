// Part 2 · Chapter 1: the street outside Nikita's plot. Everything is laid out by tools/osm-to-map.js into P21_OSM
// (src/part2-ch1-map.js): lanes and the big road from OpenStreetMap, houses on the real footprints (big footprints
// split into several yards), the mahalla continued where the map has no houses, walls, gates, trees, cars, lamps,
// grape trellises with tapchans. This file only draws it and answers «can Nikita stand here».
// Walkable: lanes, the road with its pavements and the open ground; solid: houses, walls, parked cars, tree trunks,
// tapchans, the bus stop. Feet = actor.y+35. Sprites: assets/part2/mahalla/ (drawn by the author in Gemini).
'use strict';
const P21_GRASS=Array.from({length:19},(_,i)=>'veg_'+(i+18));
const P21_MH={};
(()=>{const names=new Set([...P21_OSM.flowers.map(f=>f.k).filter(k=>k.startsWith('veg_')),'chinar','apricot','volga','sedan','tapchan','trellis','gaspipe',...P21_GRASS]);
 for(const t of P21_OSM.trees)if(t.k!=='cypress'&&t.k!=='world')names.add(t.k);
 for(const h of P21_OSM.houses)if(!h.n.startsWith('block'))names.add(h.n);
 for(const k of ['walls','gates','ivy'])for(const o of P21_OSM[k])names.add(o.k||o.kind);
 for(const n of names){const im=new Image();im.src='assets/part2/mahalla/'+n+'.png';P21_MH[n]=im;}})();
const P21_YARD=(()=>{const b=P21_OSM.bounds;return {x0:b.x0,y0:b.y0,x1:b.x1,y1:b.y1,w:b.x1,h:b.y1};})();
const P21_GATE_APRON={x:1530,y:1660,w:140,h:110};

// ---------- geometry ----------
function p21SegDist(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,L=dx*dx+dy*dy;let t=L?((px-x1)*dx+(py-y1)*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-x1-dx*t,py-y1-dy*t);}
function p21OnStreet(x,y,margin=0){
 for(const l of P21_OSM.lanes)if(p21SegDist(x,y,l[0],l[1],l[2],l[3])<l[4]+margin)return true;
 for(const r of P21_OSM.road)if(p21SegDist(x,y,r[0],r[1],r[2],r[3])<r[4]+70+margin)return true;
 return false;
}
const P21_ROAD_INFO=(()=>{ // the road piece at the bus stop: direction and the side facing the mahalla
 const s=P21_OSM.stop;let best=null,bd=1e9;for(const r of P21_OSM.road){const d=p21SegDist(s[0],s[1],r[0],r[1],r[2],r[3]);if(d<bd){bd=d;best=r;}}
 const L=Math.hypot(best[2]-best[0],best[3]-best[1]),dx=(best[2]-best[0])/L,dy=(best[3]-best[1])/L;let nx=-dy,ny=dx;
 if(nx*(1600-s[0])+ny*(1350-s[1])<0){nx=-nx;ny=-ny;}
 return {dx,dy,nx,ny,hw:best[4],angle:Math.atan2(dy,dx)};
})();
const P21_STOP_POS=(()=>{const s=P21_OSM.stop,r=P21_ROAD_INFO;return {x:s[0]+r.nx*(r.hw+55),y:s[1]+r.ny*(r.hw+55)};})();
const P21_SPAWN=(()=>{const r=P21_ROAD_INFO;return {x:P21_STOP_POS.x+r.nx*60+r.dx*90,y:P21_STOP_POS.y+r.ny*60+r.dy*90-P21_FEET};})();

// ---------- solids, kept in a grid of 256 px cells ----------
const P21_SOLID=(()=>{
 const list=[],add=(x,y,w,h)=>list.push({x,y,w,h});
 for(const h of P21_OSM.houses)add(h.x+6,h.y+h.h*.42,h.w-12,h.h*.58-4);
 for(const w of P21_OSM.walls){if(w.horiz){if(w.front)add(w.x1,w.y1-12,w.x2-w.x1,16);else add(w.x1,w.y1-7,w.x2-w.x1,14);}else add(w.x1-7,w.y1,14,w.y2-w.y1);}
 for(const c of P21_OSM.cars){if(c.horiz)add(c.x-50,c.y-22,100,44);else add(c.x-22,c.y-50,44,100);}
 for(const t of P21_OSM.trees)add(t.x-12,t.y-6,24,12);
 for(const t of P21_OSM.tapchans)add(t.x,t.y+t.h*.45,t.w,t.h*.5);
 for(const l of P21_OSM.lamps)add(l.x-5,l.y-5,10,8);
 for(const b of P21_OSM.benches)add(b.x-30,b.y-8,60,14);
 {const p=P21_OSM.pitch;add(p.x,p.y-6,p.w,12);add(p.x-6,p.y,12,p.h);add(p.x+p.w-6,p.y,12,p.h);add(p.x,p.y+p.h-6,p.w/2-40,12);add(p.x+p.w/2+40,p.y+p.h-6,p.w/2-40,12);} // pitch fence, gate in the bottom side
 const s=P21_STOP_POS;add(s.x-60,s.y-10,120,30);
 const grid=new Map(),C=256;
 for(const r of list)for(let gx=Math.floor(r.x/C);gx<=Math.floor((r.x+r.w)/C);gx++)for(let gy=Math.floor(r.y/C);gy<=Math.floor((r.y+r.h)/C);gy++){const k=gx+','+gy;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(r);}
 return {grid,C};
})();
function p21StreetBlocked(x,fy){
 if(x<P21_YARD.x0+20||x>P21_YARD.x1-20||fy<P21_YARD.y0+20||fy>P21_YARD.y1-20)return true;
 if(x>P21_GATE_APRON.x&&x<P21_GATE_APRON.x+P21_GATE_APRON.w&&fy>P21_GATE_APRON.y&&fy<P21_GATE_APRON.y+P21_GATE_APRON.h)return false;
 const cell=P21_SOLID.grid.get(Math.floor(x/P21_SOLID.C)+','+Math.floor(fy/P21_SOLID.C));
 if(cell)for(const r of cell)if(x>r.x&&x<r.x+r.w&&fy>r.y&&fy<r.y+r.h)return true;
 return false;
}
// The park pond can be swum in (Nikita swims like in the Chapter 1 lake of Part 1).
function p21InWater(x,fy){const pb=P21_POND_BOX;return x>pb.x0&&x<pb.x1&&fy>pb.y0&&fy<pb.y1&&p21InPoly(x,fy,P21_OSM.pond);}
const P21_POND_BOX=(()=>{const xs=P21_OSM.pond.map(p=>p[0]),ys=P21_OSM.pond.map(p=>p[1]);return {x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)};})();
function p21InPoly(x,y,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;}return inside;}

// ---------- drawing ----------
const p21WallCap=(()=>{const c=document.createElement('canvas');c.width=64;c.height=18;let ready=false;
 return ()=>{const im=P21_MH.walls3_1||P21_MH.wall_plain;if(!ready&&p2ImgOk(im)){const g=c.getContext('2d');g.drawImage(im,0,0,im.naturalWidth*.16,im.naturalHeight*.28,0,0,64,18);ready=true;}return ready?ctx.createPattern(c,'repeat'):'#b88a5f';};})();
function p21Visible(x,y,m=300){const c=p21.cam;return Math.abs(x-c.x)<W/2+m&&Math.abs(y-c.y)<H/2+m;}
function p21StreetGround(){
 const c=p21.cam;
 textureRect('grass_tile',c.x-W/2-20,c.y-H/2-20,W+40,H+40,'#4f7d3a');
 for(const w of P21_OSM.woods){if(!w.some(p=>p21Visible(p[0],p[1],1500)))continue;texturePolygon('grass_wild',w,'#4a7a3c');}
 // the park pond with a stone shore
 if(P21_OSM.pond.some(p=>p21Visible(p[0],p[1],900))){const pd=P21_OSM.pond;ctx.save();ctx.beginPath();pd.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.lineWidth=22;ctx.strokeStyle=getWorldPattern('cobble_tile')||'#8a8a80';ctx.stroke();ctx.restore();texturePolygon('lake_water',pd,'#3d7fa0');}
 ctx.lineJoin='round';
 const asphalt=getWorldPattern('asphalt_tile')||'#3b3f44',path=getWorldPattern('path_tile')||'#b59a6a',pave=getWorldPattern('town_pavement_tile')||'#9a958a';
 const vis=a=>p21Visible(a[0],a[1],1300)||p21Visible(a[2],a[3],1300);
 ctx.lineCap='round';for(const r of P21_OSM.road){if(!vis(r))continue;ctx.strokeStyle=pave;ctx.lineWidth=(r[4]+70)*2;ctx.beginPath();ctx.moveTo(r[0],r[1]);ctx.lineTo(r[2],r[3]);ctx.stroke();}
 for(const r of P21_OSM.road){if(!vis(r))continue;ctx.strokeStyle=asphalt;ctx.lineWidth=r[4]*2;ctx.beginPath();ctx.moveTo(r[0],r[1]);ctx.lineTo(r[2],r[3]);ctx.stroke();}
 ctx.setLineDash([40,50]);ctx.strokeStyle='#e9e3c8';ctx.lineWidth=5;for(const r of P21_OSM.road){if(!vis(r))continue;ctx.beginPath();ctx.moveTo(r[0],r[1]);ctx.lineTo(r[2],r[3]);ctx.stroke();}ctx.setLineDash([]);
 for(const l of P21_OSM.lanes){if(!vis(l))continue;ctx.strokeStyle=l[5]?path:asphalt;ctx.lineWidth=l[4]*2;ctx.lineCap=l[5]?'round':'square';ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.lineTo(l[2],l[3]);ctx.stroke();}
 ctx.lineCap='butt';
 p21DrawPitchGround();
 for(const f of P21_OSM.flowers){if(!p21Visible(f.x,f.y,80))continue;const im=f.k.startsWith('veg_')?P21_MH[f.k]:worldImgs[f.k];if(p2ImgOk(im)){const w=f.k.startsWith('veg_')?im.naturalWidth:30,h=w*im.naturalHeight/im.naturalWidth;ctx.drawImage(im,f.x-w/2,f.y-h,w,h);}}
 for(const p of P21_OSM.plazas)if(p21Visible(p.x,p.y,200))textureEllipse('town_pavement_tile',p.x,p.y,p.r,p.r*.8,'#9a958a');
 for(const g of P21_OSM.grass){if(!p21Visible(g.x,g.y,100))continue;const im=P21_MH[g.k];if(p2ImgOk(im))ctx.drawImage(im,g.x-im.naturalWidth/2,g.y-im.naturalHeight,im.naturalWidth,im.naturalHeight);}
 ctx.fillStyle=p21WallCap();
 for(const w of P21_OSM.walls){if(w.front||!p21Visible(w.x1,w.y1,1300)&&!p21Visible(w.x2,w.y2,1300))continue;if(w.horiz)ctx.fillRect(w.x1,w.y1-6,w.x2-w.x1,14);else ctx.fillRect(w.x1-7,w.y1,14,w.y2-w.y1);}
}
// Mini football pitch: artificial turf with white lines, a green mesh fence on posts (drawn as layers).
function p21DrawPitchGround(){const p=P21_OSM.pitch;if(!p21Visible(p.x+p.w/2,p.y+p.h/2,500))return;textureRect('town_pavement_tile',p.x-30,p.y-30,p.w+60,p.h+60,'#8a857a');textureRect('grass_tile',p.x,p.y,p.w,p.h,'#3f8f3a');ctx.fillStyle='rgba(60,190,70,.35)';ctx.fillRect(p.x,p.y,p.w,p.h);
 ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.strokeRect(p.x+12,p.y+12,p.w-24,p.h-24);ctx.beginPath();ctx.moveTo(p.x+p.w/2,p.y+12);ctx.lineTo(p.x+p.w/2,p.y+p.h-12);ctx.stroke();ctx.beginPath();ctx.arc(p.x+p.w/2,p.y+p.h/2,34,0,Math.PI*2);ctx.stroke();ctx.strokeRect(p.x+12,p.y+p.h/2-45,40,90);ctx.strokeRect(p.x+p.w-52,p.y+p.h/2-45,40,90);}
function p21DrawPitchFence(side){const p=P21_OSM.pitch,h=46;ctx.strokeStyle='rgba(30,90,50,.75)';ctx.lineWidth=1;
 const seg=(x1,y1,x2,y2)=>{const n=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/12));for(let i=0;i<=n;i++){const x=x1+(x2-x1)*i/n,y=y1+(y2-y1)*i/n;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-h);ctx.stroke();}ctx.beginPath();for(let k=0;k<=h;k+=12){ctx.moveTo(x1,y1-k);ctx.lineTo(x2,y2-k);}ctx.stroke();ctx.fillStyle='#1e5a32';for(let i=0;i<=Math.round(Math.hypot(x2-x1,y2-y1)/60);i++){const t=i/Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/60));ctx.fillRect(x1+(x2-x1)*t-2,y1+(y2-y1)*t-h-4,4,h+4);}};
 if(side==='back'){seg(p.x,p.y,p.x+p.w,p.y);seg(p.x,p.y,p.x,p.y+p.h);seg(p.x+p.w,p.y,p.x+p.w,p.y+p.h);}else{seg(p.x,p.y+p.h,p.x+p.w/2-40,p.y+p.h);seg(p.x+p.w/2+40,p.y+p.h,p.x+p.w,p.y+p.h);}}
function p21DrawHouseSprite(h){
 if(h.n.startsWith('block')){p21Img(chapter2Imgs[h.n==='block_warm'?'soviet_panel_tall_warm':'soviet_panel_tall_blue'],h.x,h.y,h.w,h.h);return;}
 p21Img(P21_MH[h.n],h.x,h.y,h.w,h.h);
}
// Drawn width of each tree kind (the sprite keeps its proportions); the trunk base stands on (x,y).
const P21_TREE_W={chinar:175,apricot:140,mulberry:170,walnut:180,quince:130,cherry:100,pomegranate:90,poplar:70,willow:160};
function p21DrawTree(t){
 if(t.k==='cypress'){const r=P2_PROPS.cypress,w=r[2]*t.s*1.6,h=r[3]*t.s*1.6;p2Prop('cypress',t.x-w/2,t.y-h,w,h);return;}
 if(t.k==='world'){const im=worldImgs['tree_'+t.v];if(p2ImgOk(im)){const w=108*t.s,h=122*t.s;ctx.drawImage(im,t.x-w/2,t.y-h+14*t.s,w,h);}return;}
 const im=P21_MH[t.k];if(!p2ImgOk(im))return;const w=(P21_TREE_W[t.k]||140)*t.s,h=w*im.naturalHeight/im.naturalWidth;
 ctx.drawImage(im,t.x-w/2,t.y-h*(t.k==='chinar'?.72:.96),w,h);
}
function p21DrawFrontWall(w){
 const im=P21_MH[w.kind];if(!p2ImgOk(im))return;const h=58,tw=im.naturalWidth*h/im.naturalHeight;
 ctx.save();ctx.beginPath();ctx.rect(w.x1,w.y1-h-4,w.x2-w.x1,h+8);ctx.clip();
 for(let x=w.x1;x<w.x2;x+=tw)ctx.drawImage(im,x,w.y1-h+4,tw,h);ctx.restore();
}
function p21DrawCar(c){const im=P21_MH[c.k];if(!p2ImgOk(im))return;ctx.save();ctx.translate(c.x,c.y);if(c.horiz)ctx.rotate(Math.PI/2);ctx.drawImage(im,-24,-50,48,100);ctx.restore();}
// Adds the street's depth-sorted layers to L.
function p21StreetLayers(L){
 const O=P21_OSM;
 for(const h of O.houses)if(p21Visible(h.x+h.w/2,h.y+h.h/2,400))L.push({y:h.y+h.h,draw:()=>p21DrawHouseSprite(h)});
 for(const w of O.walls)if(w.front&&(p21Visible(w.x1,w.y1,700)||p21Visible(w.x2,w.y2,700)))L.push({y:w.y1,draw:()=>p21DrawFrontWall(w)});
 for(const g of O.gates)if(p21Visible(g.x,g.y,300))L.push({y:g.y+1,draw:()=>{const im=P21_MH[g.k];if(p2ImgOk(im)){const h=150*im.naturalHeight/im.naturalWidth;ctx.drawImage(im,g.x,g.y+2-h,150,h);}}});
 for(const v of O.ivy)if(p21Visible(v.x,v.y,200))L.push({y:v.y+.5,draw:()=>{const im=P21_MH[v.k];if(p2ImgOk(im))ctx.drawImage(im,v.x,v.y-60,im.naturalWidth*1.1,im.naturalHeight*1.1);}});
 for(const p of O.pipes)if(p21Visible(p.x,p.y,500))L.push({y:p.y+2,draw:()=>{const im=P21_MH.gaspipe;if(p2ImgOk(im))ctx.drawImage(im,p.x,p.y-52,420,74);}});
 for(const t of O.trees)if(p21Visible(t.x,t.y,300))L.push({y:t.y,draw:()=>p21DrawTree(t)});
 for(const r of O.trellis)if(p21Visible(r.x,r.y,300))L.push({y:r.y+r.h,draw:()=>p21Img(P21_MH.trellis,r.x,r.y,r.w,r.h)});
 for(const t of O.tapchans)if(p21Visible(t.x,t.y,300))L.push({y:t.y+t.h,draw:()=>p21Img(P21_MH.tapchan,t.x,t.y,t.w,t.h)});
 for(const c of O.cars)if(p21Visible(c.x,c.y,200))L.push({y:c.y+(c.horiz?22:50),draw:()=>p21DrawCar(c)});
 for(const b of O.benches)if(p21Visible(b.x,b.y,200))L.push({y:b.y+6,draw:()=>p21Img(worldImgs.town_bench||worldImgs.bench,b.x-32,b.y-30,64,38)});
 for(const l of O.lamps)if(p21Visible(l.x,l.y,200))L.push({y:l.y,draw:()=>p21Img(worldImgs.lamp,l.x-24,l.y-92,48,96)});
 {const p=P21_OSM.pitch;if(p21Visible(p.x+p.w/2,p.y+p.h/2,500)){L.push({y:p.y,draw:()=>p21DrawPitchFence('back')});L.push({y:p.y+p.h,draw:()=>p21DrawPitchFence('front')});}}
 const s=P21_STOP_POS;L.push({y:s.y+20,draw:()=>p21Img(worldImgs.busstop,s.x-75,s.y-80,150,100)});
}
function p21StreetLights(sc){return P21_OSM.lamps.filter(l=>p21Visible(l.x,l.y,200)).map(l=>({...sc(l.x,l.y-4),r:170,a:.8}));}
function p21DrawBusOnRoad(){
 if(!p21.bus)return;const r=P21_ROAD_INFO,s=P21_OSM.stop,d=p21.bus.d;
 ctx.save();ctx.translate(s[0]+r.dx*d+r.nx*r.hw*.45,s[1]+r.dy*d+r.ny*r.hw*.45);ctx.rotate(r.angle);drawBus(0,0,.62);ctx.restore();
}
function p21StreetMap(){
 return {x0:P21_YARD.x0,y0:P21_YARD.y0,w:P21_YARD.x1-P21_YARD.x0,h:P21_YARD.y1-P21_YARD.y0,
  lines:[...P21_OSM.road.map(r=>({x1:r[0],y1:r[1],x2:r[2],y2:r[3],w:r[4]*2,c:'#5b5f66'})),...P21_OSM.lanes.map(l=>({x1:l[0],y1:l[1],x2:l[2],y2:l[3],w:l[4]*2,c:l[5]?'#c9b48a':'#6e7279'}))],
  polys:[{p:P21_OSM.pond,c:'#3d7fa0'}],
  rects:P21_OSM.houses.map(h=>({x:h.x,y:h.y+h.h*.4,w:h.w,h:h.h*.6,c:h.n.startsWith('block')?'#d9b48a':'#c98a6a'}))};
}
