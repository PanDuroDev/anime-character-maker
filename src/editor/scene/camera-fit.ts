export interface CameraFitSettings {
  distance: number;
  minDistance: number;
  maxDistance: number;
  near: number;
  far: number;
}

export function calculateCameraFit(
  sphereRadius: number,
  fieldOfViewDegrees: number,
): CameraFitSettings {
  const radius = Math.max(sphereRadius, 0.5);
  const halfFov = Math.max((fieldOfViewDegrees * Math.PI) / 360, 0.01);
  const distance = (radius / Math.sin(halfFov)) * 1.15;

  return {
    distance,
    minDistance: Math.max(radius * 0.02, 0.01),
    maxDistance: Math.max(distance * 40, radius * 100),
    near: Math.max(radius / 1000, 0.001),
    far: Math.max(100, distance * 100),
  };
}
