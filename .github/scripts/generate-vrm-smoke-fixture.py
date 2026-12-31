#!/usr/bin/env python3
"""Generate a self-contained, project-authored VRM 0.x avatar for import smoke tests."""

from __future__ import annotations

import json
import struct
import sys
from pathlib import Path
from typing import Any

class Glb:
    def __init__(self) -> None:
        self.data = bytearray()
        self.views: list[dict[str, Any]] = []
        self.accessors: list[dict[str, Any]] = []

    def view(self, raw: bytes, target: int | None = None) -> int:
        while len(self.data) % 4:
            self.data.append(0)
        offset = len(self.data)
        self.data.extend(raw)
        value: dict[str, Any] = {"buffer": 0, "byteOffset": offset, "byteLength": len(raw)}
        if target is not None:
            value["target"] = target
        self.views.append(value)
        return len(self.views) - 1

    def accessor(self, view: int, component: int, count: int, kind: str,
                 minimum: list[float] | None = None,
                 maximum: list[float] | None = None) -> int:
        value: dict[str, Any] = {
            "bufferView": view, "componentType": component, "count": count, "type": kind,
        }
        if minimum is not None:
            value["min"] = minimum
        if maximum is not None:
            value["max"] = maximum
        self.accessors.append(value)
        return len(self.accessors) - 1

def add_mesh(builder: Glb, name: str, boxes: list[dict[str, Any]], material: int) -> dict[str, Any]:
    positions: list[float] = []
    normals: list[float] = []
    joints: list[int] = []
    weights: list[float] = []
    indices: list[int] = []
    faces = [
        ((0, 0, 1), ((-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1))),
        ((0, 0,-1), ((1,-1,-1),(-1,-1,-1),(-1,1,-1),(1,1,-1))),
        ((1, 0, 0), ((1,-1,1),(1,-1,-1),(1,1,-1),(1,1,1))),
        ((-1,0, 0), ((-1,-1,-1),(-1,-1,1),(-1,1,1),(-1,1,-1))),
        ((0, 1, 0), ((-1,1,1),(1,1,1),(1,1,-1),(-1,1,-1))),
        ((0,-1, 0), ((-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1))),
    ]
    for box in boxes:
        cx, cy, cz = box["center"]
        sx, sy, sz = box["size"]
        joint = box["joint"]
        for normal, corners in faces:
            start = len(positions) // 3
            for x, y, z in corners:
                positions.extend((cx + x*sx/2, cy + y*sy/2, cz + z*sz/2))
                normals.extend(normal)
                joints.extend((joint, 0, 0, 0))
                weights.extend((1.0, 0.0, 0.0, 0.0))
            indices.extend((start, start+1, start+2, start, start+2, start+3))
    count = len(positions) // 3
    low = [min(positions[i::3]) for i in range(3)]
    high = [max(positions[i::3]) for i in range(3)]
    def floats(values: list[float]) -> bytes:
        return struct.pack("<" + "f"*len(values), *values)
    def ushorts(values: list[int]) -> bytes:
        return struct.pack("<" + "H"*len(values), *values)
    p = builder.accessor(builder.view(floats(positions), 34962), 5126, count, "VEC3", low, high)
    n = builder.accessor(builder.view(floats(normals), 34962), 5126, count, "VEC3")
    j = builder.accessor(builder.view(ushorts(joints), 34962), 5123, count, "VEC4")
    w = builder.accessor(builder.view(floats(weights), 34962), 5126, count, "VEC4")
    ix = builder.accessor(builder.view(ushorts(indices), 34963), 5123, len(indices), "SCALAR")
    return {"name": name, "primitives": [{
        "attributes": {"POSITION": p, "NORMAL": n, "JOINTS_0": j, "WEIGHTS_0": w},
        "indices": ix, "material": material, "mode": 4,
    }]}

