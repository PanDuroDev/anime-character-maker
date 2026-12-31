import { describe, expect, it } from "vitest";
import {
  cloneCharacterDocument,
  createImportedCharacterDocument,
  createPreviewCharacterDocument,
  parseCharacterDocument,
  serializeCharacterDocument,
  validateCharacterDocument,
} from "./document";

describe("character document", () => {
  it("creates, copies, validates, and serializes deterministically", () => {
    const document = createPreviewCharacterDocument();
    const firstWrite = serializeCharacterDocument(document);
    const copied = cloneCharacterDocument(document);
    const parsed = parseCharacterDocument(firstWrite);

    expect(serializeCharacterDocument(copied)).toBe(firstWrite);
    expect(serializeCharacterDocument(parsed)).toBe(firstWrite);
    expect(validateCharacterDocument(parsed)).toEqual(document);
  });

  it("keeps existing IDs when an unrelated parameter is added", () => {
    const document = createPreviewCharacterDocument();
    const idsBefore = {
      part: document.parts[0]!.id,
      mesh: document.meshes[0]!.id,
      material: document.materials[0]!.id,
      parameter: document.parameters[0]!.id,
    };
    const changed = cloneCharacterDocument(document);
    changed.parameters.push({
      id: "parameter:unrelated",
      name: "Unrelated test value",
      kind: "number",
      value: 2,
      defaultValue: 2,
      min: 0,
      max: 4,
    });

    expect(changed.parts[0]!.id).toBe(idsBefore.part);
    expect(changed.meshes[0]!.id).toBe(idsBefore.mesh);
    expect(changed.materials[0]!.id).toBe(idsBefore.material);
    expect(changed.parameters[0]!.id).toBe(idsBefore.parameter);
    expect(() => validateCharacterDocument(changed)).not.toThrow();
  });

  it("rejects broken mesh topology and malformed vertex data", () => {
    const document = cloneCharacterDocument(createPreviewCharacterDocument());
    document.meshes[0]!.faces[0]!.vertices = [0, 1, 999999];
    expect(() => validateCharacterDocument(document)).toThrow("invalid triangle");

    const missingNormal = cloneCharacterDocument(createPreviewCharacterDocument());
    missingNormal.meshes[0]!.normals.pop();
    expect(() => validateCharacterDocument(missingNormal)).toThrow("normal count");
  });

  it("rejects missing part, mesh, material, and imported-asset references", () => {
    const missingParent = cloneCharacterDocument(createPreviewCharacterDocument());
    missingParent.parts[1]!.parentId = "part:missing";
    expect(() => validateCharacterDocument(missingParent)).toThrow("parent reference");

    const missingMesh = cloneCharacterDocument(createPreviewCharacterDocument());
    const meshPart = missingMesh.parts.find((part) => part.kind === "mesh");
    if (meshPart?.kind === "mesh") meshPart.meshId = "mesh:missing";
    expect(() => validateCharacterDocument(missingMesh)).toThrow("missing mesh reference");

    const missingMaterial = cloneCharacterDocument(createPreviewCharacterDocument());
    missingMaterial.meshes[0]!.faces[0]!.materialId = "material:missing";
    expect(() => validateCharacterDocument(missingMaterial)).toThrow("missing material reference");

    const imported = createImportedCharacterDocument({
      fileName: "sample.glb",
      format: "glb",
      byteLength: 128,
      createId: (kind) => kind + ":test",
    });
    const importedPart = imported.parts[0];
    if (importedPart?.kind === "imported") importedPart.assetId = "asset:missing";
    expect(() => validateCharacterDocument(imported)).toThrow("missing asset reference");
  });

  it("rejects an unknown document version", () => {
    const document = {
      ...createPreviewCharacterDocument(),
      formatVersion: 999,
    };
    expect(() => validateCharacterDocument(document)).toThrow(
      "Unsupported character document version: 999",
    );
  });

  it("keeps imported VRM or GLB files as referenced, non-editable parts", () => {
    const document = createImportedCharacterDocument({
      fileName: "artist-base.vrm",
      format: "vrm",
      byteLength: 4096,
      createId: (kind) => kind + ":stable",
    });

    expect(document.parts).toHaveLength(1);
    expect(document.parts[0]).toMatchObject({
      kind: "imported",
      assetId: "asset:stable",
    });
    expect(document.assets[0]).toMatchObject({
      fileName: "artist-base.vrm",
      format: "vrm",
      byteLength: 4096,
    });
    expect(document.meshes).toHaveLength(0);
    expect(serializeCharacterDocument(parseCharacterDocument(
      serializeCharacterDocument(document),
    ))).toBe(serializeCharacterDocument(document));
  });
});
