
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { buildCityWorld } from './city-world.js?v=20261207g5';
import { CHARACTER_ART, CHARACTER_ART_GALLERY } from './art-assets.js';

const $=id=>document.getElementById(id);
const SAVE_KEY='usr-social-run-save-v3';
const LEGACY_SAVE_KEY='usr-social-run-save-v2';
const OLDER_SAVE_KEY='usr-social-run-save-v1';
// All balances, chapter rewards and shop prices are integer euro cents; each legacy SP unit maps 1:1 to one cent.
const STORY_CONFIG_KEY='usr-social-run-story-config-v1';
const DEFAULT_SAVE={gameCoins:0,unbankedPfandCents:0,best:0,owned:[],story:{unlockedChapter:1,wonChapters:[],path:null,discoveredHotspots:[],openWorldWins:0,discoveredSites:[],quests:{},questItems:[],respect:0,batteryRangeBonus:0},equipped:{helmet:'basic',jacket:'basic',deck:'basic',scooter:'basic',motor:'basic',battery:'basic',wheels:'basic',pants:'basic'}};
function migrateSave(old){
 const migrated={...DEFAULT_SAVE,...old};
 migrated.gameCoins=Math.max(0,Math.floor(Number(old.gameCoins??old.pfandCents??((Number(old.points)||0)*5))||0));
 migrated.best=Math.max(0,Math.floor(Number(old.best)||0));
 migrated.equipped={...DEFAULT_SAVE.equipped,...(migrated.equipped||{})};
 migrated.owned=Array.isArray(migrated.owned)?migrated.owned:[];
 migrated.story={...DEFAULT_SAVE.story,...(migrated.story||{})};
 migrated.story.unlockedChapter=Math.max(1,Math.min(5,Math.floor(Number(migrated.story.unlockedChapter)||1)));
 migrated.story.wonChapters=Array.isArray(migrated.story.wonChapters)?[...new Set(migrated.story.wonChapters.map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=5))]:[];
 migrated.story.path=typeof migrated.story.path==='string'?migrated.story.path:(migrated.story.unlockedChapter>1?'simple':null);
 migrated.story.discoveredHotspots=Array.isArray(migrated.story.discoveredHotspots)?[...new Set(migrated.story.discoveredHotspots.filter(id=>typeof id==='string'&&/^[a-z0-9_-]{2,40}$/i.test(id)))].slice(0,80):[];
 migrated.story.openWorldWins=Math.max(0,Math.min(50,Math.floor(Number(migrated.story.openWorldWins)||0)));
 migrated.story.discoveredSites=Array.isArray(migrated.story.discoveredSites)?[...new Set(migrated.story.discoveredSites.filter(id=>typeof id==='string'&&/^[a-z0-9_-]{2,40}$/i.test(id)))].slice(0,20):[];
 migrated.story.quests=migrated.story.quests&&typeof migrated.story.quests==='object'&&!Array.isArray(migrated.story.quests)?Object.fromEntries(Object.entries(migrated.story.quests).filter(([id,state])=>/^[a-z0-9_-]{2,40}$/i.test(id)&&state&&typeof state==='object').map(([id,state])=>[id,{status:['active','complete'].includes(state.status)?state.status:'active',step:Math.max(0,Math.min(20,Math.floor(Number(state.step)||0))),choice:typeof state.choice==='string'?state.choice:null,deliveredTo:Array.isArray(state.deliveredTo)?[...new Set(state.deliveredTo.filter(x=>typeof x==='string'&&/^[a-z0-9_-]{2,40}$/i.test(x)))].slice(0,10):[]}])):{};
 migrated.story.questItems=Array.isArray(migrated.story.questItems)?[...new Set(migrated.story.questItems.filter(id=>typeof id==='string'&&/^[a-z0-9_-]{2,40}$/i.test(id)))].slice(0,100):[];
 migrated.story.respect=Math.max(0,Math.min(999,Math.floor(Number(migrated.story.respect)||0)));
 migrated.story.batteryRangeBonus=Math.max(0,Math.min(5000,Math.floor(Number(migrated.story.batteryRangeBonus)||0)));
 migrated.unbankedPfandCents=Math.max(0,Math.floor(Number(migrated.unbankedPfandCents)||0));
 delete migrated.pfandCents;delete migrated.points;
 return migrated;
}
let save;
try{
 const old=JSON.parse(localStorage.getItem(SAVE_KEY)||localStorage.getItem(LEGACY_SAVE_KEY)||localStorage.getItem(OLDER_SAVE_KEY)||'{}');
 save=migrateSave(old);
}catch{save={...DEFAULT_SAVE,owned:[],equipped:{...DEFAULT_SAVE.equipped}}}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch{}}

function validateStoryData(value){
 if(!value||value.schemaVersion!==1||!Array.isArray(value.paths)||value.paths.length<2||value.paths.length>6)throw new Error('Die Geschichte braucht 2 bis 6 Lebenswege.');
 const ids=new Set();
 for(const path of value.paths){
  if(!path||typeof path.id!=='string'||!/^[a-z0-9_-]{2,40}$/i.test(path.id)||ids.has(path.id))throw new Error('Lebenswege benötigen eindeutige IDs.');
  ids.add(path.id);
  if(typeof path.title!=='string'||!path.title.trim()||typeof path.description!=='string')throw new Error('Jeder Lebensweg braucht Titel und Beschreibung.');
  if(!path.chapters||typeof path.chapters!=='object')throw new Error('Kapitel fehlen in einem Lebensweg.');
  for(let id=1;id<=5;id++){
   const chapter=path.chapters[String(id)];
   if(!chapter||['title','place','story','goal','tip'].some(key=>typeof chapter[key]!=='string'))throw new Error('Lebensweg '+path.title+': Kapitel '+id+' ist unvollständig.');
   if(!Number.isInteger(chapter.reward)||chapter.reward<0||chapter.reward>1000000)throw new Error('Kapitel '+id+': Preisgeld muss in Cent zwischen 0 und 10.000 € liegen.');
  }
 }
 if(typeof value.title!=='string'||typeof value.intro!=='string')throw new Error('Geschichtentitel oder Einleitung fehlen.');
 return value;
}
async function loadDefaultStoryData(){
 const response=await fetch('./story.json',{cache:'no-store'});
 if(!response.ok)throw new Error('story.json konnte nicht geladen werden: '+response.status);
 return validateStoryData(await response.json());
}
const DEFAULT_STORY_DATA=await loadDefaultStoryData();
async function loadWorldConfig(){
 const response=await fetch('./world.json',{cache:'no-store'});
 if(!response.ok)throw new Error('world.json konnte nicht geladen werden: '+response.status);
 const value=await response.json();
 if(value.schemaVersion!==1||!Array.isArray(value.hotspots)||value.hotspots.length<5||!Array.isArray(value.pickups)||!Array.isArray(value.stuntAreas)||value.stuntAreas.length<3||!Array.isArray(value.encounters)||value.encounters.length<3||!Array.isArray(value.questGivers)||value.questGivers.length<4||!Array.isArray(value.questItems)||value.questItems.length<6)throw new Error('Ungültige Open-World-Karte oder Questdaten.');
 return value;
}
const WORLD_CONFIG=await loadWorldConfig();
function cloneStoryData(value){return JSON.parse(JSON.stringify(value))}
let storyData=cloneStoryData(DEFAULT_STORY_DATA);
try{
 const stored=localStorage.getItem(STORY_CONFIG_KEY);
 if(stored)storyData=validateStoryData(JSON.parse(stored));
}catch{storyData=cloneStoryData(DEFAULT_STORY_DATA)}
if(save.story.path&&!storyData.paths.some(path=>path.id===save.story.path)){
 save.story.path=save.story.wonChapters.length?storyData.paths[0].id:null;
 persist();
}
function getSelectedStoryPath(){return storyData.paths.find(path=>path.id===save.story.path)||null}
function getOpenWorldWins(){return Math.max(0,Number(save.story.openWorldWins)||0)}
function getDiscoveredSiteCount(){return Array.isArray(save.story.discoveredSites)?save.story.discoveredSites.length:0}
function getWorldReachRadius(){
 const base=WORLD_CONFIG.startRadius||132;
 return Math.min(WORLD_CONFIG.maxRadius||WORLD_CONFIG.bounds-4,base+Math.min(4,getOpenWorldWins())*34+Math.min(5,getDiscoveredSiteCount())*12);
}
function getOpenWorldBatteryRange(){
 const battery=catalog.find(item=>item.id===save.equipped.battery);
 return 720+(battery?.rangeBonus||0)+(save.story.batteryRangeBonus||0)+Math.min(4,getOpenWorldWins())*45;
}
function isHotspotUnlocked(data){
 return (!data.chapter||data.chapter<=save.story.unlockedChapter)&&getOpenWorldWins()>=(data.winsRequired||0);
}
function getQuestState(id){
 return save.story.quests[id]||{status:'not-started',step:0,choice:null,deliveredTo:[]};
}
function getQuestItems(id){return WORLD_CONFIG.questItems.filter(item=>item.questId===id)}
function getQuestCollectedCount(id){const collected=new Set(save.story.questItems);return getQuestItems(id).filter(item=>collected.has(item.id)).length}
function getQuestStatusLabel(id){
 const state=getQuestState(id);
 return state.status==='complete'?'ABGESCHLOSSEN':state.status==='active'?'AKTIV':'NEU';
}
function getQuestTaskText(id){
 const state=getQuestState(id);
 if(state.status==='complete')return 'Abgeschlossen · '+(id==='kobalt-respect'?'Kobalt hat seinen Respekt zurück.':id==='baba-parts'?'Baba hat seine Garage wieder flott.':id==='leni-mural'?'Das Wandbild gehört jetzt dem ganzen Kiez.':id==='vanessa-meet'?'Vanessa hat dich kennengelernt.':'Alle Briefe sind angekommen.');
 if(state.status!=='active')return 'Noch nicht angenommen';
 if(id==='kobalt-respect'){
  if(state.step===1)return 'Sammle die drei Demo-Splitter ('+getQuestCollectedCount(id)+'/3)';
  if(state.step===2)return 'Sprich mit DJ Mira im Frequenzraum';
  if(state.step===3)return 'Finde Rex und kläre die Sache ohne Gewalt';
  if(state.step===4)return 'Bring Kobalt die Wahrheit zurück und entscheide über das Comeback';
 }
 if(id==='baba-parts')return state.step===1?'Finde drei brauchbare Scooter-Teile ('+getQuestCollectedCount(id)+'/3)':'Bring die Teile zu Baba Turbo';
 if(id==='leni-mural')return state.step===1?'Finde drei Sprühkappen ('+getQuestCollectedCount(id)+'/3)':'Kehre mit den Farben zu Leni zurück';
 if(id==='nora-delivery')return state.step===1?'Bring die Briefe zu Mira, Baba und Rex ('+(state.deliveredTo||[]).length+'/3)':'Melde dich bei Nora zurück';
 return 'Finde den nächsten Hinweis';
}
function getStoryChapter(chapter){
 const path=getSelectedStoryPath();
 const authored=path?.chapters?.[String(chapter.id)]||{};
 return {...chapter,...authored,bots:chapter.bots};
}
function storeStoryData(){
 validateStoryData(storyData);
 localStorage.setItem(STORY_CONFIG_KEY,JSON.stringify(storyData));
 if(save.story.path&&!storyData.paths.some(path=>path.id===save.story.path))save.story.path=null;
 persist();renderStory();
}

const chapters=[
 {id:1,title:'Pfand & Asphalt',place:'Bahnhofs-Unterführung',distance:360,reward:400,difficulty:0.00,story:'Du bist Mika. Du hast keine feste Wohnung, aber dein alter E-Scooter bringt dich durch die Stadt. Tagsüber sammelst du Pfandflaschen und Dosen. Nachts hörst du unter der Bahnhof-Unterführung von einem kleinen Rennen: Dein erster Sieg könnte dir endlich Geld für einen sicheren Akku und bessere Reifen bringen.',goal:'Lerne die Strecke kennen und schlage deinen ersten Rivalen.',tip:'Fahre sauber: Wechsle vor Hindernissen die Spur und sammle Pfand auf freien Bahnen.',bots:[{name:'Raffi',speed:21.7,lane:0,color:0x26d9ff}]},
 {id:2,title:'Die Neon-Unterführung',place:'Alter U-Bahn-Tunnel',distance:460,reward:550,difficulty:0.12,story:'Der erste Sieg spricht sich herum. Zora und Tekk nehmen dich nicht mehr als Zufallstreffer wahr. Der Tunnel ist enger, die Hindernisse dichter. Du merkst: Ein schneller Motor hilft – aber ohne gute Rollen kommst du nicht sauber durch die Kurven.',goal:'Besiege zwei Rivalen und beweise, dass dein erster Sieg kein Glück war.',tip:'Rennrollen verkürzen die Spurwechsel-Pause. Ein stärkerer Motor hilft auf den langen Geraden.',bots:[{name:'Zora',speed:23.4,lane:0,color:0xff4bbf},{name:'Tekk',speed:24.0,lane:2,color:0xffc64a}]},
 {id:3,title:'Güterbahnhof bei Nacht',place:'Güterbahnhof & Rangiergleise',distance:540,reward:700,difficulty:0.24,story:'Am Güterbahnhof wartet ein ganzes Team. Die Strecke ist unübersichtlich, und die Fahrer wechseln ständig ihre Linie. Ein robuster Akku kann dir einen zusätzlichen Fehler verzeihen. Du musst entscheiden, ob du zuerst Tempo oder Sicherheit kaufst.',goal:'Komme gegen drei Bots als Erster ins Ziel.',tip:'Der Power-Akku gibt dir ein zusätzliches Leben. Für dieses Kapitel ist das eine echte Sicherheitsreserve.',bots:[{name:'Bolt',speed:24.9,lane:0,color:0x7dff9d},{name:'Mox',speed:25.5,lane:1,color:0xb78cff},{name:'Vex',speed:25.9,lane:2,color:0xff824c}]},
 {id:4,title:'Der nasse Hafenring',place:'Hafenring im Regen',distance:640,reward:900,difficulty:0.38,story:'Ein Unwetter zieht über die Stadt. Auf dem Hafenring wird es schneller und rutschiger. Deine Gegner fahren inzwischen abgestimmte Scooter. Ein guter Mix aus Motor, Reifen und Akku entscheidet, ob du mithalten kannst.',goal:'Schlage das eingespielte Dreier-Team auf der längsten Strecke bisher.',tip:'Kombiniere Tempo-Upgrades mit dem Power-Akku. Ein reiner Topspeed-Build ist riskant.',bots:[{name:'Komet',speed:26.8,lane:0,color:0x31dcff},{name:'Juno',speed:27.4,lane:1,color:0xff53aa},{name:'Raze',speed:27.9,lane:2,color:0xffc44c}]},
 {id:5,title:'Das Neon-Finale',place:'Neonviertel – Stadtring',distance:760,reward:1400,difficulty:0.52,story:'Das Finale ist erreicht. Du startest nicht mehr mit einem klapprigen Scooter, sondern mit einer Maschine, die du dir selbst aufgebaut hast. Dein letzter Gegner fährt den schnellsten Aufbau der Szene. Der Sieg steht für mehr als einen Pokal: Du hast dir Respekt, Kontakte und neue Möglichkeiten erarbeitet.',goal:'Gewinne das Finale gegen drei erfahrene Underground-Racer.',tip:'Für das Finale brauchst du einen ausgewogenen Aufbau. Motor und Rahmen liefern Tempo, Reifen Kontrolle, Akku einen zusätzlichen Fehler.',bots:[{name:'Phantom',speed:29.0,lane:0,color:0x9b7aff},{name:'Vanta',speed:29.6,lane:2,color:0x42ffbc},{name:'Kobra',speed:30.2,lane:1,color:0xff4b55}]}
];
function applyChapterWin(save,chapter){
 if(!save.story.wonChapters.includes(chapter.id))save.story.wonChapters.push(chapter.id);
 save.story.unlockedChapter=Math.max(save.story.unlockedChapter,Math.min(5,chapter.id+1));
 save.story.openWorldWins=Math.max(0,Number(save.story.openWorldWins)||0)+1;
 save.gameCoins+=chapter.reward;
 return chapter.reward;
}
let gameMode='free',activeChapter=null,activeEventRace=null,selectedChapterId=1,botRacers=[];
let openWorldBatteryCharge=100,nearbyChargeStation=null,nearbyGarage=null,activeGarage=null,isInGarage=false,garageReturnPosition=null,nearbyQuestGiver=null,currentQuestGiver=null,nearbyVenue=null,activeVenue=null,activeMarketVenue=null,worldHudTimer=0,runTrickScore=0;
let fromOpenWorld=false,openWorldHeading=0,openWorldSpeed=0,openWorldSteer=0,openWorldBrake=0,openWorldTouch=null,nearbyHotspot=null,worldMapTimer=0,navigationTargetId=null;
let returnWorldPosition=null,openWorldAirTime=0,openWorldAirDuration=0,openWorldTheftTimer=0,openWorldStolenTimer=0;
const openWorldKeys=new Set(),cityWorldPickups=[];

const catalog=[
 {id:'helmet_neon',slot:'helmet',name:'Neon-Helm',icon:'🪖',price:1000,desc:'Leuchtender Cyan-Helm',color:0x20dcff},
 {id:'jacket_orange',slot:'jacket',name:'Überwurf-Hoodie',icon:'🧥',price:1400,desc:'Orangefarbener Street-Hoodie',color:0xff7b28},
 {id:'deck_pink',slot:'deck',name:'Pink Lightning Deck',icon:'🛴',price:1800,desc:'Neon-pinkes Scooter-Deck',color:0xff42bd},
 {id:'helmet_gold',slot:'helmet',name:'Gold-Edition',icon:'🏆',price:2000,desc:'Goldener Premium-Helm',color:0xffc64a},
 {id:'jacket_violet',slot:'jacket',name:'Violet Rider',icon:'💜',price:1800,desc:'Violette Street-Jacke',color:0x9b69ff},
 {id:'deck_ice',slot:'deck',name:'Ice Racer Deck',icon:'💠',price:2200,desc:'Eisblaues Scooter-Deck',color:0x8beeff},
 {id:'scooter_neon',slot:'scooter',name:'Neon-Schlitten',icon:'🛴',price:3200,desc:'Neuer auffälliger Scooter-Rahmen',color:0x2ce6df,speedBonus:0.8},
 {id:'scooter_chrome',slot:'scooter',name:'Chrom-Rakete',icon:'⚡',price:5200,desc:'Leichter Rahmen mit Rennoptik',color:0xd9e6f4,speedBonus:2.0},
 {id:'motor_stage1',slot:'motor',name:'Tuningmotor Stage 1',icon:'⚙️',price:3600,desc:'Mehr Durchzug und +2 km/h Spitze',color:0xff9a32,speedBonus:2.0},
 {id:'motor_stage2',slot:'motor',name:'Tuningmotor Stage 2',icon:'🔥',price:6400,desc:'Starker Motor und +3,5 km/h Spitze',color:0xff4a59,speedBonus:3.5},
 {id:'battery_boost',slot:'battery',name:'Power-Akku',icon:'🔋',price:3200,desc:'Mehr Leistung, +1,8 km/h Spitze, ein Zusatzleben und +2,6 km Reichweite',color:0x4eff9b,speedBonus:1.8,extraLives:1,rangeBonus:2600},
 {id:'battery_touring',slot:'battery',name:'Touring-Akku',icon:'🔋',price:5600,desc:'Großer Langstrecken-Akku · +5,2 km Reichweite',color:0x50cfff,rangeBonus:5200,unlockChapter:3},
 {id:'battery_solar',slot:'battery',name:'Solar-Reserveakku',icon:'☀️',price:9800,desc:'Premium-Akku mit +9 km Reichweite',color:0xffd35b,rangeBonus:9000,unlockChapter:5},
 {id:'wheels_race',slot:'wheels',name:'Rennrollen',icon:'🛞',price:2200,desc:'Leichte Rollen, +1,2 km/h und schnellere Spurwechsel',color:0x52dfff,speedBonus:1.2,handlingBonus:0.045},
 {id:'pants_patch',slot:'pants',name:'Flicken-Jogger',icon:'👖',price:1000,desc:'Abgetragene Hose mit bunten Flicken',color:0x6a7280},
 {id:'pants_red',slot:'pants',name:'Rote Trainingshose',icon:'👖',price:1400,desc:'Knallige Trainingshose',color:0xb83f50},
 {id:'helmet_beanie',slot:'helmet',name:'Schlabber-Beanie',icon:'🧢',price:600,desc:'Schiefe, dunkle Wollmütze',color:0x514139},
 {id:'helmet_bucket',slot:'helmet',name:'Eimer-Helm',icon:'🪣',price:1200,desc:'Improvisierter Blech-Look',color:0x8b9b9b},
 {id:'helmet_fullface',slot:'helmet',name:'Fullface-Rennhelm',icon:'🏁',price:2800,desc:'Vollvisier mit dunklem Visier · ab Kapitel 2',color:0x27dff1,unlockChapter:2},
 {id:'jacket_racing',slot:'jacket',name:'Racing-Protektoren',icon:'🦺',price:2600,desc:'Schulterprotektoren und Neonstreifen · ab Kapitel 3',color:0x36b7d2,unlockChapter:3},
 {id:'pants_armored',slot:'pants',name:'Armored Rider Pants',icon:'🥋',price:2200,desc:'Sichtbare Knieschoner · ab Kapitel 3',color:0x394756,unlockChapter:3},
 {id:'scooter_rally',slot:'scooter',name:'Neon Rally Edition',icon:'🏎️',price:7600,desc:'Rallye-Verkleidung und Unterbodenlicht · ab Kapitel 5',color:0xff6a45,unlockChapter:5}
];

