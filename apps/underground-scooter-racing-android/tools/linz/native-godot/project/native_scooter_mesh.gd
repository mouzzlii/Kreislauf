extends RefCounted
## Original project-owned model exported without third-party geometry or images.
## X width, Y up, +Z front exactly match scooter heading convention.
const RIDER_FILE := "res://visual/scooter-rider.glb"
const COCKPIT_FILE := "res://visual/scooter-cockpit.glb"

static func load_model(first_person: bool) -> Node3D:
	var file := COCKPIT_FILE if first_person else RIDER_FILE
	var root: Node3D
	# Imported PackedScene is safest for Windows/Android PCK; raw GLTFDocument
	# supports running the same source project in Godot headless without import.
	if ResourceLoader.exists(file,"PackedScene"):
		var packed := load(file) as PackedScene
		if packed:
			root = packed.instantiate() as Node3D
	if root == null:
		var document := GLTFDocument.new()
		var state := GLTFState.new()
		var result := document.append_from_file(file, state)
		if result == OK:
			root = document.generate_scene(state) as Node3D
		else:
			push_error("Original scooter model could not load: " + file)
			return null
	if root:
		root.name = "NativeCockpit" if first_person else "NativeScooterRider"
		# First-person cockpit must not create self shadows from an absent head.
		# Actual exterior rider retains shadow casting.
		for child in root.find_children("*","MeshInstance3D",true,false):
			var mesh_node := child as MeshInstance3D
			if first_person:
				mesh_node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return root
