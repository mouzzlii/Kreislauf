extends RefCounted
## Source-honest lighting. Geometry, photos, and authentic mapped surface bounds
## are not edited. Generic CC0 microstructure belongs only to mapped surfaces,
## not a claim that the source stone grain or shadow patterns are surveyed.
const SKY_FILE := "res://visual/sky-photo.jpg"
const PRESETS := ["battery", "balanced", "high"]
const STREET_SHADER := preload("res://visual/native_street.gdshader")

static func choose_preset(explicit := "auto") -> String:
	if explicit in PRESETS:
		return explicit
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--quality="):
			var value := arg.trim_prefix("--quality=")
			if value in PRESETS:
				return value
	# Keep complete textures on Android. Lower-cost options are explicit.
	return "balanced"

static func source_sky_texture() -> Texture2D:
	# The export pack normally includes an imported texture. Raw runtime
	# loading is a fallback for headless tests and source project startup.
	if ResourceLoader.exists(SKY_FILE, "Texture2D"):
		var imported := load(SKY_FILE) as Texture2D
		if imported != null:
			return imported
	if not FileAccess.file_exists(SKY_FILE):
		return null
	var image := Image.new()
	if image.load_jpg_from_buffer(FileAccess.get_file_as_bytes(SKY_FILE)) != OK:
		return null
	if image.is_empty() or image.get_width() != image.get_height() * 2:
		return null
	image.generate_mipmaps()
	return ImageTexture.create_from_image(image)

static func configure(root: Node3D, explicit := "auto") -> Dictionary:
	var preset := choose_preset(explicit)
	var method := RenderingServer.get_current_rendering_method()
	var modern := method == "forward_plus" or method == "mobile"
	var desktop_advanced := method == "forward_plus" and preset == "high"
	var sky_texture := source_sky_texture()
	var sky := Sky.new()
	sky.process_mode = Sky.PROCESS_MODE_QUALITY
	sky.radiance_size = Sky.RADIANCE_SIZE_256 if preset == "high" else Sky.RADIANCE_SIZE_128
	if sky_texture != null:
		var photo_sky := PanoramaSkyMaterial.new()
		photo_sky.panorama = sky_texture
		photo_sky.energy_multiplier = 1.0
		photo_sky.filter = true
		sky.sky_material = photo_sky
	else:
		# Safe fallback only. No claim that this is a photo of Linz.
		var fallback := ProceduralSkyMaterial.new()
		fallback.sky_top_color = Color(0.20, 0.40, 0.70)
		fallback.sky_horizon_color = Color(0.73, 0.82, 0.90)
		fallback.ground_bottom_color = Color(0.27, 0.30, 0.31)
		fallback.ground_horizon_color = Color(0.67, 0.72, 0.77)
		sky.sky_material = fallback

	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.89, 0.94, 1.0)
	env.ambient_light_energy = 0.94
	# LDR sky is useful for reflection context, not a measured HDR illumination.
	env.ambient_light_sky_contribution = 0.25
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.tonemap_exposure = 1.06
	env.tonemap_white = 1.4
	# Broad visibility fade covers the prototype sector edge. No stylized blur.
	env.fog_enabled = true
	env.fog_mode = Environment.FOG_MODE_DEPTH
	env.fog_depth_begin = 110.0
	env.fog_depth_end = 235.0
	env.fog_depth_curve = 1.7
	env.fog_light_color = Color(0.71, 0.78, 0.84)
	env.fog_light_energy = 1.0
	env.fog_sky_affect = 0.0
	# Ambient AO textures still work on the compatibility renderer. SSAO is
	# optional only with a real desktop Forward+ renderer; never required for UI.
	env.ssao_enabled = desktop_advanced
	if desktop_advanced:
		env.ssao_radius = 1.1
		env.ssao_intensity = 1.1
		env.ssao_power = 1.3
		env.ssao_detail = 0.5
	var world := WorldEnvironment.new()
	world.name = "NativeDaylightEnvironment"
	world.environment = env
	root.add_child(world)
	var sun := DirectionalLight3D.new()
	sun.name = "NativeDaylightSun"
	# Modelled broad daylight, not measured sun/time/weather of source photos.
	sun.rotation_degrees = Vector3(-48.0, -38.0, 0)
	sun.light_energy = 1.35
	sun.light_color = Color(1.0, 0.96, 0.89)
	sun.light_specular = 0.55
	sun.shadow_enabled = true
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS if preset == "high" else DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	sun.directional_shadow_max_distance = 145.0 if preset == "high" else (80.0 if preset == "battery" else 115.0)
	sun.directional_shadow_split_1 = 0.11 if preset == "high" else 0.24
	sun.directional_shadow_split_2 = 0.32
	sun.directional_shadow_split_3 = 0.62
	sun.directional_shadow_fade_start = 0.84
	sun.directional_shadow_blend_splits = true
	sun.shadow_bias = 0.045
	sun.shadow_normal_bias = 0.19
	sun.shadow_blur = 0.8
	root.add_child(sun)
	var vp := root.get_viewport()
	# Geometry and texture assets are identical across presets. Battery reduces
	# expensive screen sampling and shadow reach only.
	vp.msaa_3d = Viewport.MSAA_DISABLED if preset == "battery" else (Viewport.MSAA_4X if preset == "high" else Viewport.MSAA_2X)
	vp.anisotropic_filtering_level = Viewport.ANISOTROPY_16X if preset == "high" else (Viewport.ANISOTROPY_4X if preset == "battery" else Viewport.ANISOTROPY_8X)
	if modern:
		vp.scaling_3d_scale = 0.8 if preset == "battery" else 1.0

	var stats := configure_materials(root, preset)
	stats.merge({"preset":preset, "renderer":method,"photo_sky":sky_texture != null,
		"shadow_distance_m":sun.directional_shadow_max_distance,"ssao":env.ssao_enabled,
		"msaa":int(vp.msaa_3d)}, true)
	print("NATIVE_LIGHTING ", JSON.stringify(stats))
	return stats

