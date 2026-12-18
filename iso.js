/* Quarter-view map: world coordinates and rendered pixels are independent. */
const VW=320,VH=320;
const iso=(x,y)=>({x:165+(x-y)*.66,y:39+(x+y)*.50});
const uniso=(x,y)=>({x:((x-165)/.66+(y-39)/.50)/2,y:((y-39)/.50-(x-165)/.66)/2});
const terrainCache=new Map();
function isoMap(kind,mode){const key=kind+mode;if(terrainCache.has(key))return terrainCache.get(key);let c=make(VW,VH,g=>{
 const random=rnd(131+kind*93+(mode==='scenario'?70:0)),war=mode==='scenario',raid=mode==='raid';
 const palettes=[['#82a95c','#85ac60','#7da358'],['#648f59','#759f60','#59834e'],['#a1a066','#b2af73','#888b52'],['#828b75','#929b80','#69765f'],['#83a77a','#94b78a','#708e68']];const pal=raid?['#777779','#88858a','#676971']:palettes[kind];r(g,'#536b47',0,0,VW,VH);
 const tile=(u,v,size=16)=>{let a=iso(u,v),b=iso(u+size,v),c=iso(u+size,v+size),d=iso(u,v+size);let p=[a,b,c,d].map(q=>[q.x,q.y]);let river=(u<-20||v>254)&&!raid;let road= Math.abs(u-112)<25||war&&Math.abs(v-108)<22;let color=river?['#478a98','#519caa','#43818e'][Math.floor(random()*3)]:road?['#c6b17c','#c9b480','#c2ad78'][Math.floor(random()*3)]:pal[Math.floor(random()*3)];poly(g,color,p);for(let i=0;i<5;i++){let q=iso(u+random()*size,v+random()*size);r(g,river?'#9bc6bd':road?'#a89565':pal[2],q.x,q.y,1+Math.floor(random()*3),1);if(!river&&!road&&i===0)r(g,'#b0c780',q.x,q.y-1,1,1)}};
 for(let n=-14;n<34;n++)for(let u=-112;u<=352;u+=16){let v=n*16-u;if(v>=-112&&v<=368)tile(u,v)}
 const rock=(x,y,k=1)=>{poly(g,'#52614f',[[x-9*k,y],[x-6*k,y-8*k],[x+4*k,y-10*k],[x+9*k,y-4*k],[x+7*k,y+3*k],[x-5*k,y+4*k]]);poly(g,'#a0a99a',[[x-6*k,y-7*k],[x+3*k,y-9*k],[x+7*k,y-4*k],[x-2*k,y-2*k]]);poly(g,'#777e72',[[x-2*k,y-2*k],[x+7*k,y-4*k],[x+7*k,y+3*k],[x-2*k,y+3*k]])};
 const pine=(x,y,pink=false)=>{r(g,'#4a583c',x-8,y-1,18,4);r(g,'#60472e',x-2,y-20,5,22);r(g,'#a0794a',x,y-17,2,17);const colors=pink?['#844b6a','#c7769c','#f0a9bf','#ffd4d2']:['#365b3e','#48794a','#68964e','#92b664'];for(let [dx,dy,sz] of [[-8,-20,10],[9,-19,10],[0,-29,12],[-1,-16,10]]){let xx=x+dx,yy=y+dy;poly(g,colors[0],[[xx-sz,yy],[xx-sz+3,yy-7],[xx-4,yy-10],[xx+6,yy-9],[xx+sz,yy-3],[xx+sz,yy+4],[xx+3,yy+8],[xx-7,yy+7]]);poly(g,colors[1],[[xx-sz+2,yy-1],[xx-5,yy-8],[xx+4,yy-7],[xx+sz-2,yy-2],[xx+4,yy+4],[xx-5,yy+3]]);r(g,colors[2],xx-5,yy-5,8,3);r(g,colors[3],xx-4,yy-6,4,1);r(g,colors[2],xx+4,yy,4,2)}};
 const hut=(x,y,roof='#b99a53')=>{poly(g,'#9a7649',[[x-18,y-13],[x,y-4],[x,y+13],[x-18,y+3]]);poly(g,'#715337',[[x,y-4],[x+21,y-14],[x+21,y+3],[x,y+13]]);poly(g,'#513c2a',[[x+6,y],[x+14,y-4],[x+14,y+6],[x+6,y+10]]);poly(g,roof,[[x-23,y-14],[x-4,y-36],[x+25,y-17],[x,y-3]]);poly(g,'#80663e',[[x-4,y-36],[x+27,y-21],[x+25,y-17],[x,y-3],[x+7,y-22]]);for(let i=0;i<5;i++){g.strokeStyle='#e2c886';g.lineWidth=1;g.beginPath();g.moveTo(x-19+i*4,y-14-i*4);g.lineTo(x-2+i*5,y-5-i*3);g.stroke()}r(g,'#e8b95e',x-12,y-4,4,5)};
 const fence=(u,v)=>{let p=iso(u,v);poly(g,'#57412b',[[p.x-4,p.y],[p.x-4,p.y-15],[p.x,p.y-20],[p.x+4,p.y-15],[p.x+4,p.y+2]]);r(g,'#aa8251',p.x-3,p.y-14,3,14)};
 if(war){for(let i=0;i<14;i++)fence(i*16,-8);let p=iso(112,-15);hut(p.x,p.y,'#697884');}else if(!raid){for(let i=0;i<7;i++){let p=iso(-10,15+i*33);pine(p.x,p.y,i===1||i===5)}for(let i=0;i<7;i++){let p=iso(235,5+i*34);pine(p.x,p.y,kind===1&&i%2===0)}let p=iso(184,-25);hut(p.x,p.y);p=iso(36,-25);hut(p.x,p.y);}
 for(let i=0;i<14;i++){let p=iso(i%2?-12:239,random()*244);rock(p.x,p.y,1)}
 for(let i=0;i<105;i++){let u=random()*224,v=random()*240;if(Math.abs(u-112)<27)continue;let p=iso(u,v);r(g,'#597944',p.x,p.y,1,3);r(g,'#abc57a',p.x+1,p.y-1,1,2);if(i%8===0){r(g,'#fbdfb1',p.x-1,p.y-2,3,2);r(g,'#c88f58',p.x,p.y-1,1,1)}}
 if(raid){for(let i=0;i<6;i++){let p=iso(i*40,-4);rock(p.x,p.y,1.6)}g.strokeStyle='#b3a28b';g.lineWidth=2;let p=iso(112,120);g.beginPath();g.ellipse(p.x,p.y,78,48,0,0,Math.PI*2);g.stroke()}
 });terrainCache.set(key,c);return c}
