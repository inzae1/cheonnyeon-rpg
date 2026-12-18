/* v0.4: pointer controls and four independently timed combat skills. */
const joystick={active:false,x:0,y:0,pointer:null};
let facing=1,holdingAttack=false,impactFlash=0,skillTimers=[0,0,0,0],guardTime=0,hasteTime=0;
const skillDurations=[2.4,4.5,5,9];
function skillNames(){return currentAbilities().map(d=>d.name)}
function screenVector(x,y){return {x:(x/.66+y/.5)/2,y:(y/.5-x/.66)/2}}
function resetMobile(){if(typeof skillTimers!=='undefined'){skillTimers.fill(0);guardTime=hasteTime=0;holdingAttack=false;releaseStick()}}
function releaseStick(){joystick.active=false;joystick.x=joystick.y=0;joystick.pointer=null;$('stick').style.transform='translate(0px,0px)';$('joystick').classList.remove('dragging');$('joystick').style.setProperty('--direction','0deg')}
function performSkill(i){return castAbility(i)}
function autoSkills(){const e=closest();if(e&&range()>=170&&!combatTargetVisible(e,18))return;if(combatFeel.queued||autoAbilitySkills())return;attack()}
function updateMobile(dt){tickLootNotice(dt);tickAbilities(dt);skillTimers=skillTimers.map(v=>Math.max(0,v-dt));skillCD=skillTimers[0];impactFlash=Math.max(0,impactFlash-dt);if(!auto&&(holdingAttack||keys.has(' ')))attack()}
function syncMobile(){syncAbilityHUD();let ns=skillNames();for(let i=0;i<4;i++){let b=$('skill'+i),left=skillTimers[i],def=currentAbilities()[i];if(b.dataset.icon!==def.id){b.querySelector('img').src=abilityIconURL(def.id);b.querySelector('img').alt=def.name;b.dataset.icon=def.id;b.title=def.desc+' · 재사용 '+def.cd+'초'}b.querySelector('.skilltitle').textContent=ns[i];b.querySelector('.countdown').textContent=left>0?left.toFixed(1):'';let duration=abilityState.durations?.[i]||currentAbilities()[i].cd;b.style.setProperty('--cool',Math.min(1,left/duration));b.style.setProperty('--sweep',(Math.min(1,left/duration)*360)+'deg');if(b.dataset.cooling==='true'&&left<=0){b.classList.remove('readyflash');void b.offsetWidth;b.classList.add('readyflash')}b.dataset.cooling=left>0?'true':'false';b.classList.toggle('cooling',left>0);b.setAttribute('aria-label',ns[i]+(left>0?' 재사용 '+left.toFixed(1)+'초':''));b.setAttribute('aria-disabled',left>0?'true':'false')}$('combatpad').style.display=mode==='town'?'none':'';$('basicAttack').classList.toggle('held',holdingAttack);$('skillname').textContent=ns[0];$('battle').dataset.mode=mode;$('potioncount').textContent=s.potions+'개';$('autostate').textContent=auto?'ON':'OFF';$('huntcard').style.display=mode==='town'?'none':'';$('auto').setAttribute('aria-pressed',auto?'true':'false');$('auto').title='상황에 맞춰 4개 스킬과 기본 공격 사용';}
const stickEl=$('joystick');
function stickMove(e){if(e.pointerId!==joystick.pointer)return;const b=stickEl.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,len=Math.hypot(dx,dy),max=b.width*.3;joystick.x=len<7?0:dx/Math.max(max,len);joystick.y=len<7?0:dy/Math.max(max,len);$('stick').style.transform=`translate(${joystick.x*max}px,${joystick.y*max}px)`;$('joystick').classList.add('dragging');$('joystick').style.setProperty('--direction',(Math.atan2(joystick.y,joystick.x)*180/Math.PI+90)+'deg');target=null;}
stickEl.addEventListener('pointerdown',e=>{e.preventDefault();stickEl.setPointerCapture(e.pointerId);joystick.active=true;joystick.pointer=e.pointerId;stickMove(e)});stickEl.addEventListener('pointermove',stickMove);for(const type of ['pointerup','pointercancel','lostpointercapture'])stickEl.addEventListener(type,e=>{if(e.pointerId===joystick.pointer)releaseStick()});
for(let i=0;i<4;i++)$('skill'+i).addEventListener('pointerdown',e=>{e.preventDefault();castSkill(i);syncMobile()});
$('basicAttack').addEventListener('pointerdown',e=>{e.preventDefault();$('basicAttack').setPointerCapture(e.pointerId);auto=false;target=null;sync();holdingAttack=true;$('basicAttack').classList.add('held');attack()});for(const type of ['pointerup','pointercancel','lostpointercapture'])$('basicAttack').addEventListener(type,()=>{holdingAttack=false;$('basicAttack').classList.remove('held')});
$('basicAttack').addEventListener('click',e=>{if(e.detail===0)attack()});for(let i=0;i<4;i++)$('skill'+i).addEventListener('click',e=>{if(e.detail===0)castSkill(i)});
window.addEventListener('blur',()=>{keys.clear();holdingAttack=false;releaseStick()});document.addEventListener('visibilitychange',()=>{keys.clear();holdingAttack=false;releaseStick()});
// Original utility buttons remain available; skills use the new timed buttons.
$('skill').onclick=()=>castSkill(0);