const deviceMemory=Number(navigator.deviceMemory)||4;
const logicalCores=Number(navigator.hardwareConcurrency)||4;
const lowPowerDevice=deviceMemory<=8||logicalCores<=4;
let renderQualityScale=lowPowerDevice?.84:.96;
function getRenderPixelRatio(){
 const dpr=window.devicePixelRatio||1;
 const fullHdScale=Math.min(1920/Math.max(1,innerWidth),1080/Math.max(1,innerHeight));
 const cap=lowPowerDevice?1.12:1.35;
 return Math.max(.62,Math.min(dpr*renderQualityScale,cap,fullHdScale));
}
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x080d1b);
scene.fog=new THREE.FogExp2(0x0a1020,.0092);
const camera=new THREE.PerspectiveCamera(innerWidth<innerHeight?65:58,innerWidth/innerHeight,.1,300);
camera.position.set(0,4.35,innerWidth<innerHeight?10.7:9.6);
let renderer;
try{
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(getRenderPixelRatio());
 renderer.setSize(innerWidth,innerHeight);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.15;
 window.__USR_RENDER_MODE__='3D';
}catch(webglError){
 // A missing / blocked WebGL context must never stop menu actions or game logic.
 console.warn('WebGL unavailable; switching to 2D fallback renderer.',webglError);
 window.__USR_RENDER_MODE__='2D';
 let ratio=getRenderPixelRatio();
 const fallbackCanvas=document.createElement('canvas');
 const fallbackContext=fallbackCanvas.getContext('2d',{alpha:false});
 if(!fallbackContext)throw new Error('Neither WebGL nor Canvas2D is available');
 const fallbackRenderer={
  domElement:fallbackCanvas,
  outputColorSpace:THREE.SRGBColorSpace,
  toneMapping:THREE.ACESFilmicToneMapping,
  toneMappingExposure:1,
  setPixelRatio(value){ratio=Math.max(1,Math.min(Number(value)||1,1.55));},
  setSize(width,height){
   fallbackCanvas.width=Math.max(1,Math.floor(width*ratio));
   fallbackCanvas.height=Math.max(1,Math.floor(height*ratio));
   fallbackCanvas.style.width=width+'px';
   fallbackCanvas.style.height=height+'px';
  },
  render(){
   const ctx=fallbackContext,w=innerWidth,h=innerHeight;
   ctx.setTransform(ratio,0,0,ratio,0,0);
   const cx=w/2,horizon=h*.33,roadBottom=h*1.03;
   const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
   const mix=(a,b,t)=>a+(b-a)*t;
   const roadWidth=t=>mix(w*.12,w*.88,Math.pow(clamp(t,0,1),1.08));
   const roadY=t=>horizon+Math.pow(clamp(t,0,1.08),1.32)*(roadBottom-horizon);
   ctx.clearRect(0,0,w,h);
   const sky=ctx.createLinearGradient(0,0,0,horizon+60);
   sky.addColorStop(0,'#070d1d');sky.addColorStop(.58,'#17233b');sky.addColorStop(1,'#56304e');
   ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
   const glow=ctx.createRadialGradient(cx,horizon*.65,5,cx,horizon,Math.max(w,h)*.55);
   glow.addColorStop(0,'rgba(255,87,169,.16)');glow.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=glow;ctx.fillRect(0,0,w,horizon+100);
   // Distant city blocks and windows.
   for(let side of [-1,1])for(let n=0;n<16;n++){
    const t=n/16,baseX=side<0?cx-w*.11-t*w*.47:cx+w*.11+t*w*.47;
    const bw=8+t*35,bh=24+t*135,by=horizon-bh*.72;
    ctx.fillStyle=n%3===0?'#172238':'#101a2d';
    ctx.fillRect(baseX-bw/2,by,bw,bh);
    ctx.fillStyle=n%2===0?'rgba(75,220,255,.62)':'rgba(255,74,177,.48)';
    for(let wy=by+8;wy<by+bh-4;wy+=12+t*7)for(let wx=baseX-bw/2+4;wx<baseX+bw/2-3;wx+=9+t*3){
     if(((n*7+Math.floor(wy)+Math.floor(wx))%5)!==0)ctx.fillRect(wx,wy,2+t*2,3+t*2);
    }
   }
   // Wet city street, sidewalks and clear three-lane perspective.
   ctx.fillStyle='#283244';
   ctx.beginPath();ctx.moveTo(cx-w*.14,horizon);ctx.lineTo(cx+w*.14,horizon);ctx.lineTo(cx+w*.50,roadBottom);ctx.lineTo(cx-w*.50,roadBottom);ctx.closePath();ctx.fill();
   ctx.fillStyle='#475064';
   ctx.beginPath();ctx.moveTo(cx-w*.20,horizon);ctx.lineTo(cx-w*.14,horizon);ctx.lineTo(cx-w*.50,roadBottom);ctx.lineTo(cx-w*.56,roadBottom);ctx.closePath();ctx.fill();
   ctx.beginPath();ctx.moveTo(cx+w*.14,horizon);ctx.lineTo(cx+w*.20,horizon);ctx.lineTo(cx+w*.56,roadBottom);ctx.lineTo(cx+w*.50,roadBottom);ctx.closePath();ctx.fill();
   ctx.strokeStyle='rgba(77,226,255,.72)';ctx.lineWidth=2;
   for(let side of [-1,1]){ctx.beginPath();ctx.moveTo(cx+side*w*.14,horizon);ctx.lineTo(cx+side*w*.5,roadBottom);ctx.stroke()}
   for(let divider of [-1,1]){
    for(let k=0;k<13;k++){
     const t=((k/13+(scoreDistance*.012)%1)%1),y=roadY(t),rw=roadWidth(t);
     ctx.fillStyle='rgba(221,235,245,.75)';
     ctx.fillRect(cx+divider*rw/6-1,y,2,Math.max(3,2+t*18));
    }
   }
   // Reflections / skid streaks.
   for(let n=0;n<6;n++){
    const t=.52+n*.075,y=roadY(t),rw=roadWidth(t);
    ctx.strokeStyle=n%2?'rgba(255,64,178,.12)':'rgba(58,220,255,.13)';ctx.lineWidth=1+t*2;
    ctx.beginPath();ctx.moveTo(cx-rw*.43,y);ctx.lineTo(cx-rw*.34,y-5-t*5);ctx.stroke();
   }
   // Roadside lamp poles.
   for(let side of [-1,1])for(let n=0;n<5;n++){
    const t=(n+.5)/5,x=cx+side*(roadWidth(t)*.55+5+t*9),y=roadY(t);
    const scale=.25+t*.9;
    ctx.strokeStyle='#7d9baa';ctx.lineWidth=2*scale;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-42*scale);ctx.lineTo(x-side*9*scale,y-45*scale);ctx.stroke();
    ctx.fillStyle=side<0?'#43eaff':'#ff4bb7';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=15*scale;
    ctx.fillRect(x-side*12*scale,y-48*scale,8*scale,4*scale);ctx.shadowBlur=0;
   }
   const visible=[...objects].sort((a,b)=>a.position.z-b.position.z);
   // Obstacles, pickups and unpredictable street pedestrians.
   for(const o of visible){
    const t=clamp((o.position.z+112)/125,0,1.06);
    const y=roadY(t),rw=roadWidth(t),x=cx+(o.position.x/4.9)*rw*.48;
    const s=5+t*32;
    if(o.userData.kind==='pickup'){
     ctx.save();ctx.translate(x,y-s*.45);ctx.rotate(Math.sin(o.rotation.y)*.18);
     if(o.userData.type==='bottle'){
      ctx.fillStyle='#36d58a';ctx.fillRect(-s*.18,-s*.55,s*.36,s*.9);
      ctx.fillRect(-s*.08,-s*.76,s*.16,s*.24);ctx.fillStyle='#e7f6ec';ctx.fillRect(-s*.08,-s*.83,s*.16,s*.09);
     }else if(o.userData.type==='can'){
      ctx.fillStyle='#f28a36';ctx.fillRect(-s*.22,-s*.48,s*.44,s*.85);
      ctx.fillStyle='#d9e7ef';ctx.fillRect(-s*.22,-s*.52,s*.44,s*.10);ctx.fillRect(-s*.18,s*.32,s*.36,s*.07);
     }else{
      ctx.fillStyle='#dba35d';ctx.beginPath();ctx.moveTo(-s*.44,s*.12);ctx.lineTo(0,-s*.40);ctx.lineTo(s*.44,s*.12);ctx.closePath();ctx.fill();
      ctx.fillStyle='#63cc6b';ctx.fillRect(-s*.35,-s*.02,s*.7,s*.12);
     }
     ctx.restore();continue;
    }
    if(o.userData.kind==='pedestrian'){
     const colors={disco:'#ff46b7',pigeon:'#8c7bf1',trumpet:'#ff9c36',cone:'#5bdb91'};
     const c=colors[o.userData.personType]||'#ffba55';
     ctx.save();ctx.translate(x,y);ctx.scale(s/30,s/30);
     ctx.strokeStyle='#151923';ctx.lineWidth=5;ctx.lineCap='round';
     ctx.fillStyle=c;ctx.fillRect(-8,-33,16,24);
     ctx.fillStyle='#bd8969';ctx.beginPath();ctx.arc(0,-42,8,0,Math.PI*2);ctx.fill();
     ctx.fillStyle='#25222a';ctx.beginPath();ctx.arc(0,-47,8,Math.PI,0);ctx.fill();
     ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(-7,-28);ctx.lineTo(-16,-14);ctx.moveTo(7,-28);ctx.lineTo(15,-13);ctx.moveTo(-4,-9);ctx.lineTo(-9,0);ctx.moveTo(4,-9);ctx.lineTo(9,0);ctx.stroke();
     ctx.fillStyle='#fff';ctx.fillText(o.userData.personType==='disco'?'✦':o.userData.personType==='pigeon'?'🐦':o.userData.personType==='trumpet'?'♫':'!',9,-53);
     ctx.restore();continue;
    }
    ctx.save();ctx.translate(x,y);
    if(o.userData.type==='jump'){
     ctx.fillStyle='#e83d53';ctx.fillRect(-s*.85,-s*.40,s*1.7,s*.8);
     ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(2,s*.10);
     for(let q=-1;q<=1;q++){ctx.beginPath();ctx.moveTo(q*s*.5,-s*.35);ctx.lineTo(q*s*.5+s*.28,s*.35);ctx.stroke()}
    }else if(o.userData.type==='slide'){
     ctx.fillStyle='#f6c641';ctx.fillRect(-s*.9,-s*1.45,s*1.8,s*.22);
     ctx.fillRect(-s*.85,-s*1.45,s*.15,s*1.45);ctx.fillRect(s*.7,-s*1.45,s*.15,s*1.45);
     ctx.fillStyle='#252a31';for(let q=-2;q<=2;q++)ctx.fillRect(q*s*.3-s*.05,-s*1.44,s*.1,s*.2);
    }else{
     ctx.fillStyle='#b8733e';ctx.fillRect(-s*.75,-s*.95,s*1.5,s*.95);
     ctx.strokeStyle='#52341f';ctx.lineWidth=Math.max(2,s*.08);for(let q=-2;q<=2;q++){ctx.beginPath();ctx.moveTo(-s*.7,-s*.8+q*s*.28);ctx.lineTo(s*.7,-s*.8+q*s*.28);ctx.stroke()}
    }
    ctx.restore();
   }
   // Player: layered rear-view scooter, protective rider and visible light details.
   const px=cx+(player.position.x/4.9)*roadWidth(.94)*.48;
   const py=h*.84-player.position.y*26;
   const scale=Math.min(1.32,Math.max(.74,w/620));
   ctx.save();ctx.translate(px,py);ctx.scale(scale,scale);
   // Pneumatic tyres, alloy rims, hubs and brake discs.
   for(const x of [-20,20]){
    ctx.shadowColor='#00d9ff';ctx.shadowBlur=12;
    ctx.fillStyle='#05080d';ctx.beginPath();ctx.ellipse(x,9,10,17,.08,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle='#aab8c6';ctx.lineWidth=3.5;ctx.beginPath();ctx.ellipse(x,9,7.1,13,.08,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#35dff6';ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(x,9,3.8,8,.08,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#d5e0e8';ctx.beginPath();ctx.arc(x,9,2.7,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#64798b';ctx.lineWidth=1.2;
    for(let n=0;n<6;n++){const a=n*Math.PI/3;ctx.beginPath();ctx.moveTo(x,9);ctx.lineTo(x+Math.cos(a)*6,9+Math.sin(a)*11);ctx.stroke()}
   }
   // Deck, rear fender, side rails and underglow.
   ctx.shadowColor='#17e8ff';ctx.shadowBlur=18;ctx.fillStyle='#123447';ctx.beginPath();ctx.roundRect(-39,-5,78,12,5);ctx.fill();
   ctx.shadowBlur=0;ctx.fillStyle='#27dbed';ctx.fillRect(-34,-3,68,3);
   ctx.fillStyle='#1b2633';ctx.fillRect(-30,-9,60,4);ctx.fillStyle='#ff4bb7';ctx.fillRect(-12,-9,24,3);
   ctx.strokeStyle='#aab8c6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-26,-2);ctx.lineTo(-20,-18);ctx.moveTo(26,-2);ctx.lineTo(20,-18);ctx.stroke();
   // Front stem, handlebars, brake levers and headlamp.
   ctx.strokeStyle='#aab8c6';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(20,-3);ctx.lineTo(18,-42);ctx.lineTo(-19,-42);ctx.stroke();
   ctx.strokeStyle='#17212b';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-22,-42);ctx.lineTo(22,-42);ctx.stroke();
   ctx.strokeStyle='#d5e0e8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-20,-42);ctx.lineTo(-26,-49);ctx.moveTo(20,-42);ctx.lineTo(26,-49);ctx.stroke();
   ctx.fillStyle='#e7faff';ctx.shadowColor='#43eaff';ctx.shadowBlur=15;ctx.beginPath();ctx.roundRect(-7,-22,14,7,3);ctx.fill();ctx.shadowBlur=0;
   ctx.fillStyle='#ff334e';ctx.shadowColor='#ff334e';ctx.shadowBlur=12;ctx.fillRect(-7,1,14,4);ctx.shadowBlur=0;
   // Rider's legs, reinforced trainers and articulated knees.
   ctx.strokeStyle='#303c4a';ctx.lineWidth=11;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-7,-35);ctx.lineTo(-11,-17);ctx.lineTo(-17,-8);ctx.moveTo(7,-35);ctx.lineTo(11,-17);ctx.lineTo(17,-8);ctx.stroke();
   ctx.fillStyle='#111820';ctx.beginPath();ctx.ellipse(-18,-5,10,5,-.12,0,Math.PI*2);ctx.ellipse(18,-5,10,5,.12,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#7d91a5';ctx.fillRect(-23,-8,8,2);ctx.fillRect(15,-8,8,2);
   // Street jacket with shoulder volume, seams, reflective piping and back patch.
   const jacket=ctx.createLinearGradient(-18,-89,18,-34);jacket.addColorStop(0,'#344e62');jacket.addColorStop(.55,'#1b2c3b');jacket.addColorStop(1,'#101923');
   ctx.fillStyle=jacket;ctx.beginPath();ctx.moveTo(-10,-81);ctx.quadraticCurveTo(-22,-80,-22,-65);ctx.lineTo(-17,-42);ctx.quadraticCurveTo(0,-35,17,-42);ctx.lineTo(22,-65);ctx.quadraticCurveTo(21,-80,10,-81);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#54e8f4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-15,-72);ctx.lineTo(-12,-46);ctx.moveTo(15,-72);ctx.lineTo(12,-46);ctx.stroke();
   ctx.fillStyle='#ffbf4a';ctx.fillRect(-2,-75,4,31);ctx.fillStyle='#162331';ctx.fillRect(-8,-68,16,11);
   ctx.strokeStyle='#d1e4ef';ctx.lineWidth=1.5;ctx.strokeRect(-8,-68,16,11);
   // Arms reach the grips; gloves close around the handlebar.
   ctx.strokeStyle='#233646';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-12,-75);ctx.lineTo(-19,-59);ctx.lineTo(-24,-43);ctx.moveTo(12,-75);ctx.lineTo(19,-59);ctx.lineTo(24,-43);ctx.stroke();
   ctx.fillStyle='#0c131d';ctx.beginPath();ctx.arc(-24,-43,5,0,Math.PI*2);ctx.arc(24,-43,5,0,Math.PI*2);ctx.fill();
   // Neck, head and full urban helmet with visor and side bolts.
   ctx.fillStyle='#8c634f';ctx.fillRect(-5,-88,10,9);
   ctx.fillStyle='#a97960';ctx.beginPath();ctx.ellipse(0,-99,12,14,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#141e2a';ctx.beginPath();ctx.ellipse(0,-103,17,17,0,Math.PI,Math.PI*2);ctx.lineTo(17,-99);ctx.quadraticCurveTo(0,-91,-17,-99);ctx.closePath();ctx.fill();
   ctx.fillStyle='#0d3448';ctx.shadowColor='#36ddf5';ctx.shadowBlur=9;ctx.beginPath();ctx.roundRect(-12,-105,24,8,4);ctx.fill();ctx.shadowBlur=0;
   ctx.fillStyle='#91e8f4';ctx.fillRect(-10,-100,20,1.5);
   ctx.fillStyle='#bdcad5';ctx.beginPath();ctx.arc(-15,-97,2.4,0,Math.PI*2);ctx.arc(15,-97,2.4,0,Math.PI*2);ctx.fill();
   ctx.restore();
   // Compact faux depth vignette   ctx.restore();
   // Compact faux depth vignette for an arcade-racer presentation.
   const vignette=ctx.createRadialGradient(cx,h*.48,h*.16,cx,h*.5,Math.max(w,h)*.72);
   vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.32)');
   ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
  }
 };
 renderer=fallbackRenderer;
}
$('game').appendChild(renderer.domElement);
renderer.setPixelRatio(getRenderPixelRatio());
renderer.setSize(innerWidth,innerHeight);
scene.add(new THREE.HemisphereLight(0xc3e1ff,0x18111f,2.25));
const moon=new THREE.DirectionalLight(0xb4dcff,2.0);moon.position.set(-12,25,8);scene.add(moon);
// Neon facades and emissive road details provide city glow without two costly full-scene point lights.
const mat=(color,emissive=0,roughness=.65)=>new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:emissive,roughness});
const asphalt=mat(0x161e2e),laneLine=mat(0x5b7189,.12),cyan=mat(0x20dfff,1.25),pink=mat(0xff3ab8,1.25),white=mat(0xdce9f5,.05),dark=mat(0x080d18),rubber=mat(0x030507);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(600,600),mat(0x070c17));floor.rotation.x=-Math.PI/2;floor.position.y=-.16;scene.add(floor);

const laneX=[-2.45,0,2.45];
const playerZ=3.1;
const roadObjects=[];
const movingObjects=[];

function addBox(parent,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m}
function addStrut(parent,start,end,radius,material){
 const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),delta=b.clone().sub(a);
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius*.82,radius,delta.length(),9),material);
 mesh.position.copy(a).add(b).multiplyScalar(.5);
 mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
 parent.add(mesh);return mesh;
}
function addCapsuleBetween(parent,start,end,radius,material){
 const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),delta=b.clone().sub(a);
 const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(radius,Math.max(.025,delta.length()-radius*2),4,9),material);
 mesh.position.copy(a).add(b).multiplyScalar(.5);
 mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
 parent.add(mesh);return mesh;
}
function makeNeonSign(label,color){
 const c=document.createElement('canvas');c.width=512;c.height=160;
 const ctx=c.getContext('2d');ctx.clearRect(0,0,512,160);
 ctx.fillStyle='rgba(4,10,24,.82)';ctx.fillRect(12,18,488,124);
 const hex='#'+color.toString(16).padStart(6,'0');
 ctx.strokeStyle=hex;ctx.lineWidth=7;ctx.strokeRect(16,22,480,116);
 ctx.font='900 62px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.shadowColor=hex;ctx.shadowBlur=22;ctx.fillStyle='#f7fbff';ctx.fillText(label,256,82,450);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
 sprite.scale.set(3.2,1.0,1);return sprite;
}
function addRoad(){
 const sidewalk=mat(0x424859,.02,.9),curb=mat(0xabb7c8,.06),amber=mat(0xffc64a,.22),steel=mat(0x36485b,.22),windowWarm=mat(0xffbf6c,.32),windowCool=mat(0x42dfff,.5);
 const puddle=new THREE.MeshStandardMaterial({color:0x193348,metalness:.58,roughness:.18,transparent:true,opacity:.68});
 for(let z=-180;z<=60;z+=30){
  const seg=new THREE.Group();
  addBox(seg,new THREE.BoxGeometry(9.2,.15,29.8),asphalt,0,-.07,0);
  addBox(seg,new THREE.BoxGeometry(1.3,.22,29.8),sidewalk,-5.22,-.01,0);
  addBox(seg,new THREE.BoxGeometry(1.3,.22,29.8),sidewalk,5.22,-.01,0);
  for(const x of [-4.56,4.56]){
   addBox(seg,new THREE.BoxGeometry(.14,.20,29.8),curb,x,.02,0);
   addBox(seg,new THREE.BoxGeometry(.10,.10,29.8),cyan,x,.11,0);
  }
  for(const x of [-1.25,1.25])for(let q=-13;q<=13;q+=6)addBox(seg,new THREE.BoxGeometry(.065,.025,2.9),laneLine,x,.015,q);
  for(const x of [-3.9,3.9])for(let q=-12;q<=12;q+=6)addBox(seg,new THREE.BoxGeometry(.12,.026,1.15),amber,x,.015,q);
  const cover=new THREE.Mesh(new THREE.CylinderGeometry(.40,.40,.035,32),steel);cover.position.set(-2.2,.026,Math.random()*17-8);seg.add(cover);
  const wet=new THREE.Mesh(new THREE.CircleGeometry(.65,20),puddle);wet.rotation.x=-Math.PI/2;wet.scale.set(1.8,.55,1);wet.position.set(2.6,.022,Math.random()*18-9);seg.add(wet);
  seg.position.z=z;scene.add(seg);roadObjects.push(seg);
 }
 const signs=[['NACHTMARKT',0xff42bd],['PFAND 24/7',0x44eaff],['TUNING',0xffc64a],['SNACKS',0x7dff9d],['OPEN',0xff42bd]];
 let signIndex=0;
 for(const side of [-1,1])for(let z=-170;z<=45;z+=24){
  const hh=12+Math.random()*22,w=4.2+Math.random()*3.5,d=11+Math.random()*7;
  const g=new THREE.Group(),facade=mat([0x17263a,0x201c33,0x172f3b,0x282437][Math.floor(Math.random()*4)],.04,.82);
  addBox(g,new THREE.BoxGeometry(w,hh,d),facade,0,hh/2,0);
  addBox(g,new THREE.BoxGeometry(w+.25,.22,d+.25),steel,0,hh-.3,0);
  addBox(g,new THREE.BoxGeometry(w+.4,.18,d+.4),dark,0,.2,0);
  for(let y=2.2;y<hh-1;y+=3.1)for(let q=-w/2+.7;q<w/2-.35;q+=1.35){
   addBox(g,new THREE.BoxGeometry(.57,.86,.055),Math.random()>.35?windowWarm:windowCool,q,y,d/2+.035);
   addBox(g,new THREE.BoxGeometry(.64,.055,.07),steel,q,y-.49,d/2+.025);
  }
  const doorX=side>0?-w*.22:w*.22;
  addBox(g,new THREE.BoxGeometry(.95,2.15,.09),mat(0x09131f,.08),doorX,1.25,d/2+.07);
  addBox(g,new THREE.BoxGeometry(1.08,.12,.1),cyan,doorX,2.38,d/2+.1);
  const signData=signs[signIndex++%signs.length];
  const sign=makeNeonSign(signData[0],signData[1]);sign.position.set(0,Math.min(hh-1.6,6),d/2+.14);g.add(sign);
  for(const x of [-w/2+.28,w/2-.28])addBox(g,new THREE.BoxGeometry(.16,hh-.5,.2),steel,x,hh/2,d/2+.08);
  g.position.set(side*(7.1+w/2),0,z+Math.random()*5);scene.add(g);roadObjects.push(g);
 }
 for(let z=-160;z<60;z+=20)for(const side of [-1,1]){
  const g=new THREE.Group();
  addBox(g,new THREE.CylinderGeometry(.07,.1,5.1,10),steel,0,2.55,0);
  addBox(g,new THREE.BoxGeometry(.12,.12,1.5),steel,0,4.95,-.62);
  addBox(g,new THREE.BoxGeometry(.42,.12,.58),cyan,0,4.88,-1.3);
  // The emissive lamp head keeps the neon look without 22 expensive per-lamp point lights.
  g.position.set(side*5.15,0,z);scene.add(g);roadObjects.push(g);
  if(z%40===0){
   const bin=new THREE.Group();addBox(bin,new THREE.BoxGeometry(.62,.85,.58),mat(0x286b66,.08),0,.43,0);
   addBox(bin,new THREE.BoxGeometry(.68,.1,.64),steel,0,.9,0);
   addBox(bin,new THREE.BoxGeometry(.24,.12,.025),amber,0,.65,.3);
   bin.position.set(side*5.0,0,z+6);scene.add(bin);roadObjects.push(bin);
  }
 }
}addRoad();
const cityWorld=buildCityWorld(THREE,{...WORLD_CONFIG,characterArt:CHARACTER_ART});
scene.add(cityWorld.group);cityWorld.group.visible=false;
let shaderWarmupRequested=false;
function warmCityShaders(){
 if(shaderWarmupRequested||typeof renderer.compileAsync!=='function')return;
 shaderWarmupRequested=true;
 const wasVisible=cityWorld.group.visible;cityWorld.group.visible=true;
 const compilation=renderer.compileAsync(scene,camera);
 cityWorld.group.visible=wasVisible;
 Promise.resolve(compilation).catch(()=>{});
}
function setRunnerRoadVisible(visible){for(const object of roadObjects)object.visible=visible}
function scrollWorld(amount){
 if(amount<=0)return;
 for(const o of roadObjects){o.position.z+=amount;if(o.position.z>19)o.position.z-=240;}
 for(const o of movingObjects){o.position.z+=amount;}
}

