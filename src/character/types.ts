export const CHARACTER_DOCUMENT_VERSION = 1 as const;

export type Vector2Tuple = [number, number];
export type Vector3Tuple = [number, number, number];
export type CharacterFormat = "vrm" | "glb";

export interface CharacterTransform {
  position: Vector3Tuple;
  rotation: Vector3Tuple;
  scale: Vector3Tuple;
}

export interface CharacterGroupPart {
  id: string;
  name: string;
  kind: "group";
  parentId: string | null;
  transform: CharacterTransform;
}

export interface CharacterMeshPart {
  id: string;
  name: string;
  kind: "mesh";
  parentId: string | null;
  transform: CharacterTransform;
  meshId: string;
}

export interface CharacterImportedPart {
  id: string;
  name: string;
  kind: "imported";
  parentId: string | null;
  transform: CharacterTransform;
  assetId: string;
}

export type CharacterPart =
  | CharacterGroupPart
  | CharacterMeshPart
  | CharacterImportedPart;

export interface CharacterMaterial {
  id: string;
  name: string;
  color: string;
  shading: "toon";
}

export interface CharacterFace {
  vertices: [number, number, number];
  materialId: string;
}

export interface CharacterMeshData {
  id: string;
  partId: string;
  points: Vector3Tuple[];
  edges: [number, number][];
  faces: CharacterFace[];
  uvs: Vector2Tuple[];
  normals: Vector3Tuple[];
}

export interface CharacterParameter {
  id: string;
  name: string;
  kind: "number";
  value: number;
  defaultValue: number;
  min: number;
  max: number;
}

export interface CharacterAsset {
  id: string;
  fileName: string;
  format: CharacterFormat;
  byteLength: number;
}

export interface CharacterDocument {
  formatVersion: typeof CHARACTER_DOCUMENT_VERSION;
  id: string;
  name: string;
  parts: CharacterPart[];
  meshes: CharacterMeshData[];
  materials: CharacterMaterial[];
  parameters: CharacterParameter[];
  assets: CharacterAsset[];
  extensions: {
    skeletons: [];
    weights: [];
    hairStrands: [];
    garments: [];
    paintLayers: [];
  };
}

export const IDENTITY_TRANSFORM: CharacterTransform = {
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  scale: [1, 1, 1],
};
