/* v0.5: all 32 job PNGs plus independent animation frame PNGs. */
const runtimeImages={},classImages={},animationImages={},classMotionSheets={},runtimeFrames=new Map();
const runtimeFiles=['swordsman','iron-warrior','hwarang','swordsman-hwando','wolf','wild-dog','black-wolf','wolf-king'];
const classAssetByName={"검사": "swordsman", "철갑무사": "iron-warrior", "화랑": "hwarang", "검객": "swordsman-hwando", "창병": "spearman", "개마무사": "gaema-warrior", "월도무사": "woldo-warrior", "금군": "royal-guard", "궁수": "archer", "신궁": "master-archer", "궁기병": "mounted-archer", "쇠뇌병": "crossbowman", "포수": "gunner", "조총수": "musketeer", "화포장": "cannoneer", "착호포수": "tiger-hunter", "무예가": "martial-artist", "권법가": "fist-master", "택견꾼": "taekkyeon", "역사": "strongman", "술사": "spellcaster", "도사": "taoist", "무당": "shaman", "법승": "monk", "유랑객": "wanderer", "의적": "righteous-bandit", "자객": "assassin", "망나니": "executioner", "악공": "musician", "군악사": "war-drummer", "풍류객": "geomungo", "무악사": "janggu"};
classAssetByName['수련생']='swordsman';
const animationFiles=['wolf','wolf-dog','wolf-black','wolf-king'].flatMap(name=>Array.from({length:12},(_,i)=>name+'-'+i));
const classMotionFiles=[...new Set(Object.values(classAssetByName))];

function runtimeAssetURL(name){return 'assets/sprites/'+name+'.png'}
function classAssetURL(name){return 'assets/classes/'+name+'.png'}
function animationAssetURL(name){return 'assets/animations/'+name+'.png'}
function motionSheetURL(name){return 'assets/motions/'+name+'.png'}
function readRuntimeImage(name,url,dict){return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>{dict[name]=im;resolve()};im.onerror=()=>reject(new Error('캐릭터 이미지 로딩 실패: '+name));im.src=url})}
function loadRuntimeAssets(){return Promise.all([...runtimeFiles.map(name=>readRuntimeImage(name,runtimeAssetURL(name),runtimeImages)),...[...new Set(Object.values(classAssetByName))].map(name=>readRuntimeImage(name,classAssetURL(name),classImages)),loadClassMotion(classAssetByName[job()[0]])])}
function runtimeHero(j,frame=0,attacking=false){const name=classAssetByName[j[0]],im=classImages[name];if(!im)return null;const dir=typeof facing==='undefined'?1:facing;if(!frame&&dir>=0)return im;const key='class:'+name+frame+dir;if(!runtimeFrames.has(key))runtimeFrames.set(key,make(im.width,im.height,z=>{if(dir<0){z.translate(im.width,0);z.scale(-1,1)}z.drawImage(im,0,frame?-1:0)}));return runtimeFrames.get(key)}
function runtimeWolf(k,frame,elite){return k===0?runtimeImages[elite?'black-wolf':'wolf']||null:null}
function wolfFrame(e){return animatedWolfFrame(e)}
const pcScenery={};const sceneryNames=['tree', 'smalltree', 'rock2', 'rock', 'pink', 'white', 'willow', 'cliff', 'cave', 'stone', 'house', 'smallhouse', 'hut', 'stall', 'well', 'forge', 'gate', 'tower', 'fence', 'flag', 'blueflag', 'cart', 'crates', 'tent', 'log'];
function sceneryURL(name){return 'assets/maps-v3/'+name+'.png'}
function loadPcScenery(){return Promise.all(sceneryNames.map(name=>new Promise((ok,no)=>{let im=new Image();im.onload=()=>{pcScenery[name]=im;ok()};im.onerror=()=>no(new Error('주변 지형 로딩 실패: '+name));im.src=sceneryURL(name)})))}

const motionLoads=new Map(),motionUse=new Map(),failedMotionSheets=new Set();
function loadClassMotion(slug){if(classMotionSheets[slug]){motionUse.set(slug,performance.now());return Promise.resolve(classMotionSheets[slug])}if(motionLoads.has(slug))return motionLoads.get(slug);if(failedMotionSheets.has(slug))return Promise.reject(new Error('직업 모션 로딩 실패: '+slug));const p=readRuntimeImage(slug,motionSheetURL(slug),classMotionSheets).then(()=>{motionLoads.delete(slug);motionUse.set(slug,performance.now());while(Object.keys(classMotionSheets).length>4){const candidates=[...motionUse.entries()].filter(([name])=>name!==slug&&name!==classAssetByName[job()[0]]).sort((a,b)=>a[1]-b[1]);if(!candidates.length)break;const name=candidates[0][0];delete classMotionSheets[name];motionUse.delete(name);for(const key of runtimeFrames.keys())if(key.startsWith('motion:'+name+':')||key.startsWith('flip:motion:'+name+':'))runtimeFrames.delete(key)}return classMotionSheets[slug]}).catch(error=>{motionLoads.delete(slug);failedMotionSheets.add(slug);throw error});motionLoads.set(slug,p);return p}
function ensureClassMotion(slug){if(!classMotionSheets[slug]&&!motionLoads.has(slug)&&!failedMotionSheets.has(slug))loadClassMotion(slug).catch(error=>{say(error.message);console.error(error)})}
