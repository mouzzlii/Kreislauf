extends SceneTree

# Actual native viewport event tests independent of shipped game selftest.
var g
var report := {}
var id_drive := 41
var id_look := 42
var failures: Array[String] = []
func _initialize() -> void:
	call_deferred("run")
func check(ok: bool, msg: String) -> void:
	if not ok:
		failures.append(msg)
		printerr("QA FAIL: ",msg)
func pause(seconds: float) -> void:
	await create_timer(seconds,false,true).timeout
	await physics_frame
	await process_frame
func touch(id: int,p: Vector2,held: bool,cancelled: bool=false) -> void:
	var e:=InputEventScreenTouch.new()
	e.index=id
	e.position=p
	e.pressed=held
	e.canceled=cancelled
	root.push_input(e,true)
func drag(id: int,p: Vector2,prev: Vector2) -> void:
	var e:=InputEventScreenDrag.new()
	e.index=id
	e.position=p
	e.relative=p-prev
	root.push_input(e,true)
func delta(a: float,b: float) -> float:
	return wrapf(b-a,-PI,PI)
func pos2() -> Vector2:
	return Vector2(g.body.position.x,g.body.position.z)
func reset() -> void:
	g.joy.clear()
	g.body.position=g.spawn
	g.body.velocity=Vector3.ZERO
	g.speed=0
	g.manual_hold=0
	g.heading=atan2(4.348-g.spawn.x,13.119-g.spawn.z) # original Dreifaltigkeitssäule in re-centered XY
	g.camera_heading=g.heading
	g.look_yaw=0
	g.reset_camera()
	await pause(.3)
