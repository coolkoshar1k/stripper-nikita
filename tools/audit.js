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
 errors:[],
 // --- short forms, so a check is one line (all of them work in the game's scope) ---
 g:code=>__dev.c3(code),
 skip:()=>__dev.c3('(()=>{let i=0;while(dialogueOpen&&i++<99)nextDialogue();})()'),
 // Part 2: open a stage of a chapter at once, without fades and dialogues: audit.p2('ch3','dream','pools')
 p2(ch,stage,step=''){this.g(`p2GameOverShown=false;p2Begin({version:2,chapter:'${ch}',route:'good',data:${stage?`{stage:'${stage}',step:'${step}'}`:'null'}})`);this.g('p2.fade=null');this.tick(45);this.skip();this.tick(3);},
 // put the controlled hero of chapter 3 at feet coordinates (x,y); act=true also presses E
 at(x,y,act){this.g(`(()=>{const a=p23Lead();a.x=${x};a.y=${y}-P21_FEET;${act?'p23Interact();':''}})()`);},
 // average ms per frame (with a readback, so the numbers are higher than in the game; compare, do not trust absolutes)
 perf(n=20,pre=''){return this.g(`(()=>{const a=performance.now();for(let i=0;i<${n};i++){${pre};render();ctx.getImageData(0,0,1,1);}return +((performance.now()-a)/${n}).toFixed(1);})()`);},
 // many frames in ONE picture (one Read instead of eight): audit.sheet('name',[()=>audit.p2('ch3','town'), ...])
 async sheet(name,steps,cols=3,scale=.5){const c=document.querySelector('canvas'),w=c.width*scale,h=c.height*scale,o=document.createElement('canvas');o.width=w*Math.min(cols,steps.length);o.height=h*Math.ceil(steps.length/cols);const g=o.getContext('2d');
  for(let i=0;i<steps.length;i++){await steps[i]();this.g('render()');g.drawImage(c,(i%cols)*w,Math.floor(i/cols)*h,w-2,h-2);}
  await fetch('/__shot?name='+name,{method:'POST',body:o.toDataURL('image/png')});return '.claude/shots/'+name+'.png';},
 // art from Gemini on #FF00FF: cut the background, crop, save to .claude/shots. views>1 splits a character sheet (front,back,left,right).
 //   await audit.cut('assets/part2/miami/src/cat.jpg','miami_cat',{max:400});  await audit.cut('…/x.jpg','x',{max:240,views:['front','back','left','right']})
 async cut(src,name,{max=400,views=null}={}){
  const im=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('no '+src));i.src=src;}),w=im.width,h=im.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(im,0,0);
  const d=g.getImageData(0,0,w,h),p=d.data,seen=new Uint8Array(w*h),st=[],strong=i=>{const r=p[i*4],G=p[i*4+1],b=p[i*4+2];return r>165&&b>165&&G<120&&Math.abs(r-b)<75;},bg=i=>{const r=p[i*4],G=p[i*4+1],b=p[i*4+2];return strong(i)||(r>95&&b>105&&G<70&&Math.abs(r-b)<60);};
  for(let x=0;x<w;x++)st.push(x,(h-1)*w+x);for(let y=0;y<h;y++)st.push(y*w,y*w+w-1);
  while(st.length){const i=st.pop();if(seen[i]||!bg(i))continue;seen[i]=1;p[i*4+3]=0;const x=i%w,y=(i/w)|0;if(x>0)st.push(i-1);if(x<w-1)st.push(i+1);if(y>0)st.push(i-w);if(y<h-1)st.push(i+w);}
  for(let i=0;i<w*h;i++)if(strong(i))p[i*4+3]=0;
  for(let k=0;k<2;k++){const kill=[];for(let i=0;i<w*h;i++){if(!p[i*4+3])continue;const x=i%w;if(!((x>0&&!p[i*4-1])||(x<w-1&&!p[i*4+7])||(i>=w&&!p[(i-w)*4+3])||(i<w*h-w&&!p[(i+w)*4+3])))continue;const r=p[i*4],G=p[i*4+1],b=p[i*4+2];if(r-G>50&&b-G>35&&Math.abs(r-b)<60)kill.push(i);}for(const i of kill)p[i*4+3]=0;}
  g.putImageData(d,0,0);const spans=[];if(views){let s=-1;for(let x=0;x<=w;x++){let n=0;if(x<w)for(let y=0;y<h;y++)if(p[(y*w+x)*4+3]>40)n++;if(n>2&&s<0)s=x;if(n<=2&&s>=0){if(x-s>20)spans.push([s,x]);s=-1;}}}else spans.push([0,w]);
  const out=[];for(let q=0;q<spans.length;q++){let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=spans[q][0];x<spans[q][1];x++)if(p[(y*w+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
   const cw=x1-x0+1,ch=y1-y0+1,s=Math.min(1,max/(views?ch:Math.max(cw,ch))),o=document.createElement('canvas');o.width=Math.round(cw*s);o.height=Math.round(ch*s);const og=o.getContext('2d');og.imageSmoothingQuality='high';og.drawImage(c,x0,y0,cw,ch,0,0,o.width,o.height);
   const n=views?name+'_'+(views[q]||q):name;await fetch('/__shot?name='+n,{method:'POST',body:o.toDataURL('image/png')});out.push(n+' '+o.width+'x'+o.height);}return out.join(', ');},
 // Phone checks (open ?dev&touch in a small window). fit(): shows every dialogue line and choice once and lists the ones whose window does not fit; the text is not printed.
 fit(){
  this.g("state='playing';$('title-screen').style.display='none';$('hud').style.display='block'");const res=[],box=document.getElementById('dialogue');let n=0;
  for(const o of Object.keys(window).filter(k=>/DIALOG/i.test(k)&&window[k]&&typeof window[k]==='object'))for(const k in window[o]){if(typeof window[o][k]!=='string')continue;window.__s=window[o][k];
   this.g('parseDialogueText(window.__s)').forEach((l,i)=>{window.__l=l;this.g("dialogueQueue=[{...window.__l,cond:null,audio:null}];dialogueIndex=0;choiceIndex=0;dialogueOpen=true;$('dialogue').classList.add('visible');showDialogueLine()");n++;
    const r=box.getBoundingClientRect(),c=document.getElementById('continue').getBoundingClientRect(),bad=[];if(r.top<0)bad.push('top '+Math.round(r.top));if(r.bottom>innerHeight)bad.push('bottom');if(c.bottom>r.bottom+1)bad.push('button outside');if(box.scrollHeight>box.clientHeight+2)bad.push('scroll');if(r.height>innerHeight*.62)bad.push('high '+Math.round(r.height));if(bad.length)res.push(o+'.'+k+' #'+i+': '+bad.join(', '));});}
  this.g("dialogueOpen=false;$('dialogue').classList.remove('visible')");return n+' lines, '+res.length+' bad'+(res.length?': '+res.slice(0,30).join('; '):'');},
 // layout(): buttons that are off the screen, under something else or too small for a finger
 layout(){
  const out=[];for(const e of document.querySelectorAll('button,input,#objective,#dialogue')){const s=getComputedStyle(e),r=e.getBoundingClientRect(),n=e.id||e.textContent.slice(0,14);if(s.display==='none'||s.visibility==='hidden'||r.width<4||e.closest('.p2-panel,.panel,.end-panel'))continue;
   if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1){out.push('off '+n);continue;}if(e.tagName!=='BUTTON')continue;
   const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(t&&t!==e&&!e.contains(t))out.push(n+' under '+(t.id||t.className||t.tagName));if(Math.min(r.width,r.height)<26)out.push('small '+n+' '+Math.round(r.width)+'x'+Math.round(r.height));}
  return '['+document.body.className.replace('touch','').trim()+'] '+(out.join('; ')||'ok');}
};
window.addEventListener('error',e=>audit.errors.push(e.message));
'audit loaded';
