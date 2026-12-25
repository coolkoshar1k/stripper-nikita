// Part 2 · Chapter 4: the second half of the winter dream (prefix p24d too): the frozen blood-red lake, the run to the house, the old wooden house inside.
// Lake: thin ice in cells. Standing still or running breaks it, walking is safe. Nagrada swims under the ice and strikes from below: a red circle shows where.
// Chase: starts after the third fire. Hiding no longer helps; lanterns light up along the way to the house.
'use strict';
const P24D_HIT=1.25; // seconds between the red circle and the strike
const P24D_CELL=56,P24D_LCOLS=Math.ceil(P24D_W/P24D_CELL),P24D_LROWS=Math.ceil((P24D_LAKE.y1-P24D_LAKE.y0)/P24D_CELL);
const p24dShoreN=x=>P24D_LAKE.y0+Math.sin(x*.0061)*26+Math.sin(x*.019)*9,p24dShoreS=x=>P24D_LAKE.y1+Math.sin(x*.0053+2)*26+Math.sin(x*.023)*8;
function p24dOnLake(x,f){return f>p24dShoreN(x)&&f<p24dShoreS(x);}
function p24dLakeNew(){ // 0 fresh … 1 broken; some cells are cracked or open from the start
 let s=808;const r=()=>(s=(s*16807)%2147483647)/2147483647,c=new Float32Array(P24D_LCOLS*P24D_LROWS);
 for(let i=0;i<c.length;i++){const q=r();c[i]=q<.1?1:q<.3?.4:0;}return {c,t:0,g:null,hit:null,next:1.6,in:false};
}
const p24dCell=(x,f)=>{const i=Math.floor(x/P24D_CELL),j=Math.floor((f-P24D_LAKE.y0)/P24D_CELL);return i<0||j<0||i>=P24D_LCOLS||j>=P24D_LROWS?-1:j*P24D_LCOLS+i;};
function p24dHole(x,f){const D=p24.d;if(!D||!D.lake||!p24dOnLake(x,f))return false;const k=p24dCell(x,f);return k>=0&&D.lake.c[k]>=1;}
function p24dBreakAt(x,f,r){const L=p24.d.lake;for(let dy=-r;dy<=r;dy+=20)for(let dx=-r;dx<=r;dx+=20)if(dx*dx+dy*dy<=r*r&&p24dOnLake(x+dx,f+dy)){const k=p24dCell(x+dx,f+dy);if(k>=0)L.c[k]=1;}}
function p24dDrown(){const D=p24.d;if(D.lock||godOn)return;D.lock=true;D.sunk=.001;actors.nikita.visible=false;p2Sound('p2_glass.wav',1.2);p24After(()=>p2FadeTo(()=>{D.sunk=0;p24dRespawn();},'ЛЁД НЕ ВЫДЕРЖАЛ',1.4),700);}
// returns true while Nikita is on the ice (the walking Nagrada is gone then: he is below)
function p24dLakeUpdate(dt){
 const D=p24.d,L=D.lake,n=actors.nikita,f=n.y+P21_FEET,on=!D.hidden&&p24dOnLake(n.x,f);
 if(!on){if(L.in){L.in=false;L.g=null;L.hit=null;if(f<P24D_LAKE.y0+80)D.shore={x:n.x,y:n.y-16}; // the far bank is a respawn point until the third fire
  p24dGhost(n.x<P24D_W/2?n.x+800:n.x-800,n.y+(f<P24D_LAKE.y0+80?-650:650));D.g.grace=6;}return false;}
 if(!L.in){L.in=true;D.g=null;D.voice=null;L.g={x:n.x+(n.x<P24D_W/2?300:-300),y:(P24D_LAKE.y0+P24D_LAKE.y1)/2,a:0};L.next=1.1;L.hit=null;if(!L.said){L.said=true;p24Say('forestLake');}}
 const k=p24dCell(n.x,f),run=keys.shift&&n.moving,was=L.c[k];
 if(k>=0){L.c[k]=Math.min(1,was+dt*(!n.moving?.5:run?4.6:.34));if(Math.floor(was*3)<Math.floor(L.c[k]*3)&&(L.snd||0)<L.t){L.snd=L.t+.5;p2Sound('p2_crack.wav',run?.9:.45);}if(L.c[k]>=1&&!godOn){p24dDrown();return true;}}
 L.t+=dt;const g=L.g,dx=n.x-g.x,dy=f-g.y,d=Math.hypot(dx,dy)||1,sp=L.hit?40:Math.min(190,60+d*.8);g.x+=dx/d*sp*dt;g.y+=dy/d*sp*dt;g.y=clamp(g.y,p24dShoreN(g.x)+30,p24dShoreS(g.x)-24);g.a+=clamp(p24dTurn(Math.atan2(dy,dx),g.a),-dt*3,dt*3);
 if(L.hit){L.hit.t+=dt;if(L.hit.t>P24D_HIT){const h=L.hit;L.hit=null;L.next=1.1+Math.random()*1.1;D.shake=.5;p2Sound('p2_door_bang.wav',.8);const hit=Math.hypot(h.x-n.x,h.y-f)<42,own=p24dCell(n.x,f),keep=own>=0?L.c[own]:0;p24dBreakAt(h.x,h.y,20);
  if(hit)p24dDrown();else if(own>=0&&L.c[own]>=1)L.c[own]=Math.max(keep,.7);}}
 else if((L.next-=dt)<=0&&d<280){const lead=n.moving?.98:0,v={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[n.dir];L.hit={x:n.x+v[0]*125*lead,y:f+v[1]*125*lead,t:0};p2Sound('p2_giggle.wav',.5);}
 return true;
}
// ---------- the lake: baked once ----------
// Real ice: depth and murk from layered noise, plates split by long fractures (a bright line and its dark twin deeper down),
// frost clouds, wind-blown snow, bubbles frozen in columns, a pale shallow rim and a snow bank along the shore.
let P24D_LAKECV=null;
function p24dNoise(seed){ // smooth value noise, 0..1
 const g=new Float32Array(65536);let s=seed;for(let i=0;i<65536;i++){s=(s*16807)%2147483647;g[i]=s/2147483647;}
 return (x,y)=>{const X=Math.floor(x),Y=Math.floor(y);let u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(a,b)=>g[((b&255)<<8)|(a&255)],a=q(X,Y),b=q(X+1,Y),c=q(X,Y+1),d=q(X+1,Y+1);return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v;};
}
function p24dLakeArt(){
 if(P24D_LAKECV)return P24D_LAKECV;const h=P24D_LAKE.y1-P24D_LAKE.y0+100,oy=P24D_LAKE.y0-50,w2=P24D_W/2,h2=h/2,n=p24dNoise(97),n2=p24dNoise(4211);
 const fb=(x,y)=>n(x,y)*.5+n(x*2.1,y*2.1)*.27+n(x*4.3,y*4.3)*.15+n(x*8.7,y*8.7)*.08;
 // plate centres for the fractures (jittered grid)
 const G=84,pc=(i,j)=>{const a=n2(i*7.13+.5,j*3.71+.5),b=n2(i*2.37+40.5,j*9.19+.5);return [(i+.15+a*.7)*G,(j+.15+b*.7)*G*.62];};
 const small=p24dSprite(w2,h2,g=>{const im=g.createImageData(w2,h2),d=im.data;
  for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){
   const wx=x*2,wy=y*2+oy,dn=wy-p24dShoreN(wx),ds=p24dShoreS(wx)-wy,e=Math.min(dn,ds),k=(y*w2+x)*4;if(e<-1)continue;
   const m=fb(x*.011,y*.02),deep=fb(x*.03+9,y*.05+4),wind=n(x*.018+y*.004,y*.11)*.6+n2(x*.05,y*.3)*.4,cloud=fb(x*.021+30,y*.034+11),grain=n2(x*.9,y*.9);
   let r=30+m*78+deep*26,G1=3+m*13+deep*5,b=8+m*17+deep*6;
   // fractures: distance to the border between two plates
   const gi=Math.floor(x/G),gj=Math.floor(y/(G*.62)),qx=x+(n(x*.05,y*.05)-.5)*26,qy=y+(n2(x*.05,y*.05)-.5)*18;let f1=1e9,f2=1e9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=pc(gi+i,gj+j),v=Math.hypot(qx-p[0],(qy-p[1])*1.5);if(v<f1){f2=f1;f1=v;}else if(v<f2)f2=v;}
   const br=f2-f1,vis=n(x*.012+60,y*.02+8);if(br<1.5&&vis>.36){const t=(1-br/1.5)*(vis-.3)*1.5;r+=150*t;G1+=120*t;b+=124*t;}else if(br<5&&vis>.36){const t=(1-br/5)*.4;r*=1-t;G1*=1-t;b*=1-t;}
   const c=Math.max(0,cloud-.55)*3.1;r+=(196-r)*c*.5;G1+=(128-G1)*c*.5;b+=(136-b)*c*.5; // frost inside the ice
   const sn=Math.max(0,wind-.62)*4.2*Math.max(0,m-.2)*1.5;const S=Math.min(.85,sn);r+=(214-r)*S;G1+=(206-G1)*S;b+=(222-b)*S; // snow streaks
   if(e<54){const t=(1-e/54)**2*(.55+.45*deep);r+=(176-r)*t;G1+=(120-G1)*t;b+=(132-b)*t;} // shallow ice at the shore
   const q=(grain-.5)*13;d[k]=r+q;d[k+1]=G1+q*.6;d[k+2]=b+q*.7;d[k+3]=255;}
  g.putImageData(im,0,0);
  let s=515;const r=()=>(s=(s*16807)%2147483647)/2147483647,inside=(x,y)=>p24dOnLake(x*2,y*2+oy);
  // bubbles: stacked columns, smaller with depth
  for(let i=0;i<150;i++){const x=r()*w2,y=r()*h2;if(!inside(x,y))continue;const c=2+Math.floor(r()*5);for(let q=0;q<c;q++){const R=(1+r()*2.4)*(1-q*.12),X=x+(r()-.5)*12,Y=y-q*3.4;if(!inside(X,Y-3))continue;g.fillStyle='rgba(255,214,214,'+(.16-q*.02)+')';g.beginPath();g.ellipse(X,Y,R*1.5,R,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(255,240,240,.5)';g.fillRect(Math.round(X-R*.6),Math.round(Y-R*.6),1,1);}}
  // long hairline cracks with branches
  for(let i=0;i<34;i++){let x=r()*w2,y=r()*h2,a=(r()-.5)*1.1+(r()<.5?0:Math.PI);const go=(x,y,a,len,o)=>{for(let k=0;k<len;k++){a+=(r()-.5)*.34;x+=Math.cos(a);y+=Math.sin(a)*.6;if(!inside(x,y))return;g.fillStyle='rgba(255,232,234,'+o*(1-k/len*.7)+')';g.fillRect(Math.round(x),Math.round(y),1,1);g.fillStyle='rgba(12,0,3,'+o*.6+')';g.fillRect(Math.round(x),Math.round(y)+1,1,1);if(o>.3&&r()<.02)go(x,y,a+(r()<.5?-1:1)*(.5+r()*.6),len*.35,o*.6);}};go(x,y,a,90+r()*190,.62);}
 });
 return P24D_LAKECV=p24dSprite(P24D_W,h,g=>{g.imageSmoothingEnabled=false;g.drawImage(small,0,0,P24D_W,h);let s=99;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(const [fn,dir] of [[p24dShoreN,1],[p24dShoreS,-1]])for(let x=0;x<P24D_W;x+=4){const lip=8+n(x*.03,dir+5)*16+n2(x*.13,3)*6,y=fn(x)-oy,t=Math.round(lip/2)*2;
   if(dir>0){g.fillStyle='#8593b3';g.fillRect(x,y-4,4,t);g.fillStyle='#c9d4e8';g.fillRect(x,y-4,4,t-6);g.fillStyle='rgba(10,0,4,.42)';g.fillRect(x,y-4+t,4,6);}
   else{g.fillStyle='rgba(10,0,4,.3)';g.fillRect(x,y-t-2,4,4);g.fillStyle='#f0f5fd';g.fillRect(x,y-t,4,t+6);g.fillStyle='#d3dded';g.fillRect(x,y-t+6,4,t);}}
 });
}
function p24dHoles(D,x0,y0){
 const L=D.lake,C=P24D_CELL,j0=Math.max(0,Math.floor((y0-P24D_LAKE.y0)/C)-1),j1=Math.min(P24D_LROWS-1,Math.floor((y0+H-P24D_LAKE.y0)/C)+1),i0=Math.max(0,Math.floor(x0/C)-1),i1=Math.min(P24D_LCOLS-1,Math.floor((x0+W)/C)+1);
 // open water: neighbouring holes flow together. Three passes: the snowy rim, the broken edge of the ice, black water with floating pieces
 const holes=[];for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(L.c[j*P24D_LCOLS+i]>=1){const x=(i+.5)*C,q=P24D_LAKE.y0+(j+.5)*C;if(p24dOnLake(x,q))holes.push([x,q,i*733+j*97+11]);}
 const blob=(x,q,s0,R,dy)=>{let s=s0;const r=()=>(s=(s*16807)%2147483647)/2147483647;r();ctx.beginPath();for(let k=0;k<11;k++){const a=k/11*Math.PI*2,m=R*(.86+r()*.3);ctx.lineTo(x+Math.cos(a)*m,q+dy+Math.sin(a)*m*.82);}ctx.closePath();ctx.fill();};
 ctx.fillStyle='rgba(226,196,202,.55)';for(const [x,q,z] of holes)blob(x,q,z,C*.62,0);ctx.fillStyle='#7a2c34';for(const [x,q,z] of holes)blob(x,q,z,C*.57,1);ctx.fillStyle='#120207';for(const [x,q,z] of holes)blob(x,q,z,C*.55,6);
 for(const [x,q,z] of holes){const t=D.t*.8+z;ctx.fillStyle='rgba(150,34,44,.4)';ctx.fillRect(x-14+Math.sin(t)*3,q+8,18,2);ctx.fillRect(x-2+Math.sin(t*1.3)*4,q+15,13,2);ctx.fillStyle='#b98c94';ctx.save();ctx.translate(x+(z%19)-9,q+4+Math.sin(t)*1.6);ctx.rotate((z%7)*.4);ctx.fillRect(-6,-3,12,6);ctx.fillStyle='#e6cfd4';ctx.fillRect(-6,-3,12,2);ctx.restore();}
}
function p24dLakeDraw(D,x0,y0){
 const y=P24D_LAKE.y0-50,cv=p24dLakeArt(),L=D.lake;if(y0>y+cv.height||y0+H<y)return;const sy=Math.max(0,y0-y),hh=Math.min(cv.height-sy,H+10);ctx.drawImage(cv,Math.max(0,x0),sy,W,hh,Math.max(0,x0),y+sy,W,hh);
 // Nagrada under the ice
 if(L.g){const g=L.g,im=P2_IMG.nagrada_dark_front;ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.a+Math.PI/2);ctx.scale(1,1+Math.sin(D.t*5)*.04);ctx.globalAlpha=.62;if(p2ImgOk(im)){ctx.drawImage(im,-42+Math.sin(D.t*5)*3,-100,84,200);}ctx.restore();}
 const j0=Math.max(0,Math.floor((y0-P24D_LAKE.y0)/P24D_CELL)),j1=Math.min(P24D_LROWS-1,Math.floor((y0+H-P24D_LAKE.y0)/P24D_CELL)),i0=Math.max(0,Math.floor(x0/P24D_CELL)),i1=Math.min(P24D_LCOLS-1,Math.floor((x0+W)/P24D_CELL)),C=P24D_CELL;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const v=L.c[j*P24D_LCOLS+i];if(v<.2||v>=1)continue;const x=(i+.5)*C,q=P24D_LAKE.y0+(j+.5)*C;if(!p24dOnLake(x,q))continue;let s=i*733+j*97+11;const r=()=>(s=(s*16807)%2147483647)/2147483647;r();
  {ctx.strokeStyle='rgba(255,228,228,'+(.25+v*.6)+')';ctx.lineWidth=1.1+v;for(let k=0;k<2+v*5;k++){let a=r()*6.3,X=x+(r()-.5)*12,Y=q+(r()-.5)*12;ctx.beginPath();ctx.moveTo(X,Y);for(let z=0;z<3;z++){a+=(r()-.5);X+=Math.cos(a)*C*.2;Y+=Math.sin(a)*C*.18;ctx.lineTo(X,Y);}ctx.stroke();}}}
 p24dHoles(D,x0,y0);
 // Nikita's reflection
 {const n=actors.nikita;if(L.in&&n.visible&&p24dOnLake(n.x,n.y+P21_FEET+26)){const im=imgs['nikita_'+p22View(n.dir)];if(p2ImgOk(im)){const h=66,w=78*im.naturalWidth/im.naturalHeight;ctx.save();ctx.translate(n.x,n.y+P21_FEET+2);ctx.scale(1,-1);ctx.globalAlpha=.2;ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();}}}
 if(L.hit){const h=L.hit,k=h.t/P24D_HIT;ctx.save();ctx.translate(h.x,h.y);ctx.scale(1,.8);ctx.fillStyle='rgba(255,40,40,'+(.12+k*.3)+')';ctx.beginPath();ctx.arc(0,0,46*k,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(255,90,80,.9)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,46,0,Math.PI*2);ctx.stroke();ctx.restore();}
}
// what shines through the dark over the lake
function p24dLakeGlow(D,cx,cy){
 const y0=P24D_LAKE.y0+cy,y1=P24D_LAKE.y1+cy;if(y1<0||y0>H)return;const cv=p24dLakeArt(),y=P24D_LAKE.y0-50+cy,sy=Math.max(0,-y),hh=Math.min(cv.height-sy,H+10),sx=clamp(-cx,0,P24D_W-W);
 ctx.save();ctx.beginPath();for(let x=0;x<=W;x+=24)ctx.lineTo(x,p24dShoreN(x-cx)+cy);for(let x=W;x>=0;x-=24)ctx.lineTo(x,p24dShoreS(x-cx)+cy);ctx.clip();
 // the ice itself is faintly seen in the dark, and the red moon lies on it as a broken path of light
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.4;ctx.drawImage(cv,sx,sy,W,hh,0,Math.max(0,y),W,hh);ctx.globalAlpha=1;
 const mx=W*.7-(D.cam.x-P24D_W/2)*.12,g0=ctx.createRadialGradient(mx,y0-40,20,mx,y0-40,560);g0.addColorStop(0,'rgba(190,52,34,.42)');g0.addColorStop(1,'rgba(120,10,16,0)');ctx.save();ctx.translate(mx,0);ctx.scale(.42,1);ctx.translate(-mx,0);ctx.fillStyle=g0;ctx.fillRect(mx-700,0,1400,H);ctx.restore();
 for(let i=0;i<46;i++){const yy=y0+20+i*15+Math.sin(i*2.3)*5;if(yy<0||yy>H||yy>y1)continue;const a=.16+.14*Math.sin(D.t*1.5+i*1.9);ctx.fillStyle='rgba(255,140,100,'+Math.max(0,a*(1-i/52))+')';ctx.fillRect(Math.round(mx+Math.sin(i*4.7)*(14+i*1.6)-18),Math.round(yy),20+(i*17)%34,2);}
 // snow dust runs over the ice in the gusts
 const gu=.25+(D.gust||0);ctx.fillStyle='rgba(235,225,235,'+.1*gu+')';for(let i=0;i<26;i++){const x=((i*211+D.t*(90+gu*330)-D.cam.x)%(W+300)+W+300)%(W+300)-150,yy=y0+((i*97)%(y1-y0));ctx.beginPath();ctx.ellipse(x,yy,90+(i%5)*22,2.2,-.02,0,Math.PI*2);ctx.fill();}
 ctx.restore();
 // the holes must be seen in the dark
 ctx.save();ctx.globalAlpha=.62;ctx.translate(cx,cy);p24dHoles(D,-cx,-cy);ctx.restore();
 const L=D.lake;if(L.g){const g=L.g,im=P2_IMG.nagrada_dark_front; // his white face looks up through the ice
  ctx.save();ctx.translate(g.x+cx,g.y+cy);ctx.rotate(g.a+Math.PI/2);const q=ctx.createRadialGradient(0,-62,4,0,-62,52);q.addColorStop(0,'rgba(255,60,50,.32)');q.addColorStop(1,'rgba(255,0,0,0)');ctx.fillStyle=q;ctx.fillRect(-52,-114,104,104);
  if(p2ImgOk(im)){ctx.scale(1,1+Math.sin(D.t*5)*.04);ctx.globalAlpha=L.hit?.78:.46;ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*.31,-42+Math.sin(D.t*5)*3,-100,84,62);}ctx.restore();}
 if(L.hit){ctx.strokeStyle='rgba(255,80,70,'+(.4+.4*Math.sin(D.t*16))+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(L.hit.x+cx,L.hit.y+cy,46,37,0,0,Math.PI*2);ctx.stroke();}
}

