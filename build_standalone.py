from pathlib import Path
import re,base64
p=Path(__file__).resolve().parent
def uri(file):
 mime={'.png':'image/png','.svg':'image/svg+xml','.gif':'image/gif'}[file.suffix]
 return 'data:'+mime+';base64,'+base64.b64encode(file.read_bytes()).decode()
h=(p/'index.html').read_text().replace('<link rel="stylesheet" href="base.css">','<style>'+(p/'base.css').read_text()+'</style>').replace('<link rel="stylesheet" href="mobile.css">','<style>'+(p/'mobile.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="battle-ui.css">','<style>'+(p/'battle-ui.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="menu-redesign.css">','<style>'+(p/'menu-redesign.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="joseon-ui.css">','<style>'+(p/'joseon-ui.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="scenario-story.css">','<style>'+(p/'scenario-story.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="button-polish.css">','<style>'+(p/'button-polish.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="hub-expansion.css">','<style>'+(p/'hub-expansion.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="battle-polish.css">','<style>'+(p/'battle-polish.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="gear-workshop.css">','<style>'+(p/'gear-workshop.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="gear-refine.css">','<style>'+(p/'gear-refine.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="gear-manage.css">','<style>'+(p/'gear-manage.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="gear-simple.css">','<style>'+(p/'gear-simple.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="ux-polish.css">','<style>'+(p/'ux-polish.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="entry.css">','<style>'+(p/'entry.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="haedong-ui.css">','<style>'+(p/'haedong-ui.css').read_text()+'</style>')
h=h.replace('<link rel="stylesheet" href="haedong-motion.css">','<style>'+(p/'haedong-motion.css').read_text()+'</style>')
for src in re.findall(r'<script src="([^"]+)"></script>',h):
 text=(p/src).read_text()
 if src=='haedong-motion.js':
  text=text.replace("function hdLogoURL(){return 'assets/haedong/wordmark.png'}",'function hdLogoURL(){return '+repr(uri(p/'assets/haedong/wordmark.png'))+'}')
 if src=='haedong-ui.js':
  text=text.replace("function haedongSceneURL(){return 'assets/haedong/gate-dawn.png'}",'function haedongSceneURL(){return '+repr(uri(p/'assets/haedong/gate-dawn.png'))+'}')
 if src=='battle-polish.js':
  import json
  weapons={f.stem:uri(f) for f in (p/'assets/weapons').glob('*.svg')}
  assert len(weapons)==32
  text=text.replace("function weaponIconURL(slug){return 'assets/weapons/'+slug+'.svg'}",'const embeddedWeaponIcons='+json.dumps(weapons)+';function weaponIconURL(slug){return embeddedWeaponIcons[slug]}')
 if src=='town-npcs.js':
  import json
  npc={f.stem:uri(f) for f in (p/'assets/town/npcs').glob('*.png')}
  assert set(['forge','training','board','supply','storage']).issubset(npc), 'NPC 5종 이미지 누락'
  text=text.replace("function townNPCAssetURL(id){return 'assets/town/npcs/'+id+'.png'}",'const embeddedTownNPCs='+json.dumps(npc)+';function townNPCAssetURL(id){return embeddedTownNPCs[id]}')
 if src=='town-services.js':
  text=text.replace("function refugeeMapURL(){return 'assets/town/refugee-camp.png'}",'function refugeeMapURL(){return '+repr(uri(p/'assets/town/refugee-camp.png'))+'}')
  text=text.replace("function trainingDummyURL(){return 'assets/town/training-dummy.svg'}",'function trainingDummyURL(){return '+repr(uri(p/'assets/town/training-dummy.svg'))+'}')
 if src=='scenario-story.js':
  import json
  art={f.stem:uri(f) for f in (p/'assets/locations').glob('*.png')}
  text=text.replace("function locationIllustrationURL(key){return 'assets/locations/'+key+'.png'}",'const embeddedLocationArt='+json.dumps(art)+';function locationIllustrationURL(key){return embeddedLocationArt[key]}')
 if src=='image-maps.js':
  maps={f.stem:uri(f) for f in (p/'assets/maps-v3').glob('*.png') if f.stem.startswith(('town-','hunt-','scenario-','raid-'))}
  import json
  text=text.replace("const mapURL=k=>'assets/maps-v3/'+k+'.png';",'const embeddedMaps='+json.dumps(maps)+';const mapURL=k=>embeddedMaps[k];')
 if src=='runtime-assets.js':
  import json
  assets={f.stem:uri(f) for f in (p/'assets/sprites').glob('*.png')}
  text=text.replace("function runtimeAssetURL(name){return 'assets/sprites/'+name+'.png'}",'const embeddedSprites='+json.dumps(assets)+';function runtimeAssetURL(name){return embeddedSprites[name]}')
  classes={f.stem:uri(f) for f in (p/'assets/classes').glob('*.png')}
  animations={f.stem:uri(f) for f in (p/'assets/animations').glob('*.png')}
  text=text.replace("function classAssetURL(name){return 'assets/classes/'+name+'.png'}",'const embeddedClasses='+json.dumps(classes)+';function classAssetURL(name){return embeddedClasses[name]}')
  text=text.replace("function animationAssetURL(name){return 'assets/animations/'+name+'.png'}",'const embeddedAnimations='+json.dumps(animations)+';function animationAssetURL(name){return embeddedAnimations[name]}')
  motion_sheets={f.stem:uri(f) for f in (p/'assets/motions').glob('*.png')}
  text=text.replace("function motionSheetURL(name){return 'assets/motions/'+name+'.png'}",'const embeddedMotionSheets='+json.dumps(motion_sheets)+';function motionSheetURL(name){return embeddedMotionSheets[name]}')
  scenery={name:uri(p/'assets/maps-v3'/(name+'.png')) for name in ['tree', 'smalltree', 'rock2', 'rock', 'pink', 'white', 'willow', 'cliff', 'cave', 'stone', 'house', 'smallhouse', 'hut', 'stall', 'well', 'forge', 'gate', 'tower', 'fence', 'flag', 'blueflag', 'cart', 'crates', 'tent', 'log']}
  text=text.replace("function sceneryURL(name){return 'assets/maps-v3/'+name+'.png'}",'const embeddedScenery='+json.dumps(scenery)+';function sceneryURL(name){return embeddedScenery[name]}')
 if src=='gear-refine.js':
  import json
  art={str(f.relative_to(p/'assets/gear-v925')):uri(f) for f in (p/'assets/gear-v925').rglob('*.png') if f.parent.name!='source'}
  text=text.replace("function gearWeaponURL(slug,master=false){return 'assets/gear-v925/'+(master?'master/':'base/')+slug+'.png'}",'const refinedWeaponArt='+json.dumps(art)+';function gearWeaponURL(slug,master=false){return refinedWeaponArt[(master?"master/":"base/")+slug+".png"]}')
 if src=='gear-workshop.js':
  import json
  gear_art={f.stem:uri(f) for f in (p/'assets/gear-v924').glob('*.png')}
  text=text.replace("function gearArtURL(name){return 'assets/gear-v924/'+name+'.png'}",'const embeddedGearArt='+json.dumps(gear_art)+';function gearArtURL(name){return embeddedGearArt[name]}')
 if src=='equipment.js':
  import json
  equipment={f.stem:uri(f) for f in (p/'assets/equipment').glob('*-icon.png')}
  text=text.replace("function equipmentAssetURL(name){return 'assets/equipment/'+name+'.png'}",'const embeddedEquipment='+json.dumps(equipment)+';function equipmentAssetURL(name){return embeddedEquipment[name]}')
 if src=='monsters.js':
  import json
  monsters={f.stem:uri(f) for f in (p/'assets/monsters').glob('*.png')}
  text=text.replace("function monsterAssetURL(slug){return 'assets/monsters/'+slug+'.png'}",'const embeddedMonsters='+json.dumps(monsters)+';function monsterAssetURL(slug){return embeddedMonsters[slug]}')
 if src=='skill-engine.js':
  import json
  icons={f.stem:uri(f) for f in (p/'assets/skills').glob('*.png')}
  guides={f.stem:uri(f) for f in (p/'assets/skill-guides').glob('*.gif')}
  text=text.replace("function skillGuideURL(id){return 'assets/skill-guides/'+id+'.gif'}",'const embeddedSkillGuides='+json.dumps(guides)+';function skillGuideURL(id){return embeddedSkillGuides[id]}')
  text=text.replace("function abilityIconURL(id){return 'assets/skills/'+id+'.png'}",'const embeddedSkillIcons='+json.dumps(icons)+';function abilityIconURL(id){return embeddedSkillIcons[id]}')
 if src=='effect-assets.js':
  import json
  effects={f.stem:uri(f) for f in (p/'assets/effects').glob('*.png')}
  text=text.replace("function effectAtlasURL(name){return 'assets/effects/'+name+'.png'}",'const embeddedEffectAtlases='+json.dumps(effects)+';function effectAtlasURL(name){return embeddedEffectAtlases[name]}')
 h=h.replace('<script src="'+src+'"></script>','<script>'+text+'</script>')
for src in set(re.findall(r'src="(assets/ui/[^"]+)"',h)):
 h=h.replace('src="'+src+'"','src="'+uri(p/src)+'"')
for src in set(re.findall(r"url\(['\"]?(assets/ui/[^)'\"]+)['\"]?\)",h)):
 h=h.replace(src,uri(p/src))
p.joinpath('haedong-v0-9-39.html').write_text(h)
