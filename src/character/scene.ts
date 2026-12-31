import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  type Object3D,
} from "three";
import { createToonMaterial } from "../editor/scene/create-toon-material";
import { validateCharacterDocument } from "./document";
import type {
  CharacterDocument,
  CharacterMeshData,
  CharacterPart,
  CharacterTransform,
} from "./types";

export type ImportedAssetResolver = (assetId: string) => Object3D | null;

function applyTransform(object: Object3D, transform: CharacterTransform): void {
  object.position.set(...transform.position);
  object.rotation.set(...transform.rotation);
  object.scale.set(...transform.scale);
}

function createGeometry(data: CharacterMeshData, materialIndices: Map<string, number>): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(data.points.flat(), 3),
  );
  geometry.setAttribute("normal", new Float32BufferAttribute(data.normals.flat(), 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(data.uvs.flat(), 2));

  const indices: number[] = [];
  let activeMaterial = -1;
  let groupStart = 0;
  for (const face of data.faces) {
    const materialIndex = materialIndices.get(face.materialId);
    if (materialIndex === undefined) {
      throw new Error("Missing material while building mesh " + data.id + ".");
    }
    if (activeMaterial !== materialIndex && indices.length > groupStart) {
      geometry.addGroup(groupStart, indices.length - groupStart, activeMaterial);
      groupStart = indices.length;
    }
    activeMaterial = materialIndex;
    indices.push(...face.vertices);
  }
  if (indices.length > groupStart) {
    geometry.addGroup(groupStart, indices.length - groupStart, activeMaterial);
  }

  geometry.setIndex(indices);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

function createMeshObject(
  part: Extract<CharacterPart, { kind: "mesh" }>,
  document: CharacterDocument,
): Mesh {
  const data = document.meshes.find((mesh) => mesh.id === part.meshId);
  if (!data) throw new Error("Missing mesh data for part " + part.id + ".");

  const materials = document.materials.map((material) => {
    const created = createToonMaterial(material.color);
    created.side = DoubleSide;
    return created;
  });
  const materialIndices = new Map(
    document.materials.map((material, index) => [material.id, index]),
  );

  const mesh = new Mesh(createGeometry(data, materialIndices), materials);
  mesh.name = part.name;
  mesh.userData.characterPartId = part.id;
  mesh.userData.characterMeshId = part.meshId;
  return mesh;
}

export function buildCharacterScene(
  input: CharacterDocument,
  resolveImportedAsset: ImportedAssetResolver = () => null,
): Group {
  const document = validateCharacterDocument(input);
  const root = new Group();
  root.name = document.name;
  root.userData.characterDocumentId = document.id;

  const objects = new Map<string, Object3D>();
  const pending = [...document.parts];

  while (pending.length > 0) {
    const index = pending.findIndex(
      (part) => part.parentId === null || objects.has(part.parentId),
    );
    if (index < 0) {
      throw new Error("Character parts cannot be arranged into a scene hierarchy.");
    }

    const [part] = pending.splice(index, 1);
    if (!part) continue;

    let object: Object3D;
    if (part.kind === "group") {
      object = new Group();
    } else if (part.kind === "mesh") {
      object = createMeshObject(part, document);
    } else {
      const imported = resolveImportedAsset(part.assetId);
      if (!imported) {
        throw new Error("Imported character asset is not available: " + part.assetId + ".");
      }
      object = new Group();
      object.userData.characterAssetId = part.assetId;
      object.add(imported);
    }

    object.name = part.name;
    object.userData.characterPartId = part.id;
    applyTransform(object, part.transform);

    const parent = part.parentId ? objects.get(part.parentId) : root;
    if (!parent) throw new Error("Missing scene parent for part " + part.id + ".");
    parent.add(object);
    objects.set(part.id, object);
  }

  return root;
}

export function disposeCharacterScene(root: Object3D): void {
  const visit = (object: Object3D, insideImportedAsset: boolean): void => {
    const isImportedAsset =
      insideImportedAsset || typeof object.userData.characterAssetId === "string";

    if (!isImportedAsset && object instanceof Mesh) {
      object.geometry.dispose();
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      materials.forEach((material) => material.dispose());
    }

    for (const child of object.children) visit(child, isImportedAsset);
  };

  visit(root, false);
}