// ---------- the run to the house ----------
const P24D_LAMPS=(()=>{const a=[];for(let i=1;i<P24D_RUN.length;i++){const p=P24D_RUN[i-1],q=P24D_RUN[i],d=Math.hypot(q.x-p.x,q.y-p.y),n=Math.max(1,Math.round(d/230)),nx=-(q.y-p.y)/d,ny=(q.x-p.x)/d;for(let k=1;k<=n;k++){const s=(a.length%2?1:-1)*44;a.push({x:Math.round(p.x+(q.x-p.x)*k/n+nx*s),y:Math.round(p.y+(q.y-p.y)*k/n+ny*s*.6),d:0});}}let s=0,L=P24D_RUN[0];for(const l of a){s+=Math.hypot(l.x-L.x,l.y-L.y);l.d=s;L=l;}return a.slice(0,-1);})();
function p24dChaseStart(){
 const D=p24.d,n=actors.nikita;if(D.chase||p24.scene!=='forest')return;D.hidden=null;n.visible=true;D.voice=null;
 const p=p24dOpen(n.x+120,n.y+430);D.g={x:p.x,y:p.y,dir:'up',look:-Math.PI/2,mode:'hunt',goal:null,wait:0,alert:2,lost:0,moving:true,walkPhase:0,side:1,stuck:0,grace:0,h:196};
 D.chase={t:0,lit:0};D.shake=1;p2.stamina=100;p2Sound('p2_giggle.wav',1.5);p24Obj();p24Say('forestChase');
}
function p24dChaseUpdate(dt){
 const D=p24.d,g=D.g,n=actors.nikita;D.chase.t+=dt;const d=p24dDist(g,n);D.shake=Math.max(D.shake,clamp((300-d)/900,0,.3));
 while(D.chase.lit<P24D_LAMPS.length&&p24dDist(P24D_LAMPS[D.chase.lit],{x:n.x,y:n.y+P21_FEET})<330){D.chase.lit++;p2Sound('p2_ignite.wav',.35);}
 p24dWalk(g,n,d>420?300:d>190?196:143,dt);if(d<44&&!godOn)p24dCaught();
}

