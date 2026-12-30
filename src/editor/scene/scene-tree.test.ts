import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from "three";
import { describe, expect, it } from "vitest";
import { buildSceneTree } from "./scene-tree";

describe("buildSceneTree", () => {
  it("preserves parent depth and stable object references", () => {
    const character = new Group();
    const head = new Group();
    head.name = "Head";
    const face = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
    face.name = "Face";
    head.add(face);
    character.add(head);

    const nodes = buildSceneTree(character);

    expect(nodes).toEqual([
      { id: head.uuid, name: "Head", kind: "group", depth: 0 },
      { id: face.uuid, name: "Face", kind: "mesh", depth: 1 },
    ]);

    face.geometry.dispose();
    (face.material as MeshBasicMaterial).dispose();
  });

  it("assigns a readable fallback to unnamed objects", () => {
    const character = new Group();
    character.add(new Mesh(new BoxGeometry(), new MeshBasicMaterial()));

    expect(buildSceneTree(character)[0]?.name).toBe("Mesh 1");
  });
});
