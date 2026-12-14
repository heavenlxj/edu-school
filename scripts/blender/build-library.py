import math
import os

import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "public", "models", "library.glb")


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


def mesh_object(name, verts, faces, mat):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.validate()
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    smooth(obj)
    add_material(obj, mat)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    obj.select_set(False)
    return obj


def lathe(name, profile, mat, segments=64):
    verts = []
    faces = []
    for radius, height in profile:
        for index in range(segments):
            angle = (index / segments) * math.pi * 2
            verts.append((math.cos(angle) * radius, math.sin(angle) * radius, height))

    rings = len(profile)
    for ring in range(rings - 1):
        for index in range(segments):
            a = ring * segments + index
            b = ring * segments + (index + 1) % segments
            c = (ring + 1) * segments + (index + 1) % segments
            d = (ring + 1) * segments + index
            faces.append((a, b, c, d))

    bottom_center = len(verts)
    verts.append((0, 0, profile[0][1]))
    top_center = len(verts)
    verts.append((0, 0, profile[-1][1]))
    last_ring = (rings - 1) * segments
    for index in range(segments):
        nxt = (index + 1) % segments
        faces.append((bottom_center, nxt, index))
        faces.append((top_center, last_ring + index, last_ring + nxt))

    return mesh_object(name, verts, faces, mat)


def band(name, radius, height, z, mat, segments=64):
    verts = []
    faces = []
    for layer in range(2):
        for index in range(segments):
            angle = (index / segments) * math.pi * 2
            verts.append(
                (
                    math.cos(angle) * radius,
                    math.sin(angle) * radius,
                    z - height / 2 + layer * height,
                )
            )
    for index in range(segments):
        nxt = (index + 1) % segments
        faces.append((index, nxt, segments + nxt, segments + index))
    return mesh_object(name, verts, faces, mat)


def cylinder(name, location, radius, depth, mat, vertices=32, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation
    )
    obj = bpy.context.active_object
    obj.name = name
    smooth(obj)
    add_material(obj, mat)
    return obj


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

pearl = material("Lib_Pearl", (0.93, 0.90, 0.84), metallic=0.02, roughness=0.55)
stone = material("Lib_Stone", (0.72, 0.69, 0.62), metallic=0.02, roughness=0.82)
gold = material("Lib_Gold", (0.84, 0.66, 0.36), metallic=0.55, roughness=0.34)
sunshade = material("Lib_Sunshade", (0.86, 0.70, 0.43), metallic=0.3, roughness=0.45)
glass = material("Lib_Glass", (0.32, 0.88, 0.86), roughness=0.05, alpha=0.34)
emerald = material("Lib_Emerald", (0.10, 0.42, 0.24), roughness=0.72)
wood = material("Lib_Wood", (0.32, 0.22, 0.14), roughness=0.86)
beacon = material("Lib_Beacon", (0.95, 0.72, 0.35), roughness=0.3, emission=(1.0, 0.72, 0.3), strength=3.0)

PROFILE = [
    (3.6, 0.0),
    (4.3, 1.2),
    (4.0, 2.6),
    (4.7, 3.8),
    (4.2, 5.2),
    (4.9, 6.4),
    (4.3, 7.8),
    (4.8, 9.0),
    (3.9, 10.4),
    (4.3, 11.6),
    (3.0, 12.6),
    (1.4, 13.0),
]

# Base
cylinder("LIB_Base", (0, 0, 0.3), 7.6, 0.6, stone, vertices=64)
torus("LIB_BaseRing", (0, 0, 0.62), 7.2, 0.12, gold)

# Organic tower shell
lathe("LIB_Tower", PROFILE, pearl, segments=64)

# Glass bands and gold rims
BANDS = [(2.0, 4.24), (4.5, 4.62), (7.1, 4.72), (9.7, 4.47), (11.7, 4.32)]
for index, (height, radius) in enumerate(BANDS):
    band(f"LIB_GlassBand{index}", radius, 1.45, height, glass)
    torus(f"LIB_BandTop{index}", (0, 0, height + 0.73), radius, 0.035, gold)
    torus(f"LIB_BandBottom{index}", (0, 0, height - 0.73), radius, 0.035, gold)
    for mullion in range(24):
        angle = (mullion / 24) * math.pi * 2
        cube(
            f"LIB_Mullion{index}_{mullion}",
            (math.cos(angle) * (radius + 0.01), math.sin(angle) * (radius + 0.01), height),
            (0.035, 0.035, 1.42),
            gold,
            rotation=(0, 0, angle),
        )

# Green belts
for index, (height, radius) in enumerate([(3.1, 4.95), (6.4, 4.95), (9.6, 4.62)]):
    torus(f"LIB_GreenBelt{index}", (0, 0, height), radius, 0.16, emerald)

# Entrance
cube("LIB_Entrance", (0, -4.55, 1.35), (2.6, 0.08, 2.5), glass, bevel=0.04)

# Floating reading platforms (radial cantilevers)
PLATFORMS = [
    (0.45, 4.2, 1.0),
    (2.0, 6.6, 0.82),
    (3.65, 9.0, 1.0),
    (5.1, 11.4, 0.78),
]
for index, (angle, z, scale) in enumerate(PLATFORMS):
    radius = 5.0
    x = math.cos(angle) * radius
    y = math.sin(angle) * radius
    cube(
        f"LIB_Platform{index}",
        (x, y, z),
        (4.6 * scale, 3.0 * scale, 0.22),
        pearl,
        bevel=0.1,
        rotation=(0, 0, angle),
    )
    # outer edge railing
    out = 2.3 * scale
    dx = math.cos(angle) * out
    dy = math.sin(angle) * out
    cube(
        f"LIB_RailGlass{index}",
        (x + dx, y + dy, z + 0.62),
        (0.05, 3.0 * scale, 1.05),
        glass,
        bevel=0.02,
        rotation=(0, 0, angle),
    )
    cube(
        f"LIB_RailTop{index}",
        (x + dx, y + dy, z + 1.16),
        (0.05, 3.2 * scale, 0.05),
        gold,
        rotation=(0, 0, angle),
    )
    ico_sphere(f"LIB_PlatformPlant{index}", (x + dx * 0.2, y + dy * 0.2, z + 0.5), 0.4, emerald, subdivisions=1)

# Facade fins
for index in range(10):
    angle = (index / 10) * math.pi * 2
    height = 2.6 + (index % 5) * 2.15
    cube(
        f"LIB_Fin{index}",
        (math.cos(angle) * 5.18, math.sin(angle) * 5.18, height),
        (1.15, 0.05, 1.75),
        sunshade,
        bevel=0.015,
        rotation=(0, 0, angle),
    )

# Roof deck and beacon
cylinder("LIB_Roof", (0, 0, 13.1), 4.4, 0.26, pearl, vertices=64)
torus("LIB_RoofRail", (0, 0, 13.35), 4.4, 0.05, gold)
cylinder("LIB_BeaconBase", (0, 0, 13.5), 1.2, 0.5, beacon, vertices=32)
ico_sphere("LIB_BeaconOrb", (0, 0, 13.95), 0.42, beacon, subdivisions=2)

# A few trees on the roof and platforms
for index, (x, y, z) in enumerate([(2.4, 1.2, 13.3), (-2.6, -1.0, 13.3)]):
    ico_sphere(f"LIB_RoofTree{index}", (x, y, z), 0.7, emerald, subdivisions=1)
    cylinder(f"LIB_RoofTrunk{index}", (x, y, z - 0.35), 0.08, 0.6, wood, vertices=8)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
join_by_material("LIB")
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