// Scooter and rider with upgradeable cosmetics.
const player=new THREE.Group();scene.add(player);player.position.set(0,0,playerZ);
const boostHalo=new THREE.Mesh(new THREE.TorusGeometry(.78,.045,8,32),new THREE.MeshBasicMaterial({color:0x42efff,transparent:true,opacity:.9}));
boostHalo.rotation.x=Math.PI/2;boostHalo.position.y=.82;boostHalo.visible=false;player.add(boostHalo);
const boostGlow=new THREE.PointLight(0x35eaff,0,5,2);boostGlow.position.set(0,1.15,0);player.add(boostGlow);
const playerParts={};
const deckMat=mat(0x19b9d1,.16),shirtMat=mat(0xff6a24,.12),helmetMat=mat(0x22dfff,.08),pantsMat=mat(0x202b3d,.08),rimMat=mat(0x68717d,.25),motorMat=mat(0x56616b,.4),batteryMat=mat(0x536d58,.35);
playerParts.deck=deckMat;playerParts.jacket=shirtMat;playerParts.helmet=helmetMat;playerParts.pants=pantsMat;playerParts.wheels=rimMat;playerParts.motor=motorMat;playerParts.battery=batteryMat;
addBox(player,new THREE.BoxGeometry(.48,.16,1.62),deckMat,0,.62,0);
addBox(player,new THREE.BoxGeometry(.34,.12,.58),mat(0x343b41,.12),0,.49,.18);
addBox(player,new THREE.BoxGeometry(.10,.82,.11),mat(0x514b42,.08),0,1.0,-.55);
addBox(player,new THREE.BoxGeometry(.88,.075,.12),mat(0x7d7770,.08),0,1.4,-.55);
for(const x of [-.21,.21])addBox(player,new THREE.BoxGeometry(.045,.15,.65),mat(0x252a30),x,.62,0);
const playerWheels=[];
for(const z of [-.65,.65]){
 const wheelAssembly=new THREE.Group();wheelAssembly.position.set(0,.32,z);player.add(wheelAssembly);playerWheels.push(wheelAssembly);
 const wheel=new THREE.Mesh(new THREE.TorusGeometry(.29,.085,12,28),rubber);wheel.rotation.y=Math.PI/2;wheelAssembly.add(wheel);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.14,16),rimMat);hub.rotation.z=Math.PI/2;wheelAssembly.add(hub);
 const axle=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.2,12),dark);axle.rotation.z=Math.PI/2;wheelAssembly.add(axle);
 const rotor=new THREE.Mesh(new THREE.CylinderGeometry(.155,.155,.026,24),new THREE.MeshStandardMaterial({color:0x8c9dad,metalness:.82,roughness:.26}));rotor.rotation.z=Math.PI/2;rotor.position.x=.085;wheelAssembly.add(rotor);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.205,.028,8,28),cyan);rim.rotation.y=Math.PI/2;wheelAssembly.add(rim);
 for(let i=0;i<12;i++){
  const angle=i*Math.PI/6;
  const tread=new THREE.Mesh(new THREE.BoxGeometry(.16,.045,.055),dark);
  tread.position.set(0,Math.cos(angle)*.335,Math.sin(angle)*.335);tread.rotation.x=angle;wheelAssembly.add(tread);
 }
}
const alloyMat=new THREE.MeshStandardMaterial({color:0xaab8c6,metalness:.82,roughness:.24});
const frameMat=new THREE.MeshStandardMaterial({color:0x253343,metalness:.48,roughness:.34});
const deckGripMat=mat(0x0d1520,.02,.94);
const brakeLampMat=new THREE.MeshStandardMaterial({color:0x8f1b30,emissive:0x5d0619,emissiveIntensity:.42,roughness:.3});
const headLampMat=new THREE.MeshStandardMaterial({color:0xc9f7ff,emissive:0x48dfff,emissiveIntensity:2.1,roughness:.18});
addBox(player,new THREE.BoxGeometry(.38,.055,1.38),frameMat,0,.70,0);
addBox(player,new THREE.BoxGeometry(.29,.025,1.18),deckGripMat,0,.738,0);
const deckHighlightMat=new THREE.MeshStandardMaterial({color:0x9cffff,emissive:0x19eaff,emissiveIntensity:1.25,metalness:.25,roughness:.3});
for(const x of [-.245,.245])addBox(player,new THREE.BoxGeometry(.025,.035,1.34),deckHighlightMat,x,.715,0);
for(const x of [-.15,.15]){
 addBox(player,new THREE.BoxGeometry(.028,.012,.82),mat(0x5b7184,.06),x,.754,0);
 addStrut(player,[x,.55,.48],[x,.59,-.57],.028,alloyMat);
 addStrut(player,[x,.35,-.65],[x,.94,-.57],.046,alloyMat);
 addStrut(player,[x,.39,.61],[x,.60,.37],.032,frameMat);
}
const frontCowl=new THREE.Mesh(new THREE.CapsuleGeometry(.145,.26,4,10),frameMat);frontCowl.scale.set(1,.78,.9);frontCowl.position.set(0,.82,-.53);player.add(frontCowl);
addBox(player,new THREE.BoxGeometry(.27,.12,.08),headLampMat,0,.89,-.67);
addBox(player,new THREE.BoxGeometry(.16,.07,.055),brakeLampMat,0,.68,.79);
addBox(player,new THREE.BoxGeometry(.075,.07,.055),brakeLampMat,-.16,.65,.76);
addBox(player,new THREE.BoxGeometry(.075,.07,.055),brakeLampMat,.16,.65,.76);
for(const x of [-.24,.24]){
 const shock=addStrut(player,[x,.39,.44],[x,.57,.17],.026,mat(0x8999a8,.08,.28));
 shock.rotation.z+=x<0?-.08:.08;
}
const playerBrakeLight=new THREE.PointLight(0xff263f,.35,3.6,2);playerBrakeLight.position.set(0,.72,.95);player.add(playerBrakeLight);
playerParts.brakeLampMat=brakeLampMat;playerParts.brakeLight=playerBrakeLight;
addBox(player,new THREE.BoxGeometry(.25,.19,.34),motorMat,0,.52,.25);
addBox(player,new THREE.BoxGeometry(.19,.12,.28),batteryMat,0,.69,-.12);
const motorGlow=new THREE.PointLight(0xff9b43,.55,2.4);motorGlow.position.set(0,.67,.25);player.add(motorGlow);
const rider=new THREE.Group();rider.position.set(0,.8,.12);rider.scale.set(1.08,1.08,1.08);player.add(rider);playerParts.rider=rider;
const riderTorso=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.29,5,12),shirtMat);riderTorso.scale.set(1,.96,.78);riderTorso.position.set(0,.48,0);rider.add(riderTorso);
const neck=new THREE.Mesh(new THREE.CylinderGeometry(.095,.12,.16,10),mat(0x8e6653));neck.position.set(0,.82,-.015);rider.add(neck);
const zipper=addBox(rider,new THREE.BoxGeometry(.025,.43,.018),mat(0x9db3c3,.12,.38),0,.48,.174);
const chestPatch=addBox(rider,new THREE.BoxGeometry(.17,.13,.025),mat(0x182b3c,.08,.55),.105,.48,.17);
const reflectiveBack=addBox(rider,new THREE.BoxGeometry(.31,.045,.022),mat(0x8ef6ff,.38,.35),0,.65,.205);
const jacketHem=addBox(rider,new THREE.BoxGeometry(.32,.035,.025),mat(0x101923,.02,.8),0,.23,.17);
const hoodiePatch=addBox(rider,new THREE.BoxGeometry(.18,.19,.025),mat(0x756d5d,.04),-.105,.47,.168);hoodiePatch.rotation.z=-.18;
const hoodieTear=addBox(rider,new THREE.BoxGeometry(.07,.18,.025),mat(0x171b20),.19,.28,.164);hoodieTear.rotation.z=.2;
const hood=new THREE.Mesh(new THREE.SphereGeometry(.24,14,10),shirtMat);hood.scale.set(1,.95,.58);hood.position.set(0,.79,.10);rider.add(hood);
const head=new THREE.Mesh(new THREE.SphereGeometry(.19,16,12),mat(0x9d7155));head.position.set(0,.93,-.02);rider.add(head);
const beard=new THREE.Mesh(new THREE.SphereGeometry(.145,12,8),mat(0x302a27));beard.scale.set(1,.62,.9);beard.position.set(0,.82,-.005);rider.add(beard);
const moustache=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),mat(0x282321));moustache.scale.set(1,.38,.55);moustache.position.set(0,.91,-.165);rider.add(moustache);
for(const [x,y,z] of [[-.12,1.06,-.02],[.10,1.10,0],[-.17,.98,.03],[.15,1.0,.03]]){
 const tuft=new THREE.Mesh(new THREE.ConeGeometry(.055,.18,6),mat(0x342820));tuft.position.set(x,y,z);tuft.rotation.z=(x<0?-.5:.5);rider.add(tuft);
}
const cap=new THREE.Mesh(new THREE.SphereGeometry(.245,20,14),helmetMat);cap.scale.set(1,.88,1.04);cap.position.set(0,1.075,-.02);rider.add(cap);playerParts.helmetShell=cap;
const helmetBrim=addBox(rider,new THREE.BoxGeometry(.34,.045,.075),helmetMat,0,1.01,-.17);playerParts.helmetBrim=helmetBrim;
const helmetVisorMat=new THREE.MeshStandardMaterial({color:0x142b3b,metalness:.72,roughness:.16,transparent:true,opacity:.84,emissive:0x0a3348,emissiveIntensity:.48});
const helmetVisor=new THREE.Mesh(new THREE.SphereGeometry(.18,18,12),helmetVisorMat);helmetVisor.scale.set(1.12,.43,.38);helmetVisor.position.set(0,1.035,-.165);rider.add(helmetVisor);playerParts.helmetVisor=helmetVisor;
for(const x of [-.215,.215]){
 const helmetBolt=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.018,12),alloyMat);helmetBolt.rotation.z=Math.PI/2;helmetBolt.position.set(x,1.035,-.005);rider.add(helmetBolt);
}
const beanie=new THREE.Mesh(new THREE.SphereGeometry(.225,16,10),shirtMat);beanie.scale.set(1,.72,.92);beanie.position.set(0,1.07,-.02);beanie.visible=false;rider.add(beanie);playerParts.beanie=beanie;
const bucketHelmet=new THREE.Group();
const bucketShell=new THREE.Mesh(new THREE.CylinderGeometry(.22,.25,.23,14,1,true),helmetMat);bucketShell.position.y=1.07;bucketHelmet.add(bucketShell);
const bucketTop=new THREE.Mesh(new THREE.CircleGeometry(.22,14),helmetMat);bucketTop.position.set(0,1.185,0);bucketTop.rotation.x=-Math.PI/2;bucketHelmet.add(bucketTop);
const bucketRim=new THREE.Mesh(new THREE.TorusGeometry(.24,.035,8,18),helmetMat);bucketRim.rotation.x=Math.PI/2;bucketRim.position.y=.96;bucketHelmet.add(bucketRim);
bucketHelmet.visible=false;rider.add(bucketHelmet);playerParts.bucketHelmet=bucketHelmet;
const fullFaceHelmet=new THREE.Group();
const fullFaceShell=new THREE.Mesh(new THREE.SphereGeometry(.225,16,12),helmetMat);fullFaceShell.scale.set(1,1.02,.92);fullFaceShell.position.set(0,1.075,-.03);fullFaceHelmet.add(fullFaceShell);
const fullFaceVisor=new THREE.Mesh(new THREE.SphereGeometry(.17,16,10),new THREE.MeshStandardMaterial({color:0x101b2a,metalness:.8,roughness:.16,transparent:true,opacity:.88,emissive:0x0c3f5a,emissiveIntensity:.6}));fullFaceVisor.scale.set(1,.52,.45);fullFaceVisor.position.set(0,1.09,-.19);fullFaceHelmet.add(fullFaceVisor);
const chinBar=new THREE.Mesh(new THREE.BoxGeometry(.28,.11,.14),helmetMat);chinBar.position.set(0,.91,-.16);fullFaceHelmet.add(chinBar);
fullFaceHelmet.visible=false;rider.add(fullFaceHelmet);playerParts.fullFaceHelmet=fullFaceHelmet;
const gloveMat=mat(0x101722,.02,.34);
for(const side of [-1,1]){
 const shoulder=[side*.23,.68,.015],elbow=[side*.34,.59,-.32],hand=[side*.43,.58,-.67];
 addCapsuleBetween(rider,shoulder,elbow,.078,shirtMat);
 addCapsuleBetween(rider,elbow,hand,.064,gloveMat);
 const glove=new THREE.Mesh(new THREE.SphereGeometry(.078,12,10),gloveMat);glove.scale.set(1,.72,1.08);glove.position.set(...hand);rider.add(glove);
 const cuff=addBox(rider,new THREE.BoxGeometry(.14,.09,.13),mat(0x223447,.03,.52),side*.37,.59,-.55);
 cuff.rotation.y=side*.16;
}
addCapsuleBetween(rider,[-.14,.20,.03],[-.17,-.015,.15],.09,pantsMat);
addCapsuleBetween(rider,[.14,.20,.03],[.17,-.015,.15],.09,pantsMat);
addCapsuleBetween(rider,[-.17,-.015,.15],[-.16,-.13,-.055],.074,pantsMat);
addCapsuleBetween(rider,[.17,-.015,.15],[.16,-.13,-.055],.074,pantsMat);
const shoeMat=mat(0x131a22,.02,.55);
for(const side of [-1,1]){
 const shoe=new THREE.Mesh(new THREE.SphereGeometry(.15,12,9),shoeMat);shoe.scale.set(.92,.54,1.28);shoe.position.set(side*.16,-.13,-.065);rider.add(shoe);
 const sole=addBox(rider,new THREE.BoxGeometry(.22,.035,.31),mat(0x05080c,.01,.9),side*.16,-.205,-.07);
}addBox(rider,new THREE.BoxGeometry(.16,.12,.035),mat(0x171820,.12),0,.70,.16);
addBox(rider,new THREE.BoxGeometry(.16,.12,.035),mat(0x697b87,.12),-.10,.39,.17);
addBox(rider,new THREE.BoxGeometry(.16,.12,.035),mat(0x697b87,.12),.10,.39,.17);
addBox(rider,new THREE.BoxGeometry(.38,.47,.23),mat(0x212e36,.06),0,.54,.24);
addBox(rider,new THREE.BoxGeometry(.19,.12,.04),mat(0xffc24a,.22),0,.70,.37);
const jacketStripeMat=mat(0xffc64a,.22);
const jacketStripe=addBox(rider,new THREE.BoxGeometry(.06,.42,.025),jacketStripeMat,-.16,.5,.18);playerParts.jacketStripe=jacketStripe;
const backpack=new THREE.Group();
addBox(backpack,new THREE.BoxGeometry(.34,.38,.2),mat(0x273b4d,.12),0,.48,.22,backpack);
addBox(backpack,new THREE.BoxGeometry(.38,.07,.22),mat(0xff8a30,.24),0,.57,.34,backpack);
backpack.visible=false;rider.add(backpack);playerParts.backpack=backpack;
const shoulderPads=new THREE.Group();
for(const x of [-.3,.3])addBox(shoulderPads,new THREE.SphereGeometry(.14,10,8),mat(0x304b60,.2),x,.72,.02,shoulderPads);
shoulderPads.visible=false;rider.add(shoulderPads);playerParts.shoulderPads=shoulderPads;
const kneePads=new THREE.Group();
for(const x of [-.14,.14])addBox(kneePads,new THREE.SphereGeometry(.105,10,8),mat(0x303a44,.2),x,.12,-.02,kneePads);
kneePads.visible=false;rider.add(kneePads);playerParts.kneePads=kneePads;
const frontLamp=new THREE.SpotLight(0x7deaff,3.0,30,.38);frontLamp.position.set(0,.85,-.85);frontLamp.target.position.set(0,.1,-12);player.add(frontLamp,frontLamp.target);

const neonFrameKit=new THREE.Group();
const neonFrameMaterial=mat(0x20dfff,.85,.24);
const neonFrameEdge=mat(0x8cf5ff,.95,.2);
for(const side of [-1,1]){
 addBox(neonFrameKit,new THREE.BoxGeometry(.055,.16,.82),neonFrameMaterial,side*.275,.62,.02);
 addStrut(neonFrameKit,[side*.275,.48,.48],[side*.275,.70,-.47],.025,neonFrameEdge);
 addBox(neonFrameKit,new THREE.BoxGeometry(.065,.06,.22),neonFrameEdge,side*.285,.68,-.47);
}
neonFrameKit.visible=false;player.add(neonFrameKit);playerParts.neonFrameKit=neonFrameKit;

const chromeFrameKit=new THREE.Group();
const chromeFrameMaterial=mat(0xc5d5e2,.12,.19);
for(const side of [-1,1]){
 addStrut(chromeFrameKit,[side*.29,.49,.52],[side*.29,.72,-.48],.035,chromeFrameMaterial);
 addBox(chromeFrameKit,new THREE.BoxGeometry(.04,.055,.78),chromeFrameMaterial,side*.29,.54,.02);
}
chromeFrameKit.visible=false;player.add(chromeFrameKit);playerParts.chromeFrameKit=chromeFrameKit;

const rallyFrameKit=new THREE.Group();
const rallyPaint=mat(0xff6a45,.62,.28);
const rallyTrim=mat(0x222c39,.08,.42);
for(const side of [-1,1]){
 addBox(rallyFrameKit,new THREE.BoxGeometry(.075,.23,.66),rallyPaint,side*.285,.70,-.12);
 addBox(rallyFrameKit,new THREE.BoxGeometry(.018,.19,.47),rallyTrim,side*.326,.73,-.13);
 addStrut(rallyFrameKit,[side*.28,.56,.52],[side*.28,.82,-.38],.022,rallyPaint);
}
addBox(rallyFrameKit,new THREE.BoxGeometry(.42,.12,.18),rallyPaint,0,.79,-.56);
rallyFrameKit.visible=false;player.add(rallyFrameKit);playerParts.rallyFrameKit=rallyFrameKit;

const underGlow=new THREE.PointLight(0x20dfff,.35,4.4,2);
underGlow.position.set(0,.28,0);player.add(underGlow);playerParts.underGlow=underGlow;

function applyCosmetics(){
 const get=id=>catalog.find(x=>x.id===id);
 const h=get(save.equipped.helmet),j=get(save.equipped.jacket),d=get(save.equipped.deck);
 const scooter=get(save.equipped.scooter),p=get(save.equipped.pants),w=get(save.equipped.wheels),motor=get(save.equipped.motor),battery=get(save.equipped.battery);
 const helmetId=h?.id||'basic',jacketId=j?.id||'basic',scooterId=scooter?.id||'basic',pantsId=p?.id||'basic';
 playerParts.helmet.color.setHex(h?h.color:0x22dfff);
 playerParts.jacket.color.setHex(j?j.color:0xff6a24);
 playerParts.deck.color.setHex((scooter&&scooter.color)||(d&&d.color)||0x19b9d1);
 playerParts.pants.color.setHex(p?p.color:0x202b3d);
 playerParts.wheels.color.setHex(w?w.color:0x68717d);
 playerParts.motor.color.setHex(motor?motor.color:0x56616b);
 playerParts.battery.color.setHex(battery?battery.color:0x536d58);
 playerParts.helmetShell.visible=!['helmet_beanie','helmet_bucket','helmet_fullface'].includes(helmetId);
 playerParts.helmetBrim.visible=!['helmet_beanie','helmet_bucket','helmet_fullface'].includes(helmetId);
 playerParts.helmetVisor.visible=!['helmet_beanie','helmet_bucket','helmet_fullface'].includes(helmetId);
 playerParts.beanie.visible=helmetId==='helmet_beanie';
 playerParts.bucketHelmet.visible=helmetId==='helmet_bucket';
 playerParts.fullFaceHelmet.visible=helmetId==='helmet_fullface';
 playerParts.backpack.visible=jacketId==='jacket_orange';
 playerParts.shoulderPads.visible=jacketId==='jacket_racing';
 playerParts.jacketStripe.visible=jacketId==='jacket_racing'||jacketId==='jacket_violet';
 playerParts.kneePads.visible=pantsId==='pants_armored';
 playerParts.neonFrameKit.visible=scooterId==='scooter_neon';
 playerParts.chromeFrameKit.visible=scooterId==='scooter_chrome';
 playerParts.rallyFrameKit.visible=scooterId==='scooter_rally';
 playerParts.underGlow.intensity=scooterId==='scooter_neon'?1.5:scooterId==='scooter_rally'?1.1:.35;
 playerParts.underGlow.color.setHex(scooter?scooter.color:0x20dfff);
 motorGlow.color.setHex(motor?motor.color:0xff9b43);
 motorGlow.intensity=motor?1.1:.55;
}
function getSpeedUpgrade(){
 return ['scooter','motor','battery','wheels'].reduce((sum,slot)=>{
  const item=catalog.find(x=>x.id===save.equipped[slot]);
  return sum+(item?.speedBonus||0);
 },0);
}
function getExtraLives(){const item=catalog.find(x=>x.id===save.equipped.battery);return item?.extraLives||0}
function getHandlingBonus(){const item=catalog.find(x=>x.id===save.equipped.wheels);return item?.handlingBonus||0}
applyCosmetics();


function makeBotRider(name,color){
 const root=new THREE.Group(),paint=mat(color,.26,.42),darkMetal=mat(0x252b35,.1),rubberBot=mat(0x080a0e);
 addBox(root,new THREE.BoxGeometry(.46,.13,1.48),paint,0,.60,0);
 addBox(root,new THREE.BoxGeometry(.12,.78,.11),darkMetal,0,1.03,-.52);
 addBox(root,new THREE.BoxGeometry(.86,.07,.12),paint,0,1.42,-.52);
 for(const z of [-.60,.60]){
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(.26,.075,8,18),rubberBot);wheel.rotation.y=Math.PI/2;wheel.position.set(0,.29,z);root.add(wheel);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.13,10),paint);hub.rotation.z=Math.PI/2;hub.position.set(0,.29,z);root.add(hub);
 }
 addBox(root,new THREE.BoxGeometry(.42,.56,.28),paint,0,1.17,.10);
 addBox(root,new THREE.SphereGeometry(.18,12,10),mat(0xb98768),0,1.61,.04);
 const helmet=new THREE.Mesh(new THREE.SphereGeometry(.21,14,10),paint);helmet.scale.set(1,.62,.94);helmet.position.set(0,1.78,.04);root.add(helmet);
 for(const x of [-.25,.25])addBox(root,new THREE.BoxGeometry(.12,.43,.12),paint,x,1.17,.06).rotation.z=x<0?-.3:.3;
 const tag=makeNeonSign(name,color);tag.position.set(0,2.28,0);tag.scale.set(1.25,.39,1);root.add(tag);
 return root;
}
function clearRaceBots(){for(const bot of botRacers)scene.remove(bot.mesh);botRacers=[]}
function setupRaceBots(chapter){
 clearRaceBots();
 (chapter.bots||[]).forEach((spec,index)=>{
  const mesh=makeBotRider(spec.name,spec.color);
  mesh.position.set(laneX[spec.lane],0,-5-index*4.8);
  scene.add(mesh);
  botRacers.push({...spec,mesh,lane:spec.lane,progress:0,nextMove:1.5+index*.8,phase:index*.93});
 });
}
function updateRaceHUD(){
 const panel=$('raceHud');if(!panel)return;
 if(!((gameMode==='story'&&activeChapter)||(gameMode==='event'&&activeEventRace))){panel.style.display='none';return}
 panel.style.display='block';
 const event=activeEventRace,data=event||activeChapter,distance=data.distance||1;
 const rank=1+botRacers.filter(bot=>bot.progress>scoreDistance).length;
 $('raceRank').textContent=botRacers.length?rank+'. PLATZ / '+(botRacers.length+1):'SOLO-CHALLENGE';
 $('raceProgressFill').style.width=Math.min(100,scoreDistance/distance*100)+'%';
 if(!event)$('raceProgressText').textContent=Math.min(Math.floor(scoreDistance),distance)+' / '+distance+' m';
 else if(event.raceMode==='circuit'){
  const lap=Math.min(event.laps,Math.floor(scoreDistance/event.lapDistance)+1);
  $('raceProgressText').textContent='RUNDE '+lap+' / '+event.laps+' · '+Math.floor(scoreDistance%distance)+' m';
 }else if(event.raceMode==='stunt'){
  $('raceProgressText').textContent='TRICKS '+runTrickScore+' / '+event.targetTricks+' · '+Math.floor(scoreDistance)+' m';
 }else if(event.raceMode==='time-trial'){
  $('raceProgressText').textContent=Math.min(Math.floor(scoreDistance),distance)+' / '+distance+' m · '+gameTime.toFixed(1)+' s';
 }else if(event.raceMode==='checkpoint'){
  const reached=Math.min(event.checkpoints,Math.floor(scoreDistance/(distance/event.checkpoints)));
  $('raceProgressText').textContent='CHECKPOINT '+reached+' / '+event.checkpoints;
 }else $('raceProgressText').textContent=Math.min(Math.floor(scoreDistance),distance)+' / '+distance+' m';
 const leader=botRacers.slice().sort((a,b)=>b.progress-a.progress)[0];
 $('raceLeader').textContent=event?.raceMode==='time-trial'?'ZEITLIMIT '+event.targetTime+' SEK':event?.raceMode==='stunt'?'TRICK-PUNKTE SAMMELN':event?.raceMode==='endurance'?'DURCHHALTEN · LEBEN '+lives:rank===1?'Du liegst vorne':leader?leader.name+' liegt vorne':'Du führst';
}
function updateRaceBots(dt){
 if(!((gameMode==='story'&&activeChapter)||(gameMode==='event'&&activeEventRace)))return;
 const difficulty=activeChapter?.difficulty??.28;
 for(const bot of botRacers){
  bot.progress+=bot.speed*.55*dt;
  bot.nextMove-=dt;
  if(bot.nextMove<=0){
   const choices=[0,1,2].filter(l=>l!==bot.lane);
   bot.lane=choices[Math.floor(Math.random()*choices.length)];
   bot.nextMove=Math.max(.9,2.5-difficulty*1.6)+Math.random()*1.4;
  }
  bot.mesh.position.x=THREE.MathUtils.lerp(bot.mesh.position.x,laneX[bot.lane],1-Math.exp(-dt*3.3));
  bot.mesh.position.z+=(speed-bot.speed)*dt*.55;
  bot.mesh.position.y=Math.sin(gameTime*5+bot.phase)*.035;
  bot.mesh.rotation.z=Math.sin(gameTime*2.7+bot.phase)*.035;
  bot.mesh.visible=bot.mesh.position.z<playerZ+1.4&&bot.mesh.position.z>-100;
 }
 updateRaceHUD();
}

