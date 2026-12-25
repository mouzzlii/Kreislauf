extends SceneTree

func _initialize()->void:
	call_deferred("run")

func run()->void:
	var g=load("res://main.tscn").instantiate()
	root.add_child(g)
	await create_timer(.8,false,true).timeout
	g.set_physics_process(false)
	var t=g.bim
	var shape:=BoxShape3D.new()
	shape.size=Vector3(2.30,2.90,5.68)
	var excluded:Array[RID]=[g.body.get_rid()]
	for m in t.models:excluded.append(m.get_rid())
	var query:=PhysicsShapeQueryParameters3D.new()
	query.shape=shape
	query.exclude=excluded
	query.collision_mask=1
	var collisions=[]
	# Every section center sweeps through this interval during the bounded
	# shuttle; conservative shape test against actual static city colliders.
	var start:float=25.0-3*t.SECTION_LENGTH
	var end:float=t.route_length-25.0+3*t.SECTION_LENGTH
	var d:=start
	var n:=0
	while d<=end:
		var pose:Transform3D=t.poses_at(d)[3]
		query.transform=pose*Transform3D(Basis.IDENTITY,Vector3(0,1.60,0))
		var hits=g.get_world_3d().direct_space_state.intersect_shape(query,15)
		for h in hits:
			collisions.append({"s":d,"name":str(h.collider.get_parent().name),"position":str(pose.origin)})
		d+=.75;n+=1
	print("TRAM_CLEARANCE_RESULT query_count=",n," collisions=",collisions.size()," data=",JSON.stringify(collisions.slice(0,20)))
	quit(0 if collisions.is_empty() else 1)
