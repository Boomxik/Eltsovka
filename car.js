/* Two linked views, with a bounded cache of decoded WebP frames.
   0–539 = orbit. The next three runs of 84 frames are hinged parts. */
window.createCar=function(canvas){
 'use strict';
 const N=540, L=84, mod=n=>(n%N+N)%N;
 const version='full';
 const url = i => window.hdFrames[i];
 const $=s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const stage=$('.auto'), hero=$('.hero'), tools=$('.partTools'), shut=$('#shut');
 const spots=[...stage.querySelectorAll('.spot')], hit=[...stage.querySelectorAll('.panels i')];
 const cover=$('.beauty img'),intro=$('#introSpin');
 const modest=(navigator.deviceMemory||8)<=4 || (navigator.hardwareConcurrency||8)<=4 ||
  navigator.connection?.saveData || /(^|-)2g|3g/.test(navigator.connection?.effectiveType||'');
 let eco=version==='lite'||!!modest, lite=eco&&version!=='full';
 let frame=0,last=0,slow=0,loads=0,idle=0,rescue=0;
 const cache=new Map();
 function schedule(){
  if(document.hidden)return;
  if(!frame)frame=requestAnimationFrame(tick);
  // Only for visible, actively opening or closing panels on stalled displays.
  if(part&&top.enabled&&!rescue)rescue=setTimeout(function resume(){
   rescue=0;
   if(!frame||!part||document.hidden||!top.enabled)return;
   cancelAnimationFrame(frame);tick(performance.now());
  },eco?40:46);
 }
 function trim(limit){
  for(const [key,entry] of cache){
   if(cache.size<=limit)break;
   if(entry.ready||entry.failed)cache.delete(key);
  }
 }
 function profile(){
  document.documentElement.dataset.motion=eco?'eco':'full';
  trim(eco?8:15);
 }
 profile();
 function get(i,optional=false){
  if(cache.has(i)){
   const entry=cache.get(i);
   cache.delete(i);cache.set(i,entry);
   return entry.ready?entry.im:null;
  }
  const slots=eco?3:6;
  if(loads>=slots-(optional?1:0))return null;
  const im=new Image(),obj={im};
  trim((eco?8:15)-1);cache.set(i,obj);loads++;
  const done=ok=>{
   if(obj.ready||obj.failed)return;
   loads--;obj.ready=ok;obj.failed=!ok;
  };
  im.decoding='async';
  im.onerror=()=>done(false);
  if(!im.decode)im.onload=()=>done(true);
  im.src=url(i);
  if(im.decode)im.decode().then(()=>done(true),()=>done(!!im.naturalWidth));
  return null;
 }
 function view(el){return {el,ctx:el.getContext('2d'),pos:0,goal:0,dirty:true,enabled:false}}
 const top=view(intro),bottom=view(canvas);
 let part=0,opening=false,step=0,clock=0,base=0;
 // Match door seams across the front, three-quarter, and side views.
 function place(p){
  const u=Math.min(1,Math.max(0,p/90));
  const k=(a,b,c)=>u<.5?a+(b-a)*2*u:b+(c-b)*(2*u-1);
  const pins=[[k(31,23,18),k(42,40,39)],[k(67,51,40),51],[k(80,71,61),k(47,50,51)]];
  const polys=[
   [k(10,6,6),49,k(32,31,29),32,k(59,41,31),36,k(40,20,7),55],
   [k(59,40,29),38,k(65,53,40),16,k(72,63,53),15,k(75,61,50),61,k(59,40,29),70],
   [k(72,63,53),15,k(80,73,62),16,k(86,82,75),30,k(84,78,69),49,k(81,74,65),59,k(75,61,50),61]
  ];
  spots.forEach((s,i)=>{
   s.style.left=pins[i][0]+'%';s.style.top=pins[i][1]+'%';
   const coords=polys[i];
   hit[i].style.clipPath='polygon('+coords.map((v,j)=>v+'%'+(j%2&&j<coords.length-1?',':' ')).join('')+')';
  });
 }
 // Each refresh draws one sharp pose. The backing store only covers the car.
 function paint(v,img,index,still=false){
  if(v.index===index&&!v.dirty)return;
  const el=v.el,c=v.ctx;
  const w=Math.min(el.clientWidth,el.clientHeight*2);
  if(!w)return;
  const cap=still?(lite?1200:2048):(lite?736:v===top?(eco?1280:1536):1024);
  const cw=2*Math.ceil(Math.min(w*(window.devicePixelRatio||1),cap)/2),ch=cw/2;
  if(el.width!==cw){el.width=cw;el.height=ch}
  c.imageSmoothingEnabled=true;
  c.imageSmoothingQuality=still?'high':'low';
  c.clearRect(0,0,cw,ch);c.drawImage(img,0,0,cw,ch);
  v.index=index;
  if(v===top){
   intro.style.opacity='1';cover.style.opacity='0';
   if(!part)place(index);
  }
 }
 function home(){
  intro.style.opacity='0';cover.style.opacity='1';top.dirty=false;top.index=null;place(0);
 }
 function move(v,dt){
  if(!v.enabled)return false;
  const d=v.goal-v.pos;
  if(!v.dirty&&!d)return false;
  const dir=Math.sign(d)||1;
  const stride=Math.min(dt*(Math.abs(d)>70?.54:.24),Math.abs(d)*(1-Math.exp(-dt/(v===top?92:72))));
  const p=reduced.matches||Math.abs(d)<.18?v.goal:v.pos+dir*stride;
  if(v===top&&p===0){v.pos=0;home();return false}
  const inc=eco?2:1,near=Math.round(p/inc)*inc;
  const idx=mod(near);
  if(idx!==v.index||v.dirty){
   const img=get(idx);
   if(!reduced.matches&&Math.abs(d)>.5){
    const jump=Math.max(inc,Math.round(stride/inc)*inc);
    for(let n=1;n<=(eco?2:5);n++){
     const next=near+n*dir*jump;
     if(v===top&&(next<0||next>90))break;
     get(mod(next),true);
    }
   }
   if(!img){
    if(cache.get(idx)?.failed){v.pos=v.goal;return false}
    // Avoid accumulating drag lag when an intermediate pose misses the deadline.
    if(!part&&p!==v.goal){
     for(let j=near-dir*inc;(j-v.pos)*dir>0;j-=dir*inc){
      const available=cache.get(mod(j));
      if(available?.ready){paint(v,available.im,mod(j));break}
     }
     v.pos=p;
    }
    return true;
   }
   paint(v,img,idx);
  }
  v.pos=p;v.dirty=false;
  return v.goal!==p;
 }
 function updateButtons(){
  hero.classList.toggle('inspect',!!part);tools.hidden=!part;
  tools.querySelectorAll('[data-tour]').forEach(b=>b.hidden=+b.dataset.tour!==(part===3?2:1));
  spots.forEach(s=>s.disabled=!!part);
 }
 function finish(){
  const focus=document.activeElement===shut;
  const button=spots.find(s=>+s.dataset.part===part);
  part=0;opening=false;step=clock=0;if(!top.pos)home();updateButtons();top.goal=base;
  if(focus&&button)button.focus({preventScroll:true});
 }
 function action(dt){
  if(!opening&&!step){finish();return top.pos!==base}
  if(top.pos!==0){move(top,Math.min(dt*1.65,550));return true}
  if(opening&&step===L&&!top.dirty)return false;
  const dir=opening?1:-1,end=opening?L:0;
  // The playhead advances by elapsed time, independently of slow image decoding.
  const inc=eco?2:1,rate=part===3&&!eco?.048:.06;
  clock=reduced.matches?end:Math.max(0,Math.min(L,clock+dir*dt*rate));
  if(!opening&&clock<.5){finish();return base!==0}
  const key=i=>N+(part-1)*L+i-1;
  const i=Math.max(inc,Math.round(clock/inc)*inc);
  let pose=i,img=get(key(i));
  if(!img&&cache.get(key(i))?.failed){
   if(opening&&i<L){clock=L;return true}
   finish();return base!==0
  }
  // Draw only a decoded pose that advances in the requested direction.
  if(!img&&!reduced.matches){
   for(let j=i-dir*inc;j>0&&j<=L&&(j-step)*dir>0;j-=dir*inc){
    const candidate=cache.get(key(j));
    if(candidate?.ready){img=candidate.im;pose=j;break}
   }
  }
  if(!reduced.matches){
   const jump=Math.min(8,Math.max(inc,Math.round(dt*rate/inc)*inc));
   for(let j=1;j<=(eco?2:5);j++){
    const k=i+j*dir*jump;if(k>0&&k<=L)get(key(k),true);
   }
  }
  if(img){
   paint(top,img,key(pose),pose===L);
   step=pose;top.dirty=false;
  }
  return step!==end;
 }
 function tick(now){
  frame=0;clearTimeout(rescue);rescue=0;
  if(document.hidden)return;
  const elapsed=last?now-last:1000/(eco?30:60);
  if(eco&&elapsed<31){schedule();return}
  if(!eco&&last){
   slow=Math.max(0,slow+(elapsed>26?2:-1));
   if(slow>=16){
    eco=true;lite=version!=='full';cache.clear();profile();
    top.dirty=bottom.dirty=true;
   }
  }
  const dt=elapsed;last=now;
  const moving=top.enabled&&(part?action(dt):move(top,dt));
  const spinning=move(bottom,dt);
  if(moving||spinning)schedule();
  else{
   last=0;
   clearTimeout(idle);
   idle=setTimeout(()=>{if(!frame)trim(2)},950);
  }
 }
 function open(i,keyboard){
  if(part)return;
  part=i;opening=true;top.goal=0;updateButtons();
  if(!reduced.matches)get(N+(part-1)*L+(eco?1:0));
  if(keyboard)shut.focus({preventScroll:true});
  schedule();
 }
 function close(){if(part&&opening){clock=step;opening=false;schedule()}}
 spots.forEach((b,j)=>{
  const prime=()=>{if(!part&&!eco&&!reduced.matches)for(let k=0;k<3;k++)get(N+(+b.dataset.part-1)*L+k,true)};
  b.onpointerenter=hit[j].onpointerenter=b.onfocus=prime;
  b.onclick=e=>{e.stopPropagation();open(+b.dataset.part,e.detail===0)};
  hit[j].onclick=e=>{e.stopPropagation();open(+b.dataset.part,false)};
 });
 shut.onclick=close;
 tools.querySelectorAll('[data-tour]').forEach(button=>button.addEventListener('click',close));
 stage.addEventListener('click',close);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&part)close()});
 const obs=new ResizeObserver(()=>{top.dirty=bottom.dirty=true;schedule()});
 obs.observe(canvas);obs.observe(stage);
 top.enabled=true;place(0);
 let inTour=true;
 if('IntersectionObserver' in window){
  const visible=new IntersectionObserver(entries=>{
   for(const e of entries){
    if(e.target===stage){
     top.enabled=e.isIntersecting;
     if(!top.enabled&&part)finish();
    }else{
     inTour=e.isIntersecting;bottom.enabled=inTour&&bottom.started;
    }
   }
   schedule();
  },{rootMargin:'90px 0px'});
  visible.observe(stage);visible.observe(canvas);
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(frame);clearTimeout(rescue);rescue=frame=last=0;trim(0)}
  else schedule();
 });
 return {
  spin(t){
   const wanted=t*90;
   // Keep the selected part open during scroll inertia. The visibility observer resets it on exit.
   base=wanted;
   if(!part&&top.goal!==base){top.goal=base;schedule()}
  },
  draw(angle){
   const goal=angle*N/(2*Math.PI);
   if(!bottom.enabled){bottom.pos=goal;bottom.dirty=true}
   else if(Math.abs(goal-bottom.goal)>N/2){
    bottom.pos+=N*Math.round((goal-bottom.pos)/N);
    bottom.dirty=true;
   }
   bottom.goal=goal;bottom.started=true;bottom.enabled=inTour;if(inTour)schedule();
  }
 };
};
