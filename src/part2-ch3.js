// Part 2 · Chapter 3 «Майами» (prefix p23). Story: Claude's draft from the author's ideas (docs/PART2_STORY_DRAFT.md),
// dialogue drafts: chapters/part2/ch3-dialogues.js. Sprites by the author: assets/part2/miami/, heroes and locals in
// assets/part2/characters/ (*_summer_*, local_*). Map plan: docs/CH3_MIAMI_PROMPTS.md.
// Stages: plane → port (meet Nikita on the pier) → town (hotel, tavern, passport, viewpoint at sunset, the second Nikita
// in the crowd) → night (as Nikita: the voice, folded clothes, Nagrada; the stare like in Zoolander) → end.
// In town Tab switches Sergey ↔ Nikita. Side quests: fishing, watermelon for Joni, the lighthouse, a swim.
// Feet are at y+35 (P21_FEET), as in the rest of Part 2.
'use strict';
const P23_D=window.PART2_CH3_DIALOGUES||{};
function p23Say(key,cb){beginDialogueQueue(parseDialogueText(P23_D[key]||'Система: Диалог пока не добавлен.'),cb||(()=>{}));}
let p23=null;
const P23_STAGE_NAMES={plane:'Самолёт',port:'Причал',town:'Майами',inn:'Вечер в отеле',sf:'Отчимы',dream:'Закулисье',night:'Ночь у моря',end:'Конец главы'};
const P23_W=4600,P23_H=2900;
// the shore line (feet): a stone quay in the west, then the sand curves down to the beach; the islet in the sea
const P23_ISLE={x:3560,y:2640,rx:250,ry:118};
function p23Shore(x){if(x<2150)return 1962;const k=Math.min(1,(x-2150)/300);return 1966+116*k*k*(3-2*k);}
function p23OnIsle(x,fy,m=0){return ((x-P23_ISLE.x)/(P23_ISLE.rx+m))**2+((fy-P23_ISLE.y)/(P23_ISLE.ry+m))**2<1;}
// ---------- sprites ----------
const P23_IMG={};
for(const n of ['agave','boat','bougainvillea','cafe_table','chapel','geraniums','grass_tile','hotel','house1_a','house1_b','house1_c','house2_b','lamp','lavender','lemon_pot','lighthouse','olive','palm','pavement_tile','pier','rocks','sand_tile','sea_tile','stairs','stall','taverna','umbrella','wall','windmill','yacht']){
 const im=new Image();im.src='assets/part2/miami/miami_'+n+'.png';P23_IMG[n]=im;}
for(const id of ['nagrada','nagrada_dark','sergey_summer','nikita_summer','joni_summer','local_waiter','local_granny','local_seller','local_fisher'])if(!P2_SHEETS[id]){P2_SHEETS[id]={files:id};
 for(const v of ['front','back','left','right']){const im=new Image();im.src='assets/part2/characters/'+id+'_'+v+'.png';P2_IMG[id+'_'+v]=im;}}
const P23_PAT={};
function p23Pat(name,size){const k=name+size;if(P23_PAT[k])return P23_PAT[k];const im=P23_IMG[name]||worldImgs[name];if(!p2ImgOk(im))return null;
 const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,size,size);return P23_PAT[k]=ctx.createPattern(c,'repeat');}
function p23Fill(name,size,x,y,w,h,fb){ctx.fillStyle=p23Pat(name,size)||fb;ctx.fillRect(x,y,w,h);}
function p23Size(n,s){const im=P23_IMG[n]||worldImgs[n];return p2ImgOk(im)?{im,w:im.naturalWidth*s,h:im.naturalHeight*s}:null;}
function p23Spr(n,x,base,s,o={}){const d=p23Size(n,s);if(!d)return;ctx.save();if(o.a!==undefined)ctx.globalAlpha=o.a;
 if(o.flip){ctx.translate(x,0);ctx.scale(-1,1);ctx.drawImage(d.im,-d.w/2,base-d.h,d.w,d.h);}else ctx.drawImage(d.im,x-d.w/2,base-d.h,d.w,d.h);ctx.restore();}

// ---------- the map ----------
// Terraces: promenade (feet 1650..1960), terrace 1 (1150..1650), terrace 2 (700..1100), top with the chapel (160..650).
// Retaining walls between them with stairs in the gaps. West: olive grove, east: a hill with the viewpoint, the beach and the lighthouse.
const P23_WALLS=[{y:1650,x0:600,x1:2300,gaps:[[880,1040],[1640,1800]]},{y:1100,x0:600,x1:2300,gaps:[[1200,1360],[1880,2040]]},{y:650,x0:600,x1:2300,gaps:[[1220,1380]]},
 {y:380,x0:2420,x1:2820,gaps:[]},
 // the east quarter
 {y:1100,x0:3240,x1:4360,gaps:[[3700,3860]]},{y:640,x0:3240,x1:4360,gaps:[[3480,3640],[4040,4200]]}];