const objects=[];
const smashEffects=[];
function obstacleMesh(type){
 const g=new THREE.Group();
 if(type==='jump'){
  const red=mat(0xf13e50,.22),stripe=mat(0xf7f1e8,.12);
  addBox(g,new THREE.BoxGeometry(1.65,.72,.48),red,0,.4,0);
  for(const x of [-.48,0,.48])addBox(g,new THREE.BoxGeometry(.16,.76,.5),stripe,x,.4,.01).rotation.z=-.45;
  for(const x of [-.73,.73]){const cone=new THREE.Mesh(new THREE.ConeGeometry(.22,.62,8),mat(0xff8a30,.15));cone.position.set(x,.31,.05);g.add(cone)}
 }else if(type==='slide'){
  const yellow=mat(0xf5c447,.2),black=mat(0x252631);
  addBox(g,new THREE.BoxGeometry(1.8,.22,.38),yellow,0,1.72,0);
  for(const x of [-.6,-.2,.2,.6])addBox(g,new THREE.BoxGeometry(.12,.25,.4),black,x,1.72,.02);
  addBox(g,new THREE.BoxGeometry(.12,1.72,.15),yellow,-.86,.86,0);
  addBox(g,new THREE.BoxGeometry(.12,1.72,.15),yellow,.86,.86,0);
 }else{
  const crate=mat(0xb76a34,.08),edge=mat(0x51341f);
  addBox(g,new THREE.BoxGeometry(1.65,1.8,1.2),crate,0,.92,0);
  for(let y=.35;y<1.6;y+=.42)addBox(g,new THREE.BoxGeometry(1.68,.07,1.23),edge,0,y,0);
 }
 return g;
}
function makePickup(type){
 const g=new THREE.Group();
 if(type==='bottle'){
  const green=mat(0x40d17a,.3,.28),cap=mat(0xf5f2d9,.1);
  addBox(g,new THREE.CylinderGeometry(.16,.19,.52,12),green,0,.37,0);
  addBox(g,new THREE.CylinderGeometry(.075,.09,.17,10),green,0,.71,0);
  addBox(g,new THREE.CylinderGeometry(.08,.08,.075,10),cap,0,.82,0);
  addBox(g,new THREE.BoxGeometry(.25,.13,.025),white,0,.39,.18);
  g.userData.points=5;
 }else if(type==='can'){
  const silver=mat(0xc4d2dc,.3,.24),label=mat(0xff8b2a,.4);
  addBox(g,new THREE.CylinderGeometry(.16,.16,.53,16),label,0,.34,0);
  addBox(g,new THREE.CylinderGeometry(.16,.16,.045,16),silver,0,.62,0);
  addBox(g,new THREE.CylinderGeometry(.16,.16,.035,16),silver,0,.06,0);
  g.userData.points=3;
 }else if(type==='energy'){
  const body=mat(0x08aeb8,.95,.22),silver=mat(0xd9f4f4,.32,.2),gold=mat(0xffdf62,.55,.24);
  addBox(g,new THREE.CylinderGeometry(.19,.19,.60,20),body,0,.35,0);
  addBox(g,new THREE.CylinderGeometry(.19,.19,.045,20),silver,0,.665,0);
  addBox(g,new THREE.CylinderGeometry(.19,.19,.04,20),silver,0,.04,0);
  addBox(g,new THREE.TorusGeometry(.215,.025,8,22),gold,0,.69,0);
  const bolt=new THREE.Shape();bolt.moveTo(-.035,.13);bolt.lineTo(.11,.13);bolt.lineTo(.015,-.015);bolt.lineTo(.095,-.015);bolt.lineTo(-.12,-.20);bolt.lineTo(-.045,-.055);bolt.lineTo(-.12,-.055);bolt.closePath();
  const boltMesh=new THREE.Mesh(new THREE.ShapeGeometry(bolt),gold);boltMesh.position.set(0,.39,-.195);g.add(boltMesh);
  const aura=new THREE.Mesh(new THREE.TorusGeometry(.29,.018,6,24),new THREE.MeshBasicMaterial({color:0x35efff,transparent:true,opacity:.8}));
  aura.rotation.x=Math.PI/2;aura.position.y=.35;g.add(aura);
  const light=new THREE.PointLight(0x28eaff,1.15,2.4);light.position.set(0,.48,0);g.add(light);
  g.userData.points=0;
 }else{
  const bread=mat(0xd9a45b,.08),filling=mat(0x65b957,.1),ham=mat(0xc64e42,.1);
  addBox(g,new THREE.BoxGeometry(.68,.13,.52),bread,0,.22,0);
  addBox(g,new THREE.BoxGeometry(.62,.10,.46),filling,0,.32,0);
  addBox(g,new THREE.BoxGeometry(.58,.08,.43),ham,0,.40,0);
  addBox(g,new THREE.BoxGeometry(.66,.13,.5),bread,0,.49,0).rotation.x=-.08;
  // A small cut-out gives the sandwich its bitten edge.
  const bite=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),dark);bite.position.set(.31,.53,-.19);g.add(bite);
  g.userData.points=25;
 }
 g.userData.type=type;
 return g;
}
function makePedestrian(kind){
 const g=new THREE.Group();
 const palette={
  disco:{shirt:0xff35b8,pants:0x36d7ff,skin:0xb97e58,hat:0xffde45},
  pigeon:{shirt:0x7d70db,pants:0x30374c,skin:0xd49b75,hat:0x9b8b68},
  trumpet:{shirt:0xff8a32,pants:0x282c3a,skin:0x9d7155,hat:0x27e4bb},
  cone:{shirt:0x56c77a,pants:0x34383e,skin:0xd6a27d,hat:0xff743a}
 }[kind];
 const shirt=mat(palette.shirt,.18),pants=mat(palette.pants,.05),skin=mat(palette.skin),hat=mat(palette.hat,.16),black=mat(0x171820),eye=mat(0xffffff);
 addBox(g,new THREE.BoxGeometry(.52,.72,.3),shirt,0,1.05,0);
 addBox(g,new THREE.BoxGeometry(.34,.34,.3),skin,0,1.58,0);
 for(const x of [-.09,.09]){
  addBox(g,new THREE.BoxGeometry(.055,.055,.035),eye,x,1.62,-.155);
  addBox(g,new THREE.BoxGeometry(.025,.025,.02),black,x,1.62,-.18);
 }
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),black);hair.scale.set(1,.55,.8);hair.position.set(0,1.78,0);g.add(hair);
 const armL=addBox(g,new THREE.BoxGeometry(.14,.55,.14),shirt,-.36,1.08,0);armL.rotation.z=-.42;
 const armR=addBox(g,new THREE.BoxGeometry(.14,.55,.14),shirt,.36,1.08,0);armR.rotation.z=.42;
 for(const x of [-.16,.16]){
  const leg=addBox(g,new THREE.BoxGeometry(.17,.58,.18),pants,x,.38,0);leg.rotation.x=(Math.random()-.5)*.12;
  addBox(g,new THREE.BoxGeometry(.24,.12,.34),black,x,.08,-.06);
 }
 if(kind==='disco'){
  const hatMesh=new THREE.Mesh(new THREE.CylinderGeometry(.13,.25,.24,8),hat);hatMesh.position.set(0,1.96,0);g.add(hatMesh);
  const star=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),hat);star.position.set(0,2.1,0);g.add(star);
 }else if(kind==='pigeon'){
  const crown=new THREE.Mesh(new THREE.ConeGeometry(.20,.42,5),hat);crown.position.set(0,2.0,0);g.add(crown);
  const bird=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),mat(0x929eaa));bird.scale.set(1,.72,1.2);bird.position.set(.28,1.83,-.02);g.add(bird);
  const beak=new THREE.Mesh(new THREE.ConeGeometry(.06,.18,6),hat);beak.position.set(.29,1.82,-.17);beak.rotation.x=Math.PI/2;g.add(beak);
 }else if(kind==='trumpet'){
  const bell=new THREE.Mesh(new THREE.ConeGeometry(.12,.32,10),hat);bell.rotation.x=Math.PI/2;bell.position.set(.53,1.36,-.18);g.add(bell);
  addBox(g,new THREE.CylinderGeometry(.045,.045,.36,8),hat,.42,1.36,-.18).rotation.z=Math.PI/2;
 }else{
  const cone=new THREE.Mesh(new THREE.ConeGeometry(.24,.62,8),hat);cone.position.set(0,2.02,0);g.add(cone);
  addBox(g,new THREE.BoxGeometry(.18,.12,.2),hat,-.4,.78,-.04);
 }
 g.userData.wiggle=kind==='disco'?7:kind==='pigeon'?4:kind==='trumpet'?6:8;
 g.userData.armLeft=armL;g.userData.armRight=armR;
 return g;
}
function spawnPedestrian(lane,z){
 const kinds=['disco','pigeon','trumpet','cone'],kind=kinds[Math.floor(Math.random()*kinds.length)];
 const m=makePedestrian(kind),base=laneX[lane];
 m.position.set(base,0,z);m.userData={...m.userData,kind:'pedestrian',personType:kind,baseX:base,phase:Math.random()*Math.PI*2,passed:false,amplitude:kind==='cone'?1.5:2.05,frequency:.9+Math.random()*.6};
 scene.add(m);objects.push(m);
}
function spawnHazard(lane,type,z){
 const m=obstacleMesh(type);m.position.set(laneX[lane],0,z);m.userData={kind:'hazard',type,lane,passed:false};scene.add(m);objects.push(m);
}
function spawnPickup(lane,type,z){
 const m=makePickup(type);m.position.set(laneX[lane],type==='sandwich'?.48:.78,z);m.userData={...m.userData,kind:'pickup',lane,collected:false};scene.add(m);objects.push(m);
}
const ENERGY_CAN_LOCATIONS=[{x:0,z:30},{x:60,z:3},{x:-60,z:-28},{x:0,z:-88}];
function setupCityPickups(){
 if(cityWorldPickups.length)return;
 (WORLD_CONFIG.pickups||[]).forEach((spec,index)=>{
  const pickup=makePickup(spec.type);pickup.position.set(spec.x,.75,spec.z);
  pickup.userData={...pickup.userData,worldPickup:true,spawnIndex:index,respawnAt:0};
  cityWorld.group.add(pickup);cityWorldPickups.push(pickup);
 });
 ENERGY_CAN_LOCATIONS.forEach((spec,index)=>{
  const pickup=makePickup('energy');pickup.position.set(spec.x,.75,spec.z);
  pickup.userData={...pickup.userData,worldPickup:true,spawnIndex:WORLD_CONFIG.pickups.length+index,respawnAt:0};
  cityWorld.group.add(pickup);cityWorldPickups.push(pickup);
 });
}
function updateOpenWorldStunts(dt){
 for(const stunt of cityWorld.stuntZones||[]){
  const data=stunt.data||{};
  if(openWorldAirTime>0)break;
  if(clock.elapsedTime<(stunt.nextTriggerAt||0))continue;
  const distance=Math.hypot(player.position.x-data.x,player.position.z-data.z);
  if(distance>(data.radius||6)||Math.abs(openWorldSpeed)<(data.minSpeed||8))continue;
  openWorldAirDuration=data.type==='skatepark'?1.12:.88;openWorldAirTime=openWorldAirDuration;
  stunt.nextTriggerAt=clock.elapsedTime+(data.cooldown||3.5);
  showToast(data.type==='skatepark'?'🛹 NEON SKATEPARK · BIG AIR!':'🛴 STRASSEN-KICKER · SPRUNG!');
  break;
 }
}
function updateOpenWorldEncounters(dt){
 for(const encounter of cityWorld.encounters||[]){
  const data=encounter.data||{},group=encounter.group;
  if(data.crossingAxis&&group){
   const offset=Math.sin(clock.elapsedTime*(data.crossingSpeed||.8)+(data.phase||0))*(data.crossingRange||5);
   group.position[data.crossingAxis]=(data[data.crossingAxis]||0)+offset;
   group.rotation.y=Math.cos(clock.elapsedTime*(data.crossingSpeed||.8)+(data.phase||0))>0?Math.PI/2:-Math.PI/2;
  }
  if(clock.elapsedTime<(encounter.nextTriggerAt||0))continue;
  const x=group?.position.x??data.x,z=group?.position.z??data.z;
  const distance=Math.hypot(player.position.x-x,player.position.z-z);
  if(distance>(data.radius||6))continue;
  if(data.type==='fake-workshop'&&Math.abs(openWorldSpeed)>9)continue;
  if(data.type==='scooter-thief'&&Math.abs(openWorldSpeed)>7)continue;
  encounter.nextTriggerAt=clock.elapsedTime+(data.cooldown||45);
  if(data.type==='bottle-snatcher'){
   const available=Math.floor((save.unbankedPfandCents||0)/25);
   const lost=Math.min(available,2+Math.floor(Math.random()*3));
   if(lost>0)showToast('😠 SCHNORRER! '+lost+' Pfandflaschen weg.');
   else if(save.gameCoins>0){const fee=Math.min(save.gameCoins,100+Math.floor(Math.random()*150));save.gameCoins-=fee;showToast('😠 SCHNORRER verlangt '+formatGameCoins(fee)+'!');}
   else showToast('😠 SCHNORRER! Du hast nichts dabei – diesmal bleibt alles bei dir.');
   if(lost>0)save.unbankedPfandCents-=lost*25;
   persist();updateHUD();
  }else if(data.type==='fake-workshop'){
   const fee=Math.min(save.gameCoins,300+Math.floor(Math.random()*401));
   if(fee>0){save.gameCoins-=fee;showToast('⚠ WERKSTATT-BETRUG! '+formatGameCoins(fee)+' für eine NICHTS-Reparatur verloren.');}
   else{
    const available=Math.floor((save.unbankedPfandCents||0)/25),lost=Math.min(available,1+Math.floor(Math.random()*2));
    if(lost>0){save.unbankedPfandCents-=lost*25;showToast('⚠ FAKE-WERKSTATT! '+lost+' Pfandflaschen verschwunden.');}
    else showToast('⚠ FAKE-WERKSTATT! Du bist rechtzeitig weitergefahren.');
   }
   persist();updateHUD();
  }else if(data.type==='scooter-thief'){
   openWorldTheftTimer=2.4;showToast('🛵 SCOOTER-DIEB! Schnell beschleunigen und ausweichen!');
  }
 }
}
function renderWorldMap(){
 const canvas=$('worldMap');if(!canvas||!canvas.getContext)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const w=canvas.width,h=canvas.height,b=WORLD_CONFIG.bounds;
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#071321';ctx.fillRect(0,0,w,h);
 ctx.strokeStyle='#506174';ctx.lineWidth=7;
 const grid=WORLD_CONFIG.gridRadius||Math.ceil(b/WORLD_CONFIG.roadSpacing),reach=getWorldReachRadius();
 for(let n=-grid;n<=grid;n++){
  const p=(n*WORLD_CONFIG.roadSpacing+b)/(2*b)*w;
  ctx.beginPath();ctx.moveTo(p,0);ctx.lineTo(p,h);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,p);ctx.lineTo(w,p);ctx.stroke();
 }
 const centerX=w/2,centerY=h/2,reachPx=reach/(2*b)*w;
 ctx.save();ctx.fillStyle='rgba(2,7,17,.62)';ctx.beginPath();ctx.rect(0,0,w,h);ctx.arc(centerX,centerY,reachPx,0,Math.PI*2,true);ctx.fill('evenodd');
 ctx.strokeStyle='#55f1d0';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(centerX,centerY,reachPx,0,Math.PI*2);ctx.stroke();ctx.restore();
 if(navigationTargetId){
  const route=getNavigationWaypoints(navigationTargetId);
  ctx.strokeStyle='#69ffd0';ctx.lineWidth=2.6;ctx.setLineDash([5,3]);
  ctx.beginPath();ctx.moveTo((player.position.x+b)/(2*b)*w,(player.position.z+b)/(2*b)*h);
  for(const point of route)ctx.lineTo((point.x+b)/(2*b)*w,(point.z+b)/(2*b)*h);
  ctx.stroke();ctx.setLineDash([]);
  const target=cityWorld.hotspots.find(spot=>spot.data.id===navigationTargetId);
  if(target){const tx=(target.data.x+b)/(2*b)*w,ty=(target.data.z+b)/(2*b)*h;ctx.strokeStyle='#69ffd0';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(tx,ty,7,0,Math.PI*2);ctx.stroke()}
 }
 for(const spot of cityWorld.hotspots){
  const x=(spot.data.x+b)/(2*b)*w,y=(spot.data.z+b)/(2*b)*h;
  const found=save.story.discoveredHotspots.includes(spot.data.id);
  const unlocked=spot.data.chapter<=save.story.unlockedChapter;
  ctx.fillStyle=found?(unlocked?'#ff4bb8':'#d18bff'):'#657488';
  ctx.beginPath();ctx.arc(x,y,found?4.5:3.2,0,Math.PI*2);ctx.fill();
 }
 for(const site of cityWorld.explorationSites||[]){const x=(site.data.x+b)/(2*b)*w,y=(site.data.z+b)/(2*b)*h;ctx.fillStyle=save.story.discoveredSites.includes(site.data.id)?'#55f1d0':'#f3d16f';ctx.beginPath();ctx.arc(x,y,save.story.discoveredSites.includes(site.data.id)?3:4.2,0,Math.PI*2);ctx.fill();}
 for(const garage of cityWorld.garageAccesses||[]){if((garage.data.unlockWins||0)>getOpenWorldWins())continue;const x=(garage.accessX+b)/(2*b)*w,y=(garage.accessZ+b)/(2*b)*h;ctx.fillStyle='#53f6b8';ctx.fillRect(x-2.5,y-2.5,5,5);}
 for(const stunt of cityWorld.stuntZones||[]){const x=(stunt.data.x+b)/(2*b)*w,y=(stunt.data.z+b)/(2*b)*h;ctx.fillStyle=stunt.data.type==='skatepark'?'#ffd35b':'#44eaff';ctx.beginPath();ctx.arc(x,y,4.2,0,Math.PI*2);ctx.fill();}
 for(const encounter of cityWorld.encounters||[]){const x=(encounter.data.x+b)/(2*b)*w,y=(encounter.data.z+b)/(2*b)*h;ctx.fillStyle='#ff526d';ctx.fillRect(x-2,y-2,4,4);}
 for(const resident of cityWorld.questGivers||[]){if(!resident.group.visible)continue;const x=(resident.data.x+b)/(2*b)*w,y=(resident.data.z+b)/(2*b)*h;ctx.fillStyle=getQuestState(resident.data.questId).status==='complete'?'#65ffc4':'#ffd36b';ctx.beginPath();ctx.arc(x,y,4.4,0,Math.PI*2);ctx.fill();}
 for(const item of cityWorld.questItems||[]){if(!item.group.visible)continue;const x=(item.data.x+b)/(2*b)*w,y=(item.data.z+b)/(2*b)*h;ctx.fillStyle='#ffdc79';ctx.fillRect(x-2.2,y-2.2,4.4,4.4);}
 for(const venue of cityWorld.venues||[]){const x=(venue.accessX+b)/(2*b)*w,y=(venue.accessZ+b)/(2*b)*h;ctx.fillStyle=venue.data.type==='social-market'?'#42f0a8':venue.data.type==='scooter-shop'?'#42eaff':venue.data.type==='burger-shop'?'#ff8b45':'#c18bff';ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x+5,y);ctx.lineTo(x,y+5);ctx.lineTo(x-5,y);ctx.closePath();ctx.fill();}
 const px=(player.position.x+b)/(2*b)*w,py=(player.position.z+b)/(2*b)*h;
 ctx.save();ctx.translate(px,py);ctx.rotate(-openWorldHeading);
 ctx.fillStyle='#5bffcf';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.restore();
}
function renderMenuRaces(){
 const list=$('menuRaceList'),counter=$('menuRaceCount');
 if(!list||!counter)return;
 list.replaceChildren();
 const discovered=cityWorld.hotspots.filter(spot=>save.story.discoveredHotspots.includes(spot.data.id))
  .sort((a,b)=>a.data.chapter-b.data.chapter);
 counter.textContent=discovered.length+' / '+cityWorld.hotspots.length+' entdeckt';
 if(!discovered.length){
  const empty=document.createElement('p');empty.className='raceDirectoryEmpty';
  empty.textContent='Noch keine Rennen entdeckt. Fahre durch Neonstadt und halte Ausschau nach den leuchtenden Rennringen.';
  list.append(empty);return;
 }
 for(const hotspot of discovered){
  const data=hotspot.data,unlocked=isHotspotUnlocked(data);
  const card=document.createElement('article');card.className='menuRaceCard';
  const info=document.createElement('div');info.className='menuRaceInfo';
  const name=document.createElement('strong');name.textContent=data.title;
  const meta=document.createElement('small');meta.textContent=data.district+' · '+data.type;
  const state=document.createElement('span');state.className='menuRaceState '+(unlocked?'ready':'locked');
  state.textContent=unlocked?'RENNBEREIT':data.winsRequired>getOpenWorldWins()?'AB '+data.winsRequired+' SIEGEN':'AB KAPITEL '+data.chapter;
  info.append(name,meta,state);
  const actions=document.createElement('div');actions.className='menuRaceActions';
  const start=document.createElement('button');start.type='button';start.className='primary';
  start.textContent='SOFORT STARTEN';start.disabled=!unlocked;
  start.addEventListener('click',()=>launchDiscoveredRace(data.chapter,data.id));
  const navigate=document.createElement('button');navigate.type='button';navigate.className='secondary';
  navigate.textContent='NAVIGIEREN';navigate.addEventListener('click',()=>startNavigation(data.id));
  actions.append(start,navigate);card.append(info,actions);list.append(card);
 }
}
function discoverHotspot(hotspot){
 const id=hotspot?.data?.id;if(!id||save.story.discoveredHotspots.includes(id))return;
 save.story.discoveredHotspots.push(id);persist();renderMenuRaces();
 showToast('RENNEN ENTDECKT · '+hotspot.data.title.toUpperCase());
}
function updateWorldProgressHud(){
 const wrap=$('worldStatus');if(!wrap)return;
 const charge=Math.max(0,Math.min(100,openWorldBatteryCharge)),remaining=getOpenWorldBatteryRange()*charge/100;
 $('batteryFill').style.width=charge+'%';
 $('batteryFill').style.background=charge<15?'linear-gradient(90deg,#ff4b66,#ffb34e)':'linear-gradient(90deg,#35efb1,#42eaff)';
 $('batteryPercent').textContent=Math.round(charge)+'%';
 $('batteryRange').textContent=(remaining/1000).toFixed(1).replace('.',',')+' km Reichweite';
 $('worldRadiusText').textContent=Math.round(getWorldReachRadius())+' m freigeschaltet · '+getOpenWorldWins()+' Siege';
 $('chargeHint').textContent=isInGarage?'In der Garage · Akku kann vollständig geladen werden':nearbyChargeStation?(Math.abs(openWorldSpeed)<1.2?'Lädt an '+nearbyChargeStation.data.name:'Zum Laden an '+nearbyChargeStation.data.name):charge<12?'NOTLAUF · nächste Garage ansteuern':'Rekuperation beim Bremsen · Vollladung in einer Garage';
}
function discoverExplorationSite(site){
 const id=site?.data?.id;if(!id||save.story.discoveredSites.includes(id))return;
 save.story.discoveredSites.push(id);
 openWorldBatteryCharge=Math.min(100,openWorldBatteryCharge+12);
 persist();renderWorldMap();renderMenuRaces();updateWorldProgressHud();
 showToast('KARTE ERWEITERT · '+site.data.name.toUpperCase()+' · +12 m REICHWEITE');
}

