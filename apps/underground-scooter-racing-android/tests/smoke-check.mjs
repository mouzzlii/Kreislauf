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



assert.equal(story.schemaVersion,1,'editable story schema version must be 1');
assert.ok(story.paths.length>=2,'there must be at least two selectable life paths');
assert.ok(story.paths.some(path=>path.id==='simple'),'simple life path must be available');
assert.ok(story.paths.some(path=>path.id==='wealth'),'wealth path must be available');
for(const path of story.paths){
 assert.ok(path.title&&path.description,'each story path needs a title and description');
 for(let chapter=1;chapter<=5;chapter++){
  const entry=path.chapters[String(chapter)];
  assert.ok(entry,'each path must provide all five chapters');
  assert.ok(entry.title&&entry.story&&entry.goal&&entry.tip,'each chapter needs editable story, goal and tip');
  assert.ok(Number.isInteger(entry.reward)&&entry.reward>=0,'chapter rewards must be integer cents');
 }
}
assert.match(game,/function validateStoryData/,'story JSON must be validated before use');
assert.match(game,/function addStoryPath\(\)/,'players must be able to create a custom life path');
assert.match(game,/function exportStory\(\)/,'players must be able to export stories');
assert.match(game,/function importStoryFile\(file\)/,'players must be able to import shared stories');
assert.match(game,/getStoryChapter\(chapter\)/,'selected life path must change chapter narrative');
assert.match(html,/id="storyEditor"/,'in-game story editor is missing');
assert.match(html,/id="storyImportFile"/,'story import control is missing');
assert.match(html,/id="storyExport"/,'story export control is missing');
assert.equal(prices.length,22,'expected 22 shop catalogue items including three battery tiers');
assert.equal(Math.min(...prices),600,'lowest shop item should cost €6.00');
assert.equal(Math.max(...prices),9800,'top solar battery upgrade should cost €98.00');
assert.deepEqual(prices,[1000,1400,1800,2000,1800,2200,3200,5200,3600,6400,3200,5600,9800,2200,1000,1400,600,1200,2800,2600,2200,7600],'catalogue must include visible rider, scooter and extended-range battery tiers');


assert.match(game,/discoveredHotspots:\[\]/,'save format must include discovered hotspot ids');
assert.match(game,/openWorldWins:0/,'save format must count open-world victories');
assert.match(game,/discoveredSites:\[\]/,'save format must persist exploration beacons');
assert.match(game,/function getWorldReachRadius\(\)/,'wins and exploration must expand the drivable boundary');
assert.match(game,/Math\.min\(4,getOpenWorldWins\(\)\)\*34/,'race wins must extend the city radius');
assert.match(game,/Math\.min\(5,getDiscoveredSiteCount\(\)\)\*12/,'exploration finds must further extend the city radius');
assert.match(game,/function getOpenWorldBatteryRange\(\)/,'battery upgrades must define city travel range');
assert.match(game,/openWorldBatteryCharge<=0\?\.16/,'an empty battery must leave a low-speed recovery mode');
assert.match(game,/nearbyChargeStation\.data\.chargeRate/,'charging hubs must refill the battery');
assert.match(game,/speedBeforeInput-Math\.abs\(openWorldSpeed\)/,'regenerative braking must return energy');
assert.match(game,/function discoverExplorationSite\(site\)/,'frontier discoveries must expand the map');
assert.match(game,/getWorldReachRadius\(\)\);/,'city movement must respect the unlocked radius');
assert.match(game,/function discoverHotspot\(hotspot\)/,'approaching a hotspot must unlock it in the menu directory');
assert.match(game,/if\(nearbyHotspot&&nearest<28\)discoverHotspot\(nearbyHotspot\)/,'race discovery must happen when driving close to a hotspot');
assert.match(game,/function renderMenuRaces\(\)/,'the main menu must list discovered races');
assert.match(game,/function launchDiscoveredRace\(chapterId,hotspotId\)/,'discovered story and event races must be startable directly');
assert.match(game,/function startEventRace\(event\)/,'open-world race events must have a dedicated start flow');
assert.match(game,/event\.raceMode==='time-trial'/,'time trials must use their own win condition');
assert.match(game,/event\.raceMode==='circuit'/,'circuit races must track laps');
assert.match(game,/event\.raceMode==='stunt'/,'stunt jams must score tricks');
assert.match(game,/event\.raceMode==='checkpoint'/,'checkpoint rallies must track gates');
assert.match(game,/event\.raceMode==='endurance'/,'endurance events must test survival');
assert.match(game,/function startNavigation\(hotspotId\)/,'discovered races must support navigation');
assert.match(game,/function getNavigationWaypoints\(hotspotId\)/,'navigation must calculate a street-grid route');
assert.match(game,/function updateNavigationGuide\(\)/,'navigation guide must display direction and distance');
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

