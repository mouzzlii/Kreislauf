shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx, cull_disabled;

// Source ortho provides actual registered color/visible markings. Separate
// UV2 is metres / known material repeat, not the normalized atlas UV.
// Generic CC0 microstructure estimates fine relief, not surveyed stone grain.
uniform sampler2D source_ortho : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform sampler2D detail_normal : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D detail_rough : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D detail_ao : filter_linear_mipmap_anisotropic, repeat_enable;
uniform float bump_strength : hint_range(0.0, 1.0) = 0.66;
uniform float base_roughness : hint_range(0.0, 1.0) = 1.0;
uniform float ao_strength : hint_range(0.0, 1.0) = 0.55;
uniform float rough_channel : hint_range(0.0, 4.0, 1.0) = 1.0;
uniform float ao_channel : hint_range(0.0, 4.0, 1.0) = 0.0;
uniform bool has_roughness = true;
uniform bool has_ao = false;

float get_channel(vec4 c, float i) {
	if (i < 0.5) { return c.r; }
	if (i < 1.5) { return c.g; }
	if (i < 2.5) { return c.b; }
	if (i < 3.5) { return c.a; }
	return dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
}

void fragment() {
	ALBEDO = texture(source_ortho, UV).rgb;
	METALLIC = 0.0;
	SPECULAR = 0.28;
	NORMAL_MAP = texture(detail_normal, UV2).rgb;
	NORMAL_MAP_DEPTH = bump_strength;
	ROUGHNESS = has_roughness ? clamp(base_roughness * get_channel(texture(detail_rough, UV2), rough_channel), 0.2, 1.0) : base_roughness;
	AO = has_ao ? mix(1.0, get_channel(texture(detail_ao, UV2), ao_channel), ao_strength) : 1.0;
	AO_LIGHT_AFFECT = 0.35;
}