// n sprite, x center, y base (feet line), s scale, k: b building (d = depth of the footprint), t tree (r), r rect [x0,y0,x1,y1] in feet coords
const P23_OBJS=(()=>{const o=[],add=(n,x,y,s,k,extra={})=>o.push({n,x,y,s,k,...extra});
 // buildings
 add('taverna',330,1880,.55,'b');add('hotel',1300,1560,.6,'b',{d:.33});add('house1_a',760,1540,.5,'b');add('house1_b',1560,1520,.5,'b');add('house1_c',2050,1560,.5,'b');
 add('house2_b',800,1040,.55,'b');add('house1_a',1650,1030,.5,'b',{flip:true});add('house1_c',2140,1050,.5,'b',{flip:true});
 add('chapel',1300,560,.55,'b');add('windmill',760,520,.55,'b',{d:.3});add('windmill',990,600,.48,'b',{d:.3});add('lighthouse',2860,1860,.6,'b',{d:.3});
 // promenade
 add('stall',1150,1800,.5,'r',{r:[1060,1735,1240,1800]});add('stall',1450,1800,.5,'r',{r:[1360,1735,1540,1800]});
 for(const x of [700,1100,1300,1600,1900,2120])add('lamp',x,1700,.3,'t',{r:8,lamp:true});
 for(const x of [180,1700,2000])add('palm',x,1945,.5,'t',{r:14});
 add('cafe_table',560,1900,.3,'t',{r:30});add('cafe_table',700,1925,.3,'t',{r:30});add('geraniums',470,1915,.2);add('lemon_pot',200,1905,.22,'t',{r:14});
 // town details
 for(const [x,y] of [[1190,1590],[1410,1590],[2170,1580],[930,1065],[1760,1060]])add('lemon_pot',x,y,.2,'t',{r:13});
 for(const [x,y] of [[650,1570],[1450,1560],[1700,1560],[2250,1580],[700,1075],[2260,1090],[1180,600],[1420,600]])add('geraniums',x,y,.18);
 for(const [x,y] of [[720,1655],[2220,1105],[1540,655],[620,1105],[1080,1655]])add('bougainvillea',x,y,.33);
 for(const [x,y] of [[1100,1200],[1820,1240],[1450,760],[1950,760],[2200,300],[1700,330],[880,320],[600,250]])add('lavender',x,y,.2,'t',{r:16});
 // olive grove (west) and the east hill
 let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let y=260;y<1600;y+=190)for(let x=90;x<560;x+=170){const X=x+r()*60,Y=y+r()*60;if(Y>1500&&X>420)continue;add('olive',X,Y,.42+r()*.12,'t',{r:18,flip:r()<.5});}
 for(let i=0;i<12;i++)add(r()<.5?'agave':'lavender',2360+r()*600,450+r()*950,.2+r()*.06,'t',{r:16});
 for(let i=0;i<14;i++){const x=60+r()*520,y=300+r()*1250;add(r()<.5?'lavender':'agave',x,y,.18,'t',{r:14});}
 for(const [x,y] of [[2420,1560],[2700,1520],[2960,1640],[2400,700],[2900,900]])add('palm',x,y,.5,'t',{r:14});
 // viewpoint on the hill
 for(const x of [2450,2790])add('lamp',x,470,.3,'t',{r:8,lamp:true});add('geraniums',2520,470,.18);add('geraniums',2720,470,.18);add('lemon_pot',2470,410,.2,'t',{r:12});add('lemon_pot',2770,410,.2,'t',{r:12});
 // beach
 for(const [x,y,f] of [[2360,1770],[2560,1880],[2780,1740],[2460,1990,1]])add('umbrella',x,y,.35,'t',{r:18,flip:!!f});
 // the east quarter: two streets, gardens, a chapel, windmills on the ridge
 add('house1_a',3345,1000,.42,'b');add('house1_c',3790,1000,.46,'b');add('house2_b',4290,1000,.5,'b',{flip:true});
 add('chapel',3350,535,.5,'b');add('house1_b',3840,535,.5,'b',{flip:true});add('house1_a',4300,535,.42,'b',{flip:true});add('windmill',4480,470,.5,'b',{d:.3});add('windmill',3080,560,.46,'b',{d:.3});
 for(const [x,y] of [[3270,1210],[3560,1210],[3980,1210],[4330,1210],[3300,655],[3700,655],[4340,655],[3480,1700],[3960,1700],[4380,1700]])add('lamp',x,y,.3,'t',{r:8,lamp:true});
 for(const [x,y] of [[3460,1010],[3660,1010],[4160,1010],[3560,1390],[4020,1400],[3700,530],[4170,540]])add('lemon_pot',x,y,.2,'t',{r:13});
 for(const [x,y] of [[3270,1110],[3950,1108],[4340,648],[3690,646]])add('bougainvillea',x,y,.33);
 for(const [x,y] of [[3420,1012],[3880,1012],[4210,1012],[3440,545],[3930,545]])add('geraniums',x,y,.18);
 for(let y=1380;y<1500;y+=100)for(let x=3130;x<4500;x+=210)add('olive',x+r()*70,y+r()*40,.4+r()*.1,'t',{r:18,flip:r()<.5});
 for(const [x,y] of [[3120,800],[3180,1180],[4480,760],[4500,1180],[4420,1330]])add('olive',x,y,.46,'t',{r:18});
 // the long beach: a bar, umbrellas, palms
 add('stall',3560,1730,.5,'r',{r:[3470,1665,3650,1730]});add('stall',3790,1730,.5,'r',{r:[3700,1665,3880,1730]});add('cafe_table',3530,1810,.3,'t',{r:30});add('cafe_table',3680,1825,.3,'t',{r:30});add('cafe_table',3830,1805,.3,'t',{r:30});
 for(const [x,y,f] of [[3050,1900],[3230,1790,1],[3330,1960],[4010,1940,1],[4170,1800],[4330,1980],[4480,1850,1]])add('umbrella',x,y,.35,'t',{r:18,flip:!!f});
 for(const [x,y] of [[3130,1610],[3420,1640],[3940,1620],[4250,1640],[4530,1620]])add('palm',x,y,.5,'t',{r:14});
 add('boat',4180,2040,.35,'r',{r:[4150,2004,4212,2036]});
 // the islet
 add('palm',3480,2600,.5,'t',{r:14});add('palm',3665,2632,.42,'t',{r:14,flip:true});add('rocks',3720,2700,.28,'r',{r:[3670,2676,3772,2700]});add('agave',3400,2655,.18,'t',{r:12});
 // sea
 add('rocks',4420,2230,.45,'r',{r:[4340,2180,4505,2230]});add('rocks',420,2560,.42,'r',{r:[345,2512,498,2560]});add('rocks',1700,2720,.45,'r',{r:[1618,2670,1782,2720]});add('rocks',3080,2560,.32,'r',{r:[3022,2524,3140,2560]});
 add('yacht',2560,2790,.6);add('yacht',4240,2680,.62);add('boat',2960,2330,.35);add('boat',3870,2380,.33,null,{flip:true});add('boat',180,2330,.33);
 add('rocks',2770,2140,.45,'r',{r:[2690,2090,2860,2140]});add('rocks',2980,2010,.35,'r',{r:[2920,1975,3000,2010]});add('rocks',2240,2330,.4,'r',{r:[2168,2284,2312,2330]});
 add('yacht',1150,2290,.62);add('boat',820,2150,.35);add('boat',1480,2160,.35,null,{flip:true});add('boat',420,2130,.33);add('yacht',1850,2330,.55);
 return o;})();
const P23_PIER={x0:600,x1:1400,y0:1960,y1:2035};
// paved streets and lanes [x0,y0,x1,y1]; everything else on the hill is grass with gardens
const P23_PATHS=[[0,1650,2150,1962],[600,1530,2300,1650],[600,1015,2300,1100],[640,470,2300,650],
 [880,1100,1040,1530],[1200,1100,1360,1530],[1880,1100,2040,1530],[1220,650,1380,1015],[2300,500,2440,650],[2400,370,2840,500],
 [1060,1000,1250,1015],[2440,560,2520,1480,'d'],
 [2520,1225,3240,1300,'d'],[3240,1225,4360,1320],[3240,1015,4360,1100],[3700,1100,3860,1225],[3240,555,4360,640],[3480,640,3640,1015],[4040,640,4200,1015],[3740,1320,3820,1660,'d']];
function p23OnPath(x,y,m=0){for(const p of P23_PATHS)if(x>p[0]-m&&x<p[2]+m&&y>p[1]-m&&y<p[3]+m)return true;return false;}
// keep the random bushes of the grove and the east hill off the streets and away from the olive trunks
for(let i=P23_OBJS.length-1;i>=0;i--){const o=P23_OBJS[i];if((o.n==='agave'||o.n==='lavender')&&(p23OnPath(o.x,o.y,30)||P23_OBJS.some(q=>q.n==='olive'&&Math.hypot(q.x-o.x,q.y-o.y)<45)))P23_OBJS.splice(i,1);}
function p23OnSand(x,y){return x>2150&&y>1480+Math.sin(x*.012)*30;}
// gardens: flowers and grass (flat), bushes and trees (solid) — built once the sprites are loaded
let P23_DECOR=null;
function p23Decor(){
 if(P23_DECOR)return P23_DECOR;if(!P23_OBJS.every(o=>p2ImgOk(P23_IMG[o.n]||worldImgs[o.n])))return [];
 const d=[];let s=31;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const rects=P23_OBJS.filter(o=>o.k==='b').map(o=>{const z=p23Size(o.n,o.s);return [o.x-z.w/2-20,o.y-z.h-10,o.x+z.w/2+20,o.y+30];});
 const free=(x,y,m)=>{if(y<180||y>1940||x<30||x>P23_W-30)return false;if(p23OnPath(x,y,m)||p23OnSand(x,y+40))return false;if(rects.some(q=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3]))return false;
  if(P23_WALLS.some(w=>x>w.x0-20&&x<w.x1+20&&Math.abs(y-w.y)<m+30))return false;if(Object.values(P23_SPOTS).some(p=>Math.hypot(x-p.x,y-p.y)<90))return false;
  if(P23_OBJS.concat(d).some(o=>!o.flat&&Math.hypot(x-o.x,y-o.y)<(o.k==='t'||o.k==='r'?70:30)))return false;return true;};
 const big=['olive','lemon_pot','lavender','agave','shrub','lavender','agave','shrub'];
 for(let i=0;i<2400&&d.filter(o=>!o.flat).length<115;i++){const x=40+r()*(P23_W-80),y=200+r()*1720,n=big[Math.floor(r()*big.length)];
  if(n==='olive'&&(x<600||x>2300))continue;if(!free(x,y,40))continue;
  d.push({n,x,y,s:n==='olive'?.38+r()*.1:n==='shrub'?.75:.18+r()*.05,k:'t',r:n==='olive'?18:15,flip:r()<.5});}
 const flat=['wildflower_1','wildflower_2','wildflower_3','grass_tuft','grass_tuft','grass_tuft','sunflower'];
 for(let i=0;i<5600&&d.filter(o=>o.flat).length<700;i++){const x=20+r()*(P23_W-40),y=180+r()*1760;if(p23OnPath(x,y,12)||p23OnSand(x,y+20)||rects.some(q=>x>q[0]+20&&x<q[2]-20&&y>q[1]+20&&y<q[3]-30))continue;
  d.push({n:flat[Math.floor(r()*flat.length)],x,y,s:.7+r()*.4,flat:true});}
 return P23_DECOR=d;
}
const P23_SPOTS={hotel:{x:1300,y:1580},tavern:{x:420,y:1905},passport:{x:800,y:1070},view:{x:2620,y:420},lighthouse:{x:2860,y:1885},
 fisher:{x:680,y:2010},seller:{x:1150,y:1830},nikitaPier:{x:1340,y:2000},clothes:{x:2520,y:2045},start:{x:150,y:1800},isle:{x:3565,y:2655}};
