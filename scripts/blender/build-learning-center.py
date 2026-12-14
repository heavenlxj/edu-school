import math
import os

import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "public", "models", "learning-center.glb")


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
        minor_segments=8,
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


def tube(name, points, radius, mat, resolution=12):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = resolution
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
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

pearl = material("Learn_Pearl", (0.93, 0.90, 0.84), metallic=0.03, roughness=0.52)
stone = material("Learn_Stone", (0.73, 0.70, 0.63), metallic=0.02, roughness=0.82)
gold = material("Learn_Gold", (0.84, 0.66, 0.36), metallic=0.55, roughness=0.34)
glass = material("Learn_Glass", (0.40, 0.90, 0.87), roughness=0.05, alpha=0.28)
emerald = material("Learn_Emerald", (0.10, 0.42, 0.24), roughness=0.72)
solar = material("Learn_Solar", (0.06, 0.16, 0.20), metallic=0.6, roughness=0.25)
wood = material("Learn_Wood", (0.32, 0.22, 0.14), roughness=0.86)
lamp = material("Learn_Lamp", (1.0, 0.86, 0.58), roughness=0.2, emission=(1.0, 0.82, 0.5), strength=3.0)

# Base
cube("LEARN_Base", (0, 0, 0.35), (15, 11, 0.7), stone, bevel=0.16)
cube("LEARN_TerraceBase", (0, 0, 0.78), (12.4, 8.4, 0.5), emerald, bevel=0.1)

FLOORS = []
for index in range(5):
    height = 1.2 + index * 2.4
    x = 1.1 if index % 2 == 0 else -1.1
    y = -0.7 if index % 2 == 0 else 0.7
    FLOORS.append((height, x, y))
    cube(f"LEARN_Slab{index}", (x, y, height), (12, 8, 0.5), pearl, bevel=0.12)
    cube(
        f"LEARN_Terrace{index}",
        (x, y - 3.55, height + 0.3),
        (11.2, 0.7, 0.18),
        emerald,
        bevel=0.05,
    )
    for plant in range(4):
        px = x + (-3.6 + plant * 2.4)
        ico_sphere(
            f"LEARN_Plant{index}_{plant}",
            (px, y - 3.55, height + 0.58),
            0.3,
            emerald,
            subdivisions=1,
        )
    # terrace glass railing
    cube(
        f"LEARN_Railing{index}",
        (x, y - 3.85, height + 0.78),
        (10.8, 0.04, 0.8),
        glass,
        bevel=0.01,
    )

# Glass curtain walls + gold mullions
for index in range(4):
    height, x, y = FLOORS[index]
    glass_z = height + 1.25
    cube(f"LEARN_Glass{index}", (x, y, glass_z), (11.3, 7.3, 2.05), glass, bevel=0.04)
    for mullion in range(9):
        mx = x - 5.0 + mullion * 1.25
        cube(f"LEARN_MullionF{index}_{mullion}", (mx, y - 3.66, glass_z), (0.035, 0.035, 2.02), gold)
        cube(f"LEARN_MullionB{index}_{mullion}", (mx, y + 3.66, glass_z), (0.035, 0.035, 2.02), gold)
    for mullion in range(5):
        my = y - 3.1 + mullion * 1.55
        cube(f"LEARN_MullionL{index}_{mullion}", (x - 5.66, my, glass_z), (0.035, 0.035, 2.02), gold)
        cube(f"LEARN_MullionR{index}_{mullion}", (x + 5.66, my, glass_z), (0.035, 0.035, 2.02), gold)
    cube(f"LEARN_TrimTop{index}", (x, y - 3.66, glass_z + 1.02), (11.3, 0.06, 0.06), gold)
    cube(f"LEARN_TrimBottom{index}", (x, y - 3.66, glass_z - 1.02), (11.3, 0.06, 0.06), gold)

# Vertical service core
cube("LEARN_Core", (-5.2, 3.2, 6), (2.6, 2.6, 12), pearl, bevel=0.15)
cube("LEARN_CoreGold", (-5.2, 1.88, 6), (0.12, 0.03, 11.8), gold)
cube("LEARN_CoreDoor", (-5.2, 1.86, 1.3), (1.2, 0.05, 2.2), glass)

# Roof solar wings
for index, x in enumerate((-2.6, 2.6)):
    cube(
        f"LEARN_Wing{index}",
        (x, 0, 12.35),
        (6.4, 2.4, 0.08),
        solar,
        bevel=0.03,
        rotation=(0, 0.24 if index == 0 else -0.24, 0),
    )
torus("LEARN_RoofRing", (0, 0, 12.45), 3.9, 0.05, gold)

# A few roof plants
for index, (x, y) in enumerate([(2.2, 1.4), (-2.4, -1.2), (0.4, 2.2)]):
    ico_sphere(f"LEARN_RoofPlant{index}", (x, y, 12.1), 0.45, emerald, subdivisions=1)

# Entrance
cube("LEARN_Entrance", (0, -4.15, 1.5), (3.0, 0.08, 2.6), glass, bevel=0.04)
cube("LEARN_EntranceFrame", (0, -4.18, 2.85), (3.2, 0.06, 0.06), gold)

# Skybridge stub
tube(
    "LEARN_Bridge",
    [(4.1, -3.2, 7.6), (6.3, -4.6, 8.3), (8.6, -6.2, 9.2), (10.4, -7.4, 9.8)],
    0.55,
    glass,
)
tube(
    "LEARN_BridgeRail",
    [(4.1, -3.2, 8.24), (6.3, -4.6, 8.94), (8.6, -6.2, 9.84), (10.4, -7.4, 10.44)],
    0.04,
    gold,
)

# Corner lamps
for index, (x, y) in enumerate([(-4.8, -4.1), (4.8, -4.1), (-4.8, 4.1), (4.8, 4.1)]):
    ico_sphere(f"LEARN_Lamp{index}", (x, y, 1.0), 0.11, lamp, subdivisions=1)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
join_by_material("LEARN")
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
