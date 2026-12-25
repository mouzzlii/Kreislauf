extends Node3D
const Joy = preload("res://joystick.gd")
var body: CharacterBody3D
var bim: Node3D
var scooter: Node3D
var rider_mesh: Node3D
var cockpit_mesh: Node3D
var camera: Camera3D
var joy: Control
var speed: float = 0.0
var heading: float = 0.0
var camera_heading: float = 0.0
var drive_basis: float = 0.0
var look_yaw: float = 0.0
var look_pitch: float = 0.10
var drive_mode := "direction"
var view_mode := "first"
var auto_follow := true
var manual_hold: float = 0
var held_drive := false
var snap_view := true
var swap: Button
var mode_button: Button
var view_button: Button
var follow_button: Button
var hud: Label
var viewport_ui: Control
var spawn := Vector3.ZERO
var start_heading: float = 0.0
var bounds := Rect2()
var colliders := 0
var surface_count := 0
var selftest := false
var ready_game := false
var config := ConfigFile.new()
const BODY_HALF := .71
const EYE_HEIGHT := 1.69
const MAX_SPEED := 9.72
const ACCELERATION := 13.0
const BRAKING := 34.0
const NEUTRAL_BRAKE := 42.0
const LOOK_RELEASE_DELAY := 1.15

func _ready() -> void:
	selftest = "--selftest" in OS.get_cmdline_user_args()
	var sector: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://sector.json"))
	var a: Array = sector.spawn
	spawn=Vector3(a[0],a[1]+BODY_HALF+.01,a[2])
	# The original monument is the initial geographic reference.
	var monument:=Vector3(4.165,0,13.119)
	start_heading=atan2(monument.x-spawn.x,monument.z-spawn.z)
	var b: Dictionary=sector.terrainBounds
	var o: Array=sector.origin
	bounds=Rect2(b.minX-o[0]+1,b.minZ-o[2]+1,b.maxX-b.minX-2,b.maxZ-b.minZ-2)
	var loader := GLTFDocument.new()
	var state := GLTFState.new()
	var err := loader.append_from_file("res://city.glb",state)
	if err!=OK:
		push_error("GLB load failed: %s"%err)
		get_tree().quit(2)
		return
	var asset:=loader.generate_scene(state)
	add_child(asset)
	for n in asset.find_children("*","MeshInstance3D",true,false):
		var m:=n as MeshInstance3D
		surface_count+=m.mesh.get_surface_count()
		var mesh_name:=str(m.name).to_lower()
		# Street paving is a thin visual overlay on the DGM collision floor.
		# The detailed monument is rendered from source LoD3; collision uses a
		# conservative proxy from the exact projected source floor outline.
		if mesh_name.begins_with("surface_") or (mesh_name.begins_with("monument_") and not mesh_name.begins_with("monument_collision")):
			continue
		if mesh_name.begins_with("monument_collision"): m.visible=false
		var static_body:=StaticBody3D.new()
		var shape:=CollisionShape3D.new()
		var tris:=m.mesh.create_trimesh_shape()
		tris.backface_collision=true
		shape.shape=tris
		m.add_child(static_body)
		static_body.add_child(shape)
		colliders+=1
	add_scene_lighting()
	add_player()
	bim=preload("res://native_tram.gd").new()
	bim.name="LinzBimDemonstrator"
	add_child(bim)
	if not bim.initialize(body):
		push_error("Tram source invalid; Bim disabled")
	add_ui()
	ready_game=true
	print("NATIVE_READY meshes=",colliders," surfaces=",surface_count," spawn=",spawn)
	if selftest: call_deferred("run_test")
func add_scene_lighting() -> void:
	preload("res://native_lighting.gd").configure(self)

func part(parent: Node3D, size: Vector3, pos: Vector3, color: Color) -> MeshInstance3D:
	var mesh:=BoxMesh.new()
	mesh.size=size
	var m:=StandardMaterial3D.new()
	m.albedo_color=color
	m.roughness=.45
	var n:=MeshInstance3D.new()
	n.mesh=mesh
	n.material_override=m
	n.position=pos
	parent.add_child(n)
	return n
