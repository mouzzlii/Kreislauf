import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const root=resolve(import.meta.dirname,'..');
const html=await readFile(resolve(root,'source/index.html'),'utf8');
const boot=await readFile(resolve(root,'source/boot.js'),'utf8');
const mobileBoot=await readFile(resolve(root,'source/mobile-boot.js'),'utf8');
const packageData=JSON.parse(await readFile(resolve(root,'package.json'),'utf8'));
const packager=await readFile(resolve(root,'prepare-mobile.mjs'),'utf8');
const game=await readFile(resolve(root,'source/game.js'),'utf8');
const story=JSON.parse(await readFile(resolve(root,'source/story.json'),'utf8'));
const world=JSON.parse(await readFile(resolve(root,'source/world.json'),'utf8'));
const cityWorld=await readFile(resolve(root,'source/city-world.js'),'utf8');
const prices=[...game.matchAll(/price:(\d+)/g)].map(m=>Number(m[1]));

function assertJavaScriptParses(source,label,module=false){
 const args=module?['--input-type=module','--check']:['--check'];
 try{
  execFileSync(process.execPath,args,{input:source,encoding:'utf8',stdio:['pipe','pipe','pipe']});
 }catch(error){
  const detail=error.stderr||error.message;
  throw new Error(label+' syntax check failed: '+detail);
 }
}
assertJavaScriptParses(game,'source/game.js',true);
assertJavaScriptParses(cityWorld,'source/city-world.js',true);
assertJavaScriptParses(boot,'source/boot.js');
assertJavaScriptParses(mobileBoot,'source/mobile-boot.js');

