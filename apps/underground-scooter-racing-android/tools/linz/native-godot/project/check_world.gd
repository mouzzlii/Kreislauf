extends SceneTree
func _initialize():
	call_deferred("_check")
func _check():
	var g := GLTFDocument.new()
	var s := GLTFState.new()
	var status := g.append_from_file("res://city.glb",s)
	if status != OK:
		push_error("GLB import failed "+str(status))
		quit(1)
		return
	var asset := g.generate_scene(s)
	root.add_child(asset)
	var report := {"meshes":0,"collision_meshes":0,"monument":0,"street_surface":0}
	for n in asset.find_children("*","MeshInstance3D",true,false):
		var m:=n as MeshInstance3D
		report.meshes+=1
		var nm:=str(m.name)
		if nm.begins_with("surface_"):
			report.street_surface+=1
			var mat:=m.mesh.surface_get_material(0) as BaseMaterial3D
			print("PBR ",nm," alb=",mat.albedo_texture!=null," normal=",mat.normal_enabled," rough=",mat.roughness_texture!=null)
		elif nm.begins_with("monument_") and nm!="monument_collision":
			report.monument+=1
		else:
			var shape:=m.mesh.create_trimesh_shape()
			assert(shape!=null and shape.get_faces().size()>0)
			report.collision_meshes+=1
	print("NATIVE_WORLD_PASS ",str(report))
	if report.meshes!=55 or report.monument!=3 or report.street_surface!=2 or report.collision_meshes!=50:
		quit(2)
		return
	quit()