func cylinder(parent: Node3D,radius:float,height:float,pos:Vector3,color:Color) -> MeshInstance3D:
	var m:=CylinderMesh.new()
	m.top_radius=radius
	m.bottom_radius=radius
	m.height=height
	m.radial_segments=24
	var mat:=StandardMaterial3D.new()
	mat.albedo_color=color
	mat.roughness=.52
	var n:=MeshInstance3D.new()
	n.mesh=m
	n.position=pos
	n.material_override=mat
	parent.add_child(n)
	return n
func add_player() -> void:
	body=CharacterBody3D.new()
	body.name="PlayerScooter"
	body.floor_snap_length=.4
	body.floor_max_angle=deg_to_rad(48)
	add_child(body)
	body.position=spawn
	var cap:=CapsuleShape3D.new()
	cap.radius=.37
	cap.height=1.42
	var shape:=CollisionShape3D.new()
	shape.shape=cap
	body.add_child(shape)
	scooter=Node3D.new()
	scooter.position.y=-.71
	body.add_child(scooter)
	var model=preload("res://native_scooter_mesh.gd")
	rider_mesh=model.load_model(false)
	cockpit_mesh=model.load_model(true)
	if not is_instance_valid(rider_mesh) or not is_instance_valid(cockpit_mesh):
		push_error("Native scooter model not available")
		get_tree().quit(4)
		return
	scooter.add_child(rider_mesh)
	scooter.add_child(cockpit_mesh)

	heading=start_heading
	camera_heading=heading
	drive_basis=heading
	body.rotation.y=heading
	camera=Camera3D.new()
	camera.near=.08
	camera.far=250
	add_child(camera)
	camera.current=true
	update_camera(1)
func add_ui() -> void:
	var layer:=CanvasLayer.new()
	add_child(layer)
	viewport_ui=Control.new()
	layer.add_child(viewport_ui)
	viewport_ui.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	viewport_ui.mouse_filter=Control.MOUSE_FILTER_IGNORE
	joy=Joy.new()
	viewport_ui.add_child(joy)
	joy.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	joy.mouse_filter=Control.MOUSE_FILTER_IGNORE
	joy.drag_view.connect(func(delta:Vector2):
		manual_look(-delta.x*.008,delta.y*.004))
	if not selftest and config.load("user://controls.cfg")==OK:
		joy.swapped=config.get_value("controls","swapped",false)
		drive_mode=config.get_value("controls","drive_mode","direction")
		view_mode=config.get_value("controls","view_mode","first")
		auto_follow=config.get_value("controls","auto_follow",true)
	if drive_mode not in ["direction","classic"]: drive_mode="direction"
	if view_mode not in ["first","third"]: view_mode="first"
	joy.drive_mode=drive_mode
	hud=Label.new()
	viewport_ui.add_child(hud)
	hud.position=Vector2(12,10)
	hud.add_theme_font_size_override("font_size",19)
	hud.add_theme_color_override("font_shadow_color",Color.BLACK)
	hud.add_theme_constant_override("shadow_offset_x",2)
	hud.add_theme_constant_override("shadow_offset_y",2)
	swap=make_button(func():
		joy.clear()
		held_drive=false
		joy.swapped=not joy.swapped
		joy.queue_redraw()
		refresh_buttons()
		save_controls())
	mode_button=make_button(func(): set_drive_mode("classic" if drive_mode=="direction" else "direction"))
	view_button=make_button(func(): set_view_mode("third" if view_mode=="first" else "first"))
	follow_button=make_button(func(): set_auto_follow(not auto_follow))
	var source:=Label.new()
	source.name="SourceAttribution"
	source.mouse_filter=Control.MOUSE_FILTER_IGNORE
	viewport_ui.add_child(source)
	source.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE)
	source.offset_top=-34
	source.offset_bottom=-3
	source.offset_left=10
	source.offset_right=-10
	source.clip_text=true
	source.text="© OpenStreetMap contributors · ODbL\n3d.linz.at · DORIS DGM0,5m · CC BY 4.0"
	source.add_theme_font_size_override("font_size",12)
	source.add_theme_color_override("font_shadow_color",Color.BLACK)
	source.add_theme_constant_override("shadow_offset_y",1)
	viewport_ui.resized.connect(layout_controls)
	layout_controls()
	refresh_buttons()
	apply_view_visibility()

