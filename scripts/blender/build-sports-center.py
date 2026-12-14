import math
import os

import bmesh
import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "public", "models", "sports-center.glb")


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in list(bpy.data.materials):
        bpy.data.materials.remove(block)


def material(name, color, metallic=0.0, roughness=0.5, alpha=1.0, emission=None, strength=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = False
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def smooth(obj):
    for polygon in obj.data.polygons:
        polygon.use_smooth = True


def add_material(obj, mat):
    obj.data.materials.append(mat)


def cube(name, location, size, mat, bevel=0.0, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if bevel > 0:
        modifier = obj.modifiers.new("bevel", "BEVEL")
        modifier.width = bevel
        modifier.segments = 3
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    smooth(obj)
    add_material(obj, mat)
    return obj


def cylinder(name, location, radius, depth, mat, vertices=32, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation
    )
    obj = bpy.context.active_object
    obj.name = name
    smooth(obj)
    add_material(obj, mat)
    return obj


def torus(name, location, major_radius, minor_radius, mat, rotation=(0, 0, 0), scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_radius,
        minor_radius=minor_radius,
        major_segments=64,
        minor_segments=10,
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    smooth(obj)
    add_material(obj, mat)
    return obj


def ico_sphere(name, location, radius, mat, subdivisions=2):
    bpy.ops.mesh.primitive_ico_sphere_add(
        subdivisions=subdivisions, radius=radius, location=location
    )
    obj = bpy.context.active_object
    obj.name = name
    smooth(obj)
    add_material(obj, mat)
    return obj


def tube(name, points, radius, mat, resolution=16):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = resolution
    curve.bevel_depth = radius
    curve.bevel_resolution = 4
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for bezier, point in zip(spline.bezier_points, points):
        bezier.co = point
        bezier.handle_left_type = "AUTO"
        bezier.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    smooth(obj)
    add_material(obj, mat)
    return obj


def join_by_material(prefix):
    groups = {}
    for obj in list(bpy.context.scene.objects):
        if obj.type != "MESH":
            continue
        material_name = obj.data.materials[0].name if obj.data.materials else "none"
        groups.setdefault(material_name, []).append(obj)
    for material_name, objects in groups.items():
        bpy.ops.object.select_all(action="DESELECT")
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        if len(objects) > 1:
            bpy.ops.object.join()
        objects[0].name = f"{prefix}_{material_name.replace(' ', '_')}"


clear_scene()

pearl = material("Sport_Pearl", (0.93, 0.90, 0.84), metallic=0.03, roughness=0.5)
stone = material("Sport_Stone", (0.72, 0.69, 0.62), metallic=0.02, roughness=0.82)
gold = material("Sport_Gold", (0.87, 0.68, 0.36), metallic=0.55, roughness=0.3)
glass = material("Sport_Glass", (0.4, 0.9, 0.88), roughness=0.04, alpha=0.2)
field = material("Sport_Field", (0.13, 0.45, 0.28), roughness=0.85)
white = material("Sport_White", (0.94, 1.0, 0.96), roughness=0.4)
dark = material("Sport_Dark", (0.05, 0.11, 0.12), metallic=0.55, roughness=0.35)
cyan = material("Sport_Cyan", (0.2, 0.95, 0.9), roughness=0.25, emission=(0.25, 1.0, 0.9), strength=2.4)
lamp = material("Sport_Lamp", (1.0, 0.92, 0.72), roughness=0.2, emission=(1.0, 0.9, 0.7), strength=3.0)

# Base and field
cylinder("SPORT_Base", (0, 0, 0.22), 9.4, 0.44, stone, vertices=64)
cylinder("SPORT_FieldBase", (0, 0, 0.47), 7.2, 0.5, field, vertices=64)
cube("SPORT_Court", (0, 0, 0.74), (11.4, 7.2, 0.02), field, bevel=0.01)

# Court lines
for x in (-5.55, 5.55):
    cube(f"SPORT_LineX{x}", (x, 0, 0.76), (0.07, 6.9, 0.02), white)
for y in (-3.45, 3.45):
    cube(f"SPORT_LineY{y}", (0, y, 0.76), (11.1, 0.07, 0.02), white)
cube("SPORT_Midline", (0, 0, 0.76), (11.1, 0.07, 0.02), white)
torus("SPORT_CenterCircle", (0, 0, 0.77), 1.5, 0.035, white, rotation=(0, 0, 0), scale=(1, 1, 0.03))

# Glass dome (hemisphere, flattened)
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=7, location=(0, 0, 0.45))
dome = bpy.context.active_object
dome.name = "SPORT_Dome"
dome.scale = (1, 1, 0.62)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.mesh.bisect(plane_co=(0, 0, 0.45), plane_no=(0, 0, 1), clear_inner=True)
bpy.ops.object.mode_set(mode="OBJECT")
smooth(dome)
add_material(dome, glass)

# Dome ribs
for index in range(10):
    angle = (index / 10) * math.pi * 2
    points = []
    for step in range(11):
        t = (step / 10) * (math.pi / 2)
        points.append(
            (
                math.cos(angle) * math.cos(t) * 7,
                math.sin(angle) * math.cos(t) * 7,
                0.45 + math.sin(t) * 7 * 0.62,
            )
        )
    tube(f"SPORT_Rib{index}", points, 0.045, gold, resolution=10)

# Latitude rings
for index, t in enumerate((0.45, 0.85, 1.2)):
    radius = 7 * math.cos(t)
    height = 0.45 + 7 * 0.62 * math.sin(t)
    torus(f"SPORT_Latitude{index}", (0, 0, height), radius, 0.035, gold)

# Elevated running track
torus("SPORT_Track", (0, 0, 3.6), 9.4, 0.34, gold, rotation=(0.16, 0, 0), scale=(1, 1, 0.35))
torus("SPORT_TrackGlow", (0, 0, 3.78), 9.4, 0.06, cyan, rotation=(0.16, 0, 0), scale=(1, 1, 0.35))
for index in range(10):
    angle = (index / 10) * math.pi * 2
    cylinder(
        f"SPORT_Support{index}",
        (math.cos(angle) * 9.4, math.sin(angle) * 9.4, 1.9),
        0.07,
        3.4,
        pearl,
        vertices=8,
    )

# Stadium stands (rounded rings)
for index, (radius, height) in enumerate(((7.7, 0.5), (8.4, 0.8), (9.1, 1.1))):
    torus(f"SPORT_Stand{index}", (0, 0, height), radius, 0.42, stone, scale=(1, 1, 0.7))

# Floodlights
for index, angle in enumerate((0.6, 2.2, 3.8, 5.4)):
    x = math.cos(angle) * 8.6
    y = math.sin(angle) * 8.6
    cylinder(f"SPORT_Pole{index}", (x, y, 2.8), 0.06, 5.2, pearl, vertices=8)
    cube(f"SPORT_Flood{index}", (x, y, 5.45), (0.9, 0.28, 0.22), lamp, bevel=0.02)

# Scoreboard
cube("SPORT_Scoreboard", (0, -8.4, 4.4), (3.4, 0.18, 1.6), dark, bevel=0.05)
cube("SPORT_ScoreboardScreen", (0, -8.28, 4.4), (3.0, 0.03, 1.2), cyan)

# Hoops
for x in (-5.6, 5.6):
    cylinder(f"SPORT_HoopPole{x}", (x, 0, 1.6), 0.09, 3.2, pearl, vertices=8)
    cube(f"SPORT_Backboard{x}", (x, 0, 3.2), (1.4, 0.08, 0.85), glass, bevel=0.02)
    torus(f"SPORT_Rim{x}", (x, 0.45, 2.75), 0.38, 0.04, cyan)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
join_by_material("SPORT")
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format="GLB",
    export_apply=True,
    export_yup=True,
    use_selection=False,
    export_materials="EXPORT",
    export_cameras=False,
    export_lights=False,
)
print(f"EXPORTED {OUT} {os.path.getsize(OUT)} bytes")