const P23_SHELLS=[[2950,1990],[3180,2050],[3440,1900],[3720,2045],[4080,2055],[4440,2050]];
function p23Solids(){
 if(P23_SOLIDS)return P23_SOLIDS;const rects=[],circles=[],ready=!!P23_DECOR;
 for(const o of P23_OBJS.concat(p23Decor())){
  if(o.k==='b'){const d=p23Size(o.n,o.s);const w=d?d.w:240,h=d?d.h:260,dd=o.d||.4;rects.push([o.x-w*.42,o.y-h*dd,o.x+w*.42,o.y-4]);}
  else if(o.k==='r')rects.push(o.r);else if(o.n==='yacht'||o.n==='boat'){const d=p23Size(o.n,o.s),w=d?d.w:80;rects.push([o.x-w*.4,o.y-46,o.x+w*.4,o.y-4]);}else if(o.k==='t')circles.push([o.x,o.y,o.r||14]);}
 const S={rects,circles};if(ready)P23_SOLIDS=S;return S;
}
let P23_SOLIDS=null;
function p23InSea(x,fy){return fy>p23Shore(x)&&!(x>P23_PIER.x0&&x<P23_PIER.x1&&fy<P23_PIER.y1)&&!p23OnIsle(x,fy);}
function p23Blocked(x,y){
 const fy=y+P21_FEET;
 if(x<30||x>P23_W-30||fy<160||fy>P23_H-20)return true;
 if(p23.stage==='sf'&&p23InSea(x,fy))return true; // no swimming away from the stepfathers; at other times the whole sea is open
 for(const w of P23_WALLS)if(x>w.x0&&x<w.x1&&fy>w.y-28&&fy<w.y+6&&!w.gaps.some(g=>x>g[0]&&x<g[1]))return true;
 const S=p23Solids();
 for(const r of S.rects)if(x>r[0]&&x<r[2]&&fy>r[1]&&fy<r[3])return true;
 for(const c of S.circles)if(Math.hypot(x-c[0],(fy-c[1])*1.4)<c[2])return true;
 for(const n of p23Npcs())if(n.solid&&Math.hypot(x-n.x,fy-n.y-P21_FEET)<16)return true;
 return false;
}