def create_fixture(destination: Path) -> None:
    bones: list[dict[str, Any]] = []
    def bone(name: str, parent: int | None, offset: tuple[float,float,float]) -> int:
        index = len(bones)
        base = bones[parent]["world"] if parent is not None else (0.0,0.0,0.0)
        world = tuple(base[i] + offset[i] for i in range(3))
        bones.append({"name": name, "parent": parent, "offset": offset, "world": world, "children": []})
        if parent is not None:
            bones[parent]["children"].append(index)
        return index

    # Adult-proportioned neutral humanoid: 20 humanoid bones plus 210 hair joints.
    hips = bone("J_Bip_C_Hips", None, (0.0,0.91,0.0))
    spine = bone("J_Bip_C_Spine", hips, (0.0,0.11,0.0))
    chest = bone("J_Bip_C_Chest", spine, (0.0,0.20,0.0))
    upper_chest = bone("J_Bip_C_UpperChest", chest, (0.0,0.08,0.0))
    neck = bone("J_Bip_C_Neck", upper_chest, (0.0,0.14,0.0))
    head = bone("J_Bip_C_Head", neck, (0.0,0.15,0.0))
    ls = bone("J_Bip_L_Shoulder", chest, (-0.22,0.09,0.0))
    lua = bone("J_Bip_L_UpperArm", ls, (-0.14,-0.01,0.0))
    lla = bone("J_Bip_L_LowerArm", lua, (-0.04,-0.28,0.0))
    lh = bone("J_Bip_L_Hand", lla, (-0.03,-0.25,0.0))
    rs = bone("J_Bip_R_Shoulder", chest, (0.22,0.09,0.0))
    rua = bone("J_Bip_R_UpperArm", rs, (0.14,-0.01,0.0))
    rla = bone("J_Bip_R_LowerArm", rua, (0.04,-0.28,0.0))
    rh = bone("J_Bip_R_Hand", rla, (0.03,-0.25,0.0))
    lul = bone("J_Bip_L_UpperLeg", hips, (-0.12,-0.09,0.0))
    lll = bone("J_Bip_L_LowerLeg", lul, (0.0,-0.36,0.0))
    lf = bone("J_Bip_L_Foot", lll, (0.0,-0.34,0.08))
    rul = bone("J_Bip_R_UpperLeg", hips, (0.12,-0.09,0.0))
    rll = bone("J_Bip_R_LowerLeg", rul, (0.0,-0.36,0.0))
    rf = bone("J_Bip_R_Foot", rll, (0.0,-0.34,0.08))

    body = [
        {"center":(0,1.67,0),"size":(0.34,0.38,0.29),"joint":head},
        {"center":(0,1.47,0),"size":(0.13,0.16,0.13),"joint":neck},
        {"center":(-0.43,1.08,0),"size":(0.14,0.36,0.14),"joint":lla},
        {"center":(-0.33,1.29,0),"size":(0.16,0.34,0.16),"joint":lua},
        {"center":(-0.49,0.79,0.02),"size":(0.13,0.16,0.13),"joint":lh},
        {"center":(0.43,1.08,0),"size":(0.14,0.36,0.14),"joint":rla},
        {"center":(0.33,1.29,0),"size":(0.16,0.34,0.16),"joint":rua},
        {"center":(0.49,0.79,0.02),"size":(0.13,0.16,0.13),"joint":rh},
    ]
    outfit = [
        {"center":(0,1.19,0),"size":(0.43,0.52,0.25),"joint":chest},
        {"center":(0,0.86,0),"size":(0.38,0.22,0.23),"joint":hips},
        {"center":(-0.12,0.60,0),"size":(0.17,0.43,0.18),"joint":lul},
        {"center":(-0.12,0.27,0),"size":(0.14,0.37,0.15),"joint":lll},
        {"center":(-0.12,0.08,0.05),"size":(0.17,0.12,0.29),"joint":lf},
        {"center":(0.12,0.60,0),"size":(0.17,0.43,0.18),"joint":rul},
        {"center":(0.12,0.27,0),"size":(0.14,0.37,0.15),"joint":rll},
        {"center":(0.12,0.08,0.05),"size":(0.17,0.12,0.29),"joint":rf},
    ]
    hair: list[dict[str, Any]] = []
    for strand in range(10):
        parent = head
        for segment in range(21):
            offset = ((-0.225 + 0.45*strand/9) if segment == 0 else 0.0,
                      0.035 if segment == 0 else -0.036,
                      -0.14 if segment == 0 else -0.002)
            joint = bone(f"J_Sec_Hair_{strand+1:02d}_{segment+1:02d}", parent, offset)
            hair.append({"center":bones[joint]["world"],"size":(0.038,0.075,0.035),"joint":joint})
            parent = joint

    count = len(bones)
    if count != 230:
        raise RuntimeError(f"Expected exactly 230 joints, generated {count}.")
    builder = Glb()
    meshes = [
        add_mesh(builder,"Body Mesh",body,0),
        add_mesh(builder,"Outfit Mesh",outfit,1),
        add_mesh(builder,"Hair Mesh",hair,2),
    ]
    inverse: list[float] = []
    for item in bones:
        x,y,z = item["world"]
        inverse.extend((1,0,0,0, 0,1,0,0, 0,0,1,0, -x,-y,-z,1))
    inverse_accessor = builder.accessor(
        builder.view(struct.pack("<"+"f"*len(inverse),*inverse)),5126,count,"MAT4"
    )
    nodes: list[dict[str, Any]] = []
    for item in bones:
        node: dict[str, Any] = {"name":item["name"],"translation":list(item["offset"])}
        if item["children"]:
            node["children"] = item["children"]
        nodes.append(node)
    mesh_nodes = []
    for index, name in enumerate(("Body Mesh","Outfit Mesh","Hair Mesh")):
        mesh_nodes.append(len(nodes))
        nodes.append({"name":name,"mesh":index,"skin":0})

    human = [
        ("hips",hips),("spine",spine),("chest",chest),("upperChest",upper_chest),
        ("neck",neck),("head",head),("leftShoulder",ls),("leftUpperArm",lua),
        ("leftLowerArm",lla),("leftHand",lh),("rightShoulder",rs),("rightUpperArm",rua),
        ("rightLowerArm",rla),("rightHand",rh),("leftUpperLeg",lul),("leftLowerLeg",lll),
        ("leftFoot",lf),("rightUpperLeg",rul),("rightLowerLeg",rll),("rightFoot",rf),
    ]
    vrm_materials = [{
        "name":name,"shader":"VRM_USE_GLTFSHADER","renderQueue":-1,
        "floatProperties":{},"vectorProperties":{},"textureProperties":{},
        "keywordMap":{},"tagMap":{},
    } for name in ("Body","Outfit","Hair")]
    vrm = {
        "specVersion":"0.0",
        "exporterVersion":"PanDuroDev VRM smoke fixture generator",
        "meta":{
            "title":"Adult Rig Smoke Test","version":"1.0","author":"PanDuroDev",
            "contactInformation":"","reference":"","texture":-1,
            "allowedUserName":"Everyone","violentUssageName":"Disallow",
            "sexualUssageName":"Disallow","commercialUssageName":"Allow",
            "otherPermissionUrl":"","licenseName":"CC0",
            "otherLicenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/",
        },
        "humanoid":{
            "humanBones":[{"bone":name,"node":index,"useDefaultValues":True} for name,index in human],
            "armStretch":0.05,"legStretch":0.05,"upperArmTwist":0.5,"lowerArmTwist":0.5,
            "upperLegTwist":0.5,"lowerLegTwist":0.5,"feetSpacing":0.0,"hasTranslationDoF":False,
        },
        "firstPerson":{"firstPersonBone":head,"firstPersonBoneOffset":{"x":0,"y":0,"z":0},"meshAnnotations":[]},
        "blendShapeMaster":{"blendShapeGroups":[]},
        "secondaryAnimation":{"boneGroups":[],"colliderGroups":[]},
        "materialProperties":vrm_materials,
    }
    gltf = {
        "asset":{"version":"2.0","generator":"PanDuroDev Anime Character Maker test fixture"},
        "scene":0,"scenes":[{"name":"Adult Rig Smoke Test","nodes":[hips,*mesh_nodes]}],
        "nodes":nodes,"meshes":meshes,
        "materials":[
            {"name":"Body","pbrMetallicRoughness":{"baseColorFactor":[0.76,0.52,0.39,1],"metallicFactor":0,"roughnessFactor":1}},
            {"name":"Outfit","pbrMetallicRoughness":{"baseColorFactor":[0.25,0.34,0.68,1],"metallicFactor":0,"roughnessFactor":0.9}},
            {"name":"Hair","pbrMetallicRoughness":{"baseColorFactor":[0.1,0.09,0.16,1],"metallicFactor":0,"roughnessFactor":0.95}},
        ],
        "skins":[{"name":"Adult Rig (230 joints)","inverseBindMatrices":inverse_accessor,"skeleton":hips,"joints":list(range(count))}],
        "buffers":[{"byteLength":len(builder.data)}],
        "bufferViews":builder.views,"accessors":builder.accessors,
        "extensionsUsed":["VRM"],"extensions":{"VRM":vrm},
    }
    json_chunk = json.dumps(gltf,separators=(",",":"),ensure_ascii=False).encode()
    json_chunk += b" " * ((-len(json_chunk)) % 4)
    binary = bytes(builder.data)
    binary += b"\0" * ((-len(binary)) % 4)
    total = 12 + 8 + len(json_chunk) + 8 + len(binary)
    output = bytearray(struct.pack("<III",0x46546C67,2,total))
    output.extend(struct.pack("<II",len(json_chunk),0x4E4F534A))
    output.extend(json_chunk)
    output.extend(struct.pack("<II",len(binary),0x004E4942))
    output.extend(binary)
    destination.parent.mkdir(parents=True,exist_ok=True)
    destination.write_bytes(output)

    parsed = json.loads(json_chunk.decode())
    if len(output) != total or parsed["extensions"]["VRM"]["specVersion"] != "0.0":
        raise RuntimeError("Generated GLB/VRM container validation failed.")
    if len(parsed["skins"][0]["joints"]) != 230 or len(parsed["extensions"]["VRM"]["humanoid"]["humanBones"]) != 20:
        raise RuntimeError("Generated humanoid rig validation failed.")
    for mesh in parsed["meshes"]:
        attrs = mesh["primitives"][0]["attributes"]
        if not {"POSITION","JOINTS_0","WEIGHTS_0"}.issubset(attrs):
            raise RuntimeError(f"{mesh['name']} is not a skinned mesh.")
    print(json.dumps({
        "file":str(destination),"bytes":len(output),"format":"VRM 0.x / glTF 2.0 GLB",
        "joint_count":count,"humanoid_bones":len(human),
        "skinned_meshes":[mesh["name"] for mesh in parsed["meshes"]],"license":"CC0 1.0",
    }))

if __name__ == "__main__":
    output = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("artifacts/vrm-smoke-fixture/AdultRig-230-bones.vrm")
    create_fixture(output)
