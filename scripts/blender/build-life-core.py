import math
import os
import random

import bmesh
import bpy
from mathutils import Matrix, Quaternion, Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "public", "models", "life-core.glb")
SCALE = 1.35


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


def uv_sphere(name, location, radius, segments=32, rings=16, mat=None):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments, ring_count=rings, radius=radius, location=location
    )
    obj = bpy.context.active_object
    obj.name = name
    smooth(obj)
    if mat:
        add_material(obj, mat)
    return obj


def ico_sphere(name, location, radius, subdivisions=2, mat=None):
    bpy.ops.mesh.primitive_ico_sphere_add(
        subdivisions=subdivisions, radius=radius, location=location
    )
    obj = bpy.context.active_object
    obj.name = name
    smooth(obj)
    if mat:
        add_material(obj, mat)
    return obj


def cylinder(name, location, radius, depth, mat=None, vertices=32):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=location
    )
    obj = bpy.context.active_object
    obj.name = name
    smooth(obj)
    if mat:
        add_material(obj, mat)
    return obj


def torus(name, location, major_radius, minor_radius, mat=None, major_segments=96, minor_segments=12):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_radius,
        minor_radius=minor_radius,
        major_segments=major_segments,
        minor_segments=minor_segments,
        location=location,
    )
    obj = bpy.context.active_object
    obj.name = name
    smooth(obj)
    if mat:
        add_material(obj, mat)
    return obj


