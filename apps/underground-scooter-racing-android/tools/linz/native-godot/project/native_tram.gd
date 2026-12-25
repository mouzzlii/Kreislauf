extends Node3D
## Local prototype Bim: authored model, source ground relation, no real timetable.
const SECTIONS:=7
const SECTION_LENGTH:=5.8
const WIDTH:=2.3
const BODY_HALF_LENGTH:=2.9
const BODY_HALF_WIDTH:=1.15
const PLAYER_MARGIN:=.85
const LIMIT_SPEED:=6.0
const DWELL:=5.0
var source: Dictionary
var route: Array
var route_length: float
var stop_s: float
var distance: float
var speed:=0.0
var direction:=1.0
var dwell_left:=0.0
var stopped_at_platform:=false
var yielded:=false
var enabled:=false
var models: Array[AnimatableBody3D]=[]
var mats: Dictionary={}
var rail_triangles:=0
var rail_strips:=0
var player: CharacterBody3D
var current_poses: Array[Transform3D]=[]
var stop_count:=0
var end_count:=0
var body_mesh_batches:=0

func material(color:Color,metal:=0.0,rough:=.65)->StandardMaterial3D:
	var key:=str(color)+str(metal)+str(rough)
	if not mats.has(key):
		var m:=StandardMaterial3D.new()
		m.albedo_color=color
		m.metallic=metal
		m.roughness=rough
		mats[key]=m
	return mats[key]

func initialize(rider:CharacterBody3D)->bool:
	player=rider
	var raw=JSON.parse_string(FileAccess.get_file_as_string("res://tram-render.json"))
	if not raw is Dictionary: return false
	source=raw
	if source.get("schema",0)!=1 or absf(float(source.get("gaugeM",0))-.9)>.001: return false
	route=source.route.samples
	route_length=float(source.route.lengthM)
	stop_s=float(source.route.stopDistanceM)
	if route.size()<20 or route_length<80 or stop_s<30 or stop_s>route_length-30: return false
	_build_rails(source.railSegments)
	for i in SECTIONS: _build_section(i)
	# Enter from the genuine southern ground corridor; no bridge traversal.
	# Initial distance is deliberately well south of the plaza spawning rider.
	distance=route_length-25.0
	direction=-1.0
	current_poses=poses_at(distance)
	_apply_poses(current_poses)
	enabled=true
	print("NATIVE_TRAM_READY strips=",rail_strips," triangles=",rail_triangles," relation=",source.route.osmRelationId," length_m=",route_length," stop_m=",stop_s," segments=",models.size()," body_batches=",body_mesh_batches)
	return true

func _build_rails(strips:Array)->void:
	var surf:=SurfaceTool.new()
	surf.begin(Mesh.PRIMITIVE_TRIANGLES)
	for strip in strips:
		var verts:Array=strip.pairedEdgeVertices
		if verts.size()<4 or verts.size()%2!=0: continue
		rail_strips+=1
		for k in range(0,verts.size()-2,2):
			var a:=_vec(verts[k]);var b:=_vec(verts[k+1]);var c:=_vec(verts[k+2]);var d:=_vec(verts[k+3])
			# Winding for Godot is clockwise viewed from the front. Material
			# culling intentionally disabled because source way direction varies.
			for p in [a,c,b,b,c,d]:
				surf.set_normal(Vector3.UP)
				surf.add_vertex(p)
			rail_triangles+=2
	var mesh:=MeshInstance3D.new()
	mesh.name="OSM_900mm_Rails_VisualOnly"
	mesh.mesh=surf.commit()
	var steel:=material(Color(0.39,.42,.43),.85,.34)
	steel.cull_mode=BaseMaterial3D.CULL_DISABLED
	mesh.material_override=steel
	mesh.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mesh)

func _vec(a:Array)->Vector3:
	return Vector3(float(a[0]),float(a[1]),float(a[2]))

func _box(parent:Node3D,size:Vector3,pos:Vector3,color:Color,metal:=0.0,rough:=.65)->void:
	var o:=MeshInstance3D.new()
	var geom:=BoxMesh.new()
	geom.size=size
	o.mesh=geom
	o.material_override=material(color,metal,rough)
	o.position=pos
	parent.add_child(o)