const QUEST_META={
 'kobalt-respect':{name:'Der verlorene Respekt',giver:'mc-kobalt',itemKind:'tape'},
 'baba-parts':{name:'Babas Akku-Wunder',giver:'baba-turbo',itemKind:'part'},
 'leni-mural':{name:'Eine Wand für alle',giver:'leni-pixel',itemKind:'paint'},
 'nora-delivery':{name:'Briefe, die verbinden',giver:'nora-night',itemKind:'letter'},
 'vanessa-meet':{name:'Vanessas großer Fang',giver:'vanessa-velvet',itemKind:null}
};
function refreshQuestWorld(){
 if(!cityWorld?.questGivers)return;
 for(const resident of cityWorld.questGivers){
  const unlocked=getOpenWorldWins()>=(resident.data.unlockWins||0);
  resident.group.visible=unlocked;resident.home.visible=unlocked;
  resident.nameplate.visible=unlocked;
  const state=getQuestState(resident.data.questId),main=getQuestState('kobalt-respect');
  const storyMarker=resident.data.id==='dj-mira'?main.status==='active'&&main.step===2:resident.data.id==='rex'?main.status==='active'&&main.step===3:state.status!=='complete';
  resident.marker.visible=unlocked&&storyMarker;
  resident.doorRing.visible=unlocked;
  resident.marker.scale.setScalar(1);
 }
 const collected=new Set(save.story.questItems);
 for(const item of cityWorld.questItems||[]){
  const state=getQuestState(item.data.questId);
  item.group.visible=state.status==='active'&&state.step===1&&!collected.has(item.data.id);
 }
 renderQuestTracker();
}
function renderQuestTracker(){
 const tracker=$('questTracker');if(!tracker)return;
 const active=Object.entries(QUEST_META).filter(([id])=>getQuestState(id).status==='active');
 const finished=Object.entries(QUEST_META).filter(([id])=>getQuestState(id).status==='complete').length;
 $('questTrackerCount').textContent=finished+' / '+Object.keys(QUEST_META).length+' · RESPEKT '+(save.story.respect||0);
 if(!active.length){
  $('questTrackerText').textContent='Finde Bewohner mit einem leuchtenden ! an ihrer Tür.';
  return;
 }
 $('questTrackerText').textContent=active.slice(0,2).map(([id,meta])=>meta.name+': '+getQuestTaskText(id)).join('  ·  ');
}
function questReward(questId,reward,respect,ending){
 const prior=getQuestState(questId);
 if(prior.status==='complete')return;
 save.story.quests[questId]={...prior,status:'complete',step:99};
 save.story.respect=Math.min(999,(save.story.respect||0)+respect);
 save.gameCoins+=reward;
 if(questId==='baba-parts'){
  save.story.batteryRangeBonus=Math.min(5000,(save.story.batteryRangeBonus||0)+850);
  openWorldBatteryCharge=100;
 }
 persist();refreshQuestWorld();updateHUD();renderWorldMap();
 showQuestDialogue(currentQuestGiver,ending+'\n\nBelohnung: '+formatGameCoins(reward)+' · Respekt +'+respect+(questId==='baba-parts'?' · Akku-Reichweite dauerhaft +850 m':''),[closeQuestAction()]);
 showToast('AUFTRAG ERLEDIGT · '+formatGameCoins(reward)+' · RESPEKT +'+respect);
}
function startQuest(questId){
 save.story.quests[questId]={status:'active',step:1,choice:null,deliveredTo:[]};
 persist();refreshQuestWorld();renderWorldMap();openQuestDialog(currentQuestGiver);
 showToast('NEUER AUFTRAG · '+QUEST_META[questId].name.toUpperCase());
}
function showQuestDialogue(giver,copy,actions=[]){
 currentQuestGiver=giver;paused=true;
 $('questDialogEyebrow').textContent=giver.data.role+' · '+giver.data.home;
 $('questDialogTitle').textContent=giver.data.name;
 const portrait=$('questDialogPortrait'),art=CHARACTER_ART[giver.data.id];
 if(art?.portrait){portrait.src=art.portrait;portrait.alt=art.name;portrait.style.display='block';portrait.onerror=()=>{portrait.style.display='none';};}
 else{portrait.removeAttribute('src');portrait.alt='';portrait.style.display='none';}
 $('questDialogText').textContent=copy;
 const list=$('questDialogActions');list.replaceChildren();
 for(const action of actions){
  const button=document.createElement('button');button.type='button';
  button.className=action.primary?'primary':'secondary';button.textContent=action.label;
  button.addEventListener('click',action.run);list.append(button);
 }
 $('questDialog').classList.add('show');
}
function closeQuestDialog(){
 $('questDialog').classList.remove('show');paused=false;currentQuestGiver=null;
 refreshQuestWorld();
}
function acceptQuestAction(id,label){
 return {label,primary:true,run:()=>startQuest(id)};
}
function closeQuestAction(){return {label:'ZURÜCK ZUM SCOOTER',run:closeQuestDialog}}
function openQuestDialog(giver){
 if(!giver)return;
 const id=giver.data.id,questId=giver.data.questId,state=getQuestState(questId);
 const actions=[];
 if(id==='mc-kobalt'){
  if(state.status==='not-started'){
   actions.push(acceptQuestAction('kobalt-respect','ICH HELFE DIR'));
   showQuestDialogue(giver,'Ey, Talahon. Früher kannte jeder meinen Namen. Dann ging dieser eine Clip rum – nur der peinliche Ausschnitt, nicht die ganze Geschichte. Seitdem halten die Leute mich für einen Blender.\n\nDie Crew Haze kontrolliert die Ausfahrten. Ich komm hier nicht raus, ohne dass es Stress gibt. Ich suche keinen Beef. Ich will meinen Respekt zurück. In den alten Straßen liegen drei Stücke meines ersten Demos. Bring sie mir – dann können wir die Sache richtigstellen.',actions);return;
  }
  if(state.status==='active'&&state.step===1){
   showQuestDialogue(giver,'Die drei Demo-Splitter liegen irgendwo in der Stadt. Ich kann den Beat im Kopf noch hören.\n\nDein Fortschritt: '+getQuestCollectedCount(questId)+' / 3. Schau nach den leuchtenden Kassetten-Symbolen auf der Minikarte.',[closeQuestAction()]);return;
  }
  if(state.status==='active'&&state.step===2){
   showQuestDialogue(giver,'Du hast die Splitter gefunden! Der Beat ist fast vollständig. DJ Mira hat damals die Originalspur gemischt. Geh zu ihr in den Frequenzraum. Sag ihr, dass diesmal alle Credits stimmen sollen.',[closeQuestAction()]);return;
  }
  if(state.status==='active'&&state.step===3){
   showQuestDialogue(giver,'Mira hat dir den Beat gegeben. Jetzt fehlt nur noch die Wahrheit. Rex von Crew Haze kennt den Originalclip. Geh zu ihm – aber bleib fair. Ich will meinen Namen zurück, keinen neuen Streit.',[closeQuestAction()]);return;
  }
  if(state.status==='active'&&state.step===4){
   showQuestDialogue(giver,'Du hast den Originalclip. Ich habe damals selbst den Ausschnitt falsch verbreitet, weil ich sauer war. Das war mein Fehler. Jetzt kann ich entscheiden, was aus meinem Comeback wird. Was würdest du machen?',[
    {label:'GEMEINSAMER TRACK · RESPEKT TEILEN',primary:true,run:()=>questReward(questId,1250,3,'Kobalt veröffentlicht den Track mit Mira und Rex. Der ganze Block feiert nicht den Sieger eines Streits, sondern drei Leute, die Verantwortung übernommen haben.')},
    {label:'KOBALT BEKOMMT DEN SOLO-CREDIT',run:()=>questReward(questId,900,1,'Kobalt bekommt seinen Namen zurück. Mira und Rex bleiben auf Abstand, aber die Fehde ist beendet.')},
    closeQuestAction()
   ]);return;
  }
  showQuestDialogue(giver,'Der Clip ist draußen, der Track läuft im Block. Zum ersten Mal seit Wochen kann ich wieder vor die Tür, ohne mich erklären zu müssen. Respekt ist nicht, wenn alle Angst haben – sondern wenn sie dir zuhören.',[closeQuestAction()]);return;
 }
 if(id==='vanessa-velvet'){
  if(state.status==='not-started'){
   showQuestDialogue(giver,'Na, Talahon. Du siehst aus, als würdest du hier noch richtig durchstarten. Ich kenne das Nachtleben – früher stand ich selbst im Rampenlicht. Ich suche keinen Retter, sondern jemanden, der mithalten kann. Vielleicht bist du ja der große Fang, für den ich dich halte.\n\nErzähl mir lieber nicht nur, was du irgendwann besitzen willst. Zeig mir, wer du heute bist.',[
    {label:'ICH ZEIGE DIR, WAS ICH DRAUFHABE',primary:true,run:()=>startQuest('vanessa-meet')},
    closeQuestAction()
   ]);return;
  }
  if(state.status==='active'){
   showQuestDialogue(giver,'Vee mustert dich kurz und lächelt. „Okay, Talahon. Du bist tatsächlich vorbeigekommen und hast zugehört. Das zählt mehr als große Versprechen. Wir bleiben in Kontakt.“',[
    {label:'ABGEMACHT · WIR SEHEN UNS',primary:true,run:()=>{state.status='complete';state.step=2;save.story.quests['vanessa-meet']=state;save.story.respect=(save.story.respect||0)+1;persist();refreshQuestWorld();openQuestDialog(giver);showToast('VANESSA KENNENGELERNT · RESPEKT +1');}},
    closeQuestAction()
   ]);return;
  }
  showQuestDialogue(giver,'Vanessa grinst. „Ich mag große Pläne – aber noch mehr mag ich Menschen, die zu ihrem Wort stehen. Wir sehen uns, Rennfahrer.“',[closeQuestAction()]);return;
 }
 if(id==='dj-mira'){
  const main=getQuestState('kobalt-respect');
  if(main.status==='active'&&main.step===2){
   showQuestDialogue(giver,'Du suchst Kobalts Original-Beat? Ich habe ihn gemischt. Aber ich war nicht nur seine Technikerin – ich habe die Hook geschrieben. Beim letzten Mal stand nur sein Name auf dem Cover. Ich gebe dir die Spur, wenn diesmal niemand unsichtbar gemacht wird.',[
    {label:'BEIDE NAMEN AUF DEN TRACK',primary:true,run:()=>{main.step=3;main.choice='shared-credit';save.story.quests['kobalt-respect']=main;save.story.respect+=1;persist();refreshQuestWorld();openQuestDialog(giver);}},
    {label:'KOBALT SOLL DEN BEAT ALLEIN ZURÜCKBEKOMMEN',run:()=>{main.step=3;main.choice='kobalt-solo';persist();refreshQuestWorld();openQuestDialog(giver);}},
    closeQuestAction()
   ]);return;
  }
  if(main.status==='active'&&main.step>2){
   showQuestDialogue(giver,main.choice==='shared-credit'?'Gut, dass du auf faire Credits bestanden hast. Der Beat gehört uns allen.':'Ich hoffe, Kobalt weiß, dass ich ihm den Beat nicht schenken musste. Pass auf, dass mein Name nicht wieder verschwindet.',[closeQuestAction()]);return;
  }
  showQuestDialogue(giver,'Ich sammle Schallplatten, produziere Beats und mische nachts die Sets. Wer nur laut ist, bekommt hier keinen Platz am Mischpult. Gute Musik braucht Ohren – und Fairness.',[closeQuestAction()]);return;
 }
 if(id==='rex'){
  const main=getQuestState('kobalt-respect');
  if(main.status==='active'&&main.step===3){
   showQuestDialogue(giver,'Kobalt hat dir also die Splitter geschickt. Ich habe den Originalclip. Er hat damals den Ausschnitt verbreitet, in dem ich den Beat verhaue – aber nicht den Teil davor, in dem ich ihm das Mikro gerettet habe. Ich will keine neue Schlägerei. Ich will, dass er die ganze Wahrheit hört.',[
    {label:'ÖFFENTLICHER FREESTYLE · OHNE DROHUNGEN',primary:true,run:()=>{main.step=4;main.choice='peaceful-cypher';save.story.quests['kobalt-respect']=main;save.story.respect+=2;persist();refreshQuestWorld();openQuestDialog(giver);}},
    {label:'WIR REDEN KLAR UND BEENDEN DIE FEHDE',run:()=>{main.step=4;main.choice='honest-talk';save.story.quests['kobalt-respect']=main;save.story.respect+=1;persist();refreshQuestWorld();openQuestDialog(giver);}},
    closeQuestAction()
   ]);return;
  }
  if(main.status==='active'&&main.step>3){
   showQuestDialogue(giver,'Der Originalclip ist bei dir. Sag Kobalt, dass ich keinen Krieg will. Vielleicht schaffen wir irgendwann sogar einen gemeinsamen Track.',[closeQuestAction()]);return;
  }
  showQuestDialogue(giver,'Ich bin Rex. Ja, ich bin der Typ aus Crew Haze. Aber ein guter Beat ist ein guter Beat – auch wenn er aus Kobalts Block kommt.',[closeQuestAction()]);return;
 }
 if(id==='baba-turbo'){
  if(state.status==='not-started'){
   showQuestDialogue(giver,'Mein alter Prüfstand läuft nicht mehr. Drei Teile fehlen: ein Motor-Kontakt, ein Akku-Regler und ein Rollenlager. In den Seitenstraßen liegt genug Schrott herum – aber ich brauche brauchbare Teile, keinen Rost. Hilfst du mir?',[acceptQuestAction(questId,'TEILE SUCHEN'),closeQuestAction()]);return;
  }
  if(state.status==='active'&&state.step===1){
   showQuestDialogue(giver,'Schau nach den leuchtenden Schrauben-Symbolen. Ich brauche drei Teile.\n\nDein Fortschritt: '+getQuestCollectedCount(questId)+' / 3.',[closeQuestAction()]);return;
  }
  if(state.status==='active'&&state.step===2){
   showQuestDialogue(giver,'Du hast tatsächlich alle drei Teile gefunden! Gib sie mir und ich baue dir einen Akku, der dich deutlich weiter bringt.',[
    {label:'TEILE ÜBERGEBEN · AKKU BAUEN',primary:true,run:()=>questReward(questId,950,2,'Baba baut aus den Teilen einen Touring-Akku. Deine maximale Open-World-Reichweite steigt dauerhaft um 850 Meter. Er drückt dir den neuen Akku in die Hand und sagt: „Jetzt kannst du weiter fahren als mein alter Lehrmeister.“')},
    closeQuestAction()
   ]);return;
  }
  showQuestDialogue(giver,'Der Prüfstand läuft wieder. Komm vorbei, wenn dein Scooter ein neues Geräusch macht – ich höre am Klang, welches Teil Ärger macht.',[closeQuestAction()]);return;
 }
 if(id==='leni-pixel'){
  if(state.status==='not-started'){
   showQuestDialogue(giver,'Die Wand am alten Platz soll wieder Farbe bekommen. Aber die Sprühkappen sind aus meiner Tasche gefallen. Drei Farben fehlen: Cyan, Pink und Gold. Such sie in den Gassen. Das Bild soll dem ganzen Viertel gehören.',[acceptQuestAction(questId,'FARBEN ZUSAMMENSUCHEN'),closeQuestAction()]);return;
  }
  if(state.status==='active'&&state.step===1){
   showQuestDialogue(giver,'Drei Sprühkappen – drei Farben. Jede leuchtet an ihrem Fundort.\n\nDein Fortschritt: '+getQuestCollectedCount(questId)+' / 3.',[closeQuestAction()]);return;
  }
  if(state.status==='active'&&state.step===2){
   showQuestDialogue(giver,'Du hast alle Farben! Wie soll das Wandbild werden?',[
    {label:'GEMEINSCHAFTSWAND · PLATZ FÜR ALLE',primary:true,run:()=>questReward(questId,850,3,'Leni malt ein riesiges Wandbild mit Platz für alle Namen und Geschichten des Viertels. Auch dein Scooter-Symbol bekommt eine kleine Ecke.')},
    {label:'DEIN EIGENES SIGNATURE-TAG',run:()=>questReward(questId,600,1,'Leni gestaltet ein präzises Signature-Tag für dich. Es ist kleiner, aber jeder erkennt ab jetzt deinen Stil.')},
    closeQuestAction()
   ]);return;
  }
  showQuestDialogue(giver,'Das Wandbild bleibt. Wenn du daran vorbeifährst, erinnerst du dich daran, dass ein Viertel mehr ist als seine Mauern.',[closeQuestAction()]);return;
 }
 if(id==='nora-night'){
  if(state.status==='not-started'){
   showQuestDialogue(giver,'Ich bin die Nachtbotin. Drei Briefe sind bei der letzten Tour durcheinandergeraten. Mira, Baba und Rex warten darauf. Ich kann nicht überall gleichzeitig sein. Bring jedem den richtigen Umschlag und komm wieder zu mir.',[acceptQuestAction(questId,'BRIEFE AUSLIEFERN'),closeQuestAction()]);return;
  }
  if(state.status==='active'&&state.step===1){
   showQuestDialogue(giver,'Die Briefe sind für Mira, Baba und Rex. Sprich jeden direkt an und gib den Umschlag ab.\n\nZugestellt: '+(state.deliveredTo||[]).length+' / 3.',[closeQuestAction()]);return;
  }
  if(state.status==='active'&&state.step===2){
   showQuestDialogue(giver,'Alle Briefe sind angekommen! Die drei haben geantwortet. Hier ist dein Dank – und ein paar Koordinaten für einen versteckten Ladeplatz.',[
    {label:'RÜCKMELDUNGEN ÜBERGEBEN',primary:true,run:()=>questReward(questId,800,2,'Nora liest die Antworten. In allen drei Briefen steht, dass du dir Zeit genommen hast zuzuhören. Sie zeigt dir einen ruhigen Treffpunkt für deine nächste Tour.')},
    closeQuestAction()
   ]);return;
  }
  showQuestDialogue(giver,'Die Nacht ist voller kleiner Geschichten. Man muss nur hinsehen – und manchmal einen Brief an die richtige Tür bringen.',[closeQuestAction()]);return;
 }
 showQuestDialogue(giver,giver.data.personality||'Ein Bewohner der Neonstadt.',[closeQuestAction()]);
}
function interactWithQuestGiver(giver){
 if(!giver)return;
 const nora=getQuestState('nora-delivery');
 if(nora.status==='active'&&nora.step===1&&['dj-mira','baba-turbo','rex'].includes(giver.data.id)&&!(nora.deliveredTo||[]).includes(giver.data.id)){
  nora.deliveredTo=[...(nora.deliveredTo||[]),giver.data.id];
  if(nora.deliveredTo.length>=3)nora.step=2;
  save.story.quests['nora-delivery']=nora;persist();renderQuestTracker();refreshQuestWorld();
  showToast('BRIEF ZUGESTELLT · '+nora.deliveredTo.length+' / 3');
  showQuestDialogue(giver,nora.step===2?'Alle drei Briefe sind zugestellt. Nora wartet auf deine Rückmeldung.':'Der Umschlag ist angekommen. '+nora.deliveredTo.length+' von 3 Empfängern haben ihre Nachricht erhalten.',[closeQuestAction()]);
  return;
 }
 openQuestDialog(giver);
}
function collectQuestItem(item){
 const data=item.data,state=getQuestState(data.questId);
 if(state.status!=='active'||state.step!==1||save.story.questItems.includes(data.id))return;
 save.story.questItems.push(data.id);item.group.visible=false;persist();
 const count=getQuestCollectedCount(data.questId),total=getQuestItems(data.questId).length;
 if(count>=total){
  state.step=2;save.story.quests[data.questId]=state;persist();
  showToast('AUFGABE AKTUALISIERT · ZURÜCK ZU '+QUEST_META[data.questId].giver.toUpperCase());
 }else showToast('GEFUNDEN · '+data.label+' · '+count+' / '+total);
 refreshQuestWorld();renderWorldMap();
}
function updateQuestWorld(dt){
 nearbyQuestGiver=null;let nearest=Infinity;
 for(const resident of cityWorld.questGivers||[]){
  if(!resident.group.visible)continue;
  resident.doorRing.rotation.z+=dt*.42;
  if(resident.outerRing){resident.outerRing.rotation.z-=dt*.24;const pulse=1+Math.sin(clock.elapsedTime*2.15)*.045;resident.outerRing.scale.setScalar(pulse);}
  const distance=Math.hypot(player.position.x-resident.interactionX,player.position.z-resident.interactionZ);
  if(distance<nearest){nearest=distance;nearbyQuestGiver=resident}
 }
 if(nearbyQuestGiver&&nearest<12){
  $('questPrompt').style.display='flex';
  $('questPromptName').textContent=nearbyQuestGiver.data.name;
  $('questPromptRole').textContent=nearbyQuestGiver.data.role+' · '+nearbyQuestGiver.data.home;
  $('questInteractBtn').textContent=getQuestState(nearbyQuestGiver.data.questId).status==='complete'?'REDEN':'SPRECHEN / AUFTRAG';
 }else{
  nearbyQuestGiver=null;$('questPrompt').style.display='none';
 }
 for(const item of cityWorld.questItems||[]){
  if(!item.group.visible)continue;
  item.ring.rotation.z+=dt*.9;item.gem.rotation.y+=dt*1.6;
  const entryX=Number.isFinite(item.data.entryX)?item.data.entryX:item.data.x;
  const entryZ=Number.isFinite(item.data.entryZ)?item.data.entryZ:item.data.z;
  if(Math.hypot(player.position.x-entryX,player.position.z-entryZ)<3.65)collectQuestItem(item);
 }
}
function openQuestJournal(){
 const rows=Object.entries(QUEST_META).map(([id,meta])=>meta.name+' · '+getQuestStatusLabel(id)+'\n'+getQuestTaskText(id));
 showQuestDialogue({data:{name:'Dein Auftragsbuch',role:'NEONSTADT · DEINE GESCHICHTEN',home:'Respekt '+(save.story.respect||0)}},rows.join('\n\n'),[closeQuestAction()]);
}