assert.ok(world.hotspots.length>=11,'open world must include story and new race-format hotspots');
assert.ok(world.districts.length>=10,'open world must include the expanded outer districts');
assert.ok(world.bounds>=300&&world.gridRadius>=6,'world geometry must extend beyond the starter city');
assert.ok(world.explorationSites.length>=5,'frontier cartography beacons must exist');
assert.ok(world.chargeStations.length>=5,'long-range trips must include charge hubs');
assert.deepEqual([...new Set(world.hotspots.map(spot=>spot.raceMode).filter(Boolean))].sort(),['checkpoint','circuit','endurance','sprint','stunt','time-trial'],'six distinct event race formats must be present');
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
assert.match(cityWorld,/mesh\.count=0/,'instanced city batches must start empty before population');
assert.match(game,/scooter_rally/,'late-game scooter body kit is missing');
assert.match(game,/helmet_fullface/,'full-face rider helmet is missing');
assert.match(game,/jacket_racing/,'rider race jacket is missing');
assert.match(game,/pants_armored/,'rider protective pants are missing');
assert.match(html,/id="worldMap"/,'world minimap is missing from the HUD');
assert.match(html,/id="worldStatus"/,'battery and world radius HUD is missing');
assert.match(html,/id="batteryFill"/,'battery charge meter is missing');
assert.match(html,/id="chargeHint"/,'charging and low-battery guidance is missing');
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
const defaults={gameCoins:0,best:0,owned:[],story:{unlockedChapter:1,wonChapters:[]},equipped:{helmet:'basic',jacket:'basic',deck:'basic',scooter:'basic',motor:'basic',battery:'basic',wheels:'basic',pants:'basic'}};
const migrateSave=new Function('DEFAULT_SAVE',migrationSource+'; return migrateSave;')(defaults);
const legacy=migrateSave({pfandCents:500,best:450,owned:['helmet_neon'],equipped:{helmet:'helmet_neon'}});
assert.equal(legacy.gameCoins,500,'legacy PFAND balance must survive migration');
assert.equal(legacy.best,450,'best distance must survive migration');
assert.deepEqual(legacy.owned,['helmet_neon'],'owned items must survive migration');
assert.equal(legacy.equipped.helmet,'helmet_neon','equipped item must survive migration');
assert.equal(legacy.story.unlockedChapter,1,'legacy save must receive first chapter');
const v2=migrateSave({gameCoins:325,pfandCents:500,best:25,story:{unlockedChapter:4,wonChapters:[1,2,3]}});
assert.equal(v2.gameCoins,325,'legacy 325 SP must migrate as 325 euro cents (3.25 €)');
assert.equal(v2.story.unlockedChapter,4,'story unlock must persist');
assert.deepEqual(v2.story.wonChapters,[1,2,3]);
const discovered=migrateSave({story:{unlockedChapter:2,wonChapters:[1],openWorldWins:3,discoveredSites:['frontier-west','frontier-west','INVALID ID!'],discoveredHotspots:['underpass','underpass','oldtown-drift','INVALID ID!']}});
assert.deepEqual(discovered.story.discoveredHotspots,['underpass','oldtown-drift'],'discovered race ids must be sanitized and de-duplicated during save migration');
assert.equal(discovered.story.openWorldWins,3,'open-world victories must survive migration');
assert.deepEqual(discovered.story.discoveredSites,['frontier-west'],'frontier discoveries must be sanitized and de-duplicated');