def cube(name, location, size, mat=None, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        modifier = obj.modifiers.new("bevel", "BEVEL")
        modifier.width = bevel
        modifier.segments = 3
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    smooth(obj)
    if mat:
        add_material(obj, mat)
    return obj


def bisect_below(obj, z):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.bisect_plane(
        bm,
        geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
        plane_co=(0.0, 0.0, z),
        plane_no=(0.0, 0.0, 1.0),
        clear_inner=True,
    )
    bm.to_mesh(obj.data)
    bm.free()


def tube(name, points, radius, mat, resolution=16):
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


def segment(name, start, end, radius_start, radius_end, mat, vertices=8):
    start_vector = Vector(start)
    end_vector = Vector(end)
    direction = end_vector - start_vector
    length = direction.length
    if length < 1e-4:
        return None
    bpy.ops.mesh.primitive_cone_add(
        vertices=vertices,
        radius1=radius_start,
        radius2=radius_end,
        depth=length,
        location=(start_vector + end_vector) / 2,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = direction.normalized().to_track_quat("Z", "Y")
    smooth(obj)
    add_material(obj, mat)
    return obj


def leaf_blade(name, location, direction, size, mat):
    verts = [(0, 0, 0), (0.18, 0.35, 0), (0, 0.8, 0), (-0.18, 0.35, 0)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], [(0, 1, 2, 3)])
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.scale = (size, size, size)
    direction_vector = Vector(direction)
    if direction_vector.length < 1e-4:
        direction_vector = Vector((0, 0, 1))
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = direction_vector.normalized().to_track_quat("Y", "Z") @ Quaternion(
        (0, 1, 0), random.random() * math.pi * 2
    )
    add_material(obj, mat)
    return obj


def rng(seed):
    random.seed(seed)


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

pearl = material("Pearl", (0.90, 0.87, 0.80), metallic=0.08, roughness=0.42)
gold = material("Gold", (0.82, 0.62, 0.28), metallic=0.95, roughness=0.22)
stone = material("Stone", (0.72, 0.69, 0.62), metallic=0.02, roughness=0.82)
wood = material("Trunk", (0.24, 0.16, 0.10), roughness=0.88)
leaf = material("Leaf", (0.06, 0.34, 0.18), roughness=0.75, emission=(0.10, 0.65, 0.30), strength=0.15)
leaf_bright = material("LeafBright", (0.18, 0.66, 0.36), roughness=0.62, emission=(0.22, 0.85, 0.45), strength=0.35)
leaf_dark = material("LeafDark", (0.04, 0.24, 0.14), roughness=0.8, emission=(0.06, 0.45, 0.22), strength=0.08)
cyan = material("CyanGlow", (0.25, 0.95, 0.85), roughness=0.3, emission=(0.3, 1.0, 0.9), strength=3.0)
glass = material("DomeGlass", (0.66, 0.92, 0.88), metallic=0.0, roughness=0.05, alpha=0.22)
water = material(
    "Water",
    (0.10, 0.68, 0.62),
    metallic=0.1,
    roughness=0.06,
    alpha=0.78,
    emission=(0.12, 0.95, 0.82),
    strength=1.1,
)

# Base island plinth
cylinder("LC_BaseStone", (0, 0, 0.08), 13.35, 0.16, stone, vertices=96)
torus("LC_BasePearl", (0, 0, 0.32), 12.7, 0.38, pearl)
cylinder("LC_Plaza", (0, 0, 0.22), 13.1, 0.12, stone, vertices=96)
torus("LC_BaseGoldRing", (0, 0, 0.43), 13.15, 0.05, gold)

# Glass hemisphere
dome = uv_sphere("LC_DomeGlass", (0, 0, 0.27), 12.96, segments=64, rings=40, mat=glass)
bisect_below(dome, 0.27)

# Geodesic frame
frame = ico_sphere("LC_DomeFrame", (0, 0, 0.27), 12.96, subdivisions=4, mat=gold)
bisect_below(frame, 0.27)
wire = frame.modifiers.new("wire", "WIREFRAME")
wire.thickness = 0.055
wire.use_replace = True
wire.use_even_offset = True
bpy.context.view_layer.objects.active = frame
bpy.ops.object.modifier_apply(modifier=wire.name)

# Base rim
torus("LC_Rim", (0, 0, 0.62), 12.98, 0.12, gold)

# Pool
cylinder("LC_Pool", (0, 0, 0.38), 5.8, 0.2, water, vertices=64)
torus("LC_PoolRim", (0, 0, 0.5), 5.8, 0.18, pearl)
torus("LC_PoolGlow", (0, 0, 0.55), 5.8, 0.05, cyan)
cylinder("LC_TreeMound", (0, 0, 0.58), 2.7, 0.42, leaf, vertices=32)

# Central tree: recursive branching + individual leaf blades
random.seed(7791)
tips = []


def grow(start, direction, length, radius, depth, name):
    start_vector = Vector(start)
    direction_vector = Vector(direction).normalized()
    end_vector = start_vector + direction_vector * length
    segment(name, start_vector, end_vector, radius, radius * 0.62, wood)

    if depth <= 0:
        tips.append((end_vector, direction_vector, radius))
        return

    children = 3 if depth >= 3 else 2
    for child in range(children):
        axis = Vector(
            (
                random.uniform(-1, 1),
                random.uniform(-1, 1),
                random.uniform(-0.1, 0.8),
            )
        )
        if axis.length < 1e-3:
            axis = Vector((1, 0, 0.2))
        angle = math.radians(22 + random.random() * 22)
        child_direction = Matrix.Rotation(angle, 4, axis.normalized()) @ direction_vector
        child_direction.z += 0.12
        child_direction.normalize()
        grow(
            end_vector,
            child_direction,
            length * (0.66 + random.random() * 0.1),
            radius * 0.62,
            depth - 1,
            f"{name}_{child}",
        )


grow((0, 0, 0.5), (0.05, 0.02, 1), 3.5, 0.56, 4, "LC_Branch")

# Buttress roots
for index in range(7):
    angle = (index / 7) * math.pi * 2
    segment(
        f"LC_RootButtress{index}",
        (0, 0, 0.7),
        (math.cos(angle) * 2.6, math.sin(angle) * 2.6, 0.32),
        0.3,
        0.04,
        wood,
        vertices=6,
    )

# Leaf blades and volume clusters at every branch tip
for tip_index, (tip, _, _) in enumerate(tips):
    for leaf_index in range(24):
        leaf_direction = Vector(
            (
                random.uniform(-1, 1),
                random.uniform(-1, 1),
                random.uniform(-0.4, 1),
            )
        ).normalized()
        offset = leaf_direction * (0.08 + random.random() * 0.38)
        size = 0.24 + random.random() * 0.28
        leaf_material = (
            leaf_bright if leaf_index % 5 == 0 else leaf_dark if leaf_index % 3 == 0 else leaf
        )
        leaf_blade(
            f"LC_Leaf{tip_index}_{leaf_index}",
            tip + offset,
            leaf_direction,
            size,
            leaf_material,
        )

    for cluster_index in range(4):
        ico_sphere(
            f"LC_LeafCluster{tip_index}_{cluster_index}",
            tip
            + Vector(
                (
                    random.uniform(-0.45, 0.45),
                    random.uniform(-0.45, 0.45),
                    random.uniform(-0.25, 0.45),
                )
            ),
            0.16 + random.random() * 0.18,
            subdivisions=1,
            mat=leaf_dark if cluster_index % 2 == 0 else leaf,
        )

# Soft crown fill so the tree reads as a canopy, not scattered blades
for filler_index in range(90):
    angle = random.random() * math.pi * 2
    radius = math.sqrt(random.random()) * 3.8
    height = 8.4 + random.random() * 2.8
    ico_sphere(
        f"LC_CrownFill{filler_index}",
        (math.cos(angle) * radius, math.sin(angle) * radius, height),
        0.16 + random.random() * 0.16,
        subdivisions=1,
        mat=leaf_bright if filler_index % 7 == 0 else leaf_dark if filler_index % 3 == 0 else leaf,
    )

# Hanging vines and blossoms
for vine_index, (tip, _, _) in enumerate(tips[:10]):
    tube(
        f"LC_HangingVine{vine_index}",
        [
            tip,
            tip + Vector((random.uniform(-0.2, 0.2), random.uniform(-0.2, 0.2), -1.1)),
            tip + Vector((random.uniform(-0.3, 0.3), random.uniform(-0.3, 0.3), -2.0)),
        ],
        0.025,
        leaf,
        resolution=6,
    )

for orb_index, (tip, _, _) in enumerate(tips[::3][:10]):
    uv_sphere(
        f"LC_Blossom{orb_index}",
        (tip.x, tip.y, tip.z + 0.15),
        0.08,
        mat=cyan,
        segments=8,
        rings=6,
    )

# Cyan spiral around the trunk
spiral_points = []
for step in range(22):
    t = step / 21
    angle = t * math.pi * 5
    spiral_points.append(
        (
            math.cos(angle) * (0.55 + 0.1 * math.sin(t * math.pi)),
            math.sin(angle) * (0.55 + 0.1 * math.sin(t * math.pi)),
            0.8 + t * 9.2,
        )
    )
tube("LC_TrunkVine", spiral_points, 0.035, cyan, resolution=10)

uv_sphere("LC_HeartOrb", (0, 0, 8.7), 0.5, mat=cyan, segments=24, rings=16)

rng(9021)
for index in range(18):
    angle = random.random() * math.pi * 2
    radius = 1.5 + random.random() * 3.0
    height = 8.4 + random.random() * 2.6
    uv_sphere(
        f"LC_Ember{index}",
        (math.cos(angle) * radius, math.sin(angle) * radius, height),
        0.07,
        mat=cyan,
        segments=8,
        rings=6,
    )

# Root light veins
for index in range(8):
    angle = (index / 8) * math.pi * 2 + 0.2
    tube(
        f"LC_Root{index}",
        [
            (0, 0, 0.55),
            (math.cos(angle) * 1.7, math.sin(angle) * 1.7, 0.55),
            (math.cos(angle + 0.08) * 3.8, math.sin(angle + 0.08) * 3.8, 0.55),
            (math.cos(angle) * 5.3, math.sin(angle) * 5.3, 0.55),
        ],
        0.05,
        cyan,
    )

# Ring sky garden
torus("LC_GardenRing", (0, 0, 6.1), 7.42, 0.67, pearl)
torus("LC_GardenRail", (0, 0, 7.0), 7.55, 0.05, gold)
for index in range(12):
    angle = (index / 12) * math.pi * 2
    cylinder(
        f"LC_RailPost{index}",
        (math.cos(angle) * 7.55, math.sin(angle) * 7.55, 6.78),
        0.035,
        0.44,
        gold,
        vertices=8,
    )
for index in range(8):
    angle = (index / 8) * math.pi * 2
    x, y = math.cos(angle) * 7.42, math.sin(angle) * 7.42
    cylinder(f"LC_Planter{index}", (x, y, 6.62), 0.48, 0.42, pearl, vertices=12)
    ico_sphere(f"LC_PlanterPlant{index}", (x, y, 7.18), 0.5, subdivisions=2, mat=leaf)
for index in range(24):
    angle = (index / 24) * math.pi * 2 + 0.2
    ico_sphere(
        f"LC_RingPlant{index}",
        (math.cos(angle) * 7.42, math.sin(angle) * 7.42, 6.88),
        0.22 + (index % 3) * 0.06,
        subdivisions=1,
        mat=leaf_bright if index % 4 == 0 else leaf if index % 2 == 0 else leaf_dark,
    )

# Hanging orbs
for index, angle in enumerate([0.7, 1.8, 2.9, 4.1, 5.3]):
    uv_sphere(
        f"LC_Orb{index}",
        (math.cos(angle) * 8.3, math.sin(angle) * 8.3, 6.0 + (index % 3) * 0.9),
        0.11,
        mat=cyan,
        segments=16,
        rings=10,
    )

# Floating stones
for index, (x, y, z, size) in enumerate(
    [
        (7.4, 3.2, 2.1, 0.9),
        (-6.8, 4.4, 3.2, 0.7),
        (4.2, 7.1, -6.2, 0.8),
        (-4.8, 2.2, -6.8, 0.6),
        (8.1, 6.4, -2.4, 0.55),
    ]
):
    ico_sphere(
        f"LC_Stone{index}",
        (x * SCALE, -z * SCALE, y * SCALE + 0.5),
        size * SCALE,
        subdivisions=1,
        mat=stone,
    )

# Waterfall ribbon
cube("LC_Waterfall", (0, -6.6, 4.2), (1.0, 0.06, 3.4), glass, bevel=0.05)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
join_by_material("LC")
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
