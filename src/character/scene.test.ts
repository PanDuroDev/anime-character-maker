import { Group, Mesh } from "three";
import { describe, expect, it } from "vitest";
import { createPreviewCharacterDocument, createImportedCharacterDocument } from "./document";
import { buildCharacterScene, disposeCharacterScene } from "./scene";

function snapshot(root: Group): unknown {
  return {
    name: root.name,
    children: root.children.map((child) => ({
      name: child.name,
      partId: child.userData.characterPartId,
      position: child.position.toArray(),
      rotation: child.rotation.toArray(),
      scale: child.scale.toArray(),
      children: child.children.map((nested) => ({
        name: nested.name,
        partId: nested.userData.characterPartId,
        meshId: nested.userData.characterMeshId,
        geometry: nested instanceof Mesh
          ? {
              positions: Array.from(nested.geometry.getAttribute("position").array),
              normals: Array.from(nested.geometry.getAttribute("normal").array),
              uvs: Array.from(nested.geometry.getAttribute("uv").array),
              indices: nested.geometry.index?.array
                ? Array.from(nested.geometry.index.array)
                : [],
              groups: nested.geometry.groups,
            }
          : null,
      })),
    })),
  };
}

describe("character scene builder", () => {
  it("rebuilds the same preview from the document after its previous scene is deleted", () => {
    const document = createPreviewCharacterDocument();
    const first = buildCharacterScene(document);
    const firstSnapshot = snapshot(first);
    const firstMeshes: Mesh[] = [];
    first.traverse((object) => {
      if (object instanceof Mesh) firstMeshes.push(object);
    });

    expect(firstMeshes.length).toBe(document.meshes.length);
    for (const mesh of firstMeshes) {
      expect(mesh.geometry.getAttribute("position").count).toBe(
        mesh.geometry.getAttribute("normal").count,
      );
      expect(mesh.geometry.getAttribute("position").count).toBe(
        mesh.geometry.getAttribute("uv").count,
      );
      expect(mesh.geometry.groups.length).toBeGreaterThan(0);
    }

    disposeCharacterScene(first);
    const second = buildCharacterScene(document);
    expect(snapshot(second)).toEqual(firstSnapshot);
    disposeCharacterScene(second);
  });

  it("attaches an imported model as a document part without converting its mesh data", () => {
    const document = createImportedCharacterDocument({
      fileName: "base.glb",
      format: "glb",
      byteLength: 256,
      createId: (kind) => kind + ":asset-test",
    });
    const imported = new Group();
    imported.name = "Imported GLB Scene";
    const root = buildCharacterScene(document, (id) =>
      id === "asset:asset-test" ? imported : null,
    );
    const part = root.children[0];

    expect(part?.userData.characterPartId).toBe("part:asset-test");
    expect(part?.userData.characterAssetId).toBe("asset:asset-test");
    expect(part?.children[0]).toBe(imported);
    expect(document.meshes).toHaveLength(0);
    disposeCharacterScene(root);
  });

  it("fails clearly when an imported asset is unavailable", () => {
    const document = createImportedCharacterDocument({
      fileName: "missing.vrm",
      format: "vrm",
      byteLength: 128,
      createId: (kind) => kind + ":missing",
    });
    expect(() => buildCharacterScene(document)).toThrow("not available");
  });
});