func _build_section(i:int)->void:
	var body:=AnimatableBody3D.new()
	body.name="BimSection%02d"%i
	body.sync_to_physics=false
	body.collision_layer=1
	body.collision_mask=0
	add_child(body)
	models.append(body)
	var face:=i==0 or i==SECTIONS-1
	var sign_z:=-1 if i==0 else 1
	var ivory:=Color(.88,.9,.9)
	var window:=Color(.11,.18,.22)
	var orange:=Color(.86,.25,.055)
	var under:=Color(.18,.2,.22)
	# All geometry independently authored, train-inspired design not a scan,
	# no Linz AG branding/trade dress endorsement/supplied model.
	_box(body,Vector3(2.24,2.77,5.55),Vector3(0,1.61,0),ivory,.18,.42)
	_box(body,Vector3(2.29,.94,5.51),Vector3(0,2.08,0),window,.26,.24)
	_box(body,Vector3(2.30,.17,5.54),Vector3(0,.94,0),orange,.16,.43)
	_box(body,Vector3(2.16,.22,5.4),Vector3(0,3.04,0),Color(.66,.69,.70),.34,.4)
	_box(body,Vector3(1.86,.34,5.44),Vector3(0,.29,0),under,.21,.53)
	# Individual window divisions and passenger door outlines on both sides.
	for side in [-1,1]:
		for stripe_z in [-1.76,-.88,0,.88,1.76]:
			_box(body,Vector3(.028,.96,.045),Vector3(side*1.153,2.07,stripe_z),ivory)
		if not face:
			for dz in [-.42,.42]:
				_box(body,Vector3(.028,1.91,.042),Vector3(side*1.154,1.6,.64+dz),under)
			_box(body,Vector3(.025,.038,.86),Vector3(side*1.154,.64,.64),under)
			_box(body,Vector3(.025,.038,.86),Vector3(side*1.154,2.56,.64),under)
			_box(body,Vector3(.027,.19,.04),Vector3(side*1.155,1.33,.68),orange)
	if face:
		_box(body,Vector3(1.98,.82,.055),Vector3(0,2.09,sign_z*2.801),window,.3,.2)
		_box(body,Vector3(1.42,.17,.057),Vector3(0,2.63,sign_z*2.801),under,.1,.4)
		for x in [-.72,.72]:
			_box(body,Vector3(.23,.18,.06),Vector3(x,.81,sign_z*2.81),Color(1,.92,.72),.2,.25)
		var display:=Label3D.new()
		display.text="2  |  Hauptplatz"
		display.font_size=33
		display.pixel_size=.0035
		display.modulate=Color(1,.7,.14)
		display.position=Vector3(0,2.63,sign_z*2.839)
		display.rotation.y=0 if sign_z==1 else PI
		body.add_child(display)
	else:
		_box(body,Vector3(2.04,2.28,.24),Vector3(0,1.58,-2.82),under)
	if i==3:
		# Representational roof-current collector, not physical overhead wire.
		_box(body,Vector3(.9,.15,1.25),Vector3(0,3.23,0),under,.4,.35)
		for side in [-1,1]:
			var brace:=Node3D.new();body.add_child(brace);brace.position=Vector3(0,3.48,side*.4);brace.rotation.x=side*.65
			_box(brace,Vector3(.12,.82,.12),Vector3.ZERO,under,.4,.35)
		_box(body,Vector3(1.24,.10,.13),Vector3(0,3.78,0),under,.4,.35)
	var shape:=CollisionShape3D.new()
	var bounds:=BoxShape3D.new()
	bounds.size=Vector3(2.30,2.90,5.68)
	shape.shape=bounds
	shape.position=Vector3(0,1.60,0)
	body.add_child(shape)
	_batch_body_meshes(body)

