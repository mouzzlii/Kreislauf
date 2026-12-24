import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LINZ_SPONSOR_FRAME, EMPTY_SPONSOR_MANIFEST, activeSponsorPlacements as active, inspectSponsorManifest as inspect, approvedSponsorURL, createSponsorBillboards, createSponsorInfoPanel } from './sponsor-placements.mjs';
// Synthetic tests only: not a real business, location, campaign, logo or tour. Test fixture is never bundled.
const day='2026-12-24';
const img={assetId:'fixture-raster',mime:'image/png',base64:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0dQAAAAASUVORK5CYII='};
const fixture=()=>({version:1,frame:{...LINZ_SPONSOR_FRAME},placements:[{id:'synthetic-fixture',status:'booked',site:{address:'SYNTHETISCHER TESTSTANDORT',verificationMethod:'owner-location-approved',verificationRef:'test-only-site',verifiedOn:day,easting:76300,northing:347100},board:{easting:76301,northing:347101,width:2,height:1,yaw:Math.PI/2,heightAboveGround:2.5},campaign:{campaignId:'test-only-campaign',displayName:'FIKTIVER TEST – KEIN PARTNER',paymentStatus:'confirmed',logoApproval:'confirmed',locationApproval:'confirmed',approvalRef:'test-only-rights',startsOn:day,endsBefore:'2026-12-26',logo:{...img}}}]});
const mutation=(fn)=>{const a=fixture();fn(a.placements[0],a);return a;};
test('shipped empty inventory and invalid dates cannot show sponsors',()=>{
 assert.deepEqual(active(EMPTY_SPONSOR_MANIFEST,day),[]); assert.deepEqual(active(fixture(),'2026-02-31'),[]); assert.deepEqual(active(fixture(),new Date(NaN)),[]);
});
test('synthetic paid approved slot activates, exact positive south projection and geometry retained',()=>{
 assert.equal(inspect(fixture()).valid,true);const [x]=active(fixture(),day);assert.equal(x.kind,'sponsor');assert.ok(Math.abs(x.x+8.319)<1e-8);assert.ok(Math.abs(x.z-26.651)<1e-8);assert.equal(x.yaw,Math.PI/2); assert.equal(x.logoDataUri,'data:image/png;base64,'+img.base64);assert.ok(!('approvalRef'in x));assert.ok(!('address'in x));
});
test('start inclusive, end exclusive and future site verification safe',()=>{
 assert.equal(active(fixture(),'2026-12-23').length,0);
 const a=mutation(p=>p.site.verifiedOn='2026-12-20');
 assert.equal(active(a,'2026-12-23')[0].kind,'available');assert.equal(active(a,'2026-12-25')[0].kind,'sponsor');assert.equal(active(a,'2026-12-26')[0].kind,'available');assert.ok(!('displayName'in active(a,'2026-12-26')[0]));assert.ok(!('logoDataUri'in active(a,'2026-12-26')[0]));
});
test('available slot only shows neutral inventory; unauthorized campaign data rejected',()=>{
 let a=mutation(p=>{p.status='available';delete p.campaign;});assert.equal(active(a,day)[0].label,'WERBEFLÄCHE FREI');assert.ok(!('displayName'in active(a,day)[0]));
 a=mutation(p=>{p.status='available'});assert.equal(active(a,day).length,0);
});
test('missing or unsafe consent, coordinates, board, logo, or date fail closed',()=>{
 for(const mod of [p=>p.campaign.paymentStatus='pending',p=>p.campaign.locationApproval='pending',p=>p.campaign.logoApproval='pending',p=>delete p.campaign.approvalRef,p=>p.campaign.startsOn='2026-02-31',p=>p.campaign.endsBefore=day,p=>delete p.site.verificationRef,p=>p.board.easting+=31,p=>p.board.height=8,p=>p.board.yaw=Infinity,p=>p.board.northing=999999,p=>p.campaign.logo.mime='image/svg+xml',p=>p.campaign.logo.base64='http://attacker.example/p.png',p=>p.campaign.logo.base64='AAAA',p=>p.campaign.logo.base64='A'.repeat(262148),p=>delete p.campaign.logo,p=>p.campaign.displayName='<\nBad>',p=>p.status='cancelled']) {
  const a=mutation(mod);assert.equal(inspect(a).valid,false);assert.equal(active(a,day).length,0);
 }
});
test('duplicate slots rejected, wrong CRS rejected, map bounds and chunk filters respected',()=>{
 assert.equal(active(mutation((p,a)=>a.placements.push({...p})),day).length,0);assert.equal(active(mutation((p,a)=>a.frame.axis='z-north'),day).length,0);
 assert.equal(active(fixture(),day,{bounds:{minX:0,maxX:100,minZ:0,maxZ:100}}).length,0);
 assert.equal(active(fixture(),day,{bounds:{minX:-10,maxX:100,minZ:0,maxZ:100}}).length,1);
 assert.equal(active(fixture(),day,{include:()=>false}).length,0);
});
test('website targets require explicit business approval, HTTPS, no IP/credentials/query or fragments',()=>{
 const link=url=>({url,approval:'confirmed',approvalRef:'test-only-url'});
 assert.equal(approvedSponsorURL(link('https://example.com/shop')),'https://example.com/shop');
 for(const url of ['http://example.com','javascript:alert(1)','data:text/html,test','https://user:pass@example.com/','https://127.0.0.1/','https://[::1]/','https://localhost/','https://example.local/','https://example.com:444/','https://example.com/?utm_source=game','https://example.com/#test','https://example.com/\\evil','https://example.com/\n']) assert.equal(approvedSponsorURL(link(url)),null,url);
 assert.equal(approvedSponsorURL({url:'https://example.com',approval:'pending',approvalRef:'test'}),null);
 const a=mutation(p=>p.campaign.website=link('https://example.com/shop'));
 assert.equal(active(a,day)[0].externalWebsite,'https://example.com/shop');assert.ok(!('externalWebsite'in active(a,'2026-12-26')[0]));
 assert.equal(active(mutation(p=>p.campaign.website=link('https://evil.example/?track=1')),day).length,0);
});
test('virtual tour only local approved assets; no fabrication/remote material',()=>{
 const tour={approval:'confirmed',approvalRef:'test-tour-rights',scenes:[{id:'test-room',title:'Fiktive Testansicht',type:'equirectangular-360',image:{...img}}]};
 const a=mutation(p=>p.campaign.tour=tour);assert.equal(active(a,day)[0].tour[0].imageDataUri,'data:image/png;base64,'+img.base64);assert.ok(!('tour'in active(a,'2026-12-26')[0]));
 assert.equal(active(mutation(p=>p.campaign.tour={...tour,approval:'pending'}),day).length,0);
 assert.equal(active(mutation(p=>p.campaign.tour={...tour,scenes:[{...tour.scenes[0],image:{...img,base64:'https://example.com/tour.jpg'}}]}),day).length,0);
});
test('info panel does not invoke callback on creation or synthetic click; verified real-click path separate',()=>{
 const prior=globalThis.document;globalThis.document={createElement(tag){return {tag,children:[],setAttribute(){},append(node){this.children.push(node)},addEventListener(_,fn){this.click=fn}}}};
 try { const a=mutation(p=>p.campaign.website={url:'https://example.com/shop',approval:'confirmed',approvalRef:'test-link'});let opened=0;
 const panel=createSponsorInfoPanel(a,'synthetic-fixture',{now:day,openExternal:(url,id)=>{assert.equal(url,'https://example.com/shop');assert.equal(id,'synthetic-fixture');opened++}});assert.equal(opened,0);assert.equal(panel.children[1].textContent,'Website öffnen (extern)');panel.children[1].click({isTrusted:false});assert.equal(opened,0);panel.children[1].click({isTrusted:true});assert.equal(opened,1);assert.equal(createSponsorInfoPanel(a,'synthetic-fixture',{now:'2027-01-01'}),null);
 } finally {globalThis.document=prior}
});
test('real Three.js geometry: actual projected board, orientation, load/disposal and neutral fallback',async()=>{
 const THREE=await import('three');
 const s=new THREE.Scene();let requested=0;const loaded=new THREE.Texture({width:512,height:256});let disposed=0;loaded.addEventListener('dispose',()=>disposed++);
 const b=createSponsorBillboards(THREE,s,fixture(),{now:day,elevationAt:()=>10,createLabelTexture:()=>new THREE.Texture(),loadLogo:(uri,fn)=>{assert.ok(uri.startsWith('data:image/png;base64,'));requested++;fn(loaded);return loaded;}});
 assert.equal(b.count,1);assert.equal(requested,1);assert.equal(s.children.length,1);assert.equal(b.group.children[0].position.y,12.5);assert.equal(b.group.children[0].rotation.y,Math.PI/2);assert.equal(b.group.children[0].children.length,3);assert.equal(b.group.children[0].children[2].material.opacity,1);b.dispose();assert.equal(s.children.length,0);assert.equal(disposed,1);b.dispose();assert.equal(disposed,1);
 const empty=createSponsorBillboards(THREE,s,EMPTY_SPONSOR_MANIFEST,{now:day});assert.equal(empty.count,0);empty.dispose();
 const available=createSponsorBillboards(THREE,s,fixture(),{now:'2026-12-26',createLabelTexture:()=>new THREE.Texture(),loadLogo:()=>{throw new Error('expired logo fetched')}});assert.equal(available.count,1);available.dispose();
});
test('oversized embedded campaign pack fails before decode',()=>{
 const a=fixture();const large='A'.repeat(262144);const p=a.placements[0];a.placements=Array.from({length:49},(_,i)=>({...p,id:`test-${i}`,campaign:{...p.campaign,logo:{...p.campaign.logo,base64:large}}}));assert.deepEqual(inspect(a).accepted,[]);assert.match(inspect(a).errors[0],/asset budget/);
});
test('late logo load after chunk disposal cannot revive a disposed board',async()=>{
 const THREE=await import('three');
 const scene=new THREE.Scene();let late,disposals=0;const image=new THREE.Texture({width:512,height:256});image.addEventListener('dispose',()=>disposals++);
 const b=createSponsorBillboards(THREE,scene,fixture(),{now:day,createLabelTexture:()=>new THREE.Texture(),loadLogo:(uri,fn)=>{late=fn;return image;}});
 const logo=b.group.children[0].children[2];b.dispose();late(image);assert.equal(scene.children.length,0);assert.equal(logo.material.opacity,0);assert.equal(disposals,1);
});
