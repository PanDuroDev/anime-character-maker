import {
  CHARACTER_DOCUMENT_VERSION,
  type CharacterAsset,
  type CharacterDocument,
  type CharacterGroupPart,
  type CharacterMaterial,
  type CharacterMeshPart,
  type CharacterParameter,
  type CharacterPart,
  type CharacterTransform,
  type Vector3Tuple,
} from "./types";
import { createCapsuleMeshData, createSphereMeshData } from "./mesh";

function transform(
  position: Vector3Tuple = [0, 0, 0],
  rotation: Vector3Tuple = [0, 0, 0],
  scale: Vector3Tuple = [1, 1, 1],
): CharacterTransform {
  return { position, rotation, scale };
}

function groupPart(
  id: string,
  name: string,
  parentId: string | null,
  value: CharacterTransform = transform(),
): CharacterGroupPart {
  return { id, name, kind: "group", parentId, transform: value };
}

function meshPart(
  id: string,
  name: string,
  meshId: string,
  parentId: string | null,
  value: CharacterTransform,
): CharacterMeshPart {
  return { id, name, kind: "mesh", meshId, parentId, transform: value };
}

export function createPreviewCharacterDocument(): CharacterDocument {
  const skin = "material:skin";
  const hair = "material:hair";
  const outfit = "material:outfit";
  const dark = "material:dark";
  const eye = "material:eye";

  const materials: CharacterMaterial[] = [
    { id: skin, name: "Skin", color: "#e8bda5", shading: "toon" },
    { id: hair, name: "Hair", color: "#34334f", shading: "toon" },
    { id: outfit, name: "Outfit", color: "#7888c7", shading: "toon" },
    { id: dark, name: "Dark details", color: "#272838", shading: "toon" },
    { id: eye, name: "Eyes", color: "#f7f3ee", shading: "toon" },
  ];

  const parts: CharacterPart[] = [
    groupPart("part:character", "Preview Character", null),
    meshPart("part:torso", "Torso", "mesh:torso", "part:character", transform([0, 1.03, 0])),
    meshPart("part:neck", "Neck", "mesh:neck", "part:character", transform([0, 1.38, 0])),
    groupPart("part:head", "Head", "part:character", transform([0, 1.62, 0])),
    meshPart("part:face", "Face", "mesh:face", "part:head", transform()),
    meshPart("part:hair", "Hair", "mesh:hair", "part:head", transform([0, 0.055, -0.012])),
    meshPart("part:left-eye", "Left Eye", "mesh:left-eye", "part:head", transform([-0.075, -0.025, 0.179], [0, 0, 0], [1, 1.3, 0.45])),
    meshPart("part:right-eye", "Right Eye", "mesh:right-eye", "part:head", transform([0.075, -0.025, 0.179], [0, 0, 0], [1, 1.3, 0.45])),
    meshPart("part:left-arm", "Left Arm", "mesh:left-arm", "part:character", transform([-0.32, 1.06, 0], [0, 0.18, 0])),
    meshPart("part:right-arm", "Right Arm", "mesh:right-arm", "part:character", transform([0.32, 1.06, 0], [0, 0, -0.18])),
    meshPart("part:left-leg", "Left Leg", "mesh:left-leg", "part:character", transform([-0.115, 0.44, 0])),
    meshPart("part:right-leg", "Right Leg", "mesh:right-leg", "part:character", transform([0.115, 0.44, 0])),
    meshPart("part:left-shoe", "Left Shoe", "mesh:left-shoe", "part:character", transform([-0.115, 0.095, 0.035], [0, 0, 0], [1, 0.52, 1.55])),
    meshPart("part:right-shoe", "Right Shoe", "mesh:right-shoe", "part:character", transform([0.115, 0.095, 0.035], [0, 0, 0], [1, 0.52, 1.55])),
  ];

  const meshes = [
    createCapsuleMeshData("mesh:torso", "part:torso", outfit, 0.22, 0.48),
    createCapsuleMeshData("mesh:neck", "part:neck", skin, 0.065, 0.08),
    createSphereMeshData("mesh:face", "part:face", skin, 0.205, 20, 16),
    createSphereMeshData("mesh:hair", "part:hair", hair, 0.215, 20, 12, Math.PI * 0.58),
    createSphereMeshData("mesh:left-eye", "part:left-eye", eye, 0.027, 10, 8),
    createSphereMeshData("mesh:right-eye", "part:right-eye", eye, 0.027, 10, 8),
    createCapsuleMeshData("mesh:left-arm", "part:left-arm", skin, 0.075, 0.42),
    createCapsuleMeshData("mesh:right-arm", "part:right-arm", skin, 0.075, 0.42),
    createCapsuleMeshData("mesh:left-leg", "part:left-leg", outfit, 0.09, 0.52),
    createCapsuleMeshData("mesh:right-leg", "part:right-leg", outfit, 0.09, 0.52),
    createSphereMeshData("mesh:left-shoe", "part:left-shoe", dark, 0.105, 12, 8),
    createSphereMeshData("mesh:right-shoe", "part:right-shoe", dark, 0.105, 12, 8),
  ];

  const parameters: CharacterParameter[] = [
    {
      id: "parameter:body-height",
      name: "Body height",
      kind: "number",
      value: 1,
      defaultValue: 1,
      min: 0.5,
      max: 1.5,
    },
  ];

  return {
    formatVersion: CHARACTER_DOCUMENT_VERSION,
    id: "character:preview",
    name: "Untitled Character",
    parts,
    meshes,
    materials,
    parameters,
    assets: [],
    extensions: {
      skeletons: [],
      weights: [],
      hairStrands: [],
      garments: [],
      paintLayers: [],
    },
  };
}