func make_button(callback:Callable) -> Button:
	var b:=Button.new()
	viewport_ui.add_child(b)
	b.focus_mode=Control.FOCUS_NONE
	b.add_theme_font_size_override("font_size",15)
	b.pressed.connect(callback)
	return b
func layout_controls() -> void:
	if not is_instance_valid(swap): return
	var w:=viewport_ui.size.x
	var bw:=minf(158,maxf(94,(w-32)/3))
	var buttons: Array[Button]=[view_button,follow_button,mode_button,swap]
	# A two-by-two toolbar avoids overlap with the speed readout in portrait.
	var cols:=4 if w>=850 else 2
	for i in buttons.size():
		var col:=i%cols
		var row:=floori(float(i)/cols)
		buttons[i].position=Vector2(w-10-(col+1)*(bw+5),10+row*49)
		buttons[i].size=Vector2(bw,44)
	joy.clear()
	held_drive=false
func refresh_buttons() -> void:
	if not is_instance_valid(swap): return
	swap.text="Sticks R/L" if joy.swapped else "Sticks L/R"
	mode_button.text="360°" if drive_mode=="direction" else "Klassisch"
	view_button.text="Außenansicht" if view_mode=="first" else "Ich-Ansicht"
	follow_button.text="Auto-Blick EIN" if auto_follow else "Auto-Blick AUS"
func save_controls() -> void:
	if selftest: return
	config.set_value("controls","swapped",joy.swapped)
	config.set_value("controls","drive_mode",drive_mode)
	config.set_value("controls","view_mode",view_mode)
	config.set_value("controls","auto_follow",auto_follow)
	config.save("user://controls.cfg")
func set_drive_mode(mode:String) -> void:
	if mode not in ["direction","classic"] or mode==drive_mode: return
	drive_mode=mode
	joy.drive_mode=mode
	joy.clear()
	held_drive=false
	speed=0
	refresh_buttons()
	joy.queue_redraw()
	save_controls()
func set_view_mode(mode:String) -> void:
	if mode not in ["first","third"] or mode==view_mode: return
	view_mode=mode
	look_pitch=.10 if mode=="first" else .23
	snap_view=true
	apply_view_visibility()
	refresh_buttons()
	save_controls()
func apply_view_visibility() -> void:
	if is_instance_valid(rider_mesh): rider_mesh.visible=view_mode=="third"
	if is_instance_valid(cockpit_mesh): cockpit_mesh.visible=view_mode=="first"
	if is_instance_valid(camera): camera.near=.08 if view_mode=="first" else .12
func set_auto_follow(value:bool) -> void:
	auto_follow=value
	refresh_buttons()
	save_controls()
func reset_camera() -> void:
	camera_heading=heading
	drive_basis=camera_heading if not held_drive else drive_basis
	look_yaw=0
	look_pitch=.10 if view_mode=="first" else .23
	manual_hold=0
	snap_view=true
func angle_delta(target:float,current:float) -> float:
	return wrapf(target-current,-PI,PI)
func manual_look(yaw_delta:float,pitch_delta:float) -> void:
	if absf(yaw_delta)+absf(pitch_delta)<.00001: return
	camera_heading=wrapf(camera_heading+yaw_delta,-PI,PI)
	# Deliberate manual yaw changes the held movement basis. Automatic follow
	# never modifies it, avoiding the classic sideways-stick feedback spiral.
	if held_drive and drive_mode=="direction": drive_basis=wrapf(drive_basis+yaw_delta,-PI,PI)
	look_pitch=clampf(look_pitch+pitch_delta,-.65 if view_mode=="first" else .04,1.05)
	manual_hold=LOOK_RELEASE_DELAY
