// The background of the Part 2 menu follows the newest save: night, day, festival, space, Miami, forest, the void… (prefix p2m).
// Every scene is the real picture of its chapter, drawn with an empty state: no chapter is running while the menu is open.
'use strict';
const P2M_SCENE={
 ch1:{'':'night',morning:'day'},
 ch2:{'':'day',fest:'fest',rhythm:'stage',evening:'dusk',space:'space',end:'space'},
 ch3:{'':'miami',inn:'miamiEvening',sf:'miamiEvening',dream:'pools',night:'miamiNight',end:'miamiNight'},
 ch4:{'':'day',rusya:'memory',joni:'memory',flat:'memory',abdu:'memory',dream:'forest',gather:'dusk',father:'dusk',end:'dusk'},
 ch5:{'':'dusk',home:'broken',b1:'void',forgive:'void',b2:'void',repent:'void',good:'sunny',bad:'red',weird:'space',end:'sunny'}};
const p2m={id:'',key:'',checked:-9,fade:0,t:0,st:null,bad:{}};
function p2mScene(s){if(!s)return 'night';const m=P2M_SCENE[s.chapter]||P2M_SCENE.ch1;return m[s.data&&s.data.stage||'']||m[''];}
function p2mYard(night,after){
 if(!p21||p21.menu!==true)p21={menu:true,stage:'yard',scene:'yard',step:'menu',cam:{x:0,y:0},npc:{},sfs:[],hidden:null,shake:0,weeds:[],plants:[],bus:null,fading:true,t:0,timers:[],chair:'table'};
 const t=p2m.t,keep=p2.night;p2.night=night;p21.cam.x=clamp(1500+Math.sin(t*.035)*900,P21_YARD.x0+W/2,P21_YARD.x1-W/2);p21.cam.y=clamp(-500+Math.cos(t*.028)*1100,P21_YARD.y0+H/2,P21_YARD.y1-H/2);
 try{p21DrawYard();}finally{p2.night=keep;}if(after)after(t);
}
const p2mWash=(a,b)=>{const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);};
const p2mDust=(t,c,vy)=>{ctx.fillStyle=c;for(let i=0;i<26;i++)ctx.fillRect((i*97+t*18)%(W+40)-20,((i*53+Math.sin(t+i)*26+t*vy)%H+H)%H,3,3);};
function p2mFest(stage){ // the crowd dances only in front of the stage
 if(!p2m.st){const S=P22_F.stage,c=['sergey','rusya','abdu','joni'].map((k,i)=>p22Hero(k,'',S.x+90+i*86,S.y+170));p2m.st={menu:true,scene:'fest',stage:stage?'rhythm':'menu',step:'menu',cam:{x:0,y:0},crew:stage?[p22Hero('nikita','',S.x+30,S.y+170),...c]:[],npc:{},trail:[],timers:[],t:0,costumes:true,loop:null,rhythm:null,quests:null,bench:null,side:{},bus:null};}
 p22=p2m.st;const t=p2m.t;if(stage){p22.cam.x=P22_F.stage.x+60+Math.sin(t*.12)*50;p22.cam.y=470+Math.cos(t*.1)*30;p22.crew.forEach((a,i)=>{a.moving=true;a.walkPhase=t*6+i;});}
 else{p22.cam.x=clamp(980+Math.sin(t*.05)*480,W/2,P22_F.w-W/2);p22.cam.y=clamp(720+Math.cos(t*.04)*380,H/2,P22_F.h-H/2);}
 p22DrawFest();
}
function p2mSpace(){
 const t=p2m.t,cx=1300+Math.sin(t*.05)*420,cy=900+Math.cos(t*.04)*260;p2mSky();
 for(const s of P22_STARS){const x=((s.x-cx*s.z)%1600+1600)%1600-320,y=((s.y-cy*s.z)%1100+1100)%1100-250;if(x<0||y<0||x>W||y>H)continue;ctx.globalAlpha=.4+.6*Math.abs(Math.sin(elapsed*1.3+s.p));ctx.fillStyle='#fff';ctx.fillRect(x,y,s.s,s.s);}ctx.globalAlpha=1;
 p22DrawBlackHole(W*.76-(cx-1300)*.06,H*.32-(cy-900)*.06,3.2);ctx.save();ctx.translate(Math.round(W/2-cx),Math.round(H/2-cy));p22DrawGlass();ctx.restore();
}
function p2mSky(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#05030f');g.addColorStop(1,'#120a2a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(const [x,y,r,c] of [[.25,.3,340,'rgba(140,60,200,.22)'],[.8,.7,300,'rgba(40,160,200,.18)']]){const q=ctx.createRadialGradient(x*W,y*H,0,x*W,y*H,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=q;ctx.fillRect(0,0,W,H);}}
function p2mMiami(sun,night){
 if(!p2m.st){const h={...p23Hero('sergey','',-900,-900),visible:false};p2m.st={menu:true,stage:night?'night':'town',step:'walk',scene:'map',h:{sergey:h},lead:'sergey',party:[],trail:[],timers:[],t:0,cam:{x:0,y:0,z:1},cut:{type:'menu'},fish:null,side:{fish:0,melon:'',light:false,swim:false,isle:false,shells:[]},gulls:Array.from({length:7},(_,i)=>({x:i*520,y:1650+i*90,vx:46+i*5,ph:i,alt:60+i*10})),petals:[],nag:null,sun,tav:null};}
 p23=p2m.st;const t=p2m.t,keep=p2.night;p23.t=t;for(const g of p23.gulls){g.x+=g.vx*p2m.dt;g.ph+=p2m.dt*7;if(g.x>P23_W+80)g.x=-80;}
 p23.cam.x=clamp(P23_W*.52+Math.sin(t*.04)*P23_W*.3,W/2,P23_W-W/2);p23.cam.y=clamp(1830+Math.cos(t*.05)*230,H/2,P23_H-H/2);p2.night=night;try{p23DrawMap();}finally{p2.night=keep;}
}
function p2mForest(){
 if(!p2m.st)p2m.st={menu:true,scene:'forest',stage:'dream',step:'forest',timers:[],npc:{},d:{t:0,cam:{x:0,y:0},warm:100,wood:0,sticks:[],fires:P24D_FIRES.map(p=>({...p,wood:3,lit:true,burn:14,said:true})),last:-1,hidden:{x:-900,y:-900},seen:false,g:null,voice:null,voiceT:9,voiceN:0,gust:0,prints:[],printD:0,flakes:Array.from({length:110},(_,i)=>({x:(i*137)%W,y:(i*89)%H,z:.5+(i%5)*.22})),face:0,lock:true,end:false,lake:p24dLakeNew(),chase:null,shake:0,sunk:0}};
 p24=p2m.st;const D=p24.d,t=p2m.t,F=P24D_FIRES[1];D.t=t;D.cam.x=F.x-190+Math.sin(t*.07)*110;D.cam.y=F.y-10+Math.cos(t*.06)*70;p24dDraw(); // round the second camp fire: the rest of the forest is dark
}
function p2mPools(){
 if(!p2m.st)p2m.st={menu:true,stage:'dream',step:'pools',scene:'dream',h:{sergey:{...p23Hero('sergey','',-900,-900),visible:false}},lead:'sergey',party:[],trail:[],timers:[],t:0,cam:{x:0,y:0,z:1},cut:null,side:{shells:[]},gulls:[],petals:[],nag:null,sun:0,tav:null,d:{t:0,shake:0,blink:0,lock:true,mem:null,waves:[],rings:[],ghosts:[]}};
 p23=p2m.st;const t=p2m.t;p23.t=p23.d.t=t;p23.cam.x=900+Math.sin(t*.05)*380;p23.cam.y=800+Math.cos(t*.04)*300;p23dDraw();
}
function p2mVoid(){
 const t=p2m.t;p25bSpace(t,1);p22DrawBlackHole(660,220,3.6);const im=P2_IMG.nagrada_giant;
 if(p2ImgOk(im)){const h=470,w=h*im.naturalWidth/im.naturalHeight;ctx.save();ctx.globalAlpha=.88;ctx.drawImage(im,690-w/2,H-h+60+Math.sin(t*.8)*8,w,h);ctx.restore();}p2mWash('rgba(40,0,30,.05)','rgba(120,0,40,.28)');
}
const P2M_DRAW={
 night:()=>p2mYard(.58),day:()=>p2mYard(0,t=>{p2mWash('rgba(255,236,170,.14)','rgba(255,255,255,0)');}),
 dusk:()=>p2mYard(.3,()=>p2mWash('rgba(255,140,80,.26)','rgba(90,40,120,.22)')),
 memory:()=>p2mYard(.12,t=>{ctx.save();ctx.globalCompositeOperation='color';ctx.fillStyle='rgba(120,150,210,.72)';ctx.fillRect(0,0,W,H);ctx.restore();p2mDust(t,'rgba(225,238,255,.6)',-9);}),
 broken:()=>p2mYard(.42,t=>{p2mWash('rgba(150,20,50,.24)','rgba(60,20,120,.3)');if(Math.sin(t*1.7)>.93)for(let i=0;i<5;i++){const y=(i*131+Math.floor(t*14)*57)%H;ctx.drawImage(ctx.canvas,0,y,W,14,(i%2?18:-18),y,W,14);}}),
 sunny:()=>p2mYard(0,t=>{p2mWash('rgba(255,214,120,.26)','rgba(255,150,90,.06)');p2mDust(t,'rgba(255,240,190,.55)',11);}),
 red:()=>p2mYard(.35,()=>p2mWash('rgba(255,60,30,.3)','rgba(90,0,20,.34)')),
 fest:()=>p2mFest(false),stage:()=>p2mFest(true),space:p2mSpace,miami:()=>p2mMiami(0,0),miamiEvening:()=>p2mMiami(.85,0),miamiNight:()=>p2mMiami(2,.6),pools:p2mPools,forest:p2mForest,void:p2mVoid};
// called by p2DrawMenuBg every frame of the menu; false: nothing drawn, the old picture is used
function p2mDraw(dt){
 p2m.dt=dt||0;p2m.t+=p2m.dt;if(p2m.t-p2m.checked>1||p2m.checked<0){p2m.checked=p2m.t;const id=p2mScene(p2LatestSave());if(id!==p2m.id){p2m.id=id;p2m.st=null;p2m.fade=1;}}
 if(p2m.bad[p2m.id]||!P2M_DRAW[p2m.id])return false;ctx.save();ctx.imageSmoothingEnabled=false;
 try{P2M_DRAW[p2m.id]();}catch(e){p2m.bad[p2m.id]=e.message;console.warn('menu background '+p2m.id+': '+e.message);ctx.restore();ctx.setTransform(1,0,0,1,0,0);return false;}
 ctx.restore();if(p2m.fade>0){p2m.fade=Math.max(0,p2m.fade-p2m.dt*1.3);ctx.fillStyle='rgba(8,6,18,'+p2m.fade+')';ctx.fillRect(0,0,W,H);}return true;
}
