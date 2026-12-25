extends Control

var axes := [Vector2.ZERO, Vector2.ZERO]
var pointer := [-1, -1]
var swapped := false
var drive_mode := "direction"
var mouse_look := false
signal drag_view(delta: Vector2)
func centers() -> Array[Vector2]:
	var r := radius()
	return [Vector2(r+18,size.y-r-38),Vector2(size.x-r-18,size.y-r-38)]
func radius() -> float:
	return minf(88.0,minf(size.y*.14,size.x*.21))
func set_axis(i: int, pos: Vector2) -> void:
	var v: Vector2 = (pos-centers()[i])/radius()
	var n := v.length()
	var dead:=.075 if (i==0 and not swapped) or (i==1 and swapped) else .08
	axes[i] = v.normalized()*clampf((n-dead)/(1-dead),0,1) if n>dead else Vector2.ZERO
	queue_redraw()
func press(id: int, pos: Vector2) -> bool:
	for i in 2:
		if pointer[i] == -1 and pos.distance_to(centers()[i]) <= radius()*1.25:
			pointer[i]=id
			set_axis(i,pos)
			return true
	return false
func release(id: int) -> void:
	for i in 2:
		if pointer[i]==id:
			pointer[i]=-1
			axes[i]=Vector2.ZERO
			queue_redraw()
func clear() -> void:
	mouse_look=false
	for i in 2:
		pointer[i]=-1
		axes[i]=Vector2.ZERO
	queue_redraw()
func _input(e: InputEvent) -> void:
	if e is InputEventScreenTouch:
		if e.pressed and not e.canceled: press(e.index,e.position)
		else: release(e.index)
	elif e is InputEventScreenDrag:
		for i in 2:
			if pointer[i]==e.index: set_axis(i,e.position)
	elif e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT:
		if e.pressed: mouse_look=not press(-2,e.position)
		else:
			mouse_look=false
			release(-2)
	elif e is InputEventMouseMotion:
		var stick := false
		for i in 2:
			if pointer[i]==-2:
				stick=true
				set_axis(i,e.position)
		if mouse_look and not stick: drag_view.emit(e.relative)
func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_WINDOW_FOCUS_OUT or what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_RESIZED:
		clear()
func _draw() -> void:
	for i in 2:
		var p := centers()[i]
		var r := radius()
		draw_circle(p,r,Color(.025,.075,.09,.75))
		draw_arc(p,r,0,TAU,64,Color(.4,.8,.86,.8),2.5,true)
		draw_arc(p,r*.63,0,TAU,48,Color(.4,.8,.86,.3),1.0,true)
		draw_circle(p+axes[i]*r*.58,r*.34,Color(.09,.58,.67,.95))
		var label := ("FAHREN 360°" if drive_mode=="direction" else "LENKEN") if (i==0 and not swapped) or (i==1 and swapped) else "UMSEHEN"
		draw_string(ThemeDB.fallback_font,p+Vector2(-r,r*.87),label,HORIZONTAL_ALIGNMENT_CENTER,r*2,14,Color.WHITE)
