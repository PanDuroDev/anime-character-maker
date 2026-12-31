import { describe, expect, it } from "vitest";
import { createCapsuleMeshData, createSphereMeshData } from "./mesh";

function expectOutwardNormals(
  points: [number, number, number][],
  normals: [number, number, number][],
  faces: { vertices: [number, number, number] }[],
): void {
  for (const face of faces) {
    const [a, b, c] = face.vertices;
    const first = points[b]!;
    const origin = points[a]!;
    const second = points[c]!;
    const normalA = [
      first[0] - origin[0],
      first[1] - origin[1],
      first[2] - origin[2],
    ];
    const normalB = [
      second[0] - origin[0],
      second[1] - origin[1],
      second[2] - origin[2],
    ];
    const faceNormal = [
      normalA[1]! * normalB[2]! - normalA[2]! * normalB[1]!,
      normalA[2]! * normalB[0]! - normalA[0]! * normalB[2]!,
      normalA[0]! * normalB[1]! - normalA[1]! * normalB[0]!,
    ];
    const averageNormal = [
      (normals[a]![0] + normals[b]![0] + normals[c]![0]) / 3,
      (normals[a]![1] + normals[b]![1] + normals[c]![1]) / 3,
      (normals[a]![2] + normals[b]![2] + normals[c]![2]) / 3,
    ];
    const dot =
      faceNormal[0]! * averageNormal[0]! +
      faceNormal[1]! * averageNormal[1]! +
      faceNormal[2]! * averageNormal[2]!;
    expect(dot).toBeGreaterThan(0);
  }
}

describe("character mesh generation", () => {
  it("creates a closed sphere with aligned outward normals and UVs", () => {
    const mesh = createSphereMeshData("mesh:sphere", "part:sphere", "material:skin", 1);
    expect(mesh.points).toHaveLength(mesh.uvs.length);
    expect(mesh.points).toHaveLength(mesh.normals.length);
    expect(mesh.faces.length).toBeGreaterThan(0);
    expect(mesh.edges.length).toBeGreaterThan(0);
    expectOutwardNormals(mesh.points, mesh.normals, mesh.faces);
  });

  it("creates a capsule with aligned outward normals and UVs", () => {
    const mesh = createCapsuleMeshData("mesh:capsule", "part:capsule", "material:skin", 0.2, 0.5);
    expect(mesh.points).toHaveLength(mesh.uvs.length);
    expect(mesh.points).toHaveLength(mesh.normals.length);
    expect(mesh.faces.length).toBeGreaterThan(0);
    expect(mesh.edges.length).toBeGreaterThan(0);
    expectOutwardNormals(mesh.points, mesh.normals, mesh.faces);
  });
});
