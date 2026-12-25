// QA only: a player that looks ahead with a human delay. window.__fight(mode,phase,{react,trust}) -> result line
window.__fight=function(mode,phase,o){
 const react=o.react||.25,seeT=new Map();let t=0,deaths=0,hurt=0,lastHp=100,think=0,cur=[0,0],times=[],pt=0,ph=phase;const B0=()=>p25b;
 const dirs=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[.707,-.707],[-.707,.707],[-.707,-.707]];
 const danger=(x,y,tau)=>{const B=p25b;let d=0;const py=y+16,F=py+18;for(const h of B.H){const age=(seeT.get(h)||0);if(age<react)continue;const T=h.t+tau,live=h.warn!==undefined&&T>h.warn-.06&&T<h.warn+h.act+.05,soon=h.warn!==undefined&&T>h.warn-.25&&T<h.warn+h.act;
   if(h.k==='bul'){const hx=h.x+h.vx*tau,hy=h.y+h.vy*tau,q=Math.hypot(hx-x,hy-py);if(q<h.r+13)d+=12;else if(q<h.r+34)d+=1.2;}
   else if(h.k==='col'){if((live||soon)&&Math.abs(x-h.x)<h.w/2+15)d+=live?14:3;}
   else if(h.k==='lane'){if((live||soon)&&Math.abs(F-h.y)<h.h/2+8)d+=live?14:3;}
   else if(h.k==='slam'){if(h.x!==null&&(live||soon)&&Math.hypot(x-h.x,(F-h.y)*1.3)<h.r+18)d+=live?16:3;}
   else if(h.k==='win'){if(h.x!==null&&(live||soon)&&Math.abs(x-h.x)<h.w/2+12&&Math.abs(F-h.y)<h.h/2+12)d+=live?14:3;}
   else if(h.k==='wave'){const hx=h.x+h.v*tau;if(Math.abs(x-hx)<48&&Math.abs(F-h.g)>h.gap-14)d+=14;else if(Math.sign(h.v)*(x-hx)>0&&Math.abs(x-hx)<330)d+=Math.abs(F-h.g)/60;}
   else if(h.k==='word'){const n=h.w.length;for(let i=0;i<n;i++){if(h.w[i]===' ')continue;const hx=h.x+h.v*tau+(h.v>0?-(n-1-i)*27:i*27);if(Math.hypot(hx-x,h.y-py)<26)d+=10;}}
   else if(h.k==='sword'){const k=Math.max(0,Math.min(1,(T-h.warn)/h.act)),a=Math.PI/2+h.d*(1.25-2.5*k);if(T>h.warn-.05&&T<h.warn+h.act){const dx=x-B.boss.x,dy=py-B.boss.y-14,al=dx*Math.cos(a)+dy*Math.sin(a),ac=Math.abs(dx*Math.sin(a)-dy*Math.cos(a));if(al>20&&al<485&&ac<34)d+=14;}}
   else if(h.k==='beam'){if(T>h.warn-.05&&T<h.warn+h.act){const [ex,ey]=p25bEye(h.ex),a=h.a+h.va*Math.max(0,T-Math.max(h.t,h.warn)),dx=x-ex,dy=py-ey,al=dx*Math.cos(a)+dy*Math.sin(a),ac=Math.abs(dx*Math.sin(a)-dy*Math.cos(a));if(al>0&&ac<36)d+=14;}}}
  const hu=B.boss.hunt;if(hu&&(hu.st==="aim"||hu.st==="rush")){const w=p25bWarn(.72),T=hu.st==="rush"?hu.t+w:hu.t,L=T+tau;if(hu.t>react||hu.st==="rush"){const dx=x-B.boss.x,dy=y+16-B.boss.y,al=dx*Math.cos(hu.a)+dy*Math.sin(hu.a),ac=Math.abs(dx*Math.sin(hu.a)-dy*Math.cos(hu.a));if(al>-40&&al<620&&ac<58)d+=L>w-.1?14:4;}}
  return d;};
 const start=p25.stage;while(t<(o.max||240)){t+=1/30;let g=0;while(dialogueOpen&&g++<99)nextDialogue();
  if(p2.fade){const f=p2.fade.cb;p2.fade=null;f&&f();}
  if(p25.stage!==start)break;const B=p25b;if(!B)break;if(B.phase!==ph){times.push(ph+':'+Math.round(t-pt)+'s');pt=t;ph=B.phase;if(o.one)break;}
  if(B.talk&&B.hp<=0&&lastHp>0){deaths++;}if(B.hp<lastHp-3)hurt++;lastHp=B.hp;
  for(const h of B.H)seeT.set(h,(seeT.get(h)||0)+1/30);
  if(B.go&&(think-=1/30)<=0){think=.08;const p=B.p,sp=228*(p25bHas('rusya')?1.2:1);let best=1e9,bd=[0,0];const s=B.sh.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0],goal=s&&B.held<(B.mode===2?2:1)?[s.x,s.y-35]:[480,455];
   for(const d of dirs){let c=0;for(const tau of [.1,.22,.36,.52,.72,.95]){const x=Math.max(86,Math.min(874,p.x+d[0]*sp*tau)),y=Math.max(227,Math.min(531,p.y+d[1]*sp*tau));c+=danger(x,y,tau)*(1.35-tau);}const x=p.x+d[0]*60,y=p.y+d[1]*60;c+=Math.hypot(goal[0]-x,goal[1]-y)/260;if(c<best){best=c;bd=d;}}
   cur=bd;const fl=B.fx.rotTo>2||B.fx.flipTo<0;if(Math.random()<(o.slip||0))cur=dirs[Math.floor(Math.random()*9)];else if(fl&&Math.random()<(o.slip||0)*1.6)cur=[-bd[0],-bd[1]];if(best>13&&Math.random()<1-(o.slip||0)*2&&B.dash.cd<=0&&!B.menu)window.__sp=true;}
  for(const k of ['w','a','s','d'])keys[k]=false;if(cur[0]>.3)keys.d=true;if(cur[0]<-.3)keys.a=true;if(cur[1]>.3)keys.s=true;if(cur[1]<-.3)keys.w=true;
  if(window.__sp){window.__sp=false;p25bKeyDown({preventDefault(){},repeat:false},' ');}
  if(B.held&&Math.random()<.06)p25bInteract();
  p25Timers(1/30);if(p25.scene==='battle'&&p25b)p25bUpdate(1/30);}
 for(const k of ['w','a','s','d'])keys[k]=false;times.push(ph+':'+Math.round(t-pt)+'s');return 'deaths '+deaths+' hits '+hurt+' time '+Math.round(t)+'s ['+times.join(' ')+'] -> '+p25.stage;};
