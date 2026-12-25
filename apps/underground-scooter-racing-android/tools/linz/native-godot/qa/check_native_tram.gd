extends SceneTree

func _initialize()->void:
	call_deferred("run")

func run()->void:
	var g=load("res://main.tscn").instantiate()
	root.add_child(g)
	await create_timer(.8,false,true).timeout
	var t=g.bim
	assert(g.ready_game and t.enabled and t.models.size()==7)
	var att:Label=g.viewport_ui.get_node("SourceAttribution")
	var font:=att.get_theme_font("font")
	for line in att.text.split("\n"):
		assert(font.get_string_size(line,HORIZONTAL_ALIGNMENT_LEFT,-1,12).x<340)
	assert(att.text.contains("© OpenStreetMap contributors") and att.text.contains("ODbL"))
	assert(t.rail_strips==26 and t.rail_triangles==8526 and t.body_mesh_batches<60)
	assert(t.route_length>390 and t.route_length<393)
	assert(t.stop_s>129 and t.stop_s<130)
	# Actual display topology and collider are instantiated; no rail blocker.
	assert(t.get_node("OSM_900mm_Rails_VisualOnly") is MeshInstance3D)
	var actual_batches:=0
	for m in t.models:
		assert(m is AnimatableBody3D and m.get_children().any(func(n):return n is CollisionShape3D))
		for item in m.find_children("*","MeshInstance3D",true,false):
			assert(item.get_active_material(0) is StandardMaterial3D)
			actual_batches+=1
	assert(actual_batches==t.body_mesh_batches)
	# Disable automatic game physics while independently stepping the vehicle
	# with actual instantiated collider transforms; player is moved to a safe spot.
	g.set_physics_process(false)
	g.body.position=Vector3(-100,14,0)
	g.body.velocity=Vector3.ZERO
	t.distance=t.stop_s-28.0;t.direction=1.0;t.speed=0;t.dwell_left=0;t.stopped_at_platform=false;t.stop_count=0;t.end_count=0
	t.current_poses=t.poses_at(t.distance);t._apply_poses(t.current_poses)
	# Collider rays from both sides of the actual Godot center car.
	await physics_frame
	await physics_frame
	var car:Transform3D=t.current_poses[3]
	var start:Vector3=car*Vector3(3.0,1.3,0)
	var end:Vector3=car*Vector3(0,1.3,0)
	var req=PhysicsRayQueryParameters3D.create(start,end);req.exclude=[g.body.get_rid()]
	var hit=g.get_world_3d().direct_space_state.intersect_ray(req)
	assert(not hit.is_empty() and hit.collider==t.models[3])
	# Player capsule test_move must actually hit train's side, not just a math predicate.
	g.body.position=start
	await physics_frame
	await physics_frame
	assert(g.body.test_move(g.body.global_transform,end-start))
	# Place player directly on next centerline path before advancing; freeze must
	# hold actual vehicle pose, not intersect then teleport player.
	g.body.position=t.current_poses[6]*Vector3(0,1.0,3.55)
	var pre:float=t.distance
	for i in 12:t.tick(.05)
	assert(t.yielded and absf(t.distance-pre)<.00001)
	g.body.position=Vector3(-100,14,0)
	var start_d:float=t.distance
	var max_speed=0.0
	var elapsed=0.0
	for i in 800:
		t.tick(.05);elapsed+=.05;max_speed=maxf(max_speed,t.speed)
		if t.stop_count>0:break
	assert(t.stop_count==1 and absf(t.distance-t.stop_s)<.035 and t.dwell_left>4.9)
	var stop_d:float=t.distance
	for i in 80:t.tick(.05)
	assert(absf(t.distance-stop_d)<.00001 and t.dwell_left>.8)
	for i in 40:t.tick(.05)
	assert(t.distance>stop_d+.05 and not t.yielded)
	# Exact local endpoint and run reversal never teleport or cross non-ground
	# bridge source. 4000 steps cover at least one endpoint & return to stop.
	var last_d:float=t.distance
	var max_delta=0.0
	for i in 4000:
		t.tick(.05);max_delta=maxf(max_delta,absf(t.distance-last_d));last_d=t.distance
		assert(t.distance>=24.96 and t.distance<=t.route_length-24.96)
		if t.end_count>=1 and t.stop_count>=2:break
	assert(t.end_count>=1 and t.stop_count>=2 and max_delta<=.301)
	# Section centers follow exact route curve, car length spacing remains bounded.
	var p= t.poses_at(t.stop_s)
	for i in range(1,p.size()):
		assert(p[i].origin.distance_to(p[i-1].origin)>5.35 and p[i].origin.distance_to(p[i-1].origin)<5.9)
	print("TRAM_NATIVE_PASS source_ways=13 rail_strips=",t.rail_strips," rail_triangles=",t.rail_triangles," body_batches=",t.body_mesh_batches," car_collision=true player_yield=true stop_dwell=true resume=true endpoint_reverse=true maxstep_m=",max_delta," stop_approach_m=",stop_d-start_d," speed_mps=",max_speed," duration_sim_s=",elapsed)
	quit()
