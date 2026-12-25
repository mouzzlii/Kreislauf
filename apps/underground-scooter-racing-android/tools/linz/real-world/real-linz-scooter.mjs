// Original, generic commuter scooter and helmeted rider, metre-scale geometry.
// Stylized physically based materials, no third-party model or brand assets.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const SCOOTER_SIZE=Object.freeze({
  wheelRadius:.127, wheelbase:1.04, handlebarWidth:.56, handlebarHeight:1.12,
  deckWidth:.17, deckLength:.78, deckHeight:.18,
});

export function makeDetailedScooter(THREE,{cockpitOnly=false}={}){
  const root=new THREE.Group(), buckets=new Map();
  root.name=cockpitOnly?'Meter-scale first-person scooter cockpit':'Metric commuter scooter and helmeted rider';
  const M=(name,color,roughness,metalness=0,extra={})=>{
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness,...extra});return m};
  const paint=M('satin petrol enamel',0x1d746c,.34,.24);
  const dark=M('powder-coated metal',0x22313a,.43,.45);
  const rubber=M('tire and grip rubber',0x12161a,.9);
  const tread=M('molded rubber detail',0x24292d,.83);
  const alloy=M('brushed aluminium',0xaeb8ba,.3,.78);
  const brake=M('steel brake rotor',0x65727b,.26,.81);
  const trim=M('technical textile charcoal',0x232e36,.82);
  const jacket=M('water-resistant petroleum textile',0x245d61,.74);
  const knees=M('textured fabric',0x36434b,.84);
  const shoe=M('leather and TPU',0x62615e,.72);
  const reflector=M('retroreflective trim',0xe8c5a1,.32,.35);
  const visor=M('smoked helmet visor',0x405565,.24,.18);
  const helmet=M('satin ceramic helmet',0xe0ded2,.32,.14);
  const skin=M('warm skin',0xb89476,.8);
  const headlamp=M('clear headlamp',0xe8f5fb,.15,.15,{emissive:0xc9e7f8,emissiveIntensity:.23});
  const redLamp=M('tail-light lens',0xc22022,.25,.19,{emissive:0x9d080e,emissiveIntensity:.5});
  const display=M('display glass',0x101c22,.15,.35);
  const displayLed=M('dashboard segments',0x79ccd4,.55,0,{emissive:0x306a76,emissiveIntensity:.5});
  const up=new THREE.Vector3(0,1,0);
  // Merge every rigid part by material. This keeps intricate geometry at one draw call
  // per material and avoids the overhead of one individual mesh per cable/bolt.
  function add(geo,mat,p=[0,0,0],rot=null,scale=[1,1,1]){
    let g=geo.index?geo.toNonIndexed():geo;
    if(g!==geo)geo.dispose();
    for(const name of Object.keys(g.attributes))if(name!=='position'&&name!=='normal')g.deleteAttribute(name);
    if(!g.attributes.normal)g.computeVertexNormals();
    const q=rot?.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot||[0,0,0])));
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p),q,new THREE.Vector3(...scale)));
    if(!buckets.has(mat))buckets.set(mat,[]);buckets.get(mat).push(g);
  }
  function round(p,d,m,r=.025,rot=null){add(new RoundedBoxGeometry(...d,1,r),m,p,rot)}
  function oval(p,r,m,rot=null,segments=12,rings=8){add(new THREE.SphereGeometry(1,segments,rings),m,p,rot,r)}
  function rod(a,b,r0,r1,m,n=10){
    const aa=new THREE.Vector3(...a),bb=new THREE.Vector3(...b),v=bb.clone().sub(aa),l=v.length();
    add(new THREE.CylinderGeometry(r1,r0,l,n,1),m,aa.addScaledVector(v,.5).toArray(),new THREE.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function cable(points,r,m){
    const c=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    add(new THREE.TubeGeometry(c,16,r,5,false),m);
  }
  // Rounded tread profile with a sidewall inset, unlike a primitive solid cylinder.
  function tire(z){
    const r=SCOOTER_SIZE.wheelRadius;
    const profile=[
      [0,-.035],[.078,-.035],[.099,-.0365],[.114,-.033],[.124,-.023],[r,-.01],
      [r,.01],[.124,.023],[.114,.033],[.099,.0365],[.078,.035],[0,.035],
    ].map(p=>new THREE.Vector2(...p));
    add(new THREE.LatheGeometry(profile,32),rubber,[0,r,z],[0,0,Math.PI/2]);
    // Low-profile circumferential tread detail. Actual tread height at most 1mm.
    for(const x of [-.018,.018])add(new THREE.TorusGeometry(.124,.002,5,32),tread,[x,r,z],[0,Math.PI/2,0]);
    rod([-.038,r,z],[.038,r,z],.081,.081,dark,24);
    for(const side of [-1,1]){
      add(new THREE.TorusGeometry(.076,.003,6,24),alloy,[side*.038,r,z],[0,Math.PI/2,0]);
      rod([side*.038,r,z],[side*.044,r,z],.029,.026,alloy,12);
      // Five exposed spokes, clearly distinct from tyre rubber.
      for(let angle=0;angle<Math.PI*2-.01;angle+=Math.PI*2/5){
        const s=Math.sin(angle),c=Math.cos(angle);
        rod([side*.039,r+s*.025,z+c*.025],[side*.039,r+s*.072,z+c*.072],.008,.012,alloy,6);
      }
    }
    const sx=z<0?-.048:.048;
    rod([sx-.002,r,z],[sx+.002,r,z],.056,.056,brake,24);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      oval([sx,r+Math.cos(a)*.041,z+Math.sin(a)*.041],[.003,.005,.005],dark,null,6,4);
    }
    rod([-.065,r,z],[.065,r,z],.013,.013,alloy,10);
  }
  tire(.52);tire(-.52);
  // Bent pressed-metal fender shell. The surface has finite physical thickness.
  function fender(z,from,to){
    const pos=[],idx=[],N=18,S=6,width=.088;
    for(let layer=0;layer<2;layer++)for(let i=0;i<=N;i++){
      const theta=from+(to-from)*i/N;
      for(let j=0;j<=S;j++){
        const f=j/S*2-1;
        const rad=.143+.008*(1-f*f)-layer*.003;
        pos.push(f*width/2,SCOOTER_SIZE.wheelRadius+Math.sin(theta)*rad,z+Math.cos(theta)*rad);
      }
    }
    const cols=S+1,rows=N+1,n=cols*rows;
    for(let i=0;i<N;i++)for(let j=0;j<S;j++){
      const a=i*cols+j,b=a+1,c=a+cols,d=c+1;
      idx.push(a,b,c,b,d,c, a+n,c+n,b+n,b+n,c+n,d+n);
    }
    for(let i=0;i<N;i++)for(const j of [0,S]){
      const a=i*cols+j,b=a+cols;
      if(j===0)idx.push(a,b,a+n,b,b+n,a+n);else idx.push(a,a+n,b,b,a+n,b+n);
    }
    for(const i of [0,N])for(let j=0;j<S;j++){
      const a=i*cols+j,b=a+1;
      if(i===0)idx.push(a,a+n,b,b,a+n,b+n);else idx.push(a,b,a+n,b,b+n,a+n);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setIndex(idx);g.computeVertexNormals();add(g,paint);
  }
  fender(.52,.28,2.38);fender(-.52,.38,2.87);
  // Scooter deck, anodized frame rail and embossed grip mat.
  round([0,.146,-.015],[.17,.085,.78],paint,.027);
  round([0,.192,-.035],[.152,.018,.70],rubber,.008);
  for(let i=0;i<15;i++)add(new THREE.BoxGeometry(.125,.003,.006),tread,[0,.203,-.346+i*.045]);
  for(const s of [-1,1]){
    round([s*.085,.15,-.035],[.005,.028,.66],alloy,.002);
    round([s*.088,.15,.172],[.006,.014,.049],reflector,.002);
    rod([s*.055,.156,-.40],[s*.060,.127,-.52],.026,.018,dark,10);
    rod([s*.058,.127,.52],[s*.027,.309,.54],.017,.022,dark,12);
    round([s*.061,.127,-.52],[.013,.051,.035],dark,.006);
  }
  round([0,.23,.37],[.105,.18,.17],paint,.03,[.31,0,0]);
  rod([0,.235,.425],[0,.997,.438],.036,.022,dark,16);
  rod([0,.997,.438],[0,1.114,.435],.025,.025,alloy,16);
  round([0,.74,.437],[.064,.061,.061],paint,.012);
  round([0,.786,.424],[.050,.075,.026],dark,.01);
  round([0,.999,.438],[.079,.066,.072],paint,.019);
  rod([-.285,1.111,.427],[.285,1.111,.427],.013,.013,alloy,14);
  for(const s of [-1,1]){
    rod([s*.185,1.111,.427],[s*.28,1.111,.427],.021,.021,rubber,14);
    rod([s*.28,1.111,.427],[s*.288,1.111,.427],.023,.023,dark,12);
    for(let i=0;i<5;i++){
      add(new THREE.TorusGeometry(.021,.0018,4,12),tread,[s*(.19+i*.019),1.111,.427],[0,Math.PI/2,0]);
    }
    cable([[s*.185,1.087,.425],[s*.21,1.077,.476],[s*.26,1.071,.473]],.006,brake);
  }
  round([0,1.132,.433],[.083,.019,.095],dark,.008,[-.10,0,0]);
  round([0,1.145,.435],[.065,.006,.071],display,.0025,[-.10,0,0]);
  for(let i=-1;i<=1;i++)add(new THREE.BoxGeometry(.006,.002,.023),displayLed,[i*.013,1.149,.429],[-.10,0,0]);
  round([0,1.04,.479],[.083,.043,.039],dark,.011);
  round([0,1.04,.502],[.067,.03,.008],headlamp,.004);
  round([0,.224,-.647],[.062,.025,.014],redLamp,.006);
  cable([[-.17,1.094,.445],[-.11,.947,.467],[-.05,.678,.48],[-.053,.377,.49],[-.049,.14,.56]],.006,rubber);
  cable([[.17,1.094,.445],[.09,.954,.44],[.055,.56,.451],[.03,.245,.37]],.0045,dark);

  // The actual rider is proportioned and posed around the scooter. Feet and hands
  // align with the physical deck and controls instead of floating above them.
  function limb(a,b,r0,r1,m,width=1,depth=1){
    const aa=new THREE.Vector3(...a),bb=new THREE.Vector3(...b),v=bb.clone().sub(aa),l=v.length();
    const pts=[[0,-l/2-r0*.65],[r0*.78,-l/2-r0*.48],[r0,-l/2],[r0*.97,-l*.28],[r0*.93,0],[r1,l/2],[r1*.84,l/2+r1*.42],[0,l/2+r1*.70]]
      .map(p=>new THREE.Vector2(...p));
    add(new THREE.LatheGeometry(pts,12),m,aa.addScaledVector(v,.5).toArray(),new THREE.Quaternion().setFromUnitVectors(up,v.normalize()),[width,1,depth]);
  }
  // One continuous curved elliptical panel for each trouser leg and jacket sleeve.
  // Local tangent frames avoid seams and artificial spherical "robot joints".
  function fabric(rows,mat,segments=16){
    const positions=[],indices=[];
    for(let i=0;i<rows.length;i++){
      const [x,y,z,rx,rz]=rows[i],c=new THREE.Vector3(x,y,z);
      const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)];
      const t=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      const u=new THREE.Vector3(1,0,0).addScaledVector(t,-t.x).normalize();
      const v=new THREE.Vector3().crossVectors(t,u).normalize();
      for(let j=0;j<segments;j++){
        const angle=2*Math.PI*j/segments;
        positions.push(...c.clone().addScaledVector(u,Math.cos(angle)*rx).addScaledVector(v,Math.sin(angle)*rz).toArray());
      }
    }
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<segments;j++){
      const a=i*segments+j,b=i*segments+(j+1)%segments,c=a+segments,d=b+segments;
      indices.push(a,b,c,b,d,c);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setIndex(indices);g.computeVertexNormals();add(g,mat);
  }
  function helmetVisor(){
    const pos=[],idx=[],rows=9,cols=24;
    for(let i=0;i<=rows;i++){
      const p=-.48+i*.096;
      for(let j=0;j<=cols;j++){
        const t=-1.24+j*(2.48/cols);
        const phi=p+.065*Math.abs(Math.sin(t));
        pos.push(.125*Math.cos(phi)*Math.sin(t),1.776+.136*Math.sin(phi),-.002+.139*Math.cos(phi)*Math.cos(t));
      }
    }
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const a=i*(cols+1)+j,b=a+1,c=a+cols+1,d=c+1;
      idx.push(a,b,c,b,d,c);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setIndex(idx);g.computeVertexNormals();add(g,visor);
  }
  // Omit body surfaces that could occlude the first-person optical center.
  if(!cockpitOnly){
  // Hips, lower and upper torso and padded shoulders; layered seam and pocket details.
  oval([0,1.062,-.122],[.17,.102,.107],trim,[.15,0,0]);
  oval([0,1.118,-.103],[.167,.052,.118],jacket,[.13,0,0],18,8);
  const torsoProfile=[
    [0,1.067],[.119,1.066],[.152,1.11],[.161,1.19],[.177,1.29],
    [.194,1.4],[.214,1.49],[.218,1.535],[.197,1.57],[.11,1.594],[.075,1.603],[0,1.604]
  ].map(p=>new THREE.Vector2(p[0],p[1]-1.33));
  add(new THREE.LatheGeometry(torsoProfile,18),jacket,[0,1.33,-.073],[.16,0,0],[1,1,.65]);
  // Back panel and shoulder yoke, slight contour with a shallow ridge
  
  
  round([0,1.134,-.187],[.258,.033,.016],trim,.008);
  // Jacket seams, zip and reflective rear details.
  cable([[0,1.15,.025],[0,1.35,.052],[0,1.55,.064]],.0036,trim);
  for(const side of [-1,1]){
    cable([[side*.149,1.14,-.121],[side*.163,1.31,-.149],[side*.181,1.49,-.164]],.0041,trim);
    cable([[side*.064,1.258,.025],[side*.106,1.234,.015],[side*.139,1.21,-.019]],.004,trim);
    round([side*.068,1.48,-.195],[.084,.011,.007],reflector,.003,[.13,0,side*.08]);
  }
  }
  // Asymmetric commuting stance. Both shoe soles sit on the deck mat.
  for(const [side,zFoot,zKnee] of [[-1,-.221,-.165],[1,.126,.135]]){
    const hip=[side*.094,1.043,-.119],knee=[side*.104,.658,zKnee],ankle=[side*.057,.278,zFoot-.025];
    const interp=(a,b,t,rx,rz)=>[...a.map((v,i)=>v+(b[i]-v)*t),rx,rz];
    fabric([
      [hip[0],hip[1]+.045,hip[2],.083,.092], [...hip,.091,.092],
      interp(hip,knee,.24,.086,.084),interp(hip,knee,.54,.078,.073),interp(hip,knee,.84,.069,.069),
      [...knee,.068,.074],interp(knee,ankle,.16,.063,.071),interp(knee,ankle,.43,.060,.065),
      interp(knee,ankle,.72,.050,.054),[...ankle,.045,.044],[ankle[0],ankle[1]-.015,ankle[2],.044,.042]
    ],trim);

    const footX=side*.054;
    round([footX,.213,zFoot+.016],[.088,.022,.228],rubber,.010);
    round([footX,.24,zFoot+.024],[.084,.049,.21],shoe,.022);
    oval([footX,.263,zFoot-.040],[.043,.061,.081],shoe,[.11,0,0]);
    round([footX,.232,zFoot+.081],[.084,.018,.081],trim,.008);
    for(let j=0;j<3;j++)round([footX,.278-j*.004,zFoot+.015+j*.024],[.041,.005,.006],reflector,.002);
  }
  if(!cockpitOnly){
  // Neck and helmet including visor, seam, and strap.
  rod([0,1.564,-.015],[0,1.653,.005],.065,.064,skin,14);
  oval([0,1.737,.015],[.104,.126,.104],skin,[.1,0,0],14,10);
  oval([0,1.776,-.002],[.123,.133,.137],helmet,[.07,0,0],22,13);
  helmetVisor();
  oval([0,1.69,.035],[.094,.044,.095],helmet,[.03,0,0],16,8);
  cable([[-.108,1.753,.065],[-.102,1.812,.032],[0,1.857,.011],[.102,1.812,.032],[.108,1.753,.065]],.0028,dark);
  for(const side of [-1,1]){
    oval([side*.119,1.75,.028],[.008,.021,.022],dark,null,10,6);
    cable([[side*.11,1.736,-.015],[side*.086,1.663,.034],[side*.036,1.648,.081]],.005,trim);
  }
  }
  for(const side of [-1,1]){
    // Upper arm and forearm have different cross sections for natural silhouette.
    const shoulder=[side*.195,1.506,-.043],elbow=[side*.253,1.31,.155],hand=[side*.238,1.11,.407];
    const interp=(a,b,t,rx,rz)=>[...a.map((v,i)=>v+(b[i]-v)*t),rx,rz];
    fabric([
      ...(cockpitOnly?[]:[[side*.14,1.523,-.063,.047,.061]]),[...shoulder,.072,.076],
      interp(shoulder,elbow,.3,.071,.070),interp(shoulder,elbow,.66,.062,.064),
      [...elbow,.057,.058],interp(elbow,hand,.30,.054,.051),interp(elbow,hand,.62,.045,.044),
      interp(elbow,hand,.86,.036,.038),[...hand,.034,.034]
    ],jacket);
    const wrist=hand.map((v,i)=>v+(elbow[i]-v)*.11);
    limb(wrist,hand,.040,.035,trim);
    oval([side*.24,1.111,.418],[.038,.033,.045],trim,[.25,side*.14,0]);
    round([side*.24,1.133,.425],[.055,.013,.047],knees,.005);
    oval([side*.216,1.092,.432],[.017,.020,.023],trim,null,10,6);
  }
  if(!cockpitOnly){
  // Compact fabric commuter backpack with rounded edges, seams and fitted straps.
  round([0,1.405,-.224],[.274,.321,.134],trim,.049,[.12,0,0]);
  round([0,1.360,-.295],[.227,.179,.038],knees,.025,[.12,0,0]);
  cable([[-.106,1.433,-.299],[-.045,1.438,-.31],[.045,1.438,-.31],[.106,1.433,-.299]],.0033,dark);
  round([0,1.442,-.314],[.012,.025,.006],alloy,.0025);
  for(const s of [-1,1]){
    cable([[s*.098,1.548,-.222],[s*.120,1.561,-.075],[s*.145,1.522,.039],[s*.142,1.38,.05],[s*.127,1.255,.002],[s*.119,1.256,-.154]],.015,trim);
    round([s*.143,1.404,.06],[.031,.037,.009],dark,.004);
  }
  round([0,1.345,-.316],[.092,.014,.006],reflector,.002);
  // A shallow rear helmet reflector is legible from the chase view.
  round([0,1.786,-.138],[.055,.019,.006],reflector,.002);
  }
  let triangles=0;
  for(const [mat,parts] of buckets){
    const geo=mergeGeometries(parts,false);
    if(!geo)throw new Error('Failed to merge scooter material '+mat.name);
    for(const p of parts)p.dispose();
    geo.computeBoundingBox();geo.computeBoundingSphere();
    triangles+=geo.attributes.position.count/3;
    const mesh=new THREE.Mesh(geo,mat);mesh.name=mat.name;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
  }
  root.userData={dimensionsMetres:SCOOTER_SIZE,originalModel:true,cockpitOnly,triangleCount:triangles,materialMeshes:root.children.length};
  return root;
}
