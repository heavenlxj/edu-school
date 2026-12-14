import math
import os

import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "public", "models", "shuttle.glb")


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


def cube(name, location, size, mat, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        modifier = obj.modifiers.new("bevel", "BEVEL")
        modifier.width = bevel
        modifier.segments = 4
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


def sphere(name, location, radius, mat, segments=20, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments, ring_count=rings, radius=radius, location=location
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
        major_segments=32,
        minor_segments=8,
        location=location,
        rotation=rotation,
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

pearl = material("SH_Pearl", (0.91, 0.89, 0.84), metallic=0.15, roughness=0.28)
dark = material("SH_Dark", (0.06, 0.10, 0.10), metallic=0.7, roughness=0.32)
glass = material("SH_Glass", (0.65, 0.93, 0.90), metallic=0.0, roughness=0.04, alpha=0.28)
gold = material("SH_Gold", (0.83, 0.63, 0.28), metallic=0.95, roughness=0.22)
cyan = material("SH_Cyan", (0.25, 0.95, 0.86), roughness=0.25, emission=(0.3, 1.0, 0.9), strength=4.0)
white = material("SH_White", (1.0, 0.98, 0.90), roughness=0.2, emission=(1.0, 0.95, 0.8), strength=5.0)
seat = material("SH_Seat", (0.18, 0.24, 0.24), roughness=0.72)

# Main shell
cube("SH_Body", (0, 0, 0.58), (1.05, 1.95, 0.4), pearl, bevel=0.15)
cube("SH_Skirt", (0, 0, 0.31), (0.98, 1.82, 0.16), dark, bevel=0.07)
cube("SH_Cabin", (0, 0, 0.85), (0.84, 1.28, 0.34), glass, bevel=0.11)
cube("SH_Roof", (0, 0.05, 1.04), (0.74, 1.08, 0.075), pearl, bevel=0.035)

# Roof sensor
cylinder("SH_SensorBase", (0, 0, 1.09), 0.15, 0.08, dark, vertices=20)
sphere("SH_SensorDome", (0, 0, 1.16), 0.1, cyan)

# Wheels and hubcaps
for x in (-0.53, 0.53):
    for y in (-0.6, 0.6):
        cylinder(
            f"SH_Wheel_{x}_{y}",
            (x, y, 0.24),
            0.17,
            0.09,
            dark,
            vertices=20,
            rotation=(0, math.radians(90), 0),
        )
        cylinder(
            f"SH_Hub_{x}_{y}",
            (x * 1.06, y, 0.24),
            0.075,
            0.02,
            gold,
            vertices=16,
            rotation=(0, math.radians(90), 0),
        )

# Lights
for x in (-0.32, 0.32):
    sphere(f"SH_Head_{x}", (x, -1.0, 0.6), 0.055, white)
    sphere(f"SH_Tail_{x}", (x, 1.0, 0.6), 0.045, cyan)

# Front light bar and underglow
cube("SH_LightBar", (0, -1.015, 0.6), (0.62, 0.03, 0.14), white, bevel=0.01)
cube("SH_Underglow", (0, 0, 0.19), (0.86, 1.72, 0.025), cyan, bevel=0.01)

# Seats visible through the glass
for y in (-0.18, 0.32):
    cube(f"SH_Seat_{y}", (0, y, 0.8), (0.38, 0.34, 0.18), seat, bevel=0.04)
    cube(f"SH_SeatBack_{y}", (0, y + 0.18, 0.95), (0.38, 0.08, 0.34), seat, bevel=0.03)

# Steering wheel
torus("SH_WheelRing", (0, -0.48, 0.88), 0.13, 0.018, dark, rotation=(math.radians(90), 0, 0))

# Side mirrors
for x in (-0.54, 0.54):
    cube(f"SH_Mirror_{x}", (x, -0.52, 0.78), (0.08, 0.14, 0.08), pearl, bevel=0.02)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
join_by_material("SH")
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
