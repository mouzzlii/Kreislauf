extends SceneTree

func _initialize():
	call_deferred("run")

func run():
	var g=load("res://main.tscn").instantiate()
	root.add_child(g)
	await create_timer(.8,false,true).timeout
	var terrain: MeshInstance3D
	for n in g.find_children("*", "MeshInstance3D", true, false):
		if n.name=="terrain": terrain=n
	assert(g.ready_game and terrain!=null)
	assert(g.body.is_on_floor())
	var arrays=terrain.mesh.surface_get_arrays(0)
	var verts: PackedVector3Array=arrays[Mesh.ARRAY_VERTEX]
	var idx: PackedInt32Array=arrays[Mesh.ARRAY_INDEX]
	assert(verts.size()==73754 and idx.size()==146524*3)
	var max_delta=0.0
	var rays=0
	# Query the actual StaticBody3D terrain, not a separately cached heightmap.
	# Skip ray hits on building/monument above it, counting only direct terrain results.
	for y in range(120,290,11):
		for x in range(120,290,13):
			var k=y*206+x
			if k>=idx.size()/3: continue
			var i=k*3
			var q=(verts[idx[i]]+verts[idx[i+1]]+verts[idx[i+2]])/3.0
			var req=PhysicsRayQueryParameters3D.create(Vector3(q.x,100,q.z),Vector3(q.x,-4,q.z))
			req.exclude=[g.body.get_rid()]
			var hit=g.get_world_3d().direct_space_state.intersect_ray(req)
			if hit.is_empty() or hit.collider.get_parent()!=terrain: continue
			max_delta=maxf(max_delta,absf(hit.position.y-q.y))
			rays+=1
	assert(rays>25 and max_delta<.003)
	print("DGM05_COLLISION_PASS actual_terrain_rays=",rays," max_height_deviation_m=",max_delta)
	quit()
