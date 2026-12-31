import type {
  CharacterFace,
  CharacterMeshData,
  Vector2Tuple,
  Vector3Tuple,
} from "./types";

interface Ring {
  radius: number;
  y: number;
  normalRadius: number;
  normalY: number;
  v: number;
}

function buildLathedMesh(
  id: string,
  partId: string,
  materialId: string,
  rings: Ring[],
  radialSegments: number,
  topPoleY: number | null,
  bottomPoleY: number | null,
): CharacterMeshData {
  const points: Vector3Tuple[] = [];
  const uvs: Vector2Tuple[] = [];
  const normals: Vector3Tuple[] = [];
  const ringIndices: number[][] = [];

  if (topPoleY !== null) {
    points.push([0, topPoleY, 0]);
    uvs.push([0.5, 1]);
    normals.push([0, 1, 0]);
  }

  for (const ring of rings) {
    const indices: number[] = [];
    for (let segment = 0; segment <= radialSegments; segment += 1) {
      const u = segment / radialSegments;
      const angle = u * Math.PI * 2;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      const normalLength = Math.hypot(ring.normalRadius, ring.normalY) || 1;

      indices.push(points.length);
      points.push([ring.radius * cosine, ring.y, ring.radius * sine]);
      uvs.push([u, 1 - ring.v]);
      normals.push([
        (ring.normalRadius * cosine) / normalLength,
        ring.normalY / normalLength,
        (ring.normalRadius * sine) / normalLength,
      ]);
    }
    ringIndices.push(indices);
  }

  let bottomPoleIndex = -1;
  if (bottomPoleY !== null) {
    bottomPoleIndex = points.length;
    points.push([0, bottomPoleY, 0]);
    uvs.push([0.5, 0]);
    normals.push([0, -1, 0]);
  }

  const faces: CharacterFace[] = [];
  const addFace = (a: number, b: number, c: number): void => {
    faces.push({ vertices: [a, b, c], materialId });
  };

  if (topPoleY !== null && ringIndices.length > 0) {
    const firstRing = ringIndices[0]!;
    for (let segment = 0; segment < radialSegments; segment += 1) {
      addFace(0, firstRing[segment]!, firstRing[segment + 1]!);
    }
  }

  for (let row = 0; row < ringIndices.length - 1; row += 1) {
    const upper = ringIndices[row]!;
    const lower = ringIndices[row + 1]!;
    for (let segment = 0; segment < radialSegments; segment += 1) {
      const a = upper[segment]!;
      const b = lower[segment]!;
      const c = lower[segment + 1]!;
      const d = upper[segment + 1]!;
      addFace(a, b, d);
      addFace(b, c, d);
    }
  }

  if (bottomPoleY !== null && ringIndices.length > 0) {
    const lastRing = ringIndices[ringIndices.length - 1]!;
    for (let segment = 0; segment < radialSegments; segment += 1) {
      addFace(lastRing[segment]!, bottomPoleIndex, lastRing[segment + 1]!);
    }
  }

  const edgeKeys = new Set<string>();
  const edges: [number, number][] = [];
  for (const face of faces) {
    const [a, b, c] = face.vertices;
    for (const [first, second] of [[a, b], [b, c], [c, a]] as const) {
      const low = Math.min(first, second);
      const high = Math.max(first, second);
      const key = low + ":" + high;
      if (edgeKeys.has(key)) continue;
      edgeKeys.add(key);
      edges.push([low, high]);
    }
  }

  return { id, partId, points, edges, faces, uvs, normals };
}

export function createSphereMeshData(
  id: string,
  partId: string,
  materialId: string,
  radius: number,
  radialSegments = 16,
  verticalSegments = 12,
  thetaLength = Math.PI,
): CharacterMeshData {
  const rings: Ring[] = [];
  const fullSphere = Math.abs(thetaLength - Math.PI) < 1e-8;
  const lastRing = fullSphere ? verticalSegments - 1 : verticalSegments;

  for (let row = 1; row <= lastRing; row += 1) {
    const theta = (row / verticalSegments) * thetaLength;
    rings.push({
      radius: radius * Math.sin(theta),
      y: radius * Math.cos(theta),
      normalRadius: Math.sin(theta),
      normalY: Math.cos(theta),
      v: theta / Math.PI,
    });
  }

  return buildLathedMesh(
    id,
    partId,
    materialId,
    rings,
    radialSegments,
    radius,
    fullSphere ? -radius : null,
  );
}

export function createCapsuleMeshData(
  id: string,
  partId: string,
  materialId: string,
  radius: number,
  cylinderLength: number,
  radialSegments = 12,
  capSegments = 6,
): CharacterMeshData {
  const rings: Ring[] = [];

  for (let step = 1; step <= capSegments; step += 1) {
    const theta = (step / capSegments) * (Math.PI / 2);
    rings.push({
      radius: radius * Math.sin(theta),
      y: cylinderLength / 2 + radius * Math.cos(theta),
      normalRadius: Math.sin(theta),
      normalY: Math.cos(theta),
      v: (step / capSegments) * 0.5,
    });
  }

  rings.push({
    radius,
    y: -cylinderLength / 2,
    normalRadius: 1,
    normalY: 0,
    v: 0.5,
  });

  for (let step = 1; step < capSegments; step += 1) {
    const theta = Math.PI / 2 + (step / capSegments) * (Math.PI / 2);
    rings.push({
      radius: radius * Math.sin(theta),
      y: -cylinderLength / 2 + radius * Math.cos(theta),
      normalRadius: Math.sin(theta),
      normalY: Math.cos(theta),
      v: 0.5 + (step / capSegments) * 0.5,
    });
  }

  return buildLathedMesh(
    id,
    partId,
    materialId,
    rings,
    radialSegments,
    cylinderLength / 2 + radius,
    -cylinderLength / 2 - radius,
  );
}
