extends SceneTree

var viewport: SubViewport
var game: Node3D

func _initialize() -> void:
	call_deferred("run")
func frames(n:int) -> void:
	for i in n: await physics_frame
func check_sizes() -> void:
	for sz in [Vector2i(412,915), Vector2i(915,412), Vector2i(360,640)]:
		viewport.size=sz
		await process_frame
		await process_frame
		var vp:=Vector2(sz)
		var buttons:Array=[game.swap,game.mode_button,game.follow_button,game.view_button]
		for b in buttons:
			var r:Rect2=b.get_global_rect()
			assert(r.size.x>=44 and r.size.y>=44 and r.position.x>=0 and r.position.y>=0)
			assert(r.end.x<=vp.x+.1 and r.end.y<=vp.y+.1)
		for c in game.joy.centers():
			var r:float=game.joy.radius()
			assert(c.x-r>=0 and c.x+r<=vp.x and c.y-r>=0 and c.y+r<=vp.y)
		print("VIEWPORT_PASS ",sz," controls and radial touch bounds")
func run() -> void:
	viewport=SubViewport.new()
	viewport.size=Vector2i(412,915)
	viewport.own_world_3d=true
	viewport.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	root.add_child(viewport)
	game=load("res://main.tscn").instantiate()
	viewport.add_child(game)
	await frames(40)
	await check_sizes()
	# Controlled source-scene multi-touch at low proportional speed; verify
	# automatic follow pauses then recenters gradually after manual release.
	game.set_drive_mode("direction")
	game.set_view_mode("first")
	game.set_auto_follow(true)
	game.joy.swapped=false
	game.reset_camera()
	var c:Array=game.joy.centers()
	var r:float=game.joy.radius()
	game.touch_event(51,c[0]-Vector2(0,r*.42),true)
	game.touch_event(52,c[1]+Vector2(r*.65,0),true)
	await frames(22)
	game.touch_event(52,c[1]+Vector2(r*.65,0),false)
	# Intentionally offset gaze by one deliberate look input while moving.
	game.manual_look(.70,0)
	# Hold input reference; deliberately turn gaze relative to intended
	# direction without rotating the retained basis.
	game.drive_basis=game.heading
	var release_yaw:float=game.camera_heading
	var initial_error:float=absf(game.angle_delta(game.heading,release_yaw))
	await frames(35)
	assert(absf(game.angle_delta(release_yaw,game.camera_heading))<.035)
	assert(game.manual_hold>0)
	await frames(42)
	assert(game.manual_hold<=0)
	var recovery:float=absf(game.angle_delta(release_yaw,game.camera_heading))
	assert(recovery>.10 and recovery<1.6)
	var after_error:float=absf(game.angle_delta(game.heading,game.camera_heading))
	assert(after_error<initial_error+.1)
	game.touch_event(51,c[0]-Vector2(0,r*.42),false)
	await frames(20)
	assert(absf(game.speed)<.01)
	print("ADAPTIVE_DELAY_PASS hold=.58s no yaw movement, smooth recovery_rad=",recovery," initial_error=",initial_error," after_error=",after_error)
	quit()
