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

export interface PreviousCharacterScene {
  root: Group;
  document: CharacterDocument;
}

interface PreparedPart {
  part: CharacterPart;
  object: Object3D;
  reused: boolean;
}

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

function getMeshRenderSignature(
  part: Extract<CharacterPart, { kind: "mesh" }>,
  document: CharacterDocument,
): string {
  const data = document.meshes.find((mesh) => mesh.id === part.meshId);
  if (!data) throw new Error("Missing mesh data for part " + part.id + ".");
  const usedMaterialIds = [...new Set(data.faces.map((face) => face.materialId))].sort();
  const materials = usedMaterialIds.map((id) => {
    const material = document.materials.find((entry) => entry.id === id);
    if (!material) throw new Error("Missing material " + id + ".");
    return [material.id, material.name, material.color, material.shading];
  });
  return JSON.stringify([
    data.id,
    data.partId,
    data.points,
    data.edges,
    data.faces.map((face) => [face.vertices, face.materialId]),
    data.uvs,
    data.normals,
    materials,
  ]);
}

function createMeshObject(
  part: Extract<CharacterPart, { kind: "mesh" }>,
  document: CharacterDocument,
): Mesh {
  const data = document.meshes.find((mesh) => mesh.id === part.meshId);
  if (!data) throw new Error("Missing mesh data for part " + part.id + ".");

  const usedMaterialIds = [...new Set(data.faces.map((face) => face.materialId))];
  const materialById = new Map(
    document.materials.map((material) => [material.id, material]),
  );
  const materials = usedMaterialIds.map((materialId) => {
    const material = materialById.get(materialId);
    if (!material) throw new Error("Missing material " + materialId + ".");
    const created = createToonMaterial(material.color);
    created.side = DoubleSide;
    return created;
  });
  const materialIndices = new Map(
    usedMaterialIds.map((materialId, index) => [materialId, index]),
  );

  const mesh = new Mesh(createGeometry(data, materialIndices), materials);
  mesh.name = part.name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.characterPartId = part.id;
  mesh.userData.characterMeshId = part.meshId;
  mesh.userData.characterMeshRenderSignature = getMeshRenderSignature(part, document);
  return mesh;
}

function disposeMesh(mesh: Mesh): void {
  mesh.geometry.dispose();
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  materials.forEach((material) => material.dispose());
}

function findReusableObject(
  part: CharacterPart,
  oldPart: CharacterPart | undefined,
  oldObject: Object3D | undefined,
  document: CharacterDocument,
): Object3D | null {
  if (!oldPart || !oldObject || oldPart.kind !== part.kind) return null;

  if (part.kind === "group" && oldObject instanceof Group) return oldObject;

  if (
    part.kind === "mesh" &&
    oldObject instanceof Mesh &&
    oldPart.kind === "mesh" &&
    oldPart.meshId === part.meshId &&
    oldObject.userData.characterMeshRenderSignature === getMeshRenderSignature(part, document)
  ) {
    return oldObject;
  }

  if (
    part.kind === "imported" &&
    oldObject instanceof Group &&
    oldPart.kind === "imported" &&
    oldPart.assetId === part.assetId
  ) {
    return oldObject;
  }

  return null;
}

export function buildCharacterScene(
  input: CharacterDocument,
  resolveImportedAsset: ImportedAssetResolver = () => null,
  previous?: PreviousCharacterScene,
): Group {
  const document = validateCharacterDocument(input);
  const root = new Group();
  root.name = document.name;
  root.userData.characterDocumentId = document.id;

  const previousObjects = new Map<string, Object3D>();
  const previousParts = new Map(
    (previous?.document.parts ?? []).map((part) => [part.id, part]),
  );
  previous?.root.traverse((object) => {
    const partId = object.userData.characterPartId;
    if (typeof partId === "string") previousObjects.set(partId, object);
  });

  const prepared: PreparedPart[] = [];
  const preparedById = new Map<string, Object3D>();
  const pending = [...document.parts];

  // Resolve and construct every new node before moving reused nodes out of the
  // previous scene. A missing imported asset must not damage the live preview.
  while (pending.length > 0) {
    const index = pending.findIndex(
      (part) => part.parentId === null || preparedById.has(part.parentId),
    );
    if (index < 0) {
      throw new Error("Character parts cannot be arranged into a scene hierarchy.");
    }

    const [part] = pending.splice(index, 1);
    if (!part) continue;

    const oldPart = previousParts.get(part.id);
    const oldObject = previousObjects.get(part.id);
    const reusedObject = findReusableObject(part, oldPart, oldObject, document);
    let object: Object3D;
    let reused = reusedObject !== null;

    if (reusedObject) {
      object = reusedObject;
    } else if (part.kind === "group") {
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

    prepared.push({ part, object, reused });
    preparedById.set(part.id, object);
  }

  // Only after preparation succeeds do we detach children and reparent the
  // objects selected for reuse into the newly built scene.
  for (const { part, object, reused } of prepared) {
    if (reused && part.kind === "group" && object instanceof Group) {
      object.clear();
    }
  }

  for (const { part, object } of prepared) {
    object.name = part.name;
    object.userData.characterPartId = part.id;
    applyTransform(object, part.transform);

    const parent = part.parentId ? preparedById.get(part.parentId) : root;
    if (!parent) throw new Error("Missing scene parent for part " + part.id + ".");
    parent.add(object);
  }

  if (previous) {
    const reusedIds = new Set(
      prepared.filter((entry) => entry.reused).map((entry) => entry.part.id),
    );
    for (const part of previous.document.parts) {
      if (part.kind !== "mesh" || reusedIds.has(part.id)) continue;
      const obsolete = previousObjects.get(part.id);
      if (obsolete instanceof Mesh) disposeMesh(obsolete);
    }
  }

  return root;
}

export function disposeCharacterScene(root: Object3D): void {
  const visit = (object: Object3D, insideImportedAsset: boolean): void => {
    const isImportedAsset =
      insideImportedAsset || typeof object.userData.characterAssetId === "string";

    if (!isImportedAsset && object instanceof Mesh) {
      disposeMesh(object);
    }

    for (const child of object.children) visit(child, isImportedAsset);
  };

  visit(root, false);
}