func _physics_process(dt: float) -> void:
	if not ready_game: return
	if is_instance_valid(bim): bim.tick(dt)
	var drive_slot:=1 if joy.swapped else 0
	var look_slot:=0 if joy.swapped else 1
	var drive: Vector2=joy.axes[drive_slot]
	var look: Vector2=joy.axes[look_slot]
	drive.x+=float(Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT))-float(Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT))
	drive.y+=float(Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN))-float(Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP))
	drive=drive.limit_length(1)
	var active_drive:bool=joy.pointer[drive_slot]!=-1 or drive.length()>.001
	if active_drive and not held_drive: drive_basis=camera_heading
	held_drive=active_drive
	var manual_active:bool=joy.pointer[look_slot]!=-1 or joy.mouse_look
	if manual_active:
		manual_hold=LOOK_RELEASE_DELAY
		manual_look(-look.x*dt*2.35,look.y*dt*.95)
	else:
		manual_hold=maxf(0,manual_hold-dt)
	if drive_mode=="direction":
		var magnitude:=drive.length()
		if magnitude>.001:
			var screen:=drive/magnitude
			var vec:=Vector2(sin(drive_basis)*-screen.y-cos(drive_basis)*screen.x,cos(drive_basis)*-screen.y+sin(drive_basis)*screen.x)
			var desired:=atan2(vec.x,vec.y)
			var delta:=angle_delta(desired,heading)
			var turn_rate:=lerpf(10,6.2,clampf(absf(speed)/MAX_SPEED,0,1))
			heading=wrapf(heading+clampf(delta,-turn_rate*dt,turn_rate*dt),-PI,PI)
			var err:=absf(angle_delta(desired,heading))
			var target:=MAX_SPEED*pow(magnitude,1.35)*pow(maxf(0,cos(err)),3)
			speed=move_toward(maxf(0,speed),target,dt*(ACCELERATION if speed<target else BRAKING))
			if err>PI*.5: speed=0
		else: speed=move_toward(speed,0,NEUTRAL_BRAKE*dt)
	else:
		var throttle:=clampf(-drive.y,-1,1)
		var target:=throttle*(12.5 if throttle>=0 else 3.5)
		speed=move_toward(speed,target,dt*(5.2 if absf(throttle)>.05 else 12.0))
		heading=wrapf(heading-drive.x*dt*(1.9 if absf(speed)>0.3 else 1.2)*(1 if speed>=0 else -1),-PI,PI)
	body.rotation.y=heading
	body.velocity.x=sin(heading)*speed
	body.velocity.z=cos(heading)*speed
	body.velocity.y=body.velocity.y-dt*18 if not body.is_on_floor() else -0.5
	body.move_and_slide()
	if body.get_slide_collision_count()>0:
		for i in body.get_slide_collision_count():
			if body.get_slide_collision(i).get_normal().y<.38: speed=move_toward(speed,0,dt*40)
	var p:=body.position
	if not bounds.has_point(Vector2(p.x,p.z)) or p.y<-4:
		body.position=spawn
		speed=0
		body.velocity=Vector3.ZERO
		heading=start_heading
		body.rotation.y=heading
		reset_camera()
	# Only moving player with a released look stick may trigger intelligent
	# recentering. A stopped observer keeps manually selected world direction.
	if auto_follow and not manual_active and manual_hold<=0 and absf(speed)>.45:
		var follow_heading:=heading if speed>=0 else wrapf(heading+PI,-PI,PI)
		var responsiveness:=lerpf(1.7,3.8,clampf(absf(speed)/MAX_SPEED,0,1))
		var error:=angle_delta(follow_heading,camera_heading)
		camera_heading=wrapf(camera_heading+clampf(error*(1-exp(-responsiveness*dt)),-1.9*dt,1.9*dt),-PI,PI)
		var pitch_target:=.10 if view_mode=="first" else .23
		look_pitch=lerpf(look_pitch,pitch_target,1-exp(-dt*1.6))
	look_yaw=angle_delta(camera_heading,heading)
	update_camera(dt)
	hud.text="%02d km/h\nHauptplatz" % roundi(absf(speed)*3.6)