func _batch_body_meshes(body:AnimatableBody3D)->void:
	# Each car moves independently; merge same-material static components
	# into a handful of meshes instead of hundreds of per-piece draw calls.
	var batches:Dictionary={}
	for item in body.find_children("*","MeshInstance3D",true,false):
		var m:=item as MeshInstance3D
		var mat:=m.material_override as StandardMaterial3D
		if not batches.has(mat):
			var st:=SurfaceTool.new()
			st.begin(Mesh.PRIMITIVE_TRIANGLES)
			st.set_material(mat)
			batches[mat]=st
		var batch:SurfaceTool=batches[mat]
		batch.append_from(m.mesh,0,body.global_transform.affine_inverse()*m.global_transform)
		m.queue_free()
	for mat in batches:
		var n:=MeshInstance3D.new()
		n.mesh=batches[mat].commit()
		body.add_child(n)
		body_mesh_batches+=1

func point_at(s:float)->Vector3:
	s=clampf(s,0,route_length)
	var lo:=0;var hi:=route.size()-1
	while hi-lo>1:
		var mid:=(lo+hi)>>1
		if float(route[mid][0])<=s: lo=mid
		else: hi=mid
	var a:Array=route[lo];var b:Array=route[hi]
	var u:=clampf((s-float(a[0]))/maxf(.00001,float(b[0])-float(a[0])),0,1)
	return Vector3(float(a[1]),float(a[2]),float(a[3])).lerp(Vector3(float(b[1]),float(b[2]),float(b[3])),u)

func poses_at(s:float)->Array[Transform3D]:
	var result:Array[Transform3D]=[]
	for i in SECTIONS:
		var d:=s+(i-3)*SECTION_LENGTH
		var p:=point_at(d)
		var a:=point_at(d-SECTION_LENGTH*.43);var b:=point_at(d+SECTION_LENGTH*.43)
		var axis:=b-a
		var yaw:=atan2(axis.x,axis.z)
		var pitch:=atan2(axis.y,Vector2(axis.x,axis.z).length())
		result.append(Transform3D(Basis(Vector3.UP,yaw)*Basis(Vector3.RIGHT,-pitch),p+Vector3.UP*.075))
	return result

func clear_player(poses:Array[Transform3D],position:Vector3)->bool:
	for pose in poses:
		var p:Vector3=pose.affine_inverse()*position
		if absf(p.x)<=BODY_HALF_WIDTH+PLAYER_MARGIN and absf(p.z)<=BODY_HALF_LENGTH+PLAYER_MARGIN and p.y>=-.8 and p.y<4.2:return false
	return true

func _apply_poses(poses:Array[Transform3D])->void:
	for i in models.size(): models[i].transform=poses[i]

func tick(dt:float)->void:
	if not enabled or not is_instance_valid(player): return
	dt=clampf(dt,0,.05)
	if dwell_left>0:
		dwell_left=maxf(0,dwell_left-dt)
		speed=0
		return
	# Full vehicle stays on actual layer-0 route. At each preview endpoint,
	# reverse on the identical path (fictional local test, not service schedule).
	var end:=route_length-25.0 if direction>0 else 25.0
	var remaining:=absf(end-distance)
	var approaching_stop:=not stopped_at_platform and (stop_s-distance)*direction>=0
	if approaching_stop:remaining=minf(remaining,absf(stop_s-distance))
	var target:=minf(LIMIT_SPEED,sqrt(maxf(0,remaining)*2*1.5))
	speed=move_toward(speed,target,dt*1.5)
	var move:=minf(remaining,speed*dt)
	if remaining<.035:move=remaining
	var next:=distance+move*direction
	var candidate:=poses_at(next)
	# Movement and collider updates are synchronized before scooter physics.
	# Conservative margin exceeds 6m/s * 0.05s max update and rider capsule.
	if not clear_player(candidate,player.position):
		speed=0
		yielded=true
		return
	yielded=false
	distance=next
	current_poses=candidate
	_apply_poses(candidate)
	if approaching_stop and absf(distance-stop_s)<.035:
		stopped_at_platform=true
		stop_count+=1
		dwell_left=DWELL
		speed=0
	elif absf(distance-end)<.035:
		direction=-direction
		stopped_at_platform=false
		end_count+=1
		dwell_left=DWELL
		speed=0
