/* Readable battle HUD and connected character pages. No balance or save schema changes. */
const healthHUD={time:-1,scene:-1,selected:null,near:new Set(),rects:[],layoutAt:-1};
function showMonsterHealth(e){
 if(e.uiHealth!==e.hp){if(e.uiHealth!==undefined&&e.hp<e.uiHealth)e.uiHealthUntil=clock+1.4;e.uiHealth=e.hp}
 if(healthHUD.scene!==sceneSerial||clock-healthHUD.time>.10){
  healthHUD.scene=sceneSerial;healthHUD.time=clock;healthHUD.selected=closest();
  const damaged=enemies.filter(m=>m.hp>0&&m.uiHealthUntil>clock&&!m.pendingSpawn&&!(m.spawning>0));
  damaged.sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y));healthHUD.near=new Set(damaged.slice(0,7));
 }
 if(!(e.t||e===healthHUD.selected||healthHUD.near.has(e)))return false;
 if(clock-healthHUD.layoutAt>.5||healthHUD.layoutAt<0){healthHUD.layoutAt=clock;healthHUD.rects=['combatpad','touchpad'].map(id=>$(id)).filter(n=>n&&getComputedStyle(n).display!=='none'&&getComputedStyle(n).visibility!=='hidden').map(n=>n.getBoundingClientRect())}
 const p=iso(e.x,e.y),x=fieldCamera.x+p.x*fieldCamera.scale,y=fieldCamera.y+(p.y-monsterType(e).height-5)*fieldCamera.scale;
 return !healthHUD.rects.some(r=>x+12*fieldCamera.scale>=r.left&&x-12*fieldCamera.scale<=r.right&&y>=r.top-6&&y<=r.bottom+6);
}
window.addEventListener('resize',()=>{healthHUD.layoutAt=-1});

// Distances use one character-height as one readable step, independent of zoom.
function readableRange(n){return(n<115?'근거리':n<200?'중거리':'원거리')+' · '+(n/54).toFixed(1)+'보'}
const uxStatEntries=statEntries;
statEntries=function(st){return uxStatEntries(st).map(([label,value])=>[label,label==='기본 사거리'?readableRange(st.range):value])};

const uxRenderJobs=renderJobs;
let characterSkillSlot=0;
function characterSkillView(slug){
 const defs=SKILL_CATALOG[slug].skills,selected=defs[characterSkillSlot]||defs[0],body=$('panel').querySelector('.jobBody');
 body.innerHTML='<div class="characterSkills" role="tablist" aria-label="스킬 선택">'+defs.map((d,i)=>'<button role="tab" aria-selected="'+(selected===d)+'" data-character-skill="'+i+'"><img src="'+abilityIconURL(d.id)+'" alt=""><b>'+d.name+'</b><small>'+d.cd+'초 · '+skillCombatLabel(d)+'</small></button>').join('')+'</div><article class="characterSkillDemo"><img src="'+skillGuideURL(selected.id)+'" alt="'+selected.name+' 시전 모습"><div><small>'+(selected.slot===3?'궁극기':'스킬 '+(selected.slot+1))+' · 재사용 '+selected.cd+'초</small><h3>'+selected.name+'</h3><p>'+selected.desc+'</p></div></article>';
 body.querySelectorAll('[data-character-skill]').forEach(b=>b.onclick=()=>{characterSkillSlot=+b.dataset.characterSkill;characterSkillView(slug)});
}
renderJobs=function(){
 uxRenderJobs();
 const p=$('panel'),tabs=p.querySelector('.menuTabs'),selected=jobPreviewAdv<0?jobs[jobSelection]:advanced[jobSelection][jobPreviewAdv],slug=classAssetByName[selected[0]];
 p.dataset.characterView=jobMenuTab;p.querySelector('.menuTitle h2').textContent='캐릭터';p.querySelector('.menuTitle small').textContent='성장 · 직업';
 const first=tabs.querySelector('[data-jobtab=jobs]');first.textContent='전직';
 const skillTab=document.createElement('button');skillTab.dataset.jobtab='skills';skillTab.textContent='스킬';skillTab.classList.toggle('active',jobMenuTab==='skills');skillTab.onclick=()=>{jobMenuTab='skills';renderJobs()};tabs.insertBefore(skillTab,tabs.querySelector('[data-jobtab=stats]'));
 if(jobMenuTab==='skills')characterSkillView(slug);
 if(jobMenuTab==='stats'){const note=p.querySelector('.menuNote');if(note)note.textContent='현재 장비 기준 · 1보는 캐릭터 한 명 높이의 거리입니다. 화면 확대와 관계없이 동일합니다.'}
};
function openCharacterPage(view){
 const fromBook=!$('skillBook').hidden;
 if(fromBook){document.body.classList.remove('book-open');$('skillBook').hidden=true;$('skillBookContent').replaceChildren()}
 if(!hudDrawer.hidden)closeHudDrawer(false);
 panel('jobs');jobMenuTab=view;characterSkillSlot=0;renderJobs();
}
openSkillBook=()=>openCharacterPage('skills');openStatsBook=()=>openCharacterPage('stats');
$('skillBookOpen').onclick=openSkillBook;$('statsOpen').onclick=openStatsBook;$('portrait').onclick=openStatsBook;
$('portrait').setAttribute('role','button');$('portrait').tabIndex=0;$('portrait').setAttribute('aria-label','캐릭터 능력치 열기');$('portrait').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openStatsBook()}});