func update_camera(dt:float) -> void:
	var y:=camera_heading
	var fwd:=Vector3(sin(y),0,cos(y))
	var body_fwd:=Vector3(sin(heading),0,cos(heading))
	var eye:=body.position+Vector3.UP*(EYE_HEIGHT-BODY_HALF)+body_fwd*.04
	var viewport_aspect:=get_viewport().get_visible_rect().size.aspect()
	var base_fov:=clampf(rad_to_deg(2*atan(tan(deg_to_rad(92.0/2))/maxf(.35,viewport_aspect))),57,91) if view_mode=="first" else 63.0
	var target_fov:=base_fov+clampf(absf(speed)/MAX_SPEED,0,1)*4
	camera.fov=target_fov if snap_view or dt>=1 else lerpf(camera.fov,target_fov,1-exp(-dt*4))
	if view_mode=="first":
		camera.position=eye
		var dir:=fwd*cos(look_pitch)+Vector3.DOWN*sin(look_pitch)
		camera.look_at(camera.position+dir*20)
	else:
		var distance:=lerpf(5.2,7.0,clampf(absf(speed)/MAX_SPEED,0,1))
		var start:=body.position+Vector3.UP*.75
		var target:=start-fwd*distance*cos(look_pitch)+Vector3.UP*(.60+distance*sin(look_pitch))
		if ready_game:
			# Sphere sweep keeps the whole near-plane region outside real walls.
			var sphere:=SphereShape3D.new()
			sphere.radius=.24
			var query:=PhysicsShapeQueryParameters3D.new()
			query.shape=sphere
			query.transform=Transform3D(Basis.IDENTITY,start)
			query.exclude=[body.get_rid()]
			query.motion=target-start
			var cast:=get_world_3d().direct_space_state.cast_motion(query)
			if not get_world_3d().direct_space_state.intersect_shape(query,1).is_empty(): target=start
			elif cast.size()>0 and cast[0]<1:
				target=start+(target-start)*maxf(0,cast[0]-.02)
		# Snap to a clear pose immediately; only smooth when the swept endpoint
		# and path from the previous camera position are both free.
		var next:=target if snap_view or dt>=1 else camera.position.lerp(target,1-exp(-dt*9))
		if ready_game:
			var check:=SphereShape3D.new()
			check.radius=.24
			var q:=PhysicsShapeQueryParameters3D.new()
			q.shape=check
			q.transform=Transform3D(Basis.IDENTITY,start)
			q.motion=next-start
			q.exclude=[body.get_rid()]
			var cast_next:=get_world_3d().direct_space_state.cast_motion(q)
			if cast_next.size()>0 and cast_next[0]<.999: next=target
			q.transform=Transform3D(Basis.IDENTITY,next)
			q.motion=Vector3.ZERO
			if not get_world_3d().direct_space_state.intersect_shape(q,1).is_empty(): next=target
		camera.position=next
		camera.look_at(body.position+Vector3.UP*.65+fwd*3.0)
	snap_view=false

func touch_event(index:int,pos:Vector2,pressed:bool) -> void:
	var event:=InputEventScreenTouch.new()
	event.index=index
	event.position=pos
	event.pressed=pressed
	get_viewport().push_input(event,true)
func drag_event(index:int,pos:Vector2,relative:Vector2) -> void:
	var event:=InputEventScreenDrag.new()
	event.index=index
	event.position=pos
	event.relative=relative
	get_viewport().push_input(event,true)
func frames(n:int) -> void:
	for i in n: await get_tree().physics_frame