const cosmeticFunction=game.match(/function applyCosmetics\(\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(cosmeticFunction,'cosmetic initialization function must exist');
const cosmeticStart=game.indexOf(cosmeticFunction);
const cosmeticEnd=cosmeticStart+cosmeticFunction.length;
const cosmeticApplyCall=game.indexOf('\napplyCosmetics();',cosmeticEnd);
assert.ok(cosmeticApplyCall>cosmeticEnd,'cosmetics must be applied after all rider/scooter parts are constructed');
const cosmeticSetup=game.slice(0,cosmeticApplyCall).replace(cosmeticFunction,'');
const cosmeticParts=[...new Set([...cosmeticFunction.matchAll(/playerParts\.([A-Za-z_$][\w$]*)/g)].map(match=>match[1]))];
for(const part of cosmeticParts){
 assert.match(
  cosmeticSetup,
  new RegExp('playerParts\.'+part+'\s*='),
  'playerParts.'+part+' must be constructed before applyCosmetics() runs'
 );
}



assert.equal(story.schemaVersion,1,'story schema version must be 1');
assert.equal(story.paths.length,2,'the game must have exactly two life paths');
assert.deepEqual(story.paths.map(path=>path.id),['simple','wealth'],'the only life paths must be poor and rich');
assert.equal(story.paths[0].title,'ARM BLEIBEN');assert.equal(story.paths[1].title,'REICH WERDEN');
for(const path of story.paths){assert.ok(path.title&&path.description,'each fixed life path needs a title and description');for(let chapter=1;chapter<=5;chapter++){const entry=path.chapters[String(chapter)];assert.ok(entry,'each path must provide all five chapters');assert.ok(entry.title&&entry.story&&entry.goal&&entry.tip,'each fixed chapter needs story, goal and tip');assert.ok(Number.isInteger(entry.reward)&&entry.reward>=0,'chapter rewards must be integer cents');}}
assert.match(game,/function validateStoryData/,'fixed story JSON must be validated before use');
assert.match(game,/value\.paths\.length!==2/,'story validator must reject anything except two paths');
assert.match(game,/getStoryChapter\(chapter\)/,'selected life path must change chapter narrative');
assert.doesNotMatch(game,/function addStoryPath\(|function exportStory\(|function importStoryFile\(/,'freeform stories must not be editable or importable');
assert.doesNotMatch(html,/id="storyEditor"|id="storyImportFile"|id="storyExport"/,'freeform story editor and import/export controls must be absent');
assert.equal(prices.length,20,'expected 20 shop catalogue items');
assert.equal(Math.min(...prices),600,'lowest shop item should cost €6.00');
assert.equal(Math.max(...prices),7600,'top upgrade should cost €76.00');
assert.deepEqual(prices,[1000,1400,1800,2000,1800,2200,3200,5200,3600,6400,3200,2200,1000,1400,600,1200,2800,2600,2200,7600],'catalogue must include visible rider and scooter upgrade tiers');


assert.match(game,/discoveredHotspots:\[\]/,'save format must include discovered hotspot ids');
assert.match(game,/function discoverHotspot\(hotspot\)/,'approaching a hotspot must unlock it in the menu directory');
assert.match(game,/if\(nearbyHotspot&&nearest<28\)discoverHotspot\(nearbyHotspot\)/,'race discovery must happen when driving close to a hotspot');
assert.match(game,/function renderMenuRaces\(\)/,'the main menu must list discovered races');
assert.match(game,/function launchDiscoveredRace\(chapterId\)/,'discovered races must be startable directly');
assert.match(game,/function startNavigation\(hotspotId\)/,'discovered races must support navigation');
assert.match(game,/function getNavigationWaypoints\(hotspotId\)/,'navigation must calculate a street-grid route');
assert.match(game,/function updateNavigationGuide\(\)/,'navigation guide must display direction and distance');
const arrowRotationSource=game.match(/function getNavigationArrowRotation\([\s\S]*?\n\}/)?.[0];
assert.ok(arrowRotationSource,'navigation arrow rotation helper must be extractable');
const getNavigationArrowRotation=new Function(arrowRotationSource+'; return getNavigationArrowRotation;')();
const angleClose=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,'expected arrow angle '+expected+', received '+actual);
angleClose(getNavigationArrowRotation(0,-1,0),0); // target straight ahead
angleClose(getNavigationArrowRotation(1,0,0),Math.PI/2); // target to the right
angleClose(getNavigationArrowRotation(0,-1,Math.PI/2),-Math.PI/2); // target left while facing east
angleClose(getNavigationArrowRotation(1,0,Math.PI/2),0); // target straight ahead while facing east
angleClose(getNavigationArrowRotation(-1,0,0),-Math.PI/2); // target to the left
assert.match(game,/cancelNavigation/,'navigation must be cancellable');
assert.match(html,/id="menuRaceList"/,'the menu race directory is missing');
assert.match(html,/id="menuRaceCount"/,'the menu discovery counter is missing');
assert.match(html,/id="navigationGuide"/,'navigation HUD is missing');
assert.match(html,/id="navigationArrow"/,'navigation arrow is missing');
assert.match(game,/start\.textContent='SOFORT STARTEN'/,'menu race list must offer immediate start');
assert.match(game,/navigate\.textContent='NAVIGIEREN'/,'menu race list must offer route navigation');
assert.equal(world.schemaVersion,1,'world config schema must be version 1');
for(const spot of world.hotspots){
 assert.ok(Math.abs(spot.x)<world.bounds&&Math.abs(spot.z)<world.bounds,'hotspots must stay inside city bounds');
 assert.ok(Number.isInteger(spot.chapter)&&spot.chapter>=1&&spot.chapter<=5,'hotspot must map to a story chapter');
}
for(const pickup of world.pickups){
 assert.ok(Math.abs(pickup.x)<world.bounds&&Math.abs(pickup.z)<world.bounds,'collectibles must stay inside city bounds');
 assert.ok(['bottle','can'].includes(pickup.type),'open world pickups must use known collectible models');
}

assert.ok(world.hotspots.length>=5,'open world must include five race hotspots');
assert.ok(world.districts.length>=4,'open world must include several city districts');
assert.ok(world.pickups.length>=10,'open world must include collectible deposit containers');
assert.match(game,/function startOpenWorld\(\)/,'open world must be playable from the main menu');
assert.match(game,/function updateOpenWorld\(dt\)/,'open world movement update is missing');
assert.match(game,/function stepOpenWorldSpeed\(/,'signed forward/reverse speed controller is missing');
assert.match(game,/openWorldTouch\.reverse=dy>20\?1:0/,'touch gesture must request reverse after braking');
assert.match(game,/const travelDirection=openWorldSpeed<-.15/,'steering must reverse direction when backing up');
assert.match(game,/function resolveOpenWorldMotion\(/,'collision sliding helper is missing');
const movementSource=game.match(/function resolveOpenWorldMotion\([\s\S]*?\n\}/)?.[0];
assert.ok(movementSource,'collision helper source must be extractable for tests');
const resolveOpenWorldMotion=new Function(movementSource+'; return resolveOpenWorldMotion;')();
const wallSlide=resolveOpenWorldMotion(3,0,-.8,1.2,[{x:0,z:0,halfWidth:2,halfDepth:2}],20);
assert.ok(wallSlide.x>2.3&&wallSlide.z>1.0,'scooter must slide along a building wall instead of sticking');
const speedSource=game.match(/function stepOpenWorldSpeed\([\s\S]*?\n\}/)?.[0];
assert.ok(speedSource,'reverse speed controller must be extractable for tests');
const stepOpenWorldSpeed=new Function(speedSource+'; return stepOpenWorldSpeed;')();
assert.equal(stepOpenWorldSpeed(4,0,true,.2,24,12.5),0,'reverse input must first brake a moving scooter');
assert.ok(stepOpenWorldSpeed(0,0,true,.5,24,12.5)<0,'reverse input must move the scooter backward from rest');
assert.equal(stepOpenWorldSpeed(-3,1,false,.5,24,12.5),0,'forward input must first cancel reverse speed');
assert.ok(stepOpenWorldSpeed(0,1,false,.5,24,12.5)>0,'forward input must accelerate after reversing');
assert.match(game,/playerParts\.jacket\.color\.setHex\(j\?j\.color:0xff6a24\)/,'default rider jacket must be high contrast');
assert.match(game,/playerParts\.helmet\.color\.setHex\(h\?h\.color:0x22dfff\)/,'default rider helmet must be high contrast');
assert.match(game,/deckHighlightMat/,'scooter deck must have bright visual highlights');
assert.match(game,/stepOpenWorldSpeed\(openWorldSpeed,throttle,reverseInput,dt/,'motor upgrades and boost must affect forward speed');
assert.match(game,/fromOpenWorld=gameMode==='openworld'\|\|fromOpenWorld/,'replayed hotspot races must retain their city return state');
assert.match(game,/returnWorldPosition=\{x:player\.position\.x,z:player\.position\.z,heading:openWorldHeading\}/,'hotspot races must remember the exact city return location');
assert.match(game,/discoveredHotspots\.includes\(spot\.data\.id\)/,'discovery status must be stored for each race hotspot');
assert.match(game,/camera\.position\.set\(0,4\.35,innerWidth<innerHeight\?10\.7:9\.6\)/,'starting a race must reset the runner camera');
assert.match(game,/resume\?\.x\?\?spawn\.x/,'returning from a hotspot must resume the same city coordinates');
assert.ok(game.indexOf('const resume=fromOpenWorld?returnWorldPosition:null;')<game.indexOf("gameMode='openworld'"),'city return coordinates must be captured before the game mode is reset');
assert.match(game,/function renderWorldMap\(\)/,'open world minimap is missing');
assert.match(game,/hotspotStartBtn/,'race hotspot action is missing');
assert.match(game,/cityWorld\.colliders/,'city driving must avoid building collisions');
assert.match(game,/returnCityBtn/,'race results must offer return to the city');
assert.match(cityWorld,/export function buildCityWorld/,'city world must be a separate reusable module');
assert.match(cityWorld,/batch\.count=0/,'building instances must be populated from an empty batch');
assert.match(game,/scooter_rally/,'late-game scooter body kit is missing');
assert.match(game,/helmet_fullface/,'full-face rider helmet is missing');
assert.match(game,/jacket_racing/,'rider race jacket is missing');
assert.match(game,/pants_armored/,'rider protective pants are missing');
assert.match(html,/id="worldMap"/,'world minimap is missing from the HUD');
assert.match(html,/id="hotspotPrompt"/,'hotspot prompt is missing from the HUD');
const formatterSource=game.match(/function formatGameCoins\(cents\)\{[^\n]*\}/)?.[0];
assert.ok(formatterSource,'euro-cent formatter must be present');
const formatGameCoins=new Function(formatterSource+'; return formatGameCoins;')();
assert.match(formatGameCoins(25),/0,25/,'one pickup must display 0.25 euro');
assert.match(formatGameCoins(25),/€/,'balance must display the euro symbol');
assert.match(formatGameCoins(1000),/10,00/,'1,000 cents must display €10.00');
assert.match(game,/addGameCoins\(25\)/,'collected bottles and cans must award 25 cents');
assert.doesNotMatch(game,/25 SP|SP Preisgeld|SP Siegesprämie/,'old SP price labels must be removed');
assert.match(game,/usr-social-run-save-v3/);
assert.match(game,/usr-social-run-save-v2/);
assert.match(game,/usr-social-run-save-v1/);
assert.match(game,/function migrateSave\(old\)/,'legacy browser saves must be migrated');
const migrationSource=game.match(/function migrateSave\(old\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(migrationSource,'actual save migration function must be present');
const defaults={gameCoins:0,best:0,owned:[],story:{unlockedChapter:1,wonChapters:[]},settings:{controlMode:'buttons',controlModeChosen:false,motionEnabled:false,motionSensitivity:1},equipped:{helmet:'basic',jacket:'basic',deck:'basic',scooter:'basic',motor:'basic',battery:'basic',wheels:'basic',pants:'basic'}};
const migrateSave=new Function('DEFAULT_SAVE',migrationSource+'; return migrateSave;')(defaults);
const legacy=migrateSave({pfandCents:500,best:450,owned:['helmet_neon'],equipped:{helmet:'helmet_neon'}});
assert.equal(legacy.gameCoins,500,'legacy PFAND balance must survive migration');
assert.equal(legacy.best,450,'best distance must survive migration');
assert.deepEqual(legacy.owned,['helmet_neon'],'owned items must survive migration');
assert.equal(legacy.equipped.helmet,'helmet_neon','equipped item must survive migration');
assert.equal(legacy.story.unlockedChapter,1,'legacy save must receive first chapter');
assert.equal(legacy.settings.motionEnabled,false,'legacy saves must default motion control to off');
assert.equal(legacy.settings.controlMode,'buttons','legacy saves must default to selectable screen-button control');
assert.equal(legacy.settings.controlModeChosen,false,'first-time players without a saved choice must see the control selection');
const oldButtonSave=migrateSave({settings:{controlMode:'buttons',motionEnabled:false}});
assert.equal(oldButtonSave.settings.controlModeChosen,false,'old default button saves must still receive the new first-run selection');
const swipeSave=migrateSave({settings:{controlMode:'swipe',controlModeChosen:true,motionEnabled:false}});
assert.equal(swipeSave.settings.controlMode,'swipe','swipe mode must survive save migration');
assert.equal(swipeSave.settings.controlModeChosen,true,'an existing control choice must suppress first-run onboarding');
assert.equal(legacy.settings.motionSensitivity,1,'legacy saves must receive default motion sensitivity');
const motionSave=migrateSave({settings:{motionEnabled:true,motionSensitivity:1.4}});
assert.equal(motionSave.settings.motionEnabled,true,'motion preference must survive save migration');
assert.equal(motionSave.settings.controlMode,'motion','legacy motion preference must migrate to the selectable motion mode');
assert.equal(motionSave.settings.motionSensitivity,1.4,'motion sensitivity must survive save migration');
const buttonSave=migrateSave({settings:{controlMode:'buttons',motionEnabled:true}});
assert.equal(buttonSave.settings.controlMode,'buttons','explicit button mode must take precedence over a stale motion flag');
assert.equal(buttonSave.settings.motionEnabled,false,'button mode must disable sensor input');
const v2=migrateSave({gameCoins:325,pfandCents:500,best:25,story:{unlockedChapter:4,wonChapters:[1,2,3]}});
assert.equal(v2.gameCoins,325,'legacy 325 SP must migrate as 325 euro cents (3.25 €)');
assert.equal(v2.story.unlockedChapter,4,'story unlock must persist');
assert.deepEqual(v2.story.wonChapters,[1,2,3]);
const discovered=migrateSave({story:{unlockedChapter:2,wonChapters:[1],discoveredHotspots:['underpass','underpass','oldtown-drift','INVALID ID!']}});
assert.deepEqual(discovered.story.discoveredHotspots,['underpass','oldtown-drift'],'discovered race ids must be sanitized and de-duplicated during save migration');


const motionAxesSource=game.match(/function getMotionAxes\(betaDelta,gammaDelta,angle\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(motionAxesSource,'motion axis mapping must be testable');
const getMotionAxes=new Function(motionAxesSource+'; return getMotionAxes;')();
assert.deepEqual(getMotionAxes(5,12,0),{steer:12,tilt:5},'portrait tilt must map gamma to steering and beta to jump/duck');
assert.deepEqual(getMotionAxes(5,12,90),{steer:-5,tilt:12},'landscape-right axes must rotate with the screen');
assert.deepEqual(getMotionAxes(5,12,180),{steer:-12,tilt:-5},'upside-down portrait axes must invert');
assert.deepEqual(getMotionAxes(5,12,270),{steer:5,tilt:-12},'landscape-left axes must rotate with the screen');
const motionThresholdSource=game.match(/function getMotionThreshold\(base,sensitivity\)\{[^\n]*\}/)?.[0];
const getMotionThreshold=new Function(motionThresholdSource+'; return getMotionThreshold;')();
assert.equal(getMotionThreshold(14,1),14,'default motion threshold must remain predictable');
assert.equal(getMotionThreshold(14,1.4),10,'higher sensitivity must lower the activation threshold');
assert.ok(Math.abs(getMotionThreshold(14,3)-14/1.5)<.0001,'motion sensitivity must clamp at its safe maximum');
const motionHandlerSource=game.match(/function handleMotionOrientation\(event\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(motionHandlerSource,'motion handler must be extractable for safety assertions');
assert.doesNotMatch(motionHandlerSource,/registerVerticalGesture/,'sensor actions must not trigger double-tap tricks');
assert.match(game,/window\.removeEventListener\('deviceorientation',motionControl\.listener,true\)/,'sensor listener must be removed with the matching capture option');
assert.match(game,/mode==='buttons'\|\|mode==='joystick'\|\|\(mode==='motion'&&!motionControl\.calibrated\)/,'button pad must be visible in button mode and until motion calibration succeeds');
assert.match(html,/id="controlMode"/,'selectable screen-button and motion control modes must be available');
assert.match(html,/value="buttons">Bildschirmtasten/,'screen buttons must be the selectable default mode');

const winSource=game.match(/function applyChapterWin\(save,chapter\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(winSource,'chapter victory helper must be present');
const applyChapterWin=new Function(winSource+'; return applyChapterWin;')();
const progress={gameCoins:100,story:{unlockedChapter:1,wonChapters:[]}};
assert.equal(applyChapterWin(progress,{id:1,reward:400}),400,'chapter win should return reward');
assert.equal(progress.gameCoins,500,'chapter prize money should be added');
assert.equal(progress.story.unlockedChapter,2,'first chapter win must unlock chapter two');
assert.deepEqual(progress.story.wonChapters,[1],'chapter victory must be recorded');
assert.equal(applyChapterWin(progress,{id:1,reward:400}),100,'replaying a won chapter should grant 25% replay reward');
assert.deepEqual(progress.story.wonChapters,[1],'replaying a chapter must not duplicate the victory record');
assert.equal(progress.gameCoins,600,'replaying a won chapter should grant only the reduced reward');
const finalChapterProgress={gameCoins:0,story:{unlockedChapter:5,wonChapters:[1,2,3,4]}};
assert.equal(applyChapterWin(finalChapterProgress,{id:5,reward:1400}),1400,'first final victory must grant full reward');
assert.equal(applyChapterWin(finalChapterProgress,{id:5,reward:1400}),350,'final chapter replay must grant 25% reward');
assert.match(game,/localStorage\.setItem/,'save data must stay local');
assert.match(game,/formatGameCoins\(item\.price\)/);
assert.match(game,/Math\.abs\(dx\)>Math\.abs\(dy\)\*1\.05/,'horizontal swipe lane changes missing');
assert.match(game,/if\(direction==='up'\)beginJump\(\);else beginSlide\(\)/,'single vertical swipe must still jump or duck');
assert.match(game,/jumpDuration=1\.56/,'double tap must extend a jump to twice its normal duration');
assert.match(game,/slideDuration=1\.56/,'double tap must extend a duck to twice its normal duration');
assert.match(game,/jumpDuration=1\.56;jumpTime=Math\.max\(jumpTime,remaining\);performBackflip\(\)/,'double jump must trigger a backflip while preserving doubled jump time');
assert.match(game,/slideDuration=1\.56;slideTime=Math\.max\(slideTime,remaining\);performScooterSpin\(\)/,'double duck must trigger a scooter spin while preserving doubled duck time');
assert.doesNotMatch(game,/activeTrick='backflip';trickElapsed=0;jumpTime=0/,'backflip must not cancel jump collision protection');
assert.doesNotMatch(game,/activeTrick='spin';trickElapsed=0;jumpTime=0/,'spin must not cancel duck collision protection');
assert.match(game,/function getTrickRewardCents\(combo\)/,'trick reward helper must exist');
assert.match(game,/pendingTrick\.completed=true/,'trick must be completed before it can earn a landing reward');
assert.match(game,/function completeTrickLanding\(type\)/,'trick rewards must resolve with a typed landing');
assert.match(game,/pendingTrick\.type!==type/,'a jump landing must not resolve a scooter spin, and vice versa');
assert.match(game,/completeTrickLanding\('backflip'\)/,'backflip reward must resolve only at jump landing');
assert.match(game,/completeTrickLanding\('spin'\)/,'spin reward must resolve only at duck landing');
assert.match(game,/const blocked=new Set\(ahead\.map\(o=>o\.userData\.lane\)\)/,'rivals must evaluate obstacle-blocked lanes');
assert.match(game,/bot\.style===0/,'rivals must use distinct driving styles');
assert.match(game,/function updateRaceMode\(dt\)/,'chapter-specific race mode logic must use actual frame time');
assert.match(game,/advanceDriftCombo\(raceModeState,dt\)/,'drift expiry must use the measured frame delta, not a fixed timer step');
assert.match(game,/updateRaceMode\(dt\)/,'race loop must pass its measured frame time to mode logic');
assert.match(game,/\$\('raceLabel'\)\.textContent=\(modeLabels\[id\]\|\|'KAPITELRENNEN'\)\+' · '\+modeStatus/,'race HUD must show the current race mode and live objective');
assert.match(game,/CHECKPOINT '\+checkpoint/,'rally objective must show checkpoint progress');
assert.match(game,/RUNDE '\+lap/,'circuit objective must show lap progress');
assert.match(game,/const lap=Math.max\(0,Math.min\(4,raceModeState\.lap\)\)/,'circuit HUD must show zero completed laps before the first lap');
assert.match(game,/modeStartBoost/,'sprint and finale must have a start acceleration mechanic');
assert.match(game,/function registerDriftLaneChange\(state\)/,'drift mode must register actual lane changes');
assert.match(game,/function advanceDriftCombo\(state,dt\)/,'drift combos must expire when lane changes are too far apart');
assert.match(game,/raceModeState\.driftComboTimer\)\.toFixed\(1\)/,'drift HUD must show the remaining combo window');
function extractGameHelper(name){
 const start=game.indexOf('function '+name+'(');
 assert.notEqual(start,-1,name+' helper must exist');
 const end=game.indexOf('\n}',start);
 assert.ok(end>start,name+' helper must end cleanly');
 return game.slice(start,end+2);
}
const advanceDriftSource=extractGameHelper('advanceDriftCombo');
const registerDriftSource=extractGameHelper('registerDriftLaneChange');
const advanceDriftCombo=new Function(advanceDriftSource+'; return advanceDriftCombo;')();
const registerDriftLaneChange=new Function(registerDriftSource+'; return registerDriftLaneChange;')();
const driftState={driftCombo:0,driftComboTimer:0};
assert.equal(registerDriftLaneChange(driftState),false,'first lane change must start a drift chain');
assert.equal(registerDriftLaneChange(driftState),false,'second quick lane change must continue the drift chain');
assert.equal(registerDriftLaneChange(driftState),true,'third quick lane change must award the combo');
assert.equal(driftState.driftCombo,0,'awarded drift combo must reset its counter');
registerDriftLaneChange(driftState);advanceDriftCombo(driftState,1.49);
assert.equal(driftState.driftCombo,1,'drift chain must remain active inside its time window');
advanceDriftCombo(driftState,.02);
assert.equal(driftState.driftCombo,0,'drift chain must expire after 1.5 seconds');
assert.match(game,/RALLYE-CHECKPOINT/,'rally mode must award checkpoint progress');
assert.match(game,/RUNDE '\+raceModeState\.lap/,'circuit mode must track four laps');
assert.match(game,/if\(pendingTrick\.completed\)[\s\S]*?addGameCoins\(reward\)/,'only completed tricks may award coins on landing');
assert.match(game,/pendingTrick=null;trickCombo=0;\s*lives--/,'a crash must cancel the pending trick and combo');
assert.match(game,/completeTrickLanding\('backflip'\);jumpDuration=\.78/,'backflip bonus must resolve when jump ends');
assert.match(game,/completeTrickLanding\('spin'\);slideDuration=\.78/,'spin bonus must resolve when duck ends');
const trickRewardSource=game.match(/function getTrickRewardCents\(combo\)\{[\s\S]*?\n\}/)?.[0];
const getTrickRewardCents=new Function(trickRewardSource+'; return getTrickRewardCents;')();
assert.deepEqual([getTrickRewardCents(1),getTrickRewardCents(2),getTrickRewardCents(3),getTrickRewardCents(20)],[25,31,38,75],'trick landing reward should increase with combo and cap at 3x');

assert.doesNotMatch(game,/raceProgressFill/,'the distracting chapter race progress bar must be removed');
assert.doesNotMatch(html,/class="raceMeter"/,'the distracting chapter race progress bar must not render');
assert.match(game,/function obstacleIsAvoided\(type,jumpRemaining,slideRemaining\)/,'collision safety helper must exist');
assert.match(game,/obstacleIsAvoided\(o\.userData\.type,jumpTime,slideTime\)/,'collision handling must check active jump/duck state');
const remainingSource=game.match(/function getDoubledActionRemaining\(elapsed\)\{[^\n]*\}/)?.[0];
const getDoubledActionRemaining=new Function(remainingSource+'; return getDoubledActionRemaining;')();
assert.equal(getDoubledActionRemaining(0),1.56,'double action must last 1.56 seconds from first tap');
assert.ok(Math.abs(getDoubledActionRemaining(.5)-1.06)<.0001,'double action must retain remaining time from first tap');
assert.equal(getDoubledActionRemaining(1.6),0,'double action must not become negative');
const safetySource=game.match(/function obstacleIsAvoided\(type,jumpRemaining,slideRemaining\)\{[^\n]*\}/)?.[0];
const obstacleIsAvoided=new Function(safetySource+'; return obstacleIsAvoided;')();
assert.equal(obstacleIsAvoided('jump',.01,0),true,'any active jump must clear a jump obstacle at collision time');
assert.equal(obstacleIsAvoided('slide',0,.01),true,'any active duck must clear a slide obstacle at collision time');
assert.equal(obstacleIsAvoided('jump',0,1),false,'ducking must not clear a jump obstacle');
assert.equal(obstacleIsAvoided('slide',1,0),false,'jumping must not clear a slide obstacle');
assert.match(game,/function showRewardBurst\(position\)/,'pickup rewards must create visible particles');
assert.match(game,/showRewardBurst\(o\.position\)/,'collecting a reward must trigger its visual effect');
assert.match(game,/bindRaceControl\('raceLeft','left'\)/,'mobile left steering button must be wired');
assert.match(game,/bindRaceControl\('raceRight','right'\)/,'mobile right steering button must be wired');
assert.match(game,/bindRaceControl\('raceJump','up'\)/,'mobile jump button must be wired to double-tap action');
assert.match(game,/bindRaceControl\('raceDuck','down'\)/,'mobile duck button must be wired to double-tap action');
assert.match(game,/function updateRaceControlsVisibility\(\)/,'race controls must use one visibility policy');
assert.match(game,/mode==='buttons'\|\|mode==='joystick'\|\|\(mode==='motion'&&!motionControl\.calibrated\)/,'button pad must be visible in button mode and until motion calibration succeeds');
assert.match(html,/id="controlMode"/,'selectable screen-button and motion control modes must be available');
assert.match(html,/value="buttons">Bildschirmtasten/,'screen buttons must be the selectable default mode');
assert.match(game,/classList\.remove\('visible'\)/,'race control pad must hide when a run ends');
assert.match(game,/setPointerCapture\(e\.pointerId\)/,'swipes should capture the pointer');
assert.match(html,/gestureHint/);
assert.match(html,/storyBtn/);
assert.match(html,/chapterList/);
assert.match(html,/nextChapterBtn/);
assert.match(game,/function startStoryRace\(chapterId\)/);
assert.match(game,/function updateRaceBots\(dt\)/);
assert.match(game,/save\.story\.unlockedChapter/);
assert.match(game,/getExtraLives/);
assert.match(game,/getHandlingBonus/);
assert.match(html,/Rennen:.*Steuerknöpfe/,'race events must explain the dedicated mobile control pad');
assert.match(html,/Am Handy halten und ziehen/,'open world must advertise touch drag driving');
assert.match(html,/id="raceControls"/,'mobile race control pad must be present');
for(const id of ['raceLeft','raceRight','raceJump','raceDuck'])assert.match(html,new RegExp('id="'+id+'"'),'mobile race control '+id+' must exist');
assert.match(html,/\.raceControls\.visible\{display:flex\}/,'control pad must be enabled on touch devices');
assert.match(html,/touch-action:none/,'control buttons must avoid browser gesture conflicts');
assert.match(html,/0,25 €/,'pickups must show a 0.25 euro reward');
assert.ok(html.includes('boot.js?v=20261203p'),'HTML must load the refreshed boot script');
assert.ok(boot.includes("import('./game.js?v=20261203p')"),'modern browser boot must load the versioned ESM game source');
assert.ok(mobileBoot.includes("./game.bundle.js?v=20261203p"),'Android must use the single bundled compatibility script');
assert.ok(mobileBoot.includes('window.__USR_SHOW_START_ERROR__'),'Android startup must expose actionable error details');
assert.ok(mobileBoot.includes("addEventListener('error'"),'Android startup must catch runtime JavaScript errors');
assert.ok(mobileBoot.includes("addEventListener('unhandledrejection'"),'Android startup must catch rejected startup promises');
assert.ok(mobileBoot.includes('startup-timeout'),'Android startup must report a stalled first frame');
assert.ok(game.indexOf("window.__USR_GAME_BOOTED__=true")>game.indexOf("renderer.render(scene,camera)"),'game must report ready only after the first successful render');
assert.ok(packager.includes("format: 'iife'"),'Android packager must emit a classic IIFE rather than runtime ES modules');
assert.ok(packager.includes("target: ['chrome58']"),'Android bundle must be transpiled for older WebViews');
assert.ok(packager.includes('async function startGame()'),'top-level await must be moved inside the async game bootstrap');
assert.ok(packager.includes('game.bundle.js'),'Android packager must create a single local game bundle');
assert.ok(packageData.devDependencies.esbuild,'esbuild must be pinned for reproducible bundling');
assert.ok(packageData.scripts['build:mobile'],'mobile bundle must run via an explicit build command');
assert.ok(!packageData.scripts.prepare,'mobile bundling must not run as an implicit npm install lifecycle hook');
assert.doesNotMatch(game,/worldMapTimer-=dt;if\(worldMapTimer<=0\)\{renderWorldMap\(\);worldMapTimer=\.22\}\n\}\n\}\nfunction startOpenWorld\(\)/,'open-world update must not close twice before startOpenWorld');
assert.match(html,/fiktive Spielwerte ohne realen Geldwert/,'euro display must be clearly identified as fictional game currency');
assert.match(html,/ZWEI FESTE LEBENSWEGE/,'the player must see the two fixed life-path choice');
assert.doesNotMatch(html,/\bSP\b|25 SP/,'old SP labels must be removed from the UI');

const appIcon=await readFile(resolve(root,'assets/app-icon.jpg'));
assert.equal(appIcon[0],0xff,'app icon must be a JPEG');
assert.equal(appIcon[1],0xd8,'app icon JPEG header must be complete');
assert.equal(appIcon.at(-2),0xff,'app icon must have a complete JPEG end marker');
assert.equal(appIcon.at(-1),0xd9,'app icon must have a complete JPEG end marker');
assert.match(html,/app-icon\.jpg/,'start screen must display the app logo');
assert.match(html,/border-radius:50%/,'start-screen logo must render circularly');
assert.ok(html.includes('clip-path:circle(50%)'),'start-screen logo must be clipped to a true circle');
const iconInstaller=await readFile(resolve(root,'apply-app-icon.mjs'),'utf8');
assert.ok(iconInstaller.includes('ic_launcher_round.xml'),'Android round adaptive launcher icon must be generated');
assert.ok(iconInstaller.includes('usr_scooter_logo.jpg'),'Android adaptive icon must use the custom scooter logo');
assert.match(iconInstaller,/assets\/app-icon\.jpg/,'Android launcher must use the shared logo file');
const sof=appIcon.findIndex((byte,index)=>byte===0xff&&[0xc0,0xc1,0xc2].includes(appIcon[index+1]));
assert.ok(sof>=0,'app icon must contain a valid JPEG frame');
assert.equal(appIcon.readUInt16BE(sof+5),144,'launcher logo must be 144 pixels high');
assert.equal(appIcon.readUInt16BE(sof+7),144,'launcher logo must be 144 pixels wide');
assert.ok(appIcon.length>=4000,'launcher logo must retain enough visual detail');
console.log('PASS: open-world city, two fixed life paths, euro economy, scooter/rider upgrades, double-duration jump/duck collision logic, reward effects and round app icon.');

assert.match(html,/id="settingsBtn"/,'main menu must expose the control settings');
assert.match(html,/id="controlsSettings"/,'motion controls need a dedicated settings panel');
assert.match(html,/id="controlMode"/,'control mode must be selectable');
assert.match(html,/option value="swipe"/,'swipe must be a selectable control mode');
assert.match(html,/option value="buttons"/,'screen buttons must be a selectable control mode');
assert.match(html,/option value="motion"/,'motion must be a selectable control mode');
assert.match(game,/if\(!save\.settings\.controlModeChosen\)openControlSettings\(true\)/,'first-time players must choose controls before entering the main menu');
assert.match(game,/mode==='swipe'\|\|mode==='buttons'\|\|mode==='joystick'/,'swipe and button modes must be independently selectable');
assert.match(game,/mode==='buttons'\|\|mode==='joystick'\|\|\(mode==='motion'&&!motionControl\.calibrated\)/,'swipe mode must hide the button pad while motion mode waits for calibration');
assert.match(html,/id="motionSensitivity"/,'motion sensitivity must be adjustable');
assert.match(game,/function getMotionAxes\(betaDelta,gammaDelta,angle\)/,'orientation axes must account for screen rotation');
assert.match(game,/function getMotionThreshold\(base,sensitivity\)/,'motion thresholds must scale with sensitivity');
assert.match(game,/function handleMotionOrientation\(event\)/,'device orientation samples must be processed');
assert.match(game,/function startMotionSession\(\)/,'motion input must start only for an active race');
assert.match(game,/function stopMotionSession\(\)/,'motion input must stop on pause and lifecycle suspension');
assert.match(game,/beginJump\(\);motionControl\.verticalLatch=1/,'sensor jump must call the direct jump action once per tilt');
assert.match(game,/beginSlide\(\);motionControl\.verticalLatch=-1/,'sensor duck must call the direct slide action once per tilt');
assert.match(game,/deviceorientation/,'device orientation sensor listener is missing');
assert.match(game,/requestPermission/,'sensor permission must be requested when the platform requires it');
assert.match(game,/motionControl\.calibrated/,'touch controls must remain visible until sensor calibration succeeds');
assert.match(game,/window\.addEventListener\('blur',stopMotionSession\)/,'sensor input must stop when the app loses focus');
assert.match(game,/window\.addEventListener\('focus',startMotionSession\)/,'sensor input must re-calibrate after focus returns');


assert.match(html,/value="joystick">Joystick \+ Springen\/Ducken/,'joystick with jump and duck buttons must be selectable');
assert.match(html,/id="raceJoystick"/,'race HUD must contain a virtual joystick');
assert.match(game,/function getJoystickLaneAction\(horizontal,latch\)/,'joystick must map horizontal movement to lane changes');
assert.match(game,/raceJoystick\.addEventListener\('pointerdown'/,'joystick must capture touch input');
assert.match(game,/raceJoystick\.addEventListener\('pointermove'/,'joystick must track drag movement');
assert.match(game,/mode==='joystick'/,'joystick mode must keep the race control pad visible');
const joystickHelperSource=game.match(/function getJoystickLaneAction\\(horizontal,latch\\)\\{[\\s\\S]*?\\n\\}/)?.[0];
assert.ok(joystickHelperSource,'joystick lane action helper must be extractable for behavior tests');
const getJoystickLaneAction=new Function(joystickHelperSource+'; return getJoystickLaneAction;')();
assert.deepEqual(getJoystickLaneAction(0,0),{action:0,latch:0},'centered joystick must not change lanes');
assert.deepEqual(getJoystickLaneAction(.5,0),{action:1,latch:1},'right joystick movement must change one lane');
assert.deepEqual(getJoystickLaneAction(.9,1),{action:0,latch:1},'holding right must not repeatedly change lanes');
assert.deepEqual(getJoystickLaneAction(.1,1),{action:0,latch:0},'returning to center must release the direction latch');
assert.deepEqual(getJoystickLaneAction(-.5,0),{action:-1,latch:-1},'left joystick movement must change one lane');
assert.deepEqual(getJoystickLaneAction(-.8,-1),{action:0,latch:-1},'holding left must not repeatedly change lanes');
assert.doesNotMatch(html,/ENERGIE|boostbar|boostbox/,'the distracting unused energy meter must be removed');
assert.match(game,/current-28\*dt/,'reverse input must strongly brake before reversing');
assert.match(game,/function performBackflip\(\)/,'backflip helper remains available independently of double tap');
assert.match(game,/playerParts\.neonFrameKit=neonFrameKit/,'neon scooter kit must be constructed before cosmetic initialization');
assert.match(game,/playerParts\.chromeFrameKit=chromeFrameKit/,'chrome scooter kit must be constructed before cosmetic initialization');
assert.match(game,/playerParts\.rallyFrameKit=rallyFrameKit/,'rally scooter kit must be constructed before cosmetic initialization');
assert.match(game,/playerParts\.underGlow=underGlow/,'scooter underglow must exist before cosmetic initialization');
assert.match(game,/playerParts\.deck\.color\.setHex\(d\?d\.color:0x19b9d1\)/,'equipped deck color must remain visible alongside a scooter frame kit');
assert.match(game,/row\.dataset\.equipped=equipped\?'true':'false'/,'shop must clearly highlight equipped items');
assert.match(game,/function performScooterSpin\(\)/,'spin helper remains available independently of double tap');
assert.match(game,/function activateEnergyBoost\(\)/,'full energy cans must activate a temporary boost');
assert.match(game,/new THREE\.WebGLRenderer\(\{antialias:false,alpha:false\}\)/,'mobile renderer must disable expensive multisample antialiasing');
assert.match(game,/renderer\.setPixelRatio\(1\)/,'mobile rendering must cap device pixel ratio at one to limit GPU load');
assert.doesNotMatch(game,/setPixelRatio\(Math\.min\(window\.devicePixelRatio/,'no renderer path may restore a high device pixel ratio');
assert.match(game,/document\.addEventListener\('visibilitychange'/,'game loop must react to Android WebView visibility changes');
assert.match(game,/cancelAnimationFrame\(animationFrameId\)/,'backgrounding the app must cancel the active render frame');
assert.match(game,/window\.addEventListener\('pagehide'/,'page hide must stop the game loop even if visibility events are missed');
assert.match(game,/active\?1000\/60:1000\/30/,'gameplay should target 60 fps and idle menus 30 fps');
assert.match(game,/clock\.elapsedTime\+=dt/,'game time must advance only while the foreground loop is active');
assert.doesNotMatch(game,/requestAnimationFrame\(animate\);\s*const dt=Math\.min\(clock\.getDelta/,'old unconditional background render loop must not return');

assert.match(game,/boostTime>0&&o\.userData\.kind==='hazard'/,'boost must make every road hazard breakable');
assert.match(game,/function breakObstacle\(obstacle\)/,'boosted obstacles must break into flying fragments');
assert.match(game,/smashEffects\.push\(\{mesh:shard/,'obstacle fragments must have animated physics');
assert.match(game,/Math\.PI\*2\*progress/,'tricks must animate a complete rotation');

assert.match(cityWorld,/City_Traffic_Scooter_/,'Neonstadt must contain lightweight moving scooter traffic');
assert.match(cityWorld,/const updateTraffic=dt=>/,'city traffic must update using frame delta');
assert.match(cityWorld,/traffic,updateTraffic/,'traffic objects and their update hook must be exposed to the game');
assert.match(game,/cityWorld\.updateTraffic\(dt\)/,'open-world loop must animate city traffic');
assert.match(game,/trafficImpactCooldown/,'traffic contact must have a cooldown to prevent repeated collision spam');
assert.match(game,/GEGENVERKEHR/,'traffic contact must provide feedback to the rider');
assert.match(game,/openWorldSteer=THREE\.MathUtils\.lerp/,'cornering input must be smoothed');
assert.match(game,/rider\.rotation\.z=THREE\.MathUtils\.lerp/,'rider must lean into open-world turns');
assert.match(game,/new THREE\.CapsuleGeometry/,'rider and scooter must use smoother 3D forms');
assert.match(game,/const playerWheels=\[\]/,'scooter wheel assemblies must be present');

assert.match(game,/Math\.exp\(-dt\*\(Math\.abs\(steerTarget\)>\.02\?24:16\)\)/,'open-world steering must react smoothly and quickly');
assert.match(game,/laneCooldown=Math\.max\(\.045,\.085-getHandlingBonus\(\)\*\.35\)/,'race lane changes must have a short lockout');
assert.match(game,/Math\.exp\(-dt\*25\)/,'race rider must move rapidly into a new lane');
assert.match(game,/openWorldTouch\.steer=THREE\.MathUtils\.clamp\(dx\/62,-1,1\)/,'touch steering must be sensitive');
assert.match(game,/const threshold=Math\.max\(16,Math\.min\(28,innerHeight\*\.022\)\)/,'swipe controls must activate with a shorter gesture');
assert.match(game,/swipeOrigin=null;\s*registerRaceSwipe\(dx,dy\)/,'swipe actions must trigger before the finger is released');

assert.match(game,/ctx\.rotate\(openWorldHeading\)/,'minimap rider arrow must rotate clockwise with right turns');
assert.doesNotMatch(game,/ctx\.rotate\(-openWorldHeading\)/,'minimap rider arrow must not mirror the rider heading');