func run() -> void:
	root.size=Vector2i(1280,720)
	g=load("res://main.tscn").instantiate()
	root.add_child(g)
	await pause(.8)
	check(g.ready_game,"native playable scene ready")
	check(g.body.is_on_floor(),"initial body grounded on original terrain")
	g.set_drive_mode("direction")
	g.set_view_mode("first")
	g.set_auto_follow(true)
	g.joy.swapped=false
	await reset()
	var c: Array = g.joy.centers()
	var r: float = g.joy.radius()
	var start:=pos2()
	var y0: float=g.camera_heading
	var h0: float=g.heading
	var expected:=wrapf(y0-PI/2,-PI,PI)
	touch(id_drive,c[0],true)
	drag(id_drive,c[0]+Vector2(r*.96,0),c[0])
	await pause(.65)
	var h1:float=g.heading
	var y1:float=g.camera_heading
	var basis1:float=g.drive_basis
	await pause(.65)
	var h2:float=g.heading
	var y2:float=g.camera_heading
	var basis2:float=g.drive_basis
	var move=pos2()-start
	report["continuous_turn"]={"distance_m":move.length(),"heading_start":h0,"heading_first":h1,"heading_final":h2,"camera_start":y0,"camera_first":y1,"camera_final":y2,"expected":expected,"basis_delta_rad":delta(basis1,basis2)}
	check(move.length()>.3,"actual held native thumb drag travelled")
	check(absf(delta(expected,h2))<.32,"held right stick converged to expected world direction instead of spinning")
	check(absf(delta(basis1,basis2))<.02,"adaptive camera did not feed back into held drive basis")
	check(absf(delta(y1,y0))>.12 or absf(delta(y2,y0))>.12,"auto camera followed actual riding turn")
	check(absf(delta(y2,h2))<absf(delta(y0,h2))+.05,"adaptive camera converges toward riding direction")
	check(absf(delta(h1,h2))<.4,"heading stabilized on continuously held stick")
	touch(id_drive,c[0]+Vector2(r*.96,0),false)
	await pause(.45)
	var stopped:=pos2()
	await pause(.4)
	check(absf(g.speed)<.02 and pos2().distance_to(stopped)<.03,"released native stick stopped motion")
	# Stationary manual look. Wait beyond any override timer and ensure no recenter while stationary.
	var y_stop:float=g.camera_heading
	touch(id_look,c[1],true)
	drag(id_look,c[1]+Vector2(r*.8,0),c[1])
	await pause(.4)
	touch(id_look,c[1]+Vector2(r*.8,0),false)
	await pause(.1)
	var y_manual:float=g.camera_heading
	var manual_pos:=pos2()
	await pause(2.4)
	var y_later:float=g.camera_heading
	report["stationary_manual"]={"yaw_change":delta(y_stop,y_manual),"yaw_drift_after_hold":delta(y_manual,y_later),"movement_m":pos2().distance_to(manual_pos)}
	check(absf(delta(y_stop,y_manual))>.25,"native look stick rotated view")
	check(absf(delta(y_manual,y_later))<.05,"stopped manual view did not auto-recenter")
	check(pos2().distance_to(manual_pos)<.04,"look-only native touch did not move body")
	# Simultaneous event path with manual camera override then cancellation.
	await reset()
	c=g.joy.centers(); r=g.joy.radius()
	var p0:=pos2(); var ya:float=g.camera_heading
	touch(id_drive,c[0],true);touch(id_look,c[1],true)
	drag(id_drive,c[0]+Vector2(0,-r*.8),c[0]);drag(id_look,c[1]+Vector2(-r*.8,0),c[1])
	await pause(.45)
	var yb:float=g.camera_heading
	var hold:float=g.manual_hold
	var axes_active:bool=g.joy.axes[0].length()>.3 and g.joy.axes[1].length()>.3
	touch(id_drive,c[0],false,true);touch(id_look,c[1],false,true)
	await pause(.45)
	report["multitouch"]={"independent_manual_yaw_rad":delta(ya,yb),"manual_hold":hold,"travel_m":pos2().distance_to(p0),"axes_cleared":g.joy.axes[0]==Vector2.ZERO and g.joy.axes[1]==Vector2.ZERO}
	check(axes_active and absf(delta(ya,yb))>.2,"two native pointers remained active and camera moved")
	check(g.joy.axes[0]==Vector2.ZERO and g.joy.axes[1]==Vector2.ZERO and absf(g.speed)<.02,"native canceled touches clear both sticks and brake")
	# Manual override continues during riding until the configured delayed return.
	await reset()
	c=g.joy.centers(); r=g.joy.radius()
	touch(id_drive,c[0],true);drag(id_drive,c[0]+Vector2(r*.5,0),c[0])
	touch(id_look,c[1],true);drag(id_look,c[1]+Vector2(-r*.7,0),c[1])
	await pause(.33)
	touch(id_look,c[1],false)
	await pause(.07)
	var held_yaw:float=g.camera_heading
	var basis_override:float=g.drive_basis
	await pause(.5)
	var delayed_yaw:float=g.camera_heading
	var still_moving:bool=absf(g.speed)>.2
	await pause(1.0)
	var recovered_yaw:float=g.camera_heading
	report["moving_manual_recovery"]={"manual_yaw_drift_during_delay":delta(held_yaw,delayed_yaw),"yaw_return_after_delay":delta(delayed_yaw,recovered_yaw),"moving_during_delay":still_moving,"drive_basis_drift":delta(basis_override,g.drive_basis)}
	check(still_moving and absf(delta(held_yaw,delayed_yaw))<.035,"riding manual view preserved during release delay")
	check(absf(delta(delayed_yaw,recovered_yaw))>.18 and absf(delta(recovered_yaw,g.heading))<absf(delta(delayed_yaw,g.heading)),"auto camera recovers toward actual steering after manual hold expires")
	check(absf(delta(basis_override,g.drive_basis))<.02,"adaptive recovery does not rotate active held drive intent")
	touch(id_drive,c[0],false);await pause(.3)
	# Toggle native third-person and check camera ray, then both viewport sizes and joystick target bounds.
	g.set_view_mode("third")
	await pause(.35)
	var query=PhysicsRayQueryParameters3D.create(g.body.position+Vector3.UP*.8,g.camera.position)
	query.exclude=[g.body.get_rid()]
	var obstruction=g.get_world_3d().direct_space_state.intersect_ray(query)
	check(obstruction.is_empty(),"third-person optical ray remains clear of physical city collision")
	var screens=[]
	for size in [Vector2i(412,915),Vector2i(915,412)]:
		root.content_scale_size=size
		root.size=size
		await pause(.2)
		c=g.joy.centers();r=g.joy.radius()
		var logical:Vector2=g.joy.size
		check(absf(logical.x-size.x)<1.1 and absf(logical.y-size.y)<1.1,"simulated logical viewport matches requested dimensions")
		for b in [g.swap,g.mode_button,g.view_button,g.follow_button]:
			check(b.size.x>=44 and b.size.y>=44 and b.position.x>=0 and b.position.y>=0 and b.position.x+b.size.x<=logical.x and b.position.y+b.size.y<=logical.y,"visible toolbar button fits viewport and target size")
		check(r*2>=44 and c[0].x-r>=0 and c[1].x+r<=logical.x and c[0].y-r>=0 and c[0].y+r<=logical.y and c[1].x-c[0].x>=2*r,"native joystick circles fit viewport and retain 44px targets")
		screens.append({"window":str(size),"logical":str(logical),"target_pixels":r*2})
	report["viewport"]=screens
	# Actual source ground and obstacle broad-phase tests through native physics.
	var hit_ground=g.get_world_3d().direct_space_state.intersect_ray(PhysicsRayQueryParameters3D.create(Vector3(-3,100,-3),Vector3(-3,-8,-3)))
	check(not hit_ground.is_empty(),"native terrain ray hit")
	var wall_found:=false
	for i in 64:
		var theta:=i*TAU/64
		var dir:=Vector3(sin(theta),0,cos(theta))
		var rq:=PhysicsRayQueryParameters3D.create(g.body.position,g.body.position+dir*80)
		rq.exclude=[g.body.get_rid()]
		var wall=g.get_world_3d().direct_space_state.intersect_ray(rq)
		if not wall.is_empty() and absf(wall.normal.y)<.2 and g.body.test_move(g.body.global_transform,dir*(g.body.position.distance_to(wall.position)+1.0)):
			wall_found=true
			break
	check(wall_found,"actual CharacterBody3D blocked by map wall")
	report["physics"]={"ground_hit":str(hit_ground.get("position",null)),"wall_collision":wall_found}
	var sector: Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://sector.json"))
	if sector.has("monument"):
		var cen: Array=sector.monument.localCenter
		var t:=Vector3(cen[0],g.body.position.y,cen[2])
		var mq:=PhysicsRayQueryParameters3D.create(g.body.position,t)
		mq.exclude=[g.body.get_rid()]
		var monument_hit=g.get_world_3d().direct_space_state.intersect_ray(mq)
		var coll_name: String=""
		if not monument_hit.is_empty(): coll_name=str(monument_hit.collider.get_parent().name).to_lower()
		check(coll_name.begins_with("monument_collision"),"ray to actual monument intersects source footprint collision proxy")
		check(g.body.test_move(g.body.global_transform,t-g.body.position),"actual CharacterBody3D blocked by monument")
		report["monument_collision"]={"proxy":coll_name,"hit":str(monument_hit.get("position",null))}
		# Ride the native collision course with actual thumb input (not only test_move).
		g.set_view_mode("third")
		await reset()
		c=g.joy.centers(); r=g.joy.radius()
		var approach_start:=pos2()
		touch(id_drive,c[0],true);drag(id_drive,c[0]+Vector2(0,-r),c[0])
		await pause(3.0)
		var barrier:=pos2()
		await pause(.6)
		var barrier2:=pos2()
		touch(id_drive,c[0],false);await pause(.2)
		check(approach_start.distance_to(barrier)>4 and barrier.distance_to(barrier2)<.15,"native held-forward motion stops at physical monument barrier")
		# Look straight backward near monument to put chase camera into the obstacle direction.
		var camera_far:float=g.camera.position.distance_to(g.body.position)
		touch(id_look,c[1],true);drag(id_look,c[1]+Vector2(r,0),c[1])
		await pause(1.33);touch(id_look,c[1],false);await pause(.25)
		var camera_near:float=g.camera.position.distance_to(g.body.position)
		var cs:=SphereShape3D.new();cs.radius=.24
		var cq:=PhysicsShapeQueryParameters3D.new();cq.shape=cs;cq.transform=Transform3D(Basis.IDENTITY,g.camera.position);cq.exclude=[g.body.get_rid()]
		var overlaps=g.get_world_3d().direct_space_state.intersect_shape(cq,1)
		check(overlaps.is_empty(),"actual camera sphere remains outside monument collision during 180° orbit")
		check(camera_near<camera_far-1,"third-person camera retracts when obstructed by monument")
		report["monument_driven_collision"]={"approach_m":approach_start.distance_to(barrier),"blocked_drift_m":barrier.distance_to(barrier2),"camera_clearance_before_m":camera_far,"camera_retracted_m":camera_near,"camera_sphere_clear":overlaps.is_empty()}
	report["failures"]=failures
	print("NATIVE_INDEPENDENT_QA ",JSON.stringify(report))
	quit(0 if failures.is_empty() else 1)