// ---------- the old wooden house, inside ----------
const P24I={x:200,y:96,w:560,h:420,door:{x:480,y:470},table:{x:500,y:300}},P24I_SOLID=[[236,100,88,110],[430,268,130,58],[640,190,92,140],[620,100,90,66],[230,370,70,74]];
function p24iBlocked(x,y){const f=y+P21_FEET;if(x<P24I.x+34||x>P24I.x+P24I.w-34||f<P24I.y+92||f>P24I.y+P24I.h-8)return true;return P24I_SOLID.some(r=>x>r[0]-8&&x<r[0]+r[2]+8&&f>r[1]&&f<r[1]+r[3]);}
function p24dHouse(){const D=p24.d,n=actors.nikita;p24.scene='izba';p24.step='izba';n.x=P24I.door.x;n.y=P24I.door.y-8;n.dir='up';n.visible=true;n.moving=false;D.lock=false;D.g=null;D.chase=null;D.voice=null;D.face=0;D.shake=0;D.hidden=null;p24Obj();p24After(()=>p24Say('forestHouse'),900);}
function p24iDraw(){
 const D=p24.d,n=actors.nikita,R=P24I;ctx.fillStyle='#07060a';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#24180f';ctx.fillRect(R.x-14,R.y-14,R.w+28,R.h+28);
 for(let x=R.x;x<R.x+R.w;x+=64){c2Atlas('lrk_floorswalls_LRK',144,48,64,32,x,R.y,Math.min(64,R.x+R.w-x),44);c2Atlas('lrk_floorswalls_LRK',80,48,64,32,x,R.y+44,Math.min(64,R.x+R.w-x),32);}
 for(let y=R.y+76;y<R.y+R.h;y+=48)for(let x=R.x;x<R.x+R.w;x+=64)c2Atlas('lrk_floorswalls_LRK',16,80,64,Math.min(48,R.y+R.h-y),x,y,Math.min(64,R.x+R.w-x),Math.min(48,R.y+R.h-y));
 // old age: dark boards, gaps, snow blown in through the holes, cobwebs
 ctx.fillStyle='rgba(22,16,16,.42)';ctx.fillRect(R.x,R.y,R.w,R.h);let s=71;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<9;i++){const x=R.x+20+r()*(R.w-90),y=R.y+100+r()*(R.h-140);ctx.fillStyle='#0b0708';ctx.fillRect(x,y,26+r()*44,4+r()*5);ctx.fillStyle='rgba(120,86,56,.6)';ctx.fillRect(x-3,y-2,9,2);}
 for(const [x,y,w,h] of [[R.x+R.w-70,R.y+R.h-26,84,20],[R.x+66,R.y+100,70,15],[R.x+350,R.y+R.h-14,90,13]]){ctx.fillStyle='rgba(222,232,248,.8)';ctx.beginPath();ctx.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(x-6,y-3,w/3,h/3.4,0,0,Math.PI*2);ctx.fill();}
 ctx.strokeStyle='rgba(230,232,240,.3)';ctx.lineWidth=1;for(const [x,y,d] of [[R.x,R.y+2,1],[R.x+R.w,R.y+2,-1]]){for(let i=0;i<5;i++){const a=i/4*Math.PI/2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*70*d,y+Math.sin(a)*60);ctx.stroke();}for(const k of [22,40,58]){ctx.beginPath();for(let i=0;i<5;i++){const a=i/4*Math.PI/2;ctx.lineTo(x+Math.cos(a)*k*d,y+Math.sin(a)*k*.86);}ctx.stroke();}}
 // a window boarded up, the blood sky behind it
 {const x=R.x+196,y=R.y+10;ctx.fillStyle='#2a1a10';ctx.fillRect(x-5,y-5,98,58);const g=ctx.createLinearGradient(0,y,0,y+48);g.addColorStop(0,'#5e0a12');g.addColorStop(1,'#d2432a');ctx.fillStyle=g;ctx.fillRect(x,y,88,48);for(const [a,q] of [[-.16,16],[.12,34]]){ctx.save();ctx.translate(x+44,y+q);ctx.rotate(a);ctx.fillStyle='#5b3d26';ctx.fillRect(-52,-6,104,12);ctx.fillStyle='#7d5838';ctx.fillRect(-52,-6,104,3);ctx.restore();}}
 ctx.fillStyle='#160d08';ctx.fillRect(R.door.x-34,R.y+R.h-6,68,20);c2Atlas('lrk_livingroom_LRK',336,256,64,16,R.door.x-46,R.y+R.h-32,92,24);
 const L=[],add=(y,d)=>L.push({y,d});
 add(208,()=>c2Atlas('lrk_livingroom_LRK',528,80,32,48,240,96,76,114));add(330,()=>c2Atlas('br_beds_BR',64,24,48,56,640,210,96,112));add(166,()=>c2Atlas('br_wardrobes_BR',208,24,48,40,622,104,86,62));
 add(442,()=>{for(let i=0;i<5;i++)p24dStick(262+(i%2)*12,436-i*11,1.1);});
 add(326,()=>{c2Atlas('lrk_livingroom_LRK',16,160,48,32,430,250,128,78);for(const x of [474,516]){ctx.fillStyle='#e8e0cc';ctx.fillRect(x-6,266,12,10);ctx.fillStyle='#8a4a22';ctx.fillRect(x-5,266,10,3);ctx.strokeStyle='rgba(255,255,255,.45)';const t=elapsed*2+x;ctx.beginPath();ctx.moveTo(x,262);ctx.quadraticCurveTo(x+5*Math.sin(t),252,x,242);ctx.stroke();}
  ctx.fillStyle='#efe6cf';ctx.fillRect(492,250,7,18);ctx.fillStyle='#ffd878';ctx.beginPath();ctx.ellipse(495.5,244+Math.sin(elapsed*9),3,7,0,0,Math.PI*2);ctx.fill();});
 add(262,()=>{c6DrawSitting(P2_IMG.nagrada_front,495,256,96);drawName(495,190,p23NagName());});
 add(n.y+P21_FEET,()=>drawActor('nikita',n));L.sort((a,b)=>a.y-b.y);for(const l of L)l.d();
 const fl=Math.sin(elapsed*8)*7;p2DrawNight(.8,[{x:n.x,y:n.y+8,r:130,a:.55},{x:496,y:262,r:230+fl,a:.92},{x:278,y:176,r:96+fl,a:.6}],[]);
 ctx.fillStyle='rgba(255,130,40,.05)';ctx.fillRect(0,0,W,H);
 if(!dialogueOpen&&!p2.fade&&!D.end&&p21Near(n,{x:495,y:300},120))p21Marker(495,172,'ПОДОЙТИ · E');
}
