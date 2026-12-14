import math
import os

import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "public", "models", "innovation-center.glb")
ARC = math.pi * 1.72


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


def cylinder(name, location, radius, depth, mat, vertices=24, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation
    )
    obj = bpy.context.active_object
    obj.name = name
    smooth(obj)
    add_material(obj, mat)
    return obj


def torus(name, location, major_radius, minor_radius, mat, rotation=(0, 0, 0)):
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


def arc_points(radius, z, start=0.0, length=ARC, segments=64):
    return [
        (
            math.cos(start + (index / segments) * length) * radius,
            math.sin(start + (index / segments) * length) * radius,
            z,
        )
        for index in range(segments + 1)
    ]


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

pearl = material("Inno_Pearl", (0.92, 0.89, 0.83), metallic=0.03, roughness=0.48)
stone = material("Inno_Stone", (0.72, 0.69, 0.62), metallic=0.02, roughness=0.82)
gold = material("Inno_Gold", (0.84, 0.66, 0.36), metallic=0.55, roughness=0.32)
glass = material("Inno_Glass", (0.36, 0.9, 0.88), roughness=0.05, alpha=0.3)
dark = material("Inno_Dark", (0.05, 0.12, 0.14), metallic=0.6, roughness=0.35)
cyan = material("Inno_Cyan", (0.2, 0.95, 0.9), roughness=0.25, emission=(0.25, 1.0, 0.92), strength=3.0)
white = material("Inno_White", (1.0, 0.98, 0.92), roughness=0.2, emission=(1.0, 0.95, 0.85), strength=2.0)
green = material("Inno_Green", (0.1, 0.42, 0.24), roughness=0.72)

# Base
cylinder("INNO_Base", (0, 0, 0.3), 9.4, 0.6, stone, vertices=64)
torus("INNO_BaseRing", (0, 0, 0.62), 8.1, 0.15, gold)

# Main torus shell
tube("INNO_Ring", arc_points(6, 2.55), 2.15, pearl, resolution=16)
# Glass laboratory band
tube("INNO_GlassBand", arc_points(6, 3.5), 0.95, glass, resolution=16)
tube("INNO_BandTop", arc_points(6, 4.45), 0.045, gold, resolution=12)
tube("INNO_BandBottom", arc_points(6, 2.55), 0.045, gold, resolution=12)
# inner luminous seamtube("INNO_InnerSeam", arc_points(6, 0.82), 0.08, cyan, resolution=12)

# Laboratory pods along the arc
for index in range(9):
    angle = 0.14 + (index / 9) * ARC
    x = math.cos(angle) * 6
    y = math.sin(angle) * 6
    cube(
        f"INNO_Pod{index}",
        (x, y, 4.35),
        (1.75, 1.55, 1.25),
        glass,
        bevel=0.1,
        rotation=(0, 0, angle),
    )
    cube(
        f"INNO_PodFrame{index}",
        (x, y, 3.68),
        (1.9, 1.7, 0.1),
        gold,
        bevel=0.03,
        rotation=(0, 0, angle),
    )

# Central holographic globe
ico_sphere("INNO_GlobeCore", (0, 0, 5), 1.72, cyan, subdivisions=2)
globe = bpy.context.active_object
wire = globe.modifiers.new("wire", "WIREFRAME")
wire.thickness = 0.025
wire.use_replace = True
wire.use_even_offset = True
bpy.context.view_layer.objects.active = globe
bpy.ops.object.modifier_apply(modifier=wire.name)
torus("INNO_GlobeRingA", (0, 0, 5), 2.3, 0.03, gold, rotation=(math.radians(70), 0, 0))
torus("INNO_GlobeRingB", (0, 0, 5), 2.6, 0.025, cyan, rotation=(math.radians(100), 0, 0.3))

# Data columns
for x in (-2.7, 2.7):
    cylinder("INNO_DataColumn" + ("L" if x < 0 else "R"), (x, 0, 3.0), 0.1, 4.4, cyan, vertices=8)

# Antennas
for index, angle in enumerate((0.4, 2.1, 4.3)):
    x = math.cos(angle) * 5.2
    y = math.sin(angle) * 5.2
    cylinder(f"INNO_Antenna{index}", (x, y, 6.6), 0.045, 3.6, dark, vertices=8)
    ico_sphere(f"INNO_AntennaTip{index}", (x, y, 8.5), 0.16, cyan, subdivisions=1)

# Roof crown
torus("INNO_RoofRing", (0, 0, 7.7), 2.5, 0.06, gold)
torus("INNO_RoofInner", (0, 0, 8.05), 1.9, 0.035, cyan)

# Radial support struts
for index in range(10):
    angle = (index / 10) * math.pi * 2
    x = math.cos(angle) * 6
    y = math.sin(angle) * 6
    cube(
        f"INNO_Strut{index}",
        (x * 0.55, y * 0.55, 1.6),
        (0.12, 0.12, 2.6),
        pearl,
        bevel=0.02,
        rotation=(0, 0, angle),
    )

# Entrance ramp
cube("INNO_Entrance", (0, -8.9, 0.35), (4.2, 5.6, 0.12), stone, bevel=0.05, rotation=(0, 0, 0))
cube("INNO_EntranceGlow", (0, -8.6, 0.44), (3.6, 0.08, 0.08), cyan)

# Small roof gardens on the ring
for index, angle in enumerate((0.9, 2.0, 3.1, 4.2)):
    x = math.cos(angle) * 6
    y = math.sin(angle) * 6
    ico_sphere(f"INNO_Garden{index}", (x, y, 6.7), 0.5, green, subdivisions=1)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
join_by_material("INNO")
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
