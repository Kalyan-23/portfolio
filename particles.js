// A projected field of small particles, with the original photo kept intact between bursts.
(() => {
  const canvas = document.querySelector('#particles');
  const source = document.querySelector('.portrait');
  const stage = document.querySelector('.art');
  const motion = document.querySelector('#motion');
  const controls = document.querySelector('.portrait-controls');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const {PI, cos, sin, sqrt, min, max, abs, exp, pow} = Math;
  const TAU = PI * 2, radius = 178, width = 640, height = 557;
  let seed = 2612;
  function random() {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    return seed/4294967296;
  }
  const clamp = v => min(1,max(0,v));
  const smooth = v => { v=clamp(v); return v*v*(3-2*v) };
  const pointer = {x:0,y:0,active:false,power:0};
  const palette = ['#2446fa','#3d56ff','#087fe6','#5446f6','#009fc9','#7d92ff'];
  const stars = Array.from({length:1650},(_,i)=>{
    const band=i%3;
    return {theta:random()*TAU,band,flow:.13+random()*.1,phase:random()*TAU,
      offset:(random()+random()+random()-1.5)*(band===2?75:24),
      z:(random()-.5)*36,size: .8+pow(random(),3)*3.2,
      color:palette[Math.floor(random()*palette.length)],dx:0,dy:0,vx:0,vy:0};
  });

  // Each fragment keeps its own source rectangle, depth, departure and return time.
  const fragments=[];
  const count=window.innerWidth<720?60:78;
  const step=radius*2/count, src=1/count;
  for(let j=0;j<count;j++)for(let i=0;i<count;i++){
    const x=(i+.5)*step-radius,y=(j+.5)*step-radius;
    const r=sqrt(x*x+y*y)/radius;
    if(r>.994)continue;
    const angle=Math.atan2(y,x);
    const flow=angle+random()*.9-.45;
    const distance=40+random()*102+70*(1-r);
    fragments.push({x,y,r,sx:i*src,sy:j*src,
      vx:cos(flow)*distance,vy:sin(flow)*distance,
      vz:(random()-.5)*320,spin:(random()-.25)*1.3,
      wait:(1-r)*.19+random()*.075,arrival:random()*.13,
      tint:palette[Math.floor(random()*palette.length)]});
  }
  // Sample the same two outlines as mark.svg. On each automatic cycle, part of
  // the cloud gathers at these targets while the rest floats around the mark.
  if(window.Path2D){
    const mark=new Path2D("M1 2h9v15L24 2h11L18 20l17 18H23L10 23v15H1z M29 20 45 2h11L40 20l16 18H44z");
    const pitch=count===60?1.08:.89;
    let n=0;
    for(let y=2.25;y<38;y+=pitch)for(let x=1.25;x<56;x+=pitch){
      if(!ctx.isPointInPath(mark,x,y))continue;
      const i=n+Math.floor(random()*(fragments.length-n));
      const part=fragments[i];
      fragments[i]=fragments[n];fragments[n++]=part;
      part.target={x:(x-28.5)*4.38,y:(y-20)*4.38,
        size:pitch*(3.1+random()*.87),delay:random()*.05,
        color:random()>.12?'#294eff':'#1778fd'};
    }
  }
  fragments.sort((a,b)=>a.vz-b.vz);

  // Keep the portrait clear on first paint, then automatically form KK and
  // return to the photo. Only time spent in view counts towards the loop.
  const firstHold=2.8, signatureDuration=3.8, photoHold=7.5;
  let phase=-firstHold;
  let playing=!reduce.matches, inView=true, last=0, raf=0, time=0, started=false;
  let background;
  function resize(){
    const pixelRatio=min(3,max(1.5,window.devicePixelRatio||1));
    const target=min(1600,Math.round(canvas.getBoundingClientRect().width*pixelRatio));
    if(target<1||target===canvas.width&&background)return;
    canvas.width=target;
    canvas.height=Math.round(target*height/width);
    const scale=target/width;
    ctx.setTransform(scale,0,0,scale,target/2,canvas.height/2);
    ctx.imageSmoothingEnabled=true;
    background=ctx.createRadialGradient(0,0,143,0,0,268);
    background.addColorStop(0,'rgba(38,75,255,.24)');
    background.addColorStop(.56,'rgba(42,83,255,.055)');
    background.addColorStop(1,'rgba(43,96,255,0)');
    if(started)paint(0);
  }

  // The three sheets rotate and ripple at different speeds in 3-D. Their front
  // edges catch the pointer as a damped spring, then return to their trajectory.
  function field(dt,amount){
    const damping=exp(-dt*8), t=time;
    const strength=pointer.power;
    for(const p of stars){
      const phase=p.band*TAU/3;
      const a=p.theta+t*p.flow;
      const wave=sin(3*a-.61*t+phase)+.38*sin(5*a+.47*t);
      const r=201+21*wave+p.offset+3*cos(t+p.phase)+amount*16;
      const za=sin(a*2+phase+t*.41)*53+p.z;
      const depth=810/(810-za);
      const px=cos(a)*r*depth*1.08;
      const py=sin(a)*r*depth*.968-12*cos(a);
      let fx=0,fy=0;
      if(strength>.005){
        const dx=px-pointer.x,dy=py-pointer.y;
        const dist=dx*dx+dy*dy;
        if(dist<11664){
          const k=(1-sqrt(dist)/108)**2*strength;
          fx=(dx*3.25-dy*1.6)*k;
          fy=(dy*3.25+dx*1.6)*k;
        }
      }
      p.vx=(p.vx+dt*136*(fx-p.dx))*damping;
      p.vy=(p.vy+dt*136*(fy-p.dy))*damping;
      p.dx+=p.vx*dt;p.dy+=p.vy*dt;
      const x=px+p.dx,y=py+p.dy;
      const edge=clamp((313-abs(x))/35)*clamp((height/2-abs(y)-9)/30);
      if(edge===0)continue;
      const density=.54+za*.0058+.085*sin(p.phase+1.13*t);
      const size=p.size*depth*depth*(p.band===2?1.2:1);
      ctx.globalAlpha=clamp(density*edge*(1-.34*amount));
      ctx.fillStyle=p.color;
      ctx.fillRect(x-size/2,y-size/2,size,size);
      if(size>4.06){
        const ray=size*(1+.58*sin(t*1.5+p.phase));
        ctx.fillRect(x-ray,y-.6,ray*2,1.2);ctx.fillRect(x-.6,y-ray,1.2,ray*2);
      }
    }
    ctx.globalAlpha=1;
  }
  // A fine woven lattice makes a continuous outline between the looser particles.
  function threads(amount){
    const t=time;
    ctx.lineWidth=1.05;
    for(let strand=0;strand<13;strand++){
      ctx.beginPath();
      for(let i=0;i<=160;i++){
        const a=i*TAU/160,phase=strand*.115;
        const r=204+20*sin(3*a-.61*t+phase)+9*sin(5*a+.47*t)+amount*17;
        const z=53*sin(a*2+t*.41+phase);
        const k=810/(810-z);
        const x=cos(a)*r*k*1.08, y=sin(a)*r*k*.968-12*cos(a);
        if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.strokeStyle='rgba(57,97,255,'+(.31-strand*.016)+')';
      ctx.stroke();
    }
  }
  function face(){
    ctx.save();
    ctx.beginPath();ctx.arc(0,0,radius*.992,0,TAU);ctx.clip();
    ctx.imageSmoothingQuality="high";
    ctx.drawImage(source,-radius,-radius,2*radius,2*radius);
    ctx.restore();
  }
  function disperse(progress,amount){
    // Unaffected fragments remain on the original texture until the wave reaches them.
    const sourcePixels=source.naturalWidth;
    const maskRadius=radius*(1-smooth(amount*1.65));
    if(maskRadius>.2){
      ctx.save();ctx.beginPath();ctx.arc(0,0,maskRadius,0,TAU);ctx.clip();face();ctx.restore();
    }
    for(const f of fragments){
      const leave=smooth((progress-f.wait*.52)/.245);
      const ret=smooth((progress-.575-f.arrival)/.29);
      const k=leave*(1-ret);
      if(k<.002&&f.r*radius<maskRadius-step)continue;
      const u=k*(1.8-.8*k);
      const depth=680/(680-f.vz*u);
      const angle=f.spin*u;
      const x=(f.x+f.vx*u)*depth,y=(f.y+f.vy*u)*depth;
      let px=x*cos(angle)-y*sin(angle);
      let py=y*cos(angle)+x*sin(angle)-u*14;
      let mix=0;
      if(f.target){
        const dest=f.target;
        mix=smooth((progress-.143-dest.delay)/.205)*(1-smooth((progress-.59-dest.delay)/.197));
        px+=(dest.x-px)*mix;
        py+=(dest.y-py)*mix;
      }
      if(abs(px)>313||abs(py)>272)continue;
      const edge=clamp((315-abs(px))/30)*clamp((265-abs(py))/38);
      let sz=(step+.84)*(1-.64*u)*depth;
      ctx.globalAlpha=edge;
      if(mix>.06){
        sz+=(f.target.size-sz)*mix;
        ctx.fillStyle=f.target.color;
        ctx.fillRect(px-sz/2,py-sz/2,sz,sz);
      }else if(k>.45&&f.vz<68){
        ctx.fillStyle=f.tint;ctx.fillRect(px-sz/2,py-sz/2,sz,sz);
      }else ctx.drawImage(source,f.sx*sourcePixels,f.sy*sourcePixels,src*sourcePixels,src*sourcePixels,px-sz/2,py-sz/2,sz,sz);
    }
    ctx.globalAlpha=1;
  }
  let scattering=false;
  function paint(dt){
    const progress=max(0,phase/signatureDuration);
    const amount=smooth(progress/.33)*(1-smooth((progress-.6)/.39));
    ctx.clearRect(-width/2-1,-height/2-1,width+2,height+2);
    ctx.fillStyle=background;ctx.fillRect(-280,-270,560,540);
    threads(amount);field(dt,amount);
    // Let the original image render directly during every hold and on pause.
    // Swap layers within one frame to keep the same timing and particle paths.
    const moving=amount>=.002;
    if(moving)disperse(progress,amount);
    if(scattering!==moving){
      stage.classList.toggle('scattering',moving);
      scattering=moving;
    }
  }
  function tick(now){
    raf=0;
    if(!inView||document.hidden||!playing){last=0;return}
    if(last&&now-last<1000/34){schedule();return}
    const elapsed=last?min(.25,(now-last)/1000):0;
    const dt=min(.046,elapsed);
    last=now;
    time+=elapsed;
    pointer.power+=((pointer.active?1:0)-pointer.power)*(1-exp(-dt*12));
    phase+=elapsed;
    if(phase>=signatureDuration)phase-=signatureDuration+photoHold;
    paint(dt);schedule();
  }
  function schedule(){
    if(!raf&&inView&&!document.hidden&&playing)raf=requestAnimationFrame(tick);
  }
  function sync(){
    const label=playing?'Pause animation':'Play animation';
    motion.title=label;motion.setAttribute('aria-label',label);
    motion.querySelector('use').setAttribute('href',playing?'#Pause':'#Play');
    if(!playing){
      phase=-firstHold;last=0;pointer.active=false;pointer.power=0;
      paint(0);
    }
    schedule();
  }
  function track(e){
    const b=canvas.getBoundingClientRect();
    pointer.x=((e.clientX-b.left)/b.width-.5)*width;
    pointer.y=((e.clientY-b.top)/b.height-.5)*height;
    pointer.active=true;
  }
  function start(){
    if(started||!source.naturalWidth)return;
    resize();if(!background)return;
    started=true;paint(0);
    stage.classList.add('ready');controls.hidden=false;
    motion.addEventListener('click',()=>{playing=!playing;sync()});
    canvas.addEventListener('pointermove',track,{passive:true});
    canvas.addEventListener('pointerdown',track,{passive:true});
    for(const event of ['pointerleave','pointercancel','pointerup'])canvas.addEventListener(event,()=>{pointer.active=false});
    reduce.addEventListener('change',()=>{playing=!reduce.matches;sync()});
    document.addEventListener('visibilitychange',()=>{last=0;schedule()});
    new ResizeObserver(resize).observe(stage);
    new IntersectionObserver(([item])=>{inView=item.isIntersecting;last=0;schedule()}).observe(stage);
    sync();
  }
  if(source.complete)start();else source.addEventListener('load',start,{once:true});
})();