function launchDiscoveredRace(chapterId,hotspotId){
 const hotspot=cityWorld.hotspots.find(spot=>spot.data.id===hotspotId);
 if(hotspot?.data.raceMode){if(isHotspotUnlocked(hotspot.data))startEventRace(hotspot.data);return}
 if(!save.story.path)save.story.path=storyData.paths[0]?.id||'simple';
 persist();startStoryRace(chapterId);
}
function getNavigationWaypoints(hotspotId){
 const target=cityWorld.hotspots.find(spot=>spot.data.id===hotspotId)?.data;
 if(!target)return [];
 const spacing=WORLD_CONFIG.roadSpacing;
 const roadX=Math.round(player.position.x/spacing)*spacing;
 const roadZ=Math.round(player.position.z/spacing)*spacing;
 const xAlignment=Math.abs(player.position.x-roadX);
 const zAlignment=Math.abs(player.position.z-roadZ);
 const points=xAlignment<=zAlignment
  ?[{x:roadX,z:player.position.z},{x:roadX,z:target.z},{x:target.x,z:target.z}]
  :[{x:player.position.x,z:roadZ},{x:target.x,z:roadZ},{x:target.x,z:target.z}];
 const clean=[];
 for(const point of points){
  const last=clean[clean.length-1];
  if(!last||Math.hypot(point.x-last.x,point.z-last.z)>2)clean.push(point);
 }
 return clean;
}
function updateNavigationGuide(){
 const panel=$('navigationGuide');
 if(!panel)return;
 const target=cityWorld.hotspots.find(spot=>spot.data.id===navigationTargetId);
 if(!target){panel.style.display='none';return}
 const points=getNavigationWaypoints(navigationTargetId);
 let next=points[0];
 while(points.length>1&&next&&Math.hypot(next.x-player.position.x,next.z-player.position.z)<5){points.shift();next=points[0]}
 if(!next){panel.style.display='none';return}
 let distance=0,px=player.position.x,pz=player.position.z;
 for(const point of points){distance+=Math.hypot(point.x-px,point.z-pz);px=point.x;pz=point.z}
 const dx=next.x-player.position.x,dz=next.z-player.position.z;
 const bearing=Math.atan2(dx,-dz),relative=bearing-openWorldHeading;
 $('navigationArrow').style.transform='rotate('+relative+'rad)';
 $('navigationTitle').textContent=target.data.title;
 $('navigationDistance').textContent=Math.round(distance)+' m bis zum Renn-Hotspot';
 panel.style.display='flex';
}
function startNavigation(hotspotId){
 const hotspot=cityWorld.hotspots.find(spot=>spot.data.id===hotspotId);
 if(!hotspot)return;
 if(!save.story.discoveredHotspots.includes(hotspotId))discoverHotspot(hotspot);
 startOpenWorld();navigationTargetId=hotspotId;updateNavigationGuide();
 showToast('NAVIGATION AKTIV · '+hotspot.data.title.toUpperCase());
}
function cancelNavigation(){
 navigationTargetId=null;updateNavigationGuide();renderWorldMap();showToast('NAVIGATION BEENDET');
}
function stepOpenWorldSpeed(current,throttle,reverseInput,dt,maxForward,forwardAcceleration){
 if(reverseInput)return current>0?Math.max(0,current-28*dt):Math.max(-8.5,current-8.5*dt);
 if(throttle>0)return current<0?Math.min(0,current+24*dt):Math.min(maxForward,current+forwardAcceleration*dt);
 if(current>0)return Math.max(0,current-1.55*dt);
 if(current<0)return Math.min(0,current+1.55*dt);
 return 0;
}
function resolveOpenWorldMotion(x,z,dx,dz,colliders,bounds){
 const stepCount=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.35));
 const stepX=dx/stepCount,stepZ=dz/stepCount,margin=.35;
 const clear=(px,pz)=>Math.hypot(px,pz)<bounds-4&&!colliders.some(b=>Math.abs(px-b.x)<b.halfWidth+margin&&Math.abs(pz-b.z)<b.halfDepth+margin);
 let blockedX=false,blockedZ=false;
 for(let i=0;i<stepCount;i++){
  const nextX=x+stepX,nextZ=z+stepZ;
  if(clear(nextX,nextZ)){x=nextX;z=nextZ;continue}
  const canX=clear(nextX,z),canZ=clear(x,nextZ);
  let movedX=false,movedZ=false;
  if(Math.abs(stepX)>=Math.abs(stepZ)){
   if(canX){x=nextX;movedX=true}
   if(clear(x,nextZ)){z=nextZ;movedZ=true}
   if(!movedX&&clear(nextX,z)){x=nextX;movedX=true}
  }else{
   if(canZ){z=nextZ;movedZ=true}
   if(clear(nextX,z)){x=nextX;movedX=true}
   if(!movedZ&&clear(x,nextZ)){z=nextZ;movedZ=true}
  }
  if(!movedX)blockedX=true;
  if(!movedZ)blockedZ=true;
 }
 return {x,z,blockedX,blockedZ};
}
function enterGarage(garage){
 if(!garage||gameMode!=='openworld'||isInGarage)return;
 if((garage.data.unlockWins||0)>getOpenWorldWins()){showToast('GARAGE GESPERRT · '+garage.data.unlockWins+' RENNSIEGE ERFORDERLICH');return;}
 activeGarage=garage;isInGarage=true;
 garageReturnPosition={x:garage.exitX,z:garage.exitZ,heading:garage.exitHeading};
 player.position.set(garage.entryX,0,garage.entryZ);openWorldHeading=garage.heading;openWorldSpeed=0;speed=0;
 openWorldTouch=null;openWorldKeys.clear();player.visible=true;player.rotation.set(0,-openWorldHeading,0);
 camera.position.set(player.position.x-Math.sin(openWorldHeading)*4.8,3.8,player.position.z+Math.cos(openWorldHeading)*4.8);
 camera.lookAt(player.position.x+Math.sin(openWorldHeading)*3.2,1.35,player.position.z-Math.cos(openWorldHeading)*3.2);
 nearbyGarage=null;nearbyChargeStation=cityWorld.chargingStations.find(station=>station.data.id===garage.data.id)||null;
 $('garagePrompt').style.display='none';$('hotspotPrompt').style.display='none';$('questPrompt').style.display='none';$('garagePanel').style.display='flex';
 $('garageTitle').textContent=garage.data.name||'NEON GARAGE';$('garageSubtitle').textContent='Scooter-Service · Kostenlose Akku-Vollladung';
 $('garageChargeBtn').textContent=openWorldBatteryCharge>=99?'AKKU IST VOLL':'AKKU VOLL LADEN';
 updateWorldProgressHud();showToast((garage.data.name||'GARAGE')+' · WILLKOMMEN');
}
function chargeBatteryInGarage(){
 if(!isInGarage||!activeGarage)return;
 const alreadyFull=openWorldBatteryCharge>=99;openWorldBatteryCharge=100;updateWorldProgressHud();
 $('garageChargeBtn').textContent='AKKU IST VOLL';$('garageSubtitle').textContent='Akku vollständig geladen · Gute Fahrt!';
 showToast(alreadyFull?'AKKU BEREITS VOLL':'AKKU VOLL AUFGELADEN · 100%');
}
function leaveGarage(){
 if(!isInGarage||!activeGarage)return;
 const exit=garageReturnPosition||{x:activeGarage.exitX,z:activeGarage.exitZ,heading:activeGarage.exitHeading};
 player.position.set(exit.x,0,exit.z);openWorldHeading=exit.heading;openWorldSpeed=0;speed=0;player.rotation.set(0,-openWorldHeading,0);
 isInGarage=false;activeGarage=null;garageReturnPosition=null;nearbyChargeStation=null;$('garagePanel').style.display='none';
 updateWorldProgressHud();showToast('ZURÜCK IN NEONSTADT');
}
function openMainMenuFromWorld(){
 if(gameMode!=='openworld')return;
 if(isInGarage&&activeGarage){
  const exit=garageReturnPosition||{x:activeGarage.exitX,z:activeGarage.exitZ,heading:activeGarage.exitHeading};
  player.position.set(exit.x,0,exit.z);openWorldHeading=exit.heading;isInGarage=false;activeGarage=null;garageReturnPosition=null;
 }else returnWorldPosition={x:player.position.x,z:player.position.z,heading:openWorldHeading};
 if(!returnWorldPosition)returnWorldPosition={x:player.position.x,z:player.position.z,heading:openWorldHeading};
 fromOpenWorld=true;openWorldSpeed=0;speed=0;paused=true;openWorldTouch=null;openWorldKeys.clear();
 $('garagePanel').style.display='none';$('garagePrompt').style.display='none';$('hotspotPrompt').style.display='none';$('questPrompt').style.display='none';$('venuePanel').style.display='none';$('venuePrompt').style.display='none';activeVenue=null;
 $('startBtn').textContent='STADT FORTSETZEN';$('menu').classList.add('show');
}
function updateOpenWorld(dt){
 if(isInGarage){
  openWorldSpeed=0;speed=0;player.position.y=0;player.rotation.y=-openWorldHeading;
  camera.position.x=THREE.MathUtils.lerp(camera.position.x,player.position.x-Math.sin(openWorldHeading)*4.8,1-Math.exp(-dt*8));
  camera.position.z=THREE.MathUtils.lerp(camera.position.z,player.position.z+Math.cos(openWorldHeading)*4.8,1-Math.exp(-dt*8));
  camera.position.y=THREE.MathUtils.lerp(camera.position.y,3.8,1-Math.exp(-dt*8));
  camera.lookAt(player.position.x+Math.sin(openWorldHeading)*3.2,1.35,player.position.z-Math.cos(openWorldHeading)*3.2);
  for(const station of cityWorld.chargingStations||[])station.ring.rotation.z+=dt*.32;
  return;
 }
 const keyLeft=openWorldKeys.has('ArrowLeft')||openWorldKeys.has('KeyA');
 const keyRight=openWorldKeys.has('ArrowRight')||openWorldKeys.has('KeyD');
 const keyForward=openWorldKeys.has('ArrowUp')||openWorldKeys.has('KeyW');
 const keyBack=openWorldKeys.has('ArrowDown')||openWorldKeys.has('KeyS');
 const steerTarget=openWorldTouch?openWorldTouch.steer:(keyLeft?-1:keyRight?1:0);
 const reverseInput=openWorldTouch?openWorldTouch.reverse>0:keyBack;
 const throttle=openWorldStolenTimer>0?0:(openWorldTouch?openWorldTouch.throttle:(keyForward?1:0));
 const speedBeforeInput=openWorldSpeed;
 openWorldBrake=reverseInput&&openWorldSpeed>0?1:0;
 const batteryFactor=openWorldBatteryCharge<=0?.16:openWorldBatteryCharge<8?.28:openWorldBatteryCharge<20?.62:openWorldBatteryCharge<35?.82:1;
 const maxForward=((boostTime>0?42:24)+getSpeedUpgrade())*batteryFactor;
 openWorldSpeed=stepOpenWorldSpeed(openWorldSpeed,throttle,reverseInput,dt,Math.max(3.8,maxForward),boostTime>0?22:12.5);
 if(reverseInput&&speedBeforeInput>Math.abs(openWorldSpeed))openWorldBatteryCharge=Math.min(100,openWorldBatteryCharge+(speedBeforeInput-Math.abs(openWorldSpeed))*.11);
 if(openWorldTheftTimer>0){
  openWorldTheftTimer=Math.max(0,openWorldTheftTimer-dt);
  if(Math.abs(openWorldSpeed)>16){openWorldTheftTimer=0;showToast('🛵 SCOOTER VERTEIDIGT! Der Dieb gibt auf.');}
  else if(openWorldTheftTimer<=0){
   openWorldStolenTimer=3.2;openWorldSpeed=0;player.visible=false;
   const fee=Math.min(save.gameCoins,250);save.gameCoins-=fee;
   if(fee===0){const available=Math.floor((save.unbankedPfandCents||0)/25),lost=Math.min(available,3);save.unbankedPfandCents-=lost*25;}
   persist();updateHUD();showToast('🚨 SCOOTER GEKLAUT! Rückholung läuft – kurz warten.');
  }
 }
 if(openWorldStolenTimer>0){openWorldStolenTimer=Math.max(0,openWorldStolenTimer-dt);openWorldSpeed=0;if(openWorldStolenTimer===0){player.visible=true;showToast('🛴 Scooter zurück! Pass besser auf.');}}
 openWorldSteer=THREE.MathUtils.lerp(openWorldSteer,steerTarget,1-Math.exp(-dt*(Math.abs(steerTarget)>.02?24:16)));
 const turnRate=.24+Math.min(Math.abs(openWorldSpeed),32)*.075;
 const travelDirection=openWorldSpeed<-.15||(Math.abs(openWorldSpeed)<=.15&&reverseInput)?-1:1;
 openWorldHeading+=openWorldSteer*dt*turnRate*travelDirection;
 const distance=openWorldSpeed*dt;
 const dx=Math.sin(openWorldHeading)*distance;
 const dz=-Math.cos(openWorldHeading)*distance;
 const moved=resolveOpenWorldMotion(player.position.x,player.position.z,dx,dz,cityWorld.colliders,getWorldReachRadius());
 player.position.x=moved.x;player.position.z=moved.z;
 if(moved.blockedX||moved.blockedZ)openWorldSpeed*=((moved.blockedX&&moved.blockedZ)?0.78:0.96);
 const travelled=Math.abs(distance);
 if(travelled>0&&openWorldBatteryCharge>0){
  const load=throttle>0?1.12:reverseInput?1.08:.88;
  openWorldBatteryCharge=Math.max(0,openWorldBatteryCharge-travelled*load*100/getOpenWorldBatteryRange());
 }
 scoreDistance+=travelled;
 nearbyChargeStation=(cityWorld.chargingStations||[]).find(station=>(station.data.unlockWins||0)<=getOpenWorldWins()&&Math.hypot(player.position.x-station.data.x,player.position.z-station.data.z)<8)||null;
 if(nearbyChargeStation&&throttle<=0&&!reverseInput){
  openWorldSpeed=Math.sign(openWorldSpeed)*Math.max(0,Math.abs(openWorldSpeed)-10*dt);
  if(Math.abs(openWorldSpeed)<1.2){
   openWorldSpeed=0;
   openWorldBatteryCharge=Math.min(100,openWorldBatteryCharge+(nearbyChargeStation.data.chargeRate||16)*dt);
  }
 }
 speed=openWorldSpeed;
 const speedFactor=THREE.MathUtils.clamp(Math.abs(openWorldSpeed)/24,0,1.25);
 const lean=openWorldSteer*travelDirection*(.045+speedFactor*.19);
 player.rotation.y=-openWorldHeading;
 player.rotation.z=THREE.MathUtils.lerp(player.rotation.z,-lean,1-Math.exp(-dt*19));
 if(openWorldAirTime<=0){player.rotation.x=THREE.MathUtils.lerp(player.rotation.x,openWorldBrake>0?-.045:throttle>.5?.018:0,1-Math.exp(-dt*5));rider.rotation.x=THREE.MathUtils.lerp(rider.rotation.x,openWorldBrake*.045,1-Math.exp(-dt*6));}
 rider.rotation.z=THREE.MathUtils.lerp(rider.rotation.z,-openWorldSteer*travelDirection*(.025+speedFactor*.15),1-Math.exp(-dt*17));
 updateOpenWorldStunts(dt);
 if(openWorldAirTime>0)openWorldAirTime=Math.max(0,openWorldAirTime-dt);
 const airProgress=openWorldAirDuration>0?1-openWorldAirTime/openWorldAirDuration:1;
 const airHeight=openWorldAirTime>0?Math.sin(airProgress*Math.PI)*1.65:0;
 player.position.y=airHeight+Math.sin(clock.elapsedTime*7)*.018*(openWorldSpeed/24);
 if(openWorldAirTime>0){player.rotation.x=airProgress*Math.PI*2;rider.rotation.x=player.rotation.x*.72;}
 for(const wheel of playerWheels)wheel.rotation.x-=distance/.32;
 playerParts.brakeLampMat.emissiveIntensity=openWorldBrake>0?.2+openWorldBrake*2.2:.42;
 playerParts.brakeLight.intensity=openWorldBrake>0?3.4:.35;
 const cameraEase=1-Math.exp(-dt*8.5);
 camera.position.x=THREE.MathUtils.lerp(camera.position.x,player.position.x-Math.sin(openWorldHeading)*8.2+openWorldSteer*Math.abs(openWorldSpeed)*.10,cameraEase);
 camera.position.z=THREE.MathUtils.lerp(camera.position.z,player.position.z+Math.cos(openWorldHeading)*8.2,cameraEase);
 camera.position.y=THREE.MathUtils.lerp(camera.position.y,4.9,cameraEase);
 camera.lookAt(player.position.x+Math.sin(openWorldHeading)*4.8,1.35,player.position.z-Math.cos(openWorldHeading)*4.8);
 for(const spot of cityWorld.hotspots){
  spot.ring.rotation.z+=dt*.42;
  spot.beacon.material.opacity=.78+Math.sin(clock.elapsedTime*2.7+spot.data.chapter)*.16;
  const beaconScale=1+Math.sin(clock.elapsedTime*2.7+spot.data.chapter)*.08;spot.beacon.scale.setScalar(beaconScale);
  spot.beam.material.opacity=.12+Math.sin(clock.elapsedTime*2+spot.data.chapter)*.045;
 }
 for(const site of cityWorld.explorationSites||[]){
  if(!save.story.discoveredSites.includes(site.data.id)&&Math.hypot(player.position.x-site.data.x,player.position.z-site.data.z)<(site.data.radius||10))discoverExplorationSite(site);
 }
 for(const station of cityWorld.chargingStations||[])station.ring.rotation.z+=dt*.32;
 for(const garage of cityWorld.garageAccesses||[]){garage.ring.rotation.z+=dt*.42;garage.beacon.material.opacity=.13+Math.sin(clock.elapsedTime*2.7)*.045;}
 for(const pickup of cityWorldPickups){
  if(!pickup.visible&&clock.elapsedTime>=pickup.userData.respawnAt){
   const candidates=pickup.userData.type==='energy'?ENERGY_CAN_LOCATIONS:WORLD_CONFIG.pickups.filter(spec=>spec.type===pickup.userData.type);
   const spec=candidates[Math.floor(Math.random()*candidates.length)]||WORLD_CONFIG.pickups[0];
   pickup.position.set(spec.x,.75,spec.z);pickup.visible=true;
  }
  if(!pickup.visible)continue;
  pickup.rotation.y+=dt*2.2;pickup.position.y=.75+Math.sin(clock.elapsedTime*3+pickup.userData.spawnIndex)*.10;
  if(Math.hypot(player.position.x-pickup.position.x,player.position.z-pickup.position.z)<2.15){
   if(pickup.userData.type==='energy'){
    activateEnergyBoost();
   }else{addGameCoins(25);showToast('♻ +0,25 € PFAND · ERST NACH RENN-SIEG GESICHERT');}
   pickup.visible=false;pickup.userData.respawnAt=clock.elapsedTime+18;
  }
 }
 nearbyHotspot=null;let nearest=Infinity;
 for(const hotspot of cityWorld.hotspots){
  const distanceToSpot=Math.hypot(player.position.x-hotspot.data.x,player.position.z-hotspot.data.z);
  if(distanceToSpot<nearest){nearest=distanceToSpot;nearbyHotspot=hotspot}
 }
 if(nearbyHotspot&&nearest<28)discoverHotspot(nearbyHotspot);
 if(navigationTargetId&&nearbyHotspot?.data?.id===navigationTargetId&&nearest<9){showToast('RENN-HOTSPOT ERREICHT');navigationTargetId=null;}
 updateNavigationGuide();updateOpenWorldEncounters(dt);updateQuestWorld(dt);
 nearbyGarage=null;let nearestGarage=Infinity;
 for(const garage of cityWorld.garageAccesses||[]){const distance=Math.hypot(player.position.x-garage.accessX,player.position.z-garage.accessZ);if(distance<nearestGarage){nearestGarage=distance;nearbyGarage=garage;}}
 const atGarage=!!nearbyGarage&&nearestGarage<13;
 if(atGarage){
  $('garagePrompt').style.display='flex';
  const unlocked=(nearbyGarage.data.unlockWins||0)<=getOpenWorldWins();
  $('garageTitlePrompt').textContent=nearbyGarage.data.name||'GARAGE';
  $('garageSubtitlePrompt').textContent=unlocked?'Scooter-Service und Akku laden':'Freischaltung nach '+nearbyGarage.data.unlockWins+' Rennsiegen';
  $('garageEnterBtn').disabled=!unlocked;$('garageEnterBtn').textContent=unlocked?'GARAGE BETRETEN':'GESPERRT';
 }else $('garagePrompt').style.display='none';
 nearbyVenue=null;let nearestVenue=Infinity;
 for(const venue of cityWorld.venues||[]){const distance=Math.hypot(player.position.x-venue.accessX,player.position.z-venue.accessZ);if(distance<nearestVenue){nearestVenue=distance;nearbyVenue=venue;}}
 const atVenue=!!nearbyVenue&&nearestVenue<12;
 if(!atVenue)nearbyVenue=null;
 if(atVenue&&!atGarage&&!nearbyQuestGiver){
  $('venuePrompt').style.display='flex';
  $('venuePromptTitle').textContent=nearbyVenue.data.name;
  $('venuePromptSub').textContent=nearbyVenue.data.type==='fake-hasch-shop'?'Achtung: Hier verlierst du nur Spielgeld.':nearbyVenue.data.type==='burger-shop'?'Burger mit kurzem Turbo-Bonus':nearbyVenue.data.type==='scooter-shop'?'Scooter, Motoren und Tuningteile':'Kleidung, Helme und Fundstücke';
  $('venueOpenBtn').textContent='GESCHÄFT ÖFFNEN';
 }else $('venuePrompt').style.display='none';
 if(!nearbyQuestGiver&&!atGarage&&!atVenue&&nearbyHotspot&&nearest<14){
  $('hotspotPrompt').style.display='flex';
  const unlocked=isHotspotUnlocked(nearbyHotspot.data);
  $('hotspotTitle').textContent=nearbyHotspot.data.title+' · '+nearbyHotspot.data.district;
  $('hotspotSubtitle').textContent=unlocked?nearbyHotspot.data.subtitle:nearbyHotspot.data.winsRequired>getOpenWorldWins()?'Benötigt '+nearbyHotspot.data.winsRequired+' Rennsiege':'Schließe zuerst Kapitel '+Math.max(1,(nearbyHotspot.data.chapter||1)-1)+' ab.';
  $('hotspotStartBtn').disabled=!unlocked;
  $('hotspotStartBtn').textContent=unlocked?'RENNEN STARTEN':'GESPERRT';
 }else $('hotspotPrompt').style.display='none';
 worldHudTimer-=dt;if(worldHudTimer<=0){updateWorldProgressHud();worldHudTimer=.16;}
 worldMapTimer-=dt;if(worldMapTimer<=0){renderWorldMap();worldMapTimer=.22}
}
function startOpenWorld(){
 const resume=fromOpenWorld?returnWorldPosition:null;
 activeEventRace=null;navigationTargetId=null;
 if(!save.story.path)save.story.path=storyData.paths[0]?.id||'simple';
 persist();gameMode='openworld';activeChapter=null;fromOpenWorld=false;clearRaceBots();
 $('raceHud').style.display='none';resetRun();
 setRunnerRoadVisible(false);cityWorld.group.visible=true;setupCityPickups();
 const spawn=WORLD_CONFIG.spawn||{x:0,z:100,heading:0};
 player.position.set(resume?.x??spawn.x??0,0,resume?.z??spawn.z??100);openWorldHeading=Number(resume?.heading??spawn.heading)||0;openWorldSpeed=0;
 if(!resume)openWorldBatteryCharge=100;nearbyChargeStation=null;nearbyGarage=null;activeGarage=null;isInGarage=false;garageReturnPosition=null;openWorldSteer=0;openWorldBrake=0;openWorldTouch=null;openWorldKeys.clear();
 returnWorldPosition=null;$('garagePanel').style.display='none';$('garagePrompt').style.display='none';$('venuePanel').style.display='none';$('venuePrompt').style.display='none';activeVenue=null;$('startBtn').textContent='NEONSTADT · OPEN WORLD ERKUNDEN';
 player.rotation.y=-openWorldHeading;player.rotation.z=0;
 $('worldMap').style.display='block';$('hotspotPrompt').style.display='none';$('garagePrompt').style.display='none';$('worldStatus').style.display='flex';$('questTracker').style.display='block';$('questPrompt').style.display='none';
 refreshQuestWorld();renderQuestTracker();
 $('gestureHint').textContent='ZIEHEN · LINKS/RECHTS LENKEN · HOCH = VORWÄRTS · RUNTER = BREMSEN / RÜCKWÄRTS';
 updateWorldProgressHud();updateOpenWorld(0);showToast('NEONSTADT · ERKUNDE, GEWINNE UND ERWEITERE DIE KARTE');
}
function spawnRow(){
 const hazardLane=Math.floor(Math.random()*3);
 const types=['jump','slide','block'];const htype=types[Math.floor(Math.random()*types.length)];
 spawnHazard(hazardLane,htype,-105);
 for(let lane=0;lane<3;lane++){
  if(lane===hazardLane)continue;
  const energyLane=Math.random()<.18?[0,1,2].filter(candidate=>candidate!==hazardLane)[Math.floor(Math.random()*2)]:-1;
  const type=lane===energyLane?'energy':(Math.random()<.54?'bottle':'can');
  spawnPickup(lane,type,-105-Math.random()*2);
  if(Math.random()<.16)spawnPickup(lane,'sandwich',-113-Math.random()*3);
 }
}
let running=false,paused=false,gameTime=0,spawnTimer=.6,pedestrianTimer=3.8,scoreDistance=0,runEarnedCoins=0,speed=22,lane=1,laneCooldown=0,jumpTime=0,slideTime=0,lives=3,hitCooldown=0,toastTimer=0,marketReturn='menu',boostTime=0,activeTrick=null,trickElapsed=0,lastVerticalGestureDirection=null,lastVerticalGestureAt=0;
const clock=new THREE.Clock();
function showToast(message){
 $('toast').textContent=message;$('toast').style.display='block';toastTimer=1.15;
}
function formatGameCoins(cents){return new Intl.NumberFormat('de-AT',{style:'currency',currency:'EUR'}).format(Math.max(0,Math.floor(Number(cents)||0))/100)}
function updateHUD(){
 $('speed').textContent=Math.round(speed*3.6)+'';
 $('distance').textContent=Math.floor(scoreDistance)+' m';
 $('points').textContent=formatGameCoins(save.gameCoins);
 $('menuPoints').textContent=formatGameCoins(save.gameCoins);
 if($('pendingPfand'))$('pendingPfand').textContent=formatGameCoins(save.unbankedPfandCents)+' ungesichert';
 $('lives').textContent='♥ '.repeat(Math.max(0,lives)).trim()||'0';
 updateRaceHUD();
}
function addGameCoins(coins){
 const amount=Math.max(0,Math.floor(Number(coins)||0));if(!amount)return;
 save.unbankedPfandCents=Math.max(0,Math.floor(Number(save.unbankedPfandCents)||0))+amount;
 persist();updateHUD();
}
function bankPendingPfand(){
 const amount=Math.max(0,Math.floor(Number(save.unbankedPfandCents)||0));
 if(amount>0){save.unbankedPfandCents=0;save.gameCoins+=amount;runEarnedCoins+=amount;persist();updateHUD();}
 return amount;
}
function startStoryRace(chapterId){
 activeEventRace=null;
 const chapter=chapters.find(c=>c.id===chapterId);
 if(!chapter||chapter.id>save.story.unlockedChapter||!save.story.path)return;
 fromOpenWorld=gameMode==='openworld'||fromOpenWorld;
 if(gameMode==='openworld')returnWorldPosition={x:player.position.x,z:player.position.z,heading:openWorldHeading};
 cityWorld.group.visible=false;setRunnerRoadVisible(true);
 $('worldMap').style.display='none';$('worldStatus').style.display='none';$('questTracker').style.display='none';$('questPrompt').style.display='none';$('hotspotPrompt').style.display='none';$('garagePrompt').style.display='none';$('garagePanel').style.display='none';$('venuePrompt').style.display='none';$('venuePanel').style.display='none';activeVenue=null;openWorldTouch=null;openWorldKeys.clear();
 gameMode='story';activeChapter=getStoryChapter(chapter);setupRaceBots(activeChapter);resetRun();
 $('raceHud').style.display='block';$('raceLabel').textContent='KAPITEL '+chapter.id+' · '+activeChapter.title;
 updateRaceHUD();
}
function startEventRace(event){
 if(!event||!isHotspotUnlocked(event))return;
 fromOpenWorld=gameMode==='openworld'||fromOpenWorld||save.story.discoveredHotspots.includes(event.id);
 if(gameMode==='openworld')returnWorldPosition={x:player.position.x,z:player.position.z,heading:openWorldHeading};
 cityWorld.group.visible=false;setRunnerRoadVisible(true);
 $('worldMap').style.display='none';$('worldStatus').style.display='none';$('questTracker').style.display='none';$('questPrompt').style.display='none';$('hotspotPrompt').style.display='none';$('garagePrompt').style.display='none';$('garagePanel').style.display='none';$('venuePrompt').style.display='none';$('venuePanel').style.display='none';activeVenue=null;openWorldTouch=null;openWorldKeys.clear();
 gameMode='event';activeChapter=null;activeEventRace={...event,bots:event.bots||[]};
 setupRaceBots(activeEventRace);resetRun();
 $('raceHud').style.display='block';
 $('raceLabel').textContent=(event.type||event.raceMode.toUpperCase())+' · '+event.title;
 $('raceLeader').textContent=event.description||event.subtitle||'Erreiche dein persönliches Rennziel';
 updateRaceHUD();showToast('EVENT START · '+event.raceMode.toUpperCase());
}
function startFreeRun(){
 fromOpenWorld=false;gameMode='free';activeChapter=null;activeEventRace=null;clearRaceBots();cityWorld.group.visible=false;setRunnerRoadVisible(true);
 $('worldMap').style.display='none';$('worldStatus').style.display='none';$('questTracker').style.display='none';$('questPrompt').style.display='none';$('hotspotPrompt').style.display='none';$('garagePrompt').style.display='none';$('garagePanel').style.display='none';$('venuePrompt').style.display='none';$('venuePanel').style.display='none';activeVenue=null;$('raceHud').style.display='none';resetRun();
}
function resetRun(){
 for(const o of objects)scene.remove(o);objects.length=0;clearSmashEffects();
 runTrickScore=0;
 running=true;paused=false;gameTime=0;spawnTimer=.5;pedestrianTimer=gameMode==='story'?13.5-(activeChapter?.difficulty||0)*5:3.8;scoreDistance=0;runEarnedCoins=0;speed=22+getSpeedUpgrade();lane=1;laneCooldown=0;jumpTime=0;slideTime=0;boostTime=0;activeTrick=null;trickElapsed=0;lastVerticalGestureDirection=null;lastVerticalGestureAt=0;lives=3+getExtraLives()+(gameMode==='story'&&activeChapter?.id===1?2:0);hitCooldown=0;openWorldBrake=0;openWorldAirTime=0;openWorldAirDuration=0;openWorldTheftTimer=0;openWorldStolenTimer=0;player.visible=true;
 boostHalo.visible=false;boostGlow.intensity=0;
 player.position.set(0,0,playerZ);player.rotation.y=0;player.rotation.z=0;player.rotation.x=0;openWorldSteer=0;openWorldBrake=0;
 camera.position.set(0,4.35,innerWidth<innerHeight?10.7:9.6);camera.lookAt(0,1.65,-4.8);
 rider.position.y=.8;rider.rotation.x=0;rider.rotation.z=0;applyCosmetics();
 $('menu').classList.remove('show');$('story').classList.remove('show');$('gameover').classList.remove('show');$('market').classList.remove('show');
 $('gestureHint').textContent=gameMode==='openworld'?'HALTEN & ZIEHEN · LINKS/RECHTS LENKEN · HOCH = VORWÄRTS · RUNTER = BREMSEN / RÜCKWÄRTS':'← / → SPURWECHSEL · ↑ SPRINGEN / DOPPEL = BACKFLIP · ↓ DUCKEN / DOPPEL = DREHUNG';
 $('gestureHint').style.display='block';updateHUD();showToast(gameMode==='story'?'KAPITEL '+activeChapter.id+' · ÜBERHOL DIE RIVALEN!':'LOS GEHT’S · SAMMLE SPIELGELD!');
}
function finishRun(reason='failed'){
 if(!running)return;
 running=false;paused=false;$('gestureHint').style.display='none';
 save.best=Math.max(save.best,Math.floor(scoreDistance));
 let resultText='Du hast die Stadt ein Stück sauberer gemacht.';
 let won=false,rank=0;
 if(gameMode==='story'&&activeChapter){
  rank=1+botRacers.filter(bot=>bot.progress>scoreDistance).length;
  won=reason==='race-end'&&rank===1;
  if(won){
   const reward=applyChapterWin(save,activeChapter);runEarnedCoins+=reward;
   const securedPfand=bankPendingPfand();
   resultText='Kapitel '+activeChapter.id+' geschafft! '+activeChapter.story+' Dein Sieg bringt '+formatGameCoins(reward)+' Preisgeld.'+(securedPfand>0?' Das zuvor gesammelte Pfand von '+formatGameCoins(securedPfand)+' ist jetzt sicher gutgeschrieben.':'');
  }else if(reason==='race-end')resultText='Platz '+rank+'. Die Rivalen waren diesmal schneller. Rüste deinen Scooter gezielt auf und versuche es erneut.';
  else resultText='Das Rennen ist noch nicht gewonnen. Du kannst dein Setup im Sozialmarkt verbessern und erneut antreten.';
  $('resultHeading').textContent=won?'KAPITEL GESCHAFFT':reason==='race-end'?'KNAPP VERPASST':'RENNEN BEENDET';
  $('finalDistance').textContent=Math.floor(scoreDistance)+' m · '+rank+'. PLATZ';
  $('nextChapterBtn').style.display=won&&activeChapter.id<5?'inline-flex':'none';
  $('nextChapterBtn').textContent=activeChapter.id<5?'KAPITEL '+(activeChapter.id+1)+' STARTEN':'STORY ABSCHLIESSEN';
  $('storyMenuBtn').style.display='inline-flex';$('againBtn').textContent='RENNEN WIEDERHOLEN';
 }else if(gameMode==='event'&&activeEventRace){
  const event=activeEventRace,mode=event.raceMode;
  rank=1+botRacers.filter(bot=>bot.progress>scoreDistance).length;
  if(mode==='time-trial')won=reason==='race-end'&&gameTime<=event.targetTime;
  else if(mode==='stunt')won=reason==='race-end'&&runTrickScore>=event.targetTricks;
  else if(mode==='endurance')won=reason==='race-end'&&lives>0;
  else if(mode==='checkpoint')won=reason==='race-end'&&Math.floor(scoreDistance/(event.distance/event.checkpoints))>=event.checkpoints;
  else won=reason==='race-end'&&rank===1;
  if(won){
   save.story.openWorldWins=getOpenWorldWins()+1;save.gameCoins+=event.reward;runEarnedCoins+=event.reward;
   const secured=bankPendingPfand();
   resultText=event.title+' geschafft! '+(event.description||event.subtitle||'Du hast die Herausforderung gemeistert.')+' Preisgeld: '+formatGameCoins(event.reward)+'.';
   if(secured>0)resultText+=' Dein ungesichertes Pfand von '+formatGameCoins(secured)+' ist jetzt ebenfalls sicher.';
   resultText+=' Die Stadtgrenze ist jetzt bei '+Math.round(getWorldReachRadius()*10)+' m.';
  }else if(reason==='race-end'){
   resultText=mode==='time-trial'?'Zeitlimit verpasst. Bleib sauber in den Kurven und versuche es erneut.':mode==='stunt'?'Dir fehlen noch Trick-Punkte. Backflips und Scooter-Drehungen zählen für den Trick Jam.':'Die Herausforderung ist nicht geschafft. Rüste den Scooter auf und probiere es erneut.';
  }else resultText='Event abgebrochen. Dein Fortschritt für dieses Rennen wird nicht gewertet.';
  $('resultHeading').textContent=won?'EVENT GEWONNEN':'EVENT NICHT GESCHAFFT';
  $('finalDistance').textContent=Math.floor(scoreDistance)+' m'+(botRacers.length?' · '+rank+'. PLATZ':'');
  $('nextChapterBtn').style.display='none';$('storyMenuBtn').style.display='none';$('againBtn').textContent='EVENT WIEDERHOLEN';
 }else{
  $('resultHeading').textContent='GUTE FAHRT!';$('finalDistance').textContent=Math.floor(scoreDistance)+' m';
  $('nextChapterBtn').style.display='none';$('storyMenuBtn').style.display='none';$('againBtn').textContent='NOCH EINE RUNDE';
 }
 if(!won&&save.unbankedPfandCents>0)resultText+=' Ungesichertes Pfand: '+formatGameCoins(save.unbankedPfandCents)+' – erst ein Rennsieg zahlt es dir aus.';
 persist();renderMenuRaces();$('resultStory').textContent=resultText;
 $('earnedPoints').textContent=formatGameCoins(runEarnedCoins);$('endTotal').textContent=formatGameCoins(save.gameCoins);
 $('returnCityBtn').style.display=fromOpenWorld?'inline-flex':'none';
 $('gameover').classList.add('show');updateHUD();
}
function hitHazard(label='⚠ AUSGEBREMST'){
 if(hitCooldown>0)return;
 lives--;hitCooldown=1.55;speed=Math.max(15,speed*.62);
 showToast(label+' · NOCH '+lives+' LEBEN');
 if(lives<=0)finishRun('knocked-out');
}
function changeLane(dir){
 if(!running||paused||laneCooldown>0)return;
 lane=Math.max(0,Math.min(2,lane+dir));laneCooldown=Math.max(.045,.085-getHandlingBonus()*.35);
}
function activateEnergyBoost(){
 boostTime=Math.min(12,boostTime+6);
 hitCooldown=0;
 if(gameMode==='openworld'){
  openWorldSpeed=Math.max(openWorldSpeed,32);
  openWorldBatteryCharge=Math.min(100,openWorldBatteryCharge+18);
 }else speed=Math.max(speed,34);
 showToast('⚡ ENERGY-DOSE · BOOST & +18% AKKU!');
}
function performBackflip(){
 if(!running||paused||gameMode==='openworld')return;
 activeTrick='backflip';trickElapsed=0;jumpTime=0;slideTime=0;
 if(activeEventRace?.raceMode==='stunt'){runTrickScore+=2;updateRaceHUD();}
 showToast('↻ BACKFLIP!');
}
function performScooterSpin(){
 if(!running||paused||gameMode==='openworld')return;
 activeTrick='spin';trickElapsed=0;jumpTime=0;slideTime=0;
 if(activeEventRace?.raceMode==='stunt'){runTrickScore+=1;updateRaceHUD();}
 showToast('⟳ SCOOTER-DREHUNG!');
}
function registerVerticalGesture(direction){
 const now=Date.now();
 if(lastVerticalGestureDirection===direction&&now-lastVerticalGestureAt<=650){
  lastVerticalGestureDirection=null;lastVerticalGestureAt=0;
  if(direction==='up')performBackflip();else performScooterSpin();
  return;
 }
 lastVerticalGestureDirection=direction;lastVerticalGestureAt=now;
 if(direction==='up')beginJump();else beginSlide();
}
function updateTrickAnimation(dt){
 if(!activeTrick)return;
 trickElapsed+=dt;
 const progress=Math.min(1,trickElapsed/1.05);
 if(activeTrick==='backflip'){
  player.rotation.x=Math.PI*2*progress;
  player.position.y=Math.sin(progress*Math.PI)*1.75;
  rider.rotation.z=Math.sin(progress*Math.PI*2)*.14;
 }else{
  player.rotation.y=Math.PI*2*progress;
  player.position.y=Math.sin(progress*Math.PI)*.42;
  rider.rotation.z=Math.sin(progress*Math.PI*2)*.3;
 }
 if(progress>=1){
  activeTrick=null;trickElapsed=0;player.rotation.x=0;player.rotation.y=0;rider.rotation.z=0;player.position.y=0;
 }
}
function updateBoostVisual(dt){
 boostHalo.visible=boostTime>0;
 if(boostTime>0){boostHalo.rotation.z+=dt*4.8;boostHalo.material.opacity=.55+Math.sin(clock.elapsedTime*18)*.22;boostGlow.intensity=3.4;}
 else boostGlow.intensity=0;
}
function beginJump(){if(running&&!paused&&jumpTime<=0&&slideTime<=0)jumpTime=.78}
function beginSlide(){if(running&&!paused&&slideTime<=0&&jumpTime<=0)slideTime=.78}
function openMarket(){
 marketReturn=running?'game':($('gameover').classList.contains('show')?'gameover':$('story').classList.contains('show')?'story':'menu');
 paused=true;
 $('menu').classList.remove('show');
 $('gameover').classList.remove('show');
 $('market').classList.add('show');
 renderMarket();
}
function closeMarket(){
 activeMarketVenue=null;
 $('market').classList.remove('show');
 if(marketReturn==='game'&&running){paused=false;return}
 if(marketReturn==='gameover'){$('gameover').classList.add('show');return}
 if(marketReturn==='story'){$('story').classList.add('show');return}
 $('menu').classList.add('show');
}