func run_test() -> void:
	await frames(40)
	assert(colliders>0 and surface_count>0)
	assert(body.is_on_floor())
	assert(absf(camera.position.y-body.position.y-(EYE_HEIGHT-BODY_HALF))<.03)
	var c: Array=joy.centers()
	var r: float=joy.radius()
	var p0:=body.position
	var yaw0:=camera_heading
	var held_heading:=wrapf(yaw0-PI*.5,-PI,PI)
	touch_event(21,c[0],true)
	drag_event(21,c[0]+Vector2(r,0),Vector2(r,0))
	await frames(42)
	assert(absf(angle_delta(held_heading,heading))<.12)
	assert(absf(angle_delta(yaw0,drive_basis))<.01)
	assert(absf(angle_delta(yaw0,camera_heading))>.2)
	var travel:=Vector2(body.position.x-p0.x,body.position.z-p0.z).length()
	assert(travel>.4)
	touch_event(21,c[0]+Vector2(r,0),false)
	await frames(25)
	assert(absf(speed)<.01)
	var stopped:=body.position
	var stopped_yaw:=camera_heading
	await frames(15)
	assert(stopped.distance_to(body.position)<.05)
	assert(absf(angle_delta(stopped_yaw,camera_heading))<.01)
	# Right stick alone rotates view without moving vehicle or force-recenter.
	var before_manual:=camera_heading
	touch_event(22,c[1]+Vector2(r,0),true)
	await frames(25)
	touch_event(22,c[1]+Vector2(r,0),false)
	var viewed:=camera_heading
	await frames(80)
	assert(absf(angle_delta(viewed,before_manual))>.45)
	assert(absf(angle_delta(viewed,camera_heading))<.04)
	assert(stopped.distance_to(body.position)<.05)
	# Two real touch IDs simultaneous; manual look overrides automatic follow.
	touch_event(23,c[0]-Vector2(0,r),true)
	touch_event(24,c[1]+Vector2(r,0),true)
	await frames(18)
	assert(joy.pointer[0]==23 and joy.pointer[1]==24)
	assert(manual_hold>1.0)
	joy.clear()
	await frames(25)
	assert(joy.axes[0]==Vector2.ZERO and joy.axes[1]==Vector2.ZERO and absf(speed)<.01)
	set_drive_mode("classic")
	joy.swapped=true
	var before:=heading
	touch_event(30,c[1]+Vector2(r,0),true)
	await frames(25)
	touch_event(30,c[1]+Vector2(r,0),false)
	assert(absf(angle_delta(heading,before))>.35)
	set_view_mode("third")
	await frames(2)
	assert(rider_mesh.visible and camera.position.distance_to(body.position)>.3)
	var geo_query:=PhysicsRayQueryParameters3D.create(Vector3(-3,100,-3),Vector3(-3,-8,-3))
	geo_query.exclude=[body.get_rid()]
	var hit:=get_world_3d().direct_space_state.intersect_ray(geo_query)
	assert(not hit.is_empty())
	var wall_found:=false
	for i in 32:
		var theta:=i*TAU/32
		var dir:=Vector3(sin(theta),0,cos(theta))
		var rq:=PhysicsRayQueryParameters3D.create(body.position,body.position+dir*80)
		rq.exclude=[body.get_rid()]
		var wall:=get_world_3d().direct_space_state.intersect_ray(rq)
		if not wall.is_empty() and absf(wall.normal.y)<.2:
			if body.test_move(body.global_transform,dir*(body.position.distance_to(wall.position)+1.0)):
				wall_found=true
				break
	assert(wall_found)
	print("NATIVE_TEST PASS adaptive_camera=true held_direction_locked=true manual_override=true stationary_gaze=true neutral_stop=true eye_height=1.69 wall_collision=",wall_found," metres=",travel," view_yaw=",angle_delta(viewed,before_manual)," floor=",body.is_on_floor()," terrain_ray=",hit.position)
	get_tree().quit()