// The raid uses the same atlas as the in-game boss, rather than a legacy placeholder.
const uxPanel=panel;
panel=function(type){
 uxPanel(type);
 if(type!=='raid')return;
 const host=$('panel'),card=host.querySelector('.card');
 card.innerHTML='<canvas id="raidart" width="448" height="220" role="img" aria-label="태고의 웅호와 신수의 둥지"></canvas><div class="raidIdentity"><small>고조선 · 신수 토벌</small><h3>태고의 웅호</h3><p>돌진을 피해 옆으로 파고들고, 강타 뒤의 빈틈을 노리세요.</p></div><div class="raidFacts"><span><small>전투 방식</small><b>1인 도전</b></span><span><small>주요 보상</small><b>전설 장비</b></span></div><p class="raidControlNote">수동 전투로 시작합니다. AUTO는 전투 중 켤 수 있습니다.</p><button class="wide menuPrimary" id="enterRaid">토벌 시작 →</button>';
 const canvas=$('raidart'),ctx=canvas.getContext('2d');
 function paint(sheet){if(!canvas.isConnected)return;ctx.clearRect(0,0,448,220);ctx.imageSmoothingEnabled=false;const map=imageMaps['raid-0'];if(map)ctx.drawImage(map,0,0,448,220);if(sheet){const cell=sheet.width/6;ctx.fillStyle='#172d2555';ctx.beginPath();ctx.ellipse(224,185,70,13,0,0,Math.PI*2);ctx.fill();ctx.drawImage(sheet,0,0,cell,cell,112,-14,224,224)}}
 paint(monsterSheets[raidMonster.slug]);loadMonsterSheet(raidMonster.slug).then(()=>paint(monsterSheets[raidMonster.slug]));
 $('enterRaid').onclick=()=>start('raid');
};

// Keep touch controls on touch devices; offer a compact keyboard layout on PC.
const pcHints=document.createElement('div');pcHints.id='pcCombatHints';pcHints.innerHTML='<span><b>W A S D</b> 이동</span><span><b>SPACE</b> 공격</span><span><b>1–4</b> 스킬</span><span><b>R</b> 물약 · <b>T</b> AUTO</span>';$('field').append(pcHints);
function pcInput(touch=false){document.body.classList.toggle('pc-controls',!touch&&matchMedia('(min-width:850px) and (hover:hover) and (pointer:fine)').matches);healthHUD.layoutAt=-1}
pcInput();window.addEventListener('resize',()=>pcInput());window.addEventListener('pointerdown',e=>pcInput(e.pointerType==='touch'),{passive:true});
window.addEventListener('keydown',e=>{if(e.target?.closest?.('input,textarea,select,button'))return;pcInput();if(e.key.toLowerCase()==='t'&&!e.repeat&&!paused&&mode!=='town'){$('auto').click();e.preventDefault()}});
$('basicAttack').setAttribute('title','기본 공격 · Space');$('auto').setAttribute('title','자동사냥 켜기·끄기 · T');$('potion').setAttribute('title','물약 사용 · R');
const uxSyncMobile=syncMobile;
syncMobile=function(){uxSyncMobile();for(let i=0;i<4;i++){const button=$('skill'+i),def=currentAbilities()[i];button.dataset.ultimate=String(i===3);if(button.dataset.uxSkill===def.id)continue;button.dataset.uxSkill=def.id;button.setAttribute('title',def.name+' · '+skillCombatLabel(def)+' · '+def.desc);let role=button.querySelector('.skillRole');if(!role){role=document.createElement('em');role.className='skillRole';button.append(role)}role.textContent=i===3?'궁극':skillCombatLabel(def).replace('물리 공격','물리').replace('특수 공격','특수').split(' · ')[0].slice(0,4)}};
