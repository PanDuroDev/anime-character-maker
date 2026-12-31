import { Bone, BoxGeometry, Group, Mesh, MeshBasicMaterial } from "three";
import { describe, expect, it } from "vitest";
import { buildSceneTree, getVisibleSceneNodes } from "./scene-tree";

describe("buildSceneTree", () => {
  it("preserves hierarchy and stable object references", () => {
    const character = new Group();
    const head = new Group();
    head.name = "Head";
    const face = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
    face.name = "Face";
    head.add(face);
    character.add(head);

    const nodes = buildSceneTree(character);

    expect(nodes).toEqual([
      {
        id: head.uuid,
        name: "Head",
        kind: "group",
        parentId: null,
        depth: 0,
        hasChildren: true,
        defaultExpanded: true,
      },
      {
        id: face.uuid,
        name: "Face",
        kind: "mesh",
        parentId: head.uuid,
        depth: 1,
        hasChildren: false,
        defaultExpanded: false,
      },
    ]);

    face.geometry.dispose();
    (face.material as MeshBasicMaterial).dispose();
  });

  it("uses readable fallbacks for unnamed meshes", () => {
    const character = new Group();
    const mesh = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
    character.add(mesh);

    expect(buildSceneTree(character)[0]?.name).toBe("Mesh");

    mesh.geometry.dispose();
    (mesh.material as MeshBasicMaterial).dispose();
  });

  it("folds a large skeleton into one closed group before mesh entries", () => {
    const character = new Group();
    const armature = new Group();
    const firstBone = new Bone();
    firstBone.name = "Root";
    let lastBone = firstBone;

    for (let index = 0; index < 219; index += 1) {
      const child = new Bone();
      child.name = "J_Bip_C_" + index;
      lastBone.add(child);
      lastBone = child;
    }

    armature.add(firstBone);
    character.add(armature);

    const body = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
    body.name = "Body Mesh";
    character.add(body);

    const nodes = buildSceneTree(character);
    const bonesGroup = nodes[0];
    const expandedDefaults = new Set(
      nodes.filter((node) => node.defaultExpanded).map((node) => node.id),
    );
    const visible = getVisibleSceneNodes(nodes, expandedDefaults);

    expect(bonesGroup).toMatchObject({
      name: "Bones (220)",
      kind: "bones",
      defaultExpanded: false,
    });
    expect(visible[0]).toEqual(bonesGroup);
    expect(visible.some((node) => node.name === "Body Mesh")).toBe(true);
    expect(visible.some((node) => node.kind === "bone")).toBe(false);

    const withBonesExpanded = new Set(expandedDefaults);
    withBonesExpanded.add(bonesGroup.id);
    expect(getVisibleSceneNodes(nodes, withBonesExpanded).some(
      (node) => node.name === "Root",
    )).toBe(true);

    body.geometry.dispose();
    (body.material as MeshBasicMaterial).dispose();
  });

  it("hides descendants of collapsed branches and restores them when expanded", () => {
    const root = new Group();
    const outer = new Group();
    const inner = new Group();
    const mesh = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
    outer.name = "Outer";
    inner.name = "Inner";
    mesh.name = "Mesh";
    inner.add(mesh);
    outer.add(inner);
    root.add(outer);

    const nodes = buildSceneTree(root);
    const outerNode = nodes.find((node) => node.name === "Outer");
    expect(outerNode).toBeDefined();

    const collapsed = getVisibleSceneNodes(nodes, new Set());
    expect(collapsed.map((node) => node.name)).toEqual(["Outer"]);

    const expanded = getVisibleSceneNodes(nodes, new Set([outerNode!.id, nodes[1]!.id]));
    expect(expanded.map((node) => node.name)).toEqual(["Outer", "Inner", "Mesh"]);

    mesh.geometry.dispose();
    (mesh.material as MeshBasicMaterial).dispose();
  });
});
