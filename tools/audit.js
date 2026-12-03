// Developer QA helper (not part of the game). In the page opened with ?dev: await fetch('tools/audit.js').then(r=>r.text()).then(eval)
// blocked(x,y) always takes the CHARACTER CENTRE (as the interaction distances do).
window.audit={
 // Flood fill over walkable centres from a start point. Checks the midpoint too, so thin walls are not skipped.
 bfs(blocked,Wd,Hd,start,step=8){
  const cols=Math.ceil(Wd/step),rows=Math.ceil(Hd/step),seen=new Uint8Array(cols*rows),q=[];
  const sx=Math.round(start.x/step),sy=Math.round(start.y/step);
  if(blocked(start.x,start.y))return {seen,cols,rows,step,startBlocked:true};
  seen[sy*cols+sx]=1;q.push(sx,sy);
  while(q.length){const cy=q.pop(),cx=q.pop();
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=cols||ny>=rows)continue;const k=ny*cols+nx;if(seen[k])continue;
    const wx=nx*step,wy=ny*step,mx=(cx+nx)/2*step,my=(cy+ny)/2*step;if(blocked(wx,wy)||blocked(mx,my))continue;seen[k]=1;q.push(nx,ny);}}
  return {seen,cols,rows,step,startBlocked:false};
 },
 reach(r,p,rad){const s=r.step;for(let y=Math.floor((p.y-rad)/s);y<=Math.ceil((p.y+rad)/s);y++)for(let x=Math.floor((p.x-rad)/s);x<=Math.ceil((p.x+rad)/s);x++){if(x<0||y<0||x>=r.cols||y>=r.rows)continue;if(r.seen[y*r.cols+x]&&Math.hypot(x*s-p.x,y*s-p.y)<=rad)return true;}return false;},
 check(blocked,Wd,Hd,start,points,step=8){const r=this.bfs(blocked,Wd,Hd,start,step);if(r.startBlocked)return 'START BLOCKED at '+JSON.stringify(start);
  const bad=points.filter(p=>!this.reach(r,p,p.r||80)).map(p=>p.name+'@'+Math.round(p.x)+','+Math.round(p.y));return bad.length?'UNREACHABLE: '+bad.join('; '):'ok';},
 // Red = blocked centres over the current frame; camera = world point at the screen centre.
 overlay(blocked,camX,camY,step=6){const c=document.querySelector('canvas'),g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(255,0,0,.35)';
  for(let sy=0;sy<c.height;sy+=step)for(let sx=0;sx<c.width;sx+=step){const wx=camX-c.width/2+sx,wy=camY-c.height/2+sy;if(blocked(wx,wy))g.fillRect(sx,sy,step-1,step-1);}g.restore();},
 // Saves the frame at half size by default (a quarter of the image tokens); scale=1 for full detail.
 async shot(name,scale=.5){const c=document.querySelector('canvas'),o=document.createElement('canvas');o.width=c.width*scale;o.height=c.height*scale;const g=o.getContext('2d');g.drawImage(c,0,0,o.width,o.height);await fetch('/__shot?name='+name,{method:'POST',body:o.toDataURL()});return name;},
 // Start chapter N through the chapter gate with the developer password.
 async start(ch){const $=id=>document.getElementById(id);$('open-chapter-gate')?.click();$('chapter-gate-password').value='nikita_praym';$('chapter-gate-unlock').click();$('chapter-gate-select').value=String(ch);$('chapter-gate-start').click();await new Promise(z=>setTimeout(z,700));return 'chapter '+ch;},
 // Run N update frames (optionally holding a key, e.g. 'd') and redraw.
 tick(n=30,key){return __dev.c3(`(()=>{for(const q in keys)delete keys[q];${key?`keys['${key}']=true;`:''}for(let i=0;i<${n};i++)update(1/30);for(const q in keys)delete keys[q];render();})()`);},
 // Press E (interact) once, then run a few frames.
 e(n=5){document.dispatchEvent(new KeyboardEvent('keydown',{key:'e',bubbles:true}));document.dispatchEvent(new KeyboardEvent('keyup',{key:'e',bubbles:true}));return this.tick(n);},
 errors:[]
};
window.addEventListener('error',e=>audit.errors.push(e.message));
'audit loaded';