export interface ImportedCharacterOptions {
  fileName: string;
  format: "vrm" | "glb";
  byteLength: number;
  createId?: (kind: "character" | "part" | "asset") => string;
}

export function createImportedCharacterDocument(
  options: ImportedCharacterOptions,
): CharacterDocument {
  const createId =
    options.createId ??
    ((kind: string) => kind + ":" + crypto.randomUUID());
  const documentId = createId("character");
  const partId = createId("part");
  const assetId = createId("asset");
  const name = options.fileName.replace(/\.(?:vrm|glb)$/i, "") || "Imported Character";
  const asset: CharacterAsset = {
    id: assetId,
    fileName: options.fileName,
    format: options.format,
    byteLength: options.byteLength,
  };

  return {
    formatVersion: CHARACTER_DOCUMENT_VERSION,
    id: documentId,
    name,
    parts: [{
      id: partId,
      name,
      kind: "imported",
      parentId: null,
      transform: transform(),
      assetId,
    }],
    meshes: [],
    materials: [],
    parameters: [],
    assets: [asset],
    extensions: {
      skeletons: [],
      weights: [],
      hairStrands: [],
      garments: [],
      paintLayers: [],
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteTuple(value: unknown, size: number): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === size &&
    value.every((component) => typeof component === "number" && Number.isFinite(component))
  );
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error("Invalid character document: " + message);
}

function requireUniqueIds(items: unknown[], label: string): Set<string> {
  const ids = new Set<string>();
  for (const item of items) {
    assert(isRecord(item) && typeof item.id === "string" && item.id.length > 0, label + " has an invalid ID.");
    assert(!ids.has(item.id), "duplicate " + label + " ID " + item.id + ".");
    ids.add(item.id);
  }
  return ids;
}

function validateTransform(value: unknown, label: string): void {
  assert(isRecord(value), label + " transform is missing.");
  assert(isFiniteTuple(value.position, 3), label + " position must contain three finite numbers.");
  assert(isFiniteTuple(value.rotation, 3), label + " rotation must contain three finite numbers.");
  assert(isFiniteTuple(value.scale, 3), label + " scale must contain three finite numbers.");
  assert(value.scale.every((component) => component !== 0), label + " scale cannot contain zero.");
}

export function validateCharacterDocument(input: unknown): CharacterDocument {
  assert(isRecord(input), "root must be an object.");
  if (input.formatVersion !== CHARACTER_DOCUMENT_VERSION) {
    throw new Error(
      "Unsupported character document version: " + String(input.formatVersion) + ".",
    );
  }

  assert(typeof input.id === "string" && input.id.length > 0, "document ID is missing.");
  assert(typeof input.name === "string" && input.name.trim().length > 0, "document name is missing.");
  assert(Array.isArray(input.parts), "parts must be an array.");
  assert(Array.isArray(input.meshes), "meshes must be an array.");
  assert(Array.isArray(input.materials), "materials must be an array.");
  assert(Array.isArray(input.parameters), "parameters must be an array.");
  assert(Array.isArray(input.assets), "assets must be an array.");
  assert(isRecord(input.extensions), "extension placeholders are missing.");

  const parts = input.parts as unknown[];
  const meshes = input.meshes as unknown[];
  const materials = input.materials as unknown[];
  const parameters = input.parameters as unknown[];
  const assets = input.assets as unknown[];

  const partIds = requireUniqueIds(parts, "part");
  const meshIds = requireUniqueIds(meshes, "mesh");
  const materialIds = requireUniqueIds(materials, "material");
  requireUniqueIds(parameters, "parameter");
  const assetIds = requireUniqueIds(assets, "asset");

  for (const key of ["skeletons", "weights", "hairStrands", "garments", "paintLayers"]) {
    assert(Array.isArray(input.extensions[key]), "extensions." + key + " must be an array.");
    assert(input.extensions[key].length === 0, "extensions." + key + " are reserved for a later task.");
  }

  const partById = new Map<string, Record<string, unknown>>();
  for (const item of parts) {
    assert(isRecord(item), "part must be an object.");
    assert(typeof item.name === "string" && item.name.trim().length > 0, "part name is missing.");
    assert(item.kind === "group" || item.kind === "mesh" || item.kind === "imported", "unknown part kind.");
    assert(item.parentId === null || (typeof item.parentId === "string" && partIds.has(item.parentId)), "part parent reference is missing.");
    validateTransform(item.transform, "part " + item.id);
    partById.set(item.id as string, item);
  }

  for (const item of parts) {
    const part = item as Record<string, unknown>;
    if (part.parentId !== null) {
      const parent = partById.get(part.parentId as string);
      assert(parent?.kind === "group", "part " + part.id + " must have a group parent.");
    }
    if (part.kind === "mesh") {
      assert(typeof part.meshId === "string" && meshIds.has(part.meshId), "mesh part " + part.id + " has a missing mesh reference.");
    }
    if (part.kind === "imported") {
      assert(typeof part.assetId === "string" && assetIds.has(part.assetId), "imported part " + part.id + " has a missing asset reference.");
    }
  }

  for (const part of parts) {
    const start = (part as Record<string, unknown>).id as string;
    const seen = new Set<string>();
    let cursor: string | null = start;
    while (cursor) {
      assert(!seen.has(cursor), "part hierarchy contains a cycle at " + cursor + ".");
      seen.add(cursor);
      const current = partById.get(cursor);
      cursor = (current?.parentId as string | null | undefined) ?? null;
    }
  }

  for (const item of materials) {
    assert(isRecord(item), "material must be an object.");
    assert(typeof item.name === "string" && item.name.trim().length > 0, "material name is missing.");
    assert(typeof item.color === "string" && /^#[0-9a-f]{6}$/i.test(item.color), "material color must be a six-digit hex color.");
    assert(item.shading === "toon", "unsupported material shading.");
  }

  const meshPartIds = new Set<string>();
  for (const item of meshes) {
    assert(isRecord(item), "mesh must be an object.");
    assert(typeof item.partId === "string" && partIds.has(item.partId), "mesh has a missing part reference.");
    const part = partById.get(item.partId);
    assert(part?.kind === "mesh" && part.meshId === item.id, "mesh is not referenced by its part.");
    meshPartIds.add(item.partId);
    const points = item.points;
    assert(Array.isArray(points) && points.length >= 3, "mesh points must contain at least three vertices.");
    assert(points.every((point) => isFiniteTuple(point, 3)), "mesh points must be finite 3D coordinates.");
    assert(Array.isArray(item.uvs) && item.uvs.length === points.length, "mesh UV count must match its point count.");
    assert(item.uvs.every((uv) => isFiniteTuple(uv, 2)), "mesh UVs must be finite 2D coordinates.");
    assert(Array.isArray(item.normals) && item.normals.length === points.length, "mesh normal count must match its point count.");
    assert(
      item.normals.every((normal) => isFiniteTuple(normal, 3) && Math.hypot(...normal) > 1e-8),
      "mesh normals must be finite non-zero 3D vectors.",
    );
    assert(Array.isArray(item.edges) && item.edges.length > 0, "mesh edges must not be empty.");
    const edgeKeys = new Set<string>();
    for (const edge of item.edges) {
      assert(
        Array.isArray(edge) &&
          edge.length === 2 &&
          edge.every((index) => Number.isInteger(index) && index >= 0 && index < points.length) &&
          edge[0] !== edge[1],
        "mesh contains an invalid edge.",
      );
      const first = Math.min(edge[0] as number, edge[1] as number);
      const second = Math.max(edge[0] as number, edge[1] as number);
      const edgeKey = first + ":" + second;
      assert(!edgeKeys.has(edgeKey), "mesh contains a duplicate edge.");
      edgeKeys.add(edgeKey);
    }
    assert(Array.isArray(item.faces) && item.faces.length > 0, "mesh faces must not be empty.");
    for (const face of item.faces) {
      assert(isRecord(face), "mesh face must be an object.");
      assert(
        Array.isArray(face.vertices) &&
          face.vertices.length === 3 &&
          face.vertices.every((index) => Number.isInteger(index) && index >= 0 && index < item.points.length) &&
          new Set(face.vertices).size === 3,
        "mesh contains an invalid triangle.",
      );
      assert(typeof face.materialId === "string" && materialIds.has(face.materialId), "mesh face has a missing material reference.");
      const [a, b, c] = face.vertices as number[];
      for (const [firstIndex, secondIndex] of [[a, b], [b, c], [c, a]]) {
        const first = Math.min(firstIndex, secondIndex);
        const second = Math.max(firstIndex, secondIndex);
        assert(edgeKeys.has(first + ":" + second), "mesh face references a missing edge.");
      }

      const pointData = points as Vector3Tuple[];
      const origin = pointData[a]!;
      const firstVector = pointData[b]!.map((component, axis) => component - origin[axis]!) as Vector3Tuple;
      const secondVector = pointData[c]!.map((component, axis) => component - origin[axis]!) as Vector3Tuple;
      const cross = [
        firstVector[1] * secondVector[2] - firstVector[2] * secondVector[1],
        firstVector[2] * secondVector[0] - firstVector[0] * secondVector[2],
        firstVector[0] * secondVector[1] - firstVector[1] * secondVector[0],
      ];
      assert(Math.hypot(...cross) > 1e-10, "mesh contains a degenerate triangle.");
    }
  }

  for (const part of parts) {
    const value = part as Record<string, unknown>;
    if (value.kind === "mesh") {
      assert(meshPartIds.has(value.id as string), "mesh part " + value.id + " has no mesh data.");
    }
  }

  for (const item of parameters) {
    assert(isRecord(item), "parameter must be an object.");
    assert(typeof item.name === "string" && item.name.trim().length > 0, "parameter name is missing.");
    assert(item.kind === "number", "unsupported parameter kind.");
    assert(
      typeof item.value === "number" &&
        typeof item.defaultValue === "number" &&
        typeof item.min === "number" &&
        typeof item.max === "number" &&
        [item.value, item.defaultValue, item.min, item.max].every(Number.isFinite) &&
        item.min <= item.max &&
        item.value >= item.min &&
        item.value <= item.max &&
        item.defaultValue >= item.min &&
        item.defaultValue <= item.max,
      "number parameter has invalid bounds or value.",
    );
  }

  for (const item of assets) {
    assert(isRecord(item), "asset must be an object.");
    assert(typeof item.fileName === "string" && item.fileName.length > 0, "asset file name is missing.");
    assert(item.format === "vrm" || item.format === "glb", "asset format is invalid.");
    assert(Number.isInteger(item.byteLength) && (item.byteLength as number) > 0, "asset byte length must be a positive integer.");
  }

  return input as unknown as CharacterDocument;
}

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortObjectKeys);
  if (!isRecord(value)) return value;
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, sortObjectKeys(value[key])]),
  );
}

export function serializeCharacterDocument(document: CharacterDocument): string {
  const validated = validateCharacterDocument(document);
  return JSON.stringify(sortObjectKeys(validated), null, 2);
}

export function parseCharacterDocument(input: string): CharacterDocument {
  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch {
    throw new Error("The character document is not valid JSON.");
  }
  return validateCharacterDocument(value);
}

export function cloneCharacterDocument(document: CharacterDocument): CharacterDocument {
  return parseCharacterDocument(serializeCharacterDocument(document));
}

export function createCharacterId(
  kind: "character" | "part" | "mesh" | "material" | "parameter" | "asset",
): string {
  return kind + ":" + crypto.randomUUID();
}