function renderStory(){
 const list=$('chapterList');list.innerHTML='';
 const pathList=$('pathChoices');pathList.innerHTML='';
 const unlocked=save.story.unlockedChapter;
 const lockedPath=save.story.wonChapters.length>0||unlocked>1;
 for(const path of storyData.paths){
  const button=document.createElement('button');button.type='button';button.className='pathCard';
  if(path.id===save.story.path)button.classList.add('selected');
  button.disabled=lockedPath&&path.id!==save.story.path;
  const title=document.createElement('strong');title.textContent=path.title;
  const description=document.createElement('small');description.textContent=path.description;
  const state=document.createElement('span');state.textContent=path.id===save.story.path?'✓ DEIN WEG':'LEBENSWEG WÄHLEN';
  button.append(title,description,state);
  button.addEventListener('click',()=>{
   if(lockedPath&&path.id!==save.story.path){showToast('Dein Lebensweg ist bereits festgelegt.');return}
   save.story.path=path.id;persist();renderStory();
  });
  pathList.append(button);
 }
 for(const chapter of chapters){
  const narrative=getStoryChapter(chapter);
  const isLocked=chapter.id>unlocked||!save.story.path,won=save.story.wonChapters.includes(chapter.id);
  const button=document.createElement('button');button.type='button';button.className='chapterCard';
  if(chapter.id===selectedChapterId)button.classList.add('selected');
  if(isLocked)button.disabled=true;
  const badge=document.createElement('span');badge.className='chapterBadge';badge.textContent=isLocked?'🔒 GESPERRT':won?'✓ GESCHAFFT':'KAPITEL '+chapter.id;
  const title=document.createElement('strong');title.textContent=narrative.title;
  const place=document.createElement('small');place.textContent=narrative.place+' · '+chapter.bots.length+' '+(chapter.bots.length===1?'BOT':'BOTS');
  const summary=document.createElement('p');summary.textContent=narrative.goal;
  button.append(badge,title,place,summary);
  button.addEventListener('click',()=>{selectedChapterId=chapter.id;renderStory()});
  list.append(button);
 }
 const chapter=chapters.find(c=>c.id===selectedChapterId)||chapters[0];
 const narrative=getStoryChapter(chapter);
 $('storyTitleText').textContent=storyData.title;
 $('storyIntroText').textContent=storyData.intro;
 $('chapterStory').textContent=narrative.story;$('chapterGoal').textContent=narrative.goal;
 $('chapterStats').textContent=narrative.title+' · '+chapter.distance+' m · '+chapter.bots.length+' Rivalen · '+formatGameCoins(narrative.reward)+' Siegesprämie';
 $('chapterTip').textContent='Taktik: '+narrative.tip;
 $('chapterStartBtn').disabled=chapter.id>unlocked||!save.story.path;
 $('chapterStartBtn').textContent=!save.story.path?'ZUERST LEBENSWEG WÄHLEN':chapter.id>unlocked?'NOCH GESPERRT':'RENNEN IN KAPITEL '+chapter.id+' STARTEN';
 const selectedPath=getSelectedStoryPath();
 $('storyProgress').textContent='Freigeschaltet: '+unlocked+' / 5 Kapitel · Siege: '+save.story.wonChapters.length+' / 5 · Weg: '+(selectedPath?.title||'noch offen');
}
function openStory(){selectedChapterId=Math.min(save.story.unlockedChapter,5);$('menu').classList.remove('show');$('story').classList.add('show');renderStory()}

