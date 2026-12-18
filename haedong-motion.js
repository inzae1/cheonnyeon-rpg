/* Scene motion is independent from game time; gameplay remains paused on entry. */
const hdMotionPref=matchMedia('(prefers-reduced-motion: reduce)');
const hdMotion={frames:0,leaves:0,previewEffects:0,transitions:0,poses:new Set(),view:'',selection:'',step:-1,entrance:0,tintAt:0,palette:'',pointerX:0,pointerY:0,targetX:0,targetY:0,lastPaint:0};
function hdLogoURL(){return 'assets/haedong/wordmark.png'}
const hdLogo=new Image();hdLogo.src=hdLogoURL();hdLogo.onload=()=>entry.classList.add('hd-logo-ready');
hdBrand=function(){return '<div class="hdBrand hdAnimatedWordmark"><h1>해동</h1><img src="'+hdLogoURL()+'" alt="해동" draggable="false"><p>역사를 누비는 여정</p></div>'};
const hdDust=make(128,64,z=>{for(let i=0;i<6;i++){const grad=z.createRadialGradient(25+i*16,33,0,25+i*16,33,26);grad.addColorStop(0,'#d6e2d24d');grad.addColorStop(1,'#d6e2d200');z.fillStyle=grad;z.fillRect(0,0,128,64)}});
const hdLeaf=make(12,12,z=>{poly(z,'#b55b39',[[1,4],[4,4],[4,1],[7,3],[10,2],[9,6],[11,8],[7,8],[5,11],[4,8],[1,8]]);r(z,'#e6a15e',4,4,3,3);r(z,'#783e2b',5,7,1,4)});
const hdAtmosphere=document.createElement('canvas');hdAtmosphere.id='hdAtmosphere';hdAtmosphere.setAttribute('aria-hidden','true');entry.insertBefore(hdAtmosphere,$('entryContent'));
entry.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;hdMotion.targetX=(e.clientX/Math.max(1,innerWidth)-.5)*2;hdMotion.targetY=(e.clientY/Math.max(1,innerHeight)-.5)*2},{passive:true});entry.addEventListener('pointerleave',()=>{hdMotion.targetX=hdMotion.targetY=0});
function hdMove(el,frames,options={}){if(!el||hdMotionPref.matches)return;el.getAnimations().forEach(a=>a.cancel());el.animate(frames,{duration:360,easing:'cubic-bezier(.2,.7,.2,1)',...options});hdMotion.transitions++}
const hdMotionRender=entryRender;
entryRender=function(){const oldView=hdMotion.view,oldStep=hdMotion.step,oldSelection=hdMotion.selection;if(entryView==='select'&&(oldView!=='select'||oldSelection!==entrySelected))hdMotion.entrance=performance.now();hdMotionRender();const view=entryView,newStep=hdStep,selection=entrySelected||'';
 if(view==='title'){
  const start=$('entryGuest');if(start)start.innerHTML='<span>왕검성에서 시작되는 여정</span><b>화면을 터치해 시작</b><i aria-hidden="true">⌄</i>';
  const version=entry.querySelector('.hdVersion');if(version)version.textContent='HAEDONG · v0.9.39';
  if(oldView!=='title'){entry.classList.remove('hd-title-entered');requestAnimationFrame(()=>entry.classList.add('hd-title-entered'))}
 }else if(view==='create'){
  const heading=entry.querySelector('.hdCustomizer h3');if(heading)heading.innerHTML=hdStep===0?'모습 선택':'이름을 정해주세요';
  if(oldView!=='create'||oldStep!==newStep)hdMove(entry.querySelector('.hdCustomizer'),[{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'translateY(0)'}],{duration:420});
  const palette=entryDraft.hair+':'+entryDraft.outfit;if(palette!==hdMotion.palette){hdMotion.tintAt=performance.now();hdMotion.palette=palette}
 }else if(view==='select'&&(oldView!=='select'||selection!==oldSelection)){hdMotion.entrance=performance.now();hdMove(entry.querySelector('.hdSelectedName'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{delay:220})}
 if(oldView!==view&&view!=='title'){
  hdMove(entry.querySelector('.hdPageHeader,.entryPageHead,.entryIntroTop'),[{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'translateY(0)'}]);
  if(view==='intro')hdMove(entry.querySelector('.entryDialogue'),[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:420});
  if(view==='select')hdMove(entry.querySelector('.hdRoster'),[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{delay:120});
 }
 hdMotion.view=view;hdMotion.step=newStep;hdMotion.selection=selection;
};
const hdMotionIntro=entryRenderIntro;entryRenderIntro=function(){hdMotionIntro();hdMove(entry.querySelector('.entryDialogue>div'),[{opacity:0,transform:'translateX(8px)'},{opacity:1,transform:'translateX(0)'}],{duration:260})};
const hdMotionPanel=panel;panel=function(...args){const result=hdMotionPanel(...args),host=$('panel');if(document.body.classList.contains('menu-open')){hdMove(host,[{opacity:0,clipPath:'inset(3% 0 0 round 18px)'},{opacity:1,clipPath:'inset(0 0 0 round 18px)'}],{duration:260});hdMove(host.querySelector('.jobBody,.sgLayout,.destinationPreview'),[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{delay:50,duration:280})}return result};
const hdMotionDrawer=openHudDrawer;openHudDrawer=function(...args){hdMotionDrawer(...args);hdMove($('hudMenuSheet'),[{opacity:0,translate:innerWidth<850?'0 28px':'24px 0'},{opacity:1,translate:'0 0'}],{duration:300})};
// Pointer feedback is a short light sweep within the existing button, not a new overlay.
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.disabled||hdMotionPref.matches||b.closest('#combatpad'))return;const rect=b.getBoundingClientRect();b.style.setProperty('--press-x',Math.round((e.clientX-rect.left)/Math.max(1,rect.width)*100)+'%');b.style.setProperty('--press-y',Math.round((e.clientY-rect.top)/Math.max(1,rect.height)*100)+'%');b.classList.remove('hd-press');void b.offsetWidth;b.classList.add('hd-press');setTimeout(()=>b.classList.remove('hd-press'),420)},{passive:true});
entryPaintHero=function(canvas,profile,index){if(!canvas)return;const state=profile?.state||{novice:true,base:0,adv:-1},slug=entryView==='classes'&&canvas.id==='entryHero'?entryPreviewSlug:state.novice?'swordsman':classAssetByName[entryProfession(state)],now=performance.now(),enter=canvas.id==='entryHero'&&entryView==='select'&&!hdMotionPref.matches?Math.min(1,(now-hdMotion.entrance)/720):1;
 if(enter<1)index=2+Math.floor((now-hdMotion.entrance)/95)%4;
 const im=classMotionFrame(slug,index)||classImages[slug];if(!im)return;const art=state.novice?entryTint(im,profile?.appearance||entryDraft):im,z=canvas.getContext('2d'),size=canvas.width;
 z.clearRect(0,0,size,canvas.height);z.imageSmoothingEnabled=false;const ease=1-Math.pow(1-enter,3),offset=(1-ease)*-size*.48;
 z.save();z.translate(offset,0);z.globalAlpha=.15+ease*.85;z.fillStyle='#102f343d';z.beginPath();z.ellipse(size/2,canvas.height*.88,size*.23,canvas.height*.025,0,0,Math.PI*2);z.fill();z.drawImage(art,0,0,art.width,art.height,0,0,size,canvas.height);
 if(canvas.id==='entryHero'&&entryView==='create'&&now-hdMotion.tintAt<260&&!hdMotionPref.matches){z.globalCompositeOperation='source-atop';z.globalAlpha=(1-(now-hdMotion.tintAt)/260)*.25;z.fillStyle='#f6e7ba';z.fillRect(0,0,size,canvas.height);z.globalCompositeOperation='source-over'}
 z.restore();
 if(canvas.id==='entryHero'&&entryMotion==='attack'&&entryView!=='select'){const phase=(now/1000)%2;if(phase>.18&&phase<.55){const progress=(phase-.18)/.37;z.save();z.globalAlpha=Math.sin(progress*Math.PI)*.9;drawEffectFrame(z,'slash',Math.min(7,Math.floor(progress*8)),size*.29,canvas.height*.22,size*.63,canvas.height*.63);z.restore();hdMotion.previewEffects++}}
 if(canvas.id==='entryHero')hdMotion.poses.add(index);
};
entryAnimate=function(now){requestAnimationFrame(entryAnimate);if(entry.hidden||document.hidden||now-hdMotion.lastPaint<1000/30-1)return;const dt=Math.min(.1,(now-hdMotion.lastPaint)/1000||.033);hdMotion.lastPaint=now;hdMotion.frames++;const t=now/1000,reduced=hdMotionPref.matches,w=entry.clientWidth,h=entry.clientHeight,scene=$('entryScene'),fg=hdAtmosphere;
 if(scene.width!==w||scene.height!==h){scene.width=fg.width=w;scene.height=fg.height=h}const z=scene.getContext('2d'),f=fg.getContext('2d');z.imageSmoothingEnabled=false;f.imageSmoothingEnabled=false;
 const blend=1-Math.exp(-dt*3);hdMotion.pointerX+=(hdMotion.targetX-hdMotion.pointerX)*blend;hdMotion.pointerY+=(hdMotion.targetY-hdMotion.pointerY)*blend;
 if(hdScene.complete&&hdScene.naturalWidth){
  const title=entryView==='title',sy=title?0:hdScene.height*.65,sh=hdScene.height-sy,sc=Math.max(w/hdScene.width,h/sh)*(reduced?1:1.035),dw=hdScene.width*sc,dh=sh*sc,dx=reduced?0:Math.sin(t*.17)*w*.007+hdMotion.pointerX*5,dy=reduced?0:Math.cos(t*.13)*h*.003+hdMotion.pointerY*3;
  z.drawImage(hdScene,0,sy,hdScene.width,sh,(w-dw)/2+dx,(h-dh)*(title?.48:.5)+dy,dw,dh);
 }else{z.fillStyle='#29494a';z.fillRect(0,0,w,h)}
 f.clearRect(0,0,w,h);if(!reduced){
  // Slow low mist and high clouds travel on different planes.
  f.globalAlpha=entryView==='title'?.23:.10;
  for(let i=0;i<3;i++){const x=((t*(8+i*3)+i*w*.58)%(w*1.8))-w*.65,y=h*(.21+i*.22)+Math.sin(t*.12+i)*12;f.drawImage(hdDust,x,y,w*.95,h*.15)}
  f.globalAlpha=1;const count=entryView==='title'?14:6;
  for(let i=0;i<count;i++){const speed=11+(i%4)*5,life=(t*speed+i*127)%(h+160),x=((i*173+t*(8+i%3*4)+Math.sin(t*.5+i)*18)%(w+150))-70,y=life-80,scale=.35+(i%3)*.18;
   f.save();f.translate(x,y);f.rotate(Math.sin(t*1.3+i)*.8);f.globalAlpha=.25+(i%3)*.16;f.scale(scale*(.55+Math.abs(Math.cos(t*.8+i))*.45),scale);f.drawImage(hdLeaf,-6,-6);f.restore();hdMotion.leaves++
  }
  // A few drifting motes catch the sunlight; no strobing or flashing screen.
  f.fillStyle='#ffe9b6';for(let i=0;i<9;i++){f.globalAlpha=.12+(Math.sin(t*.7+i)+1)*.11;f.fillRect((i*91+t*3)%(w+20),h*.53+Math.sin(t*.22+i)*h*.19,1.5,1.5)}f.globalAlpha=1;
 }
 const c=$('entryHero');if(c){const beat=t%2,index=entryMotion==='walk'?2+Math.floor(t*8)%4:entryMotion==='attack'?(beat<.7?6+Math.min(2,Math.floor(beat*5)):0):Math.floor(t*2)%2;entryPaintHero(c,entryView==='select'?hdSelected():entryView==='classes'?{state:{base:0,adv:-1}}:{state:{novice:true},appearance:entryDraft},index)}
};