const winSource=game.match(/function applyChapterWin\(save,chapter\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(winSource,'chapter victory helper must be present');
const applyChapterWin=new Function(winSource+'; return applyChapterWin;')();
const progress={gameCoins:100,story:{unlockedChapter:1,wonChapters:[],openWorldWins:0}};
assert.equal(applyChapterWin(progress,{id:1,reward:400}),400,'chapter win should return reward');
assert.equal(progress.gameCoins,500,'chapter prize money should be added');
assert.equal(progress.story.unlockedChapter,2,'first chapter win must unlock chapter two');
assert.deepEqual(progress.story.wonChapters,[1],'chapter victory must be recorded');
assert.equal(progress.story.openWorldWins,1,'each chapter victory must expand the open world');
applyChapterWin(progress,{id:1,reward:400});
assert.deepEqual(progress.story.wonChapters,[1],'replaying a chapter must not duplicate the victory record');
assert.equal(progress.gameCoins,900,'replaying a won chapter must still grant the reward');
assert.equal(progress.story.openWorldWins,2,'a replay victory must count as another world-expansion win');
assert.match(game,/localStorage\.setItem/,'save data must stay local');
assert.match(game,/formatGameCoins\(item\.price\)/);
assert.match(game,/Math\.abs\(dx\)>Math\.abs\(dy\)\*1\.05/,'horizontal swipe lane changes missing');
assert.match(game,/if\(direction==='up'\)beginJump\(\);else beginSlide\(\)/,'single vertical swipe must still jump or duck');
assert.match(game,/if\(direction==='up'\)performBackflip\(\);else performScooterSpin\(\)/,'double vertical swipes must trigger scooter tricks');
assert.doesNotMatch(game,/querySelectorAll\('\[data-action\]'\)/,'mobile movement buttons must be removed');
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
assert.match(html,/Rennen:.*Mobil wischen/,'race events must retain swipe-only movement controls');
assert.match(html,/Am Handy halten und ziehen/,'open world must advertise touch drag driving');
assert.doesNotMatch(html,/data-action=|touchControls|class="ctrl"/,'no on-screen mobile movement pads may remain');
assert.match(html,/0,25 €/,'pickups must show a 0.25 euro reward');
assert.match(html,/boot\.js\?v=[^'"]+/,'HTML must load a versioned boot script');
assert.match(boot,/import\('\.\/game\.js\?v=[^']+'\)/,'modern browser boot must load the versioned ESM game source');
assert.match(mobileBoot,/\.\/game\.bundle\.js\?v=[^'"]+/,'Android must use the single versioned bundled compatibility script');
const gameImports=[...game.matchAll(/^\s*import\s.+?from\s+['"]([^'"]+)['"]\s*;?\s*$/gm)].map(match=>match[1]);
assert.equal(gameImports.length,3,'the Android packager must account for all current game imports');
assert.match(gameImports[0],/^https:\/\/cdn\.jsdelivr\.net\/npm\/three@/,'the first game import must be Three.js');
assert.match(gameImports[1],/^\.\/city-world\.js(?:\?v=.+)?$/,'the second game import must be the city module');
assert.equal(gameImports[2],'./art-assets.js','the third game import must bundle existing character art references');
assert.ok(mobileBoot.includes('window.__USR_SHOW_START_ERROR__'),'Android startup must expose actionable error details');
assert.ok(mobileBoot.includes("addEventListener('error'"),'Android startup must catch runtime JavaScript errors');
assert.ok(mobileBoot.includes("addEventListener('unhandledrejection'"),'Android startup must catch rejected startup promises');
assert.ok(mobileBoot.includes('startup-timeout'),'Android startup must report a stalled first frame');
assert.ok(game.indexOf("window.__USR_GAME_BOOTED__=true")>game.indexOf("renderer.render(scene,camera)"),'game must report ready only after the first successful render');
assert.ok(packager.includes("format: 'iife'"),'Android packager must emit a classic IIFE rather than runtime ES modules');
assert.ok(packager.includes("target: ['chrome58']"),'Android bundle must be transpiled for older WebViews');
assert.ok(packager.includes('async function startGame()'),'top-level await must be moved inside the async game bootstrap');
assert.ok(packager.includes('game.bundle.js'),'Android packager must create a single local game bundle');
assert.ok(packager.includes('imports.length !== 3'),'Android packager must validate all three game entry imports');
assert.ok(packager.includes("const threeCdn = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';"),'Android packager must define the exact Three.js CDN import before rewriting it');
assert.ok(packager.includes('./art-assets.js'),'Android packager must include the existing character art module');
assert.ok(packager.includes('imports[1] = imports[1].replace'),'Android packager must strip browser cache queries from local module paths');
assert.ok(packageData.devDependencies.esbuild,'esbuild must be pinned for reproducible bundling');
assert.ok(packageData.scripts['build:mobile'],'mobile bundle must run via an explicit build command');
assert.ok(!packageData.scripts.prepare,'mobile bundling must not run as an implicit npm install lifecycle hook');
assert.doesNotMatch(game,/worldMapTimer-=dt;if\(worldMapTimer<=0\)\{renderWorldMap\(\);worldMapTimer=\.22\}\n\}\n\}\nfunction startOpenWorld\(\)/,'open-world update must not close twice before startOpenWorld');
assert.match(html,/fiktive Spielwerte ohne realen Geldwert/,'euro display must be clearly identified as fictional game currency');
assert.match(html,/Wähle deinen Weg/,'the player must see the life-path choice');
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

assert.ok(Array.isArray(world.stuntAreas)&&world.stuntAreas.length>=4,'open world must include a skatepark and multiple street kicker ramps');
assert.ok(world.stuntAreas.some(area=>area.type==='skatepark'),'a dedicated skatepark must exist in the city');
assert.ok(world.stuntAreas.filter(area=>area.type==='skatepark').length>=2,'the open world must include at least two skateparks');
assert.ok(world.stuntAreas.filter(area=>area.type==='street-ramp').length>=3,'street jump ramps must be distributed across the map');
assert.ok(Array.isArray(world.encounters)&&world.encounters.length>=3,'open world must include recurring risk encounters');
assert.ok(world.encounters.some(event=>event.type==='bottle-snatcher'),'a crossing street snatcher must be present');
assert.ok(world.encounters.some(event=>event.type==='fake-workshop'),'a fraudulent scooter workshop must be present');
assert.ok(world.encounters.some(event=>event.type==='scooter-thief'),'a scooter theft encounter must be present');
assert.match(cityWorld,/const stuntZones=\[\]/,'city world must build dedicated stunt geometry');
assert.match(cityWorld,/const encounters=\[\]/,'city world must build visible street encounters');
assert.match(cityWorld,/stuntZones,encounters/,'city world must expose stunt and encounter zones');
assert.match(game,/unbankedPfandCents/,'collected pfand must be stored as unbanked value');
assert.match(game,/function bankPendingPfand\(\)/,'pending pfand must have a dedicated bank-on-win function');
assert.match(game,/const securedPfand=bankPendingPfand\(\)/,'only a race victory must secure pending pfand');
assert.match(game,/Ungesichertes Pfand:/,'a failed race must explain that pending pfand is still unsecured');
assert.match(game,/function updateOpenWorldStunts\(dt\)/,'open world must trigger automatic stunt jumps');
assert.match(game,/function updateOpenWorldEncounters\(dt\)/,'open world must process street risk encounters');
assert.match(game,/openWorldTheftTimer/,'the scooter theft must have an escape/recovery sequence');
assert.match(game,/getRenderPixelRatio\(\)/,'render resolution must adapt to device performance');
assert.match(game,/renderer\.setPixelRatio\(getRenderPixelRatio\(\)\)/,'HD render scale must apply at startup and resize');
assert.match(html,/id="pendingPfand"/,'HUD must show unbanked pfand separately from real game balance');
for(const area of world.stuntAreas)assert.ok(Math.abs(area.x)<world.bounds&&Math.abs(area.z)<world.bounds,'stunt zone must stay within city bounds');
for(const event of world.encounters)assert.ok(Math.abs(event.x)<world.bounds&&Math.abs(event.z)<world.bounds,'street encounter must stay within city bounds');

assert.match(game,/fullHdScale/,'renderer should supersample toward 1920x1080 where the device can handle it');
assert.match(game,/openWorldStolenTimer=0;player\.visible=true;/,'starting a fresh run must restore the scooter after a theft event');
// Quest regression checks run below; final success is logged at the end.

assert.doesNotMatch(html,/boostbar|boostbox/,'the old unused boost meter must stay removed');
assert.match(game,/current-28\*dt/,'reverse input must strongly brake before reversing');
assert.match(game,/function performBackflip\(\)/,'double upward gesture must trigger a backflip');
assert.match(game,/playerParts\.neonFrameKit=neonFrameKit/,'neon scooter kit must be constructed before cosmetic initialization');
assert.match(game,/playerParts\.chromeFrameKit=chromeFrameKit/,'chrome scooter kit must be constructed before cosmetic initialization');
assert.match(game,/playerParts\.rallyFrameKit=rallyFrameKit/,'rally scooter kit must be constructed before cosmetic initialization');
assert.match(game,/playerParts\.underGlow=underGlow/,'scooter underglow must exist before cosmetic initialization');
assert.match(game,/function performScooterSpin\(\)/,'double downward gesture must spin the scooter');
assert.match(game,/function activateEnergyBoost\(\)/,'full energy cans must activate a temporary boost');
assert.match(game,/boostTime>0&&o\.userData\.kind==='hazard'/,'boost must make every road hazard breakable');
assert.match(game,/function breakObstacle\(obstacle\)/,'boosted obstacles must break into flying fragments');
assert.match(game,/smashEffects\.push\(\{mesh:shard/,'obstacle fragments must have animated physics');
assert.match(game,/Math\.PI\*2\*progress/,'tricks must animate a complete rotation');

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


assert.match(game,/let renderQualityScale=/,'render resolution must have an adaptive quality scale');
assert.match(game,/function adaptRenderQuality\(now,frameMs\)/,'the renderer must adapt to measured frame time');
assert.match(game,/averageFrameMs>26/,'slow frames must lower render resolution');
assert.match(game,/frameMs<250/,'adaptive quality must keep counting even very slow frames');
assert.match(game,/qualityFrameCount<6/,'adaptive quality should react when the machine only produces a few frames per sample window');
assert.match(game,/hudRefreshTimer=\.10/,'HUD updates must be throttled instead of rewriting DOM every frame');
assert.match(game,/1000\/30/,'idle menus must use a lower render rate');
assert.match(game,/renderer\.compileAsync\(scene,camera\)/,'city shaders should be warmed before first use');
assert.match(game,/requestIdleCallback\(warmCityShaders/,'shader warmup should run during browser idle time');
assert.match(cityWorld,/const roofBatch/,'building roofs must be instanced');
assert.match(cityWorld,/const poleBatch/,'street lamps must be instanced');
assert.match(cityWorld,/Wet_Road_Reflection_Batch/,'wet road reflections should be batched');
assert.match(cityWorld,/Cyan_Facade_Trim/,'buildings need extra neon facade detail');
assert.doesNotMatch(cityWorld,/new THREE\.PointLight/,'hotspots should not add many per-object point lights');
assert.doesNotMatch(game,/new THREE\.PointLight\(side<0/,'racing street lamps must not create one point light per lamp');
assert.match(cityWorld,/staticBatchCount:25/,'static city geometry should be consolidated into batches');


assert.ok(Array.isArray(world.questGivers)&&world.questGivers.length>=6,'the expanded city must contain six named residents');
assert.ok(Array.isArray(world.questItems)&&world.questItems.length>=9,'hidden quest collectibles must be placed across the districts');
const residentIds=world.questGivers.map(resident=>resident.id);
assert.equal(new Set(residentIds).size,residentIds.length,'every resident must have a unique ID');
assert.ok(world.questGivers.some(resident=>resident.id==='mc-kobalt'&&resident.archetype==='rapper'),'the lost-respect quest must have its block rapper');
assert.ok(world.questGivers.some(resident=>resident.id==='dj-mira'&&resident.archetype==='dj'),'the main quest must include the beatmaker');
assert.ok(world.questGivers.some(resident=>resident.id==='rex'&&resident.archetype==='rival'),'the main quest must include the rival who knows the full story');
assert.ok(world.questGivers.some(resident=>resident.id==='baba-turbo'&&resident.archetype==='mechanic'),'the mechanic must live in an inhabited garage');
assert.ok(world.questGivers.some(resident=>resident.id==='leni-pixel'&&resident.archetype==='artist'),'the artist must have an independent mural quest');
assert.ok(world.questGivers.some(resident=>resident.id==='nora-night'&&resident.archetype==='messenger'),'the night messenger must have a delivery quest');
for(const resident of world.questGivers){
 assert.ok(Math.abs(resident.x)<world.bounds&&Math.abs(resident.z)<world.bounds,'resident interactions must be inside city bounds');
 assert.ok(resident.name&&resident.role&&resident.home&&resident.personality,'every resident must have a name, role, home and personality');
}
for(const questId of ['kobalt-respect','baba-parts','leni-mural']){
 assert.equal(world.questItems.filter(item=>item.questId===questId).length,3,'each collectible quest must contain exactly three items');
}
assert.ok(world.questItems.every(item=>Math.abs(item.x)<world.bounds&&Math.abs(item.z)<world.bounds),'hidden quest objects must stay inside the generated city');

assert.ok(Array.isArray(world.venues)&&world.venues.length===4,'the city must contain all four commercial venues');
assert.deepEqual([...new Set(world.venues.map(venue=>venue.type))].sort(),['burger-shop','fake-hasch-shop','scooter-shop','social-market'],'each commercial venue must have its own correct business type');
const specialBuildings=[...world.chargeStations,...world.questGivers,...world.venues];
const buildingPlots=specialBuildings.map(building=>String(building.buildingX)+','+String(building.buildingZ));
assert.equal(new Set(buildingPlots).size,buildingPlots.length,'garages, residents and shops must never occupy the same building plot');
for(const item of world.questItems){
 assert.ok(Number.isFinite(item.entryX)&&Number.isFinite(item.entryZ),'every indoor quest collectible must have a marked outdoor approach point');
 assert.ok(Math.hypot(item.entryX-item.x,item.entryZ-item.z)>8,'quest collectibles must remain inside buildings, away from the outdoor interaction point');
}
assert.match(cityWorld,/const commercialVenues=\[\]/,'commercial venue builder must be initialized');
assert.match(cityWorld,/Commercial_Venue_/,'shops must be built as dedicated commercial interiors');
assert.match(cityWorld,/venues:commercialVenues/,'the city builder must expose all shops to the game');
assert.match(game,/player\.position\.x-entryX,player\.position\.z-entryZ\)<3\.65/,'indoor quest items must be collected from their outdoor entry points');
assert.match(game,/function chargeBatteryInGarage\(\)/,'the garage must have a direct battery charging action');
assert.match(game,/openWorldBatteryCharge=100/,'garage charging must restore a full battery');
assert.match(html,/id="brandMenuBtn"/,'the UNDERGROUND brand must be the main-menu button');
assert.doesNotMatch(html+game,/worldMenuBtn/,'the old separate world-menu button must stay removed');
assert.match(game,/const cost=450/,'the burger shop must charge its fictional game-currency price');
assert.match(game,/const cost=666/,'the fake shop must charge its fictional joke price');
assert.match(cityWorld,/for\(const data of config\.questGivers\|\|\[\]\)/,'resident homes must be built from world data');
assert.match(cityWorld,/homeMaterials/,'residents must have actual home/interior geometry');
assert.match(cityWorld,/data\.archetype==='rapper'/,'MC Kobalt must get his own character model');
assert.match(cityWorld,/data\.archetype==='dj'/,'DJ Mira must get her own character model');
assert.match(cityWorld,/data\.archetype==='mechanic'/,'Baba Turbo must get mechanic props');
assert.match(cityWorld,/questItems\.push/,'hidden collectible objects must be part of the 3D city');
assert.match(cityWorld,/questGivers,questItems/,'city builder must return resident and quest objects');
assert.match(game,/function getQuestState\(id\)/,'quest progress must have a dedicated persistent state');
assert.match(game,/function startQuest\(questId\)/,'residents must be able to give quests');
assert.match(game,/function collectQuestItem\(item\)/,'quest objects must be collected during free driving');
assert.match(game,/function interactWithQuestGiver\(giver\)/,'resident conversations must be reachable in the open world');
assert.match(game,/function openQuestJournal\(\)/,'players must have a quest journal');
assert.match(game,/function updateQuestWorld\(dt\)/,'resident prompts and collectibles must update with open-world movement');
assert.match(game,/function questReward\(questId,reward,respect,ending\)/,'quest rewards must be granted only on completion');
assert.match(game,/save\.story\.respect/,'respect progression must be stored with the game save');
assert.match(game,/GEMEINSAMER TRACK · RESPEKT TEILEN/,'Kobalt finale must offer a cooperative outcome');
assert.match(game,/KOBALT BEKOMMT DEN SOLO-CREDIT/,'Kobalt finale must offer a meaningful alternative');
assert.match(game,/ÖFFENTLICHER FREESTYLE · OHNE DROHUNGEN/,'the rivalry must be resolved through a non-violent creative challenge');
assert.match(game,/batteryRangeBonus/,'Baba must be able to improve the scooter battery range');
assert.match(game,/\['dj-mira','baba-turbo','rex'\]/,'Nora must route letters to the three actual residents');
assert.match(game,/e\.code==='KeyE'/,'desktop residents must respond to the E interaction key');
assert.ok(game.includes("$('questInteractBtn').addEventListener"),'touch users must have an explicit conversation button');
assert.ok(game.includes("$('questJournalBtn').addEventListener"),'the quest journal button must be interactive');
assert.match(html,/id="questTracker"/,'active quest tracker must be visible in the open world');
assert.match(html,/id="questPrompt"/,'resident proximity prompt must exist');
assert.match(html,/id="questDialog"/,'resident dialogue and choices must have a dedicated interface');
assert.match(html,/id="questJournalBtn"/,'quest journal action must be present in the interface');
const questMigration=migrateSave({story:{
 unlockedChapter:2,wonChapters:[1],openWorldWins:1,
 quests:{'kobalt-respect':{status:'active',step:3,choice:'shared-credit',deliveredTo:['dj-mira','dj-mira','INVALID ID!']},'baba-parts':{status:'complete',step:99}},
 questItems:['kobalt-tape-1','kobalt-tape-1','INVALID ID!'],respect:7,batteryRangeBonus:850
}});
assert.equal(questMigration.story.quests['kobalt-respect'].step,3,'multi-stage quest progress must survive save migration');
assert.deepEqual(questMigration.story.quests['kobalt-respect'].deliveredTo,['dj-mira'],'delivery recipients must be de-duplicated');
assert.equal(questMigration.story.quests['baba-parts'].status,'complete','completed side quests must remain completed');
assert.deepEqual(questMigration.story.questItems,['kobalt-tape-1'],'collected quest objects must be de-duplicated');
assert.equal(questMigration.story.respect,7,'respect points must survive save migration');
assert.equal(questMigration.story.batteryRangeBonus,850,'permanent battery improvements must survive save migration');

const questFunctionNames=['getQuestState','getQuestItems','getQuestCollectedCount','collectQuestItem'];
const questFunctionSources=questFunctionNames.map(name=>game.match(new RegExp(String.raw`function ${name}\([^\n]*\)\{[\s\S]*?\n\}`))?.[0]);
assert.ok(questFunctionSources.every(Boolean),'quest collection functions must be extractable for behavior tests');
const questSave={gameCoins:0,story:{quests:{'kobalt-respect':{status:'active',step:1,choice:null,deliveredTo:[]}},questItems:[],respect:0,batteryRangeBonus:0}};
const questRuntime=new Function('save','WORLD_CONFIG','QUEST_META','persist','refreshQuestWorld','renderWorldMap','showToast',
 questFunctionSources.join('\n')+';return {getQuestState,getQuestItems,getQuestCollectedCount,collectQuestItem};'
)(questSave,world,{'kobalt-respect':{giver:'mc-kobalt'}},()=>{},()=>{},()=>{},()=>{});
const tapes=world.questItems.filter(item=>item.questId==='kobalt-respect');
for(const item of tapes)questRuntime.collectQuestItem({data:item,group:{visible:true},ring:{},gem:{}});
assert.equal(questRuntime.getQuestCollectedCount('kobalt-respect'),3,'all three hidden demo fragments must be collectible');
assert.equal(questSave.story.quests['kobalt-respect'].step,2,'collecting the final fragment must advance the main quest to DJ Mira');
assert.deepEqual(questSave.story.questItems,tapes.map(item=>item.id),'each collected demo fragment must persist exactly once');

const interactionSource=game.match(/function interactWithQuestGiver\(giver\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(interactionSource,'Nora delivery interaction function must be extractable');
const deliverySave={story:{quests:{'nora-delivery':{status:'active',step:1,deliveredTo:[]}}}};
const stateSource=game.match(/function getQuestState\(id\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(stateSource,'quest state helper must be extractable');
const deliveryRuntime=new Function('save','persist','renderQuestTracker','refreshQuestWorld','showToast','showQuestDialogue','closeQuestAction','openQuestDialog',
 stateSource+';'+interactionSource+';return interactWithQuestGiver;'
)(deliverySave,()=>{},()=>{},()=>{},()=>{},()=>{},()=>({label:'close'}),()=>{});
for(const id of ['dj-mira','baba-turbo','rex'])deliveryRuntime({data:{id,name:id,role:'resident',home:'room'}});
assert.deepEqual(deliverySave.story.quests['nora-delivery'].deliveredTo,['dj-mira','baba-turbo','rex'],'Nora deliveries must record the three correct recipients');
assert.equal(deliverySave.story.quests['nora-delivery'].step,2,'the final delivery must unlock Nora return dialogue');

const questRewardSource=game.match(/function questReward\(questId,reward,respect,ending\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(questRewardSource,'quest reward handler must be extractable for reward tests');
const rewardSave={gameCoins:100,story:{quests:{'baba-parts':{status:'active',step:2}},respect:0,batteryRangeBonus:0}};
const rewardRuntime=new Function('save','refreshQuestWorld','updateHUD','renderWorldMap','showQuestDialogue','showToast','currentQuestGiver','formatGameCoins','closeQuestAction',
 'let openWorldBatteryCharge=23;'+stateSource+';'+questRewardSource+';return {questReward,getCharge:()=>openWorldBatteryCharge};'
)(rewardSave,()=>{},()=>{},()=>{},(giver,text,actions)=>{rewardSave.dialogActions=actions},()=>{},null,cents=>String(cents),()=>({label:'ZURÜCK'}));
rewardRuntime.questReward('baba-parts',950,2,'Baba baut den Touring-Akku.');
assert.equal(rewardSave.gameCoins,1050,'quest rewards must be secured immediately as game currency');
assert.equal(rewardSave.story.batteryRangeBonus,850,'Baba quest must permanently extend scooter range');
assert.equal(rewardRuntime.getCharge(),100,'Baba must fully charge the scooter after the repair');
assert.equal(rewardSave.story.quests['baba-parts'].status,'complete','side quest must persist as complete');
assert.equal(rewardSave.dialogActions.length,1,'quest reward dialogue must always provide a close action');
rewardRuntime.questReward('baba-parts',950,2,'duplicate');
assert.equal(rewardSave.gameCoins,1050,'completed quests must not pay out twice');

console.log('PASS: expanded Neonstadt, battery progression, six race modes, six inhabited residents, branching quests, hidden collectibles, persistent respect and mobile/PC interaction.');