// ---------- heroes and people ----------
function p23Hero(key,name,x,y,dir='down'){return {key,name,x,y,dir,visible:true,moving:false,walkPhase:0};}
function p23Lead(){return p23.h[p23.lead];}
function p23DrawHero(a,o={}){
 if(!a.visible)return;const sheet=a.key==='nagrada'?'nagrada':a.key+'_summer',view=p22View(a.dir);
 if(!p2ImgOk(P2_IMG[sheet+'_'+view])){drawActor(a.key==='joni'?'abdu':a.key,a);return;}
 const swim=p23InSea(a.x,a.y+P21_FEET);
 if(swim){ctx.save();ctx.beginPath();ctx.rect(a.x-60,a.y-120,120,140);ctx.clip();}
 const h=a.key==='joni'?147:84;
 ctx.save();if(o.alpha!==undefined)ctx.globalAlpha=o.alpha;p2DrawChar(sheet,swim?{...a,y:a.y+30}:a,{h,filter:o.filter});ctx.restore();
 if(swim){ctx.restore();ctx.strokeStyle='rgba(230,255,255,.7)';ctx.lineWidth=2;for(let i=0;i<2;i++){const k=(elapsed*1.2+i*.5)%1;ctx.globalAlpha=1-k;ctx.beginPath();ctx.ellipse(a.x,a.y+22,14+k*18,5+k*5,0,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=1;}
 drawName(a.x,a.y+38-h-(swim?-26:6),o.name||a.name);
}
// locals: {sheet,name,x,y(feet),dir}
function p23Npcs(){
 if(!p23)return [];const L=[];
 if(p23.stage==='town'||p23.stage==='port'){
  L.push({sheet:'local_granny',name:'ХОЗЯЙКА ОТЕЛЯ',x:1230,y:1592,dir:'down',solid:true},{sheet:'local_waiter',name:'ОФИЦИАНТ',x:450,y:1905,dir:'left',solid:true},
   {sheet:'local_seller',name:'ПРОДАВЕЦ',x:1150,y:1830,dir:'down',solid:true},{sheet:'local_fisher',name:'РЫБАК',x:650,y:2010,dir:'down',solid:true});
 }
 if(p23.stage==='inn')L.push({sheet:'local_waiter',name:'ОФИЦИАНТ',x:450,y:1905,dir:'left',solid:true},{sheet:'local_seller',name:'ПРОДАВЕЦ',x:1150,y:1830,dir:'down',solid:true});
 if(p23.stage==='inn'||p23.stage==='sf')L.push({sheet:'local_fisher',name:'РЫБАК',x:650,y:2010,dir:'down',solid:true});
 return L;
}
function p23DrawNpc(n){const a={x:n.x,y:n.y-P21_FEET,dir:n.dir,moving:false};p2DrawChar(n.sheet,a,{h:82});drawName(n.x,n.y-P21_FEET-48,n.name);}
// tourists walking along the promenade (townsfolk sprites from Part 1)
const P23_TOURISTS=(()=>{const t=[[3300,1062,500],[3900,1275,380],[3050,1960,260],[3500,1860,320],[4000,1880,360],[3320,600,420],[3950,2020,300]].map(([x0,y,span],i)=>({look:TOWNSFOLK_LOOKS[(i*3+1)%TOWNSFOLK_LOOKS.length],x0,y,span,ph:i*1.3,sp:.14+i*.02}));let s=17;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<9;i++)t.push({look:TOWNSFOLK_LOOKS[i%TOWNSFOLK_LOOKS.length],x0:500+r()*1500,y:1700+r()*220,span:120+r()*300,ph:r()*6,sp:.15+r()*.2});return t;})();
function p23TouristPos(t){const k=Math.sin(elapsed*t.sp+t.ph);return {x:t.x0+k*t.span,dir:Math.cos(elapsed*t.sp+t.ph)>0?'right':'left'};}

// ---------- start / stages ----------
function p23Start(data){
 p23Stop();
 p23={stage:'plane',step:'',scene:'plane',h:{},lead:'sergey',party:[],trail:[],timers:[],t:0,cam:{x:0,y:0,z:1},cut:null,fish:null,
  side:{fish:0,melon:'',light:false,swim:false,isle:false,shells:[]},gulls:[],petals:[],nag:null,sun:0,tav:null};
 const st=data&&P23_STAGE_NAMES[data.stage]&&data.stage!=='end'?data.stage:'plane';
 if(data&&data.side)Object.assign(p23.side,data.side);
 p23Enter(st,data&&data.step);p2FadeIn(1.6,st==='plane'?'МАЙАМИ':'');
 for(let i=0;i<7;i++)p23.gulls.push({x:Math.random()*P23_W,y:1600+Math.random()*700,vx:40+Math.random()*50,ph:Math.random()*6,alt:60+Math.random()*80});
}
function p23Stop(){if(p23&&p23.tav){try{p23.tav.pause();}catch(e){}p23.tav=null;}if(p23)p23.timers=[];}
function p23After(fn,ms){p23.timers.push({t:ms/1000,fn});}
function p23Timers(dt){for(const t of p23.timers.slice()){t.t-=dt;if(t.t<=0){p23.timers.splice(p23.timers.indexOf(t),1);if(part2Active&&p2.chapter==='ch3')t.fn();}}}
function p23Obj(){p2RefreshObjective();}
function p23Enter(st,step){
 p23.timers=[];p23.stage=st;p23.cut=null;p23.fish=null;p23.trail=[];p2.night=0;
 ({plane:p23EnterPlane,port:p23EnterPort,town:p23EnterTown,inn:p23EnterInn,sf:p23EnterSf,dream:p23EnterDream,night:p23EnterNight})[st](step);
 p2Checkpoint();p23Obj();
}
function p23EnterPlane(){p23.scene='plane';p23.step='talk';p2.character='sergey';$('clock').textContent='10:40 · САМОЛЁТ';
 p23After(()=>p23Say('plane',()=>p2FadeTo(()=>p23Enter('port'),'ПОСАДКА',1.8)),1500);}
function p23EnterPort(){
 p23.scene='map';p23.lead='sergey';p2.character='sergey';const S=P23_SPOTS.start;
 p23.h={sergey:p23Hero('sergey','СЕРГЕЙ',S.x,S.y-P21_FEET,'right'),joni:p23Hero('joni','ДЖОНИ',S.x-50,S.y-P21_FEET+30,'right'),
  nikita:p23Hero('nikita','НИКИТА',P23_SPOTS.nikitaPier.x,P23_SPOTS.nikitaPier.y-P21_FEET,'down')};
 p23.party=['joni'];p23.step='meet';p23.sun=0;p23.cam={x:S.x,y:S.y,z:1};$('clock').textContent='12:30 · МАЙАМИ';
 p23After(()=>p23Say('arrive'),1200);
}
function p23EnterTown(step){
 p23.scene='map';p23.sun=0;$('clock').textContent='13:10 · МАЙАМИ';
 const lead=p23.lead==='nikita'?'nikita':'sergey',S=P23_SPOTS.nikitaPier;
 if(!p23.h.sergey){p23.h={sergey:p23Hero('sergey','СЕРГЕЙ',S.x-60,S.y-P21_FEET),nikita:p23Hero('nikita','НИКИТА',S.x,S.y-P21_FEET),joni:p23Hero('joni','ДЖОНИ',S.x-120,S.y-P21_FEET)};}
 p23.lead=lead;p2.character=lead;p23.party=['sergey','nikita','joni'].filter(k=>k!==lead);
 p23.step=['hotel','tavern','passport','view'].includes(step)?step:'hotel';p23.cam={x:p23Lead().x,y:p23Lead().y,z:1};
}
function p23EnterNight(){
 p23.scene='map';p23.sun=2;p2.night=.62;p23.lead='nikita';p2.character='nikita';$('clock').textContent='01:20 · НОЧЬ';
 const D=P23_SPOTS.fisher;p23.h={nikita:p23Hero('nikita','НИКИТА',D.x+120,D.y-P21_FEET-40,'up')};p23.party=[];p23.step='walk';p23.nag=null;
 p23.cam={x:p23Lead().x,y:p23Lead().y,z:1};
 p23After(()=>p23Say('night',()=>{p23.step='voice';p23After(()=>p23Say('voice',()=>{p23.step='sea';p23Obj();}),1800);}),1200);
}
function p23End(){
 p23.stage='end';p23.step='end';p2WriteSlot('auto');p23Stop();
 if(P2_CHAPTERS.ch4){p2FadeTo(()=>p2Begin({version:2,chapter:'ch4',route:p2.route,playtime:p2.playtime,data:null}),'ГЛАВА 4',1.6);return;}
 const e=$('p2-end');e.querySelector('.eyebrow').textContent='ЧАСТЬ 2 · ГЛАВА 3';e.querySelector('h2').textContent='Майами';
 e.querySelector('.sub').textContent='Никита увидел самого себя. Продолжение следует…';e.style.display='flex';
}
function p23SwitchState(){const town=p23&&(p23.stage==='town'||p23.stage==='inn')&&!p23.cut;return {sergey:{ok:town||p23&&p23.lead==='sergey',why:'сейчас нельзя'},nikita:{ok:town||p23&&p23.lead==='nikita',why:'Никита пока не с вами'},third:{ok:false,why:'скоро'}};}
function p23SwitchTo(id){
 if(!p23.h[id]||p23.lead===id)return;const old=p23.lead;p23.lead=id;p23.party=p23.party.filter(k=>k!==id);p23.party.unshift(old);p23.trail=[];
 const a=p23Lead();p23.cam.x=a.x;p23.cam.y=a.y;p23Obj();
}

// ---------- update ----------
function p23Update(dt){
 p23.t+=dt;p23Timers(dt);p23Ambient(dt);
 if(p23.scene==='plane')return;
 if(p23.cut){p23CutUpdate(dt);return;}
 if(p23.fish){p23FishUpdate(dt);return;}
 if(p23.scene==='dream'){p23dUpdate(dt);return;}
 if(p23.scene==='inn'||p23.stage==='sf'){p23hUpdate(dt);return;}
 const a=p23Lead();
 if(p23InSea(a.x,a.y+P21_FEET)){c5bWalk(a,dt,keys.shift?200:130,p23Blocked);if(!p23.side.swim&&p23.stage==='town'){p23.side.swim=true;showToast('Вода тёплая. Побочное: искупаться ✓',2.2);p23Obj();}}
 else p2Walk(a,dt,p23Blocked);
 p23Follow(dt);p23CamTo(a.x,a.y,dt,1);
 if(p23.stage==='port'&&p23.step==='meet'&&Math.hypot(a.x-p23.h.nikita.x,a.y-p23.h.nikita.y)<100){
  p23.step='talk';p23.h.nikita.dir=a.x<p23.h.nikita.x?'left':'right';
  p23Say('meet',()=>{p23.stage='town';p23.party=['nikita','joni'];p23.step='hotel';p2Checkpoint();p23Obj();});
 }
 if(p23.stage==='night'&&p23.step==='sea'&&Math.hypot(a.x-P23_SPOTS.clothes.x,a.y+P21_FEET-P23_SPOTS.clothes.y)<200&&!p23.seenClothes){p23.seenClothes=true;showToast('Что-то лежит у самой воды',2);}
}
function p23Follow(dt){
 const a=p23Lead(),tr=p23.trail,l=tr[0];
 if(!l||Math.hypot(a.x-l.x,a.y-l.y)>6){tr.unshift({x:a.x,y:a.y});if(tr.length>200)tr.pop();}
 p23.party.forEach((k,i)=>{const f=p23.h[k];if(!f)return;const p=tr[(i+1)*10];if(!p||Math.hypot(f.x-p.x,f.y-p.y)<4){f.moving=false;return;}p21Step(f,p.x,p.y,dt,Math.max(150,Math.hypot(f.x-p.x,f.y-p.y)*3));});
}
function p23CamTo(x,y,dt,z){const c=p23.cam,k=Math.min(1,dt*4);c.z+=(z-c.z)*k;const hw=W/2/c.z,hh=H/2/c.z;
 c.x+=(clamp(x,hw,P23_W-hw)-c.x)*k;c.y+=(clamp(y,hh,P23_H-hh)-c.y)*k;}
function p23Ambient(dt){
 for(const g of p23.gulls){g.x+=g.vx*dt;g.ph+=dt*6;if(g.x>P23_W+100){g.x=-100;g.y=1500+Math.random()*800;}}
 for(const p of p23.petals){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t+=dt;}p23.petals=p23.petals.filter(p=>p.t<6);
 if(p23.scene==='map'&&p23.sun<2&&Math.random()<dt*6){const b=P23_OBJS.filter(o=>o.n==='bougainvillea');const o=b[Math.floor(Math.random()*b.length)];if(o)p23.petals.push({x:o.x+(Math.random()-.5)*100,y:o.y-100,vx:20+Math.random()*30,vy:12+Math.random()*12,t:0,c:Math.random()<.5?'#e0478f':'#f27bb2'});}
 // music from the tavern, louder when close
 if(p23.scene==='map'&&p23.sun<2){
  if(!p23.tav){p23.tav=new Audio('audio/new_pool_music.mp3');p23.tav.loop=true;p23.tav.volume=0;p23.tav.play().catch(()=>{});}
  const a=p23Lead(),d=Math.hypot(a.x-330,a.y-1840);p23.tav.volume=soundMuted||p2Paused?0:Math.max(0,Math.min(1,musicVolume*1.4*(1-d/800)));
 }else if(p23.tav){p23.tav.volume=0;}
}

// ---------- interact ----------
function p23Interact(){
 if(p23.stage==='dream'){p23dInteract();return;}
 if(p23.stage==='inn'||p23.stage==='sf'){p23hInteract();return;}
 if(p23.scene!=='map'||p23.cut)return;
 if(p23.fish){p23FishHit();return;}
 const a=p23Lead(),f={x:a.x,y:a.y+P21_FEET},near=(p,r=90)=>Math.hypot(f.x-p.x,f.y-p.y)<r,S=P23_SPOTS,sd=p23.side;
 if(p23.stage==='town'){
  if(p23.step==='hotel'&&near(S.hotel,110)){p23Say('hotel',()=>{p23.step='tavern';p2Checkpoint();p23Obj();});return;}
  if(p23.step==='tavern'&&near(S.tavern,110)){p23Say('tavern',()=>{p23.step='passport';p2Checkpoint();p23Obj();});return;}
  if(p23.step==='passport'&&near(S.passport,100)){playSfx('pickup');p23Say('passport',()=>{p23.step='view';p2Checkpoint();p23Obj();});return;}
  if(p23.step==='view'&&near(S.view,120)){p23StartSunset();return;}
  if(sd.fish<3&&near(S.fisher,90)){p23Say('fishStart',()=>{p23.fish={t:0,x:0,v:1,zone:.3+Math.random()*.4,w:.16,flash:0};});return;}
  if(sd.melon===''&&near(S.seller,90)){p23Say('seller',()=>{sd.melon='carry';p23Obj();});return;}
  if(sd.melon==='carry'){const j=p23.h.joni;if(j&&Math.hypot(a.x-j.x,a.y-j.y)<90){sd.melon='done';playSfx('confirm');p23Say('melon',()=>p23Obj());return;}}
  if(!sd.isle&&near(S.isle,90)){sd.isle=true;playSfx('pickup');p23Say('isle',()=>p23Obj());return;}
  {const i=P23_SHELLS.findIndex((q,i)=>!sd.shells.includes(i)&&near({x:q[0],y:q[1]},60));if(i>=0){sd.shells.push(i);playSfx('pickup');if(sd.shells.length>=P23_SHELLS.length)p23Say('shells',()=>p23Obj());else{showToast('Ракушка '+sd.shells.length+' / '+P23_SHELLS.length,1.6);p23Obj();}return;}}
  if(!sd.light&&near(S.lighthouse,100)){sd.light=true;p23Say('lighthouse',()=>p23Obj());return;}
 }
 if(p23.stage==='night'&&p23.step==='sea'&&near(S.clothes,90)){p23.step='clothes';playSfx('pickup');p2Sound('p2_message.wav',.6);p23Say('clothes',()=>p23StartGaze());return;}
}
// fishing: a float runs along the bar, E when it is in the green zone
function p23FishUpdate(dt){const F=p23.fish;F.x+=F.v*dt*.9;if(F.x>1){F.x=1;F.v=-1;}if(F.x<0){F.x=0;F.v=1;}F.flash=Math.max(0,F.flash-dt);}
function p23FishHit(){const F=p23.fish;if(Math.abs(F.x-F.zone)<F.w/2){p23.side.fish++;playSfx('pickup');showToast('Рыба! '+p23.side.fish+'/3',1.2);F.zone=.15+Math.random()*.7;F.w=Math.max(.08,F.w-.03);
  if(p23.side.fish>=3){p23.fish=null;p23Say('fishDone',()=>p23Obj());}}else{F.flash=.3;playSfx('click');}}
function p23DrawFish(){const F=p23.fish;if(!F)return;const x0=W/2-200,y0=H-150;uiPanel(x0-14,y0-34,428,84);ctx.fillStyle='#3a2a1f';ctx.font='900 12px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillText('РЫБАЛКА · E — подсечь · '+p23.side.fish+'/3',W/2,y0-14);
 ctx.fillStyle=F.flash?'#8a2b2b':'#1f4e6b';ctx.fillRect(x0,y0,400,22);ctx.fillStyle='#57cc99';ctx.fillRect(x0+(F.zone-F.w/2)*400,y0,F.w*400,22);
 ctx.fillStyle='#e63946';ctx.beginPath();ctx.arc(x0+F.x*400,y0+11,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(x0+F.x*400-9,y0+9,18,3);}

// ---------- cutscenes ----------
function p23StartSunset(){
 const a=p23Lead();p23.step='sunset';p23Obj();for(const k of Object.keys(p23.h)){const h=p23.h[k];h.dir='up';h.moving=false;}
 p23Say('view',()=>{p23.cut={type:'crowd',t:0,phase:0};p23.nag={x:1750,y:1760-P21_FEET,dir:'left',moving:true,walkPhase:0,a:1};});
}
function p23StartGaze(){
 const a=p23Lead();a.dir='right';a.moving=false;p23.nag={x:a.x+560,y:a.y,key:'nagrada',dir:'left',moving:true,walkPhase:0,a:1};p23.cut={type:'gaze',t:0,phase:0};
}
function p23CutUpdate(dt){
 const c=p23.cut;c.t+=dt;const a=p23Lead(),N=p23.nag;
 if(c.type==='crowd'){
  p23.sun=Math.min(1,p23.sun+dt*.4);
  if(N){N.x-=dt*70;N.walkPhase+=dt*9;}
  if(c.phase===0){p23CamTo(1500,1700,dt,1);if(c.t>2.6){c.phase=1;p23Say('crowd',()=>{c.phase=2;c.t=0;});}}
  else if(c.phase===2){p23CamTo(a.x,a.y,dt,1);if(c.t>1.6){c.phase=3;p23.nag=null;p2Sound('p2_message.wav',.7);p23Say('message',()=>p2FadeTo(()=>p23Enter('inn'),'ВЕЧЕР',1.8));}}
  return;
 }
 if(c.type==='gaze'){
  // like the meme from «Zoolander»: they freeze facing each other, the camera jumps between them, both turn their heads
  const tx=a.x+170;
  if(c.phase===0){N.walkPhase+=dt*9;N.x=Math.max(tx,N.x-dt*160);p23CamTo((a.x+N.x)/2,a.y,dt,1);if(N.x<=tx){N.moving=false;c.phase=1;c.t=0;}return;}
  const T=c.t;
  if(T<2.2)p23CamTo(a.x,a.y-30,dt*1.5,2.1);
  else if(T<4.4)p23CamTo(N.x,N.y-30,dt*1.5,2.1);
  else if(T<5.6)p23CamTo(a.x,a.y-30,dt*3,2.4);
  else if(T<6.8)p23CamTo(N.x,N.y-30,dt*3,2.4);
  else p23CamTo((a.x+N.x)/2,a.y,dt*2,1.4);
  if(T>7.4&&T<8.6){a.dir='down';N.dir='down';}else if(T>=8.6){a.dir='right';N.dir='left';}
  if(T>9.6)N.a=Math.max(0,1-(T-9.6)/1.6);
  if(T>12&&c.phase===1){c.phase=2;p2FadeTo(()=>p23End(),'',2);}
 }
}

// ---------- drawing ----------
function p23Draw(){if(p23.scene==='plane'){p23DrawPlane();return;}if(p23.scene==='inn'){p23hDraw();return;}if(p23.scene==='dream'){p23dDraw();return;}p23DrawMap();}
function p23DrawPlane(){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2b2f3a');g.addColorStop(1,'#15171d');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#d9d4c7';ctx.fillRect(0,0,W,200);ctx.fillStyle='#b9b2a3';ctx.fillRect(0,192,W,12);ctx.fillStyle='#efe9dc';ctx.fillRect(0,0,W,14);
 for(let i=0;i<5;i++){const x=110+i*185,y=28;ctx.save();ctx.beginPath();ctx.ellipse(x,y+50,42,58,0,0,Math.PI*2);ctx.clip();
  const s=ctx.createLinearGradient(0,y-10,0,y+110);s.addColorStop(0,'#5aa0e8');s.addColorStop(1,'#cfe8ff');ctx.fillStyle=s;ctx.fillRect(x-50,y-10,100,130);
  ctx.fillStyle='#fff';for(let k=0;k<3;k++){const cx=((x*3+k*70-elapsed*90)%220+220)%220+x-110;ctx.beginPath();ctx.ellipse(cx,y+30+k*28,26,9,0,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#2a6fb3';ctx.fillRect(x-50,y+95,100,30);ctx.restore();ctx.strokeStyle='#8a8578';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(x,y+50,42,58,0,0,Math.PI*2);ctx.stroke();}
 // two rows of seats facing us: backs with headrest covers, cushions, armrests
 const seat=(x,y)=>{ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(x+6,y+8,120,150);ctx.fillStyle='#1d4a86';ctx.fillRect(x,y,120,150);ctx.fillStyle='#2b63ad';ctx.fillRect(x+8,y+10,104,96);
  ctx.fillStyle='#e8e3d6';ctx.fillRect(x+22,y+4,76,22);ctx.fillStyle='#173d70';ctx.fillRect(x-10,y+96,14,54);ctx.fillRect(x+116,y+96,14,54);ctx.fillStyle='#23569c';ctx.fillRect(x+4,y+106,112,40);};
 for(let i=0;i<6;i++)seat(30+i*155,210);
 const sf=P2_IMG.sergey_summer_front,jf=P2_IMG.joni_summer_front;
 if(p2ImgOk(sf))c6DrawSitting(sf,395,350,104);if(p2ImgOk(jf))c6DrawSitting(jf,550,350,132);
 drawName(395,240,'СЕРГЕЙ');drawName(550,214,'ДЖОНИ');
 ctx.fillStyle='#14161b';ctx.fillRect(0,372,W,H-372);ctx.fillStyle='#262a33';for(let x=0;x<W;x+=48)ctx.fillRect(x,380,24,H-380);
}
// the islet: sand with a wet rim and foam; dark glasses and two rows of footprints on it
function p23DrawIsle(){
 const I=P23_ISLE,ring=(m,ph)=>{ctx.beginPath();for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,k=1+Math.sin(a*5+1)*.035+Math.sin(a*9)*.02,w=ph?Math.sin(a*7+elapsed*1.8)*4:0;ctx.lineTo(I.x+Math.cos(a)*(I.rx*k+m+w),I.y+Math.sin(a)*(I.ry*k+m*.8+w*.6));}ctx.closePath();};
 ctx.fillStyle='rgba(150,235,225,.28)';ring(46,1);ctx.fill();ctx.fillStyle='rgba(170,240,230,.3)';ring(22,1);ctx.fill();
 ctx.fillStyle=p23Pat('sand_tile',128)||'#ead7a6';ring(4);ctx.fill();ctx.strokeStyle='rgba(120,90,50,.2)';ctx.lineWidth=16;ring(-5);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=3;ring(9,1);ctx.stroke();
 ctx.fillStyle='rgba(110,82,48,.4)';for(let i=0;i<9;i++)for(const o of [0,17]){ctx.beginPath();ctx.ellipse(I.x-150+i*17+o*.4,I.y+58-i*4.2+(i%2?5:-3)+o,4,2.6,.2,0,Math.PI*2);ctx.fill();}
 if(!p23.side.isle){const S=P23_SPOTS.isle;ctx.fillStyle='#16181f';ctx.fillRect(S.x-13,S.y-6,11,7);ctx.fillRect(S.x+2,S.y-6,11,7);ctx.fillRect(S.x-3,S.y-5,6,2);ctx.fillStyle='#5b6478';ctx.fillRect(S.x-10,S.y-4,3,2);ctx.fillRect(S.x+5,S.y-4,3,2);}
}
function p23DrawShells(){if(p23.stage!=='town')return;P23_SHELLS.forEach(([x,y],i)=>{if(p23.side.shells.includes(i))return;ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(x+1,y+2,9,3,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=['#f7c6c0','#f3e2b8','#d9c2ee'][i%3];ctx.beginPath();ctx.moveTo(x,y+1);ctx.arc(x,y-1,9,Math.PI*1.08,Math.PI*1.92);ctx.closePath();ctx.fill();ctx.strokeStyle='#8a5a5a';ctx.lineWidth=1.2;ctx.stroke();for(const a of [-5,0,5]){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+a,y-8);ctx.stroke();}const k=Math.sin(elapsed*3+i*2);if(k>.6){ctx.fillStyle='#fff';ctx.fillRect(x+5,y-12,2,6);ctx.fillRect(x+3,y-10,6,2);}});}
function p23DrawMap(){
 const c=p23.cam,z=c.z;ctx.fillStyle='#1d6f8a';ctx.fillRect(0,0,W,H);
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-Math.round(c.x),-Math.round(c.y));
 const vx0=c.x-W/2/z-50,vx1=c.x+W/2/z+50,vy0=c.y-H/2/z-60,vy1=c.y+H/2/z+300,vis=(x,y)=>x>vx0-300&&x<vx1+300&&y>vy0-100&&y<vy1+200;
 // sea (scrolling), sand, grass, pavement
 ctx.save();const off=(elapsed*10)%192;ctx.translate(off,off*.4);p23Fill('sea_tile',192,-off,1900-off*.4,P23_W+400,P23_H-1700,'#2cc0c8');ctx.restore();
 {const g=ctx.createLinearGradient(0,2090,0,2620);g.addColorStop(0,'rgba(8,52,104,0)');g.addColorStop(1,'rgba(8,52,104,.34)');ctx.fillStyle=g;ctx.fillRect(0,2090,P23_W,P23_H-2090);}
 for(let i=0;i<190;i++){const x=(i*397)%P23_W,y=1990+(i*211)%880,tw=Math.sin(elapsed*2+i*1.7);if(tw<.7||!vis(x,y))continue;ctx.fillStyle='rgba(255,255,255,'+(tw-.7)*3+')';ctx.fillRect(x,y,6,2);}
 p23Fill('grass_tile',512,0,0,P23_W,1960,'#7aa860');
 // beach with a wavy edge, darker wet sand by the water
 ctx.fillStyle=p23Pat('sand_tile',128)||'#ead7a6';ctx.beginPath();for(let x=P23_W;x>=2150;x-=20)ctx.lineTo(x,p23Shore(x)+6);for(let x=2150;x<=P23_W;x+=20)ctx.lineTo(x,1480+Math.sin(x*.012)*30);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(120,90,50,.14)';ctx.beginPath();for(let x=2150;x<=P23_W;x+=20)ctx.lineTo(x,p23Shore(x)+6);for(let x=P23_W;x>=2150;x-=20)ctx.lineTo(x,p23Shore(x)-34+Math.sin(x*.02)*6);ctx.closePath();ctx.fill();
 p23DrawIsle();
 // streets with a curb; the grass edge is softened by tufts drawn later
 for(const p of P23_PATHS){ctx.fillStyle='rgba(60,50,30,.22)';ctx.fillRect(p[0]-3,p[1]-3,p[2]-p[0]+6,p[3]-p[1]+6);p23Fill(p[4]?'path_tile':'pavement_tile',p[4]?96:160,p[0],p[1],p[2]-p[0],p[3]-p[1],'#e7e0d2');}
 for(const o of p23Decor())if(o.flat&&vis(o.x,o.y)){const z=p23Size(o.n,o.s);if(z)ctx.drawImage(z.im,o.x-z.w/2,o.y-z.h,z.w,z.h);}
 p23DrawShells();
 // quay edge and the foam along the shore
 ctx.fillStyle='#bcb3a3';ctx.fillRect(0,1956,2150,10);ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(0,1966,2150,6);
 ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=3;ctx.beginPath();for(let x=2150;x<=P23_W;x+=12){const y=p23Shore(x)+2+Math.sin(x*.03+elapsed*2)*5+Math.sin(elapsed*1.3)*4;x===2150?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;ctx.beginPath();for(let x=2150;x<=P23_W;x+=12){const y=p23Shore(x)+20+Math.sin(x*.025-elapsed*1.6)*6;x===2150?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();
 // pier, stairs
 for(let x=P23_PIER.x0;x<P23_PIER.x1;x+=200)p23Spr('pier',x+100,P23_PIER.y1+30,.5);
 for(const w of P23_WALLS)for(const g of w.gaps)p23Spr('stairs',(g[0]+g[1])/2,w.y+34,.4);
 // depth sorted
 const L=[],at=(y,f)=>L.push({y,draw:f});
 for(const w of P23_WALLS){const segs=[];let x=w.x0;for(const g of w.gaps.concat([[w.x1,w.x1]])){if(g[0]>x)segs.push([x,g[0]]);x=g[1];}
  for(const [a,b] of segs)at(w.y,()=>{for(let xx=a;xx<b;xx+=196){const ww=Math.min(196,b-xx),d=p23Size('wall',.5);if(!d)return;ctx.drawImage(d.im,0,0,d.im.naturalWidth*ww/196,d.im.naturalHeight,xx,w.y-d.h+6,ww,d.h);}});}
 for(const o of P23_OBJS.concat(p23Decor().filter(o=>!o.flat))){if(!vis(o.x,o.y))continue;at(o.y,()=>{if(o.k==='t'&&!o.lamp){const d=p23Size(o.n,o.s);if(d){ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(o.x+6,o.y-2,d.w*.32,9,0,0,Math.PI*2);ctx.fill();}}
  const sway=(o.n==='palm'||o.n==='olive')?Math.sin(elapsed*1.1+o.x)*.012:0;if(sway){ctx.save();ctx.translate(o.x,o.y);ctx.rotate(sway);ctx.translate(-o.x,-o.y);}
  const bob=(o.n==='boat'||o.n==='yacht')?Math.sin(elapsed*1.5+o.x)*3:0;p23Spr(o.n,o.x,o.y+bob,o.s,{flip:o.flip});if(sway)ctx.restore();});}
 if(p23.stage!=='night'&&p23.stage!=='sf')for(const t of P23_TOURISTS){const p=p23TouristPos(t);if(vis(p.x,t.y))at(t.y,()=>drawTownsperson(t.look,p.x,t.y-33,{dir:p.dir}));}
 for(const n of p23Npcs())if(vis(n.x,n.y))at(n.y,()=>p23DrawNpc(n));
 for(const k of Object.keys(p23.h)){const h=p23.h[k];at(h.y+P21_FEET,()=>{p23DrawHero(h);if(k===p23.lead&&p23.side.melon==='carry'){ctx.fillStyle='#2f7d32';ctx.beginPath();ctx.ellipse(h.x+18,h.y+4,12,9,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#9be38f';ctx.lineWidth=2;ctx.stroke();}});}
 if(p23.nag&&p23.nag.a>0){const N=p23.nag;at(N.y+P21_FEET,()=>p23DrawHero({...N,key:N.key||'nikita',visible:true},{alpha:N.a,name:p23NagName()}));}
 if(p23.stage==='night'&&p23.step!=='walk'&&p23.step!=='voice'){const C=P23_SPOTS.clothes;at(C.y,()=>{ctx.fillStyle='#29a3c8';ctx.fillRect(C.x-14,C.y-10,28,10);ctx.fillStyle='#e9dcb8';ctx.fillRect(C.x-12,C.y-16,24,7);ctx.fillStyle='#7a4a24';ctx.fillRect(C.x+18,C.y-6,10,5);ctx.fillRect(C.x+18,C.y,10,5);});}
 if(p23.stage==='sf')p23hSfLayers(at);
 L.sort((a,b)=>a.y-b.y);for(const l of L)l.draw();
 // petals and gulls
 for(const p of p23.petals){ctx.globalAlpha=Math.min(1,(6-p.t)/2);ctx.fillStyle=p.c;ctx.save();ctx.translate(p.x+Math.sin(p.t*3)*8,p.y);ctx.rotate(p.t*2);ctx.fillRect(-3,-2,6,4);ctx.restore();}ctx.globalAlpha=1;
 if(p23.sun<2)for(const g of p23.gulls){if(!vis(g.x,g.y))continue;ctx.fillStyle='rgba(0,0,0,.15)';ctx.beginPath();ctx.ellipse(g.x,g.y,7,2,0,0,Math.PI*2);ctx.fill();const y=g.y-g.alt,f=Math.sin(g.ph)*5;
  ctx.strokeStyle='#f4f4f4';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(g.x-12,y-f);ctx.quadraticCurveTo(g.x-5,y-6,g.x,y);ctx.quadraticCurveTo(g.x+5,y-6,g.x+12,y-f);ctx.stroke();}
 if(!dialogueOpen&&!p23.cut)p23Prompts();
 p23hOver();
 ctx.restore();
 // light: day warmth, sunset, night
 if(p23.sun>0&&p23.sun<=1){ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgba(255,'+Math.round(255-95*p23.sun)+','+Math.round(255-150*p23.sun)+',1)';ctx.fillRect(0,0,W,H);ctx.restore();
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(255,150,70,'+.22*p23.sun+')');g.addColorStop(1,'rgba(120,40,90,'+.18*p23.sun+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
 if(p2.night>0){const S=(x,y)=>({x:(x-c.x)*z+W/2,y:(y-c.y)*z+H/2});
  const lights=P23_OBJS.filter(o=>o.lamp).map(o=>({...S(o.x,o.y-110),r:170*z,a:.75}));const a=p23Lead();lights.push({...S(a.x,a.y),r:150*z,a:.65});
  if(p23.nag)lights.push({...S(p23.nag.x,p23.nag.y),r:130*z,a:.5*p23.nag.a});
  if(p23.stage==='sf'){p23hLights(S,z,lights,120);p23hHud();}
  else{const lh=S(2860,1620),ang=elapsed*.6;p2DrawNight(p2.night,lights,[{x:lh.x,y:lh.y,angle:ang,len:900*z,spread:.12}]);}}
 if(p23.cut&&p23.cut.type==='gaze'&&p23.cut.phase>=1){ctx.fillStyle='#000';ctx.fillRect(0,0,W,46);ctx.fillRect(0,H-46,W,46);}
 p23DrawFish();
}
function p23NagName(){return Math.floor(elapsed*2)%3===0?'\u2650\u264b\u264d\u264f\u2650\u264b':'НАГРАДА';}
function p23Prompts(){
 const a=p23Lead(),f={x:a.x,y:a.y+P21_FEET},near=(p,r)=>Math.hypot(f.x-p.x,f.y-p.y)<r,S=P23_SPOTS,sd=p23.side,m=(p,t,dy=70)=>p21Marker(p.x,p.y-dy,t);
 if(p23.stage==='port'&&p23.step==='meet'&&near(S.nikitaPier,260))m(S.nikitaPier,'НИКИТА',110);
 if(p23.stage==='town'){
  if(p23.step==='hotel'&&near(S.hotel,220))m(S.hotel,'ОТЕЛЬ · E',130);
  if(p23.step==='tavern'&&near(S.tavern,220))m(S.tavern,'ТАВЕРНА · E',120);
  if(p23.step==='passport'&&near(S.passport,220))m(S.passport,'ИСКАТЬ НА КРЫШЕ · E',200);
  if(p23.step==='view'&&near(S.view,240))m(S.view,'СМОТРОВАЯ · E',90);
  if(sd.fish<3&&near(S.fisher,160))m(S.fisher,'РЫБАЛКА · E',110);
  if(sd.melon===''&&near(S.seller,160))m(S.seller,'АРБУЗ · E',110);
  if(sd.melon==='carry'&&p23.h.joni&&near({x:p23.h.joni.x,y:p23.h.joni.y+P21_FEET},150))m({x:p23.h.joni.x,y:p23.h.joni.y+P21_FEET},'ОТДАТЬ АРБУЗ · E',170);
  if(!sd.isle&&near(S.isle,170))m(S.isle,'ЧТО ЭТО? · E',44);
  P23_SHELLS.forEach((q,i)=>{const p={x:q[0],y:q[1]};if(!sd.shells.includes(i)&&near(p,90))m(p,'РАКУШКА · E',30);});
  if(!sd.light&&near(S.lighthouse,200))m(S.lighthouse,'МАЯК · E',80);
 }
 if(p23.stage==='night'&&p23.step==='sea'&&near(S.clothes,180))m(S.clothes,'ЧТО ЭТО? · E',40);
}
function p23SideDone(){const s=p23.side;return [s.fish>=3,s.melon==='done',s.light,s.swim,s.isle,s.shells.length>=P23_SHELLS.length].filter(Boolean).length;}
function p23Objective(){
 if(!p23)return '';const s=p23.step,side=' · побочные: '+p23SideDone()+'/6';
 switch(p23.stage){
  case 'inn':case 'sf':return p23hObjective();
  case 'dream':return p23dObjective();
  case 'plane':return '…';
  case 'port':return s==='meet'?'Найдите Никиту: он ждёт в конце причала':'…';
  case 'town':return ({hotel:'Идите в отель: белый дом с балконами на первой террасе · E',tavern:'Поешьте в таверне на набережной (запад) · E у официанта',
   passport:'Найдите паспорт: «Никита» унёс его к дому с виноградом на второй террасе',view:'Поднимитесь на смотровую площадку на холме (северо-восток)',sunset:'…'}[s]||'…')+(s==='sunset'?'':side+' · Tab — Никита/Сергей');
  case 'night':return s==='sea'?'Идите на голос — к морю, на пляж (восток)':'…';
 }
 return '';
}
function p23Map(){
 if(!p23||p23.scene!=='map'||p23.cut)return null;const a=p23Lead(),S=P23_SPOTS;
 const rects=[{x:0,y:1960,w:P23_W,h:P23_H-1960,c:'#3aa7c9'},{x:2150,y:1480,w:P23_W-2150,h:600,c:'#ead7a6'},{x:P23_ISLE.x-P23_ISLE.rx,y:P23_ISLE.y-90,w:P23_ISLE.rx*2,h:180,c:'#ead7a6'},...P23_PATHS.map(p=>({x:p[0],y:p[1],w:p[2]-p[0],h:p[3]-p[1],c:p[4]?'#c9ad7c':'#e4ddd0'})),{x:P23_PIER.x0,y:P23_PIER.y0,w:800,h:75,c:'#8a5a32'}];
 for(const o of P23_OBJS)if(o.k==='b'){const d=p23Size(o.n,o.s);if(d)rects.push({x:o.x-d.w*.42,y:o.y-d.h*.5,w:d.w*.84,h:d.h*.5,c:'#ffffff'});}
 const tg=p23.stage==='port'?S.nikitaPier:p23.stage==='night'?S.clothes:p23.stage==='inn'?S.hotel:p23.stage==='sf'?S.fisher:{hotel:S.hotel,tavern:S.tavern,passport:S.passport,view:S.view}[p23.step];
 const dots=[{x:a.x,y:a.y,c:'#ff8a3d',r:4}];if(tg)dots.push({x:tg.x,y:tg.y,c:'#ffd23f',r:5});
 return {size:270,x0:0,y0:0,w:P23_W,h:P23_H,rects,lines:[],polys:[],dots};
}
// day music of Miami: chosen in the sound panel, both melodies are our own (tools/make-miami-music.js)
function p23DayPick(){try{return localStorage.getItem('p2-miami-music')||'neon';}catch(e){return 'neon';}}
function p23DayMusic(){return {beach:'p2_miami_beach',neon:'p2_miami_neon',old:'music_lake'}[p23DayPick()]||'p2_miami_neon';}
(()=>{const s=document.getElementById('p2-miami-music');if(!s)return;s.value=p23DayPick();
 s.addEventListener('change',()=>{try{localStorage.setItem('p2-miami-music',s.value);}catch(e){}if(typeof syncSoundForScene==='function')syncSoundForScene();});})();
function p23Music(){if(!p23)return 'p2_night_calm';if(p23.cut&&p23.cut.type==='gaze')return 'p2_night_tension';if(p23.stage==='night')return 'p2_athazagoraphobia';if(p23.stage==='dream')return p23dMusic();if(p23.stage==='sf')return p23.sf&&p23.sf.on?'p2_night_tension':'p2_night_calm';if(p23.stage==='inn')return p23.scene==='inn'?'p2_night_calm':p23DayMusic();return p23DayMusic();}
function p23GodNext(){
 if(p23.cut){p23.cut.t+=20;return;}
 if(p23.stage==='dream'){p23dGodNext();return;}
 if(p23.stage==='inn'||p23.stage==='sf'){p23hGodNext();return;}
 if(p23.stage==='plane'){p23Enter('port');return;}
 if(p23.stage==='port'){const n=p23.h.nikita;const a=p23Lead();a.x=n.x-60;a.y=n.y;return;}
 if(p23.stage==='town'){const S=P23_SPOTS,a=p23Lead(),p={hotel:S.hotel,tavern:S.tavern,passport:S.passport,view:S.view}[p23.step];if(p){a.x=p.x;a.y=p.y-P21_FEET+10;p23Interact();}return;}
 if(p23.stage==='night'){const a=p23Lead();p23.step='sea';a.x=P23_SPOTS.clothes.x-60;a.y=P23_SPOTS.clothes.y-P21_FEET;p23Interact();}
}
P2_CHAPTERS.ch3={
 title:'Глава 3 · Майами',menuTheme:'aurora',label:'ЧАСТЬ 2 · ГЛАВА 3 · МАЙАМИ',
 start:p23Start,stop:p23Stop,update:p23Update,draw:p23Draw,interact:p23Interact,objective:p23Objective,map:p23Map,
 save:()=>({stage:p23?p23.stage:'plane',step:p23?p23.step:'',side:p23?p23.side:null}),stageName:d=>P23_STAGE_NAMES[d&&d.stage]||'',music:p23Music,
 switchState:p23SwitchState,switchTo:p23SwitchTo
};