// PC presentation is independent from mobile camera scaling.
const pcDisplay={zoom:1,calm:true};try{let v=JSON.parse(localStorage.getItem('cheonnyeon-display-v2')||'{}');pcDisplay.zoom=Math.max(.85,Math.min(1.35,Number(v.zoom)||1));pcDisplay.calm=v.calm!==false}catch{}
function isDesktopView(){return innerWidth>=850}
function syncDisplay(){document.body.classList.toggle('calm-terrain',isDesktopView()&&pcDisplay.calm);$('zoomValue').textContent=Math.round(pcDisplay.zoom*100)+'%';$('calmColors').setAttribute('aria-pressed',pcDisplay.calm?'true':'false');$('zoomOut').disabled=pcDisplay.zoom<=.85;$('zoomIn').disabled=pcDisplay.zoom>=1.35;try{localStorage.setItem('cheonnyeon-display-v2',JSON.stringify(pcDisplay))}catch{}}
function adjustZoom(delta){pcDisplay.zoom=Math.round(Math.max(.85,Math.min(1.35,pcDisplay.zoom+delta))*100)/100;syncDisplay();prepareFieldCamera();if(paused)drawIso()}
$('zoomOut').onclick=()=>adjustZoom(-.05);$('zoomIn').onclick=()=>adjustZoom(.05);$('calmColors').onclick=()=>{pcDisplay.calm=!pcDisplay.calm;syncDisplay();if(paused){prepareFieldCamera();drawIso()}};
cv.addEventListener('wheel',e=>{if(!isDesktopView()||e.ctrlKey)return;e.preventDefault();adjustZoom(e.deltaY>0?-.025:.025)},{passive:false});window.addEventListener('resize',syncDisplay);syncDisplay();
// Fill the portrait field without distorting sprites. Camera follows the player.
const fieldCamera={scale:1,x:0,y:0,width:320,height:320};
function resizeGameCanvas(){const b=cv.getBoundingClientRect(),dpr=isDesktopView()?Math.min(window.devicePixelRatio||1,1,1920/Math.max(1,b.width),1080/Math.max(1,b.height)):Math.min(3,window.devicePixelRatio||1),w=Math.max(1,Math.round(b.width*dpr)),h=Math.max(1,Math.round(b.height*dpr));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}g.imageSmoothingEnabled=false;fieldCamera.width=b.width;fieldCamera.height=b.height;prepareFieldCamera()}
function mobileFieldScale(width,height){return Math.max(width/VW,height/VH)*.68}
function prepareFieldCamera(){const b={width:fieldCamera.width,height:fieldCamera.height};if(!b.width||!b.height)return;const scale=isDesktopView()?Math.max(1.8,b.height/480)*pcDisplay.zoom:mobileFieldScale(b.width,b.height),pos=iso(player.x,player.y),x=b.width/2-pos.x*scale,y=b.height*.49-pos.y*scale;Object.assign(fieldCamera,{scale,x,y,width:b.width,height:b.height});g.setTransform(cv.width/b.width*scale,0,0,cv.height/b.height*scale,cv.width/b.width*x,cv.height/b.height*y)}
function pointerWorld(x,y){return uniso((x-fieldCamera.x)/fieldCamera.scale,(y-fieldCamera.y)/fieldCamera.scale)}
new ResizeObserver(resizeGameCanvas).observe(cv);resizeGameCanvas();