function drawIso(){drawFieldTerrain();drawAbilityGround();drawSkillBarrier();drawWolfTelegraphs();const P=(o)=>iso(o.x,o.y);function ellipse(x,y,rx,ry,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
 if(raidZone){const p=P(raidZone),atlas=effectAtlases.explosion;if(atlas){const size=atlas.width/4;g.save();g.globalAlpha=.5+Math.sin(clock*16)*.15;g.drawImage(atlas,2*size,0,size,size,p.x-34,p.y-22,68,44);g.restore()}}
 drawHuntDrops();
 let sorted=[...(mode==='town'?townFacilityActors():[]),...(abilityState.spirits||[]).map(spirit=>({spirit,y:P(spirit).y})),...enemies.map(e=>({e,y:P(e).y})),...corpses.map(e=>({corpse:e,y:P(e).y})),{p:true,y:P(player).y}].sort((a,b)=>a.y-b.y);for(let a of sorted){if(a.facility){drawTownFacility(a.facility);continue}if(a.spirit){drawSpirit(a.spirit);continue}if(a.corpse){drawMonster(a.corpse,true);continue}if(a.p){let p=P(player),im=liveHeroImage();ellipse(p.x,p.y+1,10,4,'#34452f88');let mounted=job()[3].startsWith('horse'),pixelWorld=mounted?.4:54/128,drawSize=im.width*pixelWorld,footOffset=drawSize-4*pixelWorld-4;g.save();if(!drawWhirlwindActor(p)){applyHeroImpactPose(p);g.drawImage(im,p.x-drawSize/2,p.y-footOffset,drawSize,drawSize);if(motion.hit>.11){g.globalAlpha=.24;g.drawImage(heroHitFlash(im),p.x-drawSize/2,p.y-footOffset,drawSize,drawSize)}}g.restore();r(g,'#342d2b',p.x-12,p.y-36,24,4);r(g,'#82c66c',p.x-11,p.y-35,22*player.hp/maxhp(),2);continue}drawMonster(a.e)}
 drawAbilityFX();drawJobIdentity();
 for(let f of fx){let p=P(f);g.globalAlpha=Math.min(1,f.t*6);if(f.type==='dmg'){queuePolishedDamage(f,p)}else{drawLegacyCombatFX(f,p)}g.globalAlpha=1}if(target){let p=P(target);g.strokeStyle='#fff0a2';g.strokeRect(p.x-3,p.y-3,6,6)}
}
/* Hand-shaped monster sprites, with silhouettes specific to each creature. */
function detailedBeast(kind,frame=0,elite=false){return make(36,30,g=>{let colors=[['#41474b','#6c7377','#a1a5a3','#d4d5c8'],['#653c2e','#b4663d','#de9e5c','#f3d4a0'],['#49372d','#76543e','#a68157','#e1d0ac'],['#382e29','#5c4537','#997252','#c0a27b'],['#674229','#c98c3b','#e8b965','#f7e1b8']][kind];let [o,m,l,h]=colors;if(elite){o='#282a37';m='#4d5268';l='#8b95a7';h='#c4c8cb'}let step=frame%2;
 const p=(c,pts)=>poly(g,c,pts);r(g,'#2a332a55',4,26,27,2);
 if(kind===3){p(o,[[5,13],[7,7],[13,4],[23,5],[28,9],[33,12],[34,19],[29,22],[27,26],[21,26],[20,21],[13,21],[11,26],[5,26],[4,21]]);p(m,[[6,13],[9,8],[15,6],[23,8],[25,16],[20,20],[9,20]]);p(l,[[9,9],[15,7],[20,8],[22,11],[13,13],[7,12]]);p(m,[[25,10],[30,10],[32,15],[31,20],[25,20],[23,16]]);r(g,m,25,6,4,5);r(g,m,30,8,4,4);r(g,l,28,16,5,4);r(g,o,32,16,2,2);r(g,h,28,12,1,1);r(g,l,6,21,4,4);r(g,l,22,21,4,4);return}
 p(o,[[2,10],[5,8],[9,13],[12,11],[20,10],[23,8],[25,4],[28,9],[31,5],[32,11],[35,15],[35,18],[30,21],[25,20],[24,26],[19,26],[18,21],[12,21],[11,25],[6,25],[6,18],[3,15]]);
 p(m,[[4,10],[9,15],[13,12],[21,11],[25,10],[30,11],[33,15],[32,19],[25,19],[22,17],[13,19],[8,18],[5,15]]);p(l,[[8,14],[12,12],[19,12],[23,11],[25,13],[18,15],[12,16]]);p(m,[[7,18],[11,18],[10,23+step],[7,23+step]]);p(m,[[20,18],[24,18],[23,24-step],[20,24-step]]);p(l,[[25,6],[27,10],[25,11]]);p(l,[[30,7],[31,11],[29,11]]);p(h,[[26,16],[30,17],[34,16],[34,18],[30,20],[26,19]]);r(g,o,33,15,2,2);r(g,elite?'#ff6b4f':'#edcf6c',29,13,2,1);
 if(kind===1){p(o,[[1,5],[4,4],[10,10],[12,17],[9,20],[4,15],[1,10]]);p(l,[[2,6],[4,6],[9,11],[10,16],[7,16],[3,11]]);r(g,h,2,6,2,4)}
 if(kind===2){p(o,[[6,10],[10,6],[13,7],[15,5],[18,8],[22,8],[26,11],[23,15],[10,15]]);p(m,[[8,11],[13,9],[20,9],[24,12],[20,16],[9,16]]);r(g,l,9,9,12,2);r(g,h,32,19,2,4);r(g,h,29,20,2,2);r(g,m,32,15,4,4)}
 if(kind===4){for(let x=11;x<23;x+=4)p(o,[[x,12],[x+2,12],[x+1,17],[x,18]]);r(g,o,26,10,2,3);r(g,o,30,10,2,2);r(g,h,25,17,7,3)}
 })}

// Decorative outskirts extend the existing arena; collision and playable bounds are unchanged.
const outskirtsCache=new Map(),comfortCache=new Map();
function comfortImage(image,key){if(!comfortCache.has(key))comfortCache.set(key,make(image.width,image.height,z=>{z.filter='saturate(.6) brightness(.92) contrast(.94)';z.drawImage(image,0,0)}));return comfortCache.get(key)}

const terrainLayer={canvas:null,scene:'',left:0,top:0,width:0,height:0,builds:0,blits:0};
function drawFieldTerrain(){if(isWideField()){drawExpeditionTerrain();return}const desktop=isDesktopView(),calm=desktop&&pcDisplay.calm,key=mapKey(s.area,mode,stageNo),map=imageMaps[key]||isoMap(s.area,mode);const scale=fieldCamera.scale,l=-fieldCamera.x/scale,t=-fieldCamera.y/scale,w=fieldCamera.width/scale,h=fieldCamera.height/scale,scene=key+':'+calm;let layer=terrainLayer;if(!layer.canvas||layer.scene!==scene||l<layer.left||t<layer.top||l+w>layer.left+layer.width||t+h>layer.top+layer.height){const margin=144,left=Math.floor((l-margin)/64)*64,top=Math.floor((t-margin)/64)*64,width=Math.ceil((w+margin*2+64)/64)*64,height=Math.ceil((h+margin*2+64)/64)*64;const canvas=make(width,height,z=>{z.translate(-left,-top);paintCachedTerrain(z,left,top,width,height,true,calm,key,map)});Object.assign(layer,{canvas,scene,left,top,width,height});layer.builds++}g.clearRect(l,t,w,h);g.drawImage(layer.canvas,layer.left,layer.top);layer.blits++}
function paintCachedTerrain(ctx,l,t,w,h,desktop,calm,key,map){
ctx.save();ctx.imageSmoothingEnabled=false;
const im=calm?comfortImage(map,'map:'+key):map;
// Reflect the existing map at its edges so the decorative surround shares its terrain and palette.
for(let row=Math.floor(t/320);row<Math.ceil((t+h)/320);row++)for(let col=Math.floor(l/320);col<Math.ceil((l+w)/320);col++){
ctx.save();ctx.translate(col*320+(Math.abs(col)%2?320:0),row*320);ctx.scale(Math.abs(col)%2?-1:1,1);ctx.drawImage(im,0,0,320,320);ctx.restore();
}ctx.restore();}