static func configure_materials(root: Node3D, _preset: String) -> Dictionary:
	var handled := {}
	var street_overrides := {}
	var stats := {"material_slots":0,"material_instances":0,"photo_slots":0,"paved_slots":0,
		"normal_slots":0,"roughness_map_slots":0,"occlusion_map_slots":0,"shell_slots":0,"street_uv2_slots":0,"street_uv2_failed":0}
	for item in root.find_children("*", "MeshInstance3D", true, false):
		var node := item as MeshInstance3D
		if node.mesh == null:
			continue
		for i in range(node.mesh.get_surface_count()):
			var mat := node.get_active_material(i) as BaseMaterial3D
			if mat == null:
				continue
			stats.material_slots += 1
			var key := mat.resource_name.to_lower()
			var nk := String(node.name).to_lower()
			var photo := key.contains("atlas") or nk.contains("atlas")
			var paved := key.begins_with("surface_") or nk.begins_with("surface_")
			var shell := key == "shell" or nk == "shell"
			if photo:
				stats.photo_slots += 1
			if paved:
				stats.paved_slots += 1
			if shell:
				stats.shell_slots += 1
			if mat.normal_texture != null and mat.normal_enabled:
				stats.normal_slots += 1
			if mat.roughness_texture != null or mat.orm_texture != null:
				stats.roughness_map_slots += 1
			if mat.ao_texture != null or mat.orm_texture != null:
				stats.occlusion_map_slots += 1
			var id := mat.get_instance_id()
			# Godot's glTF StandardMaterial importer currently collapses
			# different normal+roughness texCoord indices onto UV0. Override only
			# the known street materials, keeping their original embedded textures.
			if paved:
				var arrays := node.mesh.surface_get_arrays(i)
				if arrays[Mesh.ARRAY_TEX_UV2] != null and arrays[Mesh.ARRAY_TEX_UV2].size() == arrays[Mesh.ARRAY_VERTEX].size() and arrays[Mesh.ARRAY_TANGENT] != null and arrays[Mesh.ARRAY_TANGENT].size() == 4*arrays[Mesh.ARRAY_VERTEX].size() and mat.normal_texture != null and mat.albedo_texture != null:
					if not street_overrides.has(id):
						var street := ShaderMaterial.new()
						street.shader = STREET_SHADER
						street.resource_name = "OriginalOrtophotoPlusUV2_" + key
						street.set_shader_parameter("source_ortho",mat.albedo_texture)
						street.set_shader_parameter("detail_normal",mat.normal_texture)
						street.set_shader_parameter("detail_rough",mat.roughness_texture if mat.roughness_texture != null else mat.albedo_texture)
						street.set_shader_parameter("detail_ao",mat.ao_texture if mat.ao_texture != null else mat.albedo_texture)
						street.set_shader_parameter("bump_strength",0.76 if key.contains("sett") or nk.contains("sett") else 0.55)
						street.set_shader_parameter("base_roughness", mat.roughness)
						street.set_shader_parameter("ao_strength",0.55)
						street.set_shader_parameter("rough_channel",float(mat.roughness_texture_channel))
						street.set_shader_parameter("ao_channel",float(mat.ao_texture_channel))
						street.set_shader_parameter("has_roughness",mat.roughness_texture!=null)
						street.set_shader_parameter("has_ao",mat.ao_texture!=null)
						street_overrides[id] = street
					node.set_surface_override_material(i,street_overrides[id])
					stats.street_uv2_slots += 1
				else:
					# If source geometry lacks correct UV2 or tangents, avoid
					# the erroneous large-scale normal pattern; preserve ortho.
					mat.normal_enabled=false
					mat.roughness_texture=null
					mat.ao_enabled=false
					stats.street_uv2_failed += 1
			if handled.has(id):
				continue
			handled[id] = true
			stats.material_instances += 1
			mat.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
			# Preserve all photographic albedo bytes, UVs and measured meshes.
			if photo:
				mat.metallic = 0.0
				mat.metallic_specular = 0.20
			if paved and mat.normal_enabled and mat.normal_texture != null:
				mat.normal_scale = 0.8 if key.contains("sett") or nk.contains("sett") else 0.6
			if shell and mat.normal_enabled and mat.normal_texture != null:
				mat.normal_scale = 0.32
	return stats
