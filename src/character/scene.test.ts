import { Group, Mesh } from "three";
import { describe, expect, it } from "vitest";
import {
  cloneCharacterDocument,
  createPreviewCharacterDocument,
  createImportedCharacterDocument,
} from "./document";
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


  it("reuses unchanged scene objects and rebuilds only mesh data that changed", () => {
    const original = createPreviewCharacterDocument();
    const first = buildCharacterScene(original);
    const originalTorso = first.getObjectByName("Torso");
    const originalHead = first.getObjectByName("Head");
    const originalEye = first.getObjectByName("Left Eye");
    expect(originalTorso).toBeDefined();
    expect(originalHead).toBeDefined();
    expect(originalEye).toBeInstanceOf(Mesh);

    const renamed = cloneCharacterDocument(original);
    renamed.name = "Renamed Character";
    renamed.parameters[0]!.value = 1.1;
    const second = buildCharacterScene(renamed, undefined, {
      root: first,
      document: original,
    });

    expect(second.name).toBe("Renamed Character");
    expect(second.getObjectByName("Torso")).toBe(originalTorso);
    expect(second.getObjectByName("Head")).toBe(originalHead);
    expect(second.getObjectByName("Left Eye")).toBe(originalEye);

    const geometryChanged = cloneCharacterDocument(renamed);
    const eyePart = geometryChanged.parts.find(
      (part) => part.kind === "mesh" && part.name === "Left Eye",
    );
    const eyeMesh = eyePart?.kind === "mesh"
      ? geometryChanged.meshes.find((mesh) => mesh.id === eyePart.meshId)
      : undefined;
    expect(eyeMesh).toBeDefined();
    eyeMesh!.points[0]![0] += 0.01;

    const third = buildCharacterScene(geometryChanged, undefined, {
      root: second,
      document: renamed,
    });

    expect(third.getObjectByName("Torso")).toBe(originalTorso);
    expect(third.getObjectByName("Head")).toBe(originalHead);
    expect(third.getObjectByName("Left Eye")).not.toBe(originalEye);
    disposeCharacterScene(third);
  });

  it("reuses the imported asset wrapper when unrelated document metadata changes", () => {
    const document = createImportedCharacterDocument({
      fileName: "retained.glb",
      format: "glb",
      byteLength: 512,
      createId: (kind) => kind + ":retained",
    });
    const imported = new Group();
    const first = buildCharacterScene(document, () => imported);
    const importedPart = first.children[0];
    const changed = cloneCharacterDocument(document);
    changed.name = "Renamed Import";
    const second = buildCharacterScene(changed, () => {
      throw new Error("A reused imported asset should not be resolved again.");
    }, { root: first, document });

    expect(second.children[0]).toBe(importedPart);
    expect(second.children[0]?.children[0]).toBe(imported);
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