function castSkill(i){const ok=performSkill(i),b=$('skill'+i);if(ok){b.classList.remove('castflash');void b.offsetWidth;b.classList.add('castflash')}return ok}

// Movement preference affects travel only; combat and rewards keep their original timing.
const movementSettings={speed:1};try{const v=Number(localStorage.getItem('cheonnyeon-move-speed-hack-v1'));if(Number.isFinite(v)&&v>=.6&&v<=1.8)movementSettings.speed=v}catch{}
function setMoveSpeed(value){movementSettings.speed=Math.round(Math.max(.6,Math.min(1.8,Number(value)||1))*100)/100;const label=movementSettings.speed.toFixed(2).replace(/0$/,'')+'×';$('moveSpeedValue').textContent=label;$('moveSpeedButton').textContent='이동 '+label;$('moveSpeed').value=movementSettings.speed;try{localStorage.setItem('cheonnyeon-move-speed-hack-v1',String(movementSettings.speed))}catch{}}
$('moveSpeedButton').onclick=()=>{const panel=$('moveSpeedPanel');panel.hidden=!panel.hidden;$('moveSpeedButton').setAttribute('aria-expanded',String(!panel.hidden))};
$('moveSpeed').oninput=e=>setMoveSpeed(e.target.value);document.querySelectorAll('[data-move-speed]').forEach(b=>b.onclick=()=>setMoveSpeed(b.dataset.moveSpeed));$('moveSpeedClose').onclick=()=>{$('moveSpeedPanel').hidden=true;$('moveSpeedButton').setAttribute('aria-expanded','false')};setMoveSpeed(movementSettings.speed);

$('lootEquip').onclick=equipLatestDrop;$('lootClose').onclick=()=>{lootNotice=null;$('lootToast').hidden=true};

$('skillBookOpen').onclick=openSkillBook;$('skillBookClose').onclick=closeSkillBook;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('skillBook').hidden)closeSkillBook()});

$('statsOpen').onclick=openStatsBook;$('portrait').onclick=openStatsBook;

// Enabling automatic combat relinquishes stale manual holds and stick targets.
function setAutoHunting(enabled){auto=!!enabled;target=null;if(auto){holdingAttack=false;keys.clear();releaseStick();$('basicAttack').classList.remove('held')}else if(combatFeel.queued?.fromAuto){$('skill'+combatFeel.queued.slot)?.classList.remove('input-queued');combatFeel.queued=null}sync()}
$('auto').onclick=()=>setAutoHunting(!auto);

function cancelAutomaticQueue(){if(combatFeel.queued?.fromAuto){$('skill'+combatFeel.queued.slot)?.classList.remove('input-queued');combatFeel.queued=null}}
window.addEventListener('keydown',e=>{if(paused||e.target?.matches?.('input,select,textarea'))return;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))cancelAutomaticQueue()},true);
for(const el of[$('joystick'),$('basicAttack'),cv])el.addEventListener('pointerdown',cancelAutomaticQueue,true);