function renderStoryEditor(){
 const pathSelect=$('storyPathSelect'),chapterSelect=$('storyChapterSelect');
 pathSelect.innerHTML='';
 for(const path of storyData.paths){const option=document.createElement('option');option.value=path.id;option.textContent=path.title;pathSelect.append(option)}
 const activePath=storyData.paths.find(path=>path.id===pathSelect.dataset.selected)||getSelectedStoryPath()||storyData.paths[0];
 pathSelect.value=activePath.id;pathSelect.dataset.selected=activePath.id;
 chapterSelect.innerHTML='';
 for(let id=1;id<=5;id++){const option=document.createElement('option');option.value=String(id);option.textContent='Kapitel '+id;chapterSelect.append(option)}
 const chapterId=chapterSelect.dataset.selected||'1';chapterSelect.value=chapterId;chapterSelect.dataset.selected=chapterId;
 const chapter=activePath.chapters[chapterId];
 $('storyPathTitle').value=activePath.title;$('storyPathDescription').value=activePath.description;
 $('storyChapterTitle').value=chapter.title;$('storyChapterPlace').value=chapter.place;
 $('storyChapterText').value=chapter.story;$('storyChapterGoal').value=chapter.goal;$('storyChapterTip').value=chapter.tip;
 $('storyChapterReward').value=(chapter.reward/100).toFixed(2);
}
function openStoryEditor(){
 $('story').classList.remove('show');$('storyEditor').classList.add('show');
 $('storyPathSelect').dataset.selected=getSelectedStoryPath()?.id||storyData.paths[0].id;
 $('storyChapterSelect').dataset.selected=String(selectedChapterId);renderStoryEditor();
}
function closeStoryEditor(){$('storyEditor').classList.remove('show');$('story').classList.add('show');renderStory()}
function saveStoryEditorChapter(){
 const path=storyData.paths.find(item=>item.id===$('storyPathSelect').value);if(!path)return;
 const chapter=path.chapters[$('storyChapterSelect').value];if(!chapter)return;
 const reward=Number($('storyChapterReward').value);
 if(!Number.isFinite(reward)||reward<0||reward>10000){showToast('Preisgeld muss zwischen 0 und 10.000 € liegen.');return}
 path.title=$('storyPathTitle').value.trim()||path.title;path.description=$('storyPathDescription').value.trim();
 chapter.title=$('storyChapterTitle').value.trim()||chapter.title;chapter.place=$('storyChapterPlace').value.trim()||chapter.place;
 chapter.story=$('storyChapterText').value;chapter.goal=$('storyChapterGoal').value;chapter.tip=$('storyChapterTip').value;chapter.reward=Math.round(reward*100);
 try{storeStoryData();$('storyPathSelect').dataset.selected=path.id;renderStoryEditor();showToast('Kapitel gespeichert. Deine Geschichte bleibt auf diesem Gerät.')}
 catch(error){showToast('Fehler: '+error.message)}
}
function addStoryPath(){
 if(storyData.paths.length>=6){showToast('Maximal sechs Lebenswege pro Geschichte.');return}
 const source=storyData.paths.find(path=>path.id===$('storyPathSelect').value)||storyData.paths[0];
 const copy=cloneStoryData(source);copy.id='custom_'+Date.now().toString(36);copy.title='Mein eigener Lebensweg';copy.description='Schreibe hier deinen eigenen Weg.';
 storyData.paths.push(copy);
 try{storeStoryData();$('storyPathSelect').dataset.selected=copy.id;renderStoryEditor();showToast('Neuer Lebensweg angelegt.')}
 catch(error){showToast('Fehler: '+error.message)}
}
function exportStory(){
 const blob=new Blob([JSON.stringify(storyData,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);const link=document.createElement('a');
 link.href=url;link.download='underground-scooter-story.json';link.click();URL.revokeObjectURL(url);
 showToast('Geschichte exportiert.');
}
async function importStoryFile(file){
 if(!file)return;
 try{
  const imported=validateStoryData(JSON.parse(await file.text()));
  storyData=cloneStoryData(imported);localStorage.setItem(STORY_CONFIG_KEY,JSON.stringify(storyData));
  if(!storyData.paths.some(path=>path.id===save.story.path))save.story.path=null;
  persist();renderStory();$('storyPathSelect').dataset.selected=storyData.paths[0].id;
  renderStoryEditor();showToast('Geschichte importiert.');
 }catch(error){showToast('Import fehlgeschlagen: '+error.message)}
}
function resetStoryData(){
 if(!confirm('Eigene Geschichten durch die Standardgeschichte ersetzen?'))return;
 storyData=cloneStoryData(DEFAULT_STORY_DATA);localStorage.removeItem(STORY_CONFIG_KEY);
 if(!storyData.paths.some(path=>path.id===save.story.path))save.story.path=null;
 persist();$('storyPathSelect').dataset.selected=storyData.paths[0].id;
 renderStory();renderStoryEditor();showToast('Standardgeschichte wiederhergestellt.');
}
function shopItemArtwork(item){
 const accent='#'+Math.max(0,Number(item.color)||0x42eaff).toString(16).padStart(6,'0').slice(-6);
 const start='<svg viewBox="0 0 100 100" role="img" aria-label="'+String(item.name).replace(/[&<>"']/g,'')+'"><defs><linearGradient id="ia" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4fbff"/><stop offset=".45" stop-color="'+accent+'"/><stop offset="1" stop-color="#172638"/></linearGradient><linearGradient id="ig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+accent+'" stop-opacity=".9"/><stop offset="1" stop-color="'+accent+'" stop-opacity=".18"/></linearGradient></defs>';
 const art={
 helmet:'<path d="M17 56a33 33 0 0 1 66 0v8H29l-12-8Z" fill="url(#ig)" stroke="url(#ia)" stroke-width="5"/><path d="M29 56c3-17 14-27 30-27 11 0 19 5 24 15" fill="none" stroke="#f4fbff" stroke-width="4" stroke-linecap="round"/><path d="M18 64h63" stroke="#dcecf5" stroke-width="5" stroke-linecap="round"/>',
 jacket:'<path d="M35 18 18 29 9 67l17 7 8-20v29h32V54l8 20 17-7-9-38-17-11-8 9H43l-8-9Z" fill="url(#ig)" stroke="url(#ia)" stroke-width="4" stroke-linejoin="round"/><path d="M50 29v52M38 40h24" stroke="#f4fbff" stroke-width="3" opacity=".8"/>',
 pants:'<path d="M25 16h50l-5 30 8 38H55l-5-28-5 28H22l8-38-5-30Z" fill="url(#ig)" stroke="url(#ia)" stroke-width="4" stroke-linejoin="round"/><path d="M50 17v39M31 43h38" stroke="#fff" stroke-width="3" opacity=".8"/>',
 deck:'<circle cx="27" cy="68" r="10" fill="#0b1421" stroke="#dcecf5" stroke-width="4"/><circle cx="75" cy="68" r="10" fill="#0b1421" stroke="#dcecf5" stroke-width="4"/><path d="M17 54h69l-6 10H23l-6-10Z" fill="url(#ig)" stroke="url(#ia)" stroke-width="4"/><path d="M42 53V22h8v31M50 22h23" stroke="#e8f7ff" stroke-width="5" stroke-linecap="round"/>',
 scooter:'<circle cx="25" cy="72" r="12" fill="#0b1421" stroke="#dcecf5" stroke-width="4"/><circle cx="76" cy="72" r="12" fill="#0b1421" stroke="#dcecf5" stroke-width="4"/><path d="M19 54h63l-8 10H25l-6-10Z" fill="url(#ig)" stroke="url(#ia)" stroke-width="4"/><path d="M59 53V20h8v33M67 20h18" stroke="#e8f7ff" stroke-width="5" stroke-linecap="round"/>',
 motor:'<circle cx="50" cy="51" r="29" fill="url(#ig)" stroke="url(#ia)" stroke-width="5"/><circle cx="50" cy="51" r="12" fill="#0b1421" stroke="#f5fbff" stroke-width="4"/><path d="M50 16v12M50 74v12M15 51h12M73 51h12M26 27l9 9M65 66l9 9M74 27l-9 9M35 66l-9 9" stroke="#e8f7ff" stroke-width="5" stroke-linecap="round"/>',
 battery:'<rect x="22" y="24" width="56" height="58" rx="9" fill="url(#ig)" stroke="url(#ia)" stroke-width="5"/><path d="M41 16h18v8H41z" fill="#eaf7ff"/><path d="m55 32-17 25h13l-6 17 20-29H52l3-13Z" fill="#fff"/>',
 wheels:'<circle cx="50" cy="50" r="31" fill="#0a1422" stroke="url(#ia)" stroke-width="10"/><circle cx="50" cy="50" r="13" fill="url(#ig)" stroke="#f5fbff" stroke-width="5"/><path d="M50 15v20M50 65v20M15 50h20M65 50h20M25 25l14 14M61 61l14 14M75 25 61 39M39 61 25 75" stroke="#e8f7ff" stroke-width="4" stroke-linecap="round"/>'
 };
 const key=['helmet','jacket','pants','deck','scooter','motor','battery'].includes(item.slot)?item.slot:'wheels';
 return start+art[key]+'</svg>';
}

function renderMarket(){
 const scooterOnly=activeMarketVenue?.data?.type==='scooter-shop';
 $('marketHeading').textContent=scooterOnly?'🛴 Scooter-Shop · Tuning':'♻ Sozialmarkt';
 $('marketIntro').textContent=scooterOnly?'Scooter, Decks, Motoren, Akkus, Helme und Rollen. Kaufe und rüste Teile mit fiktivem lokalem Spielgeld aus.':'Hier findest du Kleidung, Helme und Scooter-Zubehör. Pfand bringt dir 0,25 € Spielgeld pro Flasche oder Dose. Alle Beträge sind fiktive Spielwerte ohne realen Geldwert.';
 $('marketPoints').textContent=formatGameCoins(save.gameCoins);
 const upgrade=getSpeedUpgrade();
 $('marketFoot').textContent='Aktuelles Tuning: +'+upgrade.toFixed(1)+' km/h Höchsttempo. Flasche oder Dose bringen 0,25 € Spielgeld. Alle €-Beträge sind nur fiktive Spielwerte ohne realen Geldwert und können nicht ausgezahlt werden. Spielstand und Käufe werden ausschließlich lokal auf diesem Gerät gespeichert. Keine Konten, keine Cloud-Synchronisierung und keine Echtgeldkäufe in dieser Testversion.';
 $('shopItems').innerHTML='';
 const slotNames={helmet:'Kopfbedeckung',jacket:'Oberteil',pants:'Hose',deck:'Scooter-Deck',scooter:'Scooter',motor:'Motor',battery:'Akku',wheels:'Rennrollen'};
 const visibleCatalog=scooterOnly?catalog.filter(item=>['helmet','deck','scooter','motor','battery','wheels'].includes(item.slot)):catalog;
 for(const item of visibleCatalog){
  const owned=save.owned.includes(item.id),equipped=save.equipped[item.slot]===item.id,unlocked=(item.unlockChapter||1)<=save.story.unlockedChapter;
  const row=document.createElement('div');row.className='shopitem';
  const icon=document.createElement('div');icon.className='shopicon';icon.innerHTML=shopItemArtwork(item);icon.setAttribute('aria-label',item.name);row.dataset.slot=item.slot;row.style.setProperty('--item-accent','#'+Number(item.color||0x42eaff).toString(16).padStart(6,'0'));
  const meta=document.createElement('div');meta.className='shopmeta';
  const title=document.createElement('strong');title.textContent=item.name;
  const desc=document.createElement('small');desc.textContent=slotNames[item.slot]+' · '+item.desc;
  const price=document.createElement('div');price.className='shopprice';price.textContent=owned?'In deiner Sammlung':unlocked?formatGameCoins(item.price):'Ab Kapitel '+item.unlockChapter;
  meta.append(title,desc,price);
  const btn=document.createElement('button');btn.className='shopbtn';
  btn.textContent=equipped?'AUSGERÜSTET':owned?'AUSWÄHLEN':'KAUFEN';
  btn.disabled=equipped||(!owned&&(!unlocked||save.gameCoins<item.price));
  if(equipped)btn.classList.add('equipped');
  btn.addEventListener('click',()=>{
   if(!owned){
    if(save.gameCoins<item.price)return;
    save.gameCoins-=item.price;save.owned.push(item.id);persist();
    showToast(item.name+' GEKAUFT · JETZT AUSWÄHLEN');
    renderMarket();updateHUD();return;
   }
   save.equipped[item.slot]=item.id;persist();applyCosmetics();renderMarket();updateHUD();
   showToast(item.name+' AUSGERÜSTET');
  });
  row.append(icon,meta,btn);$('shopItems').append(row);
 }
}
function openVenuePanel(venue){
 if(gameMode!=='openworld'||!venue)return;
 activeVenue=venue;paused=true;openWorldSpeed=0;speed=0;openWorldTouch=null;openWorldKeys.clear();
 $('venuePrompt').style.display='none';
 $('venueTitle').textContent=venue.data.name||'GESCHÄFT';
 $('venueDescription').textContent=venue.data.description||'Willkommen in Neonstadt.';
 const type=venue.data.type;
 $('venueActionBtn').disabled=false;
 $('venueActionBtn').textContent=type==='social-market'?'SOZIALMARKT ÖFFNEN':type==='scooter-shop'?'TUNING & TEILE ANSEHEN':type==='burger-shop'?'BURGER KAUFEN · 4,50 €':'LEERE TÜTE KAUFEN · 6,66 €';
 $('venuePanel').style.display='flex';
}
function closeVenuePanel(){
 $('venuePanel').style.display='none';activeVenue=null;
 if(gameMode==='openworld'&&running)paused=false;
}
function useVenue(){
 const venue=activeVenue;if(!venue)return;
 const type=venue.data.type;
 if(type==='social-market'||type==='scooter-shop'){
  activeMarketVenue=venue;activeVenue=null;$('venuePanel').style.display='none';openMarket();return;
 }
 if(type==='burger-shop'){
  const cost=450;
  if(save.gameCoins<cost){showToast('NEON BURGER: Dafür fehlen dir '+formatGameCoins(cost-save.gameCoins)+' Spielgeld.');return;}
  save.gameCoins-=cost;openWorldBatteryCharge=Math.min(100,openWorldBatteryCharge+15);boostTime=Math.max(boostTime,8);
  persist();updateHUD();updateWorldProgressHud();closeVenuePanel();
  showToast('🍔 DOUBLE-CHEESE-TURBO! +15% AKKU · 8 SEKUNDEN BOOST');return;
 }
 if(type==='fake-hasch-shop'){
  const cost=666;
  if(save.gameCoins<cost){showToast('FAKE-HASCH-SHOP: Nicht einmal genug Spielgeld für heiße Luft.');return;}
  save.gameCoins-=cost;persist();updateHUD();closeVenuePanel();
  const jokes=[
   'Du kaufst Premium-Luft. Tüte leer, Verkäufer weg. −6,66 €!',
   'Glückwunsch! 6,66 € in Luft aufgelöst. Nicht einmal Rauchzeichen.',
   'Original-Attrappe! 100 % nichts drin. 0 % Wiederverkaufswert.',
   'Der Händler prüft deine Münzen: echt. Das Produkt: nur Luft.',
   'Du erhältst einen Beleg über deine eigene Naivität. −6,66 €!'
  ];
  showToast('🫙 '+jokes[Math.floor(Math.random()*jokes.length)]);
 }
}
function renderCharacterGallery(){
 const grid=$('characterArtGrid');if(!grid)return;grid.replaceChildren();
 for(const art of CHARACTER_ART_GALLERY){
  const card=document.createElement('button');card.type='button';card.className='artGalleryCard';
  const img=document.createElement('img');img.src=art.src;img.alt=art.label;img.loading='lazy';img.onerror=()=>img.classList.add('is-missing');
  const label=document.createElement('span');label.textContent=art.label;card.append(img,label);
  card.addEventListener('click',()=>{$('artPreviewLabel').textContent=art.label;$('artPreviewImage').src=art.src;$('artPreview').classList.add('show');});
  grid.append(card);
 }
}
function openCharacterGallery(){renderCharacterGallery();$('characterGallery').classList.add('show');}
function closeCharacterGallery(){$('characterGallery').classList.remove('show');}

$('storyBtn').addEventListener('click',openStory);
$('hotspotStartBtn').addEventListener('click',()=>{
 if(!nearbyHotspot||!isHotspotUnlocked(nearbyHotspot.data))return;
 if(nearbyHotspot.data.raceMode)startEventRace(nearbyHotspot.data);
 else startStoryRace(nearbyHotspot.data.chapter);
});
$('returnCityBtn').addEventListener('click',startOpenWorld);
$('brandMenuBtn').addEventListener('click',openMainMenuFromWorld);
$('garageEnterBtn').addEventListener('click',()=>{if(nearbyGarage)enterGarage(nearbyGarage)});
$('garageChargeBtn').addEventListener('click',chargeBatteryInGarage);
$('garageExitBtn').addEventListener('click',leaveGarage);
$('venueOpenBtn').addEventListener('click',()=>{if(nearbyVenue)openVenuePanel(nearbyVenue)});
$('venueActionBtn').addEventListener('click',useVenue);
$('venueCloseBtn').addEventListener('click',closeVenuePanel);
$('cancelNavigation').addEventListener('click',cancelNavigation);

$('storyEditOpenBtn').addEventListener('click',openStoryEditor);
$('storyEditorClose').addEventListener('click',closeStoryEditor);
$('storyPathSelect').addEventListener('change',()=>{$('storyPathSelect').dataset.selected=$('storyPathSelect').value;renderStoryEditor()});
$('storyChapterSelect').addEventListener('change',()=>{$('storyChapterSelect').dataset.selected=$('storyChapterSelect').value;renderStoryEditor()});
$('storySaveChapter').addEventListener('click',saveStoryEditorChapter);
$('storyAddPath').addEventListener('click',addStoryPath);
$('storyExport').addEventListener('click',exportStory);
$('storyImport').addEventListener('click',()=>$('storyImportFile').click());
$('storyImportFile').addEventListener('change',async event=>{await importStoryFile(event.target.files?.[0]);event.target.value=''});
$('storyResetDefault').addEventListener('click',resetStoryData);

$('questInteractBtn').addEventListener('click',()=>{if(nearbyQuestGiver)interactWithQuestGiver(nearbyQuestGiver)});
$('questJournalBtn').addEventListener('click',openQuestJournal);
$('questDialog').addEventListener('click',event=>{if(event.target===$('questDialog'))closeQuestDialog()});
$('charactersBtn').addEventListener('click',openCharacterGallery);
$('closeCharacterGallery').addEventListener('click',closeCharacterGallery);
$('artPreview').addEventListener('click',event=>{if(event.target===$('artPreview'))$('artPreview').classList.remove('show')});
$('closeArtPreview').addEventListener('click',()=>$('artPreview').classList.remove('show'));
$('startBtn').addEventListener('click',startOpenWorld);
$('againBtn').addEventListener('click',()=>gameMode==='story'&&activeChapter?startStoryRace(activeChapter.id):gameMode==='event'&&activeEventRace?startEventRace(activeEventRace):startFreeRun());
$('chapterStartBtn').addEventListener('click',()=>startStoryRace(selectedChapterId));
$('storyBackBtn').addEventListener('click',()=>{$('story').classList.remove('show');$('menu').classList.add('show')});
$('storyMarketBtn').addEventListener('click',openMarket);
$('storyMenuBtn').addEventListener('click',()=>{$('gameover').classList.remove('show');openStory()});
$('nextChapterBtn').addEventListener('click',()=>{if(activeChapter&&activeChapter.id<5)startStoryRace(activeChapter.id+1);else openStory()});
const enterMarket=e=>{e.preventDefault();e.stopPropagation();openMarket()};
$('menuMarket').addEventListener('click',enterMarket);
$('marketHud').addEventListener('click',enterMarket);
$('endMarket').addEventListener('click',enterMarket);
$('closeMarket').addEventListener('click',e=>{e.preventDefault();closeMarket()});

const keys={},openWorldCodes=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS']);
const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',ArrowDown:'slide',KeyS:'slide'};
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&$('questDialog').classList.contains('show')){e.preventDefault();closeQuestDialog();return}
 if(e.code==='Escape'&&$('venuePanel').style.display==='flex'){e.preventDefault();closeVenuePanel();return}
 if(gameMode==='openworld'&&!paused&&e.code==='KeyE'&&!e.repeat&&nearbyGarage&&Math.hypot(player.position.x-nearbyGarage.accessX,player.position.z-nearbyGarage.accessZ)<13){e.preventDefault();enterGarage(nearbyGarage);return}
 if(gameMode==='openworld'&&!paused&&e.code==='KeyE'&&!e.repeat&&nearbyQuestGiver){e.preventDefault();interactWithQuestGiver(nearbyQuestGiver);return}
 if(gameMode==='openworld'&&!paused&&e.code==='KeyE'&&!e.repeat&&nearbyVenue&&Math.hypot(player.position.x-nearbyVenue.accessX,player.position.z-nearbyVenue.accessZ)<12&&!nearbyQuestGiver){e.preventDefault();openVenuePanel(nearbyVenue);return}
 if(gameMode==='openworld'&&openWorldCodes.has(e.code)){openWorldKeys.add(e.code);e.preventDefault();return}
 const action=keyMap[e.code];if(!action||e.repeat)return;e.preventDefault();
 if(action==='left')changeLane(-1);else if(action==='right')changeLane(1);else if(action==='jump')registerVerticalGesture('up');else if(action==='slide')registerVerticalGesture('down');
});
addEventListener('keyup',e=>openWorldKeys.delete(e.code));
let swipeOrigin=null;
function registerRaceSwipe(dx,dy){
 if(Math.abs(dx)>Math.abs(dy)*1.05){lastVerticalGestureDirection=null;changeLane(dx<0?-1:1);}
 else registerVerticalGesture(dy<0?'up':'down');
}
renderer.domElement.style.touchAction='none';
renderer.domElement.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'||!running||paused)return;
 if(gameMode==='openworld'){
  openWorldTouch={pointerId:e.pointerId,x:e.clientX,y:e.clientY,steer:0,throttle:0,brake:0,reverse:0};
  try{renderer.domElement.setPointerCapture(e.pointerId)}catch{}
  return;
 }
 swipeOrigin={x:e.clientX,y:e.clientY,pointerId:e.pointerId};
 try{renderer.domElement.setPointerCapture(e.pointerId)}catch{}
});
renderer.domElement.addEventListener('pointermove',e=>{
 if(openWorldTouch&&openWorldTouch.pointerId===e.pointerId&&gameMode==='openworld'){
  const dx=e.clientX-openWorldTouch.x,dy=e.clientY-openWorldTouch.y;
  openWorldTouch.steer=THREE.MathUtils.clamp(dx/62,-1,1);
  openWorldTouch.throttle=dy<-20?1:0;
  openWorldTouch.brake=dy>20?1:0;
  openWorldTouch.reverse=dy>20?1:0;
  return;
 }
 if(!swipeOrigin||swipeOrigin.pointerId!==e.pointerId||gameMode==='openworld'||!running||paused)return;
 const dx=e.clientX-swipeOrigin.x,dy=e.clientY-swipeOrigin.y;
 const threshold=Math.max(16,Math.min(28,innerHeight*.022));
 if(Math.max(Math.abs(dx),Math.abs(dy))<threshold)return;
 swipeOrigin=null;
 registerRaceSwipe(dx,dy);
});
renderer.domElement.addEventListener('pointerup',e=>{
 if(openWorldTouch&&openWorldTouch.pointerId===e.pointerId){openWorldTouch=null;return}
 if(!swipeOrigin||swipeOrigin.pointerId!==e.pointerId)return;
 const dx=e.clientX-swipeOrigin.x,dy=e.clientY-swipeOrigin.y;
 swipeOrigin=null;if(!running||paused)return;
 const threshold=Math.max(16,Math.min(28,innerHeight*.022));
 if(Math.max(Math.abs(dx),Math.abs(dy))<threshold)return;
 registerRaceSwipe(dx,dy);
});
renderer.domElement.addEventListener('pointercancel',e=>{
 if(openWorldTouch&&openWorldTouch.pointerId===e.pointerId)openWorldTouch=null;
 if(swipeOrigin&&swipeOrigin.pointerId===e.pointerId)swipeOrigin=null;
});

function breakObstacle(obstacle){
 const type=obstacle.userData.type;
 const color=type==='jump'?0xf13e50:type==='slide'?0xf5c447:0xb76a34;
 const count=type==='block'?16:12;
 for(let i=0;i<count;i++){
  const sx=.12+Math.random()*.32,sy=.10+Math.random()*.30,sz=.10+Math.random()*.30;
  const material=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.38,metalness:.18,roughness:.36,transparent:true,opacity:1});
  const shard=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);
  shard.position.copy(obstacle.position);
  shard.position.x+=(Math.random()-.5)*.8;shard.position.y=.25+Math.random()*.75;shard.position.z+=(Math.random()-.5)*.45;
  shard.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI);
  scene.add(shard);
  smashEffects.push({mesh:shard,kind:'shard',life:1.15,duration:1.15,
   velocity:new THREE.Vector3((Math.random()-.5)*9,2.4+Math.random()*5.6,(Math.random()-.5)*8),
   spin:new THREE.Vector3((Math.random()-.5)*13,(Math.random()-.5)*13,(Math.random()-.5)*13)});
 }
 const wave=new THREE.Mesh(new THREE.TorusGeometry(.36,.035,7,24),new THREE.MeshBasicMaterial({color:0x45efff,transparent:true,opacity:.95,depthWrite:false}));
 wave.rotation.x=Math.PI/2;wave.position.copy(obstacle.position);wave.position.y=.10;scene.add(wave);
 smashEffects.push({mesh:wave,kind:'wave',life:.52,duration:.52});
 showToast('⚡ HINDERNIS ZERTRÜMMERT!');
}
function updateSmashEffects(dt){
 for(let i=smashEffects.length-1;i>=0;i--){
  const fx=smashEffects[i];fx.life-=dt;
  if(fx.kind==='shard'){
   fx.velocity.y-=9.5*dt;fx.mesh.position.addScaledVector(fx.velocity,dt);
   fx.mesh.rotation.x+=fx.spin.x*dt;fx.mesh.rotation.y+=fx.spin.y*dt;fx.mesh.rotation.z+=fx.spin.z*dt;
   fx.mesh.material.opacity=Math.max(0,fx.life/fx.duration);
  }else{
   const progress=1-fx.life/fx.duration;
   const scale=1+progress*3.1;fx.mesh.scale.set(scale,scale,scale);
   fx.mesh.material.opacity=Math.max(0,fx.life/fx.duration);
  }
  if(fx.life<=0){
   scene.remove(fx.mesh);fx.mesh.geometry.dispose();fx.mesh.material.dispose();smashEffects.splice(i,1);
  }
 }
}
function clearSmashEffects(){
 for(const fx of smashEffects){scene.remove(fx.mesh);fx.mesh.geometry.dispose();fx.mesh.material.dispose()}
 smashEffects.length=0;
}
function handleObjects(dt){
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i];o.position.z+=speed*dt;
  if(o.userData.kind==='pickup'){
   o.rotation.y+=dt*2.7;
   o.position.y=(o.userData.type==='sandwich'?.48:.78)+Math.sin(clock.elapsedTime*4+i)*.07;
  }
  if(o.userData.kind==='pedestrian'){
   o.position.x=o.userData.baseX+Math.sin(clock.elapsedTime*o.userData.frequency+o.userData.phase)*o.userData.amplitude;
   o.rotation.z=Math.sin(clock.elapsedTime*o.userData.frequency*1.7+o.userData.phase)*.12;
   o.userData.armLeft.rotation.z=-.42+Math.sin(clock.elapsedTime*o.userData.wiggle)*.45;
   o.userData.armRight.rotation.z=.42-Math.sin(clock.elapsedTime*o.userData.wiggle)*.45;
  }
  const near=Math.abs(o.position.z-playerZ)<.82;
  const sameLane=o.userData.kind==='pedestrian'?Math.abs(player.position.x-o.position.x)<.92:o.userData.lane===lane;
  if(near&&sameLane&&!o.userData.passed&&!o.userData.collected){
   if(o.userData.kind==='pickup'){
    o.userData.collected=true;
    if(o.userData.type==='energy')activateEnergyBoost();
    else{
     addGameCoins(25);
     showToast(o.userData.type==='sandwich'?'🥪 BONUS +0,25 € · NACH SIEG GESICHERT':'♻ +0,25 € PFAND · NACH SIEG GESICHERT');
    }
    scene.remove(o);objects.splice(i,1);continue;
   }else if(boostTime>0&&o.userData.kind==='hazard'){
    o.userData.passed=true;breakObstacle(o);scene.remove(o);objects.splice(i,1);continue;
   }else if(boostTime>0&&o.userData.kind==='pedestrian'){
    o.userData.passed=true;
   }else{
    o.userData.passed=true;
    const safe=o.userData.type==='jump'?jumpTime>0.12:o.userData.type==='slide'?slideTime>0.12:false;
    if(!safe)hitHazard(o.userData.kind==='pedestrian'?'🕺 PASSANT ERWISCHT':'⚠ AUSGEBREMST');
   }
  }
  if(o.position.z>13){scene.remove(o);objects.splice(i,1)}
 }
}
let previousAnimationAt=0,lastRenderAt=0,hudRefreshTimer=0;
let qualitySampleAt=performance.now(),qualityFrameCount=0,qualityFrameTotal=0;
function adaptRenderQuality(now,frameMs){
 if(!running||paused||document.hidden){
  qualitySampleAt=now;qualityFrameCount=0;qualityFrameTotal=0;return;
 }
 if(frameMs>0&&frameMs<250){qualityFrameCount++;qualityFrameTotal+=frameMs}
 if(now-qualitySampleAt<1800||qualityFrameCount<6)return;
 const averageFrameMs=qualityFrameTotal/qualityFrameCount,previous=renderQualityScale;
 if(averageFrameMs>26)renderQualityScale=Math.max(.62,renderQualityScale-.085);
 else if(averageFrameMs>22)renderQualityScale=Math.max(.62,renderQualityScale-.045);
 else if(averageFrameMs<17.3)renderQualityScale=Math.min(1.08,renderQualityScale+.025);
 if(Math.abs(renderQualityScale-previous)>.012){
  renderer.setPixelRatio(getRenderPixelRatio());renderer.setSize(innerWidth,innerHeight);
 }
 qualitySampleAt=now;qualityFrameCount=0;qualityFrameTotal=0;
}
function animate(){
 requestAnimationFrame(animate);
 const now=performance.now(),frameMs=previousAnimationAt?now-previousAnimationAt:16.7;
 previousAnimationAt=now;adaptRenderQuality(now,frameMs);
 const dt=Math.min(clock.getDelta(),.035);
 if(running&&!paused){
  if(boostTime>0)boostTime=Math.max(0,boostTime-dt);
  updateBoostVisual(dt);
  if(gameMode==='openworld'){
   gameTime+=dt;updateOpenWorld(dt);
  }else{
  gameTime+=dt;laneCooldown=Math.max(0,laneCooldown-dt);hitCooldown=Math.max(0,hitCooldown-dt);
  speed=Math.min((boostTime>0?46:34)+getSpeedUpgrade(),22+gameTime*.10+getSpeedUpgrade()+(boostTime>0?18:0));
  scoreDistance+=speed*dt*.55;
  if(jumpTime>0)jumpTime=Math.max(0,jumpTime-dt);
  if(slideTime>0)slideTime=Math.max(0,slideTime-dt);
  const jumpProgress=jumpTime>0?1-jumpTime/.78:0;
  player.position.y=jumpTime>0?Math.sin(jumpProgress*Math.PI)*1.42:0;
  player.position.x=THREE.MathUtils.lerp(player.position.x,laneX[lane],1-Math.exp(-dt*25));
  rider.position.y=slideTime>0?.34:.8;
  rider.rotation.x=slideTime>0?-.95:0;
  updateTrickAnimation(dt);
  player.rotation.z=THREE.MathUtils.lerp(player.rotation.z,(laneX[lane]-player.position.x)*-.09,1-Math.exp(-dt*19));
  if(hitCooldown>0)player.visible=Math.floor(hitCooldown*12)%2===0;else player.visible=true;
  const scroll=speed*dt;
  for(const wheel of playerWheels)wheel.rotation.x-=scroll/.32;
  for(const seg of roadObjects){seg.position.z+=scroll;if(seg.position.z>24)seg.position.z-=240;}
  handleObjects(dt);
  if((gameMode==='story'&&activeChapter)||(gameMode==='event'&&activeEventRace)){
    updateRaceBots(dt);
    const raceDistance=activeEventRace?.distance||activeChapter?.distance||Infinity;
    if(scoreDistance>=raceDistance)finishRun('race-end');
   }
  spawnTimer-=dt;
  if(spawnTimer<=0){spawnRow();const chapterDensity=gameMode==='story'?2.4-(activeChapter?.difficulty||0)*1.5:gameMode==='event'?2.15:1.32;spawnTimer=Math.max(1.2,chapterDensity-(speed-22)*.004);}
  pedestrianTimer-=dt;
  if(pedestrianTimer<=0){spawnPedestrian(Math.floor(Math.random()*3),-122-Math.random()*12);const pedestrianBase=gameMode==='story'?13.5-(activeChapter?.difficulty||0)*5:gameMode==='event'?7.5:5.0;pedestrianTimer=Math.max(4.5,pedestrianBase+Math.random()*2.5);}
  camera.position.x=THREE.MathUtils.lerp(camera.position.x,player.position.x*.22,.045);
  camera.lookAt(player.position.x*.12,1.65,-4.8);
  }
  hudRefreshTimer-=dt;
  if(hudRefreshTimer<=0){updateHUD();hudRefreshTimer=.10;}
 }
 updateSmashEffects(dt);
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').style.display='none'}
 if(!document.hidden&&((running&&!paused)||now-lastRenderAt>=1000/30)){
  renderer.render(scene,camera);lastRenderAt=now;
 }
 if(!window.__USR_GAME_BOOTED__&&lastRenderAt>0){window.__USR_GAME_BOOTED__=true;window.__USR_BOOT_STAGE__='ready';}
}
addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<innerHeight?65:58;camera.position.y=4.35;camera.position.z=innerWidth<innerHeight?10.7:9.6;camera.updateProjectionMatrix();
 renderer.setPixelRatio(getRenderPixelRatio());renderer.setSize(innerWidth,innerHeight);
});
window.__USR_BOOT_STAGE__='building-menu';
renderMenuRaces();updateHUD();window.__USR_BOOT_STAGE__='first-render';
if(typeof requestIdleCallback==='function')requestIdleCallback(warmCityShaders,{timeout:1800});else setTimeout(warmCityShaders,1200);
animate();
