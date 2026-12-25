extends SceneTree
const Lighting = preload("res://native_lighting.gd")
func _initialize():
	call_deferred("_test")
func _test():
	var doc := GLTFDocument.new()
	var state := GLTFState.new()
	var file = OS.get_cmdline_user_args()[0]
	assert(doc.append_from_file(file,state)==OK)
	var asset=doc.generate_scene(state)
	var stage:=Node3D.new()
	root.add_child(stage)
	stage.add_child(asset)
	var street_meta:={}
	for node in asset.find_children("*","MeshInstance3D",true,false):
		if not String(node.name).begins_with("surface_"):continue
		for i in range(node.mesh.get_surface_count()):
			var mat=node.mesh.surface_get_material(i) as BaseMaterial3D
			var arrays=node.mesh.surface_get_arrays(i)
			street_meta[String(node.name)+":"+str(i)]={"original_ortho":mat.albedo_texture,"original_normal":mat.normal_texture,"original_rough":mat.roughness_texture,"original_ao":mat.ao_texture,"uv0_first":arrays[Mesh.ARRAY_TEX_UV][0],"uv2_first":arrays[Mesh.ARRAY_TEX_UV2][0],"uv2_count":arrays[Mesh.ARRAY_TEX_UV2].size()}
	var evidence:=Lighting.configure(stage)
	assert(evidence.street_uv2_slots==street_meta.size() and street_meta.size()>=2 and evidence.street_uv2_failed==0)
	for node in asset.find_children("*","MeshInstance3D",true,false):
		if not String(node.name).begins_with("surface_"):continue
		for i in range(node.mesh.get_surface_count()):
			var mat:=node.get_active_material(i) as ShaderMaterial
			assert(mat!=null)
			var m:Dictionary=street_meta[String(node.name)+":"+str(i)]
			assert(mat.get_shader_parameter("source_ortho")==m.original_ortho)
			assert(mat.get_shader_parameter("detail_normal")==m.original_normal)
			assert(mat.get_shader_parameter("detail_rough")==m.original_rough)
			assert(mat.get_shader_parameter("has_ao")==(m.original_ao!=null))
			if m.original_ao!=null:
				assert(mat.get_shader_parameter("detail_ao")==m.original_ao)
			assert(mat.shader.code.contains("texture(source_ortho, UV)") and mat.shader.code.contains("texture(detail_normal, UV2)") and mat.shader.code.contains("texture(detail_rough, UV2)"))
			var arrays=node.mesh.surface_get_arrays(i)
			assert(arrays[Mesh.ARRAY_TEX_UV][0]==m.uv0_first and arrays[Mesh.ARRAY_TEX_UV2][0]==m.uv2_first)
			print("STREET_UV2_PASS ",node.name," uv2 count=",m.uv2_count," base uv=",m.uv0_first," detail uv=",m.uv2_first," rough_channel=",mat.get_shader_parameter("rough_channel")," ao_channel=",mat.get_shader_parameter("ao_channel"))
	print("NATIVE_STREET_PASS slots=",street_meta.size()," renderer=",RenderingServer.get_current_rendering_method()," GPU=",RenderingServer.get_rendering_device())
	quit()
