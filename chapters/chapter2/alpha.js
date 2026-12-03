/* Глава 2: визуальный альфа-блок-аут. Отдельный модуль, не вмешивается в механику главы 1. */
(() => {
  'use strict';
  const scene = { active:false, x:468, y:292, time:18.95, elapsed:0 };
  const buildings = [
    [90,28,172,126],[340,-22,150,128],[548,76,176,132],[828,112,178,132],
    [112,470,190,126],[398,520,152,104],[636,450,180,126],[840,436,164,124]
  ];
  const trees = [[180,210,29],[455,190,27],[770,388,31],[235,418,30],[335,418,27],[480,405,28],[565,465,28],[910,220,35],[935,196,31],[930,168,28],[980,140,30]];
  const npcs = [[282,222],[704,276],[812,246]];
  function rect(ctx,x,y,w,h,fill,stroke){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);}}
  function text(ctx,s,x,y,size=12,color='#d8dcda',weight='600'){ctx.fillStyle=color;ctx.font=`${weight} ${size}px ui-monospace,Consolas,monospace`;ctx.fillText(s,x,y);}
  function draw(ctx,canvas,dt){
    scene.elapsed+=dt;
    if(scene.active){const speed=112*dt;if(window.__alphaKeys?.w)scene.y-=speed;if(window.__alphaKeys?.s)scene.y+=speed;if(window.__alphaKeys?.a)scene.x-=speed;if(window.__alphaKeys?.d)scene.x+=speed;scene.x=Math.max(18,Math.min(canvas.width-18,scene.x));scene.y=Math.max(18,Math.min(canvas.height-18,scene.y));}
    ctx.save();ctx.fillStyle='#182322';ctx.fillRect(0,0,canvas.width,canvas.height);
    // Flat blockout ground and lots of deliberately untextured space.
    rect(ctx,0,252,canvas.width,184,'#3b4545');rect(ctx,0,282,canvas.width,3,'#596261');rect(ctx,0,332,canvas.width,3,'#596261');
    // Side road / connector toward the next map segment.
    rect(ctx,742,286,218,108,'#514f48');for(let x=762;x<950;x+=48)rect(ctx,x,337,22,3,'#79766a');
    // Houses remain simple grey volumes in this chapter's alpha build.
    buildings.forEach(([x,y,w,h],i)=>{rect(ctx,x+7,y+8,w,h,'#101716');rect(ctx,x,y,w,h,'#596362','#8b9693');rect(ctx,x+10,y+12,w-20,18,'#747d7a');rect(ctx,x+w*.39,y+h*.63,w*.22,h*.37,'#343d3c');if(i%3===0)rect(ctx,x+22,y+42,24,24,'#434d4c');});
    // Simplified round tree crowns, as in the supplied rough reference.
    trees.forEach(([x,y,r],i)=>{ctx.fillStyle='#121918';ctx.beginPath();ctx.ellipse(x+3,y+r+7,r*.78,7,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=i%2?'#596362':'#626c6b';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#87918e';ctx.lineWidth=2;ctx.stroke();rect(ctx,x-4,y+r-1,8,13,'#414a49');});
    // Bus placeholder.
    rect(ctx,82,220,146,52,'#596362','#8c9693');rect(ctx,94,229,116,17,'#333d3c');for(let i=0;i<5;i++)rect(ctx,98+i*22,232,16,11,'#899390');ctx.fillStyle='#141918';ctx.beginPath();ctx.arc(112,273,10,0,Math.PI*2);ctx.arc(202,273,10,0,Math.PI*2);ctx.fill();
    // Neutral NPC markers.
    npcs.forEach(([x,y],i)=>{ctx.fillStyle='#aeb5b2';ctx.beginPath();ctx.arc(x,y-8,6,0,Math.PI*2);ctx.fill();rect(ctx,x-7,y,14,24,'#737d7a');text(ctx,'ЖИТЕЛЬ',x-24,y-25,7,'#aeb7b4','700');});
    // Sergey is deliberately retained as the existing simple player placeholder here.
    ctx.fillStyle='#080d0c';ctx.fillRect(scene.x-9,scene.y-2,20,23);ctx.fillStyle='#d5dad7';ctx.beginPath();ctx.arc(scene.x,scene.y-8,7,0,Math.PI*2);ctx.fill();rect(ctx,scene.x-8,scene.y,16,25,'#219bd4','#0c4e6a');text(ctx,'СЕРГЕЙ',scene.x-30,scene.y-29,9,'#e1e4e1','800');
    // Screenshot-like HUD panels.
    rect(ctx,0,0,272,68,'#080e0f');rect(ctx,0,0,272,68,'#080e0f','#303b3a');text(ctx,'ГЛАВА 2',14,22,10,'#9aa5a2','700');text(ctx,'Глава 1 — продолжение следует',14,48,13,'#e0e3e0','800');
    rect(ctx,824,8,126,42,'#080e0f','#303b3a');text(ctx,'18:57 · КИШЛАК',837,34,11,'#e0e3e0','700');
    rect(ctx,402,564,156,28,'#080e0f','#303b3a');text(ctx,'Первая сцена завершена',413,583,10,'#e0e3e0','600');
    text(ctx,'АЛЬФА · ПЛАНИРОВКА И ЗАГЛУШКИ',18,585,8,'#71807c','600');
    ctx.restore();
  }
  window.chapter2Alpha={scene,draw,start(){scene.active=true;},stop(){scene.active=false;}};
  window.__alphaKeys={};
  document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))window.__alphaKeys[({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'})[k]||k]=true;});
  document.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))window.__alphaKeys[({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'})[k]||k]=false;});
})();
